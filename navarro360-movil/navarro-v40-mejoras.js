/* NAVARRO V3141: fotos compartidas de productos originales, sin modificar precios ni inventario. */
(function(){
'use strict';
if(window.NAVARRO_V40_MEJORAS)return;window.NAVARRO_V40_MEJORAS=true;
const photos=new Map();
const shared=new Map(),SHARED_URL='https://api.ferrematerialesnavarro.bid/fotos-v3141',CACHE='navarro-fotos-compartidas-indice-v3141';
const validCode=id=>/^\d{5,30}$/.test(id)&&!['00000','7777000010'].includes(id);
const validRev=r=>typeof r==='string'&&/^[a-f0-9]{64}$/.test(r);
let loadingShared=null,sharedReady=false,writing=false,lastError='',lastSuccess='',syncing=false,localReady=false;
let syncButton=null,syncStatus=null;
function updateStatus(){if(!syncButton)return;const ctx=credentials(),auth=!!ctx,owned=ownPhotoRows(ctx),queued=owned.filter(p=>!p.confirmed),pending=[...photos.keys()].filter(id=>validCode(id)&&!shared.has(id)&&!window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.uid);syncButton.hidden=!auth;syncStatus.hidden=!auth&&!window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.();syncButton.disabled=syncing||writing||photoQueueRunning||!localReady||!pendingReady;const total=new Set([...pending,...queued.map(p=>p.id)]).size;syncButton.textContent=photoQueueRunning?'Sincronizando fotografías…':'Sincronizar fotos guardadas'+(total?' ('+total+')':'');syncStatus.textContent=queued.length?(queued.length+' foto(s) guardadas en este dispositivo · '+(photoQueueNotice||(queued.some(x=>x.conflict||x.reviewRequired)?'Revisa las fichas con incidencias; las demás se siguen compartiendo.':'Pendientes de compartir automáticamente.'))):!auth?'Fotos: caja pendiente de reconocimiento. Comprueba el estado de conexión.':syncing?'Compartiendo fotografías…':lastError?'Fotos: '+lastError:!localReady?'Consultando fotos de este equipo…':sharedReady?'Fotos compartidas: '+shared.size+' · '+pending.length+' locales pendientes':'Fotos compartidas: pendiente de comprobar';}
const CAM_BOXES=new Set(['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS']);
function credentials(){
 try{
  const read=k=>JSON.parse(localStorage.getItem(k)||'null');
  const p=read('navarro360_print_bridge_pair_v1'),d=read('navarro-inventario-device-v22'),i=window.NAVARRO_INVENTARIO_V22?.estado?.();
  if(!p||!d||!/^[a-f0-9]{64}$/.test(p.token)||!/^[a-f0-9-]{36}$/i.test(d.deviceId)||!/^[a-f0-9]{64}$/.test(d.deviceToken)||localStorage.getItem('navarro-v3070-vinculo-pendiente')!==null)return null;
  if(i?.reconocido===true&&CAM_BOXES.has(String(i.caja).toUpperCase()))return {p,d,box:String(i.caja).toUpperCase()};
  // Same existing private identity check as purchase costs. This does not enable sales, stock or new box registration.
  const box=window.NAVARRO_COMPRAS_V3042?.cajaCosto?.();
  const host=String(p.url||'').replace(/\/$/,'');
  if(!CAM_BOXES.has(box)||!['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(host))return null;
  return {p,d,box};
 }catch{return null;}
}
function sharedPhoto(id){const rev=shared.get(String(id));return rev?SHARED_URL+'?code='+encodeURIComponent(id)+'&v='+rev:''}
function acceptShared(rows){if(!Array.isArray(rows)||rows.length>30000||rows.some(r=>!Array.isArray(r)||r.length!==2||!validCode(r[0])||!validRev(r[1]))||new Set(rows.map(r=>r[0])).size!==rows.length)throw Error('Índice de fotos inválido');const changed=JSON.stringify([...shared])!==JSON.stringify(rows);if(changed){shared.clear();for(const [id,rev] of rows)shared.set(id,rev);try{localStorage.setItem(CACHE,JSON.stringify(rows))}catch{}}return changed}
async function refreshShared(){if(loadingShared)return loadingShared;loadingShared=(async()=>{try{const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(SHARED_URL,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(18000)});if(!res.ok)throw Error(res.status===404?'Ruta de fotos no encontrada (HTTP 404). Comprueba el reinicio del puente.':'Servidor de fotos: HTTP '+res.status);const x=await res.json();if(x?.ok!==true||x.version!==3141)throw Error('El puente de fotos no está actualizado.');const changed=acceptShared(x.rows);sharedReady=true;lastError='';lastSuccess=new Date().toISOString();if(changed){syncCards();window.dispatchEvent(new Event('navarro:fotos-compartidas-v3141'))}return true}catch(e){sharedReady=false;lastError=e?.message||'No responde el servidor';return false}})().finally(()=>{loadingShared=null;updateStatus()});return loadingShared}
async function readLocal(id){const d=await db();try{return await new Promise((ok,no)=>{const r=d.transaction('photos').objectStore('photos').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}finally{d.close()}}
function asData(blob){return new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result));reader.onerror=()=>no(Error('No se pudo leer la fotografía'));reader.readAsDataURL(blob)})}
async function sendPhoto(id,blob,onlyMissing=false,pending=null){if(writing)throw Error('Ya se está compartiendo una fotografía.');writing=true;try{const c=credentials();if(!c||!validCode(id))throw Error('La caja todavía no está reconocida.');if(!await refreshShared())throw Error(lastError||'No se pudo consultar el servidor de fotos.');const expected=shared.get(id)||null;if(pending){if(!pending.active())throw Error('La foto pendiente cambió.');if(expected!==pending.base){
 if(expected){const current=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(sharedPhoto(id),{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});if(!current.ok)throw Error('La foto publicada no pudo comprobarse.');if(sameBytes(await current.arrayBuffer(),await blob.arrayBuffer()))return true;}
 throw photoConflict('Otra caja ya cambió esta foto.');
 }}if(onlyMissing&&expected)throw Error('Ya existe una fotografía compartida. No se sustituyó.');let photo=await asData(blob);if(photo.length>350000||!photo.startsWith('data:image/jpeg;base64,'))photo=await asData(await compress(blob));if(photo.length>350000)throw Error('Fotografía demasiado grande. Elige otra imagen.');const now=credentials();if(!now||now.d.deviceId!==c.d.deviceId||now.p.token!==c.p.token||(pending&&!pending.active()))throw Error('Cambió la caja o la foto pendiente.');const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(SHARED_URL,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+c.p.token,'Content-Type':'application/json'},body:JSON.stringify({...c.d,action:'set',code:id,expected,photo}),signal:AbortSignal.timeout(30000)});let x;try{x=await res.json()}catch{}if(res.status===409)throw photoConflict('Otra caja cambió la fotografía. No se sustituyó.');if(!res.ok||x?.ok!==true||x.code!==id||!validRev(x.rev))throw photoFailure((x?.error||'No se confirmó la fotografía')+' (HTTP '+res.status+')',res.status);shared.set(id,x.rev);try{localStorage.setItem(CACHE,JSON.stringify([...shared]))}catch{}syncCards();window.dispatchEvent(new Event('navarro:fotos-compartidas-v3141'));if(!await refreshShared()||shared.get(id)!==x.rev)throw Error('Windows aceptó la foto, pero la lectura posterior no está confirmada. No vuelvas a tomarla; comprueba la conexión.');const image=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(sharedPhoto(id),{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(18000)});if(!image.ok||!/^image\/jpeg\b/i.test(image.headers.get('content-type')||''))throw Error('La foto está registrada, pero su descarga no se confirmó (HTTP '+image.status+'). Comprueba la conexión.');return true}finally{writing=false;updateStatus()}}
try{acceptShared(JSON.parse(localStorage.getItem(CACHE)||'[]'))}catch{}
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('navarro360-fotos-personales-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function toast(s){const node=document.getElementById('toast');if(node){node.textContent=s;node.classList.add('show');setTimeout(()=>node.classList.remove('show'),3200)}else console.info(s)}
async function bootPhotos(){try{const d=await db();await new Promise((done,fail)=>{const tx=d.transaction('photos');const r=tx.objectStore('photos').openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(c.value instanceof Blob&&!photos.has(String(c.key)))photos.set(String(c.key),URL.createObjectURL(c.value));c.continue()}};tx.oncomplete=done;tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error||Error('Lectura cancelada'))});d.close();localReady=true;syncCards()}catch(e){console.warn('NAVARRO 360: fotos locales no disponibles',e);lastError='No se pudieron leer las fotos locales.'}finally{updateStatus();refreshPhotoMissing(true)}}

const pendingPhotos=new Map(),confirmedPhotos=new Map(),pendingPreview=new Map();
let photoQueueRunning=false,photoQueueTimer=0,photoQueueAgain=false,photoQueueNotice='',photoQueueCursor='';
let pendingReady=false,pendingReadError=false,pendingLoad=null,queueRevision=0;
const qKey=(c,id)=>JSON.stringify([c.box,c.d.deviceId,id]);
const typed=blob=>blob instanceof Blob&&blob.type==='image/jpeg'&&blob.size>0&&blob.size<=360000;
function sameBytes(a,b){if(a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);return x.every((v,i)=>v===y[i]);}
function photoConflict(message){return Object.assign(Error(message),{photoConflict:true});}
function photoFailure(message,status){return Object.assign(Error(message),{photoHttp:Number(status)||0});}
function photoIssue(err){return String(err?.message||'No se confirmó el envío').replace(/[\r\n]+/g,' ').slice(0,180);}
function photoSpecific(err){return [400,404,413,415,422].includes(err?.photoHttp);}
function photoAuthFailure(err){return [401,403].includes(err?.photoHttp);}

function queueDb(){return new Promise((resolve,reject)=>{
 const req=indexedDB.open('navarro360-fotos-pendientes-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'key'});
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('No se pudo abrir el respaldo de fotos.'));
});}
async function archiveDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open('navarro360-fotos-confirmadas-v3314',1);req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'key'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('No se pudo abrir el respaldo confirmado.'))})}
async function readArchive(){const d=await archiveDb();try{return await new Promise((ok,no)=>{const r=d.transaction('photos').objectStore('photos').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}finally{d.close()}}
async function saveArchive(entry){const d=await archiveDb();try{await new Promise((ok,no)=>{const tx=d.transaction('photos','readwrite');tx.objectStore('photos').put(entry);tx.oncomplete=ok;tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error||Error('Respaldo cancelado'))});queueRevision++;confirmedPhotos.set(entry.key,entry)}finally{d.close()}}
function storedPhoto(c,id){const key=qKey(c,id);return pendingPhotos.get(key)||confirmedPhotos.get(key)}
async function readQueue(){
 const d=await queueDb();
 try{return await new Promise((ok,no)=>{const rq=d.transaction('photos').objectStore('photos').getAll();rq.onsuccess=()=>ok(rq.result);rq.onerror=()=>no(rq.error);});}
 finally{d.close();}
}
async function writeQueue(entry,prior=null,onlyEmpty=false){
 const d=await queueDb();
 try{return await new Promise((ok,no)=>{
  const tx=d.transaction('photos','readwrite'),table=tx.objectStore('photos');let changed=false;
  tx.oncomplete=()=>{if(changed)queueRevision++;ok(changed)};tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error||Error('Respaldo cancelado.'));
  if(!prior&&!onlyEmpty){table.put(entry);changed=true;return;}
  if(!prior&&onlyEmpty){const rq=table.get(entry.key);rq.onsuccess=()=>{if(!rq.result){table.put(entry);changed=true;}};return;}
  const rq=table.get(prior.key);rq.onsuccess=()=>{if(rq.result?.requestId!==prior.requestId)return;if(entry)table.put(entry);else table.delete(prior.key);changed=true;};
 });}finally{d.close();}
}
function previewPending(c,id){
 if(!c)return '';
 const key=qKey(c,id),entry=storedPhoto(c,id),old=pendingPreview.get(key);
 if(!entry||!typed(entry.blob))return '';
 if(old?.blob===entry.blob||old?.requestId===entry.requestId)return old?.url||'';
 if(old)URL.revokeObjectURL(old.url);
 const url=URL.createObjectURL(entry.blob);pendingPreview.set(key,{requestId:entry.requestId,blob:entry.blob,url});return url;
}
async function loadPending(){
 if(pendingLoad)return pendingLoad;
 pendingLoad=(async()=>{try{
  let rows,archive,revision;do{revision=queueRevision;[rows,archive]=await Promise.all([readQueue(),readArchive()])}while(revision!==queueRevision);
  const next=new Map();for(const row of rows){if(row&&typeof row.key==='string'&&validCode(row.id)&&typed(row.blob))next.set(row.key,row)}
  // Replace only after a complete, consistent read. Never remove a saved photo because a read failed.
  pendingPhotos.clear();for(const [k,v] of next)pendingPhotos.set(k,v);confirmedPhotos.clear();for(const v of archive){if(v&&typeof v.key==='string'&&validCode(v.id)&&typed(v.blob)&&v.confirmed===true)confirmedPhotos.set(v.key,v)}
  for(const [key,preview] of pendingPreview){if((pendingPhotos.get(key)||confirmedPhotos.get(key))?.requestId!==preview.requestId){URL.revokeObjectURL(preview.url);pendingPreview.delete(key)}}
  pendingReady=true;pendingReadError=false;
 }catch(e){pendingReadError=true;throw e}finally{refreshPhotoMissing(true);updateStatus()}})().finally(()=>{pendingLoad=null});
 return pendingLoad;
}
function allPhotoRows(){return [...new Map([...confirmedPhotos,...pendingPhotos]).values()]}
function ownPhotoRows(c){return c?allPhotoRows().filter(p=>p.key===qKey(c,p.id)):[]}
function otherLocalPhotoCount(c){return c?allPhotoRows().filter(p=>p.key!==qKey(c,p.id)).length:0}
async function backUpPending(s,blob,active){
 const c=credentials();if(!c||!active()||!typed(blob))throw Error('No se pudo preparar una foto válida para esta caja.');
 const official=!!s.official;
 if(official&&!s.version)throw Error('No se identificó la versión de esta ficha. Ábrela de nuevo antes de elegir una foto.');
 const key=qKey(c,s.id);
 const entry={key,id:s.id,office:official,version:s.version||null,rev:shared.get(s.id)||null,requestId:crypto.randomUUID(),blob};
 await writeQueue(entry);
 // Keep this backup even if the connection is down or the app closes immediately.
 pendingPhotos.set(key,entry);
 photoQueueNotice='';
 syncCards();
 toast('✓ Foto guardada en este dispositivo. Se compartirá al volver la conexión.');
 schedulePhotoQueue();
}
function schedulePhotoQueue(){
 if(photoQueueRunning){photoQueueAgain=true;return;}
 if(photoQueueTimer||document.hidden||navigator.onLine===false)return;
 photoQueueTimer=setTimeout(()=>{photoQueueTimer=0;void sendPendingPhotos()},300);
}
// Migrate legacy originals only after a fresh shared index. The original blob remains in its old store.
async function recoverLegacyOriginals(c,owner){
 if(!localReady||!pendingReady||pendingReadError)return;
 const candidates=[...photos.keys()].filter(id=>validCode(id)&&!storedPhoto(c,id)&&!window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.uid&&window.NAVARRO_CATALOGO_V3083?.get?.(id));
 if(!candidates.length||!await refreshShared()||!owner())return;
 for(const id of candidates){
  if(!owner()||document.hidden||navigator.onLine===false)break;
  if(shared.has(id)||storedPhoto(c,id))continue;
  try{
   let blob=await readLocal(id);
   if(!(blob instanceof Blob))continue;
   if(!typed(blob)||blob.size>255000)blob=await compress(blob);
   if(!typed(blob)||!owner()||storedPhoto(c,id)||shared.has(id))continue;
   const entry={key:qKey(c,id),id,office:false,version:null,rev:null,requestId:crypto.randomUUID(),blob};
   if(await writeQueue(entry,null,true))pendingPhotos.set(entry.key,entry);
  }catch(err){photoQueueNotice='Foto anterior '+id+': '+photoIssue(err);}
 }
}
async function sendPendingPhotos(force=false){
 if(photoQueueRunning||writing||syncing||document.hidden||navigator.onLine===false)return;
 const c=credentials();if(!c)return;
 const owner=()=>{const n=credentials();return !!n&&n.box===c.box&&n.d.deviceId===c.d.deviceId&&n.d.deviceToken===c.d.deviceToken&&n.p.token===c.p.token&&n.p.url===c.p.url;};
 photoQueueRunning=true;
 let done=0,publishPending=0,consecutive=0,firstIssue='';
 try{
  await loadPending();
  await recoverLegacyOriginals(c,owner);
  let rows=[...pendingPhotos.values()].filter(p=>p.key===qKey(c,p.id));
  // Rotate after a failed attempt so one unavailable photo never starves later ones.
  const after=rows.findIndex(p=>p.key===photoQueueCursor);
  if(after>=0)rows=rows.slice(after+1).concat(rows.slice(0,after+1));
  for(const entry of rows){
   if(entry.key!==qKey(c,entry.id)||entry.conflict||entry.confirmed||(!force&&entry.reviewRequired))continue;
   if(!owner()||document.hidden||navigator.onLine===false)break;
   const active=()=>owner()&&pendingPhotos.get(entry.key)?.requestId===entry.requestId;
   if(!active())continue;
   try{
    const product=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(entry.id);
    const official=!!product?.uid;
    if(!official&&entry.office){firstIssue ||= 'Foto '+entry.id+': esperando que vuelva a cargar la ficha original.';continue;}
    if(official!==entry.office||entry.office&&product.updatedAt!==entry.version)throw photoConflict('La ficha cambió desde que guardaste esta foto.');
    if(entry.office){
     const save=window.NAVARRO_EDITOR_V25?.guardarFotoDirecta;
     if(!save){firstIssue ||= 'Foto '+entry.id+': editor de alta no disponible todavía.';continue;}
     // The editor/Windows validates the exact product version on every replay.
     const result=await save(entry.id,entry.blob,entry.version,active);
     if(!result.published)publishPending++;
    }else await sendPhoto(entry.id,entry.blob,false,{base:entry.rev,active});
    // Keep actual image after acknowledgment, along with its original identity; confirmed backups never replay.
    const confirmed={...entry,confirmed:true,confirmedAt:new Date().toISOString(),confirmedRev:shared.get(entry.id)||null};
    await saveArchive(confirmed);
    if(await writeQueue(null,entry))done++;
    consecutive=0;await loadPending();
   }catch(err){
    if(!active())continue;
    const reason='Foto '+entry.id+': '+photoIssue(err);
    firstIssue ||= reason;photoQueueCursor=entry.key;
    if(err?.photoConflict||photoSpecific(err)){
     await writeQueue({...entry,conflict:!!err?.photoConflict,reviewRequired:!err?.photoConflict,lastIssue:reason},entry);
     await loadPending();consecutive=0;continue;
    }
    await writeQueue({...entry,lastIssue:reason},entry);await loadPending();
    if(photoAuthFailure(err)||++consecutive>=2)break;
    // The next product can still be shared even if this one cannot.

   }
  }
 }catch{photoQueueNotice='No se pudo leer el respaldo de fotos.';}
 finally{
  photoQueueRunning=false;photoQueueNotice=firstIssue||ownPhotoRows(c).find(x=>!x.confirmed&&x.lastIssue)?.lastIssue||photoQueueNotice; if(!ownPhotoRows(c).some(x=>!x.confirmed))photoQueueNotice='';syncCards();
  if(done)toast(publishPending?'✓ Fotos recibidas en Windows. Alguna publicación sigue pendiente.':'✓ Fotos sincronizadas.');
  if(photoQueueAgain){photoQueueAgain=false;schedulePhotoQueue();}
 }
}

