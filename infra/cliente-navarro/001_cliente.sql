-- Ejecutar en SQL Editor de un proyecto Supabase autorizado. No contiene datos reales.
begin;
create schema if not exists cliente_privado;
revoke all on schema cliente_privado from public, anon, authenticated;
create table if not exists cliente_privado.perfiles (
 uid uuid primary key references auth.users(id) on delete cascade,
 nombre text not null check (char_length(nombre) between 2 and 100),
 telefono text not null check (telefono ~ '^[0-9]{10}$'),
 domicilio text not null default '' check (char_length(domicilio)<=350),
 promociones boolean not null default false,
 aviso_aceptado timestamptz not null default now(),
 creado timestamptz not null default now()
);
create table if not exists cliente_privado.productos (
 codigo text primary key check (codigo ~ '^[0-9]{5,30}$' and codigo <> '00000'),
 nombre text not null,
 centavos bigint not null check (centavos between 1 and 99999999),
 activo boolean not null default true,
 participa boolean not null default true,
 actualizado timestamptz not null default now()
);
create table if not exists cliente_privado.pedidos (
 id uuid primary key default gen_random_uuid(),
 uid uuid not null references auth.users(id) on delete cascade,
 solicitud uuid not null,
 lineas jsonb not null,
 domicilio text not null,
 subtotal bigint not null check(subtotal>0),
 descuento bigint not null check(descuento>=0 and descuento<=subtotal),
 estado text not null default 'pendiente' check(estado in ('pendiente','liquidado','cancelado','vencido')),
 creado timestamptz not null default now(),
 unique(uid,solicitud)
);
-- Una sola reserva o compra con cupón por cuenta. Las canceladas no consumen el cupón.
create unique index if not exists cliente_cupon_unico on cliente_privado.pedidos(uid)
 where descuento>0 and estado in ('pendiente','liquidado');
alter table cliente_privado.perfiles enable row level security;
alter table cliente_privado.productos enable row level security;
alter table cliente_privado.pedidos enable row level security;
revoke all on all tables in schema cliente_privado from public,anon,authenticated;

-- Exige correo confirmado aun si alguien cambia la configuración de Auth.
create or replace function cliente_privado.usuario_verificado()
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null)
 then raise exception 'Confirma tu correo e inicia sesión'; end if;
 return u;
end $$;
revoke all on function cliente_privado.usuario_verificado() from public,anon,authenticated;

