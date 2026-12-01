/* V3070: vinculación privada una sola vez, confirmada en Windows. */
(function(){
'use strict';
const PAIR='navarro360_print_bridge_pair_v1',DEVICE='navarro-inventario-device-v22',SALES='navarro-ventas-equipo',LOCAL='navarro360_codigo_caja_v1',DONE='navarro-v3070-caja-confirmada',PENDING='navarro-v3070-vinculo-pendiente';
const BOXES=['COMPUTADORA','PABLO','DIANA','GOLI'];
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
 if(!urlOK(p.url)||!token(p.code))throw Error('Enlace privado inválido.');return p;
}
function pending(){
 for(const k of Object.keys(localStorage)){
  if(k===PENDING)continue;
  if(/^(?:navarro-report-pending:|navarro-revision-pendiente:|navarro-v303-folio-ack:|navarro-recuperador-v3044-pendiente:|navarro-decision-precios-v3039:)/.test(k)||k==='navarro-v3066-impresion-aceptada'||k==='navarro-pedido-invitado-pendiente'||k==='navarro_cart_v1'&&Object.keys(read(k)||{}).length)return true;
  if(/^navarro-v303-(?:folio|borrador)-pendiente:/.test(k)){const p=read(k);if(p?.job&&!p.done&&!p.saved)return true;}
 }
 return false;
}
function completed(){
 const d=read(DONE),p=read(PAIR),i=read(DEVICE),s=read(SALES);
 return !!(d&&BOXES.includes(d.box)&&d.deviceId===i?.deviceId&&token(i?.deviceToken)&&p?.url===d.url&&token(p?.token)&&s?.url===d.url&&token(s?.token)&&s?.caja===d.box&&localStorage.getItem(LOCAL)===d.box);
}
function newDevice(){return {deviceId:crypto.randomUUID(),deviceToken:Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')}}
let screen=null,busy=false;
function launch(link){
 const invite=parse(link);
 if(completed()&&!read(PENDING)){const d=read(DONE);if(d.url===invite.url){history.replaceState(null,'',location.pathname+location.search);alert('Este dispositivo ya está vinculado como '+d.box+'.');return}}
 if(screen)return;
 screen=document.createElement('section');screen.id='nv3070-vincular';
 screen.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#eef5ef;display:flex;align-items:center;justify-content:center;overflow:auto;padding:18px;box-sizing:border-box;color:#173c29;font:16px system-ui';
 const box=document.createElement('div');box.style.cssText='width:100%;max-width:420px;background:white;border:1px solid #bfd8c6;border-radius:17px;padding:22px;box-sizing:border-box';
 screen.append(box);
 function el(tag,txt){const x=document.createElement(tag);x.textContent=txt;box.append(x);return x}
 el('h2','¿Quién eres?');el('p','Selecciona tu nombre. Solo tendrás que hacerlo una vez.');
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
   const r=await fetch(invite.url+'/vincular-v3070',{method:'POST',headers:{'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},cache:'no-store',credentials:'omit',redirect:'error',body:JSON.stringify({code:invite.code,box:name,...d}),signal:controller.signal});
   let x;try{x=await r.json()}catch{}
   if(!r.ok||x?.ok!==true||x.box!==name||x.url!==invite.url||!token(x.printerToken)||!token(x.salesToken))throw Error(x?.error||'Windows aún no confirmó la vinculación. Comprueba que el puente V3070 esté instalado y reiniciado.');
   put(DEVICE,d);put(PAIR,{url:x.url,token:x.printerToken});put(SALES,{url:x.url,token:x.salesToken,caja:name});localStorage.setItem(LOCAL,name);
   put(DONE,{box:name,url:x.url,deviceId:d.deviceId});if(!completed())throw Error('No se confirmó el guardado local. Reintenta el mismo nombre.');
   localStorage.removeItem(PENDING);
   history.replaceState(null,'',location.pathname+location.search);
   notice.textContent='✓ Dispositivo vinculado como '+name+'.';
   location.reload();
  }catch(e){notice.textContent=e?.name==='AbortError'?'Windows no respondió. Reintenta con el mismo nombre.':e.message||'No se pudo vincular. Reintenta.';buttons.forEach(b=>b.disabled=false);}
  finally{busy=false;if(timer)clearTimeout(timer)}
 }
 for(const n of BOXES)button(n,()=>choose(n));
 const exit=button('Cancelar',()=>{if(busy)return;screen.remove();screen=null;});exit.style.background='#edf5ef';exit.style.color='#205e40';
 document.body.append(screen);
 try{const p=read(PENDING);if(p&&p.url===invite.url&&p.code===invite.code)notice.textContent='Vinculación pendiente: '+p.box+'. Selecciona ese mismo nombre.'}catch{}
}
window.NAVARRO_VINCULAR_CAJA_V3070=Object.freeze({abrir:launch});
function init(){if(location.hash.startsWith('#navcaja=')){try{launch(location.hash)}catch(e){alert(e.message)}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();