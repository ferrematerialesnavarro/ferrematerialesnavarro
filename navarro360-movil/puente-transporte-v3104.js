/* NAVARRO V3156: conexión resiliente. Conserva identidades, tokens, folios y colas originales. */
(function(){'use strict';
const OLD='https://attentive-mystified-trustee.ngrok-free.dev', DEST='https://api.ferrematerialesnavarro.bid';
// Dominio propio, confirmado por el administrador. No depende de Quick Tunnel ni caduca por la prueba.
const nativeFetch=window.fetch.bind(window),LAN='https://192.168.100.80:8767';
const localRoutes=new Set(['/inventario','/print','/presupuesto','/folios-v303','/creditos-v30','/productos','/precios-v3039','/recuperador-v3044','/ventas/recibir','/health']);
let selected='',lastLocalError='',retryAfter=0,failures=0;
function invalidate(){confirmedAt=0;retryAfter=0;healthState='sin-respuesta';}
function resetBackoff(){retryAfter=0;failures=0;}
function paired(){try{const p=JSON.parse(localStorage.getItem('navarro360_print_bridge_pair_v1')||'null');return !!p&&/^[a-f0-9]{64}$/i.test(p.token||'')&&[OLD,DEST].includes(String(p.url).replace(/\/$/,''))}catch{return false}}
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
async function probe(base,ms){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),ms);
 try{
  const response=await nativeFetch(base+'/health',{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  const data=await response.json();
  if(data?.ok!==true||data.ready!==true||(base===LAN?(data.service!=='NAVARRO360-LAN'||data.version!==3147):(data.service!=='NAVARRO360'||data.version!==7||![OLD,DEST].includes(String(data.url).replace(/\/$/,'')))))throw Error('Identidad incorrecta');
  return response.status;
 }finally{clearTimeout(timer)}
}
async function verify(force=false){
 if(!force&&selected&&confirmedAt&&Date.now()-confirmedAt<30000)return selected;
 if(checking)return checking;
 if(!force&&Date.now()<retryAfter)throw Error(lastError||'Puente no disponible; reintento automático.');
 checking=(async()=>{
  healthState='consultando';healthStatus=0;notify();
  try{
   if(navigator.onLine!==false){
    try{healthStatus=await probe(DEST,4000);selected=DEST;lastLocalError='';confirmedAt=Date.now();lastError='';healthState='conectado';resetBackoff();return selected}catch(e){lastError=e.message}
   }
   if(paired()){
    try{healthStatus=await probe(LAN,3500);selected=LAN;lastLocalError='';confirmedAt=Date.now();lastError='';healthState='red-local';resetBackoff();return selected}catch(e){lastLocalError=e.message||'No se confirmó HTTPS local'}
   }
   selected='';confirmedAt=0;healthState='sin-respuesta';lastError='No se confirmó Windows. Se conservan los datos locales y se reintentará automáticamente.';failures=Math.min(5,failures+1);retryAfter=Date.now()+Math.min(30000,4000*2**(failures-1));throw Error(lastError);
  }finally{lastCheck=Date.now();notify()}
 })();
 try{return await checking}finally{checking=null}
}
function isBridge(value){try{const u=new URL(value);return [OLD,DEST].includes(u.origin)&&!u.username&&!u.password}catch{return false}}
async function validatedUrl(value){const target=resolve(value);if(!isBridge(value))return target;const base=await verify();const u=new URL(target);if(base===LAN&&!localRoutes.has(u.pathname))throw Error('Este servicio todavía requiere Internet.');return base+u.pathname+u.search+u.hash;}
async function bridgeFetch(input,init){
 if(init?.signal?.aborted)throw new DOMException('Solicitud cancelada','AbortError');
 const value=typeof input==='string'?input:input instanceof URL?input.href:null;
 const mapped=value===null?null:await validatedUrl(value);
 if(mapped===null||!isBridge(value))return nativeFetch(input,init);
 if(init?.signal?.aborted)throw new DOMException('Solicitud cancelada','AbortError');
 // No seguir redirecciones con tokens privados; tampoco reintentar escrituras automáticamente.
 const path=new URL(mapped).pathname;
 try{const response=await nativeFetch(mapped,{...init,credentials:'omit',redirect:'error'});routeState(path,response.ok?'respuesta-http-ok':'respuesta-http-error',response.status);if(response.status>=500)invalidate();notify();return response;}
 catch(e){if(!init?.signal?.aborted||init.signal.reason?.name==='TimeoutError'){invalidate();routeState(path,'sin-respuesta',0);notify();}throw e;}
}
// Revalidar al cambiar de red o volver a la app. Sin reenviar operaciones de escritura.
let networkTimer=0;
function reconnect(){confirmedAt=0;resetBackoff();clearTimeout(networkTimer);if(document.hidden)return;networkTimer=setTimeout(()=>{verify().catch(()=>{})},350)}
window.addEventListener('online',reconnect);window.addEventListener('offline',reconnect);
window.addEventListener('pageshow',e=>{if(e.persisted)reconnect()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconnect()});
navigator.connection?.addEventListener?.('change',reconnect);
setInterval(()=>{if(!document.hidden&&paired())verify().catch(()=>{})},20000);
window.NAVARRO_PUENTE_TRANSPORTE_V3104=Object.freeze({version:3156,resolve:validatedUrl,fetch:bridgeFetch,activo:true,comprobar:()=>verify(true),estado:()=>({confirmado:!!confirmedAt&&Date.now()-confirmedAt<30000,permanente:true,vence:null,error:lastError,modo:confirmedAt&&Date.now()-confirmedAt<30000?(selected===LAN?'local':'internet'):'desconectado',errorLocal:lastLocalError,reintentoEn:Math.max(0,retryAfter-Date.now()),estado:healthState,http:healthStatus,ultimaConsulta:lastCheck?new Date(lastCheck).toISOString():null,servicios:Object.fromEntries(Object.entries(routes).map(([k,v])=>[k,{...v}]))})});
})();