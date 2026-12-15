/* NAVARRO V3105: Cloudflare permanente. Conserva identidades, tokens, folios y colas originales. */
(function(){'use strict';
const OLD='https://attentive-mystified-trustee.ngrok-free.dev', DEST='https://api.ferrematerialesnavarro.bid';
// Dominio propio, confirmado por el administrador. No depende de Quick Tunnel ni caduca por la prueba.
const nativeFetch=window.fetch.bind(window),LAN='https://local.ferrematerialesnavarro.bid:8767';
let lanAt=0,retryAfter=0,failures=0;
function delayFor(failures){return Math.min(30000,4000*2**(Math.min(5,Math.max(1,failures))-1))}
const localReady=()=>!!lanAt&&Date.now()-lanAt<30000;
function lanEligible(value,init,paired){
 if(!paired)return false;
 const match=/^https:\/\/(?:api\.ferrematerialesnavarro\.bid|attentive-mystified-trustee\.ngrok-free\.dev)(\/[a-z0-9-]+)$/.exec(value);
 if(!match)return false;
 const route=match[1],method=String(init?.method||'GET').toUpperCase();
 if(method==='GET')return route==='/precios-v3039'&&init?.body==null;
 if(method!=='POST'||typeof init?.body!=='string')return false;
 let p;try{p=JSON.parse(init.body)}catch{return false}
 if(!p||typeof p!=='object'||Array.isArray(p)||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.deviceId||'')||!/^[0-9a-f]{64}$/i.test(p.deviceToken||''))return false;
 const entries=Object.entries(init.headers||{}).filter(([k])=>k.toLowerCase()==='authorization');
 if(entries.length!==1||!/^Bearer [0-9a-f]{64}$/i.test(entries[0][1]))return false;
 if(route==='/inventario')return ['check','list'].includes(p.action);
 if(route==='/precios-v3039')return ['check','set'].includes(p.action);
 if(route==='/folios-v303')return p.action==='check';
 return false;
}
async function chooseRoute({value,init,verify,paired,localReady}){
 if(init?.signal?.aborted)throw Error('Solicitud cancelada');
 try{return await verify()}catch(error){
  if(init?.signal?.aborted||!lanEligible(value,init,paired())||!localReady())throw error;
  return 'https://local.ferrematerialesnavarro.bid:8767';
 }
}
let selected='',lastLocalError='';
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
  if(data?.ok!==true||data.ready!==true||(base===LAN?(data.service!=='NAVARRO360-LAN-PRUEBA'||data.version!==1):(data.service!=='NAVARRO360'||data.version!==7||![OLD,DEST].includes(String(data.url).replace(/\/$/,'')))))throw Error('Identidad incorrecta');
  return response.status;
 }finally{clearTimeout(timer)}
}
async function verify(force=false){
 if(!force&&selected&&confirmedAt&&Date.now()-confirmedAt<30000)return selected;
 if(checking)return checking;
 if(!force&&Date.now()<retryAfter)throw Error(lastError||'Internet no confirmado');
 checking=Promise.resolve().then(async()=>{
  healthState='consultando';healthStatus=0;notify();
  try{
   if(navigator.onLine!==false){
    try{healthStatus=await probe(DEST,4000);selected=DEST;lanAt=0;retryAfter=0;failures=0;lastLocalError='';confirmedAt=Date.now();lastError='';healthState='conectado';return selected}catch(e){lastError=e.message}
   }
   if(paired()){
    try{await probe(LAN,2000);lanAt=Date.now();lastLocalError=''}catch(e){lanAt=0;lastLocalError=e.message||'No se confirmó HTTPS local'}
   }
   selected='';confirmedAt=0;failures=Math.min(5,failures+1);retryAfter=Date.now()+delayFor(failures);healthState='sin-respuesta';lastError=localReady()?'Red local parcial: precios y consulta de existencias. Cobranza LAN no habilitada.':'No se confirmó el puente. Comprueba Wi-Fi y permiso de red local.';throw Error(lastError);
  }finally{lastCheck=Date.now();notify()}
 });
 try{return await checking}finally{checking=null}
}
function isBridge(value){try{const u=new URL(value);return [OLD,DEST].includes(u.origin)&&!u.username&&!u.password}catch{return false}}
async function validatedUrl(value){const target=resolve(value);if(!isBridge(value))return target;const base=await verify();const u=new URL(target);return base+u.pathname+u.search+u.hash;}
async function bridgeFetch(input,init){
 const value=typeof input==='string'?input:input instanceof URL?input.href:null;
 if(value===null||!isBridge(value))return nativeFetch(input,init);
 const base=await chooseRoute({value,init,verify,paired,localReady});
 const u=new URL(value),mapped=base+u.pathname+u.search+u.hash;
 if(init?.signal?.aborted)throw new DOMException('Solicitud cancelada','AbortError');
 // No seguir redirecciones con tokens privados; tampoco reintentar escrituras automáticamente.
 const path=new URL(mapped).pathname;
 try{const response=await nativeFetch(mapped,{...init,credentials:'omit',redirect:'error'});routeState(path,response.ok?'respuesta-http-ok':'respuesta-http-error',response.status);if(response.status>=500){confirmedAt=0;retryAfter=0;if(base===LAN)lanAt=0;}notify();return response;}
 catch(e){if(!init?.signal?.aborted||init.signal.reason?.name==='TimeoutError'){confirmedAt=0;retryAfter=0;if(base===LAN)lanAt=0;routeState(path,'sin-respuesta',0);notify();}throw e;}
}
// Revalidar al cambiar de red o volver a la app. Sin reenviar operaciones de escritura.
let networkTimer=0;
function reconnect(){confirmedAt=0;lanAt=0;retryAfter=0;failures=0;clearTimeout(networkTimer);if(document.hidden)return;networkTimer=setTimeout(()=>{verify(true).catch(()=>{})},350)}
window.addEventListener('online',reconnect);window.addEventListener('offline',reconnect);
window.addEventListener('pageshow',e=>{if(e.persisted)reconnect()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconnect()});
navigator.connection?.addEventListener?.('change',reconnect);
setInterval(()=>{if(!document.hidden&&paired())verify(true).catch(()=>{})},20000);
window.NAVARRO_PUENTE_TRANSPORTE_V3104=Object.freeze({version:3171,resolve:validatedUrl,fetch:bridgeFetch,activo:true,comprobar:()=>verify(true),estado:()=>({confirmado:!!confirmedAt&&Date.now()-confirmedAt<30000,permanente:true,vence:null,error:lastError,modo:confirmedAt&&Date.now()-confirmedAt<30000?(selected===LAN?'local':'internet'):'desconectado',errorLocal:lastLocalError,lecturaLAN:paired()&&localReady(),estado:healthState,http:healthStatus,ultimaConsulta:lastCheck?new Date(lastCheck).toISOString():null,servicios:Object.fromEntries(Object.entries(routes).map(([k,v])=>[k,{...v}]))})});
})();