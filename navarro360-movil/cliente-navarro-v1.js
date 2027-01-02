/* Cuenta opcional. No intercepta cobro, caja, carrito ni envío existente. */
(()=>{'use strict';
const cfg=window.NAVARRO_CLIENTE_CONFIG||{}, base=String(cfg.url||'').replace(/\/$/,'');
if(String(cfg.publishableKey||'').startsWith('sb_secret_'))return;
try{const part=cfg.publishableKey.split('.')[1];if(part&&JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role')return}catch{}
if(!/^https:\/\/[a-z0-9.-]+$/i.test(base)||!/^([A-Za-z0-9_.-]{20,})$/.test(cfg.publishableKey||''))return;
if(!/^https:\/\/[^\s]+$/i.test(cfg.privacyUrl||''))return;
const STORE='navarro_cliente_session_v1', PENDING='navarro_cliente_request_v1';
const phone='525639129040', fmt=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
let session=null,account=null,dialog,body,refreshing=null,busy=false;
try{session=JSON.parse(localStorage.getItem(STORE)||'null')}catch{}
const save=s=>{session=s;try{if(s)localStorage.setItem(STORE,JSON.stringify(s));else localStorage.removeItem(STORE)}catch{}};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn)=>{const b=el('button',text,'cn-btn');b.type='button';b.onclick=()=>run(fn);return b};
const field=(form,label,type,value,opts={})=>{
 const wrap=el('label',label,'cn-field'), input=el('input');input.type=type;input.value=value||'';
 Object.assign(input,opts);wrap.append(input);form.append(wrap);return input;
};
function message(t){let m=dialog.querySelector('.cn-msg');m.textContent=t||''}
async function run(fn){if(busy)return;busy=true;message('');try{await fn()}catch(e){message(e.message||'No se pudo completar la operación.')}finally{busy=false}}
async function request(path,{method='POST',data,token}={}){
 const r=await fetch(base+path,{method,headers:{apikey:cfg.publishableKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
 ...(data!==undefined?{body:JSON.stringify(data)}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 const text=await r.text();let j;try{j=text?JSON.parse(text):null}catch{}
 if(!r.ok)throw Error(j?.message||j?.msg||j?.error_description||'No se pudo conectar. Intenta de nuevo.');
 return j;
}
function accept(s){if(!s?.access_token||!s?.refresh_token)throw Error('Confirma tu correo e inicia sesión.');
 save({access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600)});}
async function token(){
 if(!session?.refresh_token)throw Error('Inicia sesión para continuar.');
 if(session.expires_at>Math.floor(Date.now()/1000)+60)return session.access_token;
 if(!refreshing)refreshing=request('/auth/v1/token?grant_type=refresh_token',{data:{refresh_token:session.refresh_token}})
 .then(s=>{accept(s);return session.access_token}).catch(e=>{save(null);account=null;throw e}).finally(()=>refreshing=null);
 return refreshing;
}
const rpc=async(name,data={})=>request('/rest/v1/rpc/'+name,{data,token:await token()});
async function loadAccount(){account=await rpc('cn_mi_cuenta');return account}
function reset(title){dialog.querySelector('h2').textContent=title;body.replaceChildren();message('')}
function form(){const f=el('form');f.onsubmit=e=>e.preventDefault();body.append(f);return f}
function submit(f,label,fn){const b=el('button',label,'cn-btn cn-primary');b.type='submit';f.append(b);f.onsubmit=e=>{e.preventDefault();run(fn)}}
function login(signup=false){
 reset(signup?'Crear cuenta':'Mi cuenta Navarro');const f=form();
 const email=field(f,'Correo electrónico','email','',{required:true,autocomplete:'email',maxLength:254});
 const pw=field(f,'Contraseña','password','',{required:true,minLength:8,maxLength:128,autocomplete:signup?'new-password':'current-password'});
 submit(f,signup?'Registrarme':'Iniciar sesión',async()=>{
  if(signup){
   const redirect=encodeURIComponent(location.origin+location.pathname);
   const r=await request('/auth/v1/signup?redirect_to='+redirect,{data:{email:email.value.trim(),password:pw.value}});
   if(r?.access_token){accept(r);await dashboard()}else{login(false);message('Revisa tu correo para confirmar el registro. Después inicia sesión.')}
  }else{accept(await request('/auth/v1/token?grant_type=password',{data:{email:email.value.trim(),password:pw.value}}));await dashboard()}
 });
 body.append(button(signup?'Ya tengo cuenta':'Crear cuenta y obtener 5 %',()=>login(!signup)));
 if(!signup)body.append(button('Olvidé mi contraseña',()=>{
  reset('Recuperar contraseña');const f=form(),e=field(f,'Correo de tu cuenta','email','',{required:true});
  submit(f,'Enviar enlace',async()=>{await request('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{data:{email:e.value.trim()}});message('Si la cuenta existe, recibirás un enlace por correo.')});
  body.append(button('Volver',()=>login(false)));
 }));
}
function profile(){
 reset('Datos de entrega');const p=account?.perfil||{},f=form();
 const name=field(f,'Nombre','text',p.nombre,{required:true,minLength:2,maxLength:100,autocomplete:'name'});
 const tel=field(f,'Celular (10 dígitos)','tel',p.telefono,{required:true,pattern:'[0-9]{10}',maxLength:10,autocomplete:'tel-national'});
 const addr=field(f,'Domicilio (opcional)','text',p.domicilio,{maxLength:350,autocomplete:'street-address'});
 const wrap=el('label',null,'cn-field'), opt=el('input');opt.type='checkbox';opt.checked=!!p.promociones;wrap.append(opt,document.createTextNode(' Quiero recibir promociones'));f.append(wrap);
 const aw=el('label',null,'cn-field'),agree=el('input');agree.type='checkbox';agree.required=true;agree.checked=!!p.nombre;
 const link=el('a','aviso de privacidad');link.href=cfg.privacyUrl;link.target='_blank';link.rel='noopener noreferrer';aw.append(agree,document.createTextNode(' He leído el '),link);f.append(aw);
 submit(f,'Guardar datos',async()=>{
  await rpc('cn_perfil',{p_nombre:name.value.trim(),p_telefono:tel.value.trim(),p_domicilio:addr.value.trim(),p_promociones:opt.checked,p_aviso:agree.checked});
  await dashboard();message('Datos guardados.');
 });
 if(p.nombre)body.append(button('Volver a mi cuenta',()=>dashboard()));
}
async function dashboard(){
 await loadAccount();if(!account.perfil){profile();message('Completa tus datos para activar tu cuenta.');return}
 reset('Mi cuenta Navarro');body.append(el('p','Hola, '+account.perfil.nombre));
 body.append(el('p',account.cupon_disponible?'Tu cupón de primera compra: 5 % en productos participantes.':'Tu cupón ya fue usado o está reservado.'));
 body.append(button('Editar domicilio y preferencias',profile));
 body.append(button('Pedir con mi cuenta',checkout));
 if(account.pedidos?.length){body.append(el('h3','Mis pedidos'));for(const o of account.pedidos){
  body.append(el('p',o.id.slice(0,8).toUpperCase()+' · '+o.estado+' · '+fmt(o.subtotal-o.descuento)));
  if(o.estado==='pendiente')body.append(button('Ver pedido pendiente',()=>showOrder(o)));
 }}
 body.append(button('Cerrar sesión',async()=>{const t=await token().catch(()=>null);if(t)await request('/auth/v1/logout',{token:t}).catch(()=>{});save(null);account=null;login()}));
}
function cart(){
 let raw;try{raw=JSON.parse(localStorage.getItem('navarro_cart_v1')||'{}')}catch{}
 if(!raw||typeof raw!=='object')return [];
 return Object.entries(raw).map(([codigo,cantidad])=>({codigo,cantidad})).filter(x=>/^\d{5,30}$/.test(x.codigo)&&x.codigo!=='00000'&&Number.isFinite(x.cantidad)&&x.cantidad>0&&x.cantidad<=9999);
}
async function checkout(){
 if(!session){login();return}await loadAccount();if(!account.perfil){profile();return}
 let last;try{last=JSON.parse(localStorage.getItem(PENDING)||'null')}catch{}
 if(last?.id&&/^[0-9a-f-]{36}$/i.test(last.id)){
  const prior=await rpc('cn_recuperar_solicitud',{p_solicitud:last.id});
  if(prior){showOrder(prior);return}
 }
 const lines=cart();if(!lines.length){reset('Mi pedido');body.append(el('p','Agrega productos al carrito primero.'));return}
 const quote=await rpc('cn_cotizar',{p_lineas:lines});
 for(const l of quote.lineas){const visible=window.NAVARRO_PRECIOS_CATALOGO?.get(l.codigo);if(!visible||visible.cents!==l.unitario)throw Error('Hay precios pendientes de sincronizar. Pide por WhatsApp sin cupón o consulta en tienda.');}
 reset('Revisar pedido con cuenta');const f=form();
 for(const l of quote.lineas)f.append(el('p',l.cantidad+' × '+l.nombre+' · '+fmt(l.importe)));
 f.append(el('p','Subtotal: '+fmt(quote.subtotal)));
 const use=el('input');use.type='checkbox';use.checked=!!quote.cupon_disponible;use.disabled=!quote.cupon_disponible;
 const w=el('label',null,'cn-field');w.append(use,document.createTextNode(' Aplicar cupón de primera compra (5 %)'));f.append(w);
 const discount=el('p');f.append(discount);
 const update=()=>{const d=use.checked?Math.round(quote.base_cupon*0.05):0;discount.textContent='Descuento: '+fmt(d)+' · Total productos: '+fmt(quote.subtotal-d)+' (flete por confirmar)'};
 use.onchange=update;update();
 const delivery=el('input');delivery.type='checkbox';delivery.checked=!!account.perfil.domicilio;
 const dw=el('label',null,'cn-field');dw.append(delivery,document.createTextNode(' Entrega a domicilio'));f.append(dw);
 const addr=field(f,'Domicilio de entrega','text',account.perfil.domicilio,{maxLength:350,autocomplete:'street-address'});
 const toggle=()=>{addr.required=delivery.checked;addr.minLength=delivery.checked?10:0;addr.disabled=!delivery.checked};delivery.onchange=toggle;toggle();
 submit(f,'Preparar pedido para WhatsApp',async()=>{
  if(JSON.stringify(cart())!==JSON.stringify(lines)){await checkout();message('El carrito cambió. Revisa los importes otra vez.');return}
  const payload={p_lineas:lines,p_entrega:delivery.checked,p_domicilio:delivery.checked?addr.value.trim():'',p_cupon:use.checked,p_cotizacion:quote.lineas};
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)));
  const fingerprint=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');let pending;
  try{pending=JSON.parse(localStorage.getItem(PENDING)||'null')}catch{}
  if(!pending||pending.fingerprint!==fingerprint){pending={id:crypto.randomUUID(),fingerprint};localStorage.setItem(PENDING,JSON.stringify(pending))}
  const order=await rpc('cn_pedido',{...payload,p_solicitud:pending.id});
  showOrder(order);
 });
}
function showOrder(order){
 if(order.estado!=='pendiente'){reset('Pedido');body.append(el('p','Estado: '+order.estado));body.append(button('Iniciar otro pedido',async()=>{localStorage.removeItem(PENDING);await checkout()}));return}
 reset('Pedido preparado');
  body.append(el('p','Referencia '+order.id.slice(0,8).toUpperCase()));
  body.append(el('p','Total de productos: '+fmt(order.subtotal-order.descuento)+' · Pendiente de confirmación.'));
  const rows=['Hola, quiero confirmar mi pedido de Ferremateriales Navarro.','Referencia: '+order.id,'Cliente: '+account.perfil.nombre,'Celular: '+account.perfil.telefono,
   ...order.lineas.map(l=>l.cantidad+' × '+l.nombre+' ('+l.codigo+') '+fmt(l.importe)),
   'Subtotal: '+fmt(order.subtotal),'Descuento: '+fmt(order.descuento),'Total productos: '+fmt(order.subtotal-order.descuento),
   order.domicilio?'Entrega: '+order.domicilio:'Recoger en tienda','Favor de confirmar disponibilidad y flete.'];
  const a=el('a','Enviar por WhatsApp','cn-btn cn-primary');a.href='https://wa.me/'+phone+'?text='+encodeURIComponent(rows.join('\n'));a.target='_blank';a.rel='noopener noreferrer';body.append(a);
  body.append(el('p','El pedido queda pendiente hasta que la tienda confirme el pago. No se ha cobrado ni descontado stock.'));
  body.append(button('Iniciar otro pedido',async()=>{localStorage.removeItem(PENDING);await checkout()}));
}
function open(){if(!dialog.open)dialog.showModal();run(async()=>{if(session)await dashboard();else login()})}
function init(){
 const style=el('style');style.textContent=`
 .cn-btn{display:inline-block;border:1px solid #a8c4b4;background:#f1f7f2;color:#174b32;border-radius:10px;padding:10px 14px;margin:5px 3px;font:600 14px system-ui;cursor:pointer;text-decoration:none}
 .cn-primary{background:#17613d;color:#fff;border-color:#17613d}
 #cn-dialog{border:0;border-radius:18px;padding:20px;width:min(94vw,490px);max-height:88dvh;overflow:auto;background:white;color:#17392c;box-shadow:0 12px 50px #0004;z-index:99999}
 #cn-dialog::backdrop{background:#0b241f77} .cn-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
 .cn-field{display:block;margin:12px 0;font:600 14px system-ui}.cn-field input:not([type=checkbox]){display:block;width:100%;box-sizing:border-box;padding:11px;border:1px solid #a8c4b4;border-radius:8px;margin-top:5px;font:16px system-ui}
 .cn-msg{font:600 14px system-ui;color:#874315;white-space:pre-wrap}.cn-body p{margin:9px 0}
 `;document.head.append(style);
 dialog=el('dialog');dialog.id='cn-dialog';const head=el('div',null,'cn-head'),title=el('h2','Mi cuenta Navarro');
 const close=el('button','Cerrar','cn-btn');close.type='button';close.onclick=()=>dialog.close();head.append(title,close);
 body=el('div',null,'cn-body');const msg=el('p',null,'cn-msg');msg.setAttribute('role','status');dialog.append(head,body,msg);document.body.append(dialog);
 window.NAVARRO_CLIENTE_ABRIR_V1=Object.freeze({
  cuenta:open,
  pedido:()=>{if(!dialog.open)dialog.showModal();run(checkout)}
 });
 // Supabase devuelve tokens al confirmar correo o recuperar contraseña.
 const hash=new URLSearchParams(location.hash.slice(1));
 if(hash.has('access_token')&&hash.has('refresh_token')){
  const s=Object.fromEntries(hash);history.replaceState(null,'',location.pathname+location.search);
  accept(s);dialog.showModal();
  if(s.type==='recovery')run(async()=>{
   reset('Nueva contraseña');const f=form(),pw=field(f,'Nueva contraseña','password','',{required:true,minLength:8,maxLength:128,autocomplete:'new-password'});
   submit(f,'Guardar contraseña',async()=>{await request('/auth/v1/user',{method:'PUT',token:await token(),data:{password:pw.value}});await dashboard()});
  });else run(dashboard);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
