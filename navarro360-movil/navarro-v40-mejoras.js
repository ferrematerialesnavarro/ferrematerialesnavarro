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
function updateStatus(){if(!syncButton)return;const ctx=credentials(),auth=!!ctx,queued=auth?[...pendingPhotos.values()].filter(p=>p.key===qKey(ctx,p.id)):[],pending=[...photos.keys()].filter(id=>validCode(id)&&!shared.has(id)&&!window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.uid);syncButton.hidden=!auth;syncStatus.hidden=!auth&&!window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.();syncButton.disabled=syncing||writing||!localReady;syncButton.textContent='Sincronizar fotos guardadas'+(pending.length?' ('+pending.length+')':'');syncStatus.textContent=queued.length?(queued.length+' foto(s) guardadas en este dispositivo · '+(queued.some(x=>x.conflict)?'Revisa las fichas con cambios de otra caja.':photoQueueNotice||'Pendientes de compartir automáticamente.')):!auth?'Fotos: caja pendiente de reconocimiento. Comprueba el estado de conexión.':syncing?'Compartiendo fotografías…':lastError?'Fotos: '+lastError:!localReady?'Consultando fotos de este equipo…':sharedReady?'Fotos compartidas: '+shared.size+' · '+pending.length+' locales pendientes':'Fotos compartidas: pendiente de comprobar';}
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
 }}if(onlyMissing&&expected)throw Error('Ya existe una fotografía compartida. No se sustituyó.');let photo=await asData(blob);if(photo.length>350000||!photo.startsWith('data:image/jpeg;base64,'))photo=await asData(await compress(blob));if(photo.length>350000)throw Error('Fotografía demasiado grande. Elige otra imagen.');const now=credentials();if(!now||now.d.deviceId!==c.d.deviceId||now.p.token!==c.p.token||(pending&&!pending.active()))throw Error('Cambió la caja o la foto pendiente.');const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(SHARED_URL,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+c.p.token,'Content-Type':'application/json'},body:JSON.stringify({...c.d,action:'set',code:id,expected,photo}),signal:AbortSignal.timeout(30000)});let x;try{x=await res.json()}catch{}if(!res.ok||x?.ok!==true||x.code!==id||!validRev(x.rev))throw Error((x?.error||'No se confirmó la fotografía')+' (HTTP '+res.status+')');shared.set(id,x.rev);try{localStorage.setItem(CACHE,JSON.stringify([...shared]))}catch{}syncCards();window.dispatchEvent(new Event('navarro:fotos-compartidas-v3141'));if(!await refreshShared()||shared.get(id)!==x.rev)throw Error('Windows aceptó la foto, pero la lectura posterior no está confirmada. No vuelvas a tomarla; comprueba la conexión.');const image=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(sharedPhoto(id),{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(18000)});if(!image.ok||!/^image\/jpeg\b/i.test(image.headers.get('content-type')||''))throw Error('La foto está registrada, pero su descarga no se confirmó (HTTP '+image.status+'). Comprueba la conexión.');return true}finally{writing=false;updateStatus()}}
try{acceptShared(JSON.parse(localStorage.getItem(CACHE)||'[]'))}catch{}
let query='';
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('navarro360-fotos-personales-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function toast(s){const node=document.getElementById('toast');if(node){node.textContent=s;node.classList.add('show');setTimeout(()=>node.classList.remove('show'),3200)}else console.info(s)}
async function bootPhotos(){try{const d=await db();await new Promise(done=>{const tx=d.transaction('photos');const r=tx.objectStore('photos').openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(c.value instanceof Blob)photos.set(String(c.key),URL.createObjectURL(c.value));c.continue()}};tx.oncomplete=done;tx.onerror=done});d.close();syncCards()}catch(e){console.warn('NAVARRO 360: fotos locales no disponibles',e);lastError='No se pudieron leer las fotos locales.'}finally{localReady=true;updateStatus()}}

