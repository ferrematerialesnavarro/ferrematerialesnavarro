/* NAVARRO 3052: órdenes de compra por caja. No modifica existencias. */
function purchaseOrderCore(){
 const validCode=x=>typeof x==='string'&&/^\d{5,30}$/.test(x)&&!['00000','7777000010'].includes(x);
 const validQty=x=>Number.isFinite(x)&&x>0&&x<=100000000&&Math.abs(x*1000-Math.round(x*1000))<1e-5;
 const round=x=>Math.round(x*1000)/1000;
 function progress(order,receipts){
  const totals=new Map(),seen=new Set();let pending=0;
  for(const d of receipts){
   if(!d||d.orderId!==order.id||typeof d.id!=='string')continue;
   for(const r of Object.values(d.rows||{})){
    if(!validCode(r.code)||!validQty(r.qty))continue;
    const key=d.id+':'+r.code;if(seen.has(key))continue;
    if(r.status!=='done'){if(r.status==='pending')pending++;continue}
    seen.add(key);totals.set(r.code,round((totals.get(r.code)||0)+r.qty));
   }
  }
  const rows=Object.values(order.rows).map(r=>({...r,received:totals.get(r.code)||0,missing:round(Math.max(0,r.qty-(totals.get(r.code)||0))),extra:round(Math.max(0,(totals.get(r.code)||0)-r.qty))}));
  return {rows,pending,unexpected:[...totals].filter(([code])=>!order.rows[code]),complete:rows.length>0&&rows.every(r=>r.missing===0)};
 }
 return {validCode,validQty,round,progress};
}
(()=>{
'use strict';
const c=purchaseOrderCore(),$=id=>document.getElementById(id),inventory=$('nv29-inventory');
if(!inventory||window.NAVARRO_ORDENES_COMPRA)return;
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI'];
function box(){const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();return a?.autorizado===true&&i?.reconocido&&i?.impresora&&a.caja===i.caja&&boxes.includes(a.caja)?a.caja:null}
const key=b=>'navarro-ordenes-compra-v3052:'+b;
function load(b){const a=JSON.parse(localStorage.getItem(key(b))||'[]');if(!Array.isArray(a))throw Error('Registro local inválido.');return a}
function receipts(b){const k='navarro-recepcion-v3050:'+b,h=JSON.parse(localStorage.getItem(k+':history')||'[]');return [JSON.parse(localStorage.getItem(k)||'null'),...h].filter(Boolean)}
function requireBox(b){if(!b||box()!==b)throw Error('Caja no autorizada.')}
async function mutate(b,fn){requireBox(b);if(!navigator.locks?.request)throw Error('Actualiza el navegador.');return navigator.locks.request(key(b),()=>{requireBox(b);const raw=JSON.stringify(fn(load(b)));localStorage.setItem(key(b),raw);if(localStorage.getItem(key(b))!==raw)throw Error('No se confirmó el guardado.');})}
const el=(t,s,p)=>{const x=document.createElement(t);if(s!==undefined)x.textContent=s;if(p)p.append(x);return x};
const btn=(s,p,fn)=>{const x=el('button',s,p);x.type='button';x.className='nv27-btn';x.onclick=()=>Promise.resolve().then(fn).catch(e=>say(e.message));return x};
const field=(s,p)=>{const l=el('label',s,p),x=el('input',undefined,l);x.className='nv27-input';return x};
const folio=o=>'OC-'+o.id.slice(0,8).toUpperCase();
let selected=null,opened=null,filter='all';
const launch=el('button','📋 Órdenes de compra',inventory);launch.type='button';launch.className='nv27-btn';launch.style.cssText='width:100%;min-height:54px;background:#17643e;color:white;border-radius:12px;margin:10px 0';
inventory.querySelector('.nv29-filter-grid')?.after(launch);
const panel=el('section',undefined,inventory);launch.after(panel);panel.hidden=true;
el('h3','Órdenes de compra',panel);el('p','Control local por caja. No modifica stock ni registra gastos. Las cantidades recibidas provienen de Recepción confirmada.',panel);
const status=el('p','',panel);status.setAttribute('role','status');function say(s){status.textContent=s}
const supplier=field('Proveedor',panel);supplier.maxLength=100;
btn('Nueva orden',panel,async()=>{const b=opened;requireBox(b);const name=supplier.value.trim();if(name.length<2)throw Error('Escribe el proveedor.');const id=crypto.randomUUID();await mutate(b,a=>[{id,supplier:name,at:new Date().toISOString(),sent:false,rows:{}},...a]);selected=id;supplier.value='';render()});
const tabs=el('div',undefined,panel);
for(const [id,label] of [['all','Todas'],['draft','Borradores'],['pending','Pendientes'],['complete','Completas']])btn(label,tabs,()=>{filter=id;render()});
const list=el('div',undefined,panel),detail=el('div',undefined,panel);
function update(b,id,fn){return mutate(b,a=>{if(!a.some(x=>x.id===id))throw Error('Orden no encontrada.');return a.map(o=>o.id===id?fn(o):o)})}
function draft(o){if(o.sent)throw Error('La orden ya fue emitida.');return o}
function state(o,r){return !o.sent?'draft':r.complete?'complete':'pending'}
function catalog(){const m=new Map();for(const p of window.NAVARRO_DB||[]){const code=String(p[0]);if(c.validCode(code))m.set(code,{code,name:String(p[1])})}for(const p of window.NAVARRO_PUBLICOS_V25?.listar?.()||[]){const code=String(p.code);if(c.validCode(code))m.set(code,{code,name:String(p.name)})}return m}
function draw(b,o,r){
 el('h3',folio(o)+' · '+o.supplier,detail);
 if(!o.sent){
  const search=field('Buscar producto o código',detail);search.dataset.noCartScanner='1';search.autocomplete='off';const hits=el('div',undefined,detail);
  search.oninput=()=>{hits.replaceChildren();const q=search.value.trim().toUpperCase();if(q.length<2)return;const m=catalog(),live=window.NAVARRO_CATALOGO_V3083?.get?.(q),exact=live?{code:live.id,name:live.name}:m.get(q);for(const p of (exact?[exact]:[...m.values()].filter(x=>(x.name+' '+x.code).toUpperCase().includes(q)).slice(0,15)))btn(p.name+' · '+p.code,hits,async()=>{const raw=prompt('Cantidad solicitada',String(o.rows[p.code]?.qty||1));if(raw===null)return;const n=Number(raw.replace(',','.'));if(!c.validQty(n))throw Error('Cantidad inválida.');await update(b,o.id,x=>({...draft(x),rows:{...x.rows,[p.code]:{...p,qty:n}}}));render()})};
 }
 for(const row of r.rows){const item=el('div',undefined,detail);item.className='nv27-row';el('strong',row.name,item);el('p','Solicitado: '+row.qty+' · Recibido: '+row.received+' · Falta: '+row.missing+(row.extra?' · Exceso: '+row.extra:''),item);if(!o.sent)btn('Quitar',item,async()=>{await update(b,o.id,x=>{draft(x);const rows={...x.rows};delete rows[row.code];return {...x,rows}});render()})}
 if(r.pending)el('p',r.pending+' líneas por verificar.',detail);
 if(r.unexpected.length)el('p','No solicitados: '+r.unexpected.map(([code,n])=>code+' × '+n).join(' · '),detail);
 if(!o.sent&&r.rows.length)btn('Emitir orden',detail,async()=>{if(!confirm('¿Fijar las cantidades solicitadas?'))return;await update(b,o.id,x=>({...draft(x),sent:true}));render()});
 if(o.sent)btn('Copiar orden para proveedor',detail,async()=>{requireBox(b);await navigator.clipboard.writeText(['FERREMATERIALES NAVARRO · '+folio(o),'Proveedor: '+o.supplier,...Object.values(o.rows).map(x=>x.code+' · '+x.name+' × '+x.qty)].join('\n'));say('Orden copiada.')});
}
function render(){if(panel.hidden)return;const b=opened;requireBox(b);const rec=receipts(b),all=load(b).map(o=>({o,r:c.progress(o,rec)}));list.replaceChildren();detail.replaceChildren();
 for(const {o,r} of all.filter(x=>filter==='all'||state(x.o,x.r)===filter))btn(folio(o)+' · '+o.supplier+' · '+({draft:'Borrador',pending:'Pendiente',complete:'Completa'})[state(o,r)],list,()=>{selected=o.id;render()});
 const item=all.find(x=>x.o.id===selected);if(item)draw(b,item.o,item.r);
}
btn('Actualizar recepciones',panel,render);btn('Cerrar órdenes',panel,()=>{panel.hidden=true;opened=null});
launch.onclick=()=>{opened=box();if(!opened){alert('Verifica permisos.');return}panel.hidden=false;try{render()}catch(e){say(e.message)}};
window.NAVARRO_ORDENES_COMPRA=Object.freeze({options:b=>{requireBox(b);return load(b).filter(o=>o.sent).map(o=>({id:o.id,label:folio(o)+' · '+o.supplier,supplier:o.supplier}))}});
setInterval(()=>{launch.hidden=!box();if(opened&&box()!==opened){panel.hidden=true;opened=null}},1000);launch.hidden=!box();
})();