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
function syncOwner(ctx){if((ctx?.key||'')!==owner){controller?.abort();owner=ctx?.key||'';memory.clear();retryAt=0;connectivity='pending';dirty=true;}}
let costRequest=0;
const validPrecision=(p,c)=>Number.isSafeInteger(p)&&p>=0&&Number.isSafeInteger(c)&&Math.round(p/100)===c;
const precisionOf=x=>x&&x.cents!==null&&Number.isSafeInteger(x.cents)?validPrecision(x.costPrecision,x.cents)?x.costPrecision:x.cents*100:null;
const costMoney=x=>precisionOf(x)===null?'sin costo':new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2,maximumFractionDigits:4}).format(precisionOf(x)/10000);
const inputCost=x=>precisionOf(x)===null?'':String(precisionOf(x)/10000);
const COST_URL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/costos-caja';
// Persist only an unresolved marker scoped to the already linked box/device. It carries
// no monetary amount and does not authorize a write. A fresh authenticated result clears it.
const conflictKey=(ctx,code)=>'navarro-costo-conflicto-v134:'+ctx.box+':'+ctx.deviceId+':'+code;
function unresolvedMarker(ctx,code){
 if(!ctx||!valid(code))return null;
 try{const m=JSON.parse(localStorage.getItem(conflictKey(ctx,code))||'null');
  return m&&/^[a-f0-9]{64}$/.test(m.revision||'')&&Number.isSafeInteger(m.at)?{code,cents:null,source:'conflict',conflict:true,revision:m.revision,markerAt:m.at,until:0,persisted:true}:null;
 }catch{return null;}
}
function rememberConflict(ctx,row){
 if(!ctx||!valid(row.code)||!row.revision)return;
 try{const k=conflictKey(ctx,row.code),prior=unresolvedMarker(ctx,row.code);
  if(remoteConflict(row)){if(prior?.revision!==row.revision)localStorage.setItem(k,JSON.stringify({revision:row.revision,at:Date.now()}));}
  else if(!prior||Number.isSafeInteger(row.requestedAt)&&row.requestedAt>prior.markerAt)localStorage.removeItem(k);
 }catch{}
}
function sourceOf(code,ctx){const row=memory.get(code),m=unresolvedMarker(ctx,code);if(m)return remoteConflict(row)&&row.revision===m.revision?row:m;return row??null;}
async function panelCosts(ctx,codes,operation={},signal){
 if(!ctx||ctxFor(ctx.box)?.key!==ctx.key)throw Error('Solo una caja vinculada puede consultar costos.');
 const requestOrder=++costRequest,requestedAt=Date.now();
 const deadline=signal?null:new AbortController();
 const timer=deadline?setTimeout(()=>deadline.abort(),9000):null;
 let r,b;
 try{
  r=await fetch(COST_URL,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:signal||deadline.signal,
  headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'read',precisionVersion:1,...operation,codes,box:ctx.box,pairToken:ctx.token,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken})});
  try{b=await r.json();}catch{}
 }finally{if(timer!==null)clearTimeout(timer);}
 if(ctxFor(ctx.box)?.key!==ctx.key)throw Error('Cambió la caja. Vuelve a abrir la ficha.');
 if(!r.ok)throw Object.assign(Error(b?.error||'No se pudo conectar con el registro privado de costos.'),{status:r.status});
 const expected=new Set(codes),seen=new Set();
 if(b?.ok!==true||b.precisionVersion!==1||b.box!==ctx.box||!Array.isArray(b.rows)||b.rows.length!==codes.length||!b.rows.every(row=>{
   if(!expected.has(row?.code)||seen.has(row.code)||!/^[a-f0-9]{64}$/.test(row.revision||''))return false;
   seen.add(row.code);
   if(row.source==='conflict'||row.conflict===true)return row.source==='conflict'&&row.conflict===true&&row.cents===null&&Array.isArray(row.candidates)&&row.candidates.length>=2&&row.candidates.length<=8&&row.candidates.every(c=>c&&['card','note'].includes(c.source)&&Number.isSafeInteger(c.cents)&&c.cents>=0&&c.cents<=100000000000&&(c.costPrecision===undefined||validPrecision(c.costPrecision,c.cents)));
   return row.cents===null||Number.isSafeInteger(row.cents)&&row.cents>=0&&row.cents<=100000000000&&(row.costPrecision===undefined&&row.cents>0||validPrecision(row.costPrecision,row.cents));
 }))throw Error('El Panel no confirmó los costos solicitados.');
 return b.rows.map(row=>({...row,requestOrder,requestedAt}));
}
const remoteConflict=row=>!!row?.revision&&row.cents===null&&(row.source==='conflict'||row.conflict===true);
function applyRemote(rows,ttl=180000,ctx=null){
 for(const row of rows){
  const old=sourceOf(row.code,ctx);
  if((old?.requestOrder??0)>(row.requestOrder??0))continue;
  // A fallback must not overwrite a confirmed Panel purchase or manual edit.
  if(!row.revision&&(remoteConflict(old)||old?.revision&&old.cents!==null&&old.source!=='windows'&&old.until>Date.now()))continue;
  rememberConflict(ctx,row);
  memory.delete(row.code);memory.set(row.code,{...row,until:Date.now()+ttl});
 }
 while(memory.size>600)memory.delete(memory.keys().next().value);dirty=true;schedule();
}
let connectivity='pending';
async function remote(ctx,codes){
 const api=window.NAVARRO_PUENTE_TRANSPORTE_V3104;
 if(!ctx||busy||!codes.length||document.hidden||navigator.onLine===false||Date.now()<retryAt)return;
 const req=new AbortController();controller=req;busy=true;
 const panelDeadline=setTimeout(()=>req.abort(),9000);
 try{
  applyRemote(await panelCosts(ctx,codes,{},req.signal),180000,ctx);connectivity='panel';
 }catch(err){
   if(owner!==ctx.key)return;
   if(err.status===403){connectivity='unavailable';retryAt=Date.now()+15000;return;}
   // Give the authorized Windows read its own time budget, even if the Panel timed out.
   // Never treat a failed connection as a confirmed missing cost.
   connectivity='unavailable';retryAt=Date.now()+6000;
   const fallback=new AbortController();controller=fallback;
   const windowsDeadline=setTimeout(()=>fallback.abort(),7500);
   try{
    if(!api?.fetch)return;
    const requestOrder=++costRequest;
    const r=await api.fetch(ctx.url+'/inventario',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:fallback.signal,
      headers:{Authorization:'Bearer '+ctx.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},
      body:JSON.stringify({action:'costos-lectura-v3206',codes,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken})});
    if(r.status===429)retryAt=Date.now()+15000;
    if(!r.ok||ctxFor(ctx.box)?.key!==ctx.key)return;
    const b=await r.json();
    if(b?.ok!==true||b.version!==3206||b.box!==ctx.box||!Array.isArray(b.rows)||b.rows.length!==codes.length)return;
    const seen=new Set(),rows=[];
    for(const row of b.rows){
     if(!Array.isArray(row)||row.length!==3||!codes.includes(row[0])||seen.has(row[0]))return;
     seen.add(row[0]);
     const [code,cents,origin]=row;
     if(cents===null&&origin===null){rows.push({code,cents:null,source:'unverified',revision:null,requestOrder});continue;}
     if(!Number.isSafeInteger(cents)||cents<1||cents>99999999||!['SIFO','Truper','MANUAL','Manual'].includes(origin))return;
     rows.push({code,cents,source:'windows',origin,revision:null,requestOrder});
    }
    applyRemote(rows,45000,ctx);
   }catch{}finally{clearTimeout(windowsDeadline);}
 }
 finally{clearTimeout(panelDeadline);controller=null;busy=false;dirty=true;schedule();}
}
function displayCost(local,remote){
 if(remoteConflict(remote))return {cents:null,source:'',conflict:true};
 if(remote?.revision&&remote.cents!==null&&remote.source!=='windows')return {cents:remote.cents,costPrecision:remote.costPrecision,source:''};
 if(local?.cents!=null)return {cents:local.cents,costPrecision:local.costPrecision,source:' · solo esta caja'};
 return {cents:remote?.cents??null,costPrecision:remote?.costPrecision,source:remote?.source==='windows'&&remote?.origin?' · '+remote.origin:''};
}

