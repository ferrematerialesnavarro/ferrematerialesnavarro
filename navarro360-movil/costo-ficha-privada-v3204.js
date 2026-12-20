/* Costo unitario privado de esta caja. Nunca se escribe al catálogo público. */
(()=>{
'use strict';
const cards=document.getElementById('products');
if(!cards)return;
const access=()=>window.NAVARRO_COMPRAS_V3042;
const valid=code=>/^\d{5,30}$/.test(code||'')&&!['00000','7777000010'].includes(code);
const money=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const el=(tag,txt,parent)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;parent?.append(x);return x;};
const style=el('style',null,document.head);
style.textContent='.nv-costo-ficha{display:inline-block;margin:4px 0 0;padding:4px 5px 4px 0;min-height:36px;border:0;background:transparent;color:#155d42;font:inherit;font-size:13px;font-weight:750;text-align:left;text-decoration:underline;text-underline-offset:3px;cursor:pointer}.nv-costo-ficha:focus-visible{outline:2px solid #155d42;outline-offset:2px}#nv-costo-dialog{box-sizing:border-box;width:min(92vw,390px);border:1px solid #b5c9bd;border-radius:15px;color:#132a23;background:white;padding:18px;z-index:2147483647}#nv-costo-dialog::backdrop{background:#102a20a8}#nv-costo-dialog input{box-sizing:border-box;width:100%;padding:10px;font-size:16px;margin:6px 0}#nv-costo-dialog .nv-costo-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}#nv-costo-dialog button{min-height:44px;border:1px solid #155d42;border-radius:8px;padding:8px 13px;background:white;color:#155d42;font-weight:750}#nv-costo-dialog button[type=submit]{color:white;background:#155d42}';
let dialog,active=null,raf=0,currentBox=null,dirty=true;
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint();});}

// Costos importados: solo memoria de la caja y consulta autenticada al puente.
const memory=new Map();let owner='',busy=false,retryAt=0,controller;
function ctxFor(box){
 try{
  if(!box||access()?.cajaCosto?.()!==box)return null;
  const get=k=>JSON.parse(localStorage.getItem(k)||'null');
  const p=get('navarro360_print_bridge_pair_v1'),d=get('navarro-inventario-device-v22');
  const url=String(p?.url||'').replace(/\/$/,'');
  if(!['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(url))return null;
  if(!/^[a-f0-9]{64}$/.test(p.token||'')||!/^[a-f0-9]{64}$/.test(d?.deviceToken||'')||!/^[a-f0-9-]{36}$/i.test(d?.deviceId||''))return null;
  return {key:[box,url,d.deviceId,p.token,d.deviceToken].join(':'),url,token:p.token,box,deviceId:d.deviceId,deviceToken:d.deviceToken};
 }catch{return null;}
}
function syncOwner(ctx){if((ctx?.key||'')!==owner){controller?.abort();owner=ctx?.key||'';memory.clear();retryAt=0;dirty=true;}}
let costRequest=0;
const COST_URL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/costos-caja';
function sourceOf(code){return memory.get(code)??null;}
async function panelCosts(ctx,codes,operation={},signal){
 if(!ctx||ctxFor(ctx.box)?.key!==ctx.key)throw Error('Solo una caja vinculada puede consultar costos.');
 const requestOrder=++costRequest;
 const deadline=signal?null:new AbortController();
 const timer=deadline?setTimeout(()=>deadline.abort(),9000):null;
 let r,b;
 try{
  r=await fetch(COST_URL,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:signal||deadline.signal,
  headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'read',...operation,codes,box:ctx.box,pairToken:ctx.token,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken})});
  try{b=await r.json();}catch{}
 }finally{if(timer!==null)clearTimeout(timer);}
 if(ctxFor(ctx.box)?.key!==ctx.key)throw Error('Cambió la caja. Vuelve a abrir la ficha.');
 if(!r.ok)throw Object.assign(Error(b?.error||'No se pudo conectar con el registro privado de costos.'),{status:r.status});
 const expected=new Set(codes),seen=new Set();
 if(b?.ok!==true||b.box!==ctx.box||!Array.isArray(b.rows)||b.rows.length!==codes.length||!b.rows.every(row=>{
   if(!expected.has(row?.code)||seen.has(row.code)||!/^[a-f0-9]{64}$/.test(row.revision||''))return false;
   seen.add(row.code);return row.cents===null||Number.isSafeInteger(row.cents)&&row.cents>0&&row.cents<=100000000000;
 }))throw Error('El Panel no confirmó los costos solicitados.');
 return b.rows.map(row=>({...row,requestOrder}));
}
function applyRemote(rows){
 for(const row of rows){if((memory.get(row.code)?.requestOrder??0)>(row.requestOrder??0))continue;memory.delete(row.code);memory.set(row.code,{...row,until:Date.now()+45000});}
 while(memory.size>600)memory.delete(memory.keys().next().value);dirty=true;schedule();
}
async function remote(ctx,codes){
 const api=window.NAVARRO_PUENTE_TRANSPORTE_V3104;
 if(!ctx||busy||!codes.length||document.hidden||navigator.onLine===false||Date.now()<retryAt)return;
 const req=new AbortController();controller=req;busy=true;const timeout=setTimeout(()=>req.abort(),23000);
 try{applyRemote(await panelCosts(ctx,codes,{},req.signal));}
 catch{
   if(owner!==ctx.key||req.signal.aborted)return;
   retryAt=Date.now()+30000;
   // Preserve the former read-only Windows source while the shared service reconnects.
   try{
    if(!api?.fetch)return;
    const r=await api.fetch(ctx.url+'/inventario',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:req.signal,
      headers:{Authorization:'Bearer '+ctx.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},
      body:JSON.stringify({action:'costos-lectura-v3206',codes,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken})});
    const b=await r.json();
    if(!r.ok||ctxFor(ctx.box)?.key!==ctx.key||b?.ok!==true||b.version!==3206||b.box!==ctx.box||!Array.isArray(b.rows))return;
    const rows=[];
    for(const row of b.rows)if(Array.isArray(row)&&codes.includes(row[0])&&Number.isSafeInteger(row[1])&&row[1]>0&&row[1]<=99999999&&!sourceOf(row[0])?.revision)rows.push({code:row[0],cents:row[1],source:'windows',origin:row[2],revision:null});
    applyRemote(rows);
   }catch{}
 }
 finally{clearTimeout(timeout);controller=null;busy=false;schedule();}
}

