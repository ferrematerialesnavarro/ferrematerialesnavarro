/* NAVARRO 360 V43 — lector USB/HID en la barra de búsqueda. */
(function(){
'use strict';
if(window.NAVARRO_LECTOR_USB_V42)return;
window.NAVARRO_LECTOR_USB_V42=true;
const SELECTOR='#search,#search-mobile,#nv3080-cart-search';
const MIN=5,MAX=30,FAST_MS=95,QUIET_MS=180;
let trace={el:null,last:0,count:0},timer=0,busy=false,lastAdd={code:'',at:0},lookupEpoch=0;
function lookup(raw){
 const code=String(raw||'').trim().replace(/[\s-]/g,'');
 if(!/^\d{5,30}$/.test(code)||!Array.isArray(window.NAVARRO_DB))return null;
 const candidates=[code];
 if(code.length===13&&code[0]==='0')candidates.push(code.slice(1));
 if(code.length===12)candidates.push('0'+code);
 for(const id of candidates){
  const live=window.NAVARRO_PRECIOS_CATALOGO?.get?.(id);if(live)return {code:live.id||id,name:live.name};
  if(window.NAVARRO_CATALOGO_V3083)continue;
  const row=window.NAVARRO_DB.find(x=>String(x&&x[0])===id);
  if(row)return {code:id,name:String(row[1]||'Producto')};
 }
 return null;
}
let feedbackEpoch=0;
function announce(message,error){
 feedbackEpoch++;
 let node=document.getElementById('nav-usb-feedback');
 if(!node){node=document.createElement('div');node.id='nav-usb-feedback';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.style.cssText='font-size:13px;font-weight:700;min-height:22px;margin:6px 0;color:#166534';
  const host=document.querySelector('#search')?.closest('.search-wrap');if(host)host.after(node);
 }
 if(node){node.textContent=message;node.style.color=error?'#a52a2a':'#166534';}
 window.dispatchEvent(new CustomEvent('navarro:usb-feedback-v3080',{detail:{message,error:!!error}}));
}
function reset(el,restoreFocus=true){
 clearTimeout(timer);timer=0;
 trace={el:null,last:0,count:0};
 if(!el)return;
 // Hay dos barras vinculadas por la tienda: vaciar ambas, no solo la que recibió el escaneo.
 const fields=el.id==='nv3080-cart-search'?[el]:[...document.querySelectorAll('#search,#search-mobile')];
 for(const field of fields)field.value='';
 // Avisar al buscador original para restablecer resultados y su estado interno.
 el.dispatchEvent(new Event('input',{bubbles:true}));
 for(const field of fields)field.value='';
 function focusNext(){
  if(!el.isConnected)return;
  // Si ya comenzó el escaneo siguiente, jamás borrar su lectura.
  const typed=el.value.trim();
  if(typed)return;
  try{el.focus({preventScroll:true})}catch(_){el.focus()}
  // Cursor listo: las lectoras USB se comportan como teclado.
  try{el.setSelectionRange(el.value.length,el.value.length)}catch(_){}
 }
 // En escritorio no volver a tomar el foco después de una nueva acción del cajero.
 if(!restoreFocus)return;
 focusNext();
 if(window.NAVARRO_CURSOR_CAJA_V3089?.activo?.())return;
 requestAnimationFrame(focusNext);
 setTimeout(focusNext,80);
}
function finish(el,byEnter){
 clearTimeout(timer);timer=0;
 if(busy||!el)return;
 const raw=el.value.trim();
 const speed=trace.el===el&&trace.count>=MIN;
 const isScan=byEnter||speed;
 if(!isScan||!/^\d{5,30}$/.test(raw.replace(/[\s-]/g,'')))return;
 if(window.NAVARRO_BUSQUEDA_CLAVES_V3272?.esConsultaCorta(raw))return;
 const token=++lookupEpoch;
 const product=lookup(raw);
 if(product){addKnown(product,el);return;}
 const sync=window.NAVARRO_ALTAS_SYNC_V3083,alta=window.NAVARRO_AGREGAR_PRODUCTOS_V25;
 if(!sync?.authorized?.()){
  announce('Código no registrado: '+raw+'. No se agregó.',true);reset(el);return;
 }
 announce('Consultando altas recientes…',false);reset(el,false);
 const focus=document.activeElement;
 // No retomar el control si el cajero inició otra operación durante la consulta.
 const current=()=>token===lookupEpoch&&el.isConnected&&!el.value.trim()&&document.activeElement===focus&&!document.hidden&&!window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()&&![...document.querySelectorAll('[role="dialog"],[aria-modal="true"],dialog[open]')].some(n=>n.id!=='drawer'&&!n.hidden&&n.getAttribute('aria-hidden')!=='true'&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none');
 void (async()=>{
  try{await sync.refreshIfNeeded(true)}catch{}
  if(!current()||!sync.authorized())return;
  const found=lookup(raw);
  if(found){addKnown(found,el);return;}
  try{
   if(typeof alta?.desdeEscaner!=='function')throw Error('Alta no disponible. Recarga NAVARRO 360.');
   const code=raw.replace(/[\s-]/g,'');
   if(alta.desdeEscaner(code))announce('Código '+code+' capturado en alta.',false);
  }catch(e){announce(e.message||'No se pudo abrir el registro del producto.',true);}
 })();
}
function addKnown(product,el){
 if(typeof window.NAVARRO_ESCANER_AGREGAR!=='function'){announce('El carrito aún no está listo para recibir el escaneo.',true);reset(el);return}
 if(lastAdd.code===product.code&&Date.now()-lastAdd.at<380){reset(el);return}
 busy=true;
 let result;
 try{result=window.NAVARRO_ESCANER_AGREGAR(product.code,{source:'usb',field:el})}catch(e){result={ok:false,reason:'Error al agregar al carrito'}}
 if(result&&result.ok){
  lastAdd={code:product.code,at:Date.now()};
  window.NAVARRO_FICHA_ESCANEO_V3092?.registrar?.(product.code,el);
  announce('✓ '+product.name+' agregado. Listo para escanear otro código.',false);
 }else{announce((result&&result.reason)||'No se pudo confirmar el carrito. Revisa antes de repetir.',true)}
 busy=false;reset(el);
 if(result?.ok)window.NAVARRO_FICHA_ESCANEO_V3092?.mostrar?.(el);
}
document.addEventListener('pointerdown',()=>{lookupEpoch++},true);
document.addEventListener('keydown',e=>{
 const el=e.target.closest?.(SELECTOR);if(!el||e.isComposing)return;
 if(e.key==='Enter'||e.key==='Tab'){
  const code=el.value.trim();
  if(/^(?:00|00000|productos varios)$/i.test(code)&&typeof window.NAVARRO_ESCANER_AGREGAR==='function'){e.preventDefault();e.stopImmediatePropagation();clearTimeout(timer);if(!e.repeat&&window.NAVARRO_ESCANER_AGREGAR('00000')?.ok)reset(el);return}
  if(window.NAVARRO_BUSQUEDA_CLAVES_V3272?.esConsultaCorta(code))return;
  if(/^\d{5,30}$/.test(code.replace(/[\s-]/g,''))){e.preventDefault();e.stopImmediatePropagation();finish(el,true)}
 }
},true);
document.addEventListener('input',e=>{
 const el=e.target.closest?.(SELECTOR);if(!el||busy||e.isComposing)return;
 if(e.isTrusted)lookupEpoch++;
 const v=el.value;
 if(!/^\d{1,30}$/.test(v)){trace={el:null,last:0,count:0};clearTimeout(timer);return}
 const now=Date.now();
 if(trace.el!==el||now-trace.last>FAST_MS)trace={el,last:now,count:1};
 else{trace.last=now;trace.count++}
 clearTimeout(timer);
 if(v.length>=MIN&&trace.count>=MIN&&v.length===trace.count){
  timer=setTimeout(()=>finish(el,false),QUIET_MS);
 }
},true);
})();