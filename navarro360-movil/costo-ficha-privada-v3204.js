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
function paint(){
 const api=access(),box=api?.cajaCosto?.();
 if(active&&active.box!==box){dialog?.close();dialog?.replaceChildren();active=null;}
 if(!box){for(const x of cards.querySelectorAll('.nv-costo-ficha'))x.remove();currentBox=null;return;}
 const refresh=dirty||currentBox!==box;dirty=false;currentBox=box;
 for(const card of cards.querySelectorAll('article[data-card]')){
  const code=card.dataset.card,price=card.querySelector('.product-bottom .price, .product-info .price');
  const info=card.querySelector('.product-info');
  let btn=card.querySelector('.nv-costo-ficha');
  if((!price&&!info)||!valid(code)){btn?.remove();continue;}
  if(btn&&!refresh&&btn.dataset.costoCode===code)continue;
  let x;try{x=api.costoFicha(code);}catch{btn?.remove();continue;}
  if(!btn){btn=el('button');btn.type='button';btn.className='nv-costo-ficha';if(price)(price.parentNode.querySelector('.price-note')||price).after(btn);else info.append(btn);}
  btn.dataset.costoCode=code;
  const text=x.cents===null?'Capturar costo de compra':'Costo de compra · '+money.format(x.cents/100)+' ✎';
  if(btn.textContent!==text)btn.textContent=text;
 }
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
 let prior;try{prior=api.costoFicha(code);}catch{return;}
 if(!dialog){
  dialog=el('dialog',null,document.body);dialog.id='nv-costo-dialog';dialog.setAttribute('aria-labelledby','nv-costo-title');
  dialog.addEventListener('close',()=>{if(!dialog.open){active=null;dialog.replaceChildren();}});
 }
 dialog.replaceChildren();
 const form=el('form',null,dialog),h=el('h2','Costo de compra',form);h.id='nv-costo-title';
 el('p',name||('Código '+code),form);
 const input=el('input',null,el('label','Precio de compra por unidad (MXN)',form));input.inputMode='decimal';input.autocomplete='off';input.maxLength=9;input.required=true;input.value=prior.cents===null?'':(prior.cents/100).toFixed(2);
 el('p','Se guarda solo en esta caja. No cambia el precio de venta.',form);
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
