/* NAVARRO V3114: navegación de cobranza móvil. Sin escrituras, solicitudes, cobros ni nuevas colas. */
(function(){'use strict';
const $=id=>document.getElementById(id),api=()=>window.NAVARRO_COBRO_RAPIDO_V3079;
const drawer=$('drawer'),head=drawer?.querySelector('.drawer-head'),items=$('cart-items');if(!head||!items)return;
const mobile=matchMedia('(max-width:900px) and (pointer:coarse), (max-width:700px)');
const enabled=new URL(location.href).searchParams.get('cobromovil')!=='0';
const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!==null)n.textContent=text;if(parent)parent.append(n);return n};
const visible=n=>!!n&&!n.hidden&&!n.closest('[hidden],[inert]')&&!!n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none';
const linked=()=>api()?.linked?.()===true&&window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
const busy=()=>{try{return window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true||$('nv-ce-v2')?.inert===true||!!localStorage.getItem('navarro-v3066-impresion-aceptada')}catch{return true}};
const opened=()=>drawer.classList.contains('open')&&!window.NAVARRO_CARRITO_MOSTRADOR_V3084?.activo?.();
const nav=el('nav',null,head);nav.id='nv3114-cobro-nav';nav.hidden=true;nav.setAttribute('aria-label','Accesos rápidos de cobranza móvil');
const summary=el('div',null,nav);summary.className='nv3114-summary';el('span','Total a cobrar',summary);const total=el('strong','Por calcular',summary);const grid=el('div',null,nav);grid.className='nv3114-jumps';
const icons={items:'<path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10"/>',delivery:'<path d="M3 5h11v11H3zM14 9h4l3 4v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',payment:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-13 5h3"/>',finish:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'};
function currentTotal(){
 const count=api()?.count?.()||0,section=$('nv-ce-v2'),value=$('nv-ce-v2-total')?.textContent?.trim()||'';
 if(!count)return '$0.00';
 return section&&!section.hidden&&/^\$\s*[\d,]+\.\d{2}$/.test(value)?value:'Revisar total';
}
function keyboardOpen(){
 const v=window.visualViewport,focus=document.activeElement;
 return !!v&&window.innerHeight-v.height>130&&!!focus?.closest?.('#drawer input:not([type=checkbox]):not([type=radio]),#drawer textarea,#drawer select');
}
function modalOpen(){
 return [...document.querySelectorAll('dialog[open],[role="dialog"],[aria-modal="true"]')].some(n=>n!==drawer&&!n.contains(drawer)&&visible(n));
}
function available(key){
 if(!linked()||!opened()||busy()||modalOpen()||nav.hidden)return null;
 if(key==='items')return items;
 if(key==='delivery')return $('nv-cobro-panel');
 if(key==='payment')return $('nv-ce-v2');
 if(key==='finish'){
  const confirm=$('nv-ce-v2-apply');
  if(visible(confirm))return confirm; // Domicilio: conservar confirmación original.
  return [$('nv-no-print'),$('nv-print-ticket-button')].find(visible)||null;
 }
 return null;
}
function jump(key){
 const target=available(key);if(!visible(target))return false;
 const focus=document.activeElement;if(focus?.closest?.('#drawer input:not([type=checkbox]):not([type=radio]),#drawer textarea,#drawer select'))focus.blur();
 // Mover únicamente el contenedor del carrito, nunca el fondo de la página.
 const move=()=>{if(!opened()||!visible(target)||busy())return;const y=key==='items'?0:drawer.scrollTop+target.getBoundingClientRect().top-drawer.getBoundingClientRect().top-head.getBoundingClientRect().height-10;drawer.scrollTo({top:Math.max(0,y),behavior:'auto'});};
 requestAnimationFrame(move);return true;
}
for(const [key,label] of [['items','Artículos'],['delivery','Domicilio'],['payment','Pago'],['finish','Finalizar']]){
 const b=el('button',null,grid);b.type='button';b.dataset.jump=key;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';el('span',label,b);b.addEventListener('click',()=>jump(key));
}
const express=el('div',null);express.id='nv3115-express';express.hidden=true;head.after(express);
const shortcuts=[];
for(const [key,label] of [['cash','Efectivo exacto'],['undo','Deshacer cambio'],['save','Guardar / recuperar']]){
 const b=el('button',label,express);b.type='button';shortcuts.push([key,b]);b.addEventListener('click',()=>{
  if(!linked()||!opened()||busy()||modalOpen())return;
  if(key==='cash'){
   const cash=$('nv-ce-v2')?.querySelector('[data-nv-payment-method="cash"]'),exact=$('nv-ce-v2')?.querySelector('[data-cash="exact"]');
   if(!visible(cash)||cash.disabled)return;cash.click();if(visible(exact)&&!exact.disabled)exact.click();jump('payment');
  }else{const real=$(key==='undo'?'nv3080-undo':'nv-draft-entry');if(visible(real)&&!real.disabled)real.click();}
 });}
const style=el('style',null,document.head);
style.textContent=
'#nv3114-cobro-nav[hidden]{display:none!important}#nv3114-cobro-nav{flex:0 0 100%;width:100%;min-width:0;box-sizing:border-box;padding:5px 0 0;border-top:1px solid #d9e7de;color:#173d2a;background:#fff;font:600 12px system-ui}'+
'#drawer.nv3114-mobile>.drawer-head{flex-wrap:wrap;gap:5px;padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top,0px));align-items:center}#drawer.nv3114-mobile .drawer-head h2{font-size:17px;line-height:1.2}#drawer.nv3114-mobile .drawer-head .eyebrow,#drawer.nv3114-mobile #nv3079-cart-head{display:none!important}#drawer.nv3114-mobile .drawer-head .icon-close{min-width:42px;min-height:42px}'+
'#nv3114-cobro-nav .nv3114-summary{display:flex;align-items:baseline;justify-content:space-between;padding:0 3px 3px;gap:8px}#nv3114-cobro-nav .nv3114-summary strong{color:#185d38;font:850 24px/1.1 system-ui;overflow-wrap:anywhere}#nv3114-cobro-nav .nv3114-jumps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}#nv3114-cobro-nav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:46px;padding:3px 1px;border:1px solid #c7dacd;border-radius:9px;background:#f4f9f5;color:#205e40;font:750 11px/1.1 system-ui;touch-action:manipulation}#nv3114-cobro-nav button:active{background:#205e40;color:white}#nv3114-cobro-nav button:disabled{opacity:.45}#nv3114-cobro-nav svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'+
'#drawer.nv3114-mobile .cart-line{padding-right:46px!important}#drawer.nv3114-mobile .cart-line strong{font-size:15px}#drawer.nv3114-mobile .cart-controls button{min-height:44px;touch-action:manipulation}#drawer.nv3114-mobile .cart-controls .quant{gap:9px}#drawer.nv3114-mobile .cart-controls .quant button{min-width:44px}#drawer.nv3114-mobile .nav-cart-remove{width:42px;height:42px}#drawer.nv3114-mobile .cart-controls:has([data-nav-edit]) [data-qty-edit]{display:none!important}#drawer.nv3114-mobile .cart-line:has([data-nav-remove]) .cart-controls [data-remove]{display:none!important}'+
'#drawer.nv3114-mobile #nv-ce-v2 .nv-payment-tiles button{min-height:62px;font-size:15px;touch-action:manipulation}#drawer.nv3114-mobile #nv-cobro-panel input[type=tel],#drawer.nv3114-mobile #nv-cobro-panel textarea{min-height:46px}#drawer.nv3114-mobile #nv-cobro-panel .nv-cobro-check{min-height:44px}#drawer.nv3114-mobile #nv-no-print,#drawer.nv3114-mobile #nv-print-ticket-button,#drawer.nv3114-mobile #nv-ce-v2-apply{min-height:58px;touch-action:manipulation}';
style.textContent+='#nv3115-express[hidden]{display:none!important}#nv3115-express{display:flex;flex-wrap:wrap;gap:5px;padding:8px 12px;background:#eef6f0}#nv3115-express button{flex:1 1 100px;min-height:44px;border:1px solid #b6d1bf;border-radius:9px;background:white;color:#205e40;font:750 12px system-ui}#nv3115-express button:disabled{opacity:.45}';
let frame=0;
function refresh(){
 frame=0;
 const permitted=enabled&&mobile.matches&&linked()&&opened(),show=permitted&&!!api()?.count?.();
 drawer.classList.toggle('nv3114-mobile',show);
 nav.hidden=!show||keyboardOpen();express.hidden=!permitted||(!show&&!visible($('nv3080-undo'))&&!visible($('nv-draft-entry')));
 if(!permitted)return;
 const value=currentTotal();if(total.textContent!==value)total.textContent=value;
 const blocked=busy();
 for(const b of grid.querySelectorAll('button'))if(b.disabled!==blocked)b.disabled=blocked;
 for(const [key,b] of shortcuts){const real=key==='cash'?$('nv-ce-v2')?.querySelector('[data-nv-payment-method="cash"]'):$(key==='undo'?'nv3080-undo':'nv-draft-entry');b.hidden=key==='cash'&&!show||key==='undo'&&!visible(real);b.disabled=blocked||!visible(real)||real.disabled;}
}
function schedule(){if(!frame)frame=requestAnimationFrame(refresh)}
new MutationObserver(schedule).observe(drawer,{attributes:true,attributeFilter:['class','aria-hidden']});
new MutationObserver(schedule).observe(items,{childList:true});
for(const event of ['navarro:cart-updated-v3079','navarro:quote-v3079','navarro:stock-refresh','pageshow'])window.addEventListener(event,schedule);
mobile.addEventListener?.('change',schedule);window.visualViewport?.addEventListener('resize',schedule);
document.addEventListener('focusin',schedule);document.addEventListener('focusout',schedule);
drawer.addEventListener('click',schedule);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
refresh();
window.NAVARRO_COBRANZA_MOVIL_V3114=Object.freeze({version:3114});
})();
