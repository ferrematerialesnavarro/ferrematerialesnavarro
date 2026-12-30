/* NAVARRO: enlace público de ficha, búsqueda exacta sin confirmar pedido. */
(()=>{'use strict';
const params=new URLSearchParams(location.search),values=params.getAll('producto');
if(values.length!==1)return;
const code=values[0];if(!/^\d{5,30}$/.test(code)||code==='00000')return;
let done=false,timer=0,status=null;
function stop(){done=true;clearTimeout(timer);for(const event of ['navarro:catalogo-altas-v3083','navarro:altas-publicas-v3096','navarro:catalogo-fichas-v3095','pageshow'])window.removeEventListener(event,attempt);for(const field of [document.getElementById('search'),document.getElementById('search-mobile')])field?.removeEventListener('input',cancel);}
function cancel(){stop();status?.remove();}
function notice(text){if(!status){status=document.createElement('p');status.setAttribute('role','status');status.id='nv-product-link-status';status.style.cssText='padding:12px;border:1px solid #d0dce5;border-radius:10px;background:#f7fafc;color:#203b57;font-weight:650';const anchor=document.getElementById('products')||document.getElementById('catalogo');if(anchor)anchor.before(status);else return;}status.textContent=text;}
function attempt(){
 if(done)return;
 const pub=window.NAVARRO_PUBLICOS_V25;
 const listed=Array.isArray(window.NAVARRO_DB)&&window.NAVARRO_DB.some(r=>String(r[0])===code)||!!pub?.verificar?.(code);
 const item=listed?window.NAVARRO_CATALOGO_V3083?.get?.(code):null;
 if(item?.id===code&&typeof window.NAVARRO_MOSTRAR_ALTA_V3096==='function'){
   // Existing app entry point selects exactly one visible card, does not dispatch scanner keys or add products.
   stop();try{if(window.NAVARRO_MOSTRAR_ALTA_V3096(code)){status?.remove();return;}}catch{}
   notice('No se pudo mostrar la ficha de este producto. Busca el código '+code+' en el catálogo.');return;
 }
 notice('Buscando el producto '+code+'…');
}
function start(){
 for(const event of ['navarro:catalogo-altas-v3083','navarro:altas-publicas-v3096','navarro:catalogo-fichas-v3095','pageshow'])window.addEventListener(event,attempt);
 for(const field of [document.getElementById('search'),document.getElementById('search-mobile')])field?.addEventListener('input',cancel,{once:true});
 attempt();if(!done)timer=setTimeout(()=>{if(done)return;stop();notice('No se encontró un producto público activo con este código. Consulta disponibilidad con la ferretería.');},8500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
