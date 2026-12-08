/* NAVARRO 3050. Recepción de mercancía, borrador durable local y confirmación versionada por producto. */
function receptionCore(){
 const validCode=v=>/^\d{5,30}$/.test(String(v))&&!['00000','7777000010'].includes(String(v));
 const validQty=v=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=100000000&&Math.abs(v*1000-Math.round(v*1000))<1e-5;
 function add(rows,p,n,mode='sum'){
  if(!p||!validCode(p.code)||!validQty(n))throw Error('Producto o cantidad inválida.');
  const old=rows[p.code];if(old&&old.status!=='draft')throw Error('Esta línea ya se envió o está pendiente de verificar.');
  const qty=Math.round((mode==='set'?n:(old?.qty||0)+n)*1000)/1000;
  if(!validQty(qty))throw Error('Cantidad fuera de rango.');
  return {...rows,[p.code]:{code:p.code,name:String(p.name),qty,status:'draft'}};
 }
 return {validCode,validQty,add};
}
(()=>{
'use strict';
const core=receptionCore(),$=id=>document.getElementById(id),api=()=>window.NAVARRO_INVENTARIO_V22;
const inventory=$('nv29-inventory'),section=$('nv27-inventario');
if(!inventory||!section||window.NAVARRO_RECEPCION)return;
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI'];
function box(){const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=api()?.estado?.();return a?.autorizado===true&&i?.reconocido&&i?.impresora&&a.caja===i.caja&&boxes.includes(a.caja)?a.caja:null}
const key=b=>'navarro-recepcion-v3050:'+b;
const blank=()=>({id:crypto.randomUUID(),at:new Date().toISOString(),supplier:'',reference:'',rows:{}});
const el=(t,s,p)=>{const x=document.createElement(t);if(s!==undefined)x.textContent=s;if(p)p.append(x);return x};
const btn=(s,p,fn)=>{const x=el('button',s,p);x.type='button';x.className='nv27-btn';x.onclick=()=>{Promise.resolve().then(fn).catch(e=>say(e.message||'No se pudo completar la operación.'))};return x};
const field=(label,p)=>{const l=el('label',label,p);l.className='nv27-field';const x=el('input',undefined,l);x.className='nv27-input';x.type='text';return x};
const qty=n=>Number(n.toFixed(3)).toLocaleString('es-MX');
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();
let openedBox=null,busy=false;
function active(){return !!openedBox&&box()===openedBox&&!panel.hidden&&section.dataset.v27Active==='yes'&&!$('nv26-sheet')?.hidden&&!busy}
function requireBox(b){if(box()!==b||openedBox!==b||panel.hidden||section.dataset.v27Active!=='yes'||$('nv26-sheet')?.hidden)throw Error('Abre Recepción en una caja autorizada.')}
function load(b){const raw=localStorage.getItem(key(b));if(raw===null)return blank();const d=JSON.parse(raw);if(!d||typeof d.id!=='string'||!d.rows||Array.isArray(d.rows)||typeof d.rows!=='object')throw Error('Registro local inválido. No se sobrescribió.');return d}
function save(b,d){requireBox(b);const raw=JSON.stringify(d);localStorage.setItem(key(b),raw);if(localStorage.getItem(key(b))!==raw)throw Error('No se confirmó el guardado local.')}
async function locked(b,fn){if(!navigator.locks?.request)throw Error('Actualiza Safari o Chrome para usar recepción segura.');return navigator.locks.request(key(b),async()=>{requireBox(b);return fn()})}
function product(raw){
 const code=String(raw||'').trim().replace(/[\s-]/g,'');if(!core.validCode(code))return null;
 const variants=[code];if(code.length===13&&code.startsWith('0'))variants.push(code.slice(1));if(code.length===12)variants.push('0'+code);
 for(const c of variants){
  if(!core.validCode(c))continue;
  const live=window.NAVARRO_CATALOGO_V3083?.get?.(c);if(live)return {code:live.id,name:live.name};
  const p=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(c)||window.NAVARRO_PUBLICOS_V25?.listar?.()?.find(x=>String(x.code)===c);
  if(p?.name)return {code:c,name:String(p.name)};
  const base=window.NAVARRO_DB?.find(x=>String(x[0])===c);if(base)return {code:c,name:String(base[1])};
 }
 return null;
}
function say(s){status.textContent=s}
async function record(code,n,mode='sum'){
 if(!active())throw Error('Abre una recepción autorizada.');
 const b=openedBox,p=product(code);if(!p)throw Error('Código no registrado.');
 await locked(b,()=>{const d=load(b);save(b,{...d,rows:core.add(d.rows,p,n,mode)})});render();return {ok:true};
}
async function metadata(){if(!active())return;const b=openedBox,s=supplier.value.trim().slice(0,100),f=reference.value.trim().slice(0,100);await locked(b,()=>{const d=load(b);save(b,{...d,supplier:s,reference:f})})}
async function confirmLine(code){
 if(!active())return;const b=openedBox;busy=true;
 try{await locked(b,async()=>{
  const d=load(b),r=d.rows[code];if(!r||r.status!=='draft')return;
  const intent=await api().prepararEntrada(code,r.qty);
  requireBox(b);
  if(intent.box!==b)throw Error('Caja incorrecta.');
  if(!confirm(r.name+'\nExistencia actual: '+qty(intent.before)+'\nRecibido: +'+qty(r.qty)+'\nNueva existencia: '+qty(intent.after)+'\n¿Confirmar entrada?'))return;
  const pending={...r,status:'pending',intent:{...intent,name:r.name},sentAt:new Date().toISOString()};
  const next={...d,rows:{...d.rows,[code]:pending}};
  save(b,next); // Debe estar guardado antes de enviar una escritura a Windows.
  try{
   const response=await api().aplicarEntrada(pending.intent);
   if(!response?.ok)throw Error('Windows no confirmó.');
   save(b,{...next,rows:{...next.rows,[code]:{...pending,status:'done',confirmedAt:new Date().toISOString()}}});
   say('✓ Entrada confirmada: '+r.name);
  }catch(e){say('Entrada pendiente de verificar. '+e.message+' No vuelvas a sumar este producto.');}
 })}catch(e){say(e.message)}finally{busy=false;render()}
}
async function verifyLine(code){
 if(!active())return;const b=openedBox;busy=true;
 try{await locked(b,async()=>{
  const d=load(b),r=d.rows[code];if(r?.status!=='pending')return;
  const result=await api().consultarEntrada(r.intent);
  if(!result.applied){say('Windows no muestra la versión exacta de esta entrada. No se reenviará automáticamente. Revisa el movimiento con el administrador.');return}
  save(b,{...d,rows:{...d.rows,[code]:{...r,status:'done',confirmedAt:new Date().toISOString()}}});say('✓ Entrada verificada, sin volver a sumar.');
 })}catch(e){say(e.message)}finally{busy=false;render()}
}
async function removeLine(code){if(!active())return;const b=openedBox;await locked(b,()=>{const d=load(b);if(d.rows[code]?.status!=='draft')return;delete d.rows[code];save(b,d)});render()}
async function archive(){
 if(!active())return;const b=openedBox;
 await locked(b,()=>{const d=load(b),rows=Object.values(d.rows);if(!rows.length||rows.some(x=>x.status!=='done'))throw Error('Confirma todas las entradas o quita las líneas que no se han enviado.');
 if(!confirm('¿Archivar esta recepción e iniciar otra?'))return;
 const k=key(b)+':history',raw=localStorage.getItem(k),h=raw?JSON.parse(raw):[];if(!Array.isArray(h))throw Error('Historial inválido.');
 const next=[{...d,closedAt:new Date().toISOString()},...h.filter(x=>x.id!==d.id)];
 localStorage.setItem(k,JSON.stringify(next));save(b,blank());});render(true);
}
function download(){
 if(!active())return;const b=openedBox,d=load(b),h=JSON.parse(localStorage.getItem(key(b)+':history')||'[]');
 const u=URL.createObjectURL(new Blob([JSON.stringify({box:b,current:d,history:h},null,2)],{type:'application/json'})),a=el('a',undefined,document.body);a.href=u;a.download='navarro-recepciones-'+b+'.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
}
const launch=el('button','📦 Recibir mercancía',inventory);launch.type='button';launch.className='nv27-btn';launch.style.cssText='display:block;width:100%;min-height:56px;background:#17643e;color:white;border-radius:12px;font-weight:850;margin:12px 0';
const grid=inventory.querySelector('.nv29-filter-grid');if(grid)grid.after(launch);
const panel=el('section',undefined,inventory);panel.hidden=true;panel.style.cssText='margin:10px 0;padding:12px;border:1px solid #b7d9c8;border-radius:12px;background:#f5faf6';launch.after(panel);
el('h3','Recepción de mercancía',panel);el('p','Captura lo que llegó, no el total de inventario. Cada entrada se suma únicamente cuando Windows confirma una existencia privada y versionada.',panel);
const status=el('p','',panel);status.setAttribute('role','status');
const supplier=field('Proveedor (opcional)',panel),reference=field('Factura o remisión (opcional)',panel);supplier.maxLength=100;reference.maxLength=100;
supplier.onchange=()=>metadata().catch(e=>say(e.message));reference.onchange=()=>metadata().catch(e=>say(e.message));
const orderLabel=el('label','Orden de compra (opcional)',panel);orderLabel.className='nv27-field';
const orderSelect=el('select',undefined,orderLabel);orderSelect.className='nv27-input';
function orderOptions(b,d){
 orderSelect.replaceChildren();const empty=el('option','Sin orden de compra',orderSelect);empty.value='';
 let options=[];try{options=window.NAVARRO_ORDENES_COMPRA?.options?.(b)||[]}catch(e){say(e.message)}
 for(const o of options){const op=el('option',o.label,orderSelect);op.value=o.id}
 if(d.orderId&&!options.some(o=>o.id===d.orderId)){const op=el('option','Orden vinculada (no disponible)',orderSelect);op.value=d.orderId}
 orderSelect.value=d.orderId||'';
 orderSelect.disabled=busy||Object.values(d.rows).some(x=>x.status!=='draft');
}
orderSelect.onchange=async()=>{
 if(!active())return;const b=openedBox,id=orderSelect.value;
 try{await locked(b,()=>{
  const d=load(b);if(Object.values(d.rows).some(x=>x.status!=='draft'))throw Error('No cambies la orden después de confirmar una entrada.');
  const o=(window.NAVARRO_ORDENES_COMPRA?.options?.(b)||[]).find(x=>x.id===id);
  if(id&&!o)throw Error('La orden no está disponible.');
  if(!confirm(id?'¿Vincular esta recepción a '+o.label+'?':'¿Quitar la vinculación de esta recepción?'))return;
  save(b,{...d,orderId:id||null,supplier:o?.supplier||d.supplier});
 });render(true)}catch(e){say(e.message);render(true)}
};
const search=field('Nombre o código de barras',panel);search.type='text';search.inputMode='search';search.autocomplete='off';search.dataset.noCartScanner='1';
const suggestions=el('div',undefined,panel);
function lookup(){
 suggestions.replaceChildren();if(!active())return;const raw=search.value.trim();if(raw.length<2)return;
 const exact=product(raw);let list=exact?[exact]:[];
 if(!exact&&!/^\d+$/.test(raw)){
  if(typeof searchPhysical==='function')list=searchPhysical(raw,window.NAVARRO_DB||[],window.NAVARRO_PUBLICOS_V25?.listar?.()||[],window.NAVARRO_BUSCADOR_COMPLETO);
  else list=(window.NAVARRO_DB||[]).filter(p=>norm(p[1]).includes(norm(raw))).slice(0,20).map(p=>({code:String(p[0]),name:p[1]}));
 }
 list=list.filter(p=>core.validCode(p.code)).slice(0,15);
 if(!list.length)el('p','No hay coincidencias.',suggestions);
 for(const p of list)btn(p.name+' · '+p.code,suggestions,async()=>{
  const raw=prompt('Cantidad recibida de '+p.name,'1');if(raw===null)return;
  if(!/^\d+(?:[.,]\d{1,3})?$/.test(raw.trim()))throw Error('Escribe una cantidad positiva con hasta tres decimales.');
  await record(p.code,Number(raw.replace(',','.')));search.value='';suggestions.replaceChildren();
 });
}
search.oninput=lookup;
search.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();e.stopPropagation();const p=product(search.value);if(p)record(p.code,1).then(()=>{search.value='';suggestions.replaceChildren()}).catch(e=>say(e.message));else lookup()};
btn('📷 Escanear mercancía',panel,()=>{if(!active())return;if(typeof window.NAVARRO_ESCANER_RECEPCION!=='function')throw Error('Recarga la página para cargar el escáner.');return window.NAVARRO_ESCANER_RECEPCION()});
const summary=el('strong','',panel),list=el('div',undefined,panel);
function render(fields=false){
 if(panel.hidden)return;const b=openedBox;if(!b||box()!==b){panel.hidden=true;openedBox=null;return}
 const d=load(b);if(fields){supplier.value=d.supplier||'';reference.value=d.reference||''}orderOptions(b,d);
 const rows=Object.values(d.rows);summary.textContent=rows.length+' productos · '+rows.filter(x=>x.status==='done').length+' confirmados · '+rows.filter(x=>x.status==='pending').length+' por verificar';
 list.replaceChildren();
 for(const r of rows){
  const line=el('div',undefined,list);line.className='nv27-row';el('strong',r.name,line);
  el('p',r.code+' · Recibido: +'+qty(r.qty)+' · '+({draft:'Sin aplicar',pending:'POR VERIFICAR',done:'CONFIRMADO'}[r.status]||'Estado desconocido'),line);
  if(r.intent)el('small','Existencia registrada: '+qty(r.intent.before)+' → '+qty(r.intent.after),line);
  if(r.status==='draft'){
   btn('Cambiar cantidad',line,async()=>{const v=prompt('Cantidad recibida',String(r.qty));if(v===null)return;if(!/^\d+(?:[.,]\d{1,3})?$/.test(v.trim()))throw Error('Cantidad inválida.');await record(r.code,Number(v.replace(',','.')),'set')});
   btn('Quitar',line,()=>removeLine(r.code));btn('Confirmar entrada',line,()=>confirmLine(r.code));
  }else if(r.status==='pending')btn('Verificar en Windows (sin sumar)',line,()=>verifyLine(r.code));
 }
}
btn('Archivar recepción e iniciar otra',panel,archive);
btn('Descargar historial de recepciones',panel,download);
btn('Cerrar recepción',panel,()=>{if(busy)throw Error('Hay una confirmación en curso.');panel.hidden=true;openedBox=null});
launch.onclick=()=>{const b=box();if(!b){alert('Verifica los permisos de esta caja.');return}try{openedBox=b;panel.hidden=false;render(true);say('Caja '+b+' · El borrador se conserva en este dispositivo.');panel.scrollIntoView({block:'nearest'})}catch(e){say(e.message)}};
window.addEventListener('storage',e=>{if(openedBox&&e.key===key(openedBox)&&!busy)render(true)});
setInterval(()=>{launch.hidden=!box();if(openedBox&&!busy&&box()!==openedBox){panel.hidden=true;openedBox=null}},1000);
launch.hidden=!box();
window.NAVARRO_RECEPCION=Object.freeze({activo:active,buscar:product,sumar:code=>record(code,1)});
})();