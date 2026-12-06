/* NAVARRO 360: copia consultable sin red, separada de ventas y almacenamiento del carrito. */
(function(){
'use strict';
if(!window.indexedDB||!window.NAVARRO_CATALOGO_LECTURA_V3076)return;
let timer,writing=false,again=false;
function save(){
 if(writing){again=true;return}if(!navigator.onLine)return;
 writing=true;
 let rows;try{rows=window.NAVARRO_CATALOGO_LECTURA_V3076.snapshot().filter(r=>Array.isArray(r)&&/^\d{5,30}$/.test(r[0])&&typeof r[1]==='string'&&r[1].length>0&&Number.isSafeInteger(r[2])&&r[2]>=0)}catch{writing=false;return}
 if(rows.length<1000){writing=false;return} // No reemplazar la última copia por una carga incompleta.
 const done=()=>{writing=false;if(again){again=false;schedule()}};
 try{
 const request=indexedDB.open('navarro-catalogo-lectura-v3076',1);
 request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('snapshots'))request.result.createObjectStore('snapshots')};
 request.onerror=done;request.onblocked=done;
 request.onsuccess=()=>{const db=request.result;
 try{const tx=db.transaction('snapshots','readwrite');
  tx.objectStore('snapshots').put({v:1,savedAt:new Date().toISOString(),rows},'public');
  tx.oncomplete=tx.onabort=()=>{db.close();done()};
 }catch{db.close();done()}};
 }catch{done()}
}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>{if(document.hidden){again=true;return}if(typeof requestIdleCallback==='function')requestIdleCallback(save,{timeout:5000});else save()},2500)}
window.addEventListener('navarro:catalogo-cambio',schedule);window.addEventListener('online',schedule);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&again){again=false;schedule()}});
schedule();
})();