// Keep the requested cost separate from the confirmed cost until Panel acknowledges it.
const queuedPrefix='navarro-costo-ficha-pendiente-v3253:';
const identityPrefix=ctx=>queuedPrefix+ctx.box+':'+ctx.deviceId+':';
function pending(ctx,code){
 if(!ctx||!valid(code))return null;
 try{const q=JSON.parse(localStorage.getItem(identityPrefix(ctx)+code)||'null');
  return q&&/^[a-f0-9-]{36}$/i.test(q.id)&&Number.isSafeInteger(q.cents)&&q.cents>0&&q.cents<=99999999
   &&(q.expected===null||/^[a-f0-9]{64}$/.test(q.expected))?q:null;
 }catch{return null;}
}
function queueCost(ctx,code,q){
 if(!ctx||ctxFor(ctx.box)?.key!==ctx.key||!valid(code))throw Error('La caja cambió. Vuelve a abrir la ficha.');
 const key=identityPrefix(ctx)+code;
 localStorage.setItem(key,JSON.stringify(q));
 if(pending(ctx,code)?.id!==q.id)throw Error('No se pudo guardar el costo en este dispositivo.');
 dirty=true;schedule();
}
let sending=false,nextSync=0,flushOwner='';
function changed(ctx,code,q,review){
 if(ctxFor(ctx.box)?.key!==ctx.key||pending(ctx,code)?.id!==q.id)return;
 if(review)queueCost(ctx,code,{...q,review:true});
 else{localStorage.removeItem(identityPrefix(ctx)+code);dirty=true;schedule();}
}
async function flush(ctx){
 if(!ctx||sending||document.hidden||navigator.onLine===false)return;
 if(flushOwner!==ctx.key){flushOwner=ctx.key;nextSync=0;}
 if(Date.now()<nextSync)return;
 let code,q;
 try{
  const prefix=identityPrefix(ctx);
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;
   const c=k.slice(prefix.length),item=pending(ctx,c);
   if(item&&!item.review){code=c;q=item;break;}
  }
 }catch{return;}
 if(!q)return;
 sending=true;
 try{
  if(!q.expected){
   const rows=await panelCosts(ctx,[code]);
   if(pending(ctx,code)?.id!==q.id)return;
   applyRemote(rows);
   const [row]=rows;
   if(row.cents===q.cents){changed(ctx,code,q,false);return;}
   // Without a confirmed baseline, do not replace a different existing cost.
   if(row.cents!==null){changed(ctx,code,q,true);return;}
   q={...q,expected:row.revision};queueCost(ctx,code,q);
  }
  const rows=await panelCosts(ctx,[code],{op:'write',id:q.id,cents:q.cents,expected:q.expected});
  if(rows[0]?.cents!==q.cents)throw Error('No se confirmó el costo nuevo.');
  applyRemote(rows);changed(ctx,code,q,false);
 }catch(err){
  if(ctxFor(ctx.box)?.key!==ctx.key)return;
  if(err.status===409){memory.delete(code);retryAt=0;changed(ctx,code,q,true);}
  else nextSync=Date.now()+20000;
 }finally{sending=false;schedule();}
}

