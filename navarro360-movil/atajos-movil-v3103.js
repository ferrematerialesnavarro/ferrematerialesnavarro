/* NAVARRO V3103: atajos móviles permanentes; permisos originales intactos. */
(()=>{
'use strict';
if(window.NAVARRO_ATAJOS_PRUEBA_V3097)return;
const $=id=>document.getElementById(id),root=document.documentElement;
const mobile=matchMedia('(max-width:900px), (max-width:1200px) and (pointer:coarse)');
const phone=()=>mobile.matches;
const fixedMedia=matchMedia('(max-width:700px), (max-width:900px) and (pointer:coarse)');
const fixed=()=>permitted()&&fixedMedia.matches&&linked();
const api=()=>window.NAVARRO_COBRO_RAPIDO_V3079;
const linked=()=>api()?.linked?.()===true&&window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true; // permisos originales intactos
// La prueba visual no otorga identidad ni permisos de caja.
const permitted=()=>phone()&&linked()&&new URL(location.href).searchParams.get('atajos')!=='0';
const active=()=>permitted()&&root.classList.contains('nv3097-trial');
const modalSelector='dialog[open],.nv3079-modal,#nav-cart-quantity-overlay:not([hidden]),#nv23-mask:not([hidden]),#nv25-edit-mask:not([hidden]),#nv-history-overlay:not([hidden]),#nav-scan-overlay:not([hidden]),#nv3073-draft-overlay:not([hidden]),#nv26-sheet:not([hidden])';
const visible=n=>!!n&&!n.hidden&&!n.closest('[hidden],[inert]')&&!!n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none';
const visibleModal=()=>[...document.querySelectorAll(modalSelector+', [role="dialog"],[aria-modal="true"]')].some(n=>n.id!=='drawer'&&!n.closest('#nv3097-menu')&&visible(n));
const locked=()=>window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true||visibleModal();
const ready=()=>active()&&!locked();
const money=c=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(c/100);
const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!==null)n.textContent=text;if(parent)parent.append(n);return n};
const icons={returns:'<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>',search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 5 5"/>',scan:'<path d="M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4M7 8v8m3-8v8m4-8v8m3-8v8"/>',add:'<path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10M12 3l4 2"/><path d="M17 13v6m-3-3h6"/>',history:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"/>',cart:'<path d="M3 4h3l3 12h10l2-9H7"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>'};
const style=el('style',null,document.head);style.textContent="html.nv3097-trial body{padding-bottom:calc(117px + env(safe-area-inset-bottom,0px))!important}\nhtml.nv3097-trial #mobile-cartbar,html.nv3097-trial #floating-cart{display:none!important}\n#nv3097-bar[hidden],#nv3097-menu[hidden]{display:none!important}\n#nv3097-bar{position:fixed;bottom:0;left:0;right:0;z-index:16;color:#fff;background:#205e40;border-radius:16px 16px 0 0;box-shadow:0 -3px 20px #071b2b55;padding:5px 7px max(8px,env(safe-area-inset-bottom));font:600 12px system-ui;box-sizing:border-box}\n#nv3097-bar .nv3097-top{display:flex;justify-content:space-between;align-items:center;padding:0 7px 3px;gap:8px;font-size:11px}\n#nv3097-bar .nv3097-top button{background:transparent;border:0;color:#e1f3e5;text-decoration:underline;padding:5px;min-height:28px;font:600 11px system-ui}\n#nv3097-bar .nv3097-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}\n#nv3097-bar .nv3097-grid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:53px;padding:4px 1px;border:0;border-radius:10px;background:transparent;color:inherit;min-width:0;touch-action:manipulation;font:700 11px/1.15 system-ui}\n#nv3097-bar .nv3097-grid button:active{background:#ffffff25}#nv3097-bar svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\n#nv3097-bar .nv3097-cart{background:#ffffff18!important}#nv3097-bar small{font-size:10px;white-space:nowrap}\nhtml.nv3073-cart-open #nv3097-bar,body.nav-scan-open #nv3097-bar,html.nv3097-keyboard #nv3097-bar{display:none!important}\n#nv3097-menu{position:fixed;inset:0;background:#061c2c99;z-index:2147483640;display:flex;align-items:flex-end;justify-content:center;padding:8px 8px max(8px,env(safe-area-inset-bottom));box-sizing:border-box}\n#nv3097-menu section{background:white;color:#173d2a;border-radius:20px 20px 14px 14px;width:min(100%,500px);max-height:85dvh;overflow:auto;overscroll-behavior:contain;padding:15px;box-sizing:border-box;font:15px/1.4 system-ui}\n#nv3097-menu header{display:flex;align-items:flex-start;gap:12px;margin-bottom:9px;background:white;color:#173d2a;position:static}\n#nv3097-menu h3{font:800 18px/1.3 system-ui;margin:0;flex:1;overflow-wrap:anywhere}\n#nv3097-menu button{display:block;width:100%;min-height:46px;border:1px solid #d5e3d8;border-radius:10px;background:#f5faf6;color:#205e40;text-align:left;padding:10px 13px;margin:5px 0;font:700 14px system-ui;touch-action:manipulation}\n#nv3097-menu header button{width:44px;flex:0 0 44px;margin:0;text-align:center;padding:0}\n#nv3097-menu p{font:12px/1.4 system-ui;color:#586d60;margin:7px 0}\nhtml.nv3097-trial #products article[data-card]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}html.nv3097-trial #products article[data-card] :is(input,textarea){-webkit-user-select:text;user-select:text}\nhtml.nv3097-trial #products .nv-stock-box{cursor:pointer}";
style.textContent+='\n#nv3098-notice[hidden],#nv3098-card-action[hidden]{display:none!important}#nv3098-notice{position:fixed;z-index:16;bottom:calc(100px + env(safe-area-inset-bottom,0px));left:8px;right:8px;background:#fff;color:#205e40;padding:10px;border:1px solid #bfd4c5;border-radius:10px;font:600 12px system-ui;box-shadow:0 2px 8px #0002}#nv3098-notice button{margin-left:8px;border:0;background:#e7f2eb;color:#205e40;border-radius:7px;min-height:34px;padding:6px 10px}html.nv3097-trial #products .product-visual{position:relative}html.nv3097-trial #products article[data-card] > .product-info > h3{display:block!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;overflow-wrap:anywhere;max-height:none!important;height:auto!important}#nv3097-bar .nv3097-top span{font-weight:700}';
style.textContent+='\n#nv3097-menu form label{display:block;font-weight:700;margin:10px 0}#nv3097-menu form input{display:block;box-sizing:border-box;width:100%;min-height:44px;margin-top:5px;border:1px solid #b9d4c2;border-radius:9px;padding:9px;font:16px system-ui;color:#173d2a;background:#fff}#nv3097-menu form button[type=submit]{background:#205e40;color:white;text-align:center}';
style.textContent+='\nhtml.nv3097-trial body{padding-bottom:revert!important}html.nv3097-trial #mobile-cartbar,html.nv3097-trial #floating-cart{display:revert!important}html.nv3097-trial #mobile-cartbar{display:flex!important}html.nv3097-trial #floating-cart[hidden]{display:none!important}#nv3097-bar{position:relative;inset:auto;margin:8px 0 12px;border-radius:12px;z-index:1;padding:7px;box-shadow:none}#nv3097-bar .nv3097-grid button{min-height:48px}#nv3097-bar .nv3097-top button{min-height:36px}';
// Preserve original CSS instead of overriding the existing cart bar and safe-area spacing.
style.textContent=style.textContent.replace('html.nv3097-trial body{padding-bottom:calc(117px + env(safe-area-inset-bottom,0px))!important}','').replace('html.nv3097-trial #mobile-cartbar,html.nv3097-trial #floating-cart{display:none!important}','').replace('html.nv3097-trial body{padding-bottom:revert!important}html.nv3097-trial #mobile-cartbar,html.nv3097-trial #floating-cart{display:revert!important}html.nv3097-trial #mobile-cartbar{display:flex!important}html.nv3097-trial #floating-cart[hidden]{display:none!important}','');
style.textContent+='\n#nv3097-bar{margin:6px 10px 10px!important;position:relative!important;z-index:2!important}html.nv3097-keyboard #nv3097-bar:not([hidden]){display:block!important}#nv3097-bar .nv3097-grid button{min-height:55px}';
const bar=$('nv3097-bar');if(!bar)return;
const desktopReturns=el('button','Devoluciones por producto');
desktopReturns.id='nv3191-devoluciones-pc';
desktopReturns.type='button';desktopReturns.hidden=true;
desktopReturns.setAttribute('aria-haspopup','dialog');
const desktopSearch=document.querySelector('#catalogo .search-wrap')||document.querySelector('.search-wrap');
(desktopSearch||bar).after(desktopReturns);
style.textContent+='\n#nv3191-devoluciones-pc[hidden]{display:none!important}#nv3191-devoluciones-pc{display:inline-flex;align-items:center;min-height:44px;margin:8px 0 11px;padding:9px 14px;border:1px solid #205e40;border-radius:10px;background:#205e40;color:#fff;font:750 15px system-ui;cursor:pointer}#nv3191-devoluciones-pc:focus-visible{outline:2px solid #17673f;outline-offset:3px}';
desktopReturns.addEventListener('click',()=>{
 if(phone()||!linked())return;
 // El mostrador fijo ya no es un carrito modal. No lo cierres ni vacíes.
 const drawer=$('drawer'),dock=window.NAVARRO_CARRITO_MOSTRADOR_V3084;
 if(locked()){alert('Cierra la ventana abierta o espera a que termine la operación de caja.');return}
 if(drawer?.classList.contains('open')){
  if(dock?.activo?.()!==true){alert('Cierra el carrito o espera a que termine la operación de caja.');return}
  // Restablecer el rol no modal si otro módulo lo dejó desactualizado.
  dock.activar(true);
  if(drawer.getAttribute('aria-modal')==='true'){alert('Cierra la ventana abierta o espera a que termine la operación de caja.');return}
 }
 returnsPreview();
});
// Linked teller access also exists when the mobile toolbar is out of view.
function returnsEntry(id,container){
 const b=el('button','Devoluciones por producto');
 b.id=id;b.type='button';b.hidden=true;b.setAttribute('aria-haspopup','dialog');
 if(container)container.prepend(b);
 return b;
}
const mobileReturns=returnsEntry('nv3264-devoluciones-movil');
bar.after(mobileReturns);
const drawerReturns=returnsEntry('nv3264-devoluciones-carrito',$('drawer')?.querySelector('.drawer-bottom'));
style.textContent+=' #nv3264-devoluciones-movil[hidden],#nv3264-devoluciones-carrito[hidden]{display:none!important}#nv3264-devoluciones-movil,#nv3264-devoluciones-carrito{min-height:44px;border:1px solid #205e40;border-radius:10px;background:#edf6ef;color:#205e40;font:750 14px system-ui;padding:8px 12px;margin:4px 0}#nv3264-devoluciones-carrito{width:100%}#nv3264-devoluciones-movil{margin:5px 10px 8px}html.nv3073-cart-open #nv3264-devoluciones-movil,body.nav-scan-open #nv3264-devoluciones-movil{display:none!important}';
function openMobileReturn(fromCart){
 if(!phone()||!linked())return;
 const drawer=$('drawer');
 if(locked()){alert('Cierra la ventana abierta o espera a que termine la operación de caja.');return}
 if(fromCart){
  const close=$('cart-close');
  if(!drawer?.classList.contains('open')||!close||close.disabled)return;
  close.click(); // The regular close action preserves every cart line.
 }
 if(drawer?.classList.contains('open'))return;
 returnsPreview();
}
mobileReturns.addEventListener('click',()=>openMobileReturn(false));
drawerReturns.addEventListener('click',()=>openMobileReturn(true));
const top=el('div',null,bar);top.className='nv3097-top';el('span','Atajos rápidos · Caja vinculada',top);
const grid=el('div',null,bar);grid.className='nv3097-grid';
const help=el('p','Mantén presionada una tarjeta para ver sus acciones.',bar);help.style.cssText='font:12px/1.4 system-ui;margin:5px 7px 1px;color:#e1f3e5';
const menu=el('div',null,document.body);menu.id='nv3097-menu';menu.hidden=true;
const panel=el('section',null,menu);panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','nv3097-menu-title');
const head=el('header',null,panel),title=el('h3','Acciones rápidas',head);title.id='nv3097-menu-title';
const dismiss=el('button','✕',head);dismiss.type='button';dismiss.setAttribute('aria-label','Cerrar acciones');
const actions=el('div',null,panel);let lastFocus=null;
function closeMenu(restore=true){if(menu.hidden)return;menu.hidden=true;actions.replaceChildren();if(restore)try{lastFocus?.focus({preventScroll:true})}catch{}lastFocus=null}
dismiss.onclick=closeMenu;menu.onclick=e=>{if(e.target===menu)closeMenu()};
document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){e.preventDefault();closeMenu()}});
let menuCardId=null;
function productReady(id){return ready()||(!locked()&&window.NAVARRO_INHABILITAR_V1?.can(id))||(phone()&&!locked()&&new URL(location.href).searchParams.get('atajos')!=='0'&&!!findCard(id)?.querySelector('[data-nv3095-field],[data-nv3041-price]'));}
function openMenu(label,cardId=null){if(!(cardId?productReady(cardId):ready()))return false;menuCardId=cardId;lastFocus=document.activeElement;title.textContent=label;actions.replaceChildren();menu.hidden=false;return true}
function action(label,fn){const b=el('button',label,actions);b.type='button';b.onclick=()=>{const id=menuCardId;closeMenu(false);if(!(id?productReady(id):ready()))return;try{fn()}catch(e){alert(e.message||'No se pudo abrir la función.')}};return b}
function note(msg){el('p',msg,actions)}
function trigger(id){const b=$(id);if(!b||b.disabled||b.hidden)return false;b.click();return true}
function search(){const field=$('search-mobile')?.getClientRects().length?$('search-mobile'):$('search');if(!field)return;if(field.readOnly)window.NAVARRO_REANUDAR_BUSQUEDA_V3090?.(field);field.scrollIntoView({block:'center',behavior:'instant'});try{field.focus({preventScroll:true});field.select()}catch{field.focus()}}
function scan(){if(typeof window.NAVARRO_ESCANER_VENTA_V3080==='function')window.NAVARRO_ESCANER_VENTA_V3080();else alert('El escáner todavía no está disponible. Utiliza el botón habitual del escáner.');}
function requireBox(){if(openMenu('Vincular mi caja')){note('Este acceso necesita una caja autorizada. Si abriste NAVARRO desde la pantalla de inicio y aparece como invitado, vincula esta misma aplicación con tu enlace privado.');action('Ir a vincular mi caja',()=>{const n=$('nv3071-vincular-inicio');if(n&&!n.hidden){const status=$('nv3106-diagnostico');if(status)status.open=true;n.open=true;n.scrollIntoView({block:'center',behavior:'instant'})}else{$('catalogo')?.scrollIntoView({block:'start'});alert('Abre el enlace privado de vinculación en esta aplicación.')}})}}
function add(){if(!linked()){requireBox();return}if(!trigger('nv23-open'))alert('Alta de productos todavía no disponible. Comprueba que Inventario reconozca tu caja y que el puente esté conectado.');}
function returnsPreview(){if(!linked()){requireBox();return}if(document.getElementById('nv3156-returns-preview'))return;const d=document.createElement('dialog');d.id='nv3156-returns-preview';d.setAttribute('aria-label','Devoluciones por producto');d.style.cssText='width:100%;max-width:650px;height:95dvh;max-height:95dvh;padding:0;border:0;border-radius:14px;overflow:hidden;background:#eef3f0;color:#173d2a';const header=el('div',null,d);header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px;background:#205e40;color:white;font:700 15px system-ui';el('span','Devoluciones por producto',header);const close=el('button','Cerrar ✕',header);close.type='button';close.style.cssText='min-height:44px;padding:8px 14px;border:0;border-radius:8px;background:white;color:#205e40;font:700 15px system-ui';const frame=el('iframe',null,d);frame.title='Devoluciones por producto';frame.style.cssText='border:0;display:block;width:100%;height:calc(100% - 64px)';const url=new URL('./prueba-devoluciones-v3156.html',location.href);url.searchParams.set('v','3274-confirmacion');url.searchParams.set('compra',String(Math.max(0,Number(api()?.subtotal?.())||0)));frame.src=url.href;close.onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);try{d.showModal()}catch{d.remove();alert('No se pudo abrir la vista de prueba.')}}
function tickets(){if(!linked()){requireBox();return}if(!trigger('nv-history-open'))alert('El historial todavía no está disponible en este dispositivo.');}
function cart(){const b=$('mobile-cart-open');if(b?.getClientRects().length&&!b.disabled){b.click();return}const top=$('cart-top');if(top&&!top.disabled){top.click();return}if(!trigger('floating-cart'))alert('El carrito aún no está disponible.');}
function payment(){if(!linked()){cart();return}if(!api()?.count?.()){alert('Agrega productos antes de cobrar.');return}cart();requestAnimationFrame(()=>{const drawer=$('drawer'),p=$('nv-ce-v2'),head=drawer?.querySelector('.drawer-head');if(!drawer?.classList.contains('open')||!visible(p)||!head||locked())return;drawer.scrollTo({top:Math.max(0,drawer.scrollTop+p.getBoundingClientRect().top-drawer.getBoundingClientRect().top-head.getBoundingClientRect().height-12),behavior:'auto'});});}
function frequent(){if(!linked()){if(openMenu('Productos frecuentes')){note('En una caja vinculada aparecen los productos más vendidos de su historial. Puedes consultar cualquier producto del catálogo.');action('Buscar producto',search);}return}const f=$('nv-frequent-v3060');if(!f){alert('Productos frecuentes no disponibles.');return}const field=$('search-mobile')||$('search');if(field&&field.value){field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));}if(f.hidden){alert('La caja todavía no tiene habilitados los productos frecuentes.');return}f.open=true;f.scrollIntoView({block:'start',behavior:'instant'})}
function barButton(label,key,fn){const b=el('button',null,grid);b.type='button';b.dataset.shortcut=key;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';el('span',label,b);b.addEventListener('click',()=>{if(!active()||!menu.hidden)return;if(locked()){alert('Cierra la ventana abierta o espera a que termine la impresión.');return}fn()});return b}
barButton('Buscar','search',search);barButton('Escanear','scan',scan);barButton('Alta','add',add);barButton('Tickets','history',tickets);const returnsBar=barButton('Devoluciones','returns',returnsPreview);returnsBar.hidden=true;
const cartBtn=barButton('Carrito','cart',cart);cartBtn.className='nv3097-cart';const amount=el('small','$0.00',cartBtn);
const bottom=el('nav',null,document.body);bottom.id='nv3118-bottom';bottom.hidden=true;bottom.setAttribute('aria-label','Cobranza móvil');
function bottomButton(label,key,fn){
 const b=el('button',null,bottom);b.type='button';b.dataset.shortcut=key;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[key]||'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-13 5h3"/>')+'</svg>';el('span',label,b);
 b.addEventListener('click',()=>{if(!fixed()||!ready()||!menu.hidden||$('drawer')?.classList.contains('open'))return;fn()});return b;
}
bottomButton('Buscar','search',search);bottomButton('Escanear','scan',scan);bottomButton('Alta','add',add);bottomButton('Tickets','history',tickets);bottomButton('Devolución','returns',returnsPreview);
const bottomCart=bottomButton('Carrito','cart',cart),bottomAmount=el('small','$0',bottomCart);
bottomAmount.title='Subtotal en pesos enteros; el carrito conserva los centavos';
function makePayShortcut(parent){
 const button=el('button','Ir a cobrar',parent);button.type='button';button.className='nv3222-pay';button.hidden=true;
 button.title='Abrir métodos de pago sin cobrar';
 button.addEventListener('click',()=>{if(ready()&&linked()&&api()?.count?.()>0&&menu.hidden&&!$('drawer')?.classList.contains('open'))payment();});
 return button;
}
const barPay=makePayShortcut(bar),bottomPay=makePayShortcut(bottom);
style.textContent+=' .nv3222-pay[hidden]{display:none!important}#nv3097-bar .nv3222-pay,#nv3118-bottom .nv3222-pay{position:absolute;right:8px;bottom:calc(100% + 4px);min-height:44px;width:auto;min-width:106px;padding:6px 12px;box-sizing:border-box;background:#205e40;color:#fff;border:2px solid #f2c573;border-radius:12px;font:700 14px system-ui;box-shadow:0 3px 10px #0003} html.nv3118-fixed.nv3222-has-pay body{padding-bottom:calc(135px + env(safe-area-inset-bottom,0px))!important} html.nv3097-trial.nv3222-has-pay:not(.nv3118-fixed) body{padding-bottom:calc(165px + env(safe-area-inset-bottom,0px))!important} html.nv3073-cart-open .nv3222-pay, body.nav-scan-open .nv3222-pay, html.nv3097-keyboard .nv3222-pay{display:none!important}';

