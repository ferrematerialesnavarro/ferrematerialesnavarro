/* NAVARRO V3104: prueba temporal de Cloudflare. Conserva identidades, tokens, folios y colas originales. */
(function(){'use strict';
const OLD='https://attentive-mystified-trustee.ngrok-free.dev', DEST='https://factors-routers-kelkoo-stephanie.trycloudflare.com';
// Un Quick Tunnel no es un dominio permanente. Caducidad explícita: 24 horas desde su creación.
const UNTIL=Date.parse('2026-12-09T20:00:29Z');
const nativeFetch=window.fetch.bind(window);
let confirmedAt=0,checking=null,lastError='';
function resolve(value){
 if(typeof value!=='string')return value;
 let u;try{u=new URL(value)}catch{return value}
 if(u.origin!==OLD||u.username||u.password)return value;
 if(Date.now()>=UNTIL)throw Error('Terminó la prueba temporal de Cloudflare. Solicita la conexión permanente de NAVARRO. No repitas una operación pendiente.');
 return DEST+u.pathname+u.search+u.hash;
}
async function verify(){
 if(Date.now()>=UNTIL)throw Error('Terminó la prueba temporal de Cloudflare.');
 if(confirmedAt&&Date.now()-confirmedAt<60000)return;
 if(checking)return checking;
 checking=(async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7000);
  try{
   const response=await nativeFetch(DEST+'/health',{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
   if(!response.ok)throw Error('HTTP '+response.status);
   const data=await response.json();
   if(data?.ok!==true||data.ready!==true||data.service!=='NAVARRO360'||data.version!==7||String(data.url).replace(/\/$/,'')!==OLD)throw Error('La identidad del servidor no coincide');
   confirmedAt=Date.now();lastError='';
  }catch(e){confirmedAt=0;lastError='Cloudflare: no se pudo confirmar el puente NAVARRO 360. Comprueba que la ventana del túnel siga abierta y que /health responda desde el navegador.';throw Error(lastError)}
  finally{clearTimeout(timer)}
 })();
 try{return await checking}finally{checking=null}
}
async function validatedUrl(value){const target=resolve(value);if(target!==value)await verify();return target;}
async function bridgeFetch(input,init){
 const value=typeof input==='string'?input:input instanceof URL?input.href:null;
 const mapped=value===null?null:await validatedUrl(value);
 if(mapped===null||mapped===value)return nativeFetch(input,init);
 if(init?.signal?.aborted)throw new DOMException('Solicitud cancelada','AbortError');
 // No seguir redirecciones con tokens privados; tampoco reintentar escrituras automáticamente.
 return nativeFetch(mapped,{...init,credentials:'omit',redirect:'error'});
}
window.NAVARRO_PUENTE_TRANSPORTE_V3104=Object.freeze({version:3104,resolve:validatedUrl,fetch:bridgeFetch,activo:true,estado:()=>({confirmado:!!confirmedAt&&Date.now()-confirmedAt<60000,vence:new Date(UNTIL).toISOString(),error:lastError})});
})();