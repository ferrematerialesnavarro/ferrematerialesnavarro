/* NAVARRO V3105: Cloudflare permanente. Conserva identidades, tokens, folios y colas originales. */
(function(){'use strict';
const OLD='https://attentive-mystified-trustee.ngrok-free.dev', DEST='https://api.ferrematerialesnavarro.bid';
// Dominio propio, confirmado por el administrador. No depende de Quick Tunnel ni caduca por la prueba.
const nativeFetch=window.fetch.bind(window);
let confirmedAt=0,checking=null,lastError='',lastCheck=0,healthState='sin-consultar',healthStatus=0;
const routes=Object.create(null),known=new Set(['/inventario','/print','/presupuesto','/folios-v303','/creditos-v30','/productos','/precios-v3039','/recuperador-v3044','/ventas/recibir','/ventas/por-confirmar']);
function routeState(path,status,http){if(known.has(path))routes[path]={estado:status,http:http||null,at:new Date().toISOString()};}
const notify=()=>window.dispatchEvent(new Event('navarro:puente-estado'));
function resolve(value){
 if(typeof value!=='string')return value;
 let u;try{u=new URL(value)}catch{return value}
 if((u.origin!==OLD&&u.origin!==DEST)||u.username||u.password)return value;
 return DEST+u.pathname+u.search+u.hash;
}
async function verify(force=false){
 if(!force&&confirmedAt&&Date.now()-confirmedAt<60000)return;
 if(checking)return checking;
 checking=(async()=>{
  healthState='consultando';healthStatus=0;notify();
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{
   const response=await nativeFetch(DEST+'/health',{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
   healthStatus=response.status;
   if(!response.ok){healthState='http';throw Error('HTTP '+response.status);}
   const data=await response.json();
   if(data?.ok!==true||data.ready!==true||data.service!=='NAVARRO360'||data.version!==7||![OLD,DEST].includes(String(data.url).replace(/\/$/,''))){healthState='identidad';throw Error('La identidad del servidor no coincide');}
   confirmedAt=Date.now();lastError='';healthState='conectado';
  }catch(e){confirmedAt=0;if(healthState==='consultando')healthState=navigator.onLine===false?'sin-internet':e.name==='AbortError'?'tiempo-agotado':'sin-respuesta';lastError=healthState==='identidad'?'No coincide la identidad del servidor NAVARRO; se bloqueó el envío.':healthState==='http'?'El puente respondió HTTP '+healthStatus+'. Revisa Cloudflare y el servidor local.':'No se pudo confirmar el puente NAVARRO. Revisa Internet, Cloudflare y el servidor de Windows.';throw Error(lastError)}
  finally{clearTimeout(timer);lastCheck=Date.now();notify()}
 })();
 try{return await checking}finally{checking=null}
}
function isBridge(value){try{const u=new URL(value);return [OLD,DEST].includes(u.origin)&&!u.username&&!u.password}catch{return false}}
async function validatedUrl(value){const target=resolve(value);if(isBridge(value))await verify();return target;}
async function bridgeFetch(input,init){
 const value=typeof input==='string'?input:input instanceof URL?input.href:null;
 const mapped=value===null?null:await validatedUrl(value);
 if(mapped===null||!isBridge(value))return nativeFetch(input,init);
 if(init?.signal?.aborted)throw new DOMException('Solicitud cancelada','AbortError');
 // No seguir redirecciones con tokens privados; tampoco reintentar escrituras automáticamente.
 const path=new URL(mapped).pathname;
 try{const response=await nativeFetch(mapped,{...init,credentials:'omit',redirect:'error'});routeState(path,response.ok?'respuesta-http-ok':'respuesta-http-error',response.status);if(response.status>=500)confirmedAt=0;notify();return response;}
 catch(e){if(!init?.signal?.aborted){confirmedAt=0;routeState(path,'sin-respuesta',0);notify();}throw e;}
}
// Revalidar al cambiar de red o volver a la app. Sin reenviar operaciones de escritura.
let networkTimer=0;
function reconnect(){confirmedAt=0;clearTimeout(networkTimer);if(document.hidden||navigator.onLine===false)return;networkTimer=setTimeout(()=>{verify(true).catch(()=>{})},350)}
window.addEventListener('online',reconnect);window.addEventListener('offline',()=>{confirmedAt=0;healthState='sin-internet';notify()});
window.addEventListener('pageshow',e=>{if(e.persisted)reconnect()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconnect()});
navigator.connection?.addEventListener?.('change',reconnect);
window.NAVARRO_PUENTE_TRANSPORTE_V3104=Object.freeze({version:3140,resolve:validatedUrl,fetch:bridgeFetch,activo:true,comprobar:()=>verify(true),estado:()=>({confirmado:!!confirmedAt&&Date.now()-confirmedAt<60000,permanente:true,vence:null,error:lastError,estado:healthState,http:healthStatus,ultimaConsulta:lastCheck?new Date(lastCheck).toISOString():null,servicios:Object.fromEntries(Object.entries(routes).map(([k,v])=>[k,{...v}]))})});
})();