// Keep the requested cost separate from the confirmed cost until Panel acknowledges it.
const queuedPrefix='navarro-costo-ficha-pendiente-v3253:';
const identityPrefix=ctx=>queuedPrefix+ctx.box+':'+ctx.deviceId+':';
function pending(ctx,code){
 if(!ctx||!valid(code))return null;
 try{const q=JSON.parse(localStorage.getItem(identityPrefix(ctx)+code)||'null');
  return q&&/^[a-f0-9-]{36}$/i.test(q.id)&&Number.isSafeInteger(q.cents)&&q.cents>=0&&q.cents<=99999999&&(q.costPrecision===undefined?q.cents>0:validPrecision(q.costPrecision,q.cents))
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
   applyRemote(rows,180000,ctx);
   const [row]=rows;
   if(precisionOf(row)===precisionOf(q)){changed(ctx,code,q,false);return;}
   // Without a confirmed baseline, do not replace a different existing cost.
   if(row.cents!==null||remoteConflict(row)){changed(ctx,code,q,true);return;}
   q={...q,expected:row.revision};queueCost(ctx,code,q);
  }
  const rows=await panelCosts(ctx,[code],{op:'write',id:q.id,cents:q.cents,costPrecision:precisionOf(q),expected:q.expected,...(q.confirmConflict===true?{confirmConflict:true}:{})});
  if(precisionOf(rows[0])!==precisionOf(q))throw Error('No se confirmó el costo exacto.');
  applyRemote(rows,180000,ctx);changed(ctx,code,q,false);
 }catch(err){
  if(ctxFor(ctx.box)?.key!==ctx.key)return;
  if(err.status===409){memory.delete(code);retryAt=0;changed(ctx,code,q,true);}
  else nextSync=Date.now()+20000;
 }finally{sending=false;schedule();}
}