function compress(file,edge=640,quality=.8){return new Promise((ok,no)=>{if(!file||!file.type.startsWith('image/'))return no(Error('Selecciona una imagen'));const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(url);const scale=Math.min(1,edge/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));const ctx=c.getContext('2d');if(!ctx)return no(Error('No fue posible procesar la imagen'));ctx.drawImage(im,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(Error('No se pudo comprimir la foto')),'image/jpeg',quality)};im.onerror=()=>{URL.revokeObjectURL(url);no(Error('No se pudo abrir la foto'))};im.src=url})}
// Photo choices belong to the exact card that opened the menu. Browsing never saves.
let photoMenu=null,photoSession=null,lastCameraAccess=null;
function mayEdit(inquiry){
 return inquiry&&validCode(inquiry.id)&&!!credentials()&&
  (!!window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(inquiry.id)?.uid===inquiry.official)&&
  (!inquiry.fromMissing||availableMissingPhoto(inquiry.id,credentials()));
}
function menuHide(restore=true){
 if(!photoMenu||photoMenu.hidden||photoSession?.saving)return;
 const old=photoSession;photoSession=null;
 photoMenu.hidden=true;photoMenu.querySelector('[data-foto-results]').replaceChildren();
 if(restore&&old?.opener?.isConnected)old.opener.focus();
}
function menuInit(){
 if(photoMenu)return;
 const box=document.createElement('div');box.hidden=true;box.id='nav-card-foto-menu';
 box.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="nav-card-foto-title"><h2 id="nav-card-foto-title">Fotografía del producto</h2>'+
  '<p data-foto-product></p><div class="nav-card-foto-choices"><label class="nav-card-photo-input">📷 Tomar foto<input type="file" data-native-photo="camera" accept="image/*" capture="environment" aria-label="Tomar foto"></label>'+
  '<label class="nav-card-photo-input">Seleccionar foto<input type="file" data-native-photo="file" accept="image/*" aria-label="Seleccionar foto"></label><button type="button" data-foto-action="recommend">Recomendar foto</button></div>'+
  '<p data-foto-message role="status"></p><div data-foto-results></div>'+
  '<details class="nav-card-foto-google"><summary>Google Imágenes y pegar foto</summary><a data-foto-google target="_blank" rel="noopener noreferrer" href="https://www.google.com/imghp">Buscar en Google Imágenes</a><a data-foto-google-name target="_blank" rel="noopener noreferrer" hidden>Buscar solo por nombre</a>'+
  '<p>Mantén apretada la imagen en Google o en su página y elige «Copiar imagen», no «Copiar enlace». Vuelve aquí y pégala. Usa solo una foto que tengas permiso de publicar.</p>'+
  '<button type="button" data-foto-action="paste">Pegar foto copiada</button>'+
  '<div data-foto-paste hidden><div data-foto-paste-field role="textbox" aria-label="Pegar la imagen copiada" contenteditable="true" inputmode="none" spellcheck="false">Mantén apretado aquí y toca Pegar</div></div></details>'+
  '<button type="button" data-foto-action="close">Cerrar</button></section>';
 const css=document.createElement('style');
 css.textContent='#nav-card-foto-menu[hidden],#nav-card-foto-menu [hidden]{display:none!important}#nav-card-foto-menu{position:fixed;inset:0;z-index:2147483645;background:#09261acf;display:grid;place-items:center;padding:12px}#nav-card-foto-menu section{width:min(100%,500px);box-sizing:border-box;max-height:92dvh;overflow:auto;background:#fff;border-radius:16px;padding:16px;color:#123d2c;font:15px system-ui}#nav-card-foto-menu h2{font-size:20px;margin:0}#nav-card-foto-menu p{margin:8px 0}#nav-card-foto-menu button{cursor:pointer;border:1px solid #a9cbb9;border-radius:9px;min-height:42px;padding:8px 10px;background:#eaf5ee;color:#16593b;font:750 14px system-ui;margin:3px}#nav-card-foto-menu button[data-foto-action="recommend"]{background:#186641;color:white}#nav-card-foto-menu a{display:block;margin:10px 0;color:#16593b;font-weight:750}#nav-card-foto-menu [data-foto-results]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}#nav-card-foto-menu [data-foto-results] button{margin:0;text-align:left;overflow-wrap:anywhere}#nav-card-foto-menu img{width:100%;height:100px;object-fit:contain;background:#fff}';
 
 css.textContent+='#nav-card-foto-menu [data-foto-google-name]{display:block;margin-top:6px}#nav-card-foto-menu .nav-card-foto-google{border-top:1px solid #bdd4c6;margin-top:12px;padding-top:2px}#nav-card-foto-menu [data-foto-paste-field]{padding:12px;border:1px dashed #578b72;border-radius:9px;margin:6px 3px;user-select:text;-webkit-user-select:text}';

 css.textContent+='#nav-card-foto-menu .nav-card-photo-input{box-sizing:border-box;position:relative;display:inline-flex;align-items:center;min-height:44px;margin:3px;padding:8px 10px;border:1px solid #a9cbb9;border-radius:9px;background:#eaf5ee;color:#16593b;font:750 14px system-ui}#nav-card-foto-menu .nav-card-photo-input:focus-within{outline:2px solid #176641}#nav-card-foto-menu .nav-card-photo-input input{display:block;position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer;font-size:16px}#nav-card-foto-menu summary{cursor:pointer;padding:9px 0;font-weight:750}';
 document.head.append(css);document.body.append(box);photoMenu=box;
 for(const chooser of box.querySelectorAll('[data-native-photo]'))bindNativeChooser(chooser);
 const pasteField=box.querySelector('[data-foto-paste-field]');
 pasteField.addEventListener('paste',e=>{
  e.preventDefault();
  const s=photoSession;if(!mayEdit(s)||s.saving||s.done)return;
  const data=e.clipboardData;
  const image=[...data?.items||[]].find(x=>x.kind==='file'&&rasterPaste(x.type))?.getAsFile()||[...data?.files||[]].find(x=>rasterPaste(x.type));
  if(!image){menuMessage('Se copió un enlace o texto, no la foto. Abre la imagen y elige «Copiar imagen».');return}
  void importPastedPhoto(s,image);
 });
 box.addEventListener('click',e=>{
  if(e.target===box){menuHide();return}
  const action=e.target.closest('[data-foto-action]')?.dataset.fotoAction;
  if(action==='close'){menuHide();return}
  const s=photoSession;if(!mayEdit(s)){if(action)menuMessage('La caja o la ficha cambió. Cierra y abre de nuevo.');return}
  if(s.saving)return;
  if(action==='recommend')void cardRecommend(s);
  if(action==='paste')void readPastedPhoto(s);
 });
 box.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();menuHide();return}
  if(e.key!=='Tab')return;
  const focus=[...box.querySelectorAll('button:not([hidden]):not(:disabled),[data-native-photo]:not(:disabled),summary,a[href],[data-foto-paste-field]')].filter(node=>node.getClientRects().length);
  if(focus.length&&((e.shiftKey&&document.activeElement===focus[0])||(!e.shiftKey&&document.activeElement===focus.at(-1)))){e.preventDefault();focus[e.shiftKey?focus.length-1:0].focus();}
 });
}
function menuMessage(text){photoMenu.querySelector('[data-foto-message]').textContent=text}
function openCardPhoto(b){
 if(photoSession?.saving)return false;
 const s={id:b.dataset.id,official:b.dataset.mode==='official',opener:b,fromMissing:b.dataset.nvMissing==='1'};
 if(!mayEdit(s))return false;
 const p=window.NAVARRO_COTIZAR_DATOS_V3101?.get?.(s.id)||window.NAVARRO_CATALOGO_V3083?.get?.(s.id);
 if(!p||String(p.id)!==s.id)return false;
 s.name=String(p.name||'').trim();
 if(s.official)s.version=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(s.id)?.updatedAt;
 if(s.name.length<3)return false;
 const url=value=>{try{return value&&new URL(value,location.href).href}catch{return ''}};
 s.existing=[sharedPhoto(s.id),url(p.photo),p.img&&url('./assets/'+p.img)].filter(Boolean);
 menuInit();menuHide(false);photoSession=s;
 photoMenu.querySelector('[data-foto-product]').textContent=s.name+' · '+s.id;


 photoMenu.querySelector('.nav-card-foto-google').open=false;
 const googleLink=photoMenu.querySelector('[data-foto-google]'),byName=photoMenu.querySelector('[data-foto-google-name]');
 googleLink.href=cardGoogle(s);
 byName.href=cardGoogle(s,false);
 byName.hidden=byName.href===googleLink.href;
 photoMenu.querySelector('[data-foto-paste]').hidden=true;
 for(const chooser of photoMenu.querySelectorAll('[data-native-photo]')){chooser.value='';chooser.disabled=false;}
 photoMenu.querySelector('[data-foto-action="paste"]').disabled=false;
 photoMenu.querySelector('[data-foto-action="recommend"]').disabled=false;
 const current=credentials();const pending=current&&pendingPhotos.get(qKey(current,s.id));
 menuMessage(pending?.conflict?'Guardada en este dispositivo. Otra caja cambió la ficha: revisa la foto antes de elegir otra.':pending?'Foto guardada en este dispositivo, pendiente de compartir.':'Elige cómo quieres obtener la foto.');photoMenu.hidden=false;
 return true;
}
async function cardRecommend(s){
 const api=window.NAVARRO_RECOMENDAR_FOTO_V1;
 if(!api){menuMessage('El buscador de fotos no cargó. Recarga NAVARRO o usa cámara o galería.');return}
 if(s.searching||s.done)return;
 s.searching=true;const button=photoMenu.querySelector('[data-foto-action="recommend"]');button.disabled=true;
 const grid=photoMenu.querySelector('[data-foto-results]');grid.replaceChildren();
 menuMessage('Buscando fotos por código, nombre y detalles…');
 let entries=[];
 const show=list=>{
  if(photoSession!==s||!mayEdit(s)||s.saving||s.done)return;
  entries=list.filter(x=>!s.existing.includes(x.url)&&!s.existing.includes(x.thumbnail)).slice(0,7);
  grid.replaceChildren();
  for(const p of entries){
   const choice=document.createElement('button');choice.type='button';
   const img=api.thumbnail?.(p,()=>choice.remove())||document.createElement('img');
   if(!api.thumbnail){img.src=p.thumbnail||p.url;img.alt=p.title;img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>choice.remove();}
   const title=document.createElement('span');title.textContent=p.reason+' · '+p.title;
   choice.disabled=!!s.saving;choice.setAttribute('aria-label','Usar esta foto: '+p.title);
   choice.append(img,title);choice.addEventListener('click',()=>void applyCandidate(s,api,p));grid.append(choice);
  }
 };
 try{await api.search(s.name,s.id,show,s.existing);if(photoSession===s&&mayEdit(s)&&!s.saving&&!s.attempted)menuMessage(entries.length?'Toca la foto correcta para guardarla en este producto.':'No encontré una coincidencia confiable. Prueba Google Imágenes, cámara o galería.');}
 catch{if(photoSession===s&&!s.saving&&!s.attempted)menuMessage('No se pudieron consultar las fotos. Puedes probar Google Imágenes, cámara o galería.');}
 finally{if(photoSession===s){s.searching=false;button.disabled=!!(s.saving||s.done)}}
}