const pendingPhotos=new Map(),pendingPreview=new Map();
let photoQueueRunning=false,photoQueueTimer=0,photoQueueAgain=false,photoQueueNotice='';
const qKey=(c,id)=>JSON.stringify([c.box,c.d.deviceId,id]);
const typed=blob=>blob instanceof Blob&&blob.type==='image/jpeg'&&blob.size>0&&blob.size<=360000;
function sameBytes(a,b){if(a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);return x.every((v,i)=>v===y[i]);}
function photoConflict(message){return Object.assign(Error(message),{photoConflict:true});}
function queueDb(){return new Promise((resolve,reject)=>{
 const req=indexedDB.open('navarro360-fotos-pendientes-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'key'});
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('No se pudo abrir el respaldo de fotos.'));
});}
async function readQueue(){
 const d=await queueDb();
 try{return await new Promise((ok,no)=>{const rq=d.transaction('photos').objectStore('photos').getAll();rq.onsuccess=()=>ok(rq.result);rq.onerror=()=>no(rq.error);});}
 finally{d.close();}
}
async function writeQueue(entry,prior=null){
 const d=await queueDb();
 try{return await new Promise((ok,no)=>{
  const tx=d.transaction('photos','readwrite'),table=tx.objectStore('photos');let changed=false;
  tx.oncomplete=()=>ok(changed);tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error||Error('Respaldo cancelado.'));
  if(!prior){table.put(entry);changed=true;return;}
  const rq=table.get(prior.key);rq.onsuccess=()=>{if(rq.result?.requestId!==prior.requestId)return;if(entry)table.put(entry);else table.delete(prior.key);changed=true;};
 });}finally{d.close();}
}
function previewPending(c,id){
 if(!c)return '';
 const key=qKey(c,id),entry=pendingPhotos.get(key),old=pendingPreview.get(key);
 if(!entry||!typed(entry.blob))return '';
 if(old?.blob===entry.blob||old?.requestId===entry.requestId)return old?.url||'';
 if(old)URL.revokeObjectURL(old.url);
 const url=URL.createObjectURL(entry.blob);pendingPreview.set(key,{requestId:entry.requestId,blob:entry.blob,url});return url;
}
async function loadPending(){
 const rows=await readQueue();
 pendingPhotos.clear();
 for(const r of rows){if(r&&typeof r.key==='string'&&validCode(r.id)&&typed(r.blob))pendingPhotos.set(r.key,r);}
 for(const [key,p] of pendingPreview){if(pendingPhotos.get(key)?.requestId!==p.requestId){URL.revokeObjectURL(p.url);pendingPreview.delete(key);}}
}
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
async function sendPendingPhotos(){
 if(photoQueueRunning||writing||syncing||document.hidden||navigator.onLine===false)return;
 const c=credentials();if(!c)return;
 const owner=()=>{const n=credentials();return !!n&&n.box===c.box&&n.d.deviceId===c.d.deviceId&&n.d.deviceToken===c.d.deviceToken&&n.p.token===c.p.token&&n.p.url===c.p.url;};
 photoQueueRunning=true;
 let done=0,publishPending=0;
 try{
  await loadPending();
  for(const entry of [...pendingPhotos.values()]){
   if(entry.key!==qKey(c,entry.id)||entry.conflict)continue;
   if(!owner()||document.hidden||navigator.onLine===false)break;
   const active=()=>owner()&&pendingPhotos.get(entry.key)?.requestId===entry.requestId;
   if(!active())continue;
   try{
    const product=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(entry.id);
    const official=!!product?.uid;
    if(!official&&entry.office){photoQueueNotice='Esperando que vuelva a cargar la ficha original.';continue;}
    if(official!==entry.office||entry.office&&product.updatedAt!==entry.version)throw photoConflict('La ficha cambió desde que guardaste esta foto.');
    if(entry.office){
     const save=window.NAVARRO_EDITOR_V25?.guardarFotoDirecta;
     if(!save)break;
     // The editor/Windows validates the exact product version on every replay.
     const result=await save(entry.id,entry.blob,entry.version,active);
     if(!result.published)publishPending++;
    }else await sendPhoto(entry.id,entry.blob,false,{base:entry.rev,active});
    if(await writeQueue(null,entry))done++;
    await loadPending();
   }catch(err){
    if(err?.photoConflict){
     await writeQueue({...entry,conflict:true},entry);
     await loadPending();
     continue;
    }
    if(!active())continue;
    photoQueueNotice='Esperando conexión para compartir.';
    break;
   }
  }
 }catch{photoQueueNotice='No se pudo leer el respaldo de fotos.';}
 finally{
  photoQueueRunning=false;syncCards();
  if(done)toast(publishPending?'✓ Fotos recibidas en Windows. Alguna publicación sigue pendiente.':'✓ Fotos sincronizadas.');
  if(photoQueueAgain){photoQueueAgain=false;schedulePhotoQueue();}
 }
}

