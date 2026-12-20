/* NAVARRO V3202 · Pedidos de invitados. Misma referencia en el panel y en WhatsApp. */
(function(scope){
'use strict';
const DB='navarro-pedidos-invitados-v1',STORE='outbox',SYNC='navarro-registrar-pedidos-v3202';
const URL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/pedidos';
const EXPIRE=48*60*60*1000, FINISHED=7*24*60*60*1000;
let dbPromise,flushing=null;
const running=new Map();
const isId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
function db(){
 dbPromise??=new Promise((resolve,reject)=>{
  const r=scope.indexedDB.open(DB,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});
  r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbPromise=null};resolve(r.result);};
  r.onerror=r.onblocked=()=>reject(Error('No se pudo abrir la cola local de pedidos.'));
 }).catch(e=>{dbPromise=null;throw e});
 return dbPromise;
}
async function tx(mode,work){
 const conn=await db();
 return new Promise((resolve,reject)=>{
  const t=conn.transaction(STORE,mode),s=t.objectStore(STORE);let result;
  t.oncomplete=()=>resolve(result);
  t.onerror=t.onabort=()=>reject(Error('No se pudo guardar el pedido local.'));
  work(s,value=>{result=value});
 });
}
const read=id=>tx('readonly',(s,set)=>{s.get(id).onsuccess=e=>set(e.target.result??null)});
const all=()=>tx('readonly',(s,set)=>{s.getAll().onsuccess=e=>set(e.target.result)});
function edit(id,modify){
 return tx('readwrite',(s,set)=>{s.get(id).onsuccess=e=>{
  const prior=e.target.result??null,next=modify(prior);
  if(next===null&&prior)s.delete(id);else if(next&&next!==prior)s.put(next);
  set(next);
 };});
}
async function notice(entry){
 try{
  const detail={id:entry.id,state:entry.state,reason:entry.reason,inactiveCodes:entry.inactiveCodes,catalogRevision:entry.catalogRevision};
  if(scope.clients){
   const clients=await scope.clients.matchAll({type:'window',includeUncontrolled:true});
   clients.forEach(c=>c.postMessage({type:'NAVARRO_PEDIDO_ESTADO',...detail}));
  }else scope.dispatchEvent(new CustomEvent('navarro:pedido-estado-local',{detail}));
 }catch{}
}
function enqueue(record){
 if(!isId(record?.id)||record.caja!=='SIN_ASIGNAR'||record.estado!=='cobrar'||!Array.isArray(record.rows)||Number.isNaN(Date.parse(record.at)))throw Error('No se pudo preparar el pedido de invitado.');
 const raw=JSON.stringify(record);if(raw.length>100000)throw Error('Pedido demasiado grande.');
 return edit(record.id,row=>row??{id:record.id,raw,state:'pending',created:Date.now(),attempts:0,next:0}).then(row=>{
  if(row.raw&&row.raw!==raw)throw Error('La referencia local no coincide con el pedido.');
  return row;
 });
}
async function post(raw,id){
 if(scope.navigator?.onLine===false)return {state:'pending',reason:'offline'};
 try{
  const res=await scope.fetch(URL,{method:'POST',headers:{'Content-Type':'application/json'},body:raw,credentials:'omit',redirect:'error',signal:AbortSignal.timeout(6500)});
  if(res.ok){
   const ack=await res.json();
   if(ack?.ok===true&&ack.id===id)return {state:'received'};
  }
  if(res.status===422){
   let inactiveCodes=[],catalogRevision;try{
    const body=await res.json(),ordered=new Set(JSON.parse(raw).rows?.map(row=>row.id)||[]);
    if(Number.isSafeInteger(body?.catalogRevision)&&body.catalogRevision>=0)catalogRevision=body.catalogRevision;
    if(Array.isArray(body?.inactiveCodes))inactiveCodes=[...new Set(body.inactiveCodes.filter(id=>typeof id==='string'&&ordered.has(id)&&/^\d{5,30}$/.test(id)&&!['00000','7777000010'].includes(id)))].slice(0,100);
   }catch{}
   return {state:'rejected',reason:422,inactiveCodes,catalogRevision};
  }
  if(res.status>=400&&res.status<500&&![408,425,429].includes(res.status))return {state:'rejected',reason:res.status};
 }catch{}
 return {state:'pending',reason:'no-confirmado'};
}
async function attempt(entry){
 if(entry.state!=='pending')return {state:entry.state,reason:entry.reason,inactiveCodes:entry.inactiveCodes,catalogRevision:entry.catalogRevision};
 if(running.has(entry.id))return running.get(entry.id);
 const action=(async()=>{
  const outcome=Date.now()-entry.created>=EXPIRE?{state:'expired'}:await post(entry.raw,entry.id);
  if(outcome.reason==='offline')return outcome;
  const stored=await edit(entry.id,current=>{
   if(!current||current.state!=='pending')return current;
   if(outcome.state!=='pending')return {id:entry.id,state:outcome.state,reason:outcome.reason,inactiveCodes:outcome.inactiveCodes,catalogRevision:outcome.catalogRevision,ended:Date.now()};
   const attempts=current.attempts+1;
   return {...current,attempts,next:Date.now()+Math.min(60000,3000*2**Math.min(attempts,5))};
  });
  if(stored?.state&&stored.state!=='pending'){await notice(stored);return {state:stored.state,reason:stored.reason,inactiveCodes:stored.inactiveCodes,catalogRevision:stored.catalogRevision};}
  return outcome;
 })().finally(()=>running.delete(entry.id));
 running.set(entry.id,action);return action;
}
async function syncLater(){
 try{
  if(scope.registration?.sync){await scope.registration.sync.register(SYNC);return;}
  if(scope.navigator?.serviceWorker){
   const reg=await scope.navigator.serviceWorker.getRegistration();
   if(reg?.sync)await reg.sync.register(SYNC);
  }
 }catch{}
}
async function submit(record){
 let entry;
 try{entry=await enqueue(record)}catch(e){
  if(e?.message==='La referencia local no coincide con el pedido.')throw e;
  return {...await post(JSON.stringify(record),record.id),persistent:false};
 }
 const outcome=await attempt(entry);
 if(outcome.state==='pending')void syncLater();
 return {...outcome,persistent:true};
}
function flush(force=false){
 if(flushing)return flushing;
 if(scope.navigator?.onLine===false)return Promise.resolve({pending:true});
 flushing=(async()=>{
  const entries=await all(),now=Date.now();
  const due=entries.filter(e=>e.state==='pending'&&(force||e.next<=now)).sort((a,b)=>a.created-b.created).slice(0,5);
  for(const e of due)await attempt(e);
  for(const e of entries.filter(e=>e.ended&&now-e.ended>FINISHED).slice(0,10))await edit(e.id,current=>current?.ended===e.ended?null:current);
  return {pending:(await all()).some(e=>e.state==='pending')};
 })().finally(()=>{flushing=null});
 return flushing;
}
scope.NAVARRO_PEDIDOS_COLA=Object.freeze({syncTag:SYNC,submit,flush,read,post});
})(globalThis);