function cardGoogle(s,includeBarcode=true){
 const name=String(s.name||'').replace(/\bEXTENCION\b/ig,'EXTENSIÓN');
 const api=window.NAVARRO_RECOMENDAR_FOTO_V1;
 try{
  const u=includeBarcode?api?.google?.(name,s.id):api?.googleByName?.(name,s.id);
  if(u)return u;
 }catch{}
 const url=new URL('https://www.google.com/search');
 url.searchParams.set('tbm','isch');url.searchParams.set('q',name.trim().slice(0,160));
 return url.href;
}
function rasterPaste(type){return /^image\/(?:png|jpeg|webp|avif|gif|bmp)$/i.test(type||'')}
function showPasteField(s,message){
 if(photoSession!==s||s.saving||s.done||!mayEdit(s))return;
 photoMenu.querySelector('[data-foto-paste]').hidden=false;
 photoMenu.querySelector('[data-foto-paste-field]').focus();
 menuMessage(message);
}
async function readPastedPhoto(s){
 if(!mayEdit(s)||s.saving||s.pasting||s.done)return;
 s.pasting=true;
 try{
  if(!navigator.clipboard?.read)throw Error('Use paste field');
  const items=await navigator.clipboard.read();
  if(photoSession!==s||!mayEdit(s)||s.saving||s.done)return;
  for(const item of items){
   const type=item.types.find(rasterPaste);if(!type)continue;
   const blob=await item.getType(type);
   if(photoSession===s)await importPastedPhoto(s,blob);
   return;
  }
  showPasteField(s,'No se encontró una foto copiada. Elige «Copiar imagen», no «Copiar enlace».');
 }catch{
  showPasteField(s,'Mantén apretado el recuadro y toca «Pegar».');
 }finally{s.pasting=false;}
}
async function importPastedPhoto(s,blob){
 if(photoSession!==s||!mayEdit(s)||s.saving||s.done)return;
 if(!rasterPaste(blob?.type)||!(blob?.size>0)||blob.size>20*1024*1024){
  menuMessage('No se pudo usar esa imagen. Copia una imagen más pequeña o elige «Seleccionar foto».');return;
 }
 return savePhotoChoice(s,()=>compress(blob));
}
function applyCandidate(s,api,p){
 if(p.kind==='size'&&!confirm('Esta foto del catálogo es de otra medida:\n\n'+p.title+'\n\n¿Usarla como referencia en esta ficha?'))return;
 return savePhotoChoice(s,async()=>{const uri=await api.prepare(p,s.name,s.id);return (await fetch(uri)).blob();});
}
async function savePhotoChoice(s,prepare){
 if(photoSession!==s||!mayEdit(s)||s.saving||s.done)return;
 const c=credentials();
 const active=()=>{
  const now=credentials();
  return photoSession===s&&mayEdit(s)&&now?.d.deviceId===c?.d.deviceId&&now?.d.deviceToken===c?.d.deviceToken&&now?.p.token===c?.p.token&&now?.p.url===c?.p.url&&now?.box===c?.box;
 };
 s.saving=true;s.attempted=true;
 const lock=state=>photoMenu.querySelectorAll('button,[data-native-photo]').forEach(b=>{b.disabled=state||((b.dataset.fotoAction==='recommend'&&(s.searching||s.done))||(b.dataset.fotoAction==='paste'&&s.done))});
 lock(true);menuMessage('Preparando la foto seleccionada…');
 let complete=false;
 try{
  let blob=await prepare();
  if(blob?.size>260000)blob=await compress(blob,480,.72);
  if(blob?.size>260000)blob=await compress(blob,320,.65);
  if(!active())throw Error('Cambió la caja o la ficha. Vuelve a abrirla.');
  if(!blob?.size||blob.size>260000||blob.type!=='image/jpeg')throw Error('No se pudo importar esta imagen. Prueba otra sugerencia.');
  menuMessage('Guardando fotografía en este dispositivo…');
  await backUpPending(s,blob,active);
  complete=true;
 }catch(error){
  if(photoSession===s)menuMessage(error?.message||'No se pudo usar esa foto. Prueba otra imagen.');
 }finally{
  if(photoSession===s){s.saving=false;lock(false);if(complete)menuHide();}
 }
}
function bindNativeChooser(chooser){
 let selected=null;
 chooser.addEventListener('click',e=>{
  selected=null;
  if(!mayEdit(photoSession)||photoSession.saving){
   e.preventDefault();menuMessage('La caja no está lista para editar la foto.');return;
  }
  selected=photoSession;
  // Do not call .click() or cancel the native picker's default action.
 });
 chooser.addEventListener('cancel',()=>{selected=null;});
 chooser.addEventListener('change',()=>{
  const file=chooser.files?.[0],s=selected;selected=null;chooser.value='';
  if(!file||!s||s!==photoSession||!mayEdit(s)||s.saving)return;
  void savePhotoChoice(s,()=>compress(file));
 });
}
function syncCards(){const host=document.getElementById('products');if(!host)return;const ctx=credentials(),authorized=!!ctx;lastCameraAccess=authorized;let position=0;for(const card of host.querySelectorAll('article[data-card]')){const id=card.getAttribute('data-card'),visual=card.querySelector('.product-visual');if(!validCode(id)||!visual)continue;position++;const official=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id);const isNew=!!official?.uid;const local=photos.get(id);const remote=isNew?'':sharedPhoto(id);const entry=ctx&&storedPhoto(ctx,id),backup=previewPending(ctx,id),staged=entry&&!entry.confirmed?backup:'',confirmed=entry?.confirmed&&(!sharedReady||(!isNew&&entry.confirmedRev===shared.get(id))||(isNew&&!official?.photo))?backup:'';const saved=staged||confirmed||(isNew?null:((sharedReady?remote:local)||local||remote));if(staged)card.dataset.nvPhotoPending='true';else delete card.dataset.nvPhotoPending;const sprite=visual.querySelector('.product-sprite');let img=visual.querySelector('.nav-v40-photo');if(saved){if(!img){img=document.createElement('img');img.className='nav-v40-photo';img.alt='Fotografía del producto';img.loading=position<6?'eager':'lazy';img.decoding='async';visual.prepend(img)}if(img.getAttribute('src')!==saved)img.src=saved}else if(img)img.remove();let btn=visual.querySelector('.nav-v40-camera');let share=card.querySelector('[data-nv3141-share]');if(authorized&&!staged&&local&&(!remote||isNew)){if(!share){share=document.createElement('button');share.type='button';share.dataset.nv3141Share=id;share.textContent=isNew?'Recuperar foto guardada':'Compartir foto guardada';share.style.cssText='border:1px solid #b6d2bd;background:#eff8f1;color:#176a45;border-radius:8px;padding:7px;font:700 12px system-ui;margin:4px';(card.querySelector('.product-info')||card).append(share)}}else if(share)share.remove();if(!authorized){if(btn)btn.remove();continue}if(!btn){btn=document.createElement('button');btn.type='button';btn.className='nav-v40-camera';visual.append(btn)}if(btn.textContent!=='📷')btn.textContent='📷';btn.title=staged?(pendingPhotos.get(qKey(ctx,id))?.conflict?'Foto guardada aquí: otra caja modificó la ficha':'Foto pendiente de sincronizar'):(saved||isNew?'Cambiar fotografía oficial':'Tomar o elegir fotografía compartida');btn.setAttribute('aria-label',btn.title);btn.dataset.id=id;btn.dataset.mode=isNew?'official':'add'}
updateStatus();refreshPhotoMissing()}
function updateCameraAccess(){if(lastCameraAccess!==!!credentials())syncCards();else updateStatus();refreshPhotoMissing()}
document.addEventListener('click',e=>{const share=e.target.closest('[data-nv3141-share]');if(share){e.preventDefault();e.stopImmediatePropagation();if(!credentials()||writing||share.disabled)return;share.disabled=true;void(async()=>{try{const id=share.dataset.nv3141Share,blob=await readLocal(id);if(!(blob instanceof Blob))throw Error('No se encontró la fotografía local.');if(window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.uid){if(!window.NAVARRO_EDITOR_V25?.recuperarFoto?.(id,blob))throw Error('No se pudo abrir el editor de fotos.');return}await sendPhoto(id,blob,true);toast('✓ Fotografía compartida para todas las cajas.')}catch(e){alert(e.message)}finally{share.disabled=false}})();return}const b=e.target.closest('.nav-v40-camera');if(b){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(!openCardPhoto(b)&&credentials())toast('No se pudo abrir la foto de esta ficha.');return}},true);
async function syncLocalPhotos(){
 if(photoQueueRunning||syncing||writing){toast('La sincronización ya está en curso.');return;}
 if(!credentials()){toast('Caja pendiente de reconocimiento.');return;}
 await bootPhotos();try{await loadPending()}catch{toast('No se pudo leer el respaldo. Las fotografías no se borraron.');return;}
 await sendPendingPhotos(true);
 const c=credentials();if(!c)return;
 const rows=ownPhotoRows(c),queued=rows.filter(x=>!x.confirmed),legacy=[...photos.keys()].filter(id=>validCode(id)&&!storedPhoto(c,id));
 if(queued.length||legacy.length)toast('Guardadas: '+queued.length+' en cola · '+legacy.length+' anteriores por cotejar. '+(photoQueueNotice||'Consulta Ver fotos guardadas.'));
 else if(!sharedReady)toast('Windows no confirmado. Las fotos guardadas siguen en este dispositivo.');
 else toast('Sin fotos en cola. Consulta el respaldo de cada ficha para comprobar su estado.');
}
// NAVARRO: revisión de fichas sin imagen desde la caja vinculada.
const missingPhotoSeed=[["7777001646","ABONO"],["7777000997","ABRAZADERA 1 UN CUARTO"],["7777001359","ABRAZADERA 2 PULGADAS"],["7777001806","ABRAZADERA TIPO UÑA 1 Y 1-4"],["7777001771","ABRAZADERA TIPO UÑA 1-2"],["7777001805","ABRAZADERA TIPO UÑA 1´´"],["7777000883","ABRAZADERA TIPO UÑA 3-4"],["079567520306","ACEITE 3 EN 1 CHICO"],["7777000377","ACEITE DE MOTOR POR LITRO"],["7777000378","ACEITE DE MOTOR POR MEDIO LITRO"],["7501058753038","ACEITE ROJO PARA MADERA"],["079567520368","ACEITE USO MULTIPLE"],["7777001601","ACETATO 4 LITROS"],["7777000366","ACETONA POR LITRO"],["7777001888","ACIDO BORICO POR KILO"],["7777000372","ACIDO MURIATICO POR LITRO"],["7777001831","ACIDO SULFURICO"],["710631904126","ACOPLE DE REPARACION PARA TUBERIA HIDRAULICA 34"],["710631904119","ACOPLE DE REPARAVION PARA TUBERIA HIDRAULICA COFLEX"],["710631913692","ADAPTADOR NIQUELADO PARA LLAVES DE CONTROL 1-2 X 3-8"],["7506401313594","ADAPTADOR TRIPLE CLAVIJA"],["7777001713","ADAPTADOR UNIVERSAL DE CA-CC"],["079567300250","AFLOJA TODO WD-40 CHICO"],["079567520115","AFLOJA TODO WD-40 GRANDE"],["7777001748","AGUJA PARA TEJER COSTAL"],["7777000890","AGUJETAS"],["7777000552","ALAMBRE GALVANIZADO CALIBRE 12 POR KILO"],["7777000553","ALAMBRE GALVANIZADO CALIBRE 14 POR KILO"],["7777000554","ALAMBRE GALVANIZADO CALIBRE 16 POR KILO"],["7777000555","ALAMBRE GALVANIZADO CALIBRE 18 POR KILO"],["7777000556","ALAMBRE GALVANIZADO CALIBRE 20 POR KILO"],["7777000557","ALAMBRE GALVANIZADO CALIBRE 22 POR KILO"],["7777000020","ALAMBRE RECOCIDO POR KILO"],["7777000848","ALAMBRON POR KILO"],["7777001100","ALCAYATA DELGADA POR KILO"],["7777001101","ALCAYATA GRUESA POR KILO"],["7777000365","ALCOHOL INDUSTRIAL POR LITRO"],["7777001622","ALCOHOL SOLIDO"],["9788492808274","ALMEDRA AZUL"],["7777000822","ALMENDRA AZUL"],["7777001074","ALMENDRA ROJA"],["7502217420945","ALMOROL"],["7501716100136","ALMOROL MAGREY"],["7503035942251","ALUMAX LIMPIADOR DE ALUMINIO"],["7777000370","AMONIACO POR LITRO"],["7777001589","ANAQUEL 4 PELDAÑOS Y 5 CHAROLAS"],["7777001823","ANTENA MAGNETICA LION TOOLS"],["2900000000940","ANTENA PVC"],["7777001619","ANTI CONGELANTE"],["7502226554624","APAGADOR DOBLE BLANCO LINEA PRO"],["7777001107","APAGADOR ESCALERA NEGRO"],["7503037194276","APAGADOR NEGRO ARTLITE"],["7506069067563","APAGADOR STROM GRIS"],["7777000625","ARCO DE SEGUETA"],["7777001937","ARGOLA GRANDE PARA LLAVES"],["7777001749","ARMELLA ABIERTA"],["7777001952","ARMELLA CERRADA"],["7777001820","AROMATIZANTE AIRBRISE FERMANY AUTOMOTRIZ"],["7777001461","AROMATIZANTE FERMANI"],["7777001837","ARPONES"],["7777001606","ASADOR CHICO"],["7777001608","ASADOR GRANDE NEGRO"],["7777001607","ASADOR MEDIANO NEGRO"],["7777000265","ATOMIZADOR"],["7777001642","ATRAPA MOSCA"],["7503024903058","ATRAPA RATAS"],["7506578046158","ATRAPA RATAS GRANDE PAQUETE 2"],["7777001955","AZUFRE POR KILO"],["7777001492","BALERO 10 BCD PULIDORA BLACK Y DECKER"],["7777001493","BALERO 15 BCD PULIDORA BLACK Y DECKER"],["7777001523","BALERO 51100 GATOS DE PATIN"],["7777001524","BALERO 51101 CARCHER"],["7777001525","BALERO 51102 HIDROLAVADORA"],["7777001526","BALERO 51103 MUEBLES GIRATORIOS"],["7777001527","BALERO 51104"],["7777001528","BALERO 51105"],["7777001529","BALERO 51106"],["7777001530","BALERO 51107"],["7777001531","BALERO 51108"],["7777001532","BALERO 51109"],["7777001533","BALERO 51110"],["7777001569","BALERO R-4A"],["7777001764","BALON DE FUTBOL"],["7777001611","BANQUITOS"],["2900000000469","BARAJA ECONOMICA"],["7777000846","BARNIZ POR CUARTO"],["7777000844","BARNIZ POR LITRO"],["7777000845","BARNIZ POR MEDIO LITRO"],["7777000841","BARNIZ TRANSPARENTE POR LITRO"],["7777000842","BARNIZ TRANSPARENTE POR MEDIO LITRO"],["7777001844","BARRA DELGADA DE 90 CM"],["7777001962","BARRA METRO Y MEDIO"],["7777000766","BASE PARA BOILER CUADRADA"],["7777000765","BASE PARA BOILER REDONDA"],["7777000983","BASE PARA LICUADORA OSTER"],["791279007202","BASE PARA MEDIDOR IUSA"],["7777000679","BASE PARA TINACO MEDIO METRO"],["7777001452","BASTAGO"],["7501973726438","BASTAGO URREA R470078"],["7777001103","BAYGON"],["7501032917616","BAYGON 510 ML"],["7777001958","BICOLOR"],["7777001690","BIRLOS PARA LAMINAS"],["7777001469","BISAGRA 3 OCTAVOS"],["7777000849","BISAGRA DE BARRIL DE 5 OCTAVOS"],["7777001030","BISAGRA DE BARRIL DE MEDIA"],["633349004752","BISAGRA DE PARCHE"],["7777001378","BISAGRA LIBRO 3X3"],["7777000880","BLOCK MILLAR"],["7777001077","BOBEDILLA 1 METRO"],["7777001613","BOLA DE RAFIA POR BOLA"],["7777001610","BOLSA DE CARBON"],["7777000735","BOLSA PARA BASURA JUMBO"],["7777000733","BOLSA PARA BASURA JUMBO POR KILO"],["7777000734","BOLSA PARA BASURA MEDIANA"],["7777000732","BOLSA PARA BASURA MEDIANA POR KILO"],["7777000730","BOLSA PARA BASURA PEQUEÑA"],["7777000731","BOLSA PARA BASURA PEQUEÑA POR KILO"],["7777000263","BOLSAS JUMBOS PARA BASURA"],["7500327013545","BOMBA IGOTO 1 6"],["7777001729","BOMBA IGOTO PERIFERICA 1 CABALLO"],["7777001728","BOMBA IGOTO PERIFERICA 3 CUARTOS"],["7777001727","BOMBA IGOTO PERIFERICA MEDIO CABALLO"],["7500462927158","BOMBA NOVA 1-2 CABALLO"],["7500327013538","BOMBA PERIFERICA 1-2 CABALLO"],["7777001957","BOMBA SUMERGIBLE 1-2 EVANS"],["7777001731","BOMBA SUMERGIBLE IGOTO"],["7503008263253","BOMBA WC PALMA"],["7777001770","BORLA"],["7777001879","BORLAS DE COLORES PARA PULIR 7 PULGADAS"],["7501390512720","BOTE DE GRASA ROSHFRANS"],["7777001605","BOTE PARA TRAPEADOR"],["7518510363018","BRAZO Y CHAPETON PARA REGADERA"],["7777000872","BRIDA COCOL ABIERTA PARA CLOSET"],["7777001822","BRIDA COCOL CERRADA PARA CLOSET"],["7777001717","BROCA 1-8"],["7777001626","BROCA 19 64"],["7897095003565","BROCA 3 4 X 13"],["7897095003503","BROCA 3 8 LARGA"],["7777001781","BROGON"],["7777001628","CABLE ACERADO 1 8"],["7777000806","CABLE CALIBRE 4 PARA ELECTRODO POR METRO"],["7777000357","CABLE PORTA ELECTRODO"],["7777001745","CADENA 3-16 POR METRO"],["2900000001077","CADENA DE PLASTICO POR METRO"],["7777001177","CADENA DE UN CUARTO POR METRO"],["7777000359","CAJA CUADRADA DE PLASTICO 3 CUARTOS"],["7777000362","CAJA CUADRADA GALVANIZADO"],["7506240644729","CAJA DE HERRAMIENTA 16 NEGRA"],["7777001861","CAJA GRAPAS PARA CABLE"],["7501850507938","CAJA RECTANGULAR DE ALUMINIO CO 3 ORIFICIOS 3/4 ARGOS"],["7777001108","CAJA REDONDA PARA LUZ"],["7777000895","CAJON PARA MEZCLA GRANDE"],["7777001027","CAJON PARA MEZCLA MEDIANO"],["7777000225","CAL POR KILO"],["2900000001008","CALENTADOR AUTOMATICO OPTIMUS"],["2900000000995","CALENTADOR DE PASO OPTIMUS"],["2900000000964","CALENTADOR INSTANTANEO CALOREX"],["7506183800077","CALENTADOR KLEIMAN"],["7777001447","CALENTADORES SOLARIS VALKIRIA 10 TUBOS"],["7777001448","CALENTADORES SOLARIS VALKIRIA 12 TUBOS"],["7777001449","CALENTADORES SOLARIS VALKIRIA 15 TUBOS"],["7777001450","CALENTADORES SOLARIS VALKIRIA 18 TUBOS"],["7777001451","CALENTADORES SOLARIS VALKIRIA 20 TUBOS"],["7777001968","CAMARA DE BICI 16"],["7777001035","CAMARA DE MOTO 17"],["27501781200014","CAMARA DE MOTO 18"],["7777001895","CANALETA GRADE"],["7506325113737","CANASTA CON LANCETA FLEXIMATIC"],["751299034022","CANDADO 103"],["7777001932","CANDADO ESLABON BICICLETA"],["751299034626","CANDADO MOD 110"],["751299033988","CANDADO PHILIPS 102 CORTO"],["751299033995","CANDADO PHILIPS 102 LARGO"],["751299034039","CANDADO PHILIPS 103 LARGO"],["751299001284","CANDADO PHILIPS 115 CORTO"],["751299001291","CANDADO PHILIPS 115 LARGO"],["751299001116","CANDADO PHILIPS 9"],["751299034060","CANDADO PHILLIPS 104 CORTO"],["751299034077","CANDADO PHILLIPS 104 LARGO"],["7777000623","CAOLIN POR KILO"],["7501206662700","CARBONES DE REPUESTO PARA REBAJADORA ROUA2"],["7777000716","CARBUCLEAN"],["6974368774061","CARGADOR BORA"],["751299017537","CARRADURA PHIPLIPS LLAVE DE PUNTO"],["7777000887","CEMENTO AL COLOR NEGRO POR KILO"],["7777000825","CEMENTO AL COLOR OCRE POR KILO"],["7777001636","CEMENTO BLANCO POR KILO"],["7777001647","CEMENTO GRIS POR KILO"],["7777001976","CEMENTO GRIS POR TONELADA"],["7777000974","CENTRO DE CARGA 8 PUERTOS"],["7777001675","CENTRO DE CARGA BITICINO 4 PUERTOS"],["7777001180","CENTRO DE CARGA DE 1 Y 2 PUERTOS"],["7777001666","CENTRO DE CARGA SQUARE"],["7501293622809","CEPILLO BRUSHTECH GRANDE"],["2900000001336","CEPILLO DE ALAMBRE PEQUEÑO ECONOMICO"],["7502237250010","CEPILLO PARA LAVAR WC"],["724611000760","CEPILLO USO RUDO"],["070612001146","CERA EN PASTA TEMPO"],["7501716100488","CERA EXPRESS MARGREY 600ML"],["7777001615","CERA LIQUIDA PARA CARRO"],["718644000149","CERA PARA ZAPATO NEGRO EL OSO"],["751299000997","CERRADURA DE BARRA LINEA DE SOBRE PONER"],["751299000027","CERRADURA PHILIPS MODELO 21"],["751299000058","CERRADURA PHILIPS MODELO 24"],["7506140010716","CESPOL CASTEL"],["7506325101178","CESPOL CON SALIDA A 2"],["7777000979","CESPOL CROMADO PARA FREGADERO UNIFER"],["16160617","CESPOL CROMADO PARA LAVABO UNIFER"],["7506325114505","CESPOL CUADRADO UNIVERSAL FLEXIMATIC"],["7506325101468","CESPOL DOBLE CON CONTRA CANASTA"],["7506325110248","CESPOL DOBLE SIN CONTRA CANASTA"],["7506325107408","CESPOL FLEXIBLE PARA LAVABO"],["7506325101475","CESPOL PARA FREGADOR CON CONTRACANASTA"],["8501728197703","CESPOL PARA LAVABO FAMA"],["7506325120391","CESPOL TIPO P COLOR ROSA PARA LAVABO"],["7506325101062","CESPOL UNIVERSAL"],["7777001758","CESPOL UNIVERSAL 6"],["7777000360","CHALUPA DE PLASTICO"],["7777001372","CHALUPA DE SOBREPONER"],["7777000361","CHALUPA GALVANIZADO"],["751299053856","CHAPA DE BARRA PHILLIPS"],["633349043973","CHAPA DE MANIJA DEXTER"],["7777001953","CHAPA DE PERILLA ECONOMICA"],["751299000935","CHAPA DE SOBRE PONER 715 CL1"],["751299022029","CHAPA PHILIPS IZQUIERDA 625"],["751299006203","CHAPA PHILLIPS DERECHA MOD. 715"],["751299006210","CHAPA PHILLIPS IZQUIERDA MOD. 715"],["7777000380","CHAPOPOTE"],["7777001591","CHAROLA DE ANAQUEL"],["7777001738","CHICOTE MOTO CON AHORCADOR"],["7777000323","CINCEL"],["7777001885","CINCHO BONYI RESORTE PARA MOTO O BICICLETA"],["721672003891","CINTA AISLANTE"],["638060414941","CINTA AISLANTE 3M"],["7777000647","CINTA DOBLE CARA 3 M POR METRO"],["721672037391","CINTA GRIS TUK 50 M"],["7777001678","CINTA MALLA"],["721672001118","CINTA MASKING 1 Y MEDIA"],["721672001101","CINTA MASKING 1´"],["721672001125","CINTA MASKING 2´"],["021200395062","CINTA MASKING 3M 3-4"],["721672005994","CINTA MASKING AZUL DE 3 CUARTOS"],["7501316104015","CINTA PENS MULTIUSOS"],["7777000900","CINTA TRANSPARENTE ANCHA"],["7777001920","CISTERNA 3000 LITROS CITIJAL"],["7777001945","CLAVIJA CON CONTACTOS"],["7777000981","CLAVIJA CONVERTIDORA ECONOMICA"],["7503011820580","CLAVIJA DE USO RUDO"],["7506183801890","CLAVIJA TRIFASICA KLEIMAN"],["7777001109","CLAVO ALFILER POR KILO"],["7777001112","CLORO POR KILO"],["7777001894","CO2 PARA PISTOLA DE BALINES"],["7506229027611","COAXIAL ROYER 100"],["7777001246","CODO 90° HIDRAULICO 2 PULGADAS"],["7777000992","CODO CAMPANA 3 OCTAVOS Y 3 OCTAVOS PARA GAS"],["7777000993","CODO ESTUFA PARA GAS"],["7777000990","CODO UNION 3 OCTAVOS PARA GAS"],["7777001918","CODP POLIDUCTO"],["7506325113034","COLADERA SOL MAXTOR"],["7506325114277","COLADERA UNIVERSAL PUSH"],["7777000007","COLADOR CUADRO FINO 40 CM"],["7777000006","COLADOR CUADRO GRANDE 40 CM"],["7777001754","COLADOR DE PINTURA"],["7777001171","COLOR AL CEMENTO VERDE POR KILO"],["7777001783","COLOR DOBLE"],["7777001692","CONECTOR BRONCE PARA SIAPA"],["2900000000117","CONECTOR COUNDIT DE 11/4"],["7777000818","CONECTOR DE VARILLA DE TIERRA"],["710631903358","CONECTOR FLEXIBLE PARA LAVABO"],["7777001772","CONECTOR ZAPA"],["7777000985","CONEXION DE MANGUERA DE LATON"],["7777000852","CONEXION HEMBRA PARA AGUA DE MEDIA"],["7777000853","CONEXION MACHO PARA AGUA DE MEDIA"],["7503028267651","CONTACTO CON DOBLE APAGADOR"],["032664766565","CONTACTO ILUMINADO USO RUDO"],["7777001951","CONTROL ROKU"],["7501387445116","COPITAS 4.5"],["7501387455115","COPITAS 5.5"],["7777001117","COPLE DE MEDIA MANGUERA"],["764451837522","COPLES RAPIDOS AGG TOOLS"],["7777000856","CORREDERAS ANCHAS 25 CM"],["7777000857","CORREDERAS ANCHAS 30 CM"],["7777000858","CORREDERAS ANCHAS 35 CM"],["7777000859","CORREDERAS ANCHAS 40 CM"],["7777000860","CORREDERAS ANCHAS 45 CM"],["7777000861","CORREDERAS ANCHAS 50 CM"],["7777000862","CORREDERAS ANCHAS 55 CM"],["7777001891","CORTA UÑAS GRANDE"],["2900000000100","CORTINERO DE MADERA"],["7777000612","COSTALES VACIOS"],["7777001774","CRAYON"],["7777000368","CREOLINA POR LITRO"],["7777000986","CRSITALES TRANSPARENTES PARA SOLDAR"],["7777000871","CRUZ NEGRA"],["7777000967","CUADRITO PARA LICUADORA"],["7777001963","CUBETA O VALDE"],["7777000727","CUBRE POLVO"],["7500372000330","CUCHARA ALBAÑIL BELLOTA"],["7777001782","CUCHARA ALBAÑIL CHIMARRON"],["7777001733","CUCHARIN"],["7777000717","CUELLO DE CERA CON EMPAQUE"],["7777001709","CUELLO DE CERA SIN GUIA"],["7777001019","CUERCA CONICA DE 12 (GAS)"],["7777001020","CUERCA CONICA DE 43 (GAS)"],["7777001178","CUÑA CON MANGO CHICA"],["7777000725","CUÑA GRANDE CON MANGO"],["7777000597","CUÑA GRANDE SIN MANGO"],["7777001946","CUÑA PARA LAVABO EL PAR"],["7777001767","CUÑA SIN MANGO CHICA"],["7777001793","DADO NPARA TALADRO 3 8"],["7777001965","DECO PASTA 6 KILOS"],["001021","DECOPASTA 1 LITRO"],["7777001231","DESHUMIFICADOR CHICO"],["7777001230","DESHUMIFICADOR GRANDE"],["7777000376","DESTAPON POR MEDIO LITRO"],["750000013301","DIABLITO PARA BICICLETA"],["7777001827","DIFERENCIADOR PARA LLAVES"],["7506055126311","DISCO DE CORTE DE METAL 4´ HECORT (CHICO)"],["7506055137638","DISCO DE CORTE DE METAL 7´ HERCORT (GRANDE)"],["088381418515","DISCO DE CORTE MAKITA 14´´"],["737608014787","DISCO DE DESVASTE AUSTROMEX 4´"],["7500012036248","DISCO DE DIAMANTA PARA CERAMICA"],["7506055140379","DISCO LAMINADO HECORT GRANO 40"],["7506055140386","DISCO LAMINADO HECORT GRANO 60"],["7506055140393","DISCO LAMINADO HECORT GRANO 80"],["7506198003654","DISCO SIERRA CIRCULAR CON DIENTES DE CARBONO 4 3-8"],["7506069067570","DOBLE APAGADOR GRIS STROM"],["7503028267415","DOBLE APAGADOR Y 1 CONTACTO GRSI ARTLITE"],["7503037194320","DOBLE APAGADOR Y 1 CONTACTO NEGRO ARTLITE"],["7777000379","DRAGAN"],["7777001679","DURACRILL 1 LITRO"],["7777001825","DURACRILL 4 LITROS GALON"],["7777000891","DURAGRIL"],["7501206691090","EJE CORTO PARA CARRETILLAS 1 LLANTA EXPERT TRUPER Y PRETUL"],["7777001040","EMPAQUE CHUPON"],["7777001620","EMPAQUE CHUPON 2"],["7777001705","EMPAQUE ESPONJOSO 2"],["7777001341","EMPAQUE ESPONJOSO 3"],["7777000427","EMPAQUE PARA LA MANGUERA"],["7777001691","EMPAQUE PARA LICUADORA OSTER"],["2900000000858","EMPLAYE CHICO"],["7503049233550","ENCENDEDOR DE ESTUFA LARGO"],["7777001947","ENCENDEDOR MULTIUSOS GRANDE"],["032664766572","ENCHUFE ILUMINADO USO RUDO"],["7777001677","ESCALERA DE METAL 3 METROS"],["7777001676","ESCALERA DE METAL 3.5 METROS"],["7777000874","ESCALERA DE METAL 4 METROS"],["7777000637","ESCOBA"],["7777001897","ESCUADRA 1"],["7777001887","ESCUADRA CHICA"],["2900000000230","ESMALTE BERMELLÓN 1/4"],["7777000559","ESMALTE BLANCO 1 LITRO"],["7777000562","ESMALTE BLANCO 4 LITROS"],["7777000560","ESMALTE BLANCO MEDIO LITRO"],["7777000561","ESMALTE BLANCO UN CUARTO"],["7777000907","ESMALTE BRILLON POR LITRO"],["7777000301","ESMALTE CAFE MEGATEK 1 LITRO"],["2900000000735","ESMALTE CAFÉ 1/4"],["7777000840","ESMALTE DE COLOR POR CUARTO"],["7777000838","ESMALTE DE COLOR POR LITRO"],["7777000839","ESMALTE DE COLOR POR MEDIO LITRO"],["2900000000629","ESMALTE MARFIL 1 LITRO"],["7777000906","ESMALTE MATE POR LITRO"],["7777000563","ESMALTE NEGRO 1 LITRO"],["7777001087","ESMALTE SECADO RAPIDO 1 LITRO"],["7777001095","ESPARRAGO DE 1 PULGADA"],["7777001094","ESPARRAGO DE 1-2"],["7777001090","ESPARRAGO DE 1-4"],["7777001089","ESPARRAGO DE 3-16"],["7777001098","ESPARRAGO DE 3-4"],["7777001092","ESPARRAGO DE 3-8"],["7777001091","ESPARRAGO DE 5-16"],["7777001097","ESPARRAGO DE 5-8"],["7777001093","ESPARRAGO DE 7-16"],["7777001096","ESPARRAGO DE 7-8"],["7777001744","ESPATULA ECONOMICA 3 PULGADAS"],["7777001855","ESPONJA CON FIBRA PARA LAVAR PLATOS"],["7777000796","ESPONJA DE CACAHUATE"],["7777001099","ESPONJA REDONDA"],["7501316150906","ESPUMA DE POLIURETANO 350 ML"],["7501316100581","ESPUMA POLIURETANO GRANDE"],["7502224733175","ESPUMA POLIURETANO MARRAGA"],["7502309739320","ESTANTE PLASTICO 4 REPISAS CAPACIDAD 35KG 92X43X140 PRETUL"],["7777001924","ESTAÑO DELGADO POR METRO"],["7777001018","ESTAÑO POR METRO"],["7777000879","ESTOPA ARDILLA"],["7501183912423","ESTOPA SUPER FINA COPAR POR KILO"],["7506385331287","EXTENCION PARA RODILLO B Y P1.2"],["7506325103059","EXTENCION TRAMPA FLEXIBLE"],["7777001860","FAJILLO PARA CABLE"],["7502222818256","FELPA 2 DE PULGADAS PAQUETE DE 2"],["7502222814180","FELPA DE 4 PULGADAS POR PAQUETE DE 2"],["7777001763","FELPA ECONOMICA 4"],["7777001966","FELPA MICROFIBRA PRO BASIC"],["7777001927","FESTERGRAM 1 KILO"],["7777001925","FESTERGRAM 20 KILOS"],["7777001926","FESTERGRAM 5 KILOS"],["7777001641","FIBRA AJAX"],["7777001923","FIBRA VERDE"],["2900000000988","FIBRA VERDE 3M"],["7798112870187","FILTO PARA TINACO ROTOPLAST"],["7501747620504","FILTRO LAVABLE ROTOPLAST"],["7777001961","FILTRO TINACO ECONOMICO"],["4632238000369","FLEXOMETRO CADENA 5 METROS"],["7777000881","FLOTA NEGRA"],["7777001916","FLOTA ROJA"],["7599691786001","FLOTADOR ELECTRICO"],["7777001948","FLOTADOR ELECTRICO IGOTO"],["7777000863","FLOTADOR PARA TINACO"],["617852000012","FLOTADOR ROTOLAST 5"],["617852000296","FLOTADOR ROTOPLAST"],["7777001941","FLOTADOR WC"],["7501668508271","FOCO 3W MR-SMLED"],["2900000000957","FOCO 40W IGOTO"],["7777001757","FOCO 60W"],["7500464348142","FOCO DL LUX 10W"],["7506401321889","FOCO IGOTO 30 W"],["7777001645","FOCO IGOTO 9 W"],["7506401321872","FOCO LED 20 W IGOTO"],["7777001756","FOCO LED 50W"],["7506198067229","FOCO MAGNA LUX 3W"],["7777001877","FOCO MINI DE COLORES"],["7777000613","FONDO PARA ESTRUCTURAS"],["7777001836","FORJA 15 PESOS"],["7777000866","FORJA DE LLAVE 12 PESOS"],["7777000645","FORJA PHIPS MEDIANA"],["7777001357","FRANELA"],["710631911971","FRIDA FLEXIBLE CORTA COFLEX 3´"],["710631909794","FRIDA FLEXIBLE CORTA COFLEX 4´"],["7777001769","FUSIBLE CASA"],["7777000910","GALON ESMALTE SECADO RAPIDO ALUMINIO"],["7777000908","GALON ESMALTE SECADO RAPIDO BLANCO"],["7777000909","GALON ESMALTE SECADO RAPIDO NEGRO"],["7501012142007","GANCHOS NAVIDEÑOS"],["7777001634","GANCHOS PAQUETE"],["755625047625","GARDENPRO 75FT 4PLY TT 58 GARDEN HOSE"],["7506069060847","GARZA FLEXIBLE PARA FREGADOR"],["7777001061","GASOLINA BLANCA POR LITRO"],["7777001901","GISES POR CAJA"],["7777000369","GLICERINA POR LITRO"],["7777001938","GOMITA PARA DIFERENCIAR LLAVES"],["7777001123","GRAPA PARA PUAS POR KILO"],["7777001787","GRASA MULTIUSOS ECONOMICA"],["7777001462","GUANTES"],["7501019106040","GUANTES DE LATEX VITEX"],["7777001760","GUARDA POLVO ECONOMICO"],["7777001753","GUAYUL POR LITRO"],["7777001029","HILAZA POR METRO"],["7777001862","HILO PARA PLOMO POR METRO"],["7777001598","IMPERMEABILIZANTE 19 LITROS COMEX"],["7777001596","IMPERMEABILIZANTE 19 LITROS IMPERCASA 5 AÑOS"],["7777001599","IMPERMEABILIZANTE 19 LITROS IMPERCAUCHO"],["7777001597","IMPERMEABILIZANTE 19 LITROS SHERWIN"],["7777001113","IMPERMEABILIZANTE 3 AÑOS GLOSI"],["7501790901278","INFLA LLANTAS"],["7777001110","ITZTLE POR KILO"],["718644000941","JABON DE CALABAZA"],["7777000566","JALADOR"],["7777001835","JAULA"],["7777001725","JERGA POR METRO"],["7506384003789","JUEGO DE ACCESORIOS PARA BAÑO FIDIC"],["7506069009761","JUEGO DE DESARMADOR T 22 PIEZAS"],["7506325102755","JUEGO DE HERRAJE 2 COFLEX"],["7506356300670","JUEGO DE HERRAJE 2 PULGADAS"],["7506325113478","JUEGO DE HERRAJE 3´´ PARA BAÑO"],["7506613011493","JUEGO DE HERRAJES MEER"],["3247230084340","JUEGO DE HERRAJES SIAMP"],["7501973758729","JUEGO DE MANERALES DE PALANCA PARA REGADERA DICA"],["2900000000865","JUEGO DE PUNTAS DE TROMPO"],["7502216390096","JUNIOR GLAS CLEAN"],["7777000666","JUNTEADOR CON ARENA BLANCO"],["7777001102","KIT FIBRA DE VIDRIO"],["7501325151222","KIT FILTRO ATRAPA PELUSA"],["7777001031","KIT PARCHES DE CAMARA"],["7777001058","LADRILLO AZOTEA"],["7777000940","LAMINA DE FIBRA DE VIDRIO 1.20 X 1.20"],["7777000941","LAMINA DE FIBRA DE VIDRIO 1.20 X 200"],["7777000942","LAMINA DE FIBRA DE VIDRIO 1.20 X 254"],["7777000943","LAMINA DE FIBRA DE VIDRIO 1.20 X 305"],["7777000936","LAMINA DE FIBRA DE VIDRIO 60 X 1.27"],["6971560321352","LAMPARA DE SOBRE PONER 24 W SBC24"],["6971560321369","LAMPARA DE SOBREPONER 36W"],["7777001755","LAMPARA DOBLE LEDS"],["7777001872","LAMPARA LED 20W"],["7500938016782","LAMPARA LED 36W"],["6971560321987","LAMPARA SOBREPONER 24W MUNDO LUCIDO"],["7500938056108","LAMPARA TIPO MINERO"],["7501147498284","LAPIZ DE CARPINTERO"],["7777001637","LAPIZ ESCOLAR"],["7777001778","LARVAFOS"],["7777000969","LAVABO CHICO"],["7777001712","LAVADERO DE PLASTICO"],["7777001944","LIGAS POR BOLSA"],["7777001840","LIJA ESPONJA FANDELI"],["7777001786","LIMA"],["7503000692419","LIMPIADOR DE CARBURADOR"],["768994460360","LIMPIADOR DE CARBURADOR Y PARTES"],["7501199462141","LIMPIADOR TANGIT"],["7501087551353","LIQUIDO DE FRENOS BARDAHL 350ML"],["7777001972","LLA VE GLOBO 3-4 DICA"],["7777000897","LLANA DENTADA CUADRADA"],["7501206691038","LLANTA NEUMATICA REFORZADA 16 SIN CAMARA TRUPER"],["7777001869","LLAVE COMPUERCA 1 URREA"],["7501973738042","LLAVE DE CHORRO 3 CUARTOS DICA"],["7518670047018","LLAVE DE CHORRO MEDIA SOLVEX"],["636660651926","LLAVE DE PASO 1-2 BYK"],["7501973705778","LLAVE DE PASO 3 CUARTOS DICA"],["7506344151567","LLAVE DE PASO 3 CUARTOS URREA"],["7506344151550","LLAVE DE PASO DE 1-2 URREA (CUARTO DE VUELTA)"],["7777001014","LLAVE DE PASO ESFERA 1´ DICA"],["7777001726","LLAVE DE PASO HIDRAULICO DE MEDIA"],["7506459000200","LLAVE DE PASO ROALFLUX DE 1-2"],["7506459000286","LLAVE DE PASO ROALFLUX DE 3-4"],["7503039453593","LLAVE DE PASO UN CUARTO VIANTI"],["7777001973","LLAVE DE SERVICIO PARA TANQUE DE GAS"],["7501973705785","LLAVE ESFERA 1 DICA"],["7777001898","LLAVE ESFERA PPR 1 PULGADA"],["7777001829","LLAVE PARA GRILLO"],["7777001688","LLAVE PARA PORTAGARRAFON"],["7777001254","LLAVE STILSON 18´´"],["2900000000025","LLAVERO CINTA FLEXO"],["7777001936","LLAVERO CON UN FLEXOMETRO"],["7501973731609","LLAVES DE EMPOTRAR DICA SIN MANERAL"],["7500464240804","LUMINARIA DE SOBRE PONER USO INTERIOR LITELUX"],["7777001930","MACHO 1 1-4 CPVC"],["7777001909","MACHUELO 5 16"],["7777001940","MACHUELO 5-32"],["7777001929","MACHUELO 6MM"],["7777001662","MALLA DE POLLO DE 1 METRO"],["7777001654","MALLA SOMBRA POR METRO"],["7777001630","MAMOLINA 25 KILOS"],["7503040430880","MANERAL DE CRUZ NEGRO MEER"],["7506069053726","MANERAL JM6059C"],["7517007314021","MANERAL NEGRO SOLVEX"],["7777001681","MANERAL PARA GAS"],["7502222818249","MANERAL PARA RODILLO DE 2"],["7518670073024","MANERAL PLATA SOLVEX"],["7517007702026","MANERAL TRANSPARENTE SOLVEX"],["7777001261","MANERALES PARA REGADERA VH03"],["7777001899","MANGUERA AGUA ECONOMICA"],["710631908308","MANGUERA COFLEX W.C. 35CM"],["710631905710","MANGUERA COFLEX W.C. 50CM"],["7777000851","MANGUERA DE 1 PULGADA PARA AGUA"],["7503052045201","MANGUERA DE LLENANDO PARA LAVADORA VIANTI"],["7777001919","MANGUERA DESAHAGUE PARA LAVADORA"],["7777000850","MANGUERA DOBLE RAYA DE MEDIA POR METRO"],["7503044566226","MANGUERA EXPANDIBLE 5 MTS A 15 MTS"],["7777001694","MANGUERA FREGADOR 1 METRO"],["7501605514242","MANGUERA PARA GAS 1 METRO COFLEX"],["7506321000000","MANGUERA PARA GAS 1 METRO ECONOMICA"],["7506321000017","MANGUERA PARA GAS 1 Y MEDIO ECONOMICA"],["7501605514259","MANGUERA PARA GAS 1.5 METROS COFLEX"],["7506321000079","MANGUERA PARA GAS 10 METROS ECONOMICA"],["7501605514266","MANGUERA PARA GAS 2 METROS COFLEX"],["7777000781","MANGUERA PARA GAS 2 METROS ECONOMICA"],["7501605514273","MANGUERA PARA GAS 3 METROS COFLEX"],["7506321000031","MANGUERA PARA GAS 3 METROS ECONOMICA"],["7777000790","MANGUERA PARA GAS 4 METROS COFLEX"],["7506321000048","MANGUERA PARA GAS 4 METROS ECONOMICA"],["7777000789","MANGUERA PARA GAS 5 METROS COFLEX"],["7506321000055","MANGUERA PARA GAS 5 METROS ECONOMICA"],["7777000820","MANGUERA PARA GAS 6 METROS ECONOMICA"],["7501605514235","MANGUERA PARA GAS 60 CM COFLEX"],["7506321000062","MANGUERA PARA GAS 60 CM ECONOMICA"],["7777000821","MANGUERA PARA GAS 7 METROS ECONOMICA"],["7777000823","MANGUERA PARA GAS 8 METROS ECONOMICA"],["7777001881","MANGUERA PARA MONOMANDO"],["7777001949","MANGUERA PARA SIAPA DE 3 4 POR METRO"],["7777001693","MANGUERA PARA SIAPA DE MEDIA POR METRO"],["7777001841","MANGUERA ROJA POR METRO"],["7777001959","MANGUERA TRANSPARENTE 1 PULGADA"],["7777001468","MANGUERA VERDE 1 RAYA"],["7777001828","MANGUERA VERDE RAYA AMARILLA POR METRO"],["7503037372292","MANGUERA YEE VIANTI"],["5401178076371","MARCADOR NEGRO SHARPIE"],["7501130525171","MARIPOSA COLOR AMARILLO 612"],["7501130525218","MARIPOSA COLOR AZUL CLARO 623"],["7501130525133","MARIPOSA COLOR AZUL MARINO 606"],["7501130525294","MARIPOSA COLOR AZUL MEZCLILLA 655"],["7501130525287","MARIPOSA COLOR BEIGE 646"],["7501130525164","MARIPOSA COLOR CASTAÑO CLARO 611"],["7501130525249","MARIPOSA COLOR CASTAÑO OSCURO 626"],["7501130516414","MARIPOSA COLOR FIJADOR HAGEFIXER"],["7501130525140","MARIPOSA COLOR GRIS OSCURO 608"],["7501130525195","MARIPOSA COLOR NARANJA 618"],["7501130525096","MARIPOSA COLOR NEGRO 601"],["7501130525126","MARIPOSA COLOR ROJO OSCURO 605"],["7501130525157","MARIPOSA COLOR VERDE OSCURO 610"],["7777000026","MARMOLINA"],["7777000795","MARMOLINA POR KILO"],["7501315647322","MASTIPREN"],["7777001779","MATA CHINCHES ATOMIZADOR"],["7777000004","MATA MOSCA"],["7506344133891","MEXCLADORA DICA 4084"],["711774037450","MEZCLADOR PARA LAVABO RUGO"],["7777001340","MEZCLADORA DICA"],["7506384001051","MEZCLADORA FIDIC F8279"],["7506384001082","MEZCLADORA FIDIC F8280BN"],["7506384001983","MEZCLADORA LAVABO"],["7506384001068","MEZCLADORA PARA FREGADERO F8279BN"],["7506384001105","MEZCLADORA PARA FREGADERO F8281BN"],["7506384001266","MEZCLADORA PARA FREGADERO F8508"],["7506069015182","MEZCLADORA PARA LAVABO BITKA"],["7506384001747","MEZCLADORA PARA LAVABO F4280"],["7777000797","MICROFIBRA"],["2900000000902","MILLAR DE LADRILLO CHICO"],["7777001934","MINI LUZ LED"],["7777001039","MONOMANDO"],["7506069077753","MONOMANDO CROMO PARA LAVABO BITKA"],["7506384002065","MONOMANDO CROMO PARA LAVABO FIDIC"],["7190611804012","MONOMANDO CROMO PARA LAVABO SF-11804"],["7506344146730","MONOMANDO DE EMPOTRAR PARA REGADERA DICA"],["7506384003765","MONOMANDO NEGRO PARA LAVABO FIDIC"],["7777000303","MUFA COMPLETA 1.5 METROS"],["7777000302","MUFA COMPLETA 3 METROS"],["7777000304","MUFA SIN BASE 1.5 METROS"],["7777000305","MUFA SIN BASE 3 METROS"],["7777001950","MULTICONECTOR IUSA"],["7506183804389","MULTICONECTOR KLEIMAN"],["617852001064","MULTICONECTOR ROTOPLAST"],["7506183804372","MULTICONTACTO KLEY"],["7777001796","NAVAJA 1 FILO"],["034264487949","NAVAJA OSTER"],["7777001003","NIPLE CAMPANA 3 OCTAVOS A 3 OCTAVOS  (GAS)"],["7777001004","NIPLE CAMPANA 3 OCTAVOS A MEDIA  (GAS)"],["7777001011","NIPLE CAMPANA UN CUARTO A UN CUARTO (GAS)"],["7777001874","NIPLE ESPIGA PARA MANGUERA DE AGUA"],["7777001005","NIPLE TERMINAL 3 OCTAVOS A 3 OCTAVOS  (GAS)"],["7777001017","NIPLE TERMINAL 38 A 12 (GAS)"],["7777001013","NIPLE TERMINAL CON ESPIGA 38 38"],["7777001007","NIPLE UNION 3 OCTAVOS A 3 OCTAVOS  (GAS)"],["7777000374","NITRICO POR LITRO"],["2900000000087","NOTAS DE REMISION AUTOCOPIABLE"],["7777001685","NUDO HIDRAULICO 2"],["718644085009","NUGGET NEGRO"],["2900000001343","NUMERO METALICO"],["7777000324","OMEGA 3 CUARTOS"],["7777001380","OXALICO POR KILO"],["7777000644","PAGOS DIEGO"],["7506240619314","PALA CUADRADA PUNO Y MANGO DE MADERA URREOLA TRUPER"],["7506240607649","PALA LAMPA RECTA PERU TRUPER"],["7501206628362","PALA T2000 CUADRADA CABEZA SOLA"],["7777001752","PALITO ABATE LENGUAS"],["7777001889","PALITO PARA PORTA ROLLO"],["7777001751","PALITO POR PIEZA"],["7777001445","PALO CORTINERO"],["7777001797","PALO DE ESCOBA"],["7777000811","PAPEL CONTAC POR METRO"],["7777001868","PAPEL PICADO MEDIA CARTULINA"],["8414234681218","PARILLA ELECTRICA TAURUS 1 QUEMADOR"],["7192303102017","PARRILLA ELECTRICA FUMETAX"],["7777001689","PASA MANOS 50 CM"],["7777001870","PASTA AUTOMOTRIZ TURBO LITE 1 LITRO"],["7777001856","PASTA AUTOMOTRIZ TURBO LITE 1-4"],["7777001768","PASTA AUTOMOTRIZ TURBO LITE MEDIO LITRO"],["7503023283700","PASTA PARA SOLDAR CONTACT 100G"],["7503023283731","PASTA PARA SOLDAR CONTACT 60G"],["7777000005","PASTILLA DE CLORO CHICA"],["7777001912","PASTILLA DOBLE SQUIRDI 60A"],["7777001038","PASTILLA PARA LA LUZ 30 A BTICINO"],["7777001830","PASTILLA SQURDY 30 AMPERES"],["7777001165","PEGA AZULEJO POR KILO"],["7777000624","PEGA PISO POR KILO"],["7503005405915","PEGA RATAS EL PAR"],["7777001736","PEGAMENTO 850 MEDIO LITRO"],["7777001602","PEGAMENTO 850 POR LITRO"],["7502002431934","PEGAMENTO AMARILLO 460 ML"],["7502002431040","PEGAMENTO AMARILLO VL 2000 235 ML"],["7502002431033","PEGAMENTO CONTAC AMARILLO 107 ML"],["7502002431200","PEGAMENTO CONTACT AMARILLO 930 ML"],["7502002431064","PEGAMENTO CONTACT NEGRO 235ML"],["7777001604","PEGAMENTO J-39 POR LITRO"],["7777001603","PEGAMENTO PIOCSA"],["7502002431057","PEGAMENTO VL 2000 NEGRO 107ML"],["7862117300878","PEGATANKE ACERO"],["7862117300854","PEGATANKE BLANCO"],["7777001590","PELDAÑO DE ANAQUEL"],["7777001651","PERCHEROS CHICO"],["7777001653","PERCHEROS GRANDE"],["7777001652","PERCHEROS MEDIANO"],["7777001062","PETROLEO POR LITRO"],["7777001761","PICA PORTE 60 CM"],["7506374000132","PICHANCHA 1´ ALAN"],["7506374000828","PICHANCHA ALAN 3 CUARTOS"],["7777001111","PIEDRA ALUMBRA POR KILO"],["7777000867","PIEDRA FUEGO POR KILO"],["7777001176","PIEDRA PARA EL BAÑO"],["7777001687","PIJA"],["2900000000582","PIJA GALVANIZADA 10X1 Y 1/2"],["2900000000780","PIJA GALVANIZADA 10X2"],["2900000000797","PIJA GALVANIZADA 10X2 Y 1/2"],["7777000819","PIJA GALVANIZADA 8 X 2.5 PULGADAS"],["7777001873","PIJA RAPIDA 14X4"],["7777001672","PIJA Y TAQUETE 3 8"],["7777000643","PIJA Y TAQUETE UN CUARTO"],["810026280818","PILA 2016"],["041333038209","PILA 2025 (UNA PIEZA)"],["041333038216","PILA 2032 DURACEL 1 PIEZA"],["7777001791","PILA 9V DURACELL"],["7777001746","PILA CR 2025"],["7777001890","PILA LR 44"],["7777001785","PILA ROCKET ULTRA GREEN"],["7777001179","PINCEL"],["076171101556","PINO BLACK ICE"],["7777000812","PINTURA 1 LITRO GLOSI 5 AÑOS"],["7777000813","PINTURA 19 LITROS GLOSI 3 AÑOS"],["7777000808","PINTURA 19 LITROS GLOSI 5 AÑOS"],["7777000807","PINTURA 19 LITROS MARFEL"],["7777000814","PINTURA 4 LITROS GLOSI 3 AÑOS"],["7777000809","PINTURA 4 LITROS GLOSI 5 AÑOS"],["7777000015","PINTURA 4 LITROS MARFEL"],["7777000970","PINTURA CAFE 4 LITROS"],["7777001969","PINTURA COLOR 4 LITROS"],["7777001876","PINTURA DE COLOR 1 LITRO"],["7777000885","PINTURA VINILICA BAHIA 1 LITRO"],["7777000886","PINTURA VINILICA BASICO AZUL"],["7777000884","PINTURA VINILICA LOS CABOS 1 LITRO"],["7777001739","PINTURA VINILICA NEGRO POR LITRO"],["2900000000971","PIOLA NAILON"],["7777000245","PISO SOBRE PISO"],["7777000988","PLACA DE CONTACTO CON DOS APAGADORES"],["7503028267408","PLACA DE CONTACTO SENCILLO Y APAGADOR"],["7777001076","PLAGASIN 250ML"],["7777001075","PLAGASIN LITRO"],["7777001975","PLANA"],["7777001377","PLANTILLA ECONOMICA"],["7777001832","PLASTIC PARA MESA DE FLORES"],["7777000868","PLASTICO NEGRO POR METRO"],["7777001826","PLASTICO NEGRO POR ROLLO"],["7777001008","PLASTICO PARA MESA POR METRO"],["7777001104","PLIEGO DE CAPLE"],["7777001846","PLOMO ECONOMICO"],["7777001735","PLUMA BOLIGRAFO"],["7777001668","POLVO NEGRO MATA RATA"],["7777000763","PORTA FILTRO ROTOPLAS"],["100068296055","PORTA ROLLO PREMIUM HELVEX"],["7777000314","POWER BANK MOREKA K065"],["6982025040732","POWER BANK MOREKA K103"],["7777001967","PRENSA ECONOMICA"],["1000011154","PULIMENTO BLANCO SIGLO UN CUARTO"],["7506180723577","PULIMENTO ROJO SIGLO DE LITRO"],["1000000990","PULIMENTO ROJO SIGLO MEDIO LITRO"],["7777001640","PUNTA DE CRUZ"],["7777001794","PUNTA DE CRUZ 3 Y MEDIA URREA"],["7777001853","PUNTA DE CRUZ CON TOPE"],["7777001002","PUNTA POL CORTA  (GAS)"],["7777001001","PUNTA POL CORTA CON EMPAQUE (GAS)"],["7777000999","PUNTA POL LARGA CON TERMINAL (GAS)"],["7777001025","PUNTA POL LARGA CON TERMINAL CON EMPAQUE (GAS)"],["7777001000","PUNTA POL LARGA PARA ABRAZADERA (GAS)"],["7777001777","RACUMIN"],["7777001747","RAFIA BOLITA"],["7501032930455","RAID CASA Y JARDIN"],["7777001655","RAQUETA MOSCO KLEIMAN"],["7777001625","RAQUETA PARA MOSCOS ECONOMICA"],["7777001780","RATIMOR"],["7777000972","RAYADOR"],["7501032903596","RAYMAX DORADO"],["7777000039","REDIMIX CHICO 5K"],["7777000038","REDIMIX GRANDE 21.8"],["7777000535","REDUCCION DE TEE 1´, 1´, MEDIA"],["7777000533","REDUCCION DE TEE 3 CUARTOS, 3 CUARTOS Y MEDIA"],["7506401332496","REFLECTOR 100 W IGOTO"],["6942057581702","REFLECTOR MODELO REF 150"],["7777001900","REGADERA CEBOLLITA FIDIC"],["7518650060013","REGADERA CON EXTENSION TIPO TELEFONO"],["7518650016010","REGADERA CUADRADA 6´´ SOLVEX"],["737186580032","REGADERA CUADRADA AFGOOR 8´´"],["7501973707772","REGADERA DICA 4504B"],["7506344150973","REGADERA DICA 4539"],["7518650018014","REGADERA SOLVEX SP50018"],["7777001762","REGATON"],["7777001466","REGISTRO 5 PULGADAS FIERRO VACIADO"],["7777000987","REGISTRO REDONDO METAL"],["7777001041","REGISTRO REDONDO PLASTICO"],["7777001854","REGLA ALUMINIO"],["7503047882729","REGULADO DE ALTA PROGAS"],["7777001850","REGULADOR ANBEC"],["7777001667","REGULADOR DE DOS VIAS"],["7777001621","REGULADOR PRECIMEX 1 VIA"],["7777001931","REJILLA 15X15"],["7777001373","REJILLA 20 X 20"],["7777001700","REJILLA CUADRADA 20 X 20"],["7506325104674","REJILLA DE ACERO INOXIDABLE 4 PULGADAS"],["7777001639","REJILLA PARA CESPOL UNIVERSAL COFLEX"],["7777001650","RENTA TERRAZA ALESSANDRA ENTRE SEMANA"],["7777001649","RENTA TERRAZA ALESSANDRA FIN DE SEMANA"],["7777000892","RESANACRETO 1 KILO"],["7501028811782","RESANADOR PARA MADERA CAOBA"],["7777000648","RESANADOR UN CUARTO"],["7896451875808","RESISTENCIA PARA REGALDERA ELECTRICA LORENZETTI"],["7501199420080","RESISTOL 110 GR"],["7501199420097","RESITOL 850 55G"],["7777000367","RETARDADOR"],["7777001732","REVOLVEDOR O BATIDOR DE CEMENTO"],["7501206691083","RIN EJE Y BALEROS PARA CARRETILLAS EXPERT TRUPER Y PRETUL"],["7777001851","ROLLO ETIQUETADORA"],["7777000964","RONDANA"],["7777001467","ROSCA 3 CUARTOS"],["7777000011","ROSCA DE MEDIA GALVANIZADO"],["7777000013","ROSCA DE MEDIA POLIMEX"],["7777000012","ROSCA DE TRES CUARTOS GALVANIZADO"],["7777001015","ROSCADO DE 1´"],["7506325113751","SAPO 2 FLEXIMATIC"],["7506325114246","SAPO AJUSTABLE UNIVERSAL PARA DESCARGA DE 3´"],["7500051170903","SAPO CATO DE 3´´"],["7501605590840","SAPO COFLEX 2"],["7777000901","SAPO ECONOMICO 2 PULGADAS"],["710631904010","SAPO TRANSPARENTE COFLEX DE 2´´"],["7502217420662","SARRICIDA"],["7777001423","SECANTE PARA PASTA"],["7506055100014","SEGUETA CERO PLATA"],["7777000621","SEGUETA LENOX"],["7777001594","SELLACRIL 1 LITRO"],["7777001593","SELLACRIL MEDIO"],["7777001852","SELLADOR DE ROSCAS SOLVER"],["7777001081","SELLADOR GALON 4 LITROS"],["7777001034","SELLADOR J 39 POR LITRO"],["7777000718","SELLADOR PARA MADERA"],["7777001118","SEMILLAS DE JALAPEÑO"],["7777001664","SEPARADOR 3 16"],["7503035942862","SHAMPO PARA CARRO"],["7503005326166","SHELLAC"],["7777000391","SILICON ADIOS CLAVOS TRUPER"],["7501377311025","SILICON ANTIDERRAPANTE PARA BANDAS OPTIMUS TF"],["7501316111075","SILICON BEIGE ACRILASTIC PENNSILVANIA"],["7501316111303","SILICON BRONCE ACRILASTIC PENNSILVANIA"],["7501316111112","SILICON CHAMPAGNE ACRILASTIC PENNSILVANIA"],["7501316141508","SILICON DURETAN NEGRO"],["7506055122061","SILICON FORTE"],["7506055130103","SILICON FORTE ALTA TEMPERATURA NEGRO"],["7506055130097","SILICON FORTE ALTA TEMPERATURA ROJO"],["7500025121276","SILICON GOMEX POLIURETANO"],["7501199426303","SILICON MULTIFLEX PUERTAS Y VENTANAS"],["7501316111402","SILICON NEGRO ACRILICO PENNSILVANIA"],["7503022983250","SILICON NEGRO RTV 100 NEGRO 75G"],["7501316125331","SILICON NEUTRO NEGRO CONSTRUCCION PENNSILVANIA"],["7501316125317","SILICON NEUTRO TRANSPARENTE CONSTRUCCION PENNSILVANIA"],["079340649460","SILICON NO MAS CLAVOS"],["7501316105005","SILICON NO USE CLAVOS PENSILVANIA"],["7503020087509","SILICON OCITEC FERREOCI"],["7503020087547","SILICON OCITEC OCIACRIL"],["7501316150661","SILICON ROJO RTV 100 PENNSILVANIA"],["7612895903927","SILICON SIKAFLEX 1A PERFORM SIKA"],["7501942357274","SILICON SIN CLAVOS SANTUL"],["094922901255","SILICON TRANSPARENTE ACRILICO DAWH JACKSIL"],["7777000422","SILICON TRANSPARENTE ACRILICO PUESTO SKY OVIL"],["7501316105609","SILICON TRANSPARENTE CHICO PEPE"],["7506198000882","SILICON TRANSPARENTE HIGH POWER"],["7898543381952","SILICON TRANSPARENTE MULTIUSOS TEK BOND"],["7501316150807","SILICON TRANSPARENTE PEPE PENNSILVANIA"],["7898652122330","SILICON UNI PEGA ACETICA"],["7777000264","SIN SALITRE"],["7777001658","SOCKET BITICINO"],["7777001928","SOCKET DE LAMPARA"],["7777001921","SOCKET PORCELANA"],["7777001043","SOGA POR KILO"],["7500463451614","SOLDADORA TIPO INVERSORA 130 A IGOTO"],["7777000878","SOLDADURA 6013 DELGADA"],["7777001122","SOLDADURA 6013 GRIS POR KILO"],["7777000816","SOLDADURA 6013 GRUESA POR KILO"],["7777001121","SOLDADURA ALUMINIO POR VARILLA"],["7777001120","SOLDADURA AUTOGENA POR VARILLA"],["7777001170","SOLDADURA PUNTO NARANJA DELGADA"],["791279141975","SOPLETE PRECIMEX"],["791279132966","SOPLETE TIPO EUROPEO"],["7500938014160","SOPORTE PARA TV 14 A 42"],["7777000968","SOPORTE UNIVERSAL PARA LAVABO"],["8005543746059","SOQUET BTICINO"],["7777001169","SOQUET NEGRO"],["7777000381","SOSA POR KILO"],["7777000382","SOSA POR MEDIO KILO"],["7777000383","SOSA POR UN CUARTO"],["7777000373","SULFIRICO POR LITRO"],["7503021485298","SUPER BODY 1 LITRO"],["7777001631","TACHUELA DORADA PAQUETE DE 3"],["088381093101","TALADRO MAKITA 16 MM"],["7777001617","TANQUE GAS 20 KILOS"],["7777001795","TANQUE GAS 35 KILOS"],["7777001374","TANQUE GAS 9 KILOS"],["7777001446","TAPA ALJIBER 60X60"],["7777000996","TAPA DE PLASTICO PARA REGISTRO CUADRADO 3 CUARTOS"],["7777001790","TAPA ECONOMICA DE BAÑO"],["7777001252","TAPA PARA EXTERIOR PARA CONTACTO DOBLE"],["7777001042","TAPA PARA REGISTRO REDONDO DE PLASTICO"],["7777000762","TAPA PARA TINACO ECONOMICA"],["7777000761","TAPA PARA TINACO ROTOPLAS"],["7777000764","TAPA PARA TINACOS NUEVOS"],["7777001584","TAPA REGISTRO REDONDA 30 CM"],["7777001465","TAPA REGISTRO REDONDA 40 CM"],["7777001586","TAPA REGISTRO REDONDA 45 CM"],["7777001587","TAPA REGISTRO REDONDA 50 CM"],["7777001588","TAPA REGISTRO REDONDA 60 CM"],["7777001674","TAPA WC CORTA 92 CM"],["7777001021","TAPON HEMBRA DE 12 (GAS)"],["7777001024","TAPON HEMBRA DE 38 (GAS)"],["7777001022","TAPON MACHO DE 12 (GAS)"],["7777001023","TAPON MACHO DE 38 (GAS)"],["7777001775","TAQUETE TABLAROCA"],["7777001375","TARJA MEER"],["7777001882","TAZA DE BAÑO ECONOMICA"],["7777001960","TAZA Y TANQUE ECONOMICO"],["7777000847","TAZA, TANQUE Y LAVABO ECONOMICO"],["7777000989","TEE FLER PARA GAS"],["7777001616","TEFLON"],["7777001784","TERMINAL COAXIAL"],["7777001032","TERMINAL DE OJILLO"],["7777001743","TERMINAL PARA BATERIA DE CARRO"],["7503044945717","TERMOFUSORA CNX"],["617852001767","TERMOFUSORA ROTOPLAST"],["793969187553","TERMOPAR"],["7777000956","TEXTURIZADO PEGADURO"],["7777000737","TINA GALVANIZADO 0"],["7777000736","TINA GALVANIZADO 00"],["7777000738","TINA GALVANIZADO 1"],["7777000739","TINA GALVANIZADO 2"],["7777000740","TINA GALVANIZADO 3"],["7777000741","TINA GALVANIZADO 4"],["7777000742","TINA GALVANIZADO 5"],["7777000743","TINA GALVANIZADO 6"],["7777000744","TINA GALVANIZADO 7"],["7777000745","TINA OVALADA 0"],["7777000746","TINA OVALADA 00"],["7777000747","TINA OVALADA 000"],["7777000748","TINA OVALADA 1"],["7777000749","TINA OVALADA 2"],["7777001047","TINER AMERICANO"],["7777001048","TINER ESTANDAR"],["718644081001","TINTA FUERTE NEGRA"],["054000751301","TOALLAS AZULES SCOTT"],["7506229027574","TOMA TELEFONICA ROYER 100"],["7777000938","TORNILLO Y TUERCA"],["7777001624","TORNILLOS"],["7777001915","TORTILLERA AZUL"],["030835405770","TRAMPA BLANCA PARA RATON"],["7506325101222","TRAMPA BOTE GRANDE EXTENCION"],["7506325102892","TRAMPA FLEXIBLE PARA FREGADERO"],["736640814287","TRAMPA FLEXIBLE PARA FREGADERO O LAVABO SOLVEX"],["660731444612","TRAMPA PARA RATON FOY"],["7506325101413","TRAMPA UNIVERSAL CON BOTE GRANDE"],["7777000728","TRAPEADOR"],["7777001896","TRES APAGADORES NEGRO ARTLITE"],["7502226553832","TRES CONTACTOS GRIS LINEA PRO"],["7503007072078","TROMPA CEBO PARA HORMIGAS"],["755625047632","TRUTOUGH 100FT 3PLY TB 58 GARDEN HOSE"],["755625047595","TRUTOUGH 50FT 3PLY TB 58 GARDEN HOSE"],["755625047618","TRUTOUGH 75FT 3PLY TB 58 GARDEN HOSE"],["7506153195677","TUBO AJUSTABLE PARA CORTINA DE BAÑO"],["7777001911","TUBO COBRE M 3 CUARTOS POR METRO"],["7777001069","TUBO DE COLADO 40CM"],["7777000307","TUBO DE MUFA 1.5 METROS"],["7777000306","TUBO DE MUFA 3 METROS"],["7777001884","TUBO GALVANIZADO DE MEDIA PULGADA (POR METRO) TAPON AZUL"],["7777001883","TUBO GALVANIZADO DE MEDIA PULGADA (TRAMO 6M) TAPON AZUL"],["7777000903","TUBO PARA CALENTADOR SOLAR"],["7777001463","TUBO PARA CLOSET POR METRO"],["7777001464","TUBO PARA CLOSET POR TRAMO"],["7777001071","TUBO PARA COLADO 15CM"],["7777001070","TUBO PARA COLADO 30CM"],["7506325101376","TUBO PARA CONTRA CANASTA DE PLASTICO"],["7503024404395","TUBO PARA REGADERA VIANTI"],["7777000310","TUBO ZAPA DE 1 PULGADA"],["7777000311","TUBO ZAPA DE 1´ UN CUARTO"],["7777000309","TUBO ZAPA DE 3 CUARTOS"],["7777000308","TUBO ZAPA DE MEDIA"],["7777001880","TUERCA 1-2"],["7777001671","TUERCA 3 8"],["7777001016","TUERCA CONICA DOBLE (GAS)"],["7777001010","TUERCA CONICA GIRATORIA (GAS)"],["7506325116127","TUERCA PARA CONTRACANASTA"],["7777001939","TURBO LITE GALON 4"],["791279130382","UNITROL"],["7777001977","VALVULA CHECK 1"],["7777000619","VALVULA CHECK DE 3 CUARTOS DICA"],["7777000962","VALVULA CHECK DE MEDIA DICA"],["7777001839","VALVULA CHECK M"],["7777001956","VALVULA CHECK VERTICAL 3-4 VIANTI"],["7506356300939","VALVULA DE ADMISION ELPRO"],["7777001686","VALVULA DE AGUJA 38 X 38"],["7501973737908","VALVULA DE CONTROL PARA GAS"],["7506356300892","VALVULA DE DESCARGA CON SAPO DE 2 ELPRO"],["032888145221","VALVULA DE INVIERNO B Y K"],["617852000302","VALVULA DE LLENADO 3 CUARTOS ROTOPLAST"],["617852000876","VALVULA DE LLENADO MEDIA ROTOPLAST"],["7777001971","VALVULA DE SERVICIO 3-4"],["7501973705723","VALVULA ESFERA 2 DICA"],["7501973705686","VALVULA ESFERA 3-4"],["7777001908","VALVULA ESFERA DICA 1´´"],["7502270440942","VALVULA EXPULSORA DE AIRE"],["710631917393","VALVULA PARA COLADERA"],["7777001922","VARILLA PARA FLOTADOR"],["7777000358","VARILLA TIERRA DE 1 METRO"],["7777001172","VASO DE PLASTICO PARA LICUADORA"],["7777000824","VENENO 3 CABEZAS"],["7777001935","VENENO ELIO"],["7502602220020","VENENO EXTER CHINCHE"],["7777001056","VENENO EXTER CUCARACHA"],["7777000003","VENENO FUMEXTER"],["7777001719","VENENO HORMIGA AZUL MORTAL"],["7502323090100","VENENO KILLMAX"],["7502241360101","VENENO MOSQUITOS VAPE"],["7898739340367","VENENO RODILON"],["7523175300896","VERNIER ANALOGO PLASTICO LATINTUL"],["7777001845","VIDRIO PARA SOLDAR"],["7777001833","VIGA 4 X 315"],["7777001723","VIGA NORMAL 2.60"],["7503021172891","X-TERMIN 4%"],["7777001954","YEE DOBLE 4 PVC"],["7777000108","YEE GALVANIZADA DE 1 PULGADA"],["7777000107","YEE GALVANIZADA DE 3 CUARTOS"],["7777000106","YEE GALVANIZADA DE MEDIA PULGADA"],["7777000596","YESO POR KILO"],["791279007431","ZAPATAS PARA MEDIDOR O MUELAS"]];
let missingPhotoButton=null,missingPhotoPanel=null,missingPhotoRows=[],missingPhotoState='',missingPhotoLimit=60,showSavedPhotos=false;
const missingPhotoKnownNow=new Set();
const pendingNormalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
function photoAlreadyAssigned(id,ctx){
 const official=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id);
 return !!(shared.has(id)||photos.has(id)||(ctx&&storedPhoto(ctx,id))||
  official?.photo||window.NAVARRO_ATLAS?.byCode?.[id]||window.NAVARRO_FOTOS_PAGINA?.[id]||
  window.NAVARRO_FOTOS_PLOMERIA_V47?.[id]||window.NAVARRO_FOTOS_TRUPER_V48?.[id]);
}
function availableMissingPhoto(id,ctx){
 if(!localReady||!pendingReady||pendingReadError||!ctx||!validCode(id)||photoAlreadyAssigned(id,ctx)||window.NAVARRO_CATALOGO_ACTIVO_V1?.inactive?.(id))return false;
 const p=window.NAVARRO_COTIZAR_DATOS_V3101?.get?.(id);
 if(p&&String(p.id)===id&&(p.photo||p.img))missingPhotoKnownNow.add(id);
 return !!p&&String(p.id)===id&&!p.photo&&!p.img;
}
function missingRowsNow(ctx){
 const c=window.NAVARRO_CATALOGO_V3083;
 if(!ctx||!c?.get)return [];
 // Incluye las altas confirmadas que llegaron después del listado base, nunca las provisionales.
 const candidates=new Map(missingPhotoSeed);
 for(const row of window.NAVARRO_NUEVOS_PRODUCTOS_V23?.listaParaFotos?.()||[]){
  if(Array.isArray(row)&&validCode(row[0])&&typeof row[1]==='string')candidates.set(row[0],row[1]);
 }
 return [...candidates].flatMap(([id,name])=>{
  if(missingPhotoKnownNow.has(id)||photoAlreadyAssigned(id,ctx)||window.NAVARRO_CATALOGO_ACTIVO_V1?.inactive?.(id))return [];
  const current=c.get(id);if(!current||String(current.id)!==id)return [];
  const data=window.NAVARRO_COTIZAR_DATOS_V3101?.get?.(id);if(current.photo||current.img||data?.photo||data?.img)return [];
  return [[id,current.name||name]];
 }).sort((a,b)=>a[1].localeCompare(b[1],'es-MX',{numeric:true})||a[0].localeCompare(b[0]));
}
function closeMissingPhotos(){if(missingPhotoPanel)missingPhotoPanel.hidden=true;}
function refreshPhotoMissing(force=false){
 if(!missingPhotoButton)return;
 const ctx=credentials();
 missingPhotoButton.hidden=!ctx;
 if(!ctx){closeMissingPhotos();return}
 if(!missingPhotoPanel||missingPhotoPanel.hidden)return;
 if(!localReady||!pendingReady||pendingReadError){missingPhotoRows=[];missingPhotoState='';renderMissingPhotos();return}
 const next=missingRowsNow(ctx);
 const signature=[...ownPhotoRows(ctx).map(x=>x.id+':'+(x.confirmed?'✓':'…')+':'+(x.lastIssue||'')),photoQueueNotice,sharedReady,photos.size,otherLocalPhotoCount(ctx),...next.map(x=>x[0]+':'+x[1])].join('|');
 if(!force&&signature===missingPhotoState)return;
 missingPhotoState=signature;missingPhotoRows=next;
 const group=missingPhotoPanel.querySelector('[data-pending-family]'),previous=group.value;
 const names=[...new Set([...missingPhotoSeed,...next].map(x=>pendingNormalize(x[1]).split(' ')[0]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es-MX'));
 const options=Array.from(group.options).slice(1).map(o=>o.value);
 if(options.join('|')!==names.join('|')){
  const first=group.options[0];group.replaceChildren(first);
  for(const name of names){const o=document.createElement('option');o.value=name;o.textContent=name;group.append(o)}
  group.value=names.includes(previous)?previous:'';
 }
 renderMissingPhotos();
}
// Local archive view: no upload, deletion, or change to the photo or its identity.
function savedPhotoRows(ctx){
 if(!ctx)return [];
 const records=new Map();
 for(const [id,url] of photos){
  if(!validCode(id))continue;
  records.set(id,{id,url,state:sharedReady&&shared.has(id)?'Foto anterior · hay imagen compartida, falta cotejar archivo':'Foto anterior · pendiente de cotejar'});
 }
 for(const entry of ownPhotoRows(ctx)){
  const official=!!entry.office;
  const state=entry.conflict?'Requiere revisar conflicto · guardada aquí':entry.reviewRequired?'Requiere revisión · guardada aquí':!entry.confirmed?'Guardada aquí · pendiente de sincronizar':official?'Recibida en Windows · publicación por comprobar':sharedReady&&entry.confirmedRev&&entry.confirmedRev===shared.get(entry.id)?'Respaldo confirmado · coincide con revisión compartida':'Respaldo confirmado · publicación por comprobar';
  records.set(entry.id,{id:entry.id,url:previewPending(ctx,entry.id),state});
 }
 return [...records.values()].map(row=>({...row,name:window.NAVARRO_CATALOGO_V3083?.get?.(row.id)?.name||window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(row.id)?.name||row.id})).sort((a,b)=>a.name.localeCompare(b.name,'es-MX',{numeric:true})||a.id.localeCompare(b.id));
}
function renderSavedPhotos(ctx,available,q){
 const rows=available?savedPhotoRows(ctx):[];
 const matches=rows.filter(r=>!q||pendingNormalize(r.name+' '+r.id).includes(q));
 missingPhotoPanel.querySelector('[data-pending-count]').textContent=available?rows.length+' fotos locales · '+matches.length+' en esta búsqueda':'Verificando fotos guardadas…';
 const root=missingPhotoPanel.querySelector('[data-pending-items]'),frag=document.createDocumentFragment();
 for(const r of matches.slice(0,missingPhotoLimit)){
  const item=document.createElement('article');item.className='nav-missing-photo-row nav-saved-photo-row';
  const img=document.createElement('img');img.alt='Foto guardada de '+r.name;img.loading='lazy';if(r.url)img.src=r.url;
  const info=document.createElement('div'),title=document.createElement('strong'),code=document.createElement('small'),status=document.createElement('small');
  title.textContent=r.name;code.textContent='Código '+r.id;status.textContent=r.state;info.append(title,code,status);item.append(img,info);frag.append(item);
 }
 root.replaceChildren(frag);
 const none=missingPhotoPanel.querySelector('[data-pending-empty]');none.hidden=!available||!!matches.length;none.textContent='No hay fotos locales en esta búsqueda.';
 missingPhotoPanel.querySelector('[data-pending-more]').hidden=matches.length<=missingPhotoLimit;
}
function renderMissingPhotos(){
 if(!missingPhotoPanel||missingPhotoPanel.hidden||!credentials())return;
 const ctx=credentials(),own=ownPhotoRows(ctx),saved=new Set([...photos.keys()].filter(validCode).concat(own.map(x=>x.id))),info=missingPhotoPanel.querySelector('[data-pending-info]');
 const available=localReady&&pendingReady&&!pendingReadError;
 info.textContent=available?('Fotos guardadas aquí: '+saved.size+' · '+own.filter(x=>!x.confirmed).length+' pendientes de sincronizar · '+own.filter(x=>x.confirmed).length+' respaldos confirmados. '+(sharedReady?'Servidor confirmado.':'Windows no confirmado: lista provisional. No repitas fotos ya guardadas.')+(photoQueueNotice?' '+photoQueueNotice:'')+(otherLocalPhotoCount(ctx)?' Hay '+otherLocalPhotoCount(ctx)+' respaldos de otra vinculación; se conservan.':'')):'Comprobando respaldo del dispositivo. '+(pendingReadError?'No se pudo leer; reintenta sin borrar datos.':'Espera antes de volver a tomar fotos.');
 const q=pendingNormalize(missingPhotoPanel.querySelector('[data-pending-search]').value).trim();
 const toggle=missingPhotoPanel.querySelector('[data-pending-saved]'),previous=available?[...photos.keys()].filter(id=>validCode(id)&&!storedPhoto(ctx,id)).length:0;
 toggle.textContent=showSavedPhotos?'Volver a fotos pendientes':'Ver fotos guardadas'+(available?' ('+saved.size+')':'');
 toggle.disabled=!available;toggle.setAttribute('aria-pressed',String(showSavedPhotos));
 if(available&&previous)info.textContent+=' · '+previous+' anteriores por cotejar.';
 missingPhotoPanel.querySelector('[data-pending-family]').hidden=showSavedPhotos;
 if(showSavedPhotos){renderSavedPhotos(ctx,available,q);return}
 const group=missingPhotoPanel.querySelector('[data-pending-family]').value;
 const rows=missingPhotoRows.filter(([id,name])=> (!group||pendingNormalize(name).split(' ')[0]===group)&&(!q||pendingNormalize(name+' '+id).includes(q)));
 missingPhotoPanel.querySelector('[data-pending-count]').textContent=available?missingPhotoRows.length+' por revisar · '+rows.length+' en esta selección':'Verificando fotos guardadas…';
 const root=missingPhotoPanel.querySelector('[data-pending-items]'),frag=document.createDocumentFragment();
 for(const [id,name] of rows.slice(0,missingPhotoLimit)){
  const row=document.createElement('article');row.className='nav-missing-photo-row';
  const info=document.createElement('div'),title=document.createElement('strong'),code=document.createElement('small');
  title.textContent=name;code.textContent='Código '+id;info.append(title,code);
  const b=document.createElement('button');b.type='button';b.className='nav-missing-photo-add';b.textContent='📷 Foto';b.dataset.id=id;b.dataset.nvMissing='1';
  row.append(info,b);frag.append(row);
 }
 root.replaceChildren(frag);
 const none=missingPhotoPanel.querySelector('[data-pending-empty]');none.hidden=!available||!!rows.length;none.textContent='No hay fichas pendientes en esta selección.';
 missingPhotoPanel.querySelector('[data-pending-more]').hidden=rows.length<=missingPhotoLimit;
}
function initPhotoMissing(){
 if(missingPhotoButton)return;
 const css=document.createElement('style');css.textContent=`
#nav-missing-photo-launch[hidden],#nav-missing-photo-panel[hidden],#nav-missing-photo-panel [hidden]{display:none!important}
#nav-missing-photo-launch{display:inline-block;box-sizing:border-box;width:calc(100% - 8px);max-width:470px;min-height:48px;margin:8px 4px;padding:10px;border:1px solid #b4d4c0;background:#205e40;color:white;border-radius:10px;font:800 16px system-ui;cursor:pointer}
#nav-missing-photo-panel{position:fixed;inset:0;z-index:2147483639;background:#09261ad8;display:grid;place-items:center;padding:10px;font:16px system-ui;color:#173c2b}
#nav-missing-photo-panel section{box-sizing:border-box;width:min(100%,640px);max-height:93dvh;overflow:auto;background:white;border-radius:16px;padding:14px;overscroll-behavior:contain}
#nav-missing-photo-panel h2{font-size:21px;margin:0}#nav-missing-photo-panel p{margin:7px 0;line-height:1.4}
#nav-missing-photo-panel button{min-height:43px;border:1px solid #b9cfc0;background:#eef6f0;border-radius:9px;color:#18553a;padding:8px 12px;font:750 15px system-ui;cursor:pointer}
#nav-missing-photo-panel .nav-missing-photo-head{position:sticky;top:-14px;background:white;z-index:1;padding:12px 0 6px;border-bottom:1px solid #dde9de}
#nav-missing-photo-panel .nav-missing-photo-title{display:flex;justify-content:space-between;gap:8px;align-items:center}
#nav-missing-photo-panel input,#nav-missing-photo-panel select{box-sizing:border-box;display:block;width:100%;min-height:44px;margin:7px 0;padding:8px;border:1px solid #a9c2b2;border-radius:9px;background:#fff;color:#183d2b;font:16px system-ui}
#nav-missing-photo-panel .nav-missing-photo-row{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #e7ece7}
#nav-missing-photo-panel .nav-missing-photo-row strong{font-size:15px;line-height:1.3;overflow-wrap:anywhere}
#nav-missing-photo-panel .nav-missing-photo-row small{display:block;color:#64756c;margin-top:4px;font-size:13px}
#nav-missing-photo-panel .nav-missing-photo-add{background:#205e40;color:#fff;border-color:#205e40;flex:0 0 auto}
#nav-missing-photo-panel [data-pending-more]{width:100%;margin:10px 0}
#nav-missing-photo-panel .nav-saved-photo-row{justify-content:flex-start;align-items:center;}
#nav-missing-photo-panel .nav-saved-photo-row img{width:74px;height:74px;object-fit:contain;border:1px solid #dce7df;border-radius:8px;background:white;flex:0 0 auto;}
#nav-missing-photo-panel [data-pending-saved]{margin-top:5px;background:#205e40;color:white;}
`;document.head.append(css);
 const launch=document.createElement('button');launch.id='nav-missing-photo-launch';launch.type='button';launch.hidden=true;launch.textContent='📷 Fotos pendientes';syncButton.after(launch);missingPhotoButton=launch;
 const panel=document.createElement('div');panel.id='nav-missing-photo-panel';panel.hidden=true;
 panel.innerHTML='<section role="dialog" aria-labelledby="nav-missing-photo-title"><div class="nav-missing-photo-head"><div class="nav-missing-photo-title"><h2 id="nav-missing-photo-title">Fotos pendientes</h2><button type="button" data-pending-close>Cerrar</button></div><p>Elige una ficha y usa la misma cámara, galería o buscador de fotos. Las fichas con una imagen guardada salen de la lista.</p><input type="search" data-pending-search placeholder="Nombre o código" aria-label="Buscar en fotos pendientes"><select data-pending-family aria-label="Familia"><option value="">Todas las familias</option></select><p data-pending-info role="status"></p><button type="button" data-pending-recheck>Comprobar fotos guardadas</button> <button type="button" data-pending-sync>Sincronizar ahora</button> <button type="button" data-pending-saved aria-pressed="false">Ver fotos guardadas</button><p data-pending-count role="status"></p></div><div data-pending-items></div><p data-pending-empty hidden></p><button type="button" data-pending-more hidden>Ver más</button><p><small>Una foto guardada sin conexión permanece pendiente de sincronizar desde el sistema de fotos habitual.</small></p></section>';
 document.body.append(panel);missingPhotoPanel=panel;
 const group=panel.querySelector('[data-pending-family]'),names=[...new Set(missingPhotoSeed.map(x=>pendingNormalize(x[1]).split(' ')[0]))].sort((a,b)=>a.localeCompare(b,'es-MX'));
 for(const name of names){const o=document.createElement('option');o.value=name;o.textContent=name;group.append(o)}
 launch.addEventListener('click',()=>{
  if(!credentials())return;
  missingPhotoLimit=60;showSavedPhotos=false;missingPhotoPanel.hidden=false;refreshPhotoMissing(true);void loadPending().then(()=>syncCards()).catch(()=>{});
 });
 panel.querySelector('[data-pending-search]').addEventListener('input',()=>{missingPhotoLimit=60;renderMissingPhotos()});
 group.addEventListener('change',()=>{missingPhotoLimit=60;renderMissingPhotos()});
 panel.addEventListener('click',e=>{
  if(e.target===panel||e.target.closest('[data-pending-close]')){closeMissingPhotos();return}
  if(e.target.closest('[data-pending-recheck]')){void Promise.allSettled([bootPhotos(),loadPending(),refreshShared()]).then(()=>{refreshPhotoMissing(true);schedulePhotoQueue()});return}
  if(e.target.closest('[data-pending-sync]')){void syncLocalPhotos();return}
  if(e.target.closest('[data-pending-saved]')){if(localReady&&pendingReady&&!pendingReadError&&credentials()){showSavedPhotos=!showSavedPhotos;missingPhotoLimit=60;renderMissingPhotos();}return}
  if(e.target.closest('[data-pending-more]')){missingPhotoLimit+=60;renderMissingPhotos();return}
  const b=e.target.closest('.nav-missing-photo-add');if(!b)return;
  const c=credentials(),id=b.dataset.id;
  // Recheck immediately before opening the same product photo dialog; never add to the cart.
  if(!availableMissingPhoto(id,c)){refreshPhotoMissing(true);toast('Esta ficha ya tiene imagen o no está disponible.');return}
  b.dataset.mode=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.uid?'official':'add';
  if(!openCardPhoto(b))toast('No se pudo abrir esta ficha. Comprueba tu caja.');
 });
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&(!photoMenu||photoMenu.hidden)){e.stopPropagation();closeMissingPhotos();launch.focus()}});
 refreshPhotoMissing();
}

