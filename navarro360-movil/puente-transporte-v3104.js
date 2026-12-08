/* NAVARRO V3104. Transporte preparado, no activo sin destino confirmado. La URL original conserva la identidad de caja y las claves pendientes. */
(function(){'use strict';
const OLD='https://attentive-mystified-trustee.ngrok-free.dev';
const APPROVED_DESTINATION=''; // Configurar solamente después de comprobar el túnel del propietario.
function makeResolver(destination,URLClass){
 if(!destination)return value=>value;
 const dst=new URLClass(destination);
 if(dst.protocol!=='https:'||dst.username||dst.password||dst.port||dst.pathname!=='/'||dst.search||dst.hash)throw Error('Destino de puente inválido');
 return value=>{
  if(typeof value!=='string')return value;
  let u;try{u=new URLClass(value)}catch{return value}
  if(u.origin!==OLD||u.username||u.password)return value;
  return dst.origin+u.pathname+u.search+u.hash;
 };
}
const resolve=makeResolver(APPROVED_DESTINATION,URL);
const nativeFetch=window.fetch.bind(window);
function bridgeFetch(input,init){
 const value=typeof input==='string'?input:input instanceof URL?input.href:null;
 const mapped=value===null?null:resolve(value);
 return mapped!==null&&mapped!==value?nativeFetch(mapped,{...init,credentials:'omit',redirect:'error'}):nativeFetch(input,init);
}
window.NAVARRO_PUENTE_TRANSPORTE_V3104=Object.freeze({version:3104,resolve,fetch:bridgeFetch,activo:!!APPROVED_DESTINATION});
})();