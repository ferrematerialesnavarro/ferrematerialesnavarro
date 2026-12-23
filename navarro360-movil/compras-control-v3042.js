/* V30.4.2: planificación de compras local. No escribe inventario, ventas ni precios. */
function comprasCore(){
 const validCode=x=>typeof x==='string'&&/^\d{5,30}$/.test(x)&&!['00000','7777000010'].includes(x);
 const validCents=x=>Number.isSafeInteger(x)&&x>0&&x<=99999999;
 const nval=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100000000;
 const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
 function plan(rows,settings,meta,sold){
  const out=[],unknown=[];
  for(const p of rows){
   if(!validCode(p.code))continue;
   if(!p.confirmed||!nval(p.stock)||p.negative){unknown.push(p);continue}
   const m=meta[p.code]||{},min=nval(m.min)?m.min:settings.min,target=nval(m.target)&&m.target>min?m.target:Math.max(settings.target,min+1);
   if(p.stock>min)continue;
   const need=Math.max(0,Math.ceil((target-p.stock)*1000)/1000),units=sold[p.code]||0;
   out.push({...p,min,target,need,units,supplier:m.supplier||'',cost:validCents(m.cost)?m.cost:null,estimate:validCents(m.cost)?Math.round(m.cost*need):null});
  }
  out.sort((a,b)=>Number(b.stock===0)-Number(a.stock===0)||b.units-a.units||a.stock-b.stock||a.name.localeCompare(b.name,'es'));
  return {out,unknown};
 }
 function sales(jobs,meta){
  const sold={},lines=[];let revenue=0,cost=0,missingRevenue=0,missing=0;
  for(const job of jobs)for(const r of job.rows||[]){
   if(!validCode(r.id)||!nval(r.qty)||r.qty<=0||!validCents(r.total))continue;
   sold[r.id]=(sold[r.id]||0)+r.qty;
   const c=meta[r.id]?.cost;
   if(!validCents(c)){missing++;missingRevenue+=r.total;continue}
   const expense=Math.round(c*r.qty);revenue+=r.total;cost+=expense;
   lines.push({name:r.name,code:r.id,qty:r.qty,revenue:r.total,cost:expense,margin:r.total-expense});
  }
  return {sold,lines,revenue,cost,margin:revenue-cost,missing,missingRevenue};
 }
 function rotation(jobs){
  const products=new Map(),seen=new Set();let count=0;
  for(const job of jobs){
   if(!job||typeof job.jobId!=='string'||seen.has(job.jobId)||!['pagado','cobrar'].includes(job.state)||!Array.isArray(job.rows))continue;
   seen.add(job.jobId);count++;
   const inTicket=new Set();
   for(const r of job.rows){
    if(!r||!validCode(r.id)||!nval(r.qty)||r.qty<=0||!Number.isSafeInteger(r.total)||r.total<=0)continue;
    let p=products.get(r.id);
    if(!p){p={code:r.id,name:String(r.name||r.id),qty:0,revenue:0,tickets:0};products.set(r.id,p)}
    p.qty+=r.qty;p.revenue+=r.total;
    if(!inTicket.has(r.id)){p.tickets++;inTicket.add(r.id)}
   }
  }
  return {count,rows:[...products.values()].map(p=>({...p,qty:Number(p.qty.toFixed(6))}))};
 }
 function csvCell(v){let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
 return {validCode,validCents,nval,norm,plan,sales,rotation,csvCell};
}
(()=>{
'use strict';
const sec=document.getElementById('nv27-compras');
const c=comprasCore(),$=id=>document.getElementById(id);
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI'],prefix='navarro-compras-v3042:';
function box(){const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();return a?.autorizado===true&&i?.reconocido&&a.caja===i.caja&&boxes.includes(a.caja)?a.caja:null}
const blank=()=>({suppliers:[],products:{},settings:{min:5,target:10},history:[]});
function load(b){try{const x=JSON.parse(localStorage.getItem(prefix+b)||'null');return x&&Array.isArray(x.suppliers)&&x.products&&x.settings&&Array.isArray(x.history)?x:blank()}catch{return blank()}}
function save(b,x){if(box()!==b)throw Error('La caja cambió. Vuelve a abrir Compras.');const raw=JSON.stringify(x);localStorage.setItem(prefix+b,raw);if(localStorage.getItem(prefix+b)!==raw)throw Error('No se pudo guardar.');window.dispatchEvent(new Event('navarro:costo-ficha-cambio'));}

/* El almacenamiento privado de altas no depende de que exista el panel administrativo. */
function altaIdentity(){
 try{
  const i=window.NAVARRO_INVENTARIO_V22?.estado?.();
  const pair=JSON.parse(localStorage.getItem('navarro360_print_bridge_pair_v1')||'null');
  const d=JSON.parse(localStorage.getItem('navarro-inventario-device-v22')||'null');
  if(!i?.reconocido||!i.impresora||!['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(i.caja)||!pair||!['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(String(pair.url).replace(/\/$/,''))||!(/^[a-f0-9]{64}$/.test(pair.token||''))||!d||!(/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(d.deviceId||''))||!(/^[a-f0-9]{64}$/.test(d.deviceToken||'')))return null;
  return {box:i.caja,key:'navarro-altas-v3082:'+i.caja+':'+d.deviceId};
 }catch{return null}
}
function privateRead(b){
 const raw=localStorage.getItem(prefix+b);if(raw===null)return blank();
 let x;try{x=JSON.parse(raw)}catch{throw Error('Los datos privados requieren revisión; no se sobrescribieron.')}
 if(!x||!Array.isArray(x.suppliers)||!x.products||typeof x.products!=='object'||Array.isArray(x.products)||!x.settings||!Array.isArray(x.history)||x.suppliers.some(y=>!y||typeof y.id!=='string'||typeof y.name!=='string'))throw Error('Los datos privados requieren revisión; no se sobrescribieron.');
 return x;
}
// Autoriza solo la ficha local: no habilita ventas, stock ni rutas remotas.
function identidadCostoFicha(){
 try{
  const get=k=>JSON.parse(localStorage.getItem(k)||'null');
  const live=altaIdentity();
  const p=get('navarro360_print_bridge_pair_v1'),d=get('navarro-inventario-device-v22'),v=get('navarro-ventas-equipo');
  const done=get('navarro-v3070-caja-confirmada'),grant=get('navarro-v3145-caja-verificada');
  const current=window.NAVARRO_INVENTARIO_V22?.estado?.();
  const labels=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'];
  const token=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
  const url=x=>typeof x==='string'?x.replace(/\/$/,''):'';
  const dest=url(p?.url),pinned=['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(dest);
  const local=localStorage.getItem('navarro360_codigo_caja_v1');
  if(!pinned||!token(p?.token)||!token(d?.deviceToken)||!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(d?.deviceId||''))return null;
  if(localStorage.getItem('navarro-v3070-vinculo-pendiente')!==null)return null;
  if(live&&(!local||live.box===local)&&(!v||v.caja===live.box&&url(v.url)===dest&&token(v.token)))return live;
  if(!labels.includes(local)||v?.caja!==local||url(v?.url)!==dest||!token(v?.token)||current?.reconocido===true&&current.caja!==local)return null;
  const completed=done?.box===local&&url(done.url)===dest&&done.deviceId===d.deviceId;
  const now=Date.now(),recentGrant=grant?.box===local&&grant.deviceId===d.deviceId&&Number.isFinite(grant.at)&&grant.at<=now&&now-grant.at<=48*3600000;
  if(!completed&&!recentGrant)return null;
  return {box:local,key:'navarro-altas-v3082:'+local+':'+d.deviceId};
 }catch{return null}
}
const validPrecision=(p,cents)=>Number.isSafeInteger(p)&&p>=0&&p<=9999999900&&Number.isSafeInteger(cents)&&Math.round(p/100)===cents;
function costoFicha(code){
 const identity=identidadCostoFicha();
 if(!identity||!c.validCode(code))throw Error('Caja vinculada requerida.');
 const product=privateRead(identity.box).products[code],value=product?.cost,precise=product?.costPrecision;
 return {cents:c.validCents(value)||validPrecision(precise,value)?value:null,...(validPrecision(precise,value)?{costPrecision:precise}:{}),key:identity.key};
}
function guardarCostoFicha(code,cents,expected){
 const identity=identidadCostoFicha();
 if(!identity||!expected?.key||identity.key!==expected.key)throw Error('La caja cambió. Vuelve a abrir la ficha.');
 if(!c.validCents(cents))throw Error('Escribe un costo válido mayor a cero.');
 if(!c.validCode(code)||String(window.NAVARRO_PRECIOS_CATALOGO?.get?.(code)?.id||'')!==code)throw Error('No se encontró este producto en el catálogo de la caja.');
 if(costoFicha(code).cents!==expected.cents)throw Error('El costo cambió. Cierra y abre la ficha para revisar el valor actual.');
 const d=privateRead(identity.box);
 d.products[code]={...d.products[code],cost:cents};delete d.products[code].costPrecision;
 if(identidadCostoFicha()?.key!==identity.key)throw Error('La caja cambió.');
 const raw=JSON.stringify(d),key=prefix+identity.box;
 localStorage.setItem(key,raw);
 if(localStorage.getItem(key)!==raw)throw Error('No se confirmó el guardado del costo.');
 window.dispatchEvent(new Event('navarro:costo-ficha-cambio'));
 return true;
}
function proveedoresAlta(){const i=altaIdentity();if(!i)return [];try{return privateRead(i.box).suppliers.map(s=>({id:s.id,name:s.name}))}catch{return []}}
function altaPrivada(code,cost,supplier,newName,expectedKey=null,retry=false,costPrecision=null){
 const identity=altaIdentity();if(!identity||expectedKey!==null&&identity.key!==expectedKey)throw Error('Caja sin autorización para guardar el costo.');
 const b=identity.box,product=window.NAVARRO_PRECIOS_CATALOGO?.get?.(code);
 if(!c.validCode(code)||!product||String(product.id)!==code)throw Error('Producto todavía no disponible o código diferente.');
 if(cost!==null&&!(costPrecision!==null?validPrecision(costPrecision,cost):c.validCents(cost)))throw Error('Costo inválido.');
 const d=privateRead(b),old=d.products[code]||{};let id=String(supplier||'');
 const name=String(newName||'').trim();
 if(name){if(name.length<2||name.length>100)throw Error('Proveedor inválido.');const found=d.suppliers.find(s=>c.norm(s.name)===c.norm(name));if(found)id=found.id;else{id=crypto.randomUUID();d.suppliers.push({id,name,phone:''})}}
 if(id&&!d.suppliers.some(s=>s.id===id))throw Error('Proveedor no disponible.');
 if(retry&&((cost!==null&&(c.validCents(old.cost)||validPrecision(old.costPrecision,old.cost))&&(old.cost!==cost||costPrecision!==null&&(old.costPrecision??old.cost*100)!==costPrecision))||(id&&old.supplier&&old.supplier!==id)))throw Error('El costo o proveedor ya cambió; revisa la ficha en Compras.');
 d.products[code]={...old,cost:cost??old.cost??null,supplier:id||old.supplier||''};
 if(cost!==null){if(costPrecision!==null)d.products[code].costPrecision=costPrecision;else delete d.products[code].costPrecision;}
 if(altaIdentity()?.key!==identity.key)throw Error('La caja cambió.');
 const raw=JSON.stringify(d);localStorage.setItem(prefix+b,raw);
 if(localStorage.getItem(prefix+b)!==raw)throw Error('No se confirmó el guardado del costo.');
 window.dispatchEvent(new Event('navarro:costo-ficha-cambio'));
 if(costPrecision!==null&&window.NAVARRO_COSTO_PRECISO_V3285?.alta?.(code,cost,costPrecision)!==true)throw Error('Costo conservado aquí; falta programar su sincronización.');
 return true;
}
window.NAVARRO_COMPRAS_V3042=Object.freeze({render:()=>{},altaPrivada,proveedoresAlta,costoFicha,guardarCostoFicha,cajaCosto:()=>identidadCostoFicha()?.box||null});
if(!sec)return;

const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
const qty=n=>Number(n.toFixed(3)).toLocaleString('es-MX');
const el=(t,s,p)=>{const x=document.createElement(t);if(s!==undefined)x.textContent=s;if(p)p.append(x);return x};
const btn=(t,p,fn)=>{const b=el('button',t,p);b.type='button';b.className='nv27-btn';b.onclick=()=>{try{const x=fn();if(x?.catch)x.catch(e=>message(e.message))}catch(e){message(e.message)}};return b};
const field=(label,p,type='text')=>{const l=el('label',label,p);l.className='nv27-field';const x=el('input',undefined,l);x.type=type;x.className='nv27-input';return x};
const select=(label,items,p)=>{const l=el('label',label,p);l.className='nv27-field';const s=el('select',undefined,l);s.className='nv27-input';for(const [v,t] of items){const o=el('option',t,s);o.value=v}return s};
const status=el('p','',sec);status.setAttribute('role','status');
function message(t){status.textContent=t}
const host=el('div',undefined,sec),nav=el('div',undefined,host);nav.className='nv27-actions';
let mode='restock',term='',limit=30,busy=false,sectionBody=el('div',undefined,host),lastBox=null;
const labels=[['restock','Resurtido'],['suppliers','Proveedores y costos'],['profits','Ganancias estimadas'],['rotation','Productos más vendidos'],['prices','Historial de precios']];
for(const [id,label] of labels)btn(label,nav,()=>{mode=id;term='';limit=30;render()});
function catalog(){
 const map=new Map();
 for(const r of window.NAVARRO_DB||[]){const code=String(r[0]);if(c.validCode(code))map.set(code,{code,name:String(r[1])})}
 for(const p of window.NAVARRO_PUBLICOS_V25?.listar?.()||[]){if(c.validCode(p.code))map.set(p.code,{code:p.code,name:p.name})}
 return map;
}
function jobs(days){
 const api=window.NAVARRO_HISTORIAL,cut=Date.now()-days*86400000,seen=new Set(),out=[];
 for(const r of api?.list?.()||[]){if(seen.has(r.jobId))continue;seen.add(r.jobId);const j=api.get(r.jobId);if(j&&['pagado','cobrar'].includes(j.state)&&Date.parse(j.at)>=cut&&Date.parse(j.at)<=Date.now())out.push(j)}
 return out;
}
function download(name,body,type){
 const uri=URL.createObjectURL(new Blob([body],{type})),a=el('a',undefined,document.body);a.href=uri;a.download=name;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),3000);
}
function csv(name,rows){download(name,'\uFEFF'+rows.map(r=>r.map(c.csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')}
function supplierName(d,id){return d.suppliers.find(x=>x.id===id)?.name||'Sin proveedor'}
function listRow(p,t,sub){const r=el('div',undefined,p);r.className='nv27-row';el('strong',t,r);if(sub)el('small',sub,r);return r}
function configProduct(b,d,code){
 if(!box()||box()!==b)throw Error('Caja no autorizada');
 const p=catalog().get(code);if(!p)throw Error('Código no encontrado en catálogo');
 const old=d.products[code]||{};
 const dlg=el('dialog',undefined,document.body);dlg.style.cssText='width:min(90vw,440px);border:1px solid #bad0c1;border-radius:14px;padding:16px;max-height:85dvh;overflow:auto;color:#183629;background:white';
 el('h3',p.name,dlg);el('p','Código '+code+' · Datos privados guardados en esta caja.',dlg);
 const cost=field('Costo de compra por unidad ($)',dlg,'number');cost.min='0.01';cost.step='0.01';cost.value=old.cost?String(old.cost/100):'';
 const supplier=select('Proveedor',[['','Sin asignar'],...d.suppliers.map(x=>[x.id,x.name])],dlg);supplier.value=old.supplier||'';
 const min=field('Existencia mínima (opcional)',dlg,'number');min.step='0.001';min.min='0';min.value=old.min??'';
 const target=field('Existencia objetivo (opcional)',dlg,'number');target.step='0.001';target.min='0';target.value=old.target??'';
 const msg=el('p','',dlg);const close=()=>{dlg.close();dlg.remove()};dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 btn('Guardar datos',dlg,()=>{
  const fresh=load(b),v=cost.value.trim()===''?null:Math.round(Number(cost.value)*100),m=min.value===''?null:Number(min.value),t=target.value===''?null:Number(target.value);
  if(v!==null&&!c.validCents(v)||m!==null&&!c.nval(m)||t!==null&&(!c.nval(t)||t<=(m??fresh.settings.min))){msg.textContent='Revisa costo, mínimo y objetivo; el objetivo debe superar el mínimo.';return}
  if(supplier.value&&!fresh.suppliers.some(x=>x.id===supplier.value)){msg.textContent='El proveedor cambió. Vuelve a abrir.';return}
  fresh.products[code]={cost:v,min:m,target:t,supplier:supplier.value};save(b,fresh);close();render();
 });btn('Cancelar',dlg,close);dlg.showModal();
}
function restock(b,d,p){
 const read=window.NAVARRO_INVENTARIO_V22?.lectorExistencias?.()||(()=>({stock:null,confirmed:false}));
 const rows=Array.from(catalog().values(),x=>({...x,...read(x.code)})),sold=c.sales(jobs(30),d.products).sold,plan=c.plan(rows,d.settings,d.products,sold);
 el('p','Prioridad: agotados confirmados, luego los de mayor salida según los últimos 100 tickets disponibles en este dispositivo. Existencias antiguas o negativas quedan fuera de la compra automática.',p);
 const min=field('Mínimo general',p,'number'),target=field('Objetivo general',p,'number');min.value=d.settings.min;target.value=d.settings.target;for(const f of [min,target]){f.min='0';f.step='0.001'}
 btn('Guardar niveles',p,()=>{const m=Number(min.value),t=Number(target.value);if(min.value===''||target.value===''||!c.nval(m)||!c.nval(t)||t<=m)throw Error('El objetivo debe ser mayor que el mínimo.');const x=load(b);x.settings={min:m,target:t};save(b,x);render()});
 btn('Actualizar existencias',p,async()=>{if(busy)return;busy=true;message('Consultando existencias…');try{await window.NAVARRO_INVENTARIO_V22?.recargarTodo?.();await window.NAVARRO_PUBLICOS_V25?.recargar?.()}finally{busy=false;render()}});
 const summary=el('div',undefined,p);summary.className='nv27-row';el('strong',plan.out.length+' por resurtir · '+plan.out.filter(x=>x.stock===0).length+' agotados',summary);el('small',plan.unknown.length+' por verificar · '+plan.out.filter(x=>x.cost===null).length+' sin costo de compra',summary);
 const budget=plan.out.reduce((a,x)=>a+(x.estimate||0),0);el('strong','Compra estimada con costos registrados: '+money(budget),summary);
 const q=field('Buscar por código, producto o proveedor',p,'search');q.value=term;const output=el('div',undefined,p),bar=el('div',undefined,p);
 function filtered(){const needle=c.norm(term);return plan.out.filter(x=>!needle||c.norm(x.name+' '+x.code+' '+supplierName(d,x.supplier)).includes(needle))}
 function draw(){output.replaceChildren();bar.replaceChildren();const a=filtered();if(!a.length)el('p','No hay productos confirmados que coincidan. Verifica la conexión y los niveles.',output);for(const x of a.slice(0,limit)){
  const row=listRow(output,x.name,x.code+' · '+(x.stock===0?'AGOTADO':'Stock '+qty(x.stock))+' · Comprar '+qty(x.need)+' · Salida local 30 días: '+qty(x.units));
  el('small',supplierName(d,x.supplier)+' · '+(x.estimate===null?'Costo sin registrar':money(x.estimate)+' estimado'),row);
  btn('Proveedor, costo y niveles',row,()=>configProduct(b,d,x.code));
 }
 if(a.length>limit)btn('Ver más ('+Math.min(limit,a.length)+' de '+a.length+')',bar,()=>{limit+=30;draw()})}
 q.oninput=()=>{term=q.value;limit=30;draw()};draw();
 btn('Descargar lista de compra CSV',p,()=>{if(box()!==b)throw Error('Caja no autorizada');csv('navarro-lista-compra.csv',[['Código','Producto','Existencia confirmada','Sugerencia','Proveedor','Costo unitario MXN','Estimado MXN'],...filtered().map(x=>[x.code,x.name,x.stock,x.need,supplierName(d,x.supplier),x.cost===null?'':(x.cost/100).toFixed(2),x.estimate===null?'':(x.estimate/100).toFixed(2)])])});
}
function suppliers(b,d,p){
 el('p','Directorio y costos privados de esta caja. Todavía no se comparten entre dispositivos. No registra deudas ni recepción de mercancía.',p);
 const name=field('Nombre del proveedor',p),phone=field('Teléfono (opcional)',p,'tel');
 btn('Agregar proveedor',p,()=>{const n=name.value.trim(),ph=phone.value.trim();if(n.length<2||n.length>100||ph.length>40)throw Error('Revisa el nombre y teléfono.');const x=load(b);if(x.suppliers.some(s=>c.norm(s.name)===c.norm(n)))throw Error('El proveedor ya está registrado.');x.suppliers.push({id:crypto.randomUUID(),name:n,phone:ph});save(b,x);render()});
 for(const s of d.suppliers){const count=Object.values(d.products).filter(x=>x.supplier===s.id).length;listRow(p,s.name,(s.phone||'Sin teléfono')+' · '+count+' productos asignados')}
 el('h4','Asignar producto y costo',p);
 const code=field('Código de barras o nombre',p,'search');const output=el('div',undefined,p),map=catalog();
 code.oninput=()=>{output.replaceChildren();const needle=c.norm(code.value.trim());if(needle.length<2)return;const matches=[...map.values()].filter(x=>x.code===needle||c.norm(x.name+' '+x.code).includes(needle)).slice(0,20);for(const x of matches){const row=listRow(output,x.name,x.code);btn('Asignar proveedor y costo',row,()=>configProduct(b,d,x.code))}};
 el('h4','Productos configurados',p);
 for(const [id,x] of Object.entries(d.products).slice(0,100)){
  const row=listRow(p,map.get(id)?.name||id,id+' · '+supplierName(d,x.supplier)+' · '+(c.validCents(x.cost)?money(x.cost):'Sin costo'));
  btn('Editar',row,()=>configProduct(b,d,id));
 }
 btn('Respaldar proveedores y costos JSON',p,()=>{if(box()!==b)throw Error('Caja no autorizada');download('navarro-compras-'+b+'.json',JSON.stringify(load(b),null,2),'application/json')});
}
function profits(b,d,p){
 el('p','Estimación de margen bruto con COSTOS ACTUALES, no utilidad contable histórica. Incluye ventas pagadas y por cobrar del historial de este dispositivo (máximo 100); no consolida cajas ni devoluciones. Excluye flete y productos varios.',p);
 const period=select('Periodo',[['7','Últimos 7 días'],['30','Últimos 30 días'],['90','Últimos 90 días']],p),out=el('div',undefined,p);period.value='30';
 const draw=()=>{out.replaceChildren();const js=jobs(Number(period.value)),v=c.sales(js,d.products);listRow(out,'Ingresos con costo conocido: '+money(v.revenue),'Costo estimado: '+money(v.cost));listRow(out,'Margen bruto estimado: '+money(v.margin),v.revenue?'Margen: '+(100*v.margin/v.revenue).toFixed(1)+'%':'Sin líneas con costo registrado');listRow(out,'Ventas sin costo: '+money(v.missingRevenue),v.missing+' líneas excluidas · '+js.length+' tickets consultados');for(const r of v.lines.slice(0,40))listRow(out,r.name,qty(r.qty)+' · Venta '+money(r.revenue)+' · Costo '+money(r.cost)+' · Margen '+money(r.margin))};period.onchange=draw;draw();
}
function rotation(b,d,p){
 el('h3','Productos más vendidos',p);
 el('p','Análisis local de tickets pagados y por cobrar de esta caja (máximo 100 guardados). Excluye flete y productos varios. No consolida otras cajas ni descuenta cancelaciones que no consten en el historial local.',p);
 const period=select('Periodo móvil',[['7','Últimos 7 días'],['30','Últimos 30 días'],['90','Últimos 90 días']],p);period.value='30';
 const order=select('Ordenar por',[['revenue','Mayor importe vendido'],['tickets','Mayor número de tickets'],['qty','Mayor cantidad vendida']],p);
 const search=field('Buscar producto o código',p,'search');
 const summary=el('div',undefined,p),out=el('div',undefined,p),more=el('div',undefined,p);
 let cap=30,stats=null;
 function rows(){const needle=c.norm(search.value.trim()),key=order.value;return (stats?.rows||[]).filter(x=>!needle||c.norm(x.name+' '+x.code).includes(needle)).sort((a,z)=>z[key]-a[key]||z.revenue-a.revenue||a.code.localeCompare(z.code))}
 function draw(){
  if(box()!==b){out.replaceChildren();summary.replaceChildren();more.replaceChildren();message('Caja no autorizada.');return}
  summary.replaceChildren();out.replaceChildren();more.replaceChildren();
  const list=rows(),total=stats.rows.reduce((sum,x)=>sum+x.revenue,0);
  listRow(summary,stats.count+' tickets consultados · '+stats.rows.length+' productos distintos','Importe de mercancía: '+money(total));
  if(!list.length){el('p','No hay productos registrados en este periodo que coincidan con la búsqueda.',out);return}
  const max=list[0][order.value]||1;
  const read=window.NAVARRO_INVENTARIO_V22?.lectorExistencias?.()||(()=>({confirmed:false}));
  const map=catalog();
  list.slice(0,cap).forEach((x,i)=>{
   const row=listRow(out,(i+1)+'. '+(map.get(x.code)?.name||x.name),x.code+' · Cantidad: '+qty(x.qty)+' · '+x.tickets+' tickets');
   el('strong',money(x.revenue),row);
   const stock=read(x.code);
   el('small',stock?.confirmed&&c.nval(stock.stock)?(stock.stock===0?'AGOTADO · ': 'Existencia confirmada: '+qty(stock.stock)+' · ')+ 'Consulta resurtido para planificar compras.':'Existencia por verificar',row);
   const bar=el('div',undefined,row);bar.style.cssText='height:7px;background:#e8f0eb;border-radius:8px;overflow:hidden;width:100%';
   const fill=el('div',undefined,bar);fill.style.cssText='height:100%;background:#236b45;border-radius:8px;width:'+Math.max(0,Math.min(100,100*x[order.value]/max))+'%';
  });
  if(list.length>cap)btn('Ver más productos',more,()=>{cap+=30;draw()});
 }
 function refresh(){if(box()!==b)return;stats=c.rotation(jobs(Number(period.value)));cap=30;draw()}
 period.onchange=refresh;order.onchange=()=>{cap=30;draw()};search.oninput=()=>{cap=30;draw()};
 btn('Actualizar análisis',p,refresh);
 btn('Descargar productos vendidos CSV',p,()=>{if(box()!==b)throw Error('Caja no autorizada');csv('navarro-productos-vendidos-'+b+'-'+period.value+'dias.csv',[['Código','Producto','Cantidad vendida','Tickets','Importe MXN'],...rows().map(x=>[x.code,x.name,x.qty,x.tickets,(x.revenue/100).toFixed(2)])])});
 refresh();
}
function history(b,d,p){
 el('p','Cambios oficiales confirmados desde esta caja a partir de V30.4.2. La auditoría completa de las cuatro cajas requerirá consultar la base de Windows.',p);
 const map=catalog();if(!d.history.length)el('p','Todavía no hay cambios confirmados registrados en esta caja.',p);
 for(const x of d.history.slice(0,100))listRow(p,map.get(x.code)?.name||x.code,x.code+' · '+money(x.before)+' → '+money(x.after)+' · '+x.box+' · '+new Date(x.at).toLocaleString('es-MX'));
 btn('Exportar historial local CSV',p,()=>{if(box()!==b)throw Error('Caja no autorizada');csv('navarro-precios-historial-'+b+'.csv',[['Código','Anterior MXN','Nuevo MXN','Caja','Fecha observada'],...load(b).history.map(x=>[x.code,x.before/100,x.after/100,x.box,x.at])])});
}
function render(){
 const b=box();host.hidden=!b;if(!b){sectionBody.replaceChildren();message('Comprueba la vinculación en Permisos para consultar las herramientas.');lastBox=null;return}
 if(lastBox!==b){lastBox=b;term='';limit=30}
 if(sec.dataset.v27Active!=='yes')return;
 message('Caja '+b+' · Planificación privada local. No modifica stock ni ventas.');sectionBody.replaceChildren();const d=load(b);
 ({restock,suppliers,profits,rotation,prices:history}[mode]||restock)(b,d,sectionBody);
}
window.addEventListener('navarro:precio-oficial-confirmado',e=>{
 const b=box(),x=e.detail;if(!b||!x||x.box!==b||!c.validCode(x.code)||!c.validCents(x.before)||!c.validCents(x.after)||x.before===x.after||typeof x.id!=='string')return;
 try{const d=load(b);if(d.history.some(r=>r.id===x.id))return;d.history=[x,...d.history].slice(0,500);save(b,d)}catch{message('Cambio de precio confirmado, pero no se pudo guardar el historial local.')}
});
window.NAVARRO_COMPRAS_V3042=Object.freeze({render,altaPrivada,proveedoresAlta,costoFicha,guardarCostoFicha,cajaCosto:()=>identidadCostoFicha()?.box||null});render();
setInterval(()=>{if(sec.dataset.v27Active==='yes'&&!$('nv26-sheet')?.hidden){const b=box();if(b!==lastBox)render()}},2000);
})();
