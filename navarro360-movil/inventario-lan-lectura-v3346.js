/* V3346: consulta separada de inventario de Windows vía HTTPS LAN.
   Nunca habilita venta, folio, impresión, ajuste o recepción comercial. */
(()=>{'use strict';
const LAN='https://local.ferrematerialesnavarro.bid:8767';
const PAIR='navarro360_print_bridge_pair_v1',DEVICE='navarro-inventario-device-v22',SALES='navarro-ventas-equipo';
const BOXES=new Set(['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS']);
const HEX=/^[a-f0-9]{64}$/i,UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,CODE=/^\d{5,30}$/;
const ALLOWED=new Set(['https://attentive-mystified-trustee.ngrok-free.dev','https://api.ferrematerialesnavarro.bid']);
const nativeFetch=window.fetch.bind(window),read=k=>JSON.parse(localStorage.getItem(k)||'null');
let snapshot=null,query=null,nextAt=0,delay=30000,lastError='',generation=0;
function identity(){
 try{
  if(window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()!==true)return null;
  const p=read(PAIR),d=read(DEVICE),sales=read(SALES);
  const box=sales?.caja||String(window.NAVARRO_CAJA_IDENTIDAD?.codigo?.()||'').trim().toUpperCase();
  if(!ALLOWED.has(String(p?.url||'').replace(/\/$/,''))||!HEX.test(p?.token||'')||!UUID.test(d?.deviceId||'')||!HEX.test(d?.deviceToken||'')||!BOXES.has(box))return null;
  return {box,pair:p.token,deviceId:d.deviceId,deviceToken:d.deviceToken};
 }catch{return null;}
}
const same=(a,b)=>!!a&&!!b&&a.box===b.box&&a.pair===b.pair&&a.deviceId===b.deviceId&&a.deviceToken===b.deviceToken;
function needed(){
 const t=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();
 if(t?.confirmado===true)return false;
 return navigator.onLine===false||t?.estado==='sin-respuesta'||(!!snapshot&&t?.estado==='consultando');
}
function tell(){window.dispatchEvent(new Event('navarro:lan-stock-lectura'))}
function clear(){if(snapshot){snapshot=null;tell()}}
function requireCurrent(c,epoch,diagnostic=false){if(!same(c,identity())||(!diagnostic&&(epoch!==generation||!needed()))||(diagnostic&&document.hidden))throw Error('Cambió la caja o regresó Internet.')}
async function json(path,init={}){
 // Fixed HTTPS hostname and path; no redirects, query overrides, credentials cookie or write action.
 const res=await nativeFetch(LAN+path,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(7000),...init});
 if(!res.ok){const e=Error('Consulta local no confirmada ('+res.status+').');e.status=res.status;throw e}
 return res.json();
}
async function inventory(c,epoch,action,cursor=null,diagnostic=false){
 requireCurrent(c,epoch,diagnostic);
 if(action!=='check'&&action!=='list')throw Error('Solo lectura.');
 const result=await json('/inventario',{method:'POST',headers:{Authorization:'Bearer '+c.pair,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({deviceId:c.deviceId,deviceToken:c.deviceToken,action,...(action==='list'?{cursor}:{})})});
 requireCurrent(c,epoch,diagnostic);
 if(result?.ok!==true)throw Error('Windows no confirmó la consulta.');
 return result;
}
async function fetchRows(c,epoch,diagnostic=false){
   const h=await json('/health');
   if(h?.ok!==true||h.ready!==true||h.service!=='NAVARRO360-LAN-PRUEBA'||h.version!==1||h.mode!=='solo-lectura')throw Error('No se comprobó el servicio de lectura local.');
   requireCurrent(c,epoch,diagnostic);
   if((await inventory(c,epoch,'check',null,diagnostic)).box!==c.box)throw Error('Windows no reconoce esta caja.');
   const rows=new Map();let cursor=null,previous=0,pages=0;
   do{
    if(++pages>200)throw Error('Consulta local incompleta.');
    const page=await inventory(c,epoch,'list',cursor,diagnostic);
    if(!Array.isArray(page.rows)||page.rows.length>500||!Object.hasOwn(page,'cursor'))throw Error('Página de inventario inválida.');
    for(const row of page.rows){
     if(!Array.isArray(row)||row.length!==4||typeof row[0]!=='string'||!CODE.test(row[0])||rows.has(row[0])||typeof row[1]!=='number'||!Number.isFinite(row[1])||!UUID.test(row[2]||'')||!Number.isFinite(Date.parse(row[3]))||Date.parse(row[3])>Date.now()+300000)throw Error('Registro local duplicado o inválido.');
     rows.set(row[0],{stock:Math.max(0,row[1]),negative:row[1]<0,at:row[3]});
    }
    cursor=page.cursor;
    if(cursor!==null){if(typeof cursor!=='string'||!/^\d+$/.test(cursor)||!Number.isSafeInteger(Number(cursor))||Number(cursor)!==previous+500)throw Error('Paginación local incompleta.');previous=Number(cursor)}
   }while(cursor!==null);
   if((await inventory(c,epoch,'check',null,diagnostic)).box!==c.box)throw Error('Windows dejó de reconocer esta caja.');
   requireCurrent(c,epoch,diagnostic);
 return rows;
}
let diagnosticTask=null,diagnosticAt=0;
async function diagnosticar(){
 // Only called by the visible button. Verify reads even with Internet available.
 // No stock/card/state override, no automatic call, no private values returned.
 if(document.hidden)return {ok:false};
 const c=identity();if(!c)return {ok:false};
 if(diagnosticTask)return diagnosticTask;
 if(query||Date.now()-diagnosticAt<8000)return {ok:false,ocupado:true};
 diagnosticAt=Date.now();
 diagnosticTask=(async()=>{try{const rows=await fetchRows(c,generation,true);return {ok:true,filas:rows.size,at:new Date().toISOString()}}catch{return {ok:false}}finally{diagnosticTask=null}})();
 return diagnosticTask;
}
async function refresh(){
 if(document.hidden||!needed()){if(!needed())clear();return false}
 const c=identity();if(!c){clear();return false}
 if(query)return query;if(diagnosticTask||Date.now()<nextAt)return false;
 const epoch=++generation;
 query=(async()=>{
  try{
   const rows=await fetchRows(c,epoch);
   // Publish only a full validated set; never save credentials or stocks in new localStorage.
   snapshot={who:c,at:Date.now(),rows};lastError='';delay=30000;nextAt=Date.now()+delay;return true;
  }catch(e){
   // Never show a stale private snapshot after rejection or identity change.
   snapshot=null;lastError=e?.status===403?'Caja no reconocida para lectura local.':'No se confirmó el inventario por red local.';
   delay=Math.min(delay*2,120000);nextAt=Date.now()+delay;return false;
  }finally{query=null;tell()}
 })();return query;
}
function current(){return snapshot&&needed()&&same(snapshot.who,identity())&&Date.now()-snapshot.at<=75000?snapshot:null}
function leer(code){const s=current(),r=s?.rows.get(String(code));return r?{...r,consultedAt:new Date(s.at).toISOString()}:null}
function estado(){const s=current();return {activo:!!s,filas:s?s.rows.size:0,actualizado:s?new Date(s.at).toISOString():null,consultando:!!query,error:needed()?lastError:''}}
function onNetwork(){if(!needed()){generation++;nextAt=0;lastError='';clear();return}if(snapshot&&!same(snapshot.who,identity())){generation++;nextAt=0;clear()}void refresh()}
window.NAVARRO_INVENTARIO_LAN_V3346=Object.freeze({leer,estado,consultar:refresh,diagnosticar});
window.addEventListener('navarro:puente-estado',onNetwork);
window.addEventListener('offline',()=>{nextAt=0;onNetwork()});
window.addEventListener('online',onNetwork);
window.addEventListener('pageshow',onNetwork);
window.addEventListener('storage',e=>{if(!e.key||[PAIR,DEVICE,SALES].includes(e.key)){generation++;nextAt=0;clear();onNetwork()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)onNetwork()});
setInterval(()=>{if(snapshot&&!current())clear();if(!document.hidden)onNetwork()},15000);
setTimeout(onNetwork,800);
})();
