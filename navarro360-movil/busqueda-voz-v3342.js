/* NAVARRO 360 · búsqueda por voz: solo inicia por toque y no ejecuta acciones comerciales. */
(()=>{
'use strict';
const pairs=[['search-mobile','nv3302-voice-mobile','nv3302-voice-status-mobile'],['search','nv3302-voice-desktop','nv3302-voice-status-desktop']];
let active=null,serial=0,hintTimer=0,closingUntil=0;
const appleMobile=/iP(hone|ad|od)/i.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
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
function clearTimers(state){clearTimeout(state.timer);clearTimeout(state.silence);clearTimeout(state.stopTimer);}
function restorePreview(state){if(state.preview!==null&&state.field.value===state.preview)state.field.value=state.original;}
function cancel({quiet=true,keepTyped=false}={}){
 const state=active;if(!state)return;
 active=null;serial++;clearTimers(state);setButton(state.buttonId,false);closingUntil=Date.now()+500;
 if(!keepTyped)restorePreview(state);
 try{state.rec.abort();}catch{}
 if(quiet)hide(state.statusId);
}
function finish(state,message=''){
 if(active!==state)return;
 clearTimers(state);active=null;setButton(state.buttonId,false);closingUntil=Date.now()+350;
 restorePreview(state);
 if(message)status(state.statusId,message,7000);else hide(state.statusId);
}
function commit(state,nativeEnd=false){
 if(active!==state)return;
 const query=queryText(state.best);
 if(!query){finish(state,'No llegó texto del micrófono. Intenta en Safari o con el dictado del teclado.');return;}
 clearTimers(state);active=null;setButton(state.buttonId,false);hide(state.statusId);closingUntil=Date.now()+(nativeEnd?0:500);
 state.field.value=query;
 state.field.dispatchEvent(new Event('input',{bubbles:true}));
 if(document.activeElement===state.field)state.field.blur();
 if(!nativeEnd)try{state.rec.abort();}catch{}
}
function stopAndCommit(state){
 if(active!==state||state.stopping)return;
 state.stopping=true;clearTimeout(state.silence);
 status(state.statusId,state.best?'Entendí: '+state.best+' · Procesando…':'Procesando la voz…');
 // Give the recognizer a short finalization window; never require a second tap.
 // If the final result arrives first, onresult commits it immediately.
 state.stopTimer=setTimeout(()=>{if(active===state)commit(state);},state.best?(appleMobile?700:450):1100);
 try{state.rec.stop();}catch{commit(state);}
}
// Una pausa no equivale a terminar: esperar más cuando el texto quedó abierto,
// y menos cuando el navegador confirma fin de audio y resultado final.
function unfinished(value){
 return /(?:^|\s)(?:a|al|con|contra|de|del|en|entre|hasta|la|las|los|el|para|por|se|sin|un|una|y|o)$/i.test(String(value||'').trim());
}
function queueSilence(state,source='idle'){
 clearTimeout(state.silence);
 if(state.stopping)return;
 const ended=source==='speech'||source==='audio',open=unfinished(state.best);
 const ms=source==='audio'?(state.bestFinal?90:240):source==='speech'?(open?1150:state.best?(state.bestFinal?390:640):800):(open?1550:state.bestFinal?850:1350);
 state.silence=setTimeout(()=>{
  if(active!==state||state.stopping)return;
  // El motor ya entregó un texto definitivo Y señaló fin del habla.
  // Evita esperar nuevamente a onend, que algunos navegadores retrasan.
  if(ended&&state.speechEnded&&state.bestFinal&&state.best)commit(state);
  else stopAndCommit(state);
 },ms);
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
 if(active&&active.field===field){stopAndCommit(active);return;}
 if(active)cancel();
 if(Date.now()<closingUntil){status(statusId,'El micrófono está terminando la sesión anterior. Toca nuevamente en un momento.',2500);return;}
 const Recognition=getRecognition();
 if(typeof Recognition!=='function'){fallback(field,statusId);return;}
 let rec;
 try{rec=new Recognition();}catch{fallback(field,statusId);return;}
 const state={rec,field,buttonId,statusId,timer:0,silence:0,stopTimer:0,token:++serial,original:field.value,preview:null,best:'',bestFinal:false,speechEnded:false,stopping:false,segments:new Map(),audioEnded:false};
 active=state;
 // A user can pause briefly between the product, material, and measure.
 rec.lang='es-MX';rec.continuous=!appleMobile;rec.interimResults=true;rec.maxAlternatives=1;
 rec.onstart=()=>{if(active===state)status(statusId,appleMobile?'Escuchando… di el producto y espera a que termine solo.':'Escuchando… di el nombre completo del producto.');};
 rec.onaudiostart=()=>{if(active===state)status(statusId,'Micrófono activo · habla cerca del teléfono.');};
 rec.onspeechstart=()=>{if(active===state&&!state.stopping){state.speechEnded=false;state.audioEnded=false;clearTimeout(state.silence);status(statusId,state.best?'Entendí: '+state.best:'Escuchando…');}};
 rec.onspeechend=()=>{if(active===state&&!state.stopping){state.speechEnded=true;queueSilence(state,'speech');}};
 rec.onaudioend=()=>{if(active===state){state.speechEnded=true;state.audioEnded=true;status(statusId,state.best?'Entendí: '+state.best+' · Procesando…':'Procesando voz…');if(!state.stopping)queueSilence(state,'audio');}};
 rec.onresult=e=>{
  if(active!==state||state.token!==serial)return;
  const results=e.results||[];
  // Each SpeechRecognitionResultList carries the full session; replace interim segments by index.
  for(let i=e.resultIndex||0;i<results.length;i++){const row=results[i];if(row&&row[0])state.segments.set(i,{text:row[0].transcript,final:row.isFinal===true});}
  for(const k of state.segments.keys())if(k>=results.length)state.segments.delete(k);
  const text=queryText([...state.segments.entries()].sort((a,b)=>a[0]-b[0]).map(([,r])=>r.text).join(' '));
  if(!text)return;
  state.best=text;state.preview=text;field.value=text;
  status(statusId,'Entendí: '+text+' · '+(state.stopping||state.speechEnded?'Buscando…':'al terminar de hablar buscaré automáticamente.'));
  // Preserve all segments and let the native recognizer replace interim words with final text.
  const final=[...state.segments.values()].every(r=>r.final);state.bestFinal=final;
  if(state.stopping){if(final)commit(state);return;}
  // Prefer the native speech-end signal; a short idle fallback handles desktop engines that omit it.
  if(state.speechEnded)queueSilence(state,state.audioEnded?'audio':'speech');
  else if(!appleMobile)queueSilence(state,'idle');
 };
 rec.onerror=e=>{
  if(active!==state)return;
  if(state.best&&(['no-speech','network'].includes(e.error)||(state.stopping&&e.error==='aborted'))){commit(state);return;}
  const msg={
   'not-allowed':'Micrófono no permitido. Revisa el permiso de micrófono y Siri/Dictado, o escribe el producto.',
   'service-not-allowed':'Dictado no disponible en esta app. Prueba en Safari o usa el micrófono del teclado.',
   'audio-capture':'No se encontró un micrófono disponible. Puedes seguir escribiendo.',
   'no-speech':'No escuché el producto. Presiona el micrófono e intenta más cerca.',
   'network':'El reconocimiento de voz necesita conexión. Sigue buscando con teclado o escáner.',
   'language-not-supported':'Dictado en español no disponible en este dispositivo.',
   'aborted':'Dictado cancelado.'
  }[e.error]||'No se pudo activar el dictado. Prueba en Safari o usa el teclado.';
  finish(state,msg);
 };
 rec.onend=()=>{if(active===state)commit(state,true);};
 setButton(buttonId,true);status(statusId,'Activando micrófono…');
 // Only an explicit tap starts; the browser handles speech recognition and permission.
 // A hard cap also handles engines that never dispatch an end event.
 state.timer=setTimeout(()=>{if(active===state){if(state.best)commit(state);else{cancel({quiet:false});status(statusId,'No llegó texto. Prueba en Safari o usa el micrófono del teclado.',6500);}}},22000);
 if(document.activeElement===field)field.blur();
 try{rec.start();}catch{finish(state,'No se pudo activar el micrófono. Usa Safari o el teclado.');}
}
for(const [inputId,buttonId,statusId] of pairs){
 const field=$(inputId),btn=$(buttonId);if(!field||!btn)continue;
 btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();listen(field,buttonId,statusId);});
 field.addEventListener('input',()=>{if(active)cancel({keepTyped:true});});
}
// Camera, photo, cart, menu, manual click, or leaving app always stop voice.
document.addEventListener('pointerdown',e=>{if(active&&!e.target.closest('.nv3302-voice'))cancel();},{capture:true});
document.addEventListener('click',e=>{if(active&&!e.target.closest('.nv3302-voice'))cancel();},{capture:true});
document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')cancel();},{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
window.addEventListener('pagehide',()=>cancel());
})();
