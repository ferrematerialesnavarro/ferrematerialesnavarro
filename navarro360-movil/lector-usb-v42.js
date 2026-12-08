/* NAVARRO 360 V43 — lector USB/HID en la barra de búsqueda. */
(function(){
'use strict';
if(window.NAVARRO_LECTOR_USB_V42)return;
window.NAVARRO_LECTOR_USB_V42=true;
const SELECTOR='#search,#search-mobile,#nv3080-cart-search';
const MIN=5,MAX=20,FAST_MS=95,QUIET_MS=180;
let trace={el:null,last:0,count:0},timer=0,busy=false,lastAdd={code:'',at:0};
function lookup(raw){
 const code=String(raw||'').trim().replace(/[\s-]/g,'');
 if(!/^\d{5,20}$/.test(code)||!Array.isArray(window.NAVARRO_DB))return null;
 const candidates=[code];
 if(code.length===13&&code[0]==='0')candidates.push(code.slice(1));
 if(code.length===12)candidates.push('0'+code);
 for(const id of candidates){
  const live=window.NAVARRO_PRECIOS_CATALOGO?.get?.(id);if(live)return {code:live.id,name:live.name};
  if(window.NAVARRO_CATALOGO_V3083)continue;
  const row=window.NAVARRO_DB.find(x=>String(x&&x[0])===id);
  if(row)return {code:id,name:String(row[1]||'Producto')};
 }
 return null;
}
let feedbackEpoch=0,pendingLookup=null;
function cancelLookup(){if(pendingLookup){pendingLookup=null;announce('Consulta anterior cancelada; no se agregó ningún producto.',true)}}
function cartSignature(){try{return JSON.stringify(['navarro_cart_v1','navarro_clavos_importe_v1','navarro_importes_cents_v1','navarro360_precio_caja_activa_v1'].map(k=>localStorage.getItem(k)))}catch{return null}}
function pendingSafe(job){return pendingLookup===job&&job.signature!==null&&cartSignature()===job.signature&&!document.hidden&&document.activeElement===job.el&&!job.el.value.trim()&&job.el.isConnected&&window.NAVARRO_ALTAS_SYNC_V3083?.authorized?.()&&window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()!==true&&!document.querySelector('dialog[open],.nv3079-modal,#nav-cart-quantity-overlay:not([hidden]),#nv23-mask:not([hidden]),#nv-draft-overlay:not([hidden])')}
function announce(message,error){
 feedbackEpoch++;
 let node=document.getElementById('nav-usb-feedback');
 if(!node){node=document.createElement('div');node.id='nav-usb-feedback';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.style.cssText='font-size:13px;font-weight:700;min-height:22px;margin:6px 0;color:#166534';
  const host=document.querySelector('#search')?.closest('.search-wrap');if(host)host.after(node);
 }
 if(node){node.textContent=message;node.style.color=error?'#a52a2a':'#166534';}
 window.dispatchEvent(new CustomEvent('navarro:usb-feedback-v3080',{detail:{message,error:!!error}}));
}
function reset(el,confirmedCode){
 clearTimeout(timer);timer=0;
 trace={el:null,last:0,count:0};
 if(!el)return;
 const prior=el.value.trim();
 // Hay dos barras vinculadas por la tienda: vaciar ambas, no solo la que recibió el escaneo.
 const fields=el.id==='nv3080-cart-search'?[el]:[...document.querySelectorAll('#search,#search-mobile')];
 for(const field of fields)field.value='';
 // En caja, fijar la ficha exacta y limpiar la consulta como una sola transición.
 const completed=confirmedCode&&window.NAVARRO_FICHA_ESCANEO_V3092?.completar?.(confirmedCode,el);
 if(!completed)el.dispatchEvent(new Event('input',{bubbles:true}));
 else window.dispatchEvent(new Event('navarro:scan-card-ready-v3094'));
 for(const field of fields)field.value='';
 function focusNext(){
  if(!el.isConnected)return;
  // Si ya comenzó el escaneo siguiente, jamás borrar su lectura.
  const typed=el.value.trim();
  if(typed&&typed!==prior)return;
  if(typed===prior&&prior)el.value='';
  try{el.focus({preventScroll:true})}catch(_){el.focus()}
  // Cursor listo: las lectoras USB se comportan como teclado.
  try{el.setSelectionRange(el.value.length,el.value.length)}catch(_){}
 }
 // En escritorio no volver a tomar el foco después de una nueva acción del cajero.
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
 if(!isScan||!/^\d{5,20}$/.test(raw.replace(/[\s-]/g,'')))return;
 const product=lookup(raw);
 if(!product){
  const sync=window.NAVARRO_ALTAS_SYNC_V3083;
  if(sync?.authorized?.()){
   announce('Consultando altas recientes…',false);
   reset(el);const job={el,signature:cartSignature()};pendingLookup=job;
   let deadline;
   const wait=new Promise(resolve=>{deadline=setTimeout(()=>resolve(false),6500)});
   void Promise.race([Promise.resolve().then(()=>sync.refreshIfNeeded(true)),wait]).then(ok=>{
    if(pendingLookup!==job)return;
    if(!pendingSafe(job)){cancelLookup();return}
    pendingLookup=null;
    const found=ok&&lookup(raw);
    if(found){addConfirmed(found,el);return}
    announce(ok?'Código no encontrado: '+raw+'. No se agregó.':'No se pudo verificar el alta de '+raw+'. No se agregó.',true);
   }).catch(()=>{if(pendingLookup===job){pendingLookup=null;announce('No se pudo consultar el alta. No se agregó.',true)}}).finally(()=>clearTimeout(deadline));
   return;
  }
  announce('Código no registrado: '+raw+'. No se agregó.',true);reset(el);return
 }
 addConfirmed(product,el);
}
function addConfirmed(product,el){
 if(typeof window.NAVARRO_ESCANER_AGREGAR!=='function'){announce('El carrito aún no está listo para recibir el escaneo.',true);reset(el);return}
 if(lastAdd.code===product.code&&Date.now()-lastAdd.at<380){reset(el,product.code);window.NAVARRO_FICHA_ESCANEO_V3092?.mostrar?.(el);return}
 busy=true;
 const before=(()=>{try{return JSON.parse(localStorage.getItem('navarro_cart_v1')||'{}')[product.code]||0}catch(_){return 0}})();
 let result;
 try{result=window.NAVARRO_ESCANER_AGREGAR(product.code)}catch(e){result={ok:false,reason:'Error al agregar al carrito'}}
 if(result&&result.ok){
  lastAdd={code:product.code,at:Date.now()};
  window.NAVARRO_FICHA_ESCANEO_V3092?.registrar?.(product.code,el);
  announce('✓ '+product.name+' agregado. Listo para escanear otro código.',false);
 }else{announce((result&&result.reason)||'No se pudo confirmar el carrito. Revisa antes de repetir.',true)}
 busy=false;reset(el,result?.ok?product.code:undefined);
 if(result?.ok)window.NAVARRO_FICHA_ESCANEO_V3092?.mostrar?.(el);
}
document.addEventListener('pointerdown',cancelLookup,true);
document.addEventListener('focusin',e=>{if(pendingLookup&&e.target!==pendingLookup.el)cancelLookup()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelLookup()});
document.addEventListener('keydown',e=>{
 if(pendingLookup)cancelLookup();
 const el=e.target.closest?.(SELECTOR);if(!el||e.isComposing)return;
 if(e.key==='Enter'||e.key==='Tab'){
  const code=el.value.trim();
  if(/^(?:00|00000|productos varios)$/i.test(code)&&typeof window.NAVARRO_ESCANER_AGREGAR==='function'){e.preventDefault();e.stopImmediatePropagation();clearTimeout(timer);if(!e.repeat&&window.NAVARRO_ESCANER_AGREGAR('00000')?.ok)reset(el);return}
  if(/^\d{5,20}$/.test(code.replace(/[\s-]/g,''))){e.preventDefault();e.stopImmediatePropagation();finish(el,true)}
 }
},true);
document.addEventListener('input',e=>{
 if(pendingLookup)cancelLookup();
 const el=e.target.closest?.(SELECTOR);if(!el||busy||e.isComposing)return;
 const v=el.value;
 if(!/^\d{1,20}$/.test(v)){trace={el:null,last:0,count:0};clearTimeout(timer);return}
 const now=Date.now();
 if(trace.el!==el||now-trace.last>FAST_MS)trace={el,last:now,count:1};
 else{trace.last=now;trace.count++}
 clearTimeout(timer);
 if(v.length>=MIN&&trace.count>=MIN&&v.length===trace.count){
  timer=setTimeout(()=>finish(el,false),QUIET_MS);
 }
},true);
})();