create or replace function public.cn_perfil(p_nombre text,p_telefono text,p_domicilio text,p_promociones boolean,p_aviso boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=cliente_privado.usuario_verificado(); r cliente_privado.perfiles;
begin
 if u is null then raise exception 'Sesión requerida'; end if;
 if p_aviso is distinct from true then raise exception 'Acepta el aviso de privacidad'; end if;
 if char_length(trim(coalesce(p_nombre,''))) not between 2 and 100
 or coalesce(p_telefono,'') !~ '^[0-9]{10}$' or char_length(coalesce(p_domicilio,''))>350
 then raise exception 'Datos de perfil inválidos'; end if;
 insert into cliente_privado.perfiles(uid,nombre,telefono,domicilio,promociones)
 values(u,trim(p_nombre),p_telefono,trim(coalesce(p_domicilio,'')),coalesce(p_promociones,false))
 on conflict(uid) do update set nombre=excluded.nombre,telefono=excluded.telefono,
 domicilio=excluded.domicilio,promociones=excluded.promociones returning * into r;
 return to_jsonb(r)-'uid';
end $$;

create or replace function public.cn_mi_cuenta()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=cliente_privado.usuario_verificado(); p jsonb; hist jsonb; disponible boolean;
begin
 if u is null then raise exception 'Sesión requerida'; end if;
 update cliente_privado.pedidos set estado='vencido' where uid=u and estado='pendiente' and creado<=now()-interval '24 hours';
 select to_jsonb(t)-'uid' into p from cliente_privado.perfiles t where uid=u;
 select coalesce(jsonb_agg(to_jsonb(t)-'uid' order by creado desc),'[]'::jsonb) into hist
 from (select id,lineas,domicilio,subtotal,descuento,estado,creado from cliente_privado.pedidos
 where uid=u order by creado desc limit 30) t;
 select not exists(select 1 from cliente_privado.pedidos where uid=u and estado='liquidado')
 and not exists(select 1 from cliente_privado.pedidos where uid=u and descuento>0 and estado='pendiente' and creado>now()-interval '24 hours') into disponible;
 return jsonb_build_object('perfil',p,'cupon_disponible',disponible,'pedidos',hist);
end $$;

-- Cotiza con precios del servidor. El navegador nunca decide el precio ni el descuento.
create or replace function cliente_privado.cotizar(p_lineas jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare x jsonb; prod cliente_privado.productos; q numeric; total bigint:=0; apto bigint:=0;
 detalle jsonb:='[]'::jsonb; vistos text[]:=array[]::text[]; importe bigint;
begin
 if jsonb_typeof(p_lineas) is distinct from 'array' then raise exception 'Carrito inválido'; end if;
 if jsonb_array_length(p_lineas) not between 1 and 100 then raise exception 'Número de productos inválido'; end if;
 for x in select value from jsonb_array_elements(p_lineas) loop
  if jsonb_typeof(x) is distinct from 'object' or coalesce(x->>'codigo','') !~ '^[0-9]{5,30}$'
     or coalesce(x->>'cantidad','') !~ '^[0-9]{1,4}(\.[0-9]{1,3})?$'
  then raise exception 'Cantidad o código inválido'; end if;
  if (x->>'codigo')=any(vistos) then raise exception 'Código repetido'; end if;
  vistos:=array_append(vistos,x->>'codigo'); q:=(x->>'cantidad')::numeric;
  if q<=0 or q>9999 then raise exception 'Cantidad fuera de rango'; end if;
  select * into prod from cliente_privado.productos where codigo=x->>'codigo' and activo;
  if not found then raise exception 'Producto no disponible para cupón: %',x->>'codigo'; end if;
  importe:=round(q*prod.centavos)::bigint;
  if importe<=0 then raise exception 'Importe inválido'; end if;
  total:=total+importe; if prod.participa then apto:=apto+importe; end if;
  detalle:=detalle||jsonb_build_array(jsonb_build_object('codigo',prod.codigo,'nombre',prod.nombre,'cantidad',q,'unitario',prod.centavos,'importe',importe));
 end loop;
 return jsonb_build_object('lineas',detalle,'subtotal',total,'base_cupon',apto);
end $$;

create or replace function public.cn_pedido(p_solicitud uuid,p_lineas jsonb,p_entrega boolean,p_domicilio text,p_cupon boolean,p_cotizacion jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=cliente_privado.usuario_verificado(); p cliente_privado.perfiles; old cliente_privado.pedidos;
 cot jsonb; d bigint:=0; total bigint; r cliente_privado.pedidos; addr text;
begin
 if u is null or p_solicitud is null then raise exception 'Sesión requerida'; end if;
 -- Serializa reservas simultáneas de la misma cuenta.
 select * into p from cliente_privado.perfiles where uid=u for update;
 if not found then raise exception 'Completa tu perfil primero'; end if;
 update cliente_privado.pedidos set estado='vencido' where uid=u and estado='pendiente' and creado<=now()-interval '24 hours';
 select * into old from cliente_privado.pedidos where uid=u and solicitud=p_solicitud;
 if found then
  return to_jsonb(old)-'uid'-'solicitud';
 end if;
 addr:=case when p_entrega then trim(coalesce(p_domicilio,'')) else '' end;
 if p_entrega and char_length(addr) not between 10 and 350 then raise exception 'Indica un domicilio completo'; end if;
 cot:=cliente_privado.cotizar(p_lineas);
 if cot->'lineas' is distinct from p_cotizacion then raise exception 'Los precios cambiaron. Revisa el pedido de nuevo'; end if;
 total:=(cot->>'subtotal')::bigint;
 if p_cupon then
  if exists(select 1 from cliente_privado.pedidos where uid=u and (estado='liquidado' or (estado='pendiente' and descuento>0)))
   then raise exception 'El cupón ya se usó o está reservado'; end if;
  d:=round((cot->>'base_cupon')::numeric*0.05)::bigint;
  if d<=0 then raise exception 'No hay productos participantes'; end if;
 end if;
 insert into cliente_privado.pedidos(uid,solicitud,lineas,domicilio,subtotal,descuento)
 values(u,p_solicitud,cot->'lineas',addr,total,d) returning * into r;
 return to_jsonb(r)-'uid'-'solicitud';
end $$;

create or replace function public.cn_cotizar(p_lineas jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=cliente_privado.usuario_verificado(); cot jsonb; disponible boolean;
begin
 if not exists(select 1 from cliente_privado.perfiles where uid=u) then raise exception 'Completa tu perfil primero'; end if;
 cot:=cliente_privado.cotizar(p_lineas);
 select not exists(select 1 from cliente_privado.pedidos where uid=u and
 (estado='liquidado' or (estado='pendiente' and descuento>0 and creado>now()-interval '24 hours'))) into disponible;
 return cot||jsonb_build_object('cupon_disponible',disponible);
end $$;
revoke all on function public.cn_cotizar(jsonb) from public,anon,authenticated;
grant execute on function public.cn_cotizar(jsonb) to authenticated;

-- Recupera una solicitud cuyo envío pudo interrumpirse sin reservar otro cupón.
create or replace function public.cn_recuperar_solicitud(p_solicitud uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=cliente_privado.usuario_verificado(); r cliente_privado.pedidos;
begin
 update cliente_privado.pedidos set estado='vencido' where uid=u and solicitud=p_solicitud
 and estado='pendiente' and creado<=now()-interval '24 hours';
 select * into r from cliente_privado.pedidos where uid=u and solicitud=p_solicitud;
 if not found then return null; end if;
 return to_jsonb(r)-'uid'-'solicitud';
end $$;
revoke all on function public.cn_recuperar_solicitud(uuid) from public,anon,authenticated;
grant execute on function public.cn_recuperar_solicitud(uuid) to authenticated;

-- Solo el operador de la base puede confirmar el pago o cancelar. No llamar desde el navegador.
-- Ejecutar desde SQL Editor tras comprobar el pedido y pago reales.
revoke all on function cliente_privado.cotizar(jsonb) from public,anon,authenticated;
revoke all on function public.cn_perfil(text,text,text,boolean,boolean) from public,anon,authenticated;
revoke all on function public.cn_mi_cuenta() from public,anon,authenticated;
revoke all on function public.cn_pedido(uuid,jsonb,boolean,text,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.cn_perfil(text,text,text,boolean,boolean) to authenticated;
grant execute on function public.cn_mi_cuenta() to authenticated;
grant execute on function public.cn_pedido(uuid,jsonb,boolean,text,boolean,jsonb) to authenticated;
commit;
