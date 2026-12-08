/* NAVARRO V3097: prueba optativa, sin cambiar el modo habitual. */
(()=>{
'use strict';
if(new URL(location.href).searchParams.get('atajos')!=='1'||window.NAVARRO_ATAJOS_PRUEBA_V3097)return;
const $=id=>document.getElementById(id),root=document.documentElement;
const mobile=matchMedia('(max-width:900px) and (pointer:coarse)');
const api=()=>window.NAVARRO_COBRO_RAPIDO_V3079;
const permitted=()=>mobile.matches&&api()?.linked?.()===true&&window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
const active=()=>permitted()&&root.classList.contains('nv3097-trial');
const modalSelector='dialog[open],.nv3079-modal,#nav-cart-quantity-overlay:not([hidden]),#nv23-mask:not([hidden]),#nv25-edit-mask:not([hidden]),#nv-history-overlay:not([hidden]),#nav-scan-overlay:not([hidden]),#nv-draft-overlay:not([hidden]),#nv26-sheet:not([hidden])';
const locked=()=>window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true||document.querySelector(modalSelector)!==null;
const ready=()=>active()&&!locked();
const money=c=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(c/100);
const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!==null)n.textContent=text;if(parent)parent.append(n);return n};
const icons={search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 5 5"/>',scan:'<path d="M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4M7 8v8m3-8v8m4-8v8m3-8v8"/>',add:'<path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10M12 3l4 2"/><path d="M17 13v6m-3-3h6"/>',history:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"/>',cart:'<path d="M3 4h3l3 12h10l2-9H7"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>'};
const style=el('style',null,document.head);style.textContent="html.nv3097-trial body{padding-bottom:calc(117px + env(safe-area-inset-bottom,0px))!important}\nhtml.nv3097-trial #mobile-cartbar,html.nv3097-trial #floating-cart{display:none!important}\n#nv3097-bar[hidden],#nv3097-menu[hidden]{display:none!important}\n#nv3097-bar{position:fixed;bottom:0;left:0;right:0;z-index:16;color:#fff;background:#205e40;border-radius:16px 16px 0 0;box-shadow:0 -3px 20px #071b2b55;padding:5px 7px max(8px,env(safe-area-inset-bottom));font:600 12px system-ui;box-sizing:border-box}\n#nv3097-bar .nv3097-top{display:flex;justify-content:space-between;align-items:center;padding:0 7px 3px;gap:8px;font-size:11px}\n#nv3097-bar .nv3097-top button{background:transparent;border:0;color:#e1f3e5;text-decoration:underline;padding:5px;min-height:28px;font:600 11px system-ui}\n#nv3097-bar .nv3097-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}\n#nv3097-bar .nv3097-grid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:53px;padding:4px 1px;border:0;border-radius:10px;background:transparent;color:inherit;min-width:0;touch-action:manipulation;font:700 11px/1.15 system-ui}\n#nv3097-bar .nv3097-grid button:active{background:#ffffff25}#nv3097-bar svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\n#nv3097-bar .nv3097-cart{background:#ffffff18!important}#nv3097-bar small{font-size:10px;white-space:nowrap}\nhtml.nv3073-cart-open #nv3097-bar,body.nav-scan-open #nv3097-bar,html.nv3097-keyboard #nv3097-bar{display:none!important}\n#nv3097-menu{position:fixed;inset:0;background:#061c2c99;z-index:2147483640;display:flex;align-items:flex-end;justify-content:center;padding:8px 8px max(8px,env(safe-area-inset-bottom));box-sizing:border-box}\n#nv3097-menu section{background:white;color:#173d2a;border-radius:20px 20px 14px 14px;width:min(100%,500px);max-height:85dvh;overflow:auto;overscroll-behavior:contain;padding:15px;box-sizing:border-box;font:15px/1.4 system-ui}\n#nv3097-menu header{display:flex;align-items:flex-start;gap:12px;margin-bottom:9px;background:white;color:#173d2a;position:static}\n#nv3097-menu h3{font:800 18px/1.3 system-ui;margin:0;flex:1;overflow-wrap:anywhere}\n#nv3097-menu button{display:block;width:100%;min-height:46px;border:1px solid #d5e3d8;border-radius:10px;background:#f5faf6;color:#205e40;text-align:left;padding:10px 13px;margin:5px 0;font:700 14px system-ui;touch-action:manipulation}\n#nv3097-menu header button{width:44px;flex:0 0 44px;margin:0;text-align:center;padding:0}\n#nv3097-menu p{font:12px/1.4 system-ui;color:#586d60;margin:7px 0}\nhtml.nv3097-trial #products .product-visual{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}\nhtml.nv3097-trial #products .nv-stock-box{cursor:pointer}";
const bar=el('nav',null,document.body);bar.id='nv3097-bar';bar.hidden=true;bar.setAttribute('aria-label','Atajos de prueba para cajas');
const top=el('div',null,bar);top.className='nv3097-top';el('span','Atajos de prueba',top);
const exit=el('button','Volver al diseño anterior',top);exit.type='button';
exit.onclick=()=>{const url=new URL(location.href);url.searchParams.delete('atajos');location.assign(url.href)};
const grid=el('div',null,bar);grid.className='nv3097-grid';
const menu=el('div',null,document.body);menu.id='nv3097-menu';menu.hidden=true;
const panel=el('section',null,menu);panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','nv3097-menu-title');
const head=el('header',null,panel),title=el('h3','Acciones rápidas',head);title.id='nv3097-menu-title';
const dismiss=el('button','✕',head);dismiss.type='button';dismiss.setAttribute('aria-label','Cerrar acciones');
const actions=el('div',null,panel);let lastFocus=null;
function closeMenu(){if(menu.hidden)return;menu.hidden=true;actions.replaceChildren();try{lastFocus?.focus({preventScroll:true})}catch{}lastFocus=null}
dismiss.onclick=closeMenu;menu.onclick=e=>{if(e.target===menu)closeMenu()};
document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){e.preventDefault();closeMenu()}});
function openMenu(label){if(!ready())return false;lastFocus=document.activeElement;title.textContent=label;actions.replaceChildren();menu.hidden=false;return true}
function action(label,fn){const b=el('button',label,actions);b.type='button';b.onclick=()=>{closeMenu();if(!ready())return;try{fn()}catch(e){alert(e.message||'No se pudo abrir la función.')}};return b}
function note(msg){el('p',msg,actions)}
function trigger(id){const b=$(id);if(!b||b.disabled)return false;b.click();return true}
function search(){const field=$('search-mobile')?.getClientRects().length?$('search-mobile'):$('search');if(!field)return;if(field.readOnly)window.NAVARRO_REANUDAR_BUSQUEDA_V3090?.(field);field.scrollIntoView({block:'center',behavior:'instant'});try{field.focus({preventScroll:true});field.select()}catch{field.focus()}}
function scan(){if(typeof window.NAVARRO_ESCANER_VENTA_V3080==='function')window.NAVARRO_ESCANER_VENTA_V3080();else alert('El escáner todavía no está disponible.')}
function add(){if(!$('nv23-open')||$('nv23-open').hidden){alert('Espera a que la caja esté reconocida para dar de alta productos.');return}trigger('nv23-open')}
function tickets(){if(!trigger('nv-history-open'))alert('El historial todavía no está disponible.')}
function cart(){trigger('mobile-cart-open')}
function payment(){if(!api()?.count?.()){alert('Agrega productos antes de cobrar.');return}cart();const p=$('nv-ce-v2');if(p&&!p.hidden)p.scrollIntoView({block:'start',behavior:'instant'});}
function frequent(){const f=$('nv-frequent-v3060');if(!f){alert('Productos frecuentes no disponibles.');return}const field=$('search-mobile')||$('search');if(field&&field.value){field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));}if(f.hidden){alert('La caja todavía no tiene habilitados los productos frecuentes.');return}f.open=true;f.scrollIntoView({block:'start',behavior:'instant'})}
function barButton(label,key,fn){const b=el('button',null,grid);b.type='button';b.dataset.shortcut=key;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';el('span',label,b);b.addEventListener('click',()=>{if(ready()&&menu.hidden)fn()});return b}
barButton('Buscar','search',search);barButton('Escanear','scan',scan);barButton('Alta','add',add);barButton('Tickets','history',tickets);
const cartBtn=barButton('Carrito','cart',cart);cartBtn.className='nv3097-cart';const amount=el('small','$0.00',cartBtn);
function findCard(id){return [...document.querySelectorAll('#products article[data-card]')].find(c=>c.dataset.card===id)}
function cardClick(id,selector){const target=findCard(id)?.querySelector(selector);if(!target||target.hidden||target.disabled)return alert('Esta acción no está disponible en la ficha actual.');target.click()}
function cardMenu(id){
 const card=findCard(id),p=window.NAVARRO_PRECIOS_CATALOGO?.get?.(id);if(!card||!p||!openMenu(p.name))return;
 note('Código '+id+' · '+money(p.cents)+' · Mantener pulsado no agrega unidades.');
 if(api()?.canBulk?.(id)&&window.NAVARRO_TECLADO_V3079?.open)action('Agregar cantidad personalizada',()=>window.NAVARRO_TECLADO_V3079.open({title:'Agregar unidades',name:p.name,initial:'',decimal:0,max:9999,apply:raw=>api().addBulk(id,Number(raw))}));
 if(api()?.openAmount)action('Registrar / editar importe',()=>{if(!api().openAmount(id,false))alert('Agrega primero este producto al carrito para registrar un importe personalizado. No se agregó nada automáticamente.')});
 if(id!=='00000'&&window.NAVARRO_MOSTRAR_ALTA_V3096)action('Consultar ficha sin agregar',()=>window.NAVARRO_MOSTRAR_ALTA_V3096(id));
 if(card.querySelector('[data-inventory-edit]:not([hidden])'))action('Ajustar stock',()=>cardClick(id,'[data-inventory-edit]:not([hidden])'));
 if(card.querySelector('[data-nv3041-price]'))action('Modificar precio',()=>cardClick(id,'[data-nv3041-price]'));
 if(card.querySelector('[data-nv3095-field="name"]'))action('Modificar nombre',()=>cardClick(id,'[data-nv3095-field="name"]'));
 if(card.querySelector('[data-nv3095-field="barcode"]'))action('Modificar código',()=>cardClick(id,'[data-nv3095-field="barcode"]'));
 if(!actions.querySelector('button'))note('Usa la tarjeta habitual para este producto.');
}
function extraSearch(){if(openMenu('Búsqueda rápida')){action('Buscar por nombre o código',search);action('Productos frecuentes',frequent);}}
function cartMenu(){if(openMenu('Carrito · '+money(api()?.subtotal?.()||0))){action('Ver carrito',cart);action('Ir al método de pago',payment);note('No finaliza la venta ni imprime automáticamente.');}}
function targetFor(target){
 if(!target?.closest)return null;
 if(target.closest('#nv3097-bar [data-shortcut="cart"]'))return {key:'cart',node:cartBtn};
 if(target.closest('#nv3097-bar [data-shortcut="search"]'))return {key:'search',node:target.closest('button')};
 const visual=target.closest('#products article[data-card] .product-visual');
 if(!visual||target.closest('button,a,input,select,textarea,[role="button"]'))return null;
 return {key:'product',node:visual,id:visual.closest('article[data-card]').dataset.card};
}
let hold=null,guard=null;
function cancelHold(){if(hold){clearTimeout(hold.timer);hold=null}}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function onDown(e){
 if(!ready()||!menu.hidden||!['touch','pen'].includes(e.pointerType)||!e.isPrimary)return;
 const target=targetFor(e.target);if(!target)return;
 cancelHold();guard=null;
 const g={...target,pointer:e.pointerId,x:e.clientX,y:e.clientY,triggered:false};
 hold=g;g.timer=setTimeout(()=>{
  if(hold!==g||!ready()||!g.node.isConnected)return;
  g.triggered=true;guard={...g,until:Date.now()+1800};
  try{navigator.vibrate?.(20)}catch{}
  if(g.key==='product')cardMenu(g.id);else if(g.key==='cart')cartMenu();else extraSearch();
 },550);
}
window.addEventListener('pointerdown',onDown,true);
window.addEventListener('pointermove',e=>{if(hold&&e.pointerId===hold.pointer&&distance(hold,{x:e.clientX,y:e.clientY})>12&&!hold.triggered)cancelHold()},true);
window.addEventListener('pointerup',e=>{if(hold&&e.pointerId===hold.pointer){if(hold.triggered&&guard)guard.until=Date.now()+750;cancelHold()}},true);
window.addEventListener('pointercancel',cancelHold,true);
window.addEventListener('scroll',()=>{if(hold&&!hold.triggered)cancelHold()},true);
window.addEventListener('contextmenu',e=>{if(active()&&targetFor(e.target)){e.preventDefault()}},true);
window.addEventListener('click',e=>{
 if(!active())return;
 const target=targetFor(e.target);
 if(guard&&Date.now()<=guard.until&&target&&target.key===guard.key&&target.id===guard.id){guard=null;e.preventDefault();e.stopImmediatePropagation();return;}
 if(guard&&Date.now()>guard.until)guard=null;
 const stock=e.target.closest?.('#products article[data-card] .nv-stock-box');
 if(stock&&ready()&&menu.hidden){
  const b=stock.closest('article')?.querySelector('[data-inventory-edit]:not([hidden])');
  if(b&&!b.disabled){e.preventDefault();e.stopImmediatePropagation();b.click()}
 }
},true);
function refresh(){
 const allow=permitted();root.classList.toggle('nv3097-trial',allow);bar.hidden=!allow;
 if(!allow){cancelHold();guard=null;closeMenu();return}
 amount.textContent=money(api()?.subtotal?.()||0);
 const n=api()?.count?.()||0;cartBtn.setAttribute('aria-label','Abrir carrito, '+n+' unidades, '+amount.textContent);
}
function viewport(){const v=window.visualViewport;root.classList.toggle('nv3097-keyboard',!!v&&window.innerHeight-v.height>140)}
mobile.addEventListener?.('change',refresh);window.visualViewport?.addEventListener('resize',viewport);
window.addEventListener('navarro:cart-updated-v3079',refresh);window.addEventListener('navarro:stock-refresh',refresh);window.addEventListener('pageshow',refresh);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelHold();guard=null;closeMenu()}else refresh()});
setInterval(()=>{if(!document.hidden)refresh()},1500);refresh();viewport();
window.NAVARRO_ATAJOS_PRUEBA_V3097=Object.freeze({active:()=>active(),version:3097});
})();