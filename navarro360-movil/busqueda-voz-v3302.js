/* NAVARRO 360 · búsqueda por voz: solo inicia por toque y no ejecuta acciones comerciales. */
(()=>{
'use strict';
const pairs=[['search-mobile','nv3302-voice-mobile','nv3302-voice-status-mobile'],['search','nv3302-voice-desktop','nv3302-voice-status-desktop']];
let active=null,serial=0,hintTimer=0;
const $=id=>document.getElementById(id);
const getRecognition=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
function status(id,msg,delay=0){
 const el=$(id);if(!el)return;
 clearTimeout(hintTimer);
 el.hidden=false;el.textContent=msg;
 if(delay)hintTimer=setTimeout(()=>{el.hidden=true;el.textContent='';},delay);
}
function hide(id){const el=$(id);if(el){el.hidden=true;el.textContent='';}clearTimeout(hintTimer);}
function setButton(id,recording){const btn=$(id);if(!btn)return;btn.setAttribute('aria-pressed',String(recording));btn.setAttribute('aria-label',recording?'Detener búsqueda por voz':'Buscar por voz');btn.title=recording?'Detener dictado':'Buscar por voz';}
function cancel({quiet=true}={}){
 const state=active;if(!state)return;
 active=null;serial++;clearTimeout(state.timer);setButton(state.buttonId,false);
 // Ignore events from the canceled session, including any late transcript.
 try{state.rec.abort();}catch{}
 if(quiet)hide(state.statusId);
}
function finish(state,message=''){
 if(active!==state)return;
 clearTimeout(state.timer);active=null;setButton(state.buttonId,false);
 if(message)status(state.statusId,message,6000);else hide(state.statusId);
}
function queryText(value){
 let s=String(value||'').trim().replace(/\s+/g,' ').replace(/[.!?¡¿]+$/,'').trim();
 // The existing search engine handles measures, synonyms and spelling. Only join literal spelled acronyms and uninterrupted digit groups.
 for(const [pattern,replacement] of [[/\bc\s+p\s+v\s+c\b/ig,'CPVC'],[/\bp\s+v\s+c\b/ig,'PVC'],[/\bp\s+p\s+r\b/ig,'PPR']])s=s.replace(pattern,replacement);
 if(/^\d(?:[ ]?\d){4,29}$/.test(s))s=s.replace(/ /g,'');
 return s.slice(0,180);
}
function fallback(field,statusId){
 status(statusId,'Este navegador no tiene dictado directo. Usa el micrófono del teclado o abre la página en Safari/Chrome.',7000);
 try{field.focus({preventScroll:true});}catch{field.focus();}
}
function listen(field,buttonId,statusId){
 if(active&&active.field===field){
   const state=active;status(statusId,'Procesando…');setButton(buttonId,false);
   try{state.rec.stop();}catch{finish(state,'No se obtuvo voz. Intenta de nuevo.');}
   clearTimeout(state.timer);state.timer=setTimeout(()=>{if(active===state){cancel({quiet:false});status(statusId,'No se obtuvo voz. Intenta nuevamente.',4500);}},3500);
   return;
 }
 if(active)cancel();
 const Recognition=getRecognition();
 if(typeof Recognition!=='function'){fallback(field,statusId);return;}
 let rec;
 try{rec=new Recognition();}catch{fallback(field,statusId);return;}
 const state={rec,field,buttonId,statusId,timer:0,token:++serial};
 active=state;
 rec.lang='es-MX';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
 // No recording or audio upload by NAVARRO; browser recognition service handles dictated text.
 rec.onstart=()=>{if(active===state)status(statusId,'Escuchando… di el nombre o código del producto.');};
 rec.onresult=e=>{
  if(active!==state||state.token!==serial)return;
  const results=e.results||[];let text='';
  for(let i=e.resultIndex||0;i<results.length;i++){const row=results[i];if(row&&row.isFinal!==false&&row[0])text+=' '+row[0].transcript;}
  const query=queryText(text);if(!query)return;
  // Complete before dispatch so other input consumers see ordinary typing, never a scanner Enter or click.
  finish(state);field.value=query;
  field.dispatchEvent(new Event('input',{bubbles:true}));
  if(document.activeElement===field)field.blur();
  try{rec.stop();}catch{}
 };
 rec.onerror=e=>{
  if(active!==state)return;
  const msg={
   'not-allowed':'Micrófono no permitido. Revisa el permiso de micrófono y Siri/Dictado, o escribe el producto.',
   'service-not-allowed':'Dictado no disponible en esta app. Prueba en Safari o usa el micrófono del teclado.',
   'audio-capture':'No se encontró un micrófono disponible. Puedes seguir escribiendo.',
   'no-speech':'No escuché el producto. Presiona el micrófono e intenta otra vez.',
   'network':'El reconocimiento de voz necesita conexión. Sigue buscando con teclado o escáner.',
   'language-not-supported':'Dictado en español no disponible en este dispositivo.',
   'aborted':'Dictado cancelado.'
  }[e.error]||'No se pudo activar el dictado. Prueba en Safari o usa el teclado.';
  finish(state,msg);
 };
 rec.onend=()=>{if(active===state)finish(state,'No se obtuvo voz. Intenta nuevamente.');};
 setButton(buttonId,true);status(statusId,'Activando micrófono…');
 // No long-lived or repeated recording. User taps again to stop, timeout aborts automatically.
 state.timer=setTimeout(()=>{if(active===state){cancel({quiet:false});status(statusId,'Se terminó el tiempo de dictado. Presiona para intentar otra vez.',5000);}},15000);
 try{rec.start();}catch{finish(state,'No se pudo activar el micrófono. Usa Safari o el teclado.');}
}
for(const [inputId,buttonId,statusId] of pairs){
 const field=$(inputId),btn=$(buttonId);if(!field||!btn)continue;
 btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();listen(field,buttonId,statusId);});
 field.addEventListener('input',()=>{if(active)cancel();});
}
// Camera, photo, cart, menu, manual click, or leaving app always stop voice.
document.addEventListener('pointerdown',e=>{if(active&&!e.target.closest('.nv3302-voice'))cancel();},{capture:true});
document.addEventListener('click',e=>{if(active&&!e.target.closest('.nv3302-voice'))cancel();},{capture:true});
document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')cancel();},{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
window.addEventListener('pagehide',()=>cancel());
})();