window.NAVARRO_COSTO_PRECISO_V3285=Object.freeze({alta(code,cents,costPrecision){const ctx=ctxFor(access()?.cajaCosto?.());if(!ctx||!valid(code)||!validPrecision(costPrecision,cents))return false;const q=pending(ctx,code);if(q){if(precisionOf(q)!==costPrecision)return false;return true;}queueCost(ctx,code,{cents,costPrecision,id:crypto.randomUUID(),expected:null});nextSync=0;void flush(ctx);return true;}});
function paint(){
 const api=access(),box=api?.cajaCosto?.(),ctx=ctxFor(box);
 syncOwner(ctx);
 if(active&&(active.box!==box||active.ctxKey!==(ctx?.key||''))){dialog?.close();dialog?.replaceChildren();active=null;}
 if(!box){for(const x of cards.querySelectorAll('.nv-costo-ficha'))x.remove();currentBox=null;return;}
 const refresh=dirty||currentBox!==box;dirty=false;currentBox=box;
 const wanted=new Map();
 for(const card of cards.querySelectorAll('article[data-card]')){
  const code=card.dataset.card,price=card.querySelector('.product-bottom .price, .product-info .price');
  const info=card.querySelector('.product-info');
  let btn=card.querySelector('.nv-costo-ficha');
  if((!price&&!info)||!valid(code)){btn?.remove();continue;}
  const imported=sourceOf(code,ctx),queued=pending(ctx,code);
  let x;try{x=api.costoFicha(code);}catch{x={cents:null};}
  if(ctx&&(!imported||imported.until<Date.now())){
   const r=card.getBoundingClientRect();
   // The most useful cards are the scan result and the ones actually on screen.
   const scan=cards.dataset.nv3094Exact===code;
   if(scan||(r.height>0&&r.bottom>=-120&&r.top<=(window.innerHeight||800)+120)){
    const rank=(scan?0:r.bottom>=0&&r.top<=(window.innerHeight||800)?1:2)*2+Number(!!imported);
    if(rank<(wanted.get(code)??Infinity))wanted.set(code,rank);
   }
  }
  if(btn&&!refresh&&btn.dataset.costoCode===code&&btn.dataset.costoImportado===String(precisionOf(imported)??''))continue;
  if(!btn){btn=el('button');btn.type='button';btn.className='nv-costo-ficha';if(price)(price.parentNode.querySelector('.price-note')||price).after(btn);else info.append(btn);}
  btn.dataset.costoCode=code;
  btn.dataset.costoImportado=String(precisionOf(imported)??'');
  const shown=displayCost(x,imported),{cents:cost,source}=shown;
  const text=remoteConflict(imported)?'Costo de compra · Pendiente de confirmar'+(queued?' · Revisar captura guardada':'') :queued?'Costo de compra · '+costMoney(queued)+(queued.review?' · Revisar diferencia':' · Pendiente de sincronizar'):cost==null?(imported?.revision?'Capturar costo de compra':navigator.onLine===false||connectivity==='unavailable'?'Costo de compra · Sin confirmar':'Consultando costo de compra…'):'Costo de compra · '+costMoney(shown)+source+' ✎';
  if(btn.textContent!==text)btn.textContent=text;
 }
 void flush(ctx);
 void remote(ctx,[...wanted].sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]));
}
function parseCost(value){
 const s=value.trim().replace(',','.');
 if(!/^(?:\d{1,6}(?:\.\d{1,4})?|\.\d{1,4})$/.test(s))return null;
 const [whole,fraction='']=s.split('.');
 const costPrecision=Number(whole)*10000+Number(fraction.padEnd(4,'0')),cents=Math.round(costPrecision/100);
 return costPrecision>=0&&costPrecision<=9999999900?{cents,costPrecision}:null;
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
 const input=el('input',null,el('label','Costo de compra por unidad (MXN)',form));input.inputMode='decimal';input.autocomplete='off';input.maxLength=11;input.required=true;
 const imported=sourceOf(code,ctx),queued=pending(ctx,code);
 const initial=queued??displayCost(prior,imported);
 input.value=inputCost(initial);
 el('p','Se sincroniza con Proveedores. No cambia el precio de venta.',form);
 const error=el('p',remoteConflict(imported)?'El Panel encontró costos distintos sin orden confirmado. Captura el costo correcto y guarda solo después de comprobarlo.':queued?.review?'Hay un costo distinto en el Panel. Consultando el importe actual…':'',form);
 error.setAttribute('role','status');
 const actions=el('div',null,form);actions.className='nv-costo-actions';
 const cancel=el('button','Cancelar',actions);cancel.type='button';cancel.onclick=()=>dialog.close();
 const save=el('button','Guardar costo',actions);save.type='submit';
 const state={box,code,ctxKey:ctx?.key||'',revision:queued?.expected??imported?.revision??null,edited:false,review:!!queued?.review,conflict:remoteConflict(imported)};active=state;
 if(state.review||remoteConflict(imported)){state.revision=null;save.disabled=true;}
 input.addEventListener('input',()=>{state.edited=true;});
 const read=async()=>{
   if(!ctx||navigator.onLine===false)return;
   try{
    const rows=await panelCosts(ctx,[code]);
    if(active!==state)return;
    applyRemote(rows,180000,ctx);
    const [row]=rows;state.revision=row.revision;state.conflict=remoteConflict(row);
    if(!state.edited&&!queued){input.value=inputCost(displayCost(prior,row));}
    if(remoteConflict(row)){
     error.textContent='Costo pendiente de confirmar: '+(Array.isArray(row.candidates)?row.candidates.map(c=>(c.source==='card'?'Ficha':c.source==='note'?'Nota':'Referencia')+' '+costMoney(c)).join(' · '):'referencias distintas')+'. Comprueba el costo y guarda explícitamente; no se eligió uno automáticamente.';
     save.disabled=false;
    }else if(state.review||remoteConflict(imported)){
     error.textContent='Costo actual en el Panel: '+costMoney(row)+'. Guarda solo si quieres reemplazarlo.';
     save.disabled=false;
    }
   }catch{
    if(active===state&&state.review)error.textContent='Conéctate para revisar el costo del Panel antes de reemplazarlo.';
   }
 };
 form.addEventListener('submit',event=>{
  event.preventDefault();event.stopPropagation();
  if(active!==state||save.disabled)return;
  const parsed=parseCost(input.value);
  if(parsed===null){error.textContent='Escribe un importe con hasta cuatro decimales.';input.focus();return;}
  if(!ctx){error.textContent='Vuelve a abrir NAVARRO desde tu caja vinculada para guardar el costo.';return;}
  try{
   const current=pending(ctx,code);
   if(current?.review&&!state.review){error.textContent='El costo del Panel cambió. Cierra y vuelve a abrir la tarjeta para revisarlo.';return;}
   if(!current||precisionOf(current)!==parsed.costPrecision||current.review||state.conflict){
    queueCost(ctx,code,{...parsed,id:crypto.randomUUID(),expected:state.revision,...(state.conflict&&state.revision?{confirmConflict:true}:{})});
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
window.addEventListener('online',()=>{nextSync=0;retryAt=0;dirty=true;schedule();});
window.addEventListener('offline',()=>{dirty=true;schedule();});
window.addEventListener('scroll',schedule,{passive:true,capture:true});
setInterval(schedule,1200);schedule();
})();
