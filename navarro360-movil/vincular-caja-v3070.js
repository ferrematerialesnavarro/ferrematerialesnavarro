/* V3070: vinculación privada una sola vez, confirmada en Windows. */
(function(){
'use strict';
const PAIR='navarro360_print_bridge_pair_v1',DEVICE='navarro-inventario-device-v22',SALES='navarro-ventas-equipo',LOCAL='navarro360_codigo_caja_v1',DONE='navarro-v3070-caja-confirmada',PENDING='navarro-v3070-vinculo-pendiente';
const BOXES=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'];
const urlOK=x=>typeof x==='string'&&/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)$/.test(x);
const token=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x);
const read=k=>{const v=localStorage.getItem(k);return v===null?null:JSON.parse(v)};
function put(k,v){const raw=JSON.stringify(v);localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se pudo guardar en este dispositivo.')}
function parse(link){
 let h=String(link||'').trim();
 if(h.startsWith('https://')){const u=new URL(h);if(u.origin!==location.origin||!u.pathname.startsWith('/ferrematerialesnavarro/navarro360-movil/'))throw Error('Enlace de NAVARRO inválido.');h=u.hash;}
 if(!h.startsWith('#navcaja='))throw Error('Usa el enlace privado de vinculación de caja.');
 const p=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(9).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
 if(!urlOK(p.url)||!token(p.code)||(p.box!==undefined&&p.box!=='CARLOS'))throw Error('Enlace privado inválido.');return p;
}
function pending(){
 for(const k of Object.keys(localStorage)){
  if(k===PENDING)continue;
  if(/^(?:navarro-v3145-venta-offline:|navarro-report-pending:|navarro-revision-pendiente:|navarro-v303-folio-ack:|navarro-recuperador-v3044-pendiente:|navarro-decision-precios-v3039:)/.test(k)||k==='navarro-v3066-impresion-aceptada'||k==='navarro-pedido-invitado-pendiente'||k==='navarro_cart_v1'&&Object.keys(read(k)||{}).length)return true;
  if(/^navarro-v303-(?:folio|borrador)-pendiente:/.test(k)){const p=read(k);if(p?.job&&!p.done&&!p.saved)return true;}
 }
 return false;
}
function completed(){
 const d=read(DONE),p=read(PAIR),i=read(DEVICE),s=read(SALES);
 return !!(d&&BOXES.includes(d.box)&&d.deviceId===i?.deviceId&&token(i?.deviceToken)&&p?.url===d.url&&token(p?.token)&&s?.url===d.url&&token(s?.token)&&s?.caja===d.box&&localStorage.getItem(LOCAL)===d.box);
}
function newDevice(){return {deviceId:crypto.randomUUID(),deviceToken:Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')}}
const standalone=()=>navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)')?.matches===true;
const ios=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let screen=null,busy=false;
function showTransfer(link){
 if(screen)return;
 const invite=parse(link);
 const full=location.origin+location.pathname+'?v=3071#navcaja='+String(link).trim().split('#navcaja=')[1];
 screen=document.createElement('section');screen.id='nv3070-vincular';
 screen.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#eef5ef;display:flex;align-items:center;justify-content:center;overflow:auto;padding:18px;box-sizing:border-box;color:#173c29;font:16px system-ui';
 const box=document.createElement('div');box.style.cssText='width:100%;max-width:440px;background:white;border:1px solid #bfd8c6;border-radius:17px;padding:22px;box-sizing:border-box';screen.append(box);
 const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;box.append(e);return e};
 el('h2','Instala y vincula tu caja');
 el('p','Si vendes desde el icono de inicio del iPhone, vincula tu nombre dentro de esa aplicación, no aquí en Safari.');
 el('p','1. Copia el enlace privado. 2. Abre NAVARRO 360 desde tu pantalla de inicio (o agrégalo desde Compartir). 3. En la app, toca Vincular mi caja y pega el enlace. 4. Selecciona tu nombre.');
 const notice=el('p','');notice.setAttribute('role','status');
 const input=el('textarea','');input.value=full;input.readOnly=true;input.rows=2;input.style.cssText='width:100%;box-sizing:border-box;font:16px system-ui';input.setAttribute('aria-label','Enlace privado de vinculación');input.hidden=true;
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.style.cssText='display:block;width:100%;min-height:46px;margin:9px 0;border:1px solid #c5d9c9;border-radius:10px;background:#205e40;color:white;font:750 15px system-ui';b.onclick=fn;return b};
 btn('Copiar enlace privado',async()=>{try{await navigator.clipboard.writeText(full);notice.textContent='Copiado. Abre la aplicación de pantalla de inicio y pega allí el enlace.'}catch{input.hidden=false;input.focus();input.select();notice.textContent='Mantén presionado el enlace para copiarlo.'}});
 btn('Continuar solamente en Safari',()=>{if(!confirm('¿Usarás Safari para vender? La aplicación de inicio necesitará su propia vinculación.'))return;screen.remove();screen=null;launch(full,true)});
 btn('Cerrar',()=>{screen.remove();screen=null});
 document.body.append(screen);
}
async function checkIdentity(){
 const p=read(PAIR),d=read(DEVICE),v=read(SALES);
 if(!urlOK(p?.url)||!token(p?.token)||!uuid(d?.deviceId)||!token(d?.deviceToken))return {ok:false,detail:'Solo está vinculada la impresora o falta la identidad de caja.'};
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(p.url+'/inventario',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({action:'check',...d}),signal:controller.signal});
  let x;try{x=await res.json()}catch{}
  if(!res.ok||x?.ok!==true||!BOXES.includes(x.box))return {ok:false,detail:'Windows no reconoce la caja (HTTP '+res.status+').'};
  if(v?.caja!==x.box||v?.url!==p.url||!token(v?.token)||localStorage.getItem(LOCAL)!==x.box)return {ok:false,detail:'La caja de inventario es '+x.box+', pero la identidad de ventas no coincide.'};
  return {ok:true,box:x.box,detail:'Caja '+x.box+' confirmada en Windows.'};
 }catch{return {ok:false,detail:'No se pudo consultar Windows. Comprueba que el puente esté conectado.'}}
 finally{clearTimeout(timer)}
}
function installEntry(){
 const root=document.getElementById('nv3071-vincular-inicio');
 if(!root)return;
 let done=false;try{done=completed()}catch{}
 // El enlace privado sigue siendo obligatorio. No se concede identidad desde esta pantalla.
 root.hidden=!standalone()&&!read(PAIR);
 if(root.hidden)return;
 const field=document.getElementById('nv3071-link'),note=document.getElementById('nv3071-notice'),go=document.getElementById('nv3071-go');
 if(!field||!note||!go)return;
 const count=Array.isArray(window.NAVARRO_DB)?window.NAVARRO_DB.length:0;
 const catalog=count>1000?' · Catálogo completo: '+count.toLocaleString('es-MX')+' artículos.':' · Catálogo completo no confirmado ('+count+' artículos cargados).';
 async function verify(){
  note.textContent='Comprobando caja e inventario…';
  let result;try{result=await checkIdentity()}catch{result={ok:false,detail:'No se pudo leer la vinculación local.'}}
  note.textContent=result.detail+catalog;
  if(result.ok){root.hidden=true;window.NAVARRO_INVENTARIO_V22?.recargarTodo?.();window.NAVARRO_CENTRO_AMPLIADO_V27?.refresh?.();}
  else{root.hidden=false;root.open=true;}
 }
 document.getElementById('nv3071-check')?.addEventListener('click',verify);
 if(read(PAIR)||done)verify();
 go.addEventListener('click',()=>{try{const value=field.value.trim();parse(value);launch(value,true);field.value='';note.textContent=''}catch(e){note.textContent=e.message||'Pega el enlace privado completo.'}});
 document.getElementById('nv3071-paste')?.addEventListener('click',async()=>{try{field.value=await navigator.clipboard.readText();note.textContent='Enlace pegado. Pulsa Continuar.'}catch{field.focus();note.textContent='Mantén presionado el campo y selecciona Pegar.'}});
}
function launch(link,skipSafariGuide=false){
 const invite=parse(link);
 // No se da por válida una identidad por el mero hecho de estar guardada localmente.
 // El servidor decidirá si la invitación permite reparar o repetir el registro.
 if(!skipSafariGuide&&ios()&&!standalone()){showTransfer(link);return}
 if(screen)return;
 screen=document.createElement('section');screen.id='nv3070-vincular';
 screen.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#eef5ef;display:flex;align-items:center;justify-content:center;overflow:auto;padding:18px;box-sizing:border-box;color:#173c29;font:16px system-ui';
 const box=document.createElement('div');box.style.cssText='width:100%;max-width:420px;background:white;border:1px solid #bfd8c6;border-radius:17px;padding:22px;box-sizing:border-box';
 screen.append(box);
 function el(tag,txt){const x=document.createElement(tag);x.textContent=txt;box.append(x);return x}
 el('h2',invite.box==='CARLOS'?'Vincular caja CARLOS':'¿Quién eres?');el('p','Selecciona tu nombre. Solo tendrás que hacerlo una vez en esta aplicación.');
 const notice=el('p','');notice.setAttribute('role','status');notice.style.cssText='font-size:14px;font-weight:650;overflow-wrap:anywhere';
 const buttons=[];
 function button(label,fn){const b=el('button',label);b.type='button';b.style.cssText='display:block;width:100%;min-height:48px;margin:9px 0;border:1px solid #c5d9c9;border-radius:10px;background:#205e40;color:white;font:750 16px system-ui';b.onclick=fn;buttons.push(b);return b}
 async function choose(name){
  if(busy)return;
  busy=true;buttons.forEach(b=>b.disabled=true);notice.textContent='Confirmando '+name+' en Windows…';
  let timer;
  try{
   let old=read(PENDING);
   if(old&&(old.box!==name||old.url!==invite.url||old.code!==invite.code))throw Error('Hay una vinculación iniciada. Continúa con el mismo nombre y enlace.');
   if(!old&&pending())throw Error('Hay una venta, folio o reporte pendiente en este dispositivo. Cierra esa operación antes de vincularlo. No se borró nada.');
   let d=old?.device||read(DEVICE);
   if(!uuid(d?.deviceId)||!token(d?.deviceToken))d=newDevice();
   old={box:name,url:invite.url,code:invite.code,device:d};put(PENDING,old);
   const controller=new AbortController();timer=setTimeout(()=>controller.abort(),15000);
   const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(invite.url+'/vincular-v3070',{method:'POST',headers:{'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},cache:'no-store',credentials:'omit',redirect:'error',body:JSON.stringify({code:invite.code,box:name,...d}),signal:controller.signal});
   let x;try{x=await r.json()}catch{}
   if(!r.ok||x?.ok!==true||x.box!==name||x.url!==invite.url||!token(x.printerToken)||!token(x.salesToken))throw Error(x?.error||'Windows aún no confirmó la vinculación. Comprueba que el puente V3070 esté instalado y reiniciado.');
   put(DEVICE,d);put(PAIR,{url:x.url,token:x.printerToken});put(SALES,{url:x.url,token:x.salesToken,caja:name});localStorage.setItem(LOCAL,name);
   put(DONE,{box:name,url:x.url,deviceId:d.deviceId});if(!completed())throw Error('No se confirmó el guardado local. Reintenta el mismo nombre.');
   const verified=await checkIdentity();if(!verified.ok||verified.box!==name)throw Error(verified.detail+' Reintenta el mismo nombre y enlace.');
   localStorage.removeItem(PENDING);
   history.replaceState(null,'',location.pathname+location.search);
   notice.textContent='✓ Dispositivo vinculado como '+name+'.';
   location.reload();
  }catch(e){notice.textContent=e?.name==='AbortError'?'Windows no respondió. Reintenta con el mismo nombre.':e.message||'No se pudo vincular. Reintenta.';buttons.forEach(b=>b.disabled=false);}
  finally{busy=false;if(timer)clearTimeout(timer)}
 }
 for(const n of (invite.box==='CARLOS'?['CARLOS']:BOXES.filter(n=>n!=='CARLOS')))button(n,()=>choose(n));
 const exit=button('Cancelar',()=>{if(busy)return;screen.remove();screen=null;});exit.style.background='#edf5ef';exit.style.color='#205e40';
 document.body.append(screen);
 try{const p=read(PENDING);if(p&&p.url===invite.url&&p.code===invite.code)notice.textContent='Vinculación pendiente: '+p.box+'. Selecciona ese mismo nombre.'}catch{}
}
window.NAVARRO_VINCULAR_CAJA_V3070=Object.freeze({abrir:launch});
function init(){installEntry();if(location.hash.startsWith('#navcaja=')){try{launch(location.hash)}catch(e){alert(e.message)}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();