function compress(file,edge=640,quality=.8){return new Promise((ok,no)=>{if(!file||!file.type.startsWith('image/'))return no(Error('Selecciona una imagen'));const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(url);const scale=Math.min(1,edge/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));const ctx=c.getContext('2d');if(!ctx)return no(Error('No fue posible procesar la imagen'));ctx.drawImage(im,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(Error('No se pudo comprimir la foto')),'image/jpeg',quality)};im.onerror=()=>{URL.revokeObjectURL(url);no(Error('No se pudo abrir la foto'))};im.src=url})}
// Photo choices belong to the exact card that opened the menu. Browsing never saves.
let photoMenu=null,photoSession=null,lastCameraAccess=null;
function mayEdit(inquiry){
 return inquiry&&validCode(inquiry.id)&&!!credentials()&&
  (!!window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(inquiry.id)?.uid===inquiry.official);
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
 const s={id:b.dataset.id,official:b.dataset.mode==='official',opener:b};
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
function syncCards(){const host=document.getElementById('products');if(!host)return;const ctx=credentials(),authorized=!!ctx;lastCameraAccess=authorized;for(const card of host.querySelectorAll('article[data-card]')){const id=card.getAttribute('data-card'),visual=card.querySelector('.product-visual');if(!validCode(id)||!visual)continue;const official=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id);const isNew=!!official?.uid;const local=photos.get(id);const remote=isNew?'':sharedPhoto(id);const staged=previewPending(ctx,id);const saved=staged||(isNew?null:(remote||local));if(staged)card.dataset.nvPhotoPending='true';else delete card.dataset.nvPhotoPending;const sprite=visual.querySelector('.product-sprite');let img=visual.querySelector('.nav-v40-photo');if(saved){if(!img){img=document.createElement('img');img.className='nav-v40-photo';img.alt='Fotografía del producto';visual.prepend(img)}if(img.src!==saved)img.src=saved}else if(img)img.remove();let btn=visual.querySelector('.nav-v40-camera');let share=card.querySelector('[data-nv3141-share]');if(authorized&&!staged&&local&&(!remote||isNew)){if(!share){share=document.createElement('button');share.type='button';share.dataset.nv3141Share=id;share.textContent=isNew?'Recuperar foto guardada':'Compartir foto guardada';share.style.cssText='border:1px solid #b6d2bd;background:#eff8f1;color:#176a45;border-radius:8px;padding:7px;font:700 12px system-ui;margin:4px';(card.querySelector('.product-info')||card).append(share)}}else if(share)share.remove();if(!authorized){if(btn)btn.remove();continue}if(!btn){btn=document.createElement('button');btn.type='button';btn.className='nav-v40-camera';visual.append(btn)}if(btn.textContent!=='📷')btn.textContent='📷';btn.title=staged?(pendingPhotos.get(qKey(ctx,id))?.conflict?'Foto guardada aquí: otra caja modificó la ficha':'Foto pendiente de sincronizar'):(saved||isNew?'Cambiar fotografía oficial':'Tomar o elegir fotografía compartida');btn.setAttribute('aria-label',btn.title);btn.dataset.id=id;btn.dataset.mode=isNew?'official':'add'}
filterCards();updateStatus()}
function updateCameraAccess(){if(lastCameraAccess!==!!credentials())syncCards();else updateStatus()}
function filterCards(){const host=document.getElementById('products');if(!host)return;const words=normalize(query).trim().split(/\s+/).filter(Boolean);for(const card of host.querySelectorAll('article[data-card]')){const hay=normalize(card.textContent+' '+card.dataset.card);card.hidden=!!words.length&&!words.every(w=>hay.includes(w))}}
function syncSearch(){const panel=document.getElementById('plumbing-panel');if(!panel)return;const material=panel.querySelector('[data-pl-nav="material"].is-selected');let field=panel.querySelector('#nav-v40-subsearch');if(!material){if(field)field.parentElement.remove();query='';return}if(!field){const wrap=document.createElement('div');wrap.className='nav-v40-subsearch-wrap';field=document.createElement('input');field.id='nav-v40-subsearch';field.type='search';field.inputMode='search';field.placeholder='Buscar por nombre, código o medida';field.setAttribute('aria-label','Buscar dentro de esta subcategoría');const label=document.createElement('label');label.htmlFor=field.id;label.textContent='🔎 Buscar en esta subcategoría';wrap.append(label,field);panel.appendChild(wrap)}if(field.value!==query)field.value=query;filterCards()}
document.addEventListener('input',e=>{if(e.target.id==='nav-v40-subsearch'){query=e.target.value;filterCards()}},true);
document.addEventListener('click',e=>{const share=e.target.closest('[data-nv3141-share]');if(share){e.preventDefault();e.stopImmediatePropagation();if(!credentials()||writing||share.disabled)return;share.disabled=true;void(async()=>{try{const id=share.dataset.nv3141Share,blob=await readLocal(id);if(!(blob instanceof Blob))throw Error('No se encontró la fotografía local.');if(window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.uid){if(!window.NAVARRO_EDITOR_V25?.recuperarFoto?.(id,blob))throw Error('No se pudo abrir el editor de fotos.');return}await sendPhoto(id,blob,true);toast('✓ Fotografía compartida para todas las cajas.')}catch(e){alert(e.message)}finally{share.disabled=false}})();return}const b=e.target.closest('.nav-v40-camera');if(b){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(!openCardPhoto(b)&&credentials())toast('No se pudo abrir la foto de esta ficha.');return}if(e.target.closest('[data-pl-nav],[data-pl-reset],[data-pl-back]')){query='';const f=document.getElementById('nav-v40-subsearch');if(f)f.value=''}},true);
async function syncLocalPhotos(){
 if(photoQueueRunning||syncing||writing||!credentials())return;
 syncing=true;updateStatus();
 let count=0,failed=0,firstError='';
 try{
  if(!await refreshShared())throw Error(lastError||'No responde el servidor de fotos');
  const owner=credentials();if(!owner)return;
  const ids=[...photos.keys()].filter(id=>validCode(id)&&!shared.has(id)&&!pendingPhotos.has(qKey(owner,id))&&!window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.uid&&window.NAVARRO_CATALOGO_V3083?.get?.(id));
  if(!ids.length){toast('No hay fotos originales pendientes. Si la foto pertenece a un alta nueva, abre su tarjeta y pulsa Recuperar foto guardada.');return}
  if(!confirm('¿Compartir '+ids.length+' fotos de este equipo? No se sustituirán fotos compartidas de otras cajas.'))return;
  for(const id of ids){if(!credentials()||navigator.onLine===false)break;try{const blob=await readLocal(id);if(!(blob instanceof Blob))throw Error('Foto local no encontrada');await sendPhoto(id,blob,true);count++}catch(e){failed++;firstError ||= id+': '+e.message;}}
  alert('Fotos confirmadas: '+count+'.'+(failed?' Pendientes: '+failed+'. '+firstError:'')+' Las fotos locales se conservaron.');
 }catch(e){alert(e.message)}finally{syncing=false;updateStatus()}
}
function init(){const style=document.createElement('style');style.textContent='.nav-v40-camera{position:absolute;right:7px;top:7px;z-index:9;border:1px solid #cbd8e8;background:white;border-radius:9px;width:38px;height:38px;font-size:20px;cursor:pointer}.nav-v40-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fff;z-index:5;pointer-events:none}.product-visual:has(.nav-v40-photo) .product-cat{z-index:6;position:relative}.product-visual{position:relative}.nav-v40-subsearch-wrap{background:white;border:1px solid #dce5ef;border-radius:12px;padding:12px;margin:13px 0}.nav-v40-subsearch-wrap label{display:block;font-weight:750;font-size:13px;margin-bottom:6px}.nav-v40-subsearch-wrap input{font-size:16px;width:100%;min-height:46px;padding:9px;border:1px solid #bacbde;border-radius:10px}';document.head.append(style);syncButton=document.createElement('button');syncButton.type='button';syncButton.hidden=true;syncButton.style.cssText='margin:8px 4px;padding:10px;border:1px solid #b6d2bd;background:#eff8f1;color:#176a45;border-radius:9px;font:700 13px system-ui';syncStatus=document.createElement('p');syncStatus.hidden=true;syncStatus.style.cssText='margin:4px;font:12px system-ui;color:#526857';const anchor=document.getElementById('nv3106-diagnostico')||document.getElementById('filters');if(anchor)anchor.after(syncButton,syncStatus);else document.body.append(syncButton,syncStatus);syncButton.onclick=()=>void syncLocalPhotos();const cards=document.getElementById('products');const nav=document.getElementById('plumbing-panel');if(cards)new MutationObserver(()=>{syncCards()}).observe(cards,{childList:true});if(nav)new MutationObserver(()=>{syncSearch()}).observe(nav,{childList:true,subtree:false});syncCards();syncSearch();bootPhotos();void loadPending().then(()=>{syncCards();schedulePhotoQueue()}).catch(()=>{});void refreshShared();window.addEventListener('navarro:catalogo-altas-v3083',syncCards);window.addEventListener('navarro:stock-refresh',syncCards);
window.addEventListener('navarro:puente-estado',updateCameraAccess);window.addEventListener('storage',updateCameraAccess);
window.addEventListener('online',()=>{updateCameraAccess();void refreshShared();schedulePhotoQueue()});window.addEventListener('pageshow',()=>{updateCameraAccess();void refreshShared();schedulePhotoQueue()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){updateCameraAccess();void refreshShared();schedulePhotoQueue()}});
setInterval(()=>{if(!document.hidden)updateCameraAccess()},2200);
setInterval(()=>{if(!document.hidden&&navigator.onLine!==false){void refreshShared();schedulePhotoQueue()}},15000)}
window.NAVARRO_FOTOS_COMPARTIDAS_V3141=Object.freeze({get:sharedPhoto,recargar:refreshShared,cajaFoto:()=>credentials()?.box||null,estado:()=>({listo:sharedReady,total:shared.size,locales:photos.size,error:lastError,ultimaConsulta:lastSuccess,build:3143})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