style.textContent+='\n#nv3118-bottom{grid-template-columns:repeat(6,minmax(0,1fr))!important}#nv3118-bottom [data-shortcut=returns] span{font-size:10px;letter-spacing:-.3px}#nv3097-bar .nv3097-grid:has([data-shortcut=returns]:not([hidden])){grid-template-columns:repeat(6,minmax(0,1fr))}#nv3097-bar [data-shortcut=returns][hidden]{display:none!important}#nv3097-bar [data-shortcut=returns] span{font-size:10px;letter-spacing:-.3px}#nv3156-returns-preview::backdrop{background:#071a39aa}';
const bottomMoney=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:0,maximumFractionDigits:0});

style.textContent+='\n#nv3118-bottom[hidden]{display:none!important}#nv3118-bottom{position:fixed;bottom:0;left:0;right:0;z-index:17;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:#205e40;color:white;border-radius:15px 15px 0 0;padding:5px 6px calc(6px + env(safe-area-inset-bottom,0px));box-sizing:border-box;box-shadow:0 -3px 15px #0003;font:700 12px system-ui}#nv3118-bottom button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:60px;min-width:0;padding:3px 1px;border:0;border-radius:9px;background:transparent;color:white;font:750 12px system-ui;touch-action:manipulation}#nv3118-bottom button[data-shortcut=cart]{background:#ffffff22}#nv3118-bottom button:disabled{opacity:.5}#nv3118-bottom svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}html.nv3118-fixed #nv3097-bar{display:none!important}#nv3118-bottom button{font-size:11px}#nv3118-bottom small{font-size:11px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}html.nv3118-fixed #mobile-cartbar,html.nv3118-fixed #floating-cart{display:none!important}html.nv3118-fixed body{padding-bottom:calc(88px + env(safe-area-inset-bottom,0px))!important}html.nv3118-fixed #nv3097-bar .nv3097-grid{grid-template-columns:repeat(2,minmax(0,1fr))}html.nv3118-fixed #nv3097-bar [data-shortcut=search],html.nv3118-fixed #nv3097-bar [data-shortcut=scan],html.nv3118-fixed #nv3097-bar [data-shortcut=cart]{display:none!important}html.nv3073-cart-open #nv3118-bottom,body.nav-scan-open #nv3118-bottom,html.nv3097-keyboard #nv3118-bottom{display:none!important}html.nv3118-fixed #products .nv3102-qty{display:grid!important;grid-template-columns:minmax(32px,1fr) minmax(32px,1.2fr) minmax(32px,1fr);width:100%;min-width:0;box-sizing:border-box;gap:3px;padding:3px}html.nv3118-fixed #products .nv3102-qty button{width:100%!important;min-width:0;height:40px!important;font-size:20px;touch-action:manipulation}html.nv3118-fixed #products .nv3102-qty .nv3102-qty-value{background:white;color:#205e40;font-size:15px;font-weight:800;border:1px solid #b6d1bf}html.nv3118-fixed #products .nv3102-qty button:disabled{opacity:.45}';
function findCard(id){return [...document.querySelectorAll('#products article[data-card]')].find(c=>c.dataset.card===id)}
function cardClick(id,selector){const target=findCard(id)?.querySelector(selector);if(!target||target.hidden||target.disabled)return alert('Esta acción no está disponible en la ficha actual.');target.click()}
function cardMenu(id){
 const card=findCard(id);if(!card){alert('La ficha cambió. Vuelve a tocar sus acciones.');return}const p=window.NAVARRO_PRECIOS_CATALOGO?.get?.(id);const name=card.querySelector('h3')?.textContent?.trim()||p?.name||'Producto';if(!openMenu(name,id))return;
 if(window.NAVARRO_INHABILITAR_V1?.can(id))action('Inhabilitar producto',()=>window.NAVARRO_INHABILITAR_V1.open(id));
 note((card.querySelector('.product-code')?.textContent?.trim()||'Código '+id)+(Number.isFinite(p?.cents)?' · '+money(p.cents):'')+' · Mantener pulsado no agrega unidades.');
 if(p&&linked()&&api()?.canBulk?.(id)&&window.NAVARRO_TECLADO_V3079?.open)action('Agregar cantidad personalizada',()=>window.NAVARRO_TECLADO_V3079.open({title:'Agregar unidades',name:p.name,initial:'',decimal:3,max:9999,apply:raw=>api().addBulk(id,Number(raw))}));
 if(linked()&&api()?.openAmount)action('Registrar / editar importe',()=>{if(!api().openAmount(id,false))alert('No se pudo abrir el importe de este producto. Revisa su precio y la vinculación.')});
 if(id!=='00000'&&window.NAVARRO_MOSTRAR_ALTA_V3096)action('Consultar ficha sin agregar',()=>window.NAVARRO_MOSTRAR_ALTA_V3096(id));
 if(linked()&&card.querySelector('[data-inventory-edit]:not([hidden])'))action('Ajustar stock',()=>cardClick(id,'[data-inventory-edit]:not([hidden])'));
 if(card.querySelector('[data-nv3041-price]'))action('Modificar precio',()=>cardClick(id,'[data-nv3041-price]'));
 if(card.querySelector('[data-nv3095-field="name"]'))action('Modificar nombre',()=>cardClick(id,'[data-nv3095-field="name"]'));
 if(card.querySelector('[data-nv3095-field="barcode"]'))action('Modificar código',()=>cardClick(id,'[data-nv3095-field="barcode"]'));
 if(!linked()&&!card.querySelector('[data-nv3095-field],[data-nv3041-price]')){
  if(id!=='00000'&&typeof window.NAVARRO_ESCANER_AGREGAR==='function')action('Agregar una unidad al carrito',()=>{const result=window.NAVARRO_ESCANER_AGREGAR(id);if(!result?.ok)alert(result?.reason||'No se confirmó el agregado. Revisa el carrito.')});
  const stock=card.querySelector('.nv-stock-box')?.textContent?.trim();if(stock)note(stock);
  note('Nombre, código, precio y existencias oficiales requieren una caja autorizada.');
 }
 if(linked()&&window.NAVARRO_ALTAS_SYNC_V3083?.authorized?.()===true&&window.NAVARRO_DUPLICAR_V3101?.abrir&&id!=='00000')action('Duplicar producto',()=>{window.NAVARRO_DUPLICAR_V3101.abrir(id).catch(e=>alert(e.message))});
 if(!actions.querySelector('button'))note('Usa la tarjeta habitual para este producto.');
}
function extraSearch(){if(openMenu('Búsqueda rápida')){action('Buscar por nombre o código',search);action('Productos frecuentes',frequent);const b=$('nv3101-tools')?.querySelector('button');if(linked()&&b&&!b.hidden)action('Cotización inteligente',()=>b.click());}}
function cartMenu(){if(openMenu('Carrito · '+money(api()?.subtotal?.()||0))){action('Ver carrito',cart);if(linked())action('Ir al método de pago',payment);else note('Puedes preparar tu pedido desde el carrito habitual.');note('No finaliza la venta ni imprime automáticamente.');}}
function targetFor(target){
 if(!target?.closest)return null;
 if(target.closest('#nv3097-bar [data-shortcut="cart"]'))return {key:'cart',node:cartBtn};
 if(target.closest('#nv3097-bar [data-shortcut="search"]'))return {key:'search',node:target.closest('button')};
 const card=target.closest('#products article[data-card]');
 if(!card||target.closest('button,a,input,select,textarea,label,summary,[contenteditable="true"]'))return null;
 const control=target.closest('[role="button"]');
 // La pulsación corta de nombre/código sigue editando; los demás controles conservan su propio gesto.
 if(control&&control!==card&&!control.matches('.product-info > h3,.product-info > .product-code'))return null;
 return {key:'product',node:card,id:card.dataset.card};
}
let hold=null,guard=null;
function syncCardQuantities(){
 if(!fixed()||!active())return;
 for(const card of document.querySelectorAll('#products article[data-card]:not([data-card="00000"])')){
  const old=card.querySelector('.product-bottom .card-qty,.product-bottom .card-prompt');
  if(old&&!old.classList.contains('nv3102-qty')){const html=window.NAVARRO_TARJETAS_MOVIL_V3118?.html?.(card.dataset.card);if(html)old.outerHTML=html;}
 }
}
function cancelHold(){if(hold){clearTimeout(hold.timer);hold=null}}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function begin(target,pointer,x,y){
 guard=null; // Una pulsación nueva no es el clic residual del gesto anterior.
 if(!menu.hidden)return;
 const picked=targetFor(target);if(!picked||!(picked.key==='product'?productReady(picked.id):ready()))return;
 cancelHold();
 const g={...picked,pointer,x,y,triggered:false};
 hold=g;g.timer=setTimeout(()=>{
  if(hold!==g||!(g.key==='product'?productReady(g.id):ready())||!g.node.isConnected)return;
  g.triggered=true;guard={...g,until:Date.now()+3000};
  try{navigator.vibrate?.(20)}catch{}
  if(g.key==='product')cardMenu(g.id);else if(g.key==='cart')cartMenu();else extraSearch();
 },480);
}
function move(pointer,x,y){if(hold&&pointer===hold.pointer&&distance(hold,{x,y})>12&&!hold.triggered)cancelHold()}
function endHold(pointer,e){if(!hold||pointer!==hold.pointer)return;if(hold.triggered&&guard){guard.until=Date.now()+1000;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}cancelHold()}
// Safari/iOS: touch events directly; avoid two timers from overlapping Pointer Events.
if('ontouchstart' in window||(navigator.maxTouchPoints||0)>0){
 window.addEventListener('touchstart',e=>{if(e.touches.length!==1){cancelHold();return}const t=e.changedTouches[0];begin(e.target,t.identifier,t.clientX,t.clientY)},{capture:true,passive:true});
 window.addEventListener('touchmove',e=>{for(const t of e.changedTouches)move(t.identifier,t.clientX,t.clientY)},{capture:true,passive:true});
 window.addEventListener('touchend',e=>{for(const t of e.changedTouches)endHold(t.identifier,e)},{capture:true,passive:false});
 window.addEventListener('touchcancel',cancelHold,true);
}else{
 window.addEventListener('pointerdown',e=>{if(e.isPrimary!==false&&e.button===0)begin(e.target,e.pointerId,e.clientX,e.clientY)},true);
 window.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY),true);
 window.addEventListener('pointerup',e=>endHold(e.pointerId,e),true);
 window.addEventListener('pointercancel',cancelHold,true);
}
window.addEventListener('scroll',()=>{if(hold&&!hold.triggered)cancelHold()},true);
window.addEventListener('contextmenu',e=>{const picked=targetFor(e.target);if(picked&&(active()||(picked.key==='product'&&productReady(picked.id))))e.preventDefault();},true);
// Equivalente de teclado sin volver a colocar un botón sobre la tarjeta.
window.addEventListener('keydown',e=>{
 if(e.repeat||!(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))||!menu.hidden)return;
 const picked=targetFor(e.target);
 if(picked?.key!=='product'||!productReady(picked.id))return;
 e.preventDefault();e.stopImmediatePropagation();cardMenu(picked.id);
 if(!menu.hidden)dismiss.focus({preventScroll:true});
},true);
window.addEventListener('click',e=>{
 if(!active()&&!guard)return;
 const target=targetFor(e.target);
 if(guard&&Date.now()<=guard.until&&target&&target.key===guard.key&&target.id===guard.id){guard=null;e.preventDefault();e.stopImmediatePropagation();return;}
 if(guard&&Date.now()>guard.until)guard=null;
 const stock=e.target.closest?.('#products article[data-card] .nv-stock-box');
 if(stock&&linked()&&ready()&&menu.hidden){
  const b=stock.closest('article')?.querySelector('[data-inventory-edit]:not([hidden])');
  if(b&&!b.disabled){e.preventDefault();e.stopImmediatePropagation();b.click()}
 }
},true);
let lastFixed=false;
function refresh(){
 desktopReturns.hidden=phone()||!linked();
 mobileReturns.hidden=!phone()||!linked()||(permitted()&&!root.classList.contains('nv3097-keyboard'));
 drawerReturns.hidden=!phone()||!linked();
 const allow=permitted(),was=root.classList.contains('nv3097-trial');root.classList.toggle('nv3097-trial',allow);bar.hidden=!allow;
 if(!allow){barPay.hidden=true;bottomPay.hidden=true;root.classList.remove('nv3222-has-pay');root.classList.remove('nv3118-fixed');bottom.hidden=true;lastFixed=false;if(hold?.key!=='product'||!productReady(hold.id))cancelHold();if(guard?.key!=='product'||!findCard(guard.id)?.querySelector('[data-nv3095-field],[data-nv3041-price]'))guard=null;if(!menuCardId||!findCard(menuCardId)?.querySelector('[data-nv3095-field],[data-nv3041-price]'))closeMenu(false);if(was)window.NAVARRO_TARJETAS_MOVIL_V3118?.refresh?.();return}
 returnsBar.hidden=false;
 root.classList.toggle('nv3118-fixed',fixed());bottom.hidden=!fixed();
 if(!was||fixed()!==lastFixed){lastFixed=fixed();syncCardQuantities();if(was)window.NAVARRO_TARJETAS_MOVIL_V3118?.refresh?.();}
 const value=money(api()?.subtotal?.()||0);if(amount.textContent!==value)amount.textContent=value;
 const n=api()?.count?.()||0;barPay.hidden=!n||fixed();bottomPay.hidden=!n||!fixed();root.classList.toggle('nv3222-has-pay',n>0);const aria='Abrir carrito, '+n+' unidades, '+value;if(cartBtn.getAttribute('aria-label')!==aria)cartBtn.setAttribute('aria-label',aria);
 const shortValue=bottomMoney.format((api()?.subtotal?.()||0)/100);if(bottomAmount.textContent!==shortValue)bottomAmount.textContent=shortValue;const cartLabel='Abrir carrito, subtotal '+value;if(bottomCart.getAttribute('aria-label')!==cartLabel)bottomCart.setAttribute('aria-label',cartLabel);
}
function viewport(){const v=window.visualViewport;root.classList.toggle('nv3097-keyboard',!!v&&window.innerHeight-v.height>140);refresh()}
mobile.addEventListener?.('change',refresh);fixedMedia.addEventListener?.('change',()=>{refresh();window.NAVARRO_TARJETAS_MOVIL_V3118?.refresh?.()});window.visualViewport?.addEventListener('resize',viewport);
window.addEventListener('navarro:cart-updated-v3079',refresh);window.addEventListener('navarro:stock-refresh',refresh);window.addEventListener('pageshow',refresh);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelHold();guard=null;closeMenu()}else refresh()});
const productHost=$('products');let cardFrame=0;if(productHost)new MutationObserver(()=>{if(!cardFrame)cardFrame=requestAnimationFrame(()=>{cardFrame=0;syncCardQuantities()})}).observe(productHost,{childList:true});
$('nv3103-loading')?.remove();bar.dataset.ready='1';
setInterval(()=>{if(!document.hidden)refresh()},1500);viewport();
window.NAVARRO_ATAJOS_PRUEBA_V3097=Object.freeze({active:()=>active(),version:3222});
})();