function init(){const style=document.createElement('style');style.textContent='.nav-v40-camera{position:absolute;right:7px;top:7px;z-index:9;border:1px solid #cbd8e8;background:white;border-radius:9px;width:38px;height:38px;font-size:20px;cursor:pointer}.nav-v40-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fff;z-index:5;pointer-events:none}.product-visual:has(.nav-v40-photo) .product-cat{z-index:6;position:relative}.product-visual{position:relative}';document.head.append(style);syncButton=document.createElement('button');syncButton.type='button';syncButton.hidden=true;syncButton.style.cssText='margin:8px 4px;padding:10px;border:1px solid #b6d2bd;background:#eff8f1;color:#176a45;border-radius:9px;font:700 13px system-ui';syncStatus=document.createElement('p');syncStatus.hidden=true;syncStatus.style.cssText='margin:4px;font:12px system-ui;color:#526857';const anchor=document.getElementById('nv3106-diagnostico')||document.getElementById('filters');if(anchor)anchor.after(syncButton,syncStatus);else document.body.append(syncButton,syncStatus);syncButton.onclick=()=>void syncLocalPhotos();initPhotoMissing();const cards=document.getElementById('products');if(cards)new MutationObserver(()=>{syncCards()}).observe(cards,{childList:true});syncCards();bootPhotos();void loadPending().then(()=>{syncCards();schedulePhotoQueue()}).catch(()=>{});void refreshShared();window.addEventListener('navarro:catalogo-altas-v3083',syncCards);window.addEventListener('navarro:stock-refresh',syncCards);
window.addEventListener('navarro:puente-estado',updateCameraAccess);window.addEventListener('storage',updateCameraAccess);
window.addEventListener('navarro:catalogo-altas-v3083',()=>refreshPhotoMissing());
window.addEventListener('navarro:catalogo-disponibilidad',()=>refreshPhotoMissing());
window.addEventListener('online',()=>{updateCameraAccess();void refreshShared();schedulePhotoQueue()});window.addEventListener('pageshow',()=>{updateCameraAccess();void loadPending().then(syncCards).catch(()=>{});void refreshShared();schedulePhotoQueue()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){updateCameraAccess();void loadPending().then(syncCards).catch(()=>{});void refreshShared();schedulePhotoQueue()}});
setInterval(()=>{if(!document.hidden)updateCameraAccess()},2200);
setInterval(()=>{if(!document.hidden&&navigator.onLine!==false){void refreshShared();schedulePhotoQueue()}},15000)}
function photoSyncState(){
 const ctx=credentials();if(!ctx)return null;
 if(!localReady||!pendingReady||pendingReadError)return {listo:false};
 const own=ownPhotoRows(ctx),owned=new Set(own.map(p=>p.id)),queued=own.filter(p=>!p.confirmed);
 const legacy=[...photos.keys()].filter(id=>validCode(id)&&!owned.has(id)&&!(sharedReady&&shared.has(id)));
 return {listo:true,pendientes:queued.length,revision:queued.filter(p=>p.conflict||p.reviewRequired).length,anteriores:legacy.length,anterioresPorVerificar:!sharedReady,confirmados:own.filter(p=>p.confirmed).length,sincronizando:!!(syncing||writing||photoQueueRunning)};
}
window.NAVARRO_FOTOS_COMPARTIDAS_V3141=Object.freeze({estadoSincronizacion:photoSyncState,get:sharedPhoto,recargar:refreshShared,cajaFoto:()=>credentials()?.box||null,estado:()=>({listo:sharedReady,total:shared.size,locales:photos.size,guardadas:ownPhotoRows(credentials()).length,pendientes:ownPhotoRows(credentials()).filter(p=>!p.confirmed).length,respaldosConfirmados:ownPhotoRows(credentials()).filter(p=>p.confirmed).length,localListo:localReady&&pendingReady&&!pendingReadError,error:lastError,ultimaConsulta:lastSuccess,build:3143})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
