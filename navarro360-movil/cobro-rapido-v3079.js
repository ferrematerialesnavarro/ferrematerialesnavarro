/* NAVARRO 360 V3079 — interfaz de cobranza, sin enviar ventas ni cambiar permisos. */
(function(){
'use strict';
const $=id=>document.getElementById(id),api=()=>window.NAVARRO_COBRO_RAPIDO_V3079;
const el=(tag,label,parent)=>{const n=document.createElement(tag);if(label!==null)n.textContent=label;if(parent)parent.append(n);return n};
const button=(label,parent,fn)=>{const b=el('button',label,parent);b.type='button';b.addEventListener('click',fn);return b};
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
const pads=new WeakMap();
function nextValue(value,key,decimal=0,signed=false,from=value.length,to=from){
 value=String(value);from=Math.max(0,Math.min(value.length,from));to=Math.max(from,Math.min(value.length,to));
 if(key==='AC')return '';
 if(key==='⌫')return value.slice(0,from===to?Math.max(0,from-1):from)+value.slice(to);
 if(key==='±'&&signed)return value.startsWith('-')?value.slice(1):value.startsWith('+')?'-'+value.slice(1):'-'+value;
 if(key==='+'&&signed)return value.startsWith('-')?'+'+value.slice(1):value.startsWith('+')?value:'+'+value;
 if(!/^[0-9.]$/.test(key)||key==='.'&&!decimal)return value;
 const candidate=value.slice(0,from)+key+value.slice(to);
 const re=new RegExp('^'+(signed?'[+-]?':'')+'\\d{0,8}'+(decimal?'(?:\\.\\d{0,'+decimal+'})?':'')+'$');
 return re.test(candidate)?candidate:value;
}
function attach(input,options={}){
 if(!input)return null;
 let pad=pads.get(input);if(pad){pad.configure(options);return pad}
 let opts=options,open=false,replaceNext=false;
 const originalMode=input.getAttribute('inputmode');
 const host=el('div',null);host.className='nv3079-pad-host';input.after(host);
 const toggle=button('⌨ Teclado numérico',host,()=>setOpen(!open));toggle.className='nv3079-pad-toggle';
 const keys=el('div',null,host);keys.className='nv3079-pad';keys.hidden=true;
 function setOpen(v){open=v;keys.hidden=!v;toggle.setAttribute('aria-expanded',String(v));toggle.textContent=v?'Usar teclado normal':'⌨ Teclado numérico';
  if(v){input.setAttribute('inputmode','none');if(document.activeElement===input)input.blur();replaceNext=true;}
  else{if(originalMode===null)input.removeAttribute('inputmode');else input.setAttribute('inputmode',originalMode)}
 }
 function draw(){
  keys.replaceChildren();
  const labels=['7','8','9','4','5','6','1','2','3','AC','0',opts.decimal?'.':'⌫'];
  if(opts.decimal)labels.push('⌫');if(opts.signed)labels.push('+','±');
  for(const k of labels){const b=button(k,keys,()=>{
   const value=input.value,first=replaceNext,select=first&&/^[0-9.]$/.test(k);replaceNext=false;
   if(first&&opts.signed&&(k==='+'||k==='±')){input.value=k==='+'?'+':'-';input.dispatchEvent(new Event('input',{bubbles:true}));return;}
   const a=select?0:document.activeElement===input?(input.selectionStart??value.length):value.length;
   const z=select?value.length:document.activeElement===input?(input.selectionEnd??a):a;
   input.value=nextValue(value,k,opts.decimal,opts.signed,a,z);
   input.dispatchEvent(new Event('input',{bubbles:true}));
  });b.setAttribute('aria-label',k==='AC'?'Borrar todo':k==='⌫'?'Borrar último dígito':k==='±'?'Cambiar signo':k);}
 }
 pad={isOpen:()=>open,configure(o){opts=o;draw();setOpen(!!o.expanded)},close:()=>setOpen(false)};
 pads.set(input,pad);draw();setOpen(!!opts.expanded);return pad;
}
let modal=null;
function open(config){
 if(modal)return;
 const previous=document.activeElement;
 const overlay=el('div',null,document.body);overlay.className='nv3079-modal';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 const form=el('form',null,overlay);form.className='nv3079-modal-form';
 const title=el('h2',config.title,form);title.id='nv3079-modal-title';overlay.setAttribute('aria-labelledby',title.id);
 el('p',config.name||'',form);
 const input=el('input',null,form);input.type='text';input.inputMode='decimal';input.autocomplete='off';input.maxLength=12;input.value=config.initial||'';input.setAttribute('aria-label',config.title);
 attach(input,{decimal:config.decimal,expanded:true});
 const status=el('p','',form);status.setAttribute('role','alert');status.className='nv3079-error';
 const actions=el('div',null,form);actions.className='nv3079-modal-actions';
 function close(){overlay.remove();document.removeEventListener('keydown',escape,true);modal=null;try{previous?.focus?.({preventScroll:true})}catch{}}
 function escape(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}}
 document.addEventListener('keydown',escape,true);modal=overlay;
 button('Cancelar',actions,close);const ok=el('button','Confirmar',actions);ok.type='submit';
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 let busy=false;
 form.addEventListener('submit',e=>{
  e.preventDefault();if(busy)return;
  const raw=input.value.trim().replace(',','.'),n=Number(raw),re=config.decimal?new RegExp('^\\d{1,8}(?:\\.\\d{1,'+config.decimal+'})?$'):/^\d{1,4}$/;
  if(!re.test(raw)||!Number.isFinite(n)||n<=0||n>config.max){status.textContent='Escribe una cantidad válida mayor a cero.';return}
  busy=true;ok.disabled=true;
  try{const result=config.apply(raw);
   if(result===true||result?.ok===true){close();try{config.onSuccess?.()}catch{}return}
   status.textContent=result?.reason||'No se confirmó el cambio. Revisa los datos antes de repetir.';
  }catch(err){status.textContent=err.message||'No se pudo guardar.'}
  finally{busy=false;ok.disabled=false}
 });
}
window.NAVARRO_TECLADO_V3079=Object.freeze({attach,open,nextValue});
const style=el('style',null,document.head);
style.textContent=
 '.nv3079-pad-host{margin:6px 0}.nv3079-pad-toggle{width:100%;min-height:36px;border:1px solid #a9c4b3;border-radius:8px;background:#f1f7f3;color:#205e40;font:700 13px system-ui}.nv3079-pad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:7px 0}.nv3079-pad[hidden]{display:none!important}.nv3079-pad button{min-height:42px;border:1px solid #b6cdbd;border-radius:8px;background:#f4f8f5;color:#154b30;font:800 19px system-ui;touch-action:manipulation}.nv3079-pad button:active{background:#205e40;color:#fff}.nv3079-modal{position:fixed;inset:0;z-index:2147483646;background:#061a34bc;display:grid;place-items:center;padding:10px;box-sizing:border-box;overflow:auto}.nv3079-modal-form{width:min(100%,390px);max-height:calc(100dvh - 20px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;background:#fff;color:#173b35;padding:16px;border-radius:15px;box-shadow:0 10px 35px #0004}.nv3079-modal-form h2{font:800 21px system-ui;margin:0 0 6px}.nv3079-modal-form p{font:600 14px/1.4 system-ui;margin:6px 0}.nv3079-modal-form input{width:100%;box-sizing:border-box;border:1px solid #a9c4b3;padding:8px;border-radius:9px;font:800 25px system-ui;text-align:center}.nv3079-modal-actions{display:flex;gap:8px}.nv3079-modal-actions button{flex:1;min-height:44px;border:0;border-radius:9px;background:#e6ede8;color:#18482e;font:800 15px system-ui}.nv3079-modal-actions button[type=submit]{background:#196640;color:white}.nv3079-error{color:#a32d22!important}.nv3079-suggestion-row{display:flex;align-items:stretch;gap:4px}.nv3079-suggestion-row .nv61-item{min-width:0;flex:1}.nv3079-bulk{flex:0 0 57px;border:1px solid #b8d4c2;border-radius:8px;background:#e4f3e8;color:#175b36;font:750 11px system-ui;cursor:pointer}.nv3079-mode{display:flex;align-items:center;justify-content:flex-end;gap:6px;margin:6px 0 10px}.nv3079-mode[hidden]{display:none!important}.nv3079-mode button{border:1px solid #b7d0bf;border-radius:8px;background:#f4f8f5;color:#205e40;min-height:38px;padding:6px 12px;font:750 13px system-ui}.nv3079-mode button[aria-pressed=true]{background:#205e40;color:white}.nv3079-compact{grid-template-columns:1fr!important;gap:7px!important}.nv3079-compact article[data-card]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;min-height:0!important;height:auto!important;padding:8px!important}.nv3079-compact article[data-card] .product-visual{display:none!important}.nv3079-compact article[data-card] .product-info{padding:3px 5px!important;min-height:0!important;gap:4px!important}.nv3079-compact article[data-card] .product-info h3{min-height:0!important;height:auto!important;font-size:15px!important;line-height:1.25!important}.nv3079-compact article[data-card] .product-bottom{margin:4px 0!important;min-height:0!important}.nv3079-compact article[data-card] .card-prompt{font-size:15px!important}.nv3079-compact article[data-card] .nv-stock-box{min-height:0!important;padding:3px 5px!important}.nv3079-compact article[data-card] .nv-stock-date{font-size:10px!important}#nv3079-cart-head{display:flex;gap:8px;align-items:center;margin:8px 0 0;flex-wrap:wrap}#nv3079-cart-head strong{color:#205e40;font:850 19px system-ui}#nv3079-cart-head button{border:0;border-radius:8px;background:#205e40;color:#fff;min-height:38px;padding:6px 12px;font:800 13px system-ui}#nv3079-cart-head button[hidden]{display:none!important}#drawer.drawer{scroll-padding-top:150px}#mobile-total{font-size:20px!important;font-weight:850!important}#nav-cart-quantity-overlay .nav-quantity-form{max-height:calc(100dvh - 36px);overflow:auto;padding:14px}';
function init(){
 const products=$('products');if(!products)return;
 let compact=false;try{compact=localStorage.getItem('navarro-v3079-compact')==='1'}catch{}
 const mode=el('div',null);mode.className='nv3079-mode';products.before(mode);
 const cards=button('▦ Tarjetas',mode,()=>select(false)),list=button('☰ Lista rápida',mode,()=>select(true));
 function updateMode(){const show=!!api()?.linked?.()&&!!($('search-mobile')?.value||$('search')?.value||'').trim();mode.hidden=!show;products.classList.toggle('nv3079-compact',show&&compact);cards.setAttribute('aria-pressed',String(!compact));list.setAttribute('aria-pressed',String(compact))}
 function select(v){compact=v;try{localStorage.setItem('navarro-v3079-compact',v?'1':'0')}catch{}updateMode()}
 const header=$('cart-title')?.parentElement,strip=header&&el('div',null,header);
 let total,jump;
 if(strip){strip.id='nv3079-cart-head';total=el('strong','Subtotal $0.00',strip);jump=button('Ir a cobrar ↓',strip,()=>{
   if(!api()?.linked?.())return;const target=$('nv-ce-v2');if(!target||target.hidden)return;target.scrollIntoView({block:'start',behavior:'auto'});
  });jump.hidden=true}
 function refresh(){
  updateMode();const a=api();if(!a)return;
  const n=a.count(),s=a.subtotal();
  const floating=$('floating-n');if(floating)floating.textContent=n+' un. · '+money(s);
  if(total)total.textContent='Subtotal '+money(s);
  if(jump)jump.hidden=!a.linked()||!n;
 }
 document.addEventListener('input',e=>{if(['search','search-mobile'].includes(e.target?.id))updateMode()});
 window.addEventListener('navarro:cart-updated-v3079',refresh);
 window.addEventListener('navarro:quote-v3079',e=>{if(total&&Number.isSafeInteger(e.detail?.total))total.textContent='Total '+money(e.detail.total);else if(total)total.textContent='Revisar total';});
 window.addEventListener('pageshow',refresh);window.addEventListener('navarro:stock-refresh',refresh);
 // Otros módulos pueden actualizar precios o limpiar el carrito fuera de save().
 const mobile=$('mobile-total');if(mobile)new MutationObserver(()=>{const text=mobile.textContent;if(total&&(!$('nv-ce-v2')||$('nv-ce-v2').hidden))total.textContent='Subtotal '+text;const a=api();if(a){const f=$('floating-n');if(f)f.textContent=a.count()+' un. · '+text;if(jump)jump.hidden=!a.linked()||!a.count()}}).observe(mobile,{childList:true,characterData:true,subtree:true});
 refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();