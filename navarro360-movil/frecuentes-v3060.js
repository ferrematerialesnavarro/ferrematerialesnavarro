/* NAVARRO 360 V3060 — Accesos frecuentes del historial de este navegador.
   Solo lectura de tickets; altas al carrito por la API de escaneo existente. */
(function(){
'use strict';
if(window.NAVARRO_FRECUENTES_V3060)return;
const KEY='navarro360_historial_tickets_v1';
const excluded=new Set(['00000','7777000010']);
function excludedTicket(x){
 const status=String(x?.status||'').toLowerCase();
 const type=String(x?.kind||x?.type||'').toLowerCase();
 return x?.cancelled===true||x?.canceled===true||x?.cancelado===true||x?.anulado===true||x?.voided===true||
   x?.isBudget===true||x?.presupuesto===true||!!x?.reprintOf||
   /^(cancelled|canceled|cancelado|anulado|void|presupuesto|budget|quote|cotizacion|devolucion|refund)$/.test(status)||
   /^(presupuesto|budget|quote|cotizacion|devolucion|refund|reprint)$/.test(type);
}
function rank(entries){
 if(!Array.isArray(entries))return [];
 const seen=new Set(),products=new Map();
 for(const entry of entries.slice(0,100)){
  const j=entry?.job;
  if(!j||excludedTicket(entry)||excludedTicket(j)||!['pagado','cobrar'].includes(j.state)||typeof j.jobId!=='string'||!/^[0-9a-z-]{8,80}$/i.test(j.jobId)||seen.has(j.jobId)||!Array.isArray(j.rows)||j.rows.length<1||j.rows.length>100)continue;
  const valid=j.rows.every(r=>r&&/^\d{5,30}$/.test(String(r.id))&&Number.isFinite(r.qty)&&r.qty>0&&r.qty<=9999&&Number.isSafeInteger(r.total)&&r.total>0);
  if(!valid||!Number.isSafeInteger(j.subtotal)||j.rows.reduce((a,r)=>a+r.total,0)!==j.subtotal)continue;
  seen.add(j.jobId);
  const ids=new Set(j.rows.map(r=>String(r.id)).filter(id=>!excluded.has(id)));
  const at=Date.parse(j.at||entry.receivedAt||'')||0;
  for(const id of ids){
   const row=products.get(id)||{id,tickets:0,last:0};
   row.tickets++;row.last=Math.max(row.last,at);products.set(id,row);
  }
 }
 return [...products.values()].sort((a,b)=>b.tickets-a.tickets||b.last-a.last||a.id.localeCompare(b.id));
}
window.NAVARRO_FRECUENTES_V3060=Object.freeze({version:3060,rank});
const boxes=new Set(['COMPUTADORA','PABLO','DIANA','GOLI']);
function eligible(){
 try{
  if(window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()!==true)return false;
  const recognized=window.NAVARRO_INVENTARIO_V22?.estado?.();
  const box=recognized?.reconocido?recognized.caja:window.NAVARRO_CAJA_IDENTIDAD?.codigo?.();
  return boxes.has(box);
 }catch{return false}
}
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
function init(){
 const host=document.getElementById('products');if(!host||document.getElementById('nv-frequent-v3060'))return;
 const section=document.createElement('details');section.id='nv-frequent-v3060';section.hidden=true;
 const heading=document.createElement('summary');heading.textContent='★ Productos frecuentes';
 const note=document.createElement('p');note.className='nv-frequent-note';note.textContent='Según los últimos 100 tickets de este dispositivo. Ordenados por número de tickets, no por importe.';
 const grid=document.createElement('div');grid.className='nv-frequent-grid';
 const status=document.createElement('p');status.className='nv-frequent-note';status.setAttribute('role','status');
 section.append(heading,note,grid,status);
 (host.previousElementSibling?.classList.contains('listing-head')?host.previousElementSibling:host).before(section);
 const css=document.createElement('style');css.textContent='#nv-frequent-v3060[hidden]{display:none!important}#nv-frequent-v3060{margin:8px 0 12px;border:1px solid #c4d8ca;border-radius:12px;background:#f4f9f5;color:#205e40;padding:10px 12px;font-family:system-ui}#nv-frequent-v3060 summary{font-weight:850;cursor:pointer;padding:5px 0;min-height:32px}#nv-frequent-v3060 .nv-frequent-note{font-size:12px;line-height:1.4;margin:7px 0;color:#4c6556}#nv-frequent-v3060 .nv-frequent-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:8px}#nv-frequent-v3060 button{border:1px solid #b7d1c0;border-radius:10px;background:white;color:#194c33;padding:10px;text-align:left;min-height:72px;cursor:pointer;font:750 13px/1.3 system-ui;overflow-wrap:anywhere}#nv-frequent-v3060 button small{display:block;font:600 12px/1.4 system-ui;margin-top:4px;color:#385d46}#nv-frequent-v3060 button:disabled{opacity:.55}';
 document.head.append(css);
 let signature='',busy=false;
 function refresh(){
  const allow=eligible(),search=String(document.getElementById('search')?.value||document.getElementById('search-mobile')?.value||'').trim();
  section.hidden=!allow||!!search;
  if(!allow){grid.replaceChildren();signature='';section.open=false;return}
  if(section.hidden||!section.open||busy)return;
  try{
   const list=rank(JSON.parse(localStorage.getItem(KEY)||'[]')).map(x=>{
    const p=window.NAVARRO_PRECIOS_CATALOGO?.get?.(x.id);
    return p&&Number.isSafeInteger(p.cents)&&p.cents>0?{...x,name:p.name,cents:p.cents}:null;
   }).filter(Boolean).slice(0,8);
   const next=JSON.stringify(list);
   if(next===signature)return;signature=next;
   grid.replaceChildren();
   if(!list.length){status.textContent='Los productos frecuentes aparecerán conforme registres ventas en este dispositivo.';return}
   status.textContent='';
   for(const p of list){
    const b=document.createElement('button');b.type='button';b.dataset.frequentCode=p.id;
    const title=document.createElement('strong');title.textContent=p.name;
    const sub=document.createElement('small');sub.textContent=money(p.cents)+' · '+p.tickets+' ticket(s)';
    const action=document.createElement('small');action.textContent='+ Toca para agregar';
    b.append(title,sub,action);
    b.addEventListener('click',()=>{
     if(busy||!eligible())return;
     const api=window.NAVARRO_ESCANER_AGREGAR;
     if(typeof api!=='function'){status.textContent='Catálogo no disponible. Recarga la página.';return}
     if(window.NAVARRO_CART_STORAGE_V3057?.ok?.()===false){status.textContent='Revisa el guardado del carrito antes de agregar.';return}
     if(!window.NAVARRO_PRECIOS_CATALOGO?.get?.(p.id)){status.textContent='Producto no disponible en el catálogo actual.';signature='';refresh();return}
     busy=true;b.disabled=true;
     try{
      const result=api(p.id);
      status.textContent=result?.ok?'✓ '+p.name+' agregado al carrito.':(result?.reason||'No se confirmó el agregado. Revisa el carrito.');
     }catch{status.textContent='No se confirmó el agregado. Revisa el carrito antes de repetir.'}
     finally{busy=false;b.disabled=false}
    });
    grid.append(b);
   }
  }catch{signature='';grid.replaceChildren();status.textContent='No se pudo consultar el historial local. No se modificó ningún ticket.'}
 }
 section.addEventListener('toggle',refresh);
 document.addEventListener('input',e=>{if(['search','search-mobile'].includes(e.target?.id))refresh()});
 window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){signature='';refresh()}});
 window.addEventListener('pageshow',refresh);
 window.addEventListener('navarro:historial-actualizado',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 setInterval(()=>{if(!document.hidden)refresh()},15000);
 refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();