function paint(){
 const api=access(),box=api?.cajaCosto?.(),ctx=ctxFor(box);
 syncOwner(ctx);
 if(active&&(active.box!==box||active.ctxKey!==(ctx?.key||''))){dialog?.close();dialog?.replaceChildren();active=null;}
 if(!box){for(const x of cards.querySelectorAll('.nv-costo-ficha'))x.remove();currentBox=null;return;}
 const refresh=dirty||currentBox!==box;dirty=false;currentBox=box;
 const queue=new Set();
 for(const card of cards.querySelectorAll('article[data-card]')){
  const code=card.dataset.card,price=card.querySelector('.product-bottom .price, .product-info .price');
  const info=card.querySelector('.product-info');
  let btn=card.querySelector('.nv-costo-ficha');
  if((!price&&!info)||!valid(code)){btn?.remove();continue;}
  const imported=sourceOf(code),queued=pending(ctx,code);
  let x;try{x=api.costoFicha(code);}catch{x={cents:null};}
  if(ctx&&(!imported||imported.until<Date.now())&&queue.size<3)queue.add(code);
  if(btn&&!refresh&&btn.dataset.costoCode===code&&btn.dataset.costoImportado===String(imported?.cents??''))continue;
  if(!btn){btn=el('button');btn.type='button';btn.className='nv-costo-ficha';if(price)(price.parentNode.querySelector('.price-note')||price).after(btn);else info.append(btn);}
  btn.dataset.costoCode=code;
  btn.dataset.costoImportado=String(imported?.cents??'');
  const cost=imported?.revision?(imported.cents??x.cents):(x.cents??imported?.cents);
  const source=imported?.revision&&imported.cents!==null?'':x.cents!==null?' · solo esta caja':imported?.origin?' · '+imported.origin:'';
  const text=queued?'Costo de compra · '+money.format(queued.cents/100)+(queued.review?' · Revisar diferencia':' · Pendiente de sincronizar'):cost==null?'Capturar costo de compra':'Costo de compra · '+money.format(cost/100)+source+' ✎';
  if(btn.textContent!==text)btn.textContent=text;
 }
 void flush(ctx);
 void remote(ctx,[...queue]);
}
function parseCents(value){
 const s=value.trim().replace(',','.');
 if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(s))return null;
 const [whole,fraction='']=s.split('.');
 const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return cents>0&&cents<=99999999?cents:null;
}
function open(code,name){
 const api=access(),box=api?.cajaCosto?.();
 if(!box||!valid(code))return;
 const ctx=ctxFor(box);syncOwner(ctx);
 let prior;try{prior=api.costoFicha(code);}catch{prior={cents:null};}
 if(!dialog){
  dialog=el('dialog',null,document.body);dialog.id='nv-costo-dialog';dialog.setAttribute('aria-labelledby','nv-costo-title');
  dialog.addEventListener('close',()=>{if(!dialog.open){active=null;dialog.replaceChildren();}});
 }
 dialog.replaceChildren();
 const form=el('form',null,dialog),h=el('h2','Costo de compra',form);h.id='nv-costo-title';
 el('p',name||('Código '+code),form);
 const input=el('input',null,el('label','Costo de compra por unidad (MXN)',form));input.inputMode='decimal';input.autocomplete='off';input.maxLength=9;input.required=true;
 const imported=sourceOf(code),queued=pending(ctx,code);
 const initial=queued?.cents??(imported?.revision?(imported.cents??prior.cents):(prior.cents??imported?.cents));
 input.value=initial==null?'':(initial/100).toFixed(2);
 el('p','Se sincroniza con Proveedores. No cambia el precio de venta.',form);
 const error=el('p',queued?.review?'Hay un costo distinto en el Panel. Consultando el importe actual…':'',form);
 error.setAttribute('role','status');
 const actions=el('div',null,form);actions.className='nv-costo-actions';
 const cancel=el('button','Cancelar',actions);cancel.type='button';cancel.onclick=()=>dialog.close();
 const save=el('button','Guardar costo',actions);save.type='submit';
 const state={box,code,ctxKey:ctx?.key||'',revision:queued?.expected??imported?.revision??null,edited:false,review:!!queued?.review};active=state;
 if(state.review){state.revision=null;save.disabled=true;}
 input.addEventListener('input',()=>{state.edited=true;});
 const read=async()=>{
   if(!ctx||navigator.onLine===false)return;
   try{
    const rows=await panelCosts(ctx,[code]);
    if(active!==state)return;
    applyRemote(rows);
    const [row]=rows;state.revision=row.revision;
    if(!state.edited&&!queued)input.value=row.cents===null?(prior.cents==null?'':(prior.cents/100).toFixed(2)):(row.cents/100).toFixed(2);
    if(state.review){
     error.textContent='Costo actual en el Panel: '+(row.cents===null?'sin costo':money.format(row.cents/100))+'. Guarda solo si quieres reemplazarlo.';
     save.disabled=false;
    }
   }catch{
    if(active===state&&state.review)error.textContent='Conéctate para revisar el costo del Panel antes de reemplazarlo.';
   }
 };
 form.addEventListener('submit',event=>{
  event.preventDefault();event.stopPropagation();
  if(active!==state||save.disabled)return;
  const cents=parseCents(input.value);
  if(cents===null){error.textContent='Escribe un importe mayor a cero, con hasta dos decimales.';input.focus();return;}
  if(!ctx){error.textContent='Vuelve a abrir NAVARRO desde tu caja vinculada para guardar el costo.';return;}
  try{
   const current=pending(ctx,code);
   if(current?.review&&!state.review){error.textContent='El costo del Panel cambió. Cierra y vuelve a abrir la tarjeta para revisarlo.';return;}
   if(!current||current.cents!==cents||current.review){
    queueCost(ctx,code,{cents,id:crypto.randomUUID(),expected:state.revision});
   }
   nextSync=0;dialog.close();void flush(ctx);
  }catch(err){error.textContent=err.message||'No se pudo guardar el costo en este dispositivo.';}
 });
 if(!dialog.open)dialog.showModal();
 void read();
 input.focus();input.select();
}
cards.addEventListener('click',event=>{
 const btn=event.target.closest?.('button.nv-costo-ficha');
 if(!btn)return;
 event.preventDefault();event.stopImmediatePropagation();
 const card=btn.closest('article[data-card]');
 if(card?.dataset.card===btn.dataset.costoCode)open(card.dataset.card,card.querySelector('h3')?.textContent);
},true);
new MutationObserver(records=>{
 if(records.some(x=>[...x.addedNodes,...x.removedNodes].some(n=>n.nodeType===1&&!n.matches?.('.nv-costo-ficha')&&(n.matches?.('article[data-card],.product-bottom,.price')||n.querySelector?.('article[data-card]')))))schedule();
}).observe(cards,{childList:true,subtree:true});
window.addEventListener('navarro:stock-refresh',schedule);
window.addEventListener('navarro:puente-estado',schedule);
window.addEventListener('storage',()=>{dirty=true;schedule();});
window.addEventListener('navarro:costo-ficha-cambio',()=>{dirty=true;schedule();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){dirty=true;schedule();}});
window.addEventListener('online',()=>{nextSync=0;retryAt=0;schedule();});
setInterval(schedule,1200);schedule();
})();
