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
  const p=get('navarro360_print_bridge_pair_v1'),d=get('navarro-inventario-device-v22'),v=get('navarro-ventas-equipo');
  const url=String(p?.url||'').replace(/\/$/,'');
  if(!['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(url)||v?.caja!==box||String(v.url||'').replace(/\/$/,'')!==url)return null;
  if(!/^[a-f0-9]{64}$/.test(p.token||'')||!/^[a-f0-9]{64}$/.test(d?.deviceToken||'')||!/^[a-f0-9-]{36}$/i.test(d?.deviceId||''))return null;
  return {key:[box,url,d.deviceId,p.token,d.deviceToken,v.token].join(':'),url,token:p.token,box,deviceId:d.deviceId,deviceToken:d.deviceToken};
 }catch{return null;}
}
function syncOwner(ctx){if((ctx?.key||'')!==owner){controller?.abort();owner=ctx?.key||'';memory.clear();retryAt=0;dirty=true;}}
function sourceOf(code){const x=memory.get(code);return x?.until>Date.now()?x:null;}
async function remote(ctx,codes){
 const api=window.NAVARRO_PUENTE_TRANSPORTE_V3104;
 if(!api?.fetch||!ctx||busy||!codes.length||document.hidden||navigator.onLine===false||Date.now()<retryAt)return;
 const req=new AbortController();controller=req;busy=true;const timeout=setTimeout(()=>req.abort(),9500);
 try{
  const r=await api.fetch(ctx.url+'/inventario',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:req.signal,headers:{Authorization:'Bearer '+ctx.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({action:'costos-lectura-v3206',codes,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken})});
  if(!r.ok)throw Error();
  const b=await r.json(),expected=new Set(codes),seen=new Set();
  if(owner!==ctx.key||ctxFor(ctx.box)?.key!==ctx.key||b?.ok!==true||b.version!==3206||b.box!==ctx.box||!Array.isArray(b.rows)||b.rows.length!==codes.length)throw Error();
  for(const a of b.rows){
   if(!Array.isArray(a)||a.length!==3||!expected.has(a[0])||seen.has(a[0])||!(a[1]===null&&a[2]===null||Number.isSafeInteger(a[1])&&a[1]>0&&a[1]<=99999999&&['SIFO','Truper','MANUAL','Manual'].includes(a[2])))throw Error();
   seen.add(a[0]);
  }
  for(const [code,cents,source] of b.rows){memory.delete(code);memory.set(code,{cents,source,until:Date.now()+180000});}
  while(memory.size>600)memory.delete(memory.keys().next().value);dirty=true;
 }catch{if(owner===ctx.key)retryAt=Date.now()+45000;}
 finally{clearTimeout(timeout);controller=null;busy=false;schedule();}
}

function paint(){
 const api=access(),box=api?.cajaCosto?.(),ctx=ctxFor(box);
 syncOwner(ctx);
 if(active&&active.box!==box){dialog?.close();dialog?.replaceChildren();active=null;}
 if(!box){for(const x of cards.querySelectorAll('.nv-costo-ficha'))x.remove();currentBox=null;return;}
 const refresh=dirty||currentBox!==box;dirty=false;currentBox=box;
 const queue=new Set();
 for(const card of cards.querySelectorAll('article[data-card]')){
  const code=card.dataset.card,price=card.querySelector('.product-bottom .price, .product-info .price');
  const info=card.querySelector('.product-info');
  let btn=card.querySelector('.nv-costo-ficha');
  if((!price&&!info)||!valid(code)){btn?.remove();continue;}
  const imported=sourceOf(code);
  let x;try{x=api.costoFicha(code);}catch{btn?.remove();continue;}
  if(ctx&&x.cents===null&&!imported&&queue.size<40)queue.add(code);
  if(btn&&!refresh&&btn.dataset.costoCode===code&&btn.dataset.costoImportado===String(imported?.cents??''))continue;
  if(!btn){btn=el('button');btn.type='button';btn.className='nv-costo-ficha';if(price)(price.parentNode.querySelector('.price-note')||price).after(btn);else info.append(btn);}
  btn.dataset.costoCode=code;
  btn.dataset.costoImportado=String(imported?.cents??'');
  const cost=x.cents??imported?.cents;
  const text=cost==null?'Capturar costo de compra':'Costo de compra · '+money.format(cost/100)+(x.cents===null&&imported?.source?' · '+imported.source:'')+' ✎';
  if(btn.textContent!==text)btn.textContent=text;
 }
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
 syncOwner(ctxFor(box));
 let prior;try{prior=api.costoFicha(code);}catch{return;}
 if(!dialog){
  dialog=el('dialog',null,document.body);dialog.id='nv-costo-dialog';dialog.setAttribute('aria-labelledby','nv-costo-title');
  dialog.addEventListener('close',()=>{if(!dialog.open){active=null;dialog.replaceChildren();}});
 }
 dialog.replaceChildren();
 const form=el('form',null,dialog),h=el('h2','Costo de compra',form);h.id='nv-costo-title';
 el('p',name||('Código '+code),form);
 const input=el('input',null,el('label','Precio de compra por unidad (MXN)',form));input.inputMode='decimal';input.autocomplete='off';input.maxLength=9;input.required=true;const imported=sourceOf(code),initial=prior.cents??imported?.cents;input.value=initial==null?'':(initial/100).toFixed(2);
 el('p',prior.cents===null&&imported?.source?'Origen: '+imported.source+'. Un costo manual tendrá prioridad en esta caja.':'Se guarda solo en esta caja. No cambia el precio de venta.',form);
 const error=el('p',null,form);error.setAttribute('role','alert');
 const actions=el('div',null,form);actions.className='nv-costo-actions';
 const cancel=el('button','Cancelar',actions);cancel.type='button';cancel.onclick=()=>dialog.close();
 const save=el('button','Guardar costo',actions);save.type='submit';
 active={box,code};
 form.addEventListener('submit',event=>{
  event.preventDefault();event.stopPropagation();
  const cents=parseCents(input.value);
  if(cents===null){error.textContent='Escribe un importe mayor a cero, con hasta dos decimales.';input.focus();return;}
  try{api.guardarCostoFicha(code,cents,prior);dialog.close();dirty=true;paint();}
  catch(err){error.textContent=err.message||'No se confirmó el guardado.';}
 });
 if(!dialog.open)dialog.showModal();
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
setInterval(schedule,1200);schedule();
})();
