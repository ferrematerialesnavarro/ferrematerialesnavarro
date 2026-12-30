/* NAVARRO 360 — impresión automática NGROK gratuito autorizado V6 · historial de tickets
 * Un toque -> POS-58-Series por HTTPS, sin AirPrint, sin WhatsApp, sin SIFO.
 * Solo se activa si este navegador está vinculado por un enlace privado.
 * No borra el carrito; la respuesta confirma cola Windows, no salida física.
 */
(function(){
'use strict';
if(window.NAVARRO_PRINT_BRIDGE_V1)return;
window.NAVARRO_PRINT_BRIDGE_V1=true;
const STORAGE='navarro360_print_bridge_pair_v1';
const $=id=>document.getElementById(id);
const read=key=>{try{const x=JSON.parse(localStorage.getItem(key)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch(_){return {}}};
const validPair=p=>!!(p&&typeof p.url==='string'&&/^https:\/\/[a-z0-9-]+\.ngrok-free\.(?:dev|app)\/?$/.test(p.url)&&/^[0-9a-f]{64}$/.test(p.token||''));
let pair=null,busy=false;
try{const p=JSON.parse(localStorage.getItem(STORAGE)||'null');if(validPair(p))pair=p}catch(_){}
let alertTimer;
function status(message,bad){
 let box=$('nv-print-bridge-status');
 if(!box){box=document.createElement('div');box.id='nv-print-bridge-status';
 box.style.cssText='position:fixed;bottom:calc(97px + env(safe-area-inset-bottom));left:10px;right:10px;max-width:420px;margin:auto;padding:13px 15px;border-radius:12px;background:#165b3c;color:white;box-shadow:0 8px 30px #1115;z-index:2147483009;font:800 13px/1.4 system-ui;text-align:center';
 document.body.appendChild(box)}
 box.textContent=message;box.style.background=bad?'#a12929':'#165b3c';box.hidden=false;
 clearTimeout(alertTimer);alertTimer=setTimeout(()=>box.hidden=true,bad?5500:3300);
}
// Copiar la vinculación de Safari y pegarla en la app instalada:
 // iOS mantiene separados los datos locales de cada aplicación web.
function parsePairInput(input){
 const raw=String(input||'').trim();
 if(raw.length>4000)throw Error('El enlace es demasiado largo');
 let fragment=raw;
 if(/^https:\/\//i.test(raw)){
  const u=new URL(raw);
  if(u.origin!==location.origin||!u.pathname.startsWith('/ferrematerialesnavarro/navarro360-movil/'))
   throw Error('Utiliza un enlace de vinculación de NAVARRO 360');
  fragment=u.hash;
 }else if(raw.startsWith('navprint='))fragment='#'+raw;
 if(!fragment.startsWith('#navprint='))throw Error('Pega el enlace privado completo de vinculación');
 const code=fragment.slice(10);
 if(!/^[A-Za-z0-9_-]{40,2000}$/.test(code))throw Error('Código de vinculación inválido');
 const bin=atob(code.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(code.length/4)*4,'='));
 const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
 const p=JSON.parse(new TextDecoder().decode(bytes));
 if(!validPair(p))throw Error('El enlace no corresponde a la impresora configurada');
 return p;
}
function pairingUrl(p){
 if(!validPair(p))throw Error('Impresora sin vincular');
 const bytes=new TextEncoder().encode(JSON.stringify({url:p.url,token:p.token}));
 let binary='';
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const code=btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return location.origin+location.pathname+'#navprint='+code;
}
function applyPair(p){
 if(!validPair(p))throw Error('Vinculación incorrecta');
 localStorage.setItem(STORAGE,JSON.stringify({url:p.url,token:p.token}));
 pair={url:p.url,token:p.token};
 refreshPairUI();
}
function receivePair(){
 if(!location.hash.startsWith('#navprint='))return;
 try{
  applyPair(parsePairInput(location.hash));
  history.replaceState(null,'',location.pathname+location.search);
  setTimeout(()=>status('✓ Impresora vinculada. Ya puedes imprimir con un toque.',false),200);
 }catch(err){status('No se pudo vincular la impresora: '+(err.message||'vuelve a abrir el enlace'),true)}
}
function refreshPairUI(){
 document.documentElement.classList.toggle('nv3086-caja-vinculada',!!pair);
 const button=$('nv-print-ticket-button');
 if(button&&pair){
  button.textContent='🖨 Imprimir';
  button.setAttribute('aria-label','Imprimir directamente en POS-58-Series sin menús');
  button.style.background='#146f3e';
 }
 const settings=$('nv-printer-settings');
 if(settings){
  settings.textContent=pair?'✓ Impresora vinculada · Configurar':'🔗 Vincular impresora para la app';
  settings.setAttribute('aria-label',pair?'Consultar o copiar vinculación de impresora':'Vincular la impresora con este dispositivo');
 }
 const desc=$('nv-printer-pair-desc');
 if(desc)desc.textContent=pair?
  'Impresora conectada en ESTE navegador o app. Puedes copiar su vinculación para instalar NAVARRO 360 en otra aplicación del mismo iPhone.':
  'Esta app todavía no tiene la vinculación guardada. Copia el enlace privado desde Safari y pégalo aquí una sola vez.';
 const copy=$('nv-printer-copy');
 if(copy)copy.hidden=!pair;
}
function setupPairUI(button){
 const settings=document.createElement('button');
 settings.type='button';settings.id='nv-printer-settings';
 settings.style.cssText='width:100%;min-height:45px;margin:4px 0 12px;border:1px solid #a9c5b1;border-radius:11px;background:#eff7f0;color:#195233;font:800 13px system-ui;cursor:pointer';
 button.parentElement.insertBefore(settings,button.nextSibling);
 const overlay=document.createElement('div');overlay.id='nv-printer-pair-overlay';overlay.hidden=true;
 overlay.style.cssText='position:fixed;inset:0;z-index:2147483200;background:#082719df;display:flex;align-items:center;justify-content:center;padding:15px;box-sizing:border-box;overflow-y:auto';
 const modalCss=document.createElement('style');
 modalCss.textContent='#nv-printer-pair-overlay[hidden]{display:none!important}';
 document.head.appendChild(modalCss);
 overlay.innerHTML=
  '<section role="dialog" aria-modal="true" aria-labelledby="nv-printer-pair-title" style="background:#fff;color:#153b2a;max-width:460px;width:100%;padding:18px;border-radius:17px;box-sizing:border-box;box-shadow:0 15px 50px #0005;font-family:system-ui">'+
  '<h2 id="nv-printer-pair-title" style="font-size:20px;margin:0 0 9px">🖨 Vincular impresora</h2>'+
  '<p id="nv-printer-pair-desc" style="font:14px/1.45 system-ui;margin:0 0 14px"></p>'+
  '<label for="nv-printer-paste" style="display:block;font-size:13px;font-weight:800;margin-bottom:6px">Enlace privado de la impresora</label>'+
  '<textarea id="nv-printer-paste" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Pega aquí el enlace de vinculación de NAVARRO 360" style="box-sizing:border-box;width:100%;border:1px solid #9fb9a8;border-radius:9px;padding:10px;font:16px/1.3 system-ui;background:white;color:#163d28;resize:vertical"></textarea>'+
  '<p style="font:12px/1.45 system-ui;color:#55665c">En Safari, abre NAVARRO 360 → Carrito → Impresora vinculada → Copiar vinculación. Regresa a la app de inicio, pega y guarda. No compartas este enlace.</p>'+
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0">'+
  '<button type="button" id="nv-printer-import" style="min-height:47px;border:0;background:#176641;color:#fff;border-radius:10px;font:800 13px system-ui">✓ Guardar vínculo</button>'+
  '<button type="button" id="nv-printer-copy" style="min-height:47px;border:1px solid #b8ceb9;background:#eef5f0;color:#205439;border-radius:10px;font:800 13px system-ui">Copiar vinculación</button>'+
  '<button type="button" id="nv-printer-paste-clipboard" style="min-height:44px;border:1px solid #b8ceb9;background:white;color:#205439;border-radius:10px;font:800 12px system-ui">Pegar desde portapapeles</button>'+
  '<button type="button" id="nv-printer-close" style="min-height:44px;border:1px solid #b8ceb9;background:white;color:#205439;border-radius:10px;font:800 12px system-ui">Cerrar</button></div>'+
  '<p id="nv-printer-pair-error" role="status" style="font:12px/1.4 system-ui;color:#9b2626;margin:0"></p>'+
  '</section>';
 document.body.appendChild(overlay);
 const err=$('nv-printer-pair-error'),field=$('nv-printer-paste');
 const close=()=>{field.value='';err.textContent='';overlay.hidden=true};
 settings.addEventListener('click',()=>{err.textContent='';err.style.color='#9b2626';overlay.hidden=false;refreshPairUI();field.focus()});
 $('nv-printer-close').addEventListener('click',close);
 $('nv-printer-import').addEventListener('click',()=>{
  try{const value=field.value.trim();if(value.includes('#navcaja=')){if(typeof window.NAVARRO_VINCULAR_CAJA_V3070?.abrir!=='function')throw Error('Recarga NAVARRO 360.');close();window.NAVARRO_VINCULAR_CAJA_V3070.abrir(value);return;}applyPair(parsePairInput(value));close();status('✓ App vinculada. Ahora imprime con un solo toque.',false)}
  catch(ex){err.style.color='#9b2626';err.textContent=ex.message||'Enlace inválido'}
 });
 $('nv-printer-copy').addEventListener('click',async()=>{
  try{
   const link=pairingUrl(pair);
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(link);
   else{field.value=link;field.focus();field.select();err.textContent='Selecciona y copia el enlace mostrado.';return}
   err.style.color='#1e7045';err.textContent='✓ Vinculación copiada. Pégala dentro de la app instalada.';
  }catch(ex){err.style.color='#9b2626';err.textContent='No se pudo copiar. Intenta desde Safari.'}
 });
 $('nv-printer-paste-clipboard').addEventListener('click',async()=>{
  try{field.value=await navigator.clipboard.readText();err.textContent='Ahora toca «Guardar vínculo».'}
  catch(_){field.focus();err.textContent='Mantén presionado el campo y selecciona Pegar.'}
 });
 overlay.addEventListener('click',ev=>{if(ev.target===overlay)close()});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!overlay.hidden)close()});
 refreshPairUI();
}
function checkoutProduct(id,fallback){
 const api=window.NAVARRO_PRECIOS_CATALOGO;
 if(typeof api?.get==='function'){
  const p=api.get(id);
  return p&&Number.isSafeInteger(p.cents)&&p.cents>0?{name:p.name,price:p.cents/100}:null;
 }
 return fallback.get(id)||window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)||null;
}
function buildTicket(){
 // La validación del domicilio puede quitar FLETE del carrito al alcanzar $1,000.
 // Debe ejecutarse ANTES de fotografiar las líneas que se imprimen.
 const info=window.NAVARRO_COBRANZA_ENTREGA?.snapshot?.()||null;
 if(window.NAVARRO_CART_STORAGE_V3057?.ok?.()===false)throw Error('No se confirmó el guardado del carrito. Recarga y revisa productos e importes antes de finalizar.');
 const cart=read('navarro_cart_v1'),cl=read('navarro_clavos_importe_v1');
 const imp=read('navarro_importes_cents_v1'),over=read('navarro360_precio_caja_activa_v1');
 const db=window.NAVARRO_DB;
 if(!Array.isArray(db))throw Error('El catálogo todavía no está cargado');
 const catalog=new Map(db.filter(Array.isArray).map(x=>[String(x[0]),{name:String(x[1]||''),price:Number(x[2])}]));
 catalog.set('00000',{name:'PRODUCTOS VARIOS',price:20});
 let subtotal=0,rows=[];
 for(const [id,value] of Object.entries(cart)){
  if(window.NAVARRO_CATALOGO_ACTIVO_V1?.inactive(id))throw Error('Quita del carrito el producto inhabilitado '+id+' antes de finalizar.');
  const qty=Number(value),p=checkoutProduct(id,catalog);
  if(!/^\d{5,30}$/.test(id)||!Number.isFinite(qty)||qty<=0||qty>9999||!p||!Number.isFinite(p.price)||p.price<=0)
   throw Error('Revisa el producto '+id+'. Tiene cantidad o precio incorrecto');
  const x=Number(cl[id]),y=Number(imp[id]),z=Number(over[id]);
  const special=Number.isSafeInteger(x)&&x>0?x:(Number.isSafeInteger(y)&&y>0?y:0);
  const unit=Number.isSafeInteger(z)&&z>0?z:Math.round(p.price*100);
  const total=special||Math.round(qty*unit);
  if(!Number.isSafeInteger(total)||total<=0)throw Error('El importe no es válido para '+id);
  rows.push({id,name:p.name.slice(0,200),qty,unit,total,special:special>0});
  subtotal+=total;
 }
 if(!rows.length)throw Error('Agrega al menos un producto antes de imprimir');
 if(rows.length>100)throw Error('Máximo 100 productos por ticket');
 const state=$('nv-ticket-status')?.value||'none';
 const payment=!pair?'cobrar':['pagado','cobrar'].includes(state)?state:'none';
 const nota=window.NAVARRO_CAJA_EXPRES_V3?.notaPedido?.()||'';
 const address=String(info?.address??$('nv70-address')?.value??'').trim().slice(0,260);
 const phone=String(info?.phone||'').trim().slice(0,30);
 const hasFreight=rows.some(r=>r.id==='7777000010');
 const flete=hasFreight?0:(info?Number(info.flete)||0:($('nv-ticket-flete')?.checked?5000:0));
 if(flete!==0&&flete!==5000)throw Error('El flete no es válido');
 const chosen=window.NAVARRO_CLIENTES_V299?.selection?.(payment);
 const picked=window.NAVARRO_CLIENTES_V299?.checkoutIdentity?.();
 const cost=window.NAVARRO_COST_CHECKOUT_V1?.checkout?.(rows,{fee:flete,delivery:info,hasFreight});
 const costPending=window.NAVARRO_COST_CHECKOUT_V1?.pending?.()===true;
  if(costPending&&(!chosen||!picked||chosen.id!==picked.id||payment!=='cobrar'||!automatic||automatic.caja!==chosen.box))throw Error('Crédito provisional requiere expediente y caja vinculada.');
  if(cost){
   if(!picked||picked.id!==cost.customer)throw Error('El expediente del precio de compra cambió.');
  const ctx=folioContext();if(!ctx||!automatic||automatic.caja!==ctx.box)throw Error('Vincula la caja al panel antes de vender al costo.');
  subtotal=0;for(const row of rows){const x=cost.rows.find(r=>r.id===row.id);row.unit=x.unit;row.total=x.total;row.costPrecision=x.precision;row.special=false;subtotal+=row.total;}
 }
 return {v:1,jobId:crypto.randomUUID(),at:new Date().toISOString(),
   ...(chosen?{creditClientId:chosen.id,creditBox:chosen.box}:{}),...(picked?{checkoutCustomerId:picked.id}:{}),...(cost?{costCheckout:cost}:{}),...(costPending?{costPending:true}:{}),rows,subtotal,flete,state:payment,...(payment==='cobrar'?{reference:chosen?('NV360-C:'+chosen.id+' '+(costPending?'[COSTO PENDIENTE] ':'')+String($('nv-ticket-client')?.value||'').trim()).slice(0,100):[nota,String($('nv-credit-ref')?.value||'').trim()].filter(Boolean).join(' · ').slice(0,100)}:{}),client:String($('nv-ticket-client')?.value||'').trim().slice(0,100),address,phone};
}

// V30.3: folio humano compartido. UUID se conserva para tickets, stock y reportes.
const FOLIO_ACTIVE='navarro-v303-folios-activos',FOLIO_PENDING='navarro-v303-folio-pendiente:',FOLIO_ACK='navarro-v303-folio-ack:';
const FOLIO_BOXES=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'];
// No reutilizar ni confirmar por cuenta propia una reserva anterior.
function archiveAttempt(prefix,id,value){
 const k=prefix+id,raw=JSON.stringify(value);
 localStorage.setItem(k,raw);
 if(localStorage.getItem(k)!==raw)throw Error('No se pudo conservar el intento anterior. Revisa el almacenamiento del dispositivo.');
}
const ORDER_KEY='navarro-pedido-invitado-pendiente',ORDER_ARCHIVE='navarro-pedido-anterior:';
function archiveOrder(p){
 if(!p?.record?.id)throw Error('Pedido anterior inválido. No se modificó su registro.');
 archiveAttempt(ORDER_ARCHIVE,p.record.id,{...p,archivedAt:new Date().toISOString()});
}
function nextOrder(p,signature,record,job){
 if(p?.signature===signature)return p;
 if(p)archiveOrder(p);
 return {signature,record:{...record,id:job.jobId,at:job.at}};
}
function folioContext(){
 if(!pair)return null;
 const i=window.NAVARRO_INVENTARIO_V22?.estado?.(),box=String(i?.caja||assignedBox()||'').toUpperCase();
 if(!FOLIO_BOXES.includes(box))return null;
 const d=read('navarro-inventario-device-v22');
 if(!/^[a-f0-9-]{36}$/i.test(d.deviceId||'')||!/^[a-f0-9]{64}$/i.test(d.deviceToken||''))throw Error('La caja requiere reconocimiento de inventario para asignar el folio.');
 return {box,url:pair.url.replace(/\/$/,''),token:pair.token,deviceId:d.deviceId,deviceToken:d.deviceToken};
}
async function folioRequest(ctx,body){
 const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(ctx.url+'/folios-v303',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+ctx.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({...body,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken}),signal:AbortSignal.timeout(12000)});
 let x;try{x=await r.json()}catch{}
 if(r.status===404&&body.action==='check'&&!localStorage.getItem(FOLIO_ACTIVE))return null;
 if(!r.ok||!x?.ok||x.box!==ctx.box)throw Error(x?.error||'No se confirmó el folio en Windows.');
 const now=folioContext();if(!now||now.box!==ctx.box||now.token!==ctx.token||now.deviceId!==ctx.deviceId)throw Error('Cambió la caja durante la asignación.');
 return x;
}
async function saleHash(job,method,mode){
 const {jobId,at,folio,...data}=job;
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([data,method,mode])));
 return Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
}
// Capability must be positively verified before presenting mixed payment as selectable.
let mixedCapability=null,mixedCapabilityTask=null,mixedCapabilityAt=0;
function mixedContext(){
 try{const c=folioContext();if(!c||!automatic||automatic.caja!==c.box||!bridgeConnected()||localBridge()||navigator.onLine===false||window.NAVARRO_OFFLINE_SNAPSHOT)return null;return c;}catch{return null;}
}
function sameMixedContext(c,other){return !!c&&!!other&&c.box===other.box&&c.deviceId===other.deviceId&&c.url===other.url&&c.token===other.token;}
function mixedCapabilityState(){const c=mixedContext();return !!c&&sameMixedContext(c,mixedCapability?.ctx)&&mixedCapability.ok===true&&Date.now()-mixedCapabilityAt<60000;}
function checkMixedCapability(){
 const ctx=mixedContext();if(!ctx)return Promise.resolve(false);
 if(mixedCapabilityTask)return mixedCapabilityTask;
 if(sameMixedContext(ctx,mixedCapability?.ctx)&&Date.now()-mixedCapabilityAt<12000)return Promise.resolve(mixedCapabilityState());
 const old=mixedCapabilityState();
 mixedCapabilityTask=folioRequest(ctx,{action:'check'}).then(r=>!!r&&r.version===303&&r.mixedPayments===1,()=>false).then(ok=>{
  mixedCapability={ctx,ok:ok&&sameMixedContext(ctx,mixedContext())};mixedCapabilityAt=Date.now();
  if(old!==mixedCapabilityState())window.dispatchEvent(new Event('navarro:pago-mixto-capacidad'));
  return mixedCapabilityState();
 }).finally(()=>mixedCapabilityTask=null);
 return mixedCapabilityTask;
}
function validatedMixed(job){
 const mixed=window.NAVARRO_PAGO_MIXTO_V3316?.payment?.(job,Number(job.subtotal)+Number(job.flete));
 if(!mixed||job.state!=='pagado'||job.flete||job.address||job.rows?.some(r=>r.id==='7777000010'))throw Error('El desglose mixto no coincide con una venta de mostrador pagada.');
 return mixed;
}
function attachMixed(job,method){
 if(method!=='mixed'){
  if($('nv-ce-v2-method')?.value==='mixed')throw Error('Revisa y confirma el desglose mixto antes de finalizar.');
  return job;
 }
 const mixed=window.NAVARRO_CAJA_EXPRES_V3?.pagoMixtoConfirmado?.(job);
 if(!mixed)throw Error('No se confirmó el desglose mixto. Revisa las formas de pago.');
 Object.assign(job,mixed);validatedMixed(job);return job;
}
async function allocateFolio(job,method,mode){
 requireNoOfflineClose();requireOnlineSale();
 const ctx=folioContext();if(!ctx){if(pair)throw Error('Reconoce esta caja antes de finalizar con folio compartido.');return job}
 const perform=async()=>{
  const check=await folioRequest(ctx,{action:'check'});if(!check)throw Error('No se confirmó el módulo Folios V30.3. Reinicia solo el puente antes de finalizar.');
  if(check.version!==303)throw Error('Versión de folios no compatible.');
  const reserveMixed=method==='mixed'?validatedMixed(job):null;
  if(reserveMixed&&(check.mixedPayments!==1||!automatic||automatic.caja!==ctx.box||localBridge()||!['imprimir','sin-imprimir'].includes(mode)))throw Error('Pago mixto requiere el puente actualizado y la caja vinculada a reportes. No se reservó un folio ni se registró el cobro.');
  if(job.checkoutCustomerId&&check.costCheckout!==1)throw Error('Windows aún no confirmó la política de este expediente. Actualiza el puente.');
  localStorage.setItem(FOLIO_ACTIVE,'1');
  const hash=await saleHash(job,method,mode),key=FOLIO_PENDING+ctx.box;
  let pending=read(key);
  if(pending.job&&pending.hash!==hash){
   if(!pending.done){
    if(pending.method==='mixed')throw Error('Existe un pago mixto con folio reservado. Conserva el desglose original y recupera la misma venta; no vuelvas a cobrar.');
    if(mode==='domicilio')archiveAttempt('navarro-folio-anterior:'+ctx.box+':',pending.job,{...pending,archivedAt:new Date().toISOString()});
    else if(!confirm('Hay una venta anterior con folio reservado. ¿Abandonar ese intento y reservar un folio nuevo? El folio anterior no se reutilizará.'))throw Error('Se conservó la venta pendiente.');
   }
   pending={};
  }
  if(pending.done&&pending.hash===hash)throw Error('Esta venta ya se finalizó. Vacía el carrito antes de una nueva venta.');
  if(!pending.job){pending={hash,job:job.jobId,at:job.at,...(reserveMixed?{method:'mixed',mix:reserveMixed,total:job.subtotal+job.flete,mode}:{})};localStorage.setItem(key,JSON.stringify(pending))}
  const r=await folioRequest(ctx,{action:'reserve',job:pending.job,hash,cents:job.subtotal+job.flete,...(reserveMixed?{method:'mixed',...reserveMixed}:{}),...(job.checkoutCustomerId?{customerId:job.checkoutCustomerId}:{}),...(job.costCheckout?{cost:job.costCheckout,costState:job.state}:{}),...(job.costPending?{costPending:true,costState:job.state,method,pendingRows:job.rows.map(({id,qty})=>({id,qty}))}:{})});
  if(job.costPending&&r?.costPending!==true)throw Error('Windows no confirmó el crédito provisional. Conserva el carrito.');
   if(job.costCheckout&&r?.costSignature!==job.costCheckout.signature)throw Error('El folio no confirmó el precio de compra. No repitas el cobro.');
  if(!r||r.job!==pending.job||!/^[0-9]{4,12}$/.test(r.folio)||Number(r.folio)<1)throw Error('Folio inválido devuelto por Windows.');
  if(r.confirmed){localStorage.setItem(key,JSON.stringify({...pending,done:true}));throw Error('Este folio ya fue confirmado. Consulta el historial antes de repetir.');}
  job.jobId=pending.job;job.at=pending.at;job.folio=r.folio;
  return job;
 };
 if(!navigator.locks?.request)throw Error('Actualiza Safari o Chrome para usar folios seguros.');
 return navigator.locks.request('navarro-folio:'+ctx.box,perform);
}
async function confirmFolio(job){
 if(!job.folio)return;
 const ctx=folioContext();if(!ctx)throw Error('Caja sin reconocimiento para confirmar folio.');
 const key=FOLIO_PENDING+ctx.box,p=read(key);
 if(p.job===job.jobId)localStorage.setItem(key,JSON.stringify({...p,done:true}));
 const ackKey=FOLIO_ACK+ctx.box+':'+job.jobId;localStorage.setItem(ackKey,job.jobId);
 try{const r=await folioRequest(ctx,{action:'complete',job:job.jobId});if(r?.confirmed&&r.job===job.jobId)localStorage.removeItem(ackKey)}catch{}
}
function releaseFolio(job){
 if(!job.folio)return;const ctx=folioContext();if(!ctx)return;const k=FOLIO_PENDING+ctx.box;if(read(k).job===job.jobId)localStorage.removeItem(k);
}
let sendingFolios=false;
async function flushFolios(){
 if(sendingFolios)return;let ctx;try{ctx=folioContext()}catch{return}if(!ctx)return;
 sendingFolios=true;try{for(const k of Object.keys(localStorage).filter(k=>k.startsWith(FOLIO_ACK+ctx.box+':')).slice(0,10)){const id=localStorage.getItem(k);const r=await folioRequest(ctx,{action:'complete',job:id});if(r?.confirmed&&r.job===id)localStorage.removeItem(k)}}catch{}finally{sendingFolios=false}
}
setInterval(flushFolios,15000);window.addEventListener('online',flushFolios);

const SALE_KEYS=['navarro_cart_v1','navarro_clavos_importe_v1','navarro_importes_cents_v1','navarro360_precio_caja_activa_v1'];
function saleVersion(){const key=window.NAVARRO_COST_CHECKOUT_V1?.key?.()||'';return SALE_KEYS.map(k=>{try{return localStorage.getItem(k)||''}catch(_){return ''}}).join('|')+(key?'|precio-compra:'+key:'')}
function resetPrintedSale(job,version,printed=true){
 // Solo vaciar una venta si sus productos, importes y datos NO cambiaron
 // mientras Windows confirmaba la cola. Evita borrar una venta nueva.
 let current=null;
 try{current=window.NAVARRO_COBRANZA_ENTREGA?.snapshot?.()||null}catch(_){
  status('✓ Ticket enviado. Se conservó el carrito porque sus datos cambiaron.',false);
  return;
 }
 if(version!==saleVersion()||
   (current&&(current.address!==job.address||current.phone!==job.phone||current.flete!==job.flete))){
  status('✓ Ticket recibido. El carrito cambió durante la impresión y se conservó.',false);
  return;
 }
 try{if(!job.costCheckout&&!job.costPending)window.NAVARRO_PRECIOS_OFICIALES?.afterSale?.(job,read('navarro360_precio_caja_activa_v1'))}catch(e){status('Venta recibida. No se pudo guardar la decisión de precios; revisa el almacenamiento.',true);}
 const clear=$('clear-cart');
 if(!clear||typeof clear.click!=='function'){
  status('✓ Ticket recibido, pero no se pudo vaciar el carrito. Usa Vaciar carrito.',true);
  return;
 }
 try{clear.click()}catch(_){
  status('✓ Ticket recibido, pero no se pudo vaciar el carrito. Usa Vaciar carrito.',true);return;
 }
 // Método oficial: sincroniza carrito, buscador y precio en memoria.
 if(Object.keys(read('navarro_cart_v1')).length){
  status('✓ Ticket recibido, pero el carrito no se vació. Revísalo antes de la siguiente venta.',true);
  return;
 }
 try{window.NAVARRO_COBRANZA_ENTREGA?.reset?.()}catch(_){}
 try{window.NAVARRO_CAJA_EXPRES_V3?.limpiarMetodo?.()}catch(_){}
 for(const id of ['nv-ticket-client','nv-ticket-status','nv-ticket-flete','nv-credit-ref']){
  const field=$(id);if(!field)continue;
  if(field.type==='checkbox')field.checked=false;
  else field.value=id==='nv-ticket-status'?'none':'';
 }
 try{releaseFolio(job)}catch{}
 status((job.folio?'Folio '+job.folio+' · ':'')+(printed?'✓ Ticket enviado a Windows. Carrito limpio para nueva venta.':'Venta finalizada sin imprimir. Carrito limpio para nueva venta.'),false);
}

const REPORTS_ORIGIN='https://navarro-reportes-movil.ferrematerialesnavar.chatgpt.site';
const REPORTS_CHANNEL='navarro-web-sales-v1';
const REPORT_PREFIX='navarro-report-pending:';
let reportsWindow=null,reportsReady=false,lastReady=0,reportDelivery=null,reportLabel=null,reportsTimer=null;
function pendingReportKeys(){
 return Object.keys(localStorage).filter(key=>key.startsWith(REPORT_PREFIX));
}
// V3056: leer cada registro por separado; nunca borrar ni enviar uno ilegible.
function validQueuedSale(sale,key,prefix){
 if(!sale||typeof sale.id!=='string'||!/^[0-9a-z-]{8,80}$/i.test(sale.id)||key!==prefix+sale.id||typeof sale.caja!=='string'||!sale.caja||!Number.isFinite(Date.parse(sale.at))||!Number.isSafeInteger(sale.subtotal)||sale.subtotal<=0||![0,5000].includes(sale.flete)||!Array.isArray(sale.rows)||!sale.rows.length||sale.rows.length>100)return false;
 let sum=0;
 for(const r of sale.rows){
  if(!r||!/^\d{5,30}$/.test(String(r.id))||typeof r.name!=='string'||!r.name||!Number.isFinite(r.qty)||r.qty<=0||r.qty>9999||!Number.isSafeInteger(r.unit)||r.unit<=0||!Number.isSafeInteger(r.total)||r.total<=0)return false;
  sum+=r.total;
 }
 if(sale.metodo==='mixed'&&(sale.estado!=='pagado'||!window.NAVARRO_PAGO_MIXTO_V3316?.parts?.(sale.paymentParts,sale.subtotal+sale.flete)))return false;
 if(sale.metodo!=='mixed'&&sale.paymentParts!==undefined)return false;
 return Number.isSafeInteger(sum)&&sum===sale.subtotal;
}
function inspectQueue(prefix){
 const good=[],bad=[];
 for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
  const raw=localStorage.getItem(key);
  if(raw===null)continue;
  try{
   const sale=JSON.parse(raw);
   if(!validQueuedSale(sale,key,prefix))throw Error('Registro inválido');
   good.push({key,raw,sale});
  }catch{bad.push(key)}
 }
 return {good,bad};
}
function removeAcknowledged(entry){
 // Otra pestaña pudo modificar la cola mientras se esperaba el acuse.
 if(localStorage.getItem(entry.key)===entry.raw)localStorage.removeItem(entry.key);
}
// Rotar lotes para que diez conflictos antiguos no oculten ventas nuevas.
const queueOffsets=new Map();
function queueBatch(name,entries){
 if(!entries.length){queueOffsets.delete(name);return []}
 const previous=queueOffsets.get(name),index=entries.findIndex(x=>x.key===previous);
 const start=index<0?0:(index+1)%entries.length;
 const batch=entries.slice(start).concat(entries.slice(0,start)).slice(0,10);
 return batch;
}
function advanceQueue(name,entry){queueOffsets.set(name,entry.key)}
function queueWarning(n){return n?' · '+n+' registro(s) por revisar; conservados.':''}
function itemRejected(e){return [400,409,413,422].includes(e?.status)}
let automatic=null,sendingAuto=false;
try{automatic=JSON.parse(localStorage.getItem('navarro-ventas-equipo'));}catch{}
async function enrollAutomatic(){
 if(!location.hash.startsWith('#navventas='))return;
 const fragment=location.hash.slice("#navventas=".length);
 history.replaceState(null,'',location.pathname+location.search);
 try{
  const {url,code}=JSON.parse(atob(fragment.replace(/-/g,'+').replace(/_/g,'/')));
  if(!/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)$/.test(url)||!/^[a-f0-9]{64}$/.test(code))throw Error();
  const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(url+'/ventas/alta',{method:'POST',headers:{'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({code}),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error();
  const {token,caja}=await r.json();
  if(!/^[a-f0-9]{64}$/.test(token)||!/^[A-Z0-9_-]{2,30}$/.test(caja))throw Error();
  localStorage.setItem('navarro-ventas-equipo',JSON.stringify({url,token,caja}));location.reload();
 }catch{alert('No se pudo vincular la caja. Genera otro QR en Windows.');}
}
async function bridgePost(input){
 const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(automatic.url+'/ventas/recibir',{method:'POST',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+automatic.token,'content-type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify(input),signal:AbortSignal.timeout(12000)});
 if(!r.ok){const e=Error('HTTP '+r.status);e.status=r.status;throw e;}return r.json();
}
async function automaticFlush(){
 if(sendingAuto)return;
 sendingAuto=true;
 try{
  const q=inspectQueue(REPORT_PREFIX),own=q.good.filter(x=>x.sale.caja===automatic.caja);
  // Un fallo de auditoría no debe detener la entrega de tickets.
  try{sendAudit(own.map(x=>x.key))}catch{}
  let rejected=0;
  for(const entry of queueBatch('auto',own)){
   advanceQueue('auto',entry);
   if(localStorage.getItem(entry.key)!==entry.raw)continue;
   const sale=entry.sale;
   try{
    const ack=await bridgePost(sale);if(!ack?.ok||ack.id!==sale.id)throw Error('Acuse no confirmado');
    try{rememberSale(sale)}catch{} // El acuse del servidor ya confirma el envío.
    removeAcknowledged(entry);
   }catch(e){if(!itemRejected(e))throw e;rejected++}
  }
  if(reportLabel)reportLabel.textContent='Caja '+automatic.caja+' · Pendientes en este dispositivo: '+pendingReportKeys().length+queueWarning(q.bad.length+rejected);
 }catch{if(reportLabel)reportLabel.textContent='Envío pendiente. Reintentaremos automáticamente.';}
 finally{sendingAuto=false;}
}
queueMicrotask(enrollAutomatic);
setInterval(()=>{if(automatic)automaticFlush();},5000);
window.addEventListener('online',()=>{if(automatic)automaticFlush();});
function reportMessage(message){
 if(automatic&&message.type==='audit'){if(message.audit.caja===automatic.caja)bridgePost({...message.audit,operation:'estadoCaja'}).catch(()=>{});return;}
 if(reportsWindow&&!reportsWindow.closed)reportsWindow.postMessage({channel:REPORTS_CHANNEL,...message},REPORTS_ORIGIN);
}
const JOURNAL='navarro-report-audit:';
const localDay=at=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(at));
let lastAudit=0,folioOffset=0;
function rememberSale(sale){
 const key=JOURNAL+localDay(sale.at)+':'+sale.id;
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({id:sale.id,caja:sale.caja,amount:sale.subtotal+sale.flete}));
}
function sendAudit(pending){
 if((!automatic&&!reportsReady)||Date.now()-lastAudit<15000)return;
 const date=localDay(Date.now()), prefix=JOURNAL+date+':';
 let device=localStorage.getItem('navarro-audit-device');
 if(!device){device=crypto.randomUUID();localStorage.setItem('navarro-audit-device',device);}
 const queue=pending.map(k=>JSON.parse(localStorage.getItem(k)));
 queue.forEach(rememberSale);
 const keys=Object.keys(localStorage).filter(k=>k.startsWith(JOURNAL));
 const cutoff=localDay(Date.now()-7*86400000);
 for(const k of keys)if(k.slice(JOURNAL.length,JOURNAL.length+10)<cutoff)localStorage.removeItem(k);
 const rows=keys.filter(k=>k.startsWith(prefix)).map(k=>JSON.parse(localStorage.getItem(k)));
 const boxes=new Set([automatic?.caja||window.NAVARRO_CAJA_IDENTIDAD?.codigo?.()||'SIN_ASIGNAR',...rows.map(r=>r.caja),...queue.map(r=>r.caja)]);
 const historial=window.NAVARRO_HISTORIAL;
 const conFolio=(historial?.list?.()||[]).filter(x=>x.folio);
 const folios=[];
 for(let i=0;i<Math.min(8,conFolio.length);i++){
  const t=conFolio[(folioOffset+i)%conFolio.length],job=historial.get(t.jobId);
  if(job)folios.push({id:t.jobId,at:job.at,amount:t.total,folio:t.folio});
 }
 if(conFolio.length)folioOffset=(folioOffset+8)%conFolio.length;
 for(const caja of boxes){
  const sales=rows.filter(r=>r.caja===caja);
  reportMessage({type:'audit',audit:{device,date,caja,folios,pending:queue.filter(r=>r.caja===caja).length,complete:sales.length<=1000,sales:sales.slice(0,1000).map(({id,amount})=>({id,amount}))}});
 }
 lastAudit=Date.now();
}
function flushReport(){
 if(automatic){automaticFlush();return;}
 if(!reportsWindow||reportsWindow.closed||Date.now()-lastReady>10000)reportsReady=false;
 if(reportsWindow&&!reportsWindow.closed)reportMessage({type:'hello'});
 try{
  const q=inspectQueue(REPORT_PREFIX),pending=q.good;
  try{sendAudit(pending.map(x=>x.key));}catch(_){/* La cola de ventas sigue disponible. */}
  const receipt=read('navarro-report-receipt');
  const first=pending[0]?.sale||null;
  const counts=new Map();
  for(const {sale:{caja}} of pending)counts.set(caja,(counts.get(caja)||0)+1);
  const byBox=[...counts].map(([box,n])=>box+': '+n).join(' · ');
  const label=record=>' · '+String(record.id).slice(-8)+' · '+new Date(record.at).toLocaleTimeString('es-MX');
  if(reportLabel)reportLabel.textContent=[first?'Pendiente de enviar'+label(first)+' · '+pending.length+' pendiente(s) · '+byBox:'',receipt.id?'Guardado en reportes'+label(receipt):'',q.bad.length?'Registros conservados por revisar: '+q.bad.length:''].filter(Boolean).join(' | ')||(reportsReady?'Reportes conectados.':'Abre Panel Navarro para sincronizar.');
  const retry=$('nv-report-retry');
  if(retry)retry.hidden=!first;
  if(!reportsReady||!pending.length) return;
  if(reportDelivery&&Date.now()-reportDelivery.sentAt<18000)return;
  const entry=queueBatch('legacy',pending.filter(x=>x.sale.metodo!=='mixed'))[0];
  if(!entry||localStorage.getItem(entry.key)!==entry.raw)return;
  advanceQueue('legacy',entry);
  reportDelivery={id:entry.sale.id,sentAt:Date.now(),entry};
  reportMessage({type:'sale',sale:entry.sale});
 }catch(_){if(reportLabel)reportLabel.textContent='No se pudo leer la cola de reportes en este navegador.';}
}
window.addEventListener('message',event=>{
 const message=event.data;
 if(event.origin!==REPORTS_ORIGIN||event.source!==reportsWindow||message?.channel!==REPORTS_CHANNEL)return;
 if(message.type==='ready'){
  lastReady=Date.now();
  reportsReady=true;
  return;
 }
 if(message.type==='saved'&&message.id===reportDelivery?.id){
  try{localStorage.setItem('navarro-report-receipt',JSON.stringify({id:message.id,at:new Date().toISOString()}));}catch(_){} try{const entry=reportDelivery.entry;if(entry){try{rememberSale(entry.sale)}catch{} removeAcknowledged(entry);}lastAudit=0;}catch(_){}
  reportDelivery=null;
  flushReport();
 }
});
function assignedBox(){return automatic?.caja||window.NAVARRO_CAJA_IDENTIDAD?.codigo?.()||'';}
function reportSeller(){
 const caja=assignedBox();
 return caja && caja!=='SIN_ASIGNAR' ? caja : 'Invitado';
}
const REVIEW_PREFIX='navarro-revision-pendiente:';
let reviewing=false,reviewUrl=null;
async function postReview(raw,id){
  if(!reviewUrl){
   const config=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(new URL('ventas-publicas.json',document.baseURI),{cache:'no-store',signal:AbortSignal.timeout(8000)});
   if(!config.ok)throw Error();
   const {url}=await config.json();
   if(!/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)$/.test(url))throw Error();
   reviewUrl=url;
  }
   const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(reviewUrl+'/ventas/por-confirmar',{method:'POST',headers:{'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:raw,credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
   if(!r.ok){const e=Error('HTTP '+r.status);e.status=r.status;throw e;}const ack=await r.json();if(!ack?.ok||ack.id!==id)throw Error();

}
function transportState(){return window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.()||{}}
function bridgeConnected(){return transportState().confirmado===true}
function localBridge(){return bridgeConnected()&&transportState().modo==='local'}
async function preflight(){if(!bridgeConnected())try{await window.NAVARRO_PUENTE_TRANSPORTE_V3104?.comprobar?.()}catch{}return bridgeConnected()}
function requireOnlineSale(){if(localCartPending())throw Error('Hay un alta local en el carrito. Finaliza en efectivo sin imprimir; se sincronizará al confirmar el producto.');if(localBridge())return;if(navigator.onLine===false||window.NAVARRO_OFFLINE_SNAPSHOT||transportState().estado==='sin-respuesta')throw Error('Sin conexión confirmada. Conserva el carrito y utiliza el cierre local en efectivo si está habilitado. Si recuperaste Internet, recarga para actualizar precios.');}
function requireLocalCash(job,method){if(localBridge()&&(method!=='cash'||job.state!=='pagado'||job.address||job.flete||job.creditClientId||$('nv-cobro-domicilio')?.checked||job.rows.some(r=>r.id==='7777000010')))throw Error('La red local de emergencia admite inicialmente efectivo de mostrador. Otros métodos y domicilios requieren Internet.');}
function markRetiredOrder(codes,revision){window.NAVARRO_CATALOGO_ACTIVO_V1?.markRejected(codes,revision);void window.NAVARRO_INHABILITAR_V1?.refresh();}
async function retiredCartFromResponse(response,job){
 let codes=[],revision;try{
  const body=await response.json(),ordered=new Set(job.rows.map(row=>row.id));
  revision=body?.catalogRevision;
  if(Array.isArray(body?.inactiveCodes))codes=body.inactiveCodes.filter(id=>typeof id==='string'&&ordered.has(id));
 }catch{}
 markRetiredOrder(codes,revision);
}
async function confirmGuestOrder(method){
 if(window.NAVARRO_COST_CHECKOUT_V1?.active?.())throw Error('El precio de compra requiere cierre de mostrador verificado por Windows; no se enviará como pedido por confirmar.');
 if(pendingReturn())throw Error('Termina o descarta la devolución del carrito antes de confirmar un pedido.');
 const guest=!pair;
 if(!guest){
  if(localBridge())throw Error('Los pedidos a domicilio requieren Internet. El carrito se conserva.');
  requireNoOfflineClose();requireOnlineSale();
 }
 if(busy||(pair&&!$('nv-cobro-domicilio')?.checked))throw Error('Revisa el pedido antes de confirmar.');
 busy=true;
 try{
  if(acceptedPrint())throw Error('Hay una venta pendiente de cierre. Resuélvela antes de crear otro pedido.');
  const job=buildTicket(),version=saleVersion();
  const pickup=!pair&&!$('nv-cobro-domicilio')?.checked;
  if(pickup){if(job.flete||job.rows.some(r=>r.id==='7777000010'))throw Error('Retira el flete para recoger en sucursal.');job.address='RECOGER EN SUCURSAL';job.phone='';}
  else if(!job.address.trim())throw Error('Escribe la dirección de entrega.');
  const creditChoice=pair&&method==='credit'?window.NAVARRO_CLIENTES_V299?.selection?.('cobrar'):null;
  if(creditChoice){job.creditClientId=creditChoice.id;job.creditBox=creditChoice.box;}else{delete job.creditClientId;delete job.creditBox;}
  const labels=pickup?{cash:'Recoger en sucursal · Efectivo',card:'Recoger en sucursal · Tarjeta',transfer:'Recoger en sucursal · Transferencia por verificar',credit:'Recoger en sucursal · Pagar al recoger'}:{cash:'Efectivo al entregar',card:'Llevar terminal para cobrar',transfer:'Transferencia por verificar',credit:pair?'Método por definir':'Pagar al recibir'};
  if(!labels[method])throw Error('Selecciona una forma de pago.');
  const record={caja:guest?'SIN_ASIGNAR':assignedBox()||'SIN_ASIGNAR',vendedor:guest?'Invitado':reportSeller(),estado:'cobrar',metodo:'credit',reference:labels[method],address:job.address,phone:job.phone,subtotal:job.subtotal,flete:job.flete,rows:job.rows.map(({id,name,qty,unit,total})=>({id,name,qty,unit,total}))};
  if(pair)record.pagoMostrador=method;
  const key=ORDER_KEY,signature=JSON.stringify([record,job.address,job.phone]);
  const previous=JSON.parse(localStorage.getItem(key)||'null');
  let pending=nextOrder(previous,signature,record,job);
  if(pending!==previous)localStorage.setItem(key,JSON.stringify(pending));
  job.jobId=pending.record.id;job.at=pending.record.at;
  job.state=pair&&method!=='credit'?'pagado':'cobrar';
  job.reference=job.state==='pagado'?'Pagado en mostrador. Entregar sin cobrar.':labels[method];
  if(pair){await allocateFolio(job,method,'domicilio');if(version!==saleVersion())throw Error('El carrito cambió. Revisa el pedido.');pending.record.id=job.jobId;pending.record.at=job.at;localStorage.setItem(key,JSON.stringify(pending));}
  const raw=JSON.stringify(pending.record);
  const saveShare=window.NAVARRO_CAJA_EXPRES_V3?.guardarTicketPedido;
  function draft(reason,autoState='pending'){
   if(typeof saveShare==='function')saveShare(job,method,true,{unconfirmed:true,reason,autoState});
   return {folio:job.jobId,received:false,reason,autoState};
  }
  let sendingGuest=null;
  if(guest){
   // Conservar el pedido antes de abrir otra aplicación: iOS puede pausar esta página.
   pending={...pending,retryLocal:true,retryStarted:pending.retryStarted||Date.now()};
   localStorage.setItem(key,JSON.stringify(pending));
   if(window.NAVARRO_PEDIDOS_COLA)sendingGuest=window.NAVARRO_PEDIDOS_COLA.submit(pending.record);
  }
  if(sendingGuest){
   const result=await sendingGuest;
   if(result.persistent||result.state!=='pending'){
    const latest=read(key);
    if(latest.record?.id===pending.record.id&&latest.retryLocal){
     delete latest.retryLocal;localStorage.setItem(key,JSON.stringify(latest));
    }
   }
   if(result.state==='rejected'&&result.reason===422){markRetiredOrder(result.inactiveCodes,result.catalogRevision);return draft(422,'rejected');}
   if(result.state!=='received')return draft(result.reason,result.state);
  }else if(guest&&navigator.onLine===false){
   pending={...pending,retryLocal:true,retryStarted:pending.retryStarted||Date.now()};
   localStorage.setItem(key,JSON.stringify(pending));
   return draft('offline');
  }else {
  let response;
  try{
   const receiver='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/pedidos';
   const post=guest?window.fetch.bind(window):window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch;
   response=await post(receiver,{
    method:'POST',headers:{'Content-Type':'application/json'},body:raw,
    credentials:'omit',redirect:'error',signal:AbortSignal.timeout(guest?6500:15000)
   });
   if(!response.ok)throw Error();
   const receipt=await response.json();
   if(!receipt.ok||receipt.id!==pending.record.id)throw Error();
  }catch{
   if(guest){
    const code=response?.status;
    if(code>=400&&code<500&&![408,425,429].includes(code)){
     const latest=read(key);
     if(latest.record?.id===pending.record.id&&latest.retryLocal){delete latest.retryLocal;localStorage.setItem(key,JSON.stringify(latest));}
     if(code===422)await retiredCartFromResponse(response,job);
     return draft(code,'rejected');
    }
    pending={...pending,retryLocal:true,retryStarted:pending.retryStarted||Date.now()};
    localStorage.setItem(key,JSON.stringify(pending));
    return draft('no-confirmado');
   }
   if(response?.status===422){await retiredCartFromResponse(response,job);throw Error('Quita del carrito los productos que ya no se ofrecen. El pedido y su carrito se conservaron para revisión.');}
   throw Error(response?.status===409?'El folio ya existe con datos distintos. Conservamos tu carrito para revisarlo.':'No se confirmó el pedido en el panel'+(response?.status?' (HTTP '+response.status+')':' (sin respuesta)')+'. Se conservó el carrito y su folio. Reintenta el mismo pedido, no crees otro.');
  }
  }
  job.jobId=pending.record.id;
  job.at=pending.record.at;
  job.state=pair&&method!=='credit'?'pagado':'cobrar';
  job.reference=job.state==='pagado'?'Pagado en mostrador. Entregar sin cobrar.':labels[method];
  if(!window.NAVARRO_HISTORIAL?.record(job,method)){
   if(!guest)throw Error('Pedido recibido. Conservamos el carrito para guardar su ticket en este dispositivo.');
   if(typeof saveShare==='function')saveShare(job,method,true);
   return {folio:job.jobId,received:true};
  }
  // Seguimiento complementario: no interrumpe el pedido confirmado.
  try{if(pair)window.dispatchEvent(new CustomEvent('navarro:pedido-confirmado',{detail:{job,method,box:window.NAVARRO_INVENTARIO_V22?.estado?.()?.caja}}))}catch(_){}
  const share=window.NAVARRO_CAJA_EXPRES_V3?.guardarTicketPedido;
  if(typeof share==='function')share(job,method,!pair);
  await confirmFolio(job);
  // Pickup marker is a reception instruction, not a delivery address. The original
  // empty address must be used when verifying that the local cart did not change.
  resetPrintedSale(pickup?{...job,address:''}:job,version,false);
  if(!Object.keys(read('navarro_cart_v1')).length&&read(key).record?.id===job.jobId)localStorage.removeItem(key);
  return {folio:job.folio||job.jobId,received:true};
 }finally{busy=false}
}
window.NAVARRO_CONFIRMAR_PEDIDO=confirmGuestOrder;
let retryingGuestBackup=false;
async function retryGuestOrders(force=false){
 const queue=window.NAVARRO_PEDIDOS_COLA;
 if(!queue||retryingGuestBackup||navigator.onLine===false)return;
 retryingGuestBackup=true;
 try{
  const p=read(ORDER_KEY);
  if(p.retryLocal&&p.record?.caja==='SIN_ASIGNAR'){
   const result=Date.now()-(p.retryStarted||Date.now())>=48*60*60*1000?{state:'expired'}:await queue.submit(p.record);
   const current=read(ORDER_KEY);
   if(current.record?.id===p.record.id&&(result.persistent||result.state!=='pending')){
    delete current.retryLocal;localStorage.setItem(ORDER_KEY,JSON.stringify(current));
   }
   if(result.state!=='pending')window.dispatchEvent(new CustomEvent('navarro:pedido-estado-local',{detail:{id:p.record.id,state:result.state,reason:result.reason,inactiveCodes:result.inactiveCodes,catalogRevision:result.catalogRevision}}));
  }
  await queue.flush(force).catch(()=>{});
 }catch{}finally{retryingGuestBackup=false;}
}
window.addEventListener('online',()=>retryGuestOrders(true));
window.addEventListener('pageshow',()=>retryGuestOrders(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)retryGuestOrders(true)});
setInterval(()=>{if(!document.hidden)retryGuestOrders()},12000);
navigator.serviceWorker?.addEventListener('message',e=>{
 if(e.data?.type==='NAVARRO_PEDIDO_ESTADO')window.dispatchEvent(new CustomEvent('navarro:pedido-estado-local',{detail:e.data}));
});
// Si el vendedor vacía el carrito deliberadamente, el intento no debe bloquear
// ni confundirse con una compra nueva de productos idénticos.
document.addEventListener('click',e=>{
 if(busy||!e.target?.closest?.('#clear-cart'))return;
 const old=read(ORDER_KEY);if(!old.record?.id)return;
 setTimeout(()=>{
  if(busy||Object.keys(read('navarro_cart_v1')).length||read(ORDER_KEY).record?.id!==old.record.id)return;
  try{archiveOrder(old);localStorage.removeItem(ORDER_KEY);
   const ctx=folioContext();if(ctx){const k=FOLIO_PENDING+ctx.box,p=read(k);if(p.job===old.record.id){archiveAttempt('navarro-folio-anterior:'+ctx.box+':',p.job,p);localStorage.removeItem(k)}}
  }catch(e){status(e.message,true)}
 },0);
},true);
async function sendReviews(){
 if(reviewing)return;
 reviewing=true;
 try{
  const q=inspectQueue(REVIEW_PREFIX);let rejected=0;
  for(const entry of queueBatch('review',q.good)){
   advanceQueue('review',entry);
   if(localStorage.getItem(entry.key)!==entry.raw)continue;
   try{
    await postReview(entry.raw,entry.sale.id);
    removeAcknowledged(entry);
    if(reportLabel&&!automatic)reportLabel.textContent='Ticket recibido por el panel · Por confirmar · '+entry.sale.id.slice(-8);
   }catch(e){if(!itemRejected(e))throw e;rejected++}
  }
  if(reportLabel&&!automatic&&(q.bad.length||rejected))reportLabel.textContent='Cola de revisión'+queueWarning(q.bad.length+rejected);
 }catch{reviewUrl=null;if(reportLabel&&!automatic)reportLabel.textContent='Ticket guardado en este dispositivo. Pendiente de enviar para revisión.';}
 finally{reviewing=false;}
}
setInterval(sendReviews,15000);
window.addEventListener('online',sendReviews);
queueMicrotask(sendReviews);
function queueReport(job,meta){
 try{
  if(job.costCheckout&&(!automatic||automatic.caja!==meta.caja))return false;
  const record={id:job.jobId,...(job.folio?{folio:String(job.folio)}:{}),at:job.at,caja:meta.caja,vendedor:meta.vendedor,
   estado:job.state||'none',...(job.state==='cobrar'&&job.reference?{reference:job.reference}:{}),metodo:meta.paymentMethod,subtotal:job.subtotal,flete:job.flete,...(meta.paymentMethod==='mixed'?{paymentParts:validatedMixed(job).paymentParts}:{}),...(job.costCheckout?{costCheckout:job.costCheckout}:{}),
   rows:job.rows.map(({id,name,qty,unit,total})=>({id:String(id),name,qty,unit,total}))};
  if(!validQueuedSale(record,REPORT_PREFIX+record.id,REPORT_PREFIX))return false;
  // No sustituir una venta previamente encolada si un reintento trae datos distintos.
  for(const prefix of [REPORT_PREFIX,REVIEW_PREFIX]){
   const raw=localStorage.getItem(prefix+record.id);if(!raw)continue;
   const old=JSON.parse(raw);const {at:oldAt,...a}=old,{at:newAt,...b}=record;
   if(JSON.stringify(a)!==JSON.stringify(b))return false;
   if(prefix===REPORT_PREFIX)flushReport();else sendReviews();return true;
  }
  if(record.metodo!=='mixed'&&!automatic&&!reportsReady){
   const key=REVIEW_PREFIX+record.id,raw=JSON.stringify(record);localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)return false;sendReviews();return true;
  }
  const key=REPORT_PREFIX+record.id,raw=JSON.stringify(record);localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)return false;
  try{rememberSale(record);}catch(_){} lastAudit=0;
  flushReport();
  return true;
 }catch(_){return false;}
}
// V3145: efectivo de mostrador, con diario durable y folio oficial al reconectar.
const OFF_PREFIX='navarro-v3145-venta-offline:',OFF_GRANT='navarro-v3145-caja-verificada';
let offSync=false,offGrantBusy=false,offRecovery=false,offCursor='',offRetryTimer=0,offLastError='',offLastAck=0;
const offlineChanged=()=>{paintOfflineQueue();window.dispatchEvent(new Event('navarro:ventas-locales-cambio'))};
function localCartPending(){return window.NAVARRO_ALTA_CARRITO_V3311?.contiene?.()===true}
const offlineMode=()=>localCartPending()||!localBridge()&&(navigator.onLine===false||!!window.NAVARRO_OFFLINE_SNAPSHOT||transportState().estado==='sin-respuesta');
function localDependencies(job){
 const out=[];
 for(const r of job.rows){
  const a=window.NAVARRO_ALTA_CARRITO_V3311;
  if(!a?.esLocal?.(r.id))continue;
  const dep=a.dependencia(r.id);
  if(!dep||dep.originalCode!==r.id||dep.name!==r.name)throw Error('No se comprobó el alta local de '+r.name+'. Conserva el carrito.');
  out.push(dep);
 }return out;
}
function validLocalDependencies(x){
 const d=x.dependencies;if(d===undefined)return !x.syncJob;
 if(!Array.isArray(d)||d.length>100)return false;
 const seen=new Set();
 for(const dep of d){
  if(typeof dep.id!=='string'||!(/^[a-f0-9-]{36}$/i.test(dep.id))||!/^\d{5,30}$/.test(dep.originalCode)||typeof dep.name!=='string'||seen.has(dep.originalCode)||!x.job.rows.some(r=>r.id===dep.originalCode&&r.name===dep.name))return false;
  seen.add(dep.originalCode);
 }
 if(x.syncJob){
  const a=x.job,b=x.syncJob;
  if(typeof x.syncHash!=='string'||!/^([a-f0-9]{64})$/.test(x.syncHash)||a.rows.length!==b.rows?.length)return false;
  const {rows:ar,folio:af,...am}=a,{rows:br,folio:bf,...bm}=b;
  if(JSON.stringify(am)!==JSON.stringify(bm)||af!==bf)return false;
  for(let i=0;i<ar.length;i++){
   const {id:old,...r}=ar[i],{id:newId,...z}=br[i];
   if(JSON.stringify(r)!==JSON.stringify(z)||!/^\d{5,30}$/.test(newId)||old!==newId&&!seen.has(old))return false;
  }
 }
 return true;
}
async function resolveOfflineAlta(x,expectedRaw){
 if(!x.dependencies?.length)return true;
 if(x.syncJob)return validLocalDependencies(x)&&x.syncHash===await saleHash(x.syncJob,'cash','offline-cash');
 const api=window.NAVARRO_ALTAS_LOCALES_V3310;if(!api)return false;
 if(x.dependencies.some(d=>!api.resolver(d)))try{await api.sincronizar?.()}catch{}
 const map=new Map(x.dependencies.map(d=>[d.originalCode,api.resolver(d)]));
 if([...map.values()].some(id=>!/^\d{5,30}$/.test(id||'')))return false;
 // Stable UUID, amount, captured ticket and original journal remain intact.
 // Persist the authoritative rows AND their hash BEFORE requesting the only folio.
 x.syncJob={...x.job,rows:x.job.rows.map(r=>({...r,id:map.get(r.id)||r.id}))};
 x.syncHash=await saleHash(x.syncJob,'cash','offline-cash');
 persistOffline(x,expectedRaw);return true;
}
function offlineIdentity(){
 const ctx=folioContext();
 if(!ctx||!automatic||automatic.caja!==ctx.box||!/^[a-f0-9]{64}$/i.test(automatic.token||''))throw Error('Esta caja necesita vinculación de reportes y folios antes de cobrar sin Internet.');
 return ctx;
}
function grantValid(ctx,grant,now=Date.now()){return grant.box===ctx.box&&grant.deviceId===ctx.deviceId&&Number.isFinite(grant.at)&&now>=grant.at&&now-grant.at<=48*3600000}
async function prepareOfflineGrant(){
 if(offGrantBusy||!bridgeConnected()||document.hidden)return;
 offGrantBusy=true;
 try{
  const ctx=offlineIdentity(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();
  if(!i?.reconocido||i.caja!==ctx.box)return;
  if(grantValid(ctx,read(OFF_GRANT))&&Date.now()-read(OFF_GRANT).at<1800000)return;
  const check=await folioRequest(ctx,{action:'check'});
  if(check?.version!==303)return;
  const grant={box:ctx.box,deviceId:ctx.deviceId,at:Date.now()};
  localStorage.setItem(OFF_GRANT,JSON.stringify(grant));
 }catch{}finally{offGrantBusy=false;paintOfflineQueue()}
}
// Efectivo ya recibido: misma venta y folio, sin generar un segundo pedido.
function validateOfflineDelivery(job, delivery){
 const address=job.address??'',phone=job.phone??'';
 if(typeof address!=='string'||address.length>260||typeof phone!=='string'||(phone&&!/^[+()\d\s.\-]{5,30}$/.test(phone)))throw Error('Revisa la dirección y el teléfono de entrega.');
 if(delivery&&(!address.trim()||address==='RECOGER EN SUCURSAL'))throw Error('Escribe la dirección de entrega antes de guardar la venta.');
 if(!delivery&&(address||phone||job.flete))throw Error('Confirma el domicilio antes de guardar la venta con flete.');
 if(job.rows.some(r=>r.id==='7777000010'))throw Error('Para guardar sin Internet, configura el flete en Domicilio en lugar de agregarlo como producto.');
}
// V3345: huella adicional del diario, incluye UUID/fecha sin cambiar contrato de folios.
async function offlineJournalHash(x){
 const {folio,...job}=x.job;
 const data=[x.v,x.box,x.deviceId,x.version,x.hash,job,x.delivery===true,x.dependencies||[]];
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));
 return Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
}
async function verifyOfflineJournal(x){
 if(x.hash!==await saleHash(x.job,'cash','offline-cash')||
    (x.journalHash!==undefined&&x.journalHash!==await offlineJournalHash(x))||
    (x.syncJob&&x.syncHash!==await saleHash(x.syncJob,'cash','offline-cash')))
  throw Error('La venta local no coincide con su registro original. Se conservó para revisión; no repitas el cobro.');
}
function offlineRecord(key,x){
 if(!x||x.v!==1||key!==OFF_PREFIX+x.job?.jobId||!['closing','ready'].includes(x.phase)||typeof x.version!=='string'||typeof x.hash!=='string'||!FOLIO_BOXES.includes(x.box)||typeof x.deviceId!=='string'||x.job.state!=='pagado'||x.job.creditClientId||!Array.isArray(x.job.rows)||(x.delivery!==undefined&&x.delivery!==true)||x.job.folio&&!/^[0-9]{4,12}$/.test(x.job.folio))throw Error('Registro offline inválido: '+key);
 validateOfflineDelivery(x.job,x.delivery===true);
 if(!/^[a-f0-9]{64}$/.test(x.hash)||x.journalHash!==undefined&&!/^[a-f0-9]{64}$/.test(x.journalHash)||x.reportAck!==undefined&&typeof x.reportAck!=='boolean'||x.reportAck&&!x.job.folio)throw Error('Huella o acuse local inválido: '+key);
 if(!validLocalDependencies(x))throw Error('Relación de alta local inválida: '+key);
 const sale=offlineSale(x);if(!validQueuedSale(sale,REPORT_PREFIX+sale.id,REPORT_PREFIX))throw Error('Importes offline inválidos: '+key);
 return x;
}
function offlineSale(x){
 const j=x.job;return {id:j.jobId,...(j.folio?{folio:j.folio}:{}),at:j.at,caja:x.box,vendedor:x.box,estado:'pagado',metodo:'cash',subtotal:j.subtotal,flete:j.flete,rows:j.rows.map(({id,name,qty,unit,total})=>({id,name,qty,unit,total}))};
}
function inspectOfflineEntries(){
 const good=[],bad=[];
 for(const key of Object.keys(localStorage).filter(k=>k.startsWith(OFF_PREFIX))){
  const raw=localStorage.getItem(key);if(raw===null)continue;
  try{good.push({key,raw,x:offlineRecord(key,JSON.parse(raw))})}catch{bad.push(key)}
 }
 good.sort((a,b)=>Date.parse(a.x.job.at)-Date.parse(b.x.job.at)||a.key.localeCompare(b.key));return {good,bad};
}
function offlineEntries(){
 const q=inspectOfflineEntries();
 if(q.bad.length)throw Error(q.bad.length+' registro(s) local(es) requiere(n) revisión. No se eliminaron.');
 return q.good;
}
function checkOfflineCapacity(x){
 const key='navarro-v3266-reserva-offline:'+x.job.jobId;
 const sample=' '.repeat(JSON.stringify(x).length+1024);
 try{
  localStorage.setItem(key,sample);
  if(localStorage.getItem(key)!==sample)throw Error('No se verificó espacio');
 }catch{
  throw Error('Este dispositivo no tiene espacio para otra venta sin Internet. El carrito y las ventas guardadas se conservan. Reconecta para sincronizar antes de cobrar.');
 }finally{
  try{localStorage.removeItem(key)}catch{}
 }
}
function persistOffline(x,expectedRaw){const k=OFF_PREFIX+x.job.jobId,raw=JSON.stringify(x);offlineRecord(k,x);if(expectedRaw!==undefined&&localStorage.getItem(k)!==expectedRaw)throw Error('El diario local cambió; se conservó el registro existente.');localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se pudo conservar la venta en este equipo. No se vació el carrito.');}
function offlineItems(){const out=Object.create(null);try{for(const {x} of inspectOfflineEntries().good){if(x.reportAck)continue;for(const row of (x.syncJob||x.job).rows){const dep=x.dependencies?.find(d=>d.originalCode===row.id);const id=dep?window.NAVARRO_ALTAS_LOCALES_V3310?.resolver?.(dep)||row.id:row.id;if(id==='00000'||id==='7777000010')continue;out[id]=Math.round(((out[id]||0)+row.qty)*1000)/1000}}}catch{}return out}
function pendingOfflineClose(){return offlineEntries().find(e=>e.x.phase==='closing')?.x||null}
function requireNoOfflineClose(){if(pendingOfflineClose())throw Error('Hay un cierre de efectivo local pendiente. Utiliza Recuperar cierre sin Internet antes de realizar otra venta.')}
function offlineStatus(){try{const q=inspectOfflineEntries(),rows=q.good,total=rows.reduce((n,e)=>n+e.x.job.subtotal+e.x.job.flete,0);return {count:rows.length,total,closing:rows.some(e=>e.x.phase==='closing')||q.bad.length>0,enviadas:rows.filter(e=>e.x.reportAck).length,ilegibles:q.bad.length,...(q.bad.length?{error:q.bad.length+' registro(s) ilegible(s), conservado(s) · '+rows.length+' legibles · '+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(total/100)}:{}),ultimoError:offLastError,ultimoAcuse:offLastAck||null}}catch(e){return {count:0,total:0,error:e.message,closing:true}}}
// V3315: resumen de colas de solo lectura; únicamente esta caja.
function saleSyncState(){
 const own=window.NAVARRO_FOTOS_COMPARTIDAS_V3141?.cajaFoto?.();
 if(!own)return null;
 const ctx=folioContext();if(!ctx||ctx.box!==own)return null;
 const ids=new Set(),panel=new Set(),offline=new Set(),close=new Set(),review=new Set();
 let invalid=0,other=0;
 for(const key of Object.keys(localStorage).filter(k=>k.startsWith(OFF_PREFIX))){
  try{const x=offlineRecord(key,JSON.parse(localStorage.getItem(key)));
   if(x.box!==own||x.deviceId!==ctx.deviceId){other++;continue}
   ids.add(x.job.jobId);offline.add(x.job.jobId);
   if(x.phase==='closing')close.add(x.job.jobId);
  }catch{invalid++}
 }
 for(const prefix of [REPORT_PREFIX,REVIEW_PREFIX]){
  const q=inspectQueue(prefix);invalid+=q.bad.length;
  for(const {sale} of q.good){
   if(sale.caja!==own){other++;continue}
   ids.add(sale.id);(prefix===REPORT_PREFIX?panel:review).add(sale.id)
  }
 }
 try{const x=acceptedPrint();if(x){if(x.meta.caja===own){ids.add(x.job.jobId);close.add(x.job.jobId)}else other++}}catch{invalid++}
 return {pendientes:ids.size,offline:offline.size,panel:panel.size,revision:review.size,cierres:close.size,ilegibles:invalid,otras:other,sincronizando:!!(offSync||sendingAuto||reviewing)};
}
function paintOfflineQueue(){
 const b=$('nv3145-offline-recover'),s=$('nv3145-offline-queue'),f=$('nv-no-print');
 if(!s||!b)return;
 const q=offlineStatus();let verified=false;try{verified=grantValid(offlineIdentity(),read(OFF_GRANT))}catch{}
 s.hidden=!pair;s.textContent=q.error||('Ventas sin Internet pendientes: '+q.count+' · '+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(q.total/100)+(offlineMode()?' · '+(verified?'Efectivo local habilitado':'Caja sin autorización local reciente'):' · '+(offSync?'Sincronizando…':verified?'Caja preparada para desconexión':'Preparando autorización local')));
 b.hidden=!q.closing;b.disabled=busy||offSync;
 if(f)f.textContent=offlineMode()?'Guardar venta en efectivo sin Internet':'Finalizar venta sin imprimir';
 const p=$('nv-print-ticket-button');if(p&&!busy)p.textContent=(offlineMode()||localBridge())?'🖨 Guardar e imprimir sin Internet':'🖨 Imprimir';
 if(localBridge())s.textContent+=' · RED LOCAL CONFIRMADA';
 if(q.enviadas)s.textContent+=' · '+q.enviadas+' recibidas en Windows; folio pendiente (Panel e inventario aún por comprobar)';
 if(q.ultimoError)s.textContent+=' · '+q.ultimoError;
}
async function recoverOfflineClose(x,manual=false){
 const job=x.job,ctx=offlineIdentity();
 if(ctx.box!==x.box||ctx.deviceId!==x.deviceId)throw Error('Recupera la venta desde su caja original.');
 const raw=JSON.stringify(x);await verifyOfflineJournal(x);
 const unchanged=()=>{const now=offlineIdentity();return now.box===ctx.box&&now.deviceId===ctx.deviceId&&now.deviceToken===ctx.deviceToken&&now.token===ctx.token&&localStorage.getItem(OFF_PREFIX+job.jobId)===raw};
 if(!unchanged())throw Error('Cambió el diario o la caja. No repitas el cobro.');
 if(!window.NAVARRO_HISTORIAL?.record?.(job,'cash'))throw Error('No se guardó el historial local. Conserva la venta y utiliza Recuperar cierre sin Internet.');
 const cart=read('navarro_cart_v1');
 if(Object.keys(cart).length){
  let same=false;try{same=x.version===saleVersion()&&x.hash===await saleHash(buildTicket(),'cash','offline-cash')}catch{}
  if(!same){
   if(!manual||!confirm('La venta local ya está guardada, pero el carrito actual es diferente. ¿Conservar el carrito y cerrar únicamente el registro anterior?'))throw Error('La venta local está guardada. No repitas el cobro; revisa el cierre pendiente.');
  }else{
   if(!unchanged())throw Error('Cambió el diario o la caja. No repitas el cobro.');
   resetPrintedSale(job,x.version,false);
   if(Object.keys(read('navarro_cart_v1')).length||window.NAVARRO_CART_STORAGE_V3057?.ok?.()===false)throw Error('Venta local guardada; falta vaciar el carrito. No repitas el cobro.');
  }
 }
 if(!unchanged())throw Error('Cambió el diario o la caja. No repitas el cobro.');
 x.phase='ready';persistOffline(x,raw);offlineChanged();
 status('✓ Efectivo guardado localmente. Referencia '+job.jobId.slice(0,8)+' · Pendiente de sincronizar.',false);
}
async function saveOfflineCash(print=false){
 if(window.NAVARRO_COST_CHECKOUT_V1?.active?.())throw Error('El precio de compra de este expediente requiere confirmación de Windows. No se guardará una venta al costo sin comprobar.');
 if(!offlineMode()&&!(print&&localBridge()))throw Error('La conexión está disponible; utiliza el cierre normal.');
 const ctx=offlineIdentity();
 if(!grantValid(ctx,read(OFF_GRANT))&&bridgeConnected())await prepareOfflineGrant();
 if(!grantValid(ctx,read(OFF_GRANT)))throw Error('Esta caja no tiene autorización local reciente. Conecta Internet y espera Caja preparada para desconexión.');
 if(!navigator.locks?.request)throw Error('Actualiza el navegador para guardar ventas locales de forma segura.');
 return navigator.locks.request('navarro-offline-cierre:'+ctx.box,async()=>{
  const reserved=read(FOLIO_PENDING+ctx.box);if(acceptedPrint()||pendingOfflineClose()||(reserved.job&&!reserved.done)||read(ORDER_KEY).record?.id)throw Error('Existe un cierre o pedido anterior pendiente. No se generará una segunda venta.');
  if(Object.keys(localStorage).some(k=>k.startsWith('navarro-recuperador-v3044-pendiente:'))||localStorage.getItem('navarro-recuperador-v3044-activo'))throw Error('Termina la recuperación del presupuesto antes de cobrar sin Internet.');
  offlineEntries(); // Revisa la integridad del diario; no limita por número de ventas.
  const payment=window.NAVARRO_CAJA_EXPRES_V3?.prepararFinalizacion?.();
  const job=buildTicket(),version=saleVersion(),method=window.NAVARRO_CAJA_EXPRES_V3?.metodoConfirmado?.(job);
  const delivery=!!$('nv-cobro-domicilio')?.checked||!!job.address;
  if(payment?.method!=='cash'||method!=='cash'||job.state!=='pagado'||job.creditClientId)throw Error('Sin Internet solo se permite efectivo ya recibido. Para crédito, tarjeta o cobro al entregar, recupera la conexión.');
  validateOfflineDelivery(job,delivery);
  const hash=await saleHash(job,'cash','offline-cash');
  const deps=localDependencies(job);
  const x={v:1,phase:'closing',box:ctx.box,deviceId:ctx.deviceId,version,hash,job,...(deps.length?{dependencies:deps}:{}),...(delivery?{delivery:true}:{}),reportAck:false};
  x.journalHash=await offlineJournalHash(x);
  checkOfflineCapacity(x);
  if(!confirm('¿Confirmas que recibiste '+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format((job.subtotal+job.flete)/100)+' de esta venta en efectivo'+(delivery?' a domicilio':'')+'? Se guardará localmente '+(print?'y se preparará el comprobante provisional':'sin imprimir')+'. Recibirá folio al reconectar.'))return;
  if(version!==saleVersion()||hash!==await saleHash(buildTicket(),'cash','offline-cash')||(!offlineMode()&&!(print&&localBridge())))throw Error('Cambió la venta o la conexión. Revisa el carrito.');
  try{persistOffline(x,null)}catch{throw Error('No se guardó el cierre local. El carrito se conserva. Si ya recibiste efectivo, no lo cobres de nuevo: reconecta y revisa la venta.');}
  offlineChanged();
  await recoverOfflineClose(x);
  return x.job.jobId;
 });
}
async function autoRecoverOffline(){
 if(busy||offSync||offRecovery||document.hidden||!navigator.locks?.request)return;
 let x,ctx;try{x=pendingOfflineClose();if(!x)return;ctx=offlineIdentity();if(ctx.box!==x.box||ctx.deviceId!==x.deviceId)return}catch{return}
 offRecovery=true;busy=true;
 try{await navigator.locks.request('navarro-offline-cierre:'+ctx.box,{ifAvailable:true},async lock=>{if(!lock)return;const current=pendingOfflineClose();if(!current||current.job.jobId!==x.job.jobId)return;const cart=read('navarro_cart_v1');if(Object.keys(cart).length){if(current.version!==saleVersion()||current.hash!==await saleHash(buildTicket(),'cash','offline-cash'))return}await recoverOfflineClose(current)})}catch(e){offLastError='Cierre local por revisar: '+e.message}finally{busy=false;offRecovery=false;offlineChanged()}
}
function scheduleOfflineSync(delay=1000){clearTimeout(offRetryTimer);offRetryTimer=setTimeout(()=>{void flushOfflineCash()},delay)}
async function flushOfflineCash(){
 // LAN para impresión/lectura no demuestra que Panel/inventario hayan aplicado la venta.
 if(offSync||busy||!bridgeConnected()||localBridge()||document.hidden||!navigator.locks?.request)return;
 let ctx,auto;try{ctx=offlineIdentity();auto={...automatic};if(window.NAVARRO_INVENTARIO_V22?.estado?.()?.reconocido!==true)return;if(!inspectOfflineEntries().good.some(e=>e.x.phase==='ready'&&e.x.box===ctx.box&&e.x.deviceId===ctx.deviceId))return}catch{return}
 const verifyContext=()=>{
  const current=offlineIdentity();
  if(current.box!==ctx.box||current.deviceId!==ctx.deviceId||current.token!==ctx.token||current.deviceToken!==ctx.deviceToken||automatic?.token!==auto.token||automatic?.url!==auto.url||automatic?.caja!==auto.caja||!bridgeConnected()||localBridge())throw Error('Cambió la caja o la conexión; se conservó la venta local.');
 };
 offSync=true;let advanced=false;paintOfflineQueue();
 try{await navigator.locks.request('navarro-offline-cierre:'+ctx.box,async()=>{
  const all=inspectOfflineEntries().good.filter(e=>e.x.phase==='ready'&&e.x.box===ctx.box&&e.x.deviceId===ctx.deviceId);const last=all.findIndex(e=>e.key===offCursor),start=last<0?0:(last+1)%all.length;
  for(const {key,x,raw} of all.slice(start).concat(all.slice(0,start)).slice(0,1)){
   let expectedRaw=raw;
   offCursor=key;
   if(busy||!bridgeConnected())break;
   verifyContext();await verifyOfflineJournal(x);verifyContext();
   if(localStorage.getItem(key)!==expectedRaw)throw Error('El diario local cambió; se conservó el registro.');
   if(!await resolveOfflineAlta(x,expectedRaw)){offLastError='Esperando confirmación del producto nuevo. La venta está guardada; no la cobres de nuevo.';continue;}
   expectedRaw=JSON.stringify(x);await verifyOfflineJournal(x);verifyContext();
   if(localStorage.getItem(key)!==expectedRaw)throw Error('El diario local cambió; se conservó el registro.');
   // Reserva idempotente: UUID, caja, huella y centavos comprobados también tras reinicio.
   const r=await folioRequest(ctx,{action:'reserve',job:x.job.jobId,hash:x.syncHash||x.hash,cents:x.job.subtotal+x.job.flete});
   verifyContext();
   if(r?.job!==x.job.jobId||r.box!==ctx.box||!/^[0-9]{4,12}$/.test(r.folio)||Number(r.folio)<1||x.job.folio&&r.folio!==x.job.folio)throw Error('Folio offline no coincide con la reserva original.');
   if(!x.job.folio){x.job.folio=r.folio;if(x.syncJob)x.syncJob.folio=r.folio;persistOffline(x,expectedRaw);expectedRaw=JSON.stringify(x);}
   if(localStorage.getItem(key)!==expectedRaw)throw Error('El diario local cambió; se conservó el registro.');
   if(!x.reportAck){
    const sale=offlineSale(x.syncJob?{...x,job:x.syncJob}:x),ack=await bridgePost(sale);
    verifyContext();if(ack?.ok!==true||ack.id!==sale.id)throw Error('No se confirmó la recepción de la venta en Windows.');
    x.reportAck=true;persistOffline(x,expectedRaw);expectedRaw=JSON.stringify(x);offlineChanged();
    try{rememberSale(sale)}catch{}
   }
   const done=await folioRequest(ctx,{action:'complete',job:x.job.jobId});
   verifyContext();if(done?.confirmed!==true||done.job!==x.job.jobId||done.folio!==x.job.folio||done.box!==ctx.box)throw Error('El folio confirmado no coincide. Se conservó la venta.');
   const saved=x.syncJob?window.NAVARRO_HISTORIAL?.confirmarFolioLocalRemapeado?.(x.job,x.syncJob):window.NAVARRO_HISTORIAL?.confirmarFolioLocal?.(x.job);
   if(saved!==true)throw Error('No se actualizó el historial del folio local.');
   // No eliminar una versión que otra pestaña haya alterado tras el acuse.
   if(localStorage.getItem(key)!==JSON.stringify(x))throw Error('El diario cambió antes de cerrar la sincronización. Se conservó.');
   localStorage.removeItem(key);try{localStorage.removeItem('navarro-pcprint-v3323:'+x.job.jobId)}catch{}advanced=true;offLastError='';offLastAck=Date.now();
  }
 })}catch(e){offLastError='Sincronización pendiente: '+e.message;}finally{offSync=false;offlineChanged();if(advanced&&offlineStatus().count&&bridgeConnected())scheduleOfflineSync(1200)}
}
// Adaptador de devoluciones del carrito. Se prepara con la identidad ya vinculada.
function returnKey(ctx){return 'navarro-devolucion-v3157:'+ctx.deviceId+':'+ctx.box}
async function returnPost(ctx,body,printReceipt=false){
 const route=printReceipt?'/devoluciones-v3157-imprimir':'/devoluciones-v3157';
 const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(ctx.url+route,{
  method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),
  headers:{Authorization:'Bearer '+ctx.token,'content-type':'application/json','ngrok-skip-browser-warning':'true'},
  body:JSON.stringify({...body,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken})
 });
 const ack=await r.json();
 if(!r.ok||!ack.ok)throw Error(ack.error||'El puente no confirmó la devolución.');
 if(folioContext()?.deviceId!==ctx.deviceId||folioContext()?.box!==ctx.box)throw Error('Cambió la caja. Reabre la caja original.');
 return ack;
}
function storedReturn(key){
 const raw=localStorage.getItem(key);
 if(!raw)return null;
 const value=JSON.parse(raw);
 if(!value.id||!Array.isArray(value.rows))throw Error('Revisa el borrador antes de cobrar.');
 return value;
}
function persistReturn(key,value){
 const raw=JSON.stringify(value);localStorage.setItem(key,raw);
 if(localStorage.getItem(key)!==raw)throw Error('No se pudo conservar la devolución.');
}
async function stageReturn(rows){
 const ctx=folioContext();if(!ctx)throw Error('Vincula esta caja.');
 if(!navigator.locks)throw Error('Abre NAVARRO en un navegador actualizado para aplicar la devolución.');
 const key=returnKey(ctx);
 return navigator.locks.request(key,{ifAvailable:true},async lock=>{
  if(!lock)throw Error('La devolución se está preparando en otra pestaña.');
  if(storedReturn(key))throw Error('Ya hay una devolución pendiente en esta caja.');
  requireNoOfflineClose();
  if(!Array.isArray(rows)||!rows.length)throw Error('Agrega un producto a la devolución.');
  const ready=await returnPost(ctx,{action:'check'});
  if(!ready.cartReady||!ready.byProductReady||ready.box!==ctx.box)throw Error('La recepción de devoluciones está desactivada.');
  persistReturn(key,{id:crypto.randomUUID(),rows,cartLater:true});
  window.dispatchEvent(new Event('navarro:devolucion-carrito'));
  status('Saldo a favor preparado. Agrega los productos de la compra y finaliza el carrito.',false);
 });
}
function pendingReturn(){
 if(!Object.keys(localStorage).some(k=>k.startsWith('navarro-devolucion-v3157:')))return null;
 const ctx=folioContext();return ctx&&storedReturn(returnKey(ctx));
}
function returnCartTotals(gross){
 const draft=pendingReturn();if(!draft)return null;
 if(!Number.isSafeInteger(gross)||gross<0)throw Error('Importe de compra inválido.');
 if((draft.request||!draft.cartLater)&&draft.version!==saleVersion())throw Error(draft.request?'Hay una operación por recuperar. No vuelvas a cobrar.':'Cambió el carrito. Revisa o descarta la devolución preparada antes de cobrar.');
 const total=draft.rows.reduce((n,r)=>n+Math.round(r.qtyMilli*r.unitCents/1000),0);
 if(!Number.isSafeInteger(total)||total<=0)throw Error('No se confirmó el descuento de devolución.');
 const applied=Math.min(gross,total),net=gross-applied,refund=total-applied;
 if(draft.request){
  const {operation,confirmation}=draft.request;
  if(operation.sale.expectedGross!==gross||confirmation.receivedCents!==net||confirmation.refundCents!==refund)throw Error('El folio está pendiente; no vuelvas a cobrar.');
 }
 return {gross,total,applied,net,refund:gross?refund:0,waitingForPurchase:gross===0};
}
async function finishReturn(print){
 if(!navigator.locks)throw Error('Esta caja requiere un navegador con bloqueo de cobros entre pestañas.');
 const ctx=folioContext();
 return navigator.locks.request(returnKey(ctx),{ifAvailable:true},lock=>{
   if(!lock)throw Error('La devolución se está finalizando en otra pestaña.');
   return submitReturn(print);
 });
}
async function validateReturnQuote(ctx,operation,receivedCents,refundCents){
 const result=await returnPost(ctx,{action:'validate',operation});
 if(result.version!==3157||result.id!==operation.id||result.mode!==operation.mode||result.netCents!==receivedCents||result.refundCents!==refundCents)
  throw Error('No se confirmaron los importes. No hagas movimientos de dinero todavía.');
 return Array.isArray(result.stockWarnings)?result.stockWarnings:[];
}
function returnStockNotice(rows,warnings){
 const products=new Map(rows.map(row=>[row.code,row.name]));
 const lines=warnings.filter(w=>products.has(w?.code)&&Number.isFinite(w.registeredQty)&&Number.isFinite(w.requestedQty)&&w.registeredQty<w.requestedQty)
   .map(w=>products.get(w.code)+': stock registrado '+w.registeredQty+', venta '+w.requestedQty);
 return lines.length?'Aviso: stock en cero o insuficiente según el inventario.\n'+lines.slice(0,5).join('\n')+(lines.length>5?'\nY '+(lines.length-5)+' productos más.':'')+'\nSi tienes la mercancía físicamente, puedes continuar.\n\n':'';
}
async function submitReturn(print){
 const ctx=folioContext(),key=returnKey(ctx),draft=storedReturn(key);
 const amount=n=>(n/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'});
 if(!draft)throw Error('Este borrador ya se cerró en otra pestaña.');
 if(acceptedPrint()||offSync)throw Error('Resuelve primero el cierre pendiente de la caja.');
 requireNoOfflineClose();
 if(!draft.request){
   if(window.NAVARRO_COST_CHECKOUT_V1?.active?.())throw Error('Finaliza la devolución por separado antes de vender al precio de compra.');
   if(!draft.cartLater&&draft.version!==saleVersion())throw Error('Cambió el carrito. Descarta la devolución y vuelve a prepararla.');
   window.NAVARRO_CAJA_EXPRES_V3.prepararFinalizacion();
   const job=buildTicket(),method=window.NAVARRO_CAJA_EXPRES_V3.metodoConfirmado(job);
   if(job.state!=='pagado'||!['cash','card','transfer'].includes(method)||job.address||job.flete||job.creditClientId||$('nv-cobro-domicilio')?.checked)throw Error('La devolución requiere una compra pagada de mostrador.');
   const rows=job.rows.map(r=>{
     const qtyMilli=Math.round(r.qty*1000);
     if(r.special||Math.abs(qtyMilli-r.qty*1000)>0.000001||Math.round(qtyMilli*r.unit/1000)!==r.total)throw Error('Importe o cantidad incompatible.');
     return {code:r.id,name:r.name,qtyMilli,unitCents:r.unit};
   });
   if(!job.rows.length)throw Error('Agrega productos de la nueva compra para aplicar el saldo a favor.');
   const version=saleVersion();
   const {gross,net,refund,waitingForPurchase}=returnCartTotals(job.subtotal+job.flete);
   if(waitingForPurchase)throw Error('Agrega productos de la nueva compra para aplicar el saldo a favor.');
   const operation={id:draft.id,mode:'cart',rows:draft.rows,sale:{method,flete:job.flete,rows,expectedGross:gross,expectedNet:net,expectedRefund:refund,acceptExcess:refund>0}};
   const stockWarnings=await validateReturnQuote(ctx,operation,net,refund);
   if(version!==saleVersion())throw Error('Cambió el carrito durante la validación. No confirmes el cobro.');
   if(!window.confirm(returnStockNotice(rows,stockWarnings)+'Confirma una sola vez el movimiento en caja. Cobrado: '+amount(net)+'. Devuelto en efectivo: '+amount(refund)+'.'))return;
   if(version!==saleVersion())throw Error('Cambió el carrito durante la confirmación. Revisa los importes antes de volver a intentar.');
   draft.version=version;draft.job=job;draft.print=print;
   draft.request={action:'commit',operation,confirmation:{confirmed:true,receivedCents:net,refundCents:refund}};
   persistReturn(key,draft);
 }
 const ack=await returnPost(ctx,draft.request);
 if(ack.id!==draft.id||ack.record?.caja!==ctx.box||!/^\d{4,12}$/.test(ack.folio||'')||ack.ticket?.netCents!==draft.request.confirmation.receivedCents)throw Error('Acuse incompatible. Conserva el carrito.');
 if(ack.folioPending)throw Error('El folio '+ack.folio+' se está conciliando. No vuelvas a cobrar.');
 // Guardar el comprobante antes de limpiar; una reimpresión no crea otra venta.
 const receiptKey='navarro-comprobante-v3157:'+draft.id;
 localStorage.setItem(receiptKey,JSON.stringify(ack));
 if(!localStorage.getItem(receiptKey))throw Error('No se pudo guardar el comprobante.');
 let printed=false;
 if(draft.print&&!print){
   if(!window.confirm('La devolución ya está registrada con el folio '+ack.folio+'. ¿Cerrar sin enviar otra impresión? No vuelvas a cobrar.'))return;
 }else if(draft.print){
   let result;
   const stop=()=>Error('La devolución ya está registrada con el folio '+ack.folio+'. La impresión no se confirmó. Revisa el papel antes de reintentar; no vuelvas a cobrar.');
   try{result=await returnPost(ctx,{id:draft.id},true)}catch{throw stop()}
   if(result.id!==draft.id||result.folio!==ack.folio||result.queued!==true||result.recorded!==false)throw stop();
   printed=true;
 }
 resetPrintedSale({...draft.job,folio:ack.folio},draft.version,printed);
 if(saleVersion()===draft.version)throw Error('Devolución confirmada. Revisa el carrito antes de continuar.');
 localStorage.removeItem(key);
 window.dispatchEvent(new Event('navarro:devolucion-carrito'));
 status('Devolución confirmada · Folio '+ack.folio+' · Cobrado '+amount(ack.ticket.netCents),false);
}
async function cashReturn(rows,ui={}){
 const progress=stage=>{try{ui.onProgress?.(stage)}catch{}};
 const confirmCash=async info=>{
  // The return form provides its own visible confirmation inside its containing dialog.
  // Never depend on a native browser prompt after an asynchronous quote.
  if(typeof ui.confirm!=='function')throw Error('Cierra y vuelve a abrir Devoluciones para confirmar en pantalla.');
  if(ui.signal?.aborted)return false;
  return (await ui.confirm(info))===true&&!ui.signal?.aborted;
 };
 const ctx=folioContext();
 if(!ctx||!navigator.locks)throw Error('Vincula la caja para devolver efectivo.');
 const key='navarro-efectivo-v3157:'+ctx.deviceId+':'+ctx.box;
 return navigator.locks.request(key,{ifAvailable:true},async lock=>{
  if(!lock)throw Error('Otra pestaña está confirmando la devolución.');
  let request=JSON.parse(localStorage.getItem(key)||'null');
  if(!request){
   if(ui.signal?.aborted)return null;
   if(acceptedPrint()||offSync||pendingReturn())throw Error('Resuelve el movimiento pendiente antes de devolver efectivo.');
   requireNoOfflineClose();
   progress('checking');
   const state=await returnPost(ctx,{action:'check'});
   if(!state.cashReady||state.box!==ctx.box)throw Error('La recepción de efectivo está desactivada.');
   if(!state.byProductReady&&!(ctx.box==='COMPUTADORA'&&state.pilot))throw Error('Devoluciones reales aún no están habilitadas en esta caja.');
   if(state.pilot?.used)throw Error('La prueba ya tiene un folio. No vuelvas a devolver efectivo.');
   if(!rows.length)throw Error('Agrega al menos un producto.');
   const total=rows.reduce((n,r)=>n+Math.round(r.qtyMilli*r.unitCents/1000),0);
   if(state.pilot&&(rows.length!==1||rows[0].code!==state.pilot.code||rows[0].qtyMilli!==state.pilot.qtyMilli||
     rows[0].unitCents!==state.pilot.unitCents||rows[0].restore!==true))throw Error('Primera prueba: solo 1 kg de cemento gris de $8, en buen estado.');
   const operation={id:state.pilot?.id||crypto.randomUUID(),mode:'cash',rows};
   progress('validating');
   await validateReturnQuote(ctx,operation,0,total);
   if(!await confirmCash({type:'cash',totalCents:total}))return null;
   if(folioContext()?.deviceId!==ctx.deviceId||folioContext()?.box!==ctx.box)throw Error('La caja cambió. Abre la caja original antes de confirmar.');
   request={action:'commit',operation,confirmation:{confirmed:true,receivedCents:0,refundCents:total}};
   persistReturn(key,request);
  }
  if(ui.signal?.aborted)return null;
  progress('recording');
  let ack;
  try{ack=await returnPost(ctx,{action:request.action,operation:request.operation,confirmation:request.confirmation});}
  catch(err){
   const detail=err?.name==='TimeoutError'||err?.name==='AbortError'?'':(err?.message?' '+err.message:'');
   throw Error('No se confirmó el registro.'+detail+' Recupera esta misma devolución sin volver a entregar dinero.');
  }
  if(ack.id!==request.operation.id||ack.caja!==ctx.box||ack.refundCents!==request.confirmation.refundCents||!/^\d{4,12}$/.test(ack.folio||''))throw Error('Revisa el acuse antes de otra devolución.');
  if(ack.folioPending)throw Error('Conserva el folio '+ack.folio+'. El dinero ya se registró; recupera el mismo folio sin volver a devolver efectivo.');
  persistReturn('navarro-comprobante-v3157:'+ack.id,ack);
  window.dispatchEvent(new Event('navarro:comprobante-devolucion'));
  if(request.printReview===true){
   if(!await confirmCash({type:'receipt',folio:ack.folio,totalCents:ack.refundCents}))return null;
  }else{
   progress('printing');
   try{
    const print=await returnPost(ctx,{id:ack.id},true);
    if(print.id!==ack.id||print.folio!==ack.folio||print.queued!==true||print.recorded!==false)throw Error('Impresión no confirmada');
   }catch{
    persistReturn(key,{...request,printReview:true});
    throw Error('Efectivo registrado · Folio '+ack.folio+'. Revisa el papel. No vuelvas a devolver efectivo; recupera este mismo folio.');
   }
  }
  localStorage.removeItem(key);
  return ack.folio;
 });
}
window.NAVARRO_DEVOLUCION_CARRITO=Object.freeze({
 preparar:stageReturn,efectivo:cashReturn,totalesCarrito:returnCartTotals,
 efectivoPorRecuperar(){
  const ctx=folioContext();
  return !!(ctx&&localStorage.getItem('navarro-efectivo-v3157:'+ctx.deviceId+':'+ctx.box));
 },
 async comprobar(){const ctx=folioContext();if(!ctx)throw Error('Vincula esta caja primero.');return returnPost(ctx,{action:'check'});},
 estadoPreparado(){
  const d=pendingReturn();if(!d)return null;
  const total=d.rows.reduce((n,r)=>n+Math.round(r.qtyMilli*r.unitCents/1000),0);
  return {total,porRecuperar:!!d.request};
 },
 async descartar(){
  const ctx=folioContext();if(!ctx)return;
  if(!navigator.locks)throw Error('Abre NAVARRO en un navegador actualizado.');
  const key=returnKey(ctx);
  return navigator.locks.request(key,{ifAvailable:true},lock=>{
   if(!lock)throw Error('La devolución está en proceso en otra pestaña.');
   const d=storedReturn(key);
   if(d?.request)throw Error('Movimiento enviado. Reintenta para recuperar el mismo folio.');
   localStorage.removeItem(key);
   window.dispatchEvent(new Event('navarro:devolucion-carrito'));
  });
 }
});

async function finishWithoutPrint(){
 if(!pair||busy||offSync)return;
 busy=true;
 try{
  if(pendingReturn()){await finishReturn(false);return;}
  // If the device already knows the bridge is unavailable, never make the
  // cashier wait for another WAN + LAN timeout. A cached page may still close
  // CASH locally after reconnection; server validation happens in the queue.
  if(offlineMode()){await saveOfflineCash();if(bridgeConnected())scheduleOfflineSync(900);return;}
  await preflight();
  if(offlineMode()){await saveOfflineCash();if(bridgeConnected())scheduleOfflineSync(900);return;}
  requireNoOfflineClose();requireOnlineSale();
  const previous=acceptedPrint();
  if(previous){
   if(previous.printed!==false)throw Error('Hay una impresión aceptada pendiente. Revisa su cierre antes de finalizar otra venta.');
   if(!await matchesClose(previous))throw Error('Hay una venta sin impresión pendiente. Utiliza Revisar cierre pendiente.');
   await closeAccepted(previous);return;
  }
  if(typeof window.NAVARRO_CAJA_EXPRES_V3?.prepararFinalizacion!=='function')throw Error('Recarga NAVARRO 360 para preparar el pago.');
  window.NAVARRO_CAJA_EXPRES_V3.prepararFinalizacion();
  const job=buildTicket(),version=saleVersion();
  if(job.state==='none')throw Error('Elige PAGADO o POR COBRAR antes de finalizar.');
  // Mantener la protección de versiones anteriores para cierres iniciados antes de actualizar.
  if(localStorage.getItem('navarro-finalizada-sin-impresion')===version)throw Error('Esta venta ya se finalizó. Consulta el historial antes de repetir.');
  if(!window.confirm((job.costPending?'¿Registrar crédito con importe PROVISIONAL de referencia por ':'¿Finalizar esta venta por ')+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format((job.subtotal+job.flete)/100)+' sin imprimir?'))return;
  const method=window.NAVARRO_CAJA_EXPRES_V3?.metodoConfirmado?.(job)||'unknown';
  requireLocalCash(job,method);attachMixed(job,method);
  const meta={caja:automatic?.caja||window.NAVARRO_CAJA_IDENTIDAD?.codigo?.()||'SIN_ASIGNAR',vendedor:reportSeller(),paymentMethod:method};
  const hash=await saleHash(job,method,'sin-imprimir');
  await allocateFolio(job,method,'sin-imprimir');
  if(version!==saleVersion())throw Error('El carrito cambió. Revisa los productos antes de finalizar.');
  if(method==='mixed'&&!window.NAVARRO_PAGO_MIXTO_V3316.equalPayment(job,window.NAVARRO_CAJA_EXPRES_V3?.pagoMixtoConfirmado?.(job),job.subtotal+job.flete))throw Error('Cambió el desglose mixto. Conserva el folio y recupera el pago original.');
  const x={v:1,version,hash,job,meta,folioBox:job.folio?folioContext()?.box:null,printed:false,reportSaved:false,historySaved:false};
  keepAccepted(x);
  await closeAccepted(x);
 }catch(err){status(err.message,true);}finally{busy=false;paintOfflineQueue();}
}

function setupReports(button){
 const controls=document.createElement('div');controls.id='nv3086-report-controls';
 controls.style.cssText='margin:0 0 12px;font:13px system-ui;color:#195233';
 controls.innerHTML='<button type="button" hidden>Conectar reportes</button> <button type="button" id="nv-report-retry" hidden>Reintentar envío</button> <button type="button" id="nv-no-print">Finalizar venta sin imprimir</button><div role="status"></div>';
 const refLabel=document.createElement('label');
 refLabel.textContent='Nombre o referencia de cobranza (opcional) ';
 const ref=document.createElement('input');
 ref.id='nv-credit-ref';ref.maxLength=100;ref.autocomplete='off';
 const collections=document.createElement('a');
 collections.href=REPORTS_ORIGIN+'/?vista=cobranza';
 collections.target='_blank';collections.rel='noopener';
 collections.textContent='Consultar pendientes y abonar';
 controls.appendChild(collections);
 const previousOrders=document.createElement('details');previousOrders.style.cssText='margin:8px 0;font:12px system-ui';
 const summary=document.createElement('summary');summary.textContent='Pedidos anteriores por revisar';previousOrders.appendChild(summary);
 const previousList=document.createElement('div');previousOrders.appendChild(previousList);
 function showPrevious(){
  previousList.replaceChildren();
  const keys=Object.keys(localStorage).filter(k=>k.startsWith(ORDER_ARCHIVE));
  previousOrders.hidden=!keys.length;
  if(!keys.length)return;
  const note=document.createElement('p');note.textContent='Intentos conservados en este dispositivo. Comprueba el panel antes de volver a enviarlos; no se reenvían solos.';previousList.appendChild(note);
  for(const k of keys.reverse()){
   const p=read(k),r=p.record;if(!r)continue;
   const line=document.createElement('p');line.textContent=(r.at||'')+' · '+(r.address||'Sin dirección')+' · '+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format((Number(r.subtotal)+Number(r.flete))/100)+' · ID: '+r.id;previousList.appendChild(line);
  }
 }
 previousOrders.addEventListener('toggle',()=>{if(previousOrders.open)showPrevious()});
 const recoverAccepted=document.createElement('button');recoverAccepted.type='button';recoverAccepted.textContent='Revisar cierre pendiente';recoverAccepted.style.cssText='width:100%;min-height:42px;border:1px solid #acbea9;border-radius:9px;color:#805323;background:#fff8e7;font-weight:800;margin:6px 0';
 const updateAccepted=()=>{try{recoverAccepted.hidden=localStorage.getItem(PRINT_ACCEPTED)===null}catch{recoverAccepted.hidden=false}};
 recoverAccepted.onclick=async()=>{
  if(busy)return;
  busy=true;recoverAccepted.disabled=true;
  try{
   const x=acceptedPrint();if(!x)return;
   if(!confirm('Folio '+(x.job.folio||x.job.jobId)+' · '+(x.printed===false?'venta sin impresión':'ticket aceptado por Windows')+'. ¿Completar su registro sin imprimir?'))return;
   // Si el carrito cambió, conservarlo: terminar solo los registros del ticket original.
   if(!await matchesClose(x)){
    if(!x.reportSaved){if(!queueReport(x.job,x.meta))throw Error('No se pudo guardar el reporte.');x.reportSaved=true;keepAccepted(x)}
    if(!x.historySaved){if(window.NAVARRO_HISTORIAL?.record?.(x.job,x.meta.paymentMethod)!==true)throw Error('No se pudo guardar el historial.');x.historySaved=true;keepAccepted(x)}
    await confirmCloseFolio(x);
    try{window.NAVARRO_CAJA_EXPRES_V3?.guardarTicketVenta?.(x.job,x.meta.paymentMethod,!pair)}catch{}
    if(!confirm('Registro del ticket completado. El carrito actual es distinto y se conservará. ¿Retirar el aviso? Verifica que no corresponda a la venta ya cobrada.'))return;
    releaseFolio(x.job);localStorage.removeItem(PRINT_ACCEPTED);status('Cierre recuperado sin reimprimir; carrito actual conservado.',false);
   }else await closeAccepted(x);
  }catch(e){status(e.message,true)}
  finally{busy=false;recoverAccepted.disabled=false;updateAccepted()}
 };
 controls.appendChild(recoverAccepted);updateAccepted();setInterval(updateAccepted,3000);
 controls.appendChild(previousOrders);showPrevious();
 setInterval(()=>{if(previousOrders.open)showPrevious();else previousOrders.hidden=!Object.keys(localStorage).some(k=>k.startsWith(ORDER_ARCHIVE))},3000);
 refLabel.appendChild(ref);
 controls.appendChild(refLabel);
 const syncRef=()=>{const method=$('nv-ce-v2-method');refLabel.hidden=method?method.value!=='credit':$('nv-ticket-status')?.value!=='cobrar';};
 document.addEventListener('change',syncRef);
 document.addEventListener('input',syncRef);
 syncRef();
 if(automatic){controls.querySelector('button').hidden=true;collections.hidden=true;}
 reportLabel=controls.querySelector('[role="status"]');
 controls.querySelector('button').addEventListener('click',()=>{
  reportsWindow=window.open(REPORTS_ORIGIN+'/','navarro-reportes');
  if(!reportsWindow){reportLabel.textContent='Permite abrir Panel Navarro en otra pestaña para sincronizar.';return;}
  reportsReady=false;
  lastReady=0;
  reportDelivery=null;
  clearInterval(reportsTimer);
  reportsTimer=setInterval(flushReport,4000);
  flushReport();
 });
 const finish=controls.querySelector('#nv-no-print');
 const offlineLabel=document.createElement('p');offlineLabel.id='nv3145-offline-queue';offlineLabel.setAttribute('role','status');offlineLabel.style.cssText='font:700 13px/1.4 system-ui;color:#82521a';
 const offlineRecover=document.createElement('button');offlineRecover.type='button';offlineRecover.id='nv3145-offline-recover';offlineRecover.textContent='Recuperar cierre sin Internet';offlineRecover.hidden=true;
 finish.after(offlineLabel,offlineRecover);
 offlineRecover.onclick=async()=>{if(busy||offSync)return;busy=true;try{const x=pendingOfflineClose();if(x)await recoverOfflineClose(x,true)}catch(e){status(e.message,true)}finally{busy=false;paintOfflineQueue()}};
 finish.textContent='Terminar sin imprimir';finish.addEventListener('click',finishWithoutPrint);
 controls.querySelector('#nv-report-retry').addEventListener('click',()=>{
  if(!reportsWindow||reportsWindow.closed||!reportsReady){controls.querySelector('button').click();return;}
  reportDelivery=null;flushReport();
 });
 const host=button.parentElement;
 // Mantener tres acciones consecutivas; referencia antes, configuración y avisos después.
 refLabel.style.cssText='display:block;margin:8px 0;font:13px system-ui;color:#195233';
 ref.style.cssText='display:block;width:100%;box-sizing:border-box;min-height:40px;border:1px solid #b7d1c1;border-radius:9px;padding:8px;font:16px system-ui';
 refLabel.id='nv-credit-ref-label';
 host.insertBefore(refLabel,button);
 host.insertBefore(finish,button);
 const settings=$('nv-printer-settings');
 if(settings?.parentElement===host)settings.after(controls);else button.after(controls);
 const css=document.createElement('style');css.textContent='#nv-credit-ref-label[hidden]{display:none!important}#nv-no-print,#nv-print-ticket-button,#nv-draft-entry{background:#205e40!important;color:#fff!important;width:100%;min-height:53px;margin:10px 0 9px;border:0;border-radius:12px;font:850 15px system-ui;cursor:pointer;box-shadow:0 2px 6px #163d2928}#nv-draft-entry[hidden]{display:none!important}';document.head.appendChild(css);
 setTimeout(syncRef,0);
 flushReport();
}

const PRINT_ACCEPTED='navarro-v3066-impresion-aceptada';
function acceptedPrint(){
 const raw=localStorage.getItem(PRINT_ACCEPTED);if(raw===null)return null;
 const x=JSON.parse(raw);
 if(!x||x.v!==1||typeof x.version!=='string'||typeof x.hash!=='string'||!x.job?.jobId||!x.meta||typeof x.meta.caja!=='string')throw Error('Hay un cierre de impresión inválido. No se modificó el registro.');
 return x;
}
function keepAccepted(x){
 const raw=JSON.stringify(x);localStorage.setItem(PRINT_ACCEPTED,raw);
 if(localStorage.getItem(PRINT_ACCEPTED)!==raw)throw Error('No se pudo conservar el cierre de impresión.');
}
async function matchesClose(x){
 try{if(x.version!==saleVersion())return false;const job=buildTicket(),method=window.NAVARRO_CAJA_EXPRES_V3?.metodoConfirmado?.(job)||'unknown';attachMixed(job,method);return x.hash===await saleHash(job,method,x.printed===false?'sin-imprimir':'imprimir')}catch{return false}
}
async function confirmCloseFolio(x){
 if(x.job.folio){const ctx=folioContext();if(!ctx||ctx.box!==(x.folioBox||x.meta.caja))throw Error('Comprueba la caja que reservó el folio antes de cerrar.');}
 await confirmFolio(x.job);
}
async function closeAccepted(x){
 const job=x.job,method=x.meta.paymentMethod;
 if(!x.reportSaved){
  if(!queueReport(job,x.meta))throw Error('No se guardó el envío al panel. Utiliza Revisar cierre pendiente para recuperar el mismo registro sin duplicar.');
  x.reportSaved=true;keepAccepted(x);
 }
 if(!x.historySaved){
  if(window.NAVARRO_HISTORIAL?.record?.(job,method)!==true)throw Error('Falta guardar el historial. Utiliza Revisar cierre pendiente para recuperarlo.');
  x.historySaved=true;keepAccepted(x);
 }
 await confirmCloseFolio(x);
 if(!await matchesClose(x))throw Error('El carrito o el pago cambió. Se conservaron los datos actuales. Utiliza Revisar cierre pendiente.');
 try{window.NAVARRO_CAJA_EXPRES_V3?.guardarTicketVenta?.(job,method,!pair)}catch{}
 resetPrintedSale(job,x.version,x.printed!==false);
 if(Object.keys(read('navarro_cart_v1')).length||window.NAVARRO_CART_STORAGE_V3057?.ok?.()===false)throw Error('El ticket ya fue aceptado. Se conserva el cierre hasta verificar que el carrito se vació.');
 localStorage.removeItem(PRINT_ACCEPTED);
 if(x.recorded===false)status('Ticket aceptado por Windows. El servidor informó que su registro no se confirmó; revisa el panel.',true);
}
async function autoPrint(event){
 if(!pair){event.preventDefault();event.stopImmediatePropagation();return;}
 event.preventDefault();event.stopImmediatePropagation();
 if(busy||offSync)return;
 busy=true;try{
  if(pendingReturn()){await finishReturn(true);return;}
  if(!offlineMode())await preflight();
  if(offlineMode()||localBridge()){
   const id=await saveOfflineCash(true);
   if(id){
    const r=await printSavedOffline(id);
    status(r.ok?(r.system?'Venta guardada. Confirma la impresora y el papel en el sistema.':r.duplicate?'Comprobante ya enviado. Revisa el papel.':'Venta guardada; comprobante provisional enviado a Windows. Confirma el papel.'):'Venta guardada. '+r.error+' Recupera el ticket desde Tickets recientes, sin volver a cobrar.',!r.ok);
    if(bridgeConnected())scheduleOfflineSync(900);
   }
   return;
  }
  requireNoOfflineClose();requireOnlineSale()
 }catch(e){status(e.message,true);return}finally{busy=false}
 const button=$('nv-print-ticket-button');
 let job;
 try{if(typeof window.NAVARRO_CAJA_EXPRES_V3?.prepararFinalizacion!=='function')throw Error('Recarga NAVARRO 360 para preparar el pago.');window.NAVARRO_CAJA_EXPRES_V3.prepararFinalizacion();job=buildTicket()}catch(err){status(err.message||'Carrito no válido',true);return}
 const version=saleVersion();
 // La forma de pago se toma ANTES del envío; NO se añade al trabajo
 // de Windows para conservar el protocolo de la POS-58-Series.
 let confirmedMethod=null;
 try{confirmedMethod=window.NAVARRO_CAJA_EXPRES_V3?.metodoConfirmado?.(job)||null}catch(_){}
 // Metadatos opcionales para el resumen local de cajas V12. No alteran el ticket ni SIFO.
 try{requireLocalCash(job,confirmedMethod);attachMixed(job,confirmedMethod)}catch(e){status(e.message,true);return}
 const reportVendor=reportSeller();
 const saleMeta={caja:automatic?.caja||window.NAVARRO_CAJA_IDENTIDAD?.codigo?.()||'SIN_ASIGNAR',paymentMethod:confirmedMethod||'unknown'};
 busy=true;button.disabled=true;const label=button.textContent;button.textContent='⏳ Enviando a impresora…';
 const ctrl=new AbortController();let timeout;
 try{
  const hash=await saleHash(job,confirmedMethod||'unknown','imprimir'),previous=acceptedPrint();
  if(previous){if(previous.printed===false||previous.version!==version||previous.hash!==hash)throw Error('Hay una venta pendiente de cierre. Consulta el aviso de cierre y no repitas el cobro.');await closeAccepted(previous);return;}
      await allocateFolio(job,confirmedMethod||'unknown','imprimir');
  if(version!==saleVersion())throw Error('El carrito cambió. Revisa los productos antes de imprimir.');
  if(confirmedMethod==='mixed'&&!window.NAVARRO_PAGO_MIXTO_V3316.equalPayment(job,window.NAVARRO_CAJA_EXPRES_V3?.pagoMixtoConfirmado?.(job),job.subtotal+job.flete))throw Error('Cambió el desglose mixto. Conserva el folio y recupera el pago original.');
  timeout=setTimeout(()=>ctrl.abort(),20000);
  const response=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(pair.url.replace(/\/$/,'')+'/print',{
   method:'POST',mode:'cors',cache:'no-store',credentials:'omit',
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+pair.token,'ngrok-skip-browser-warning':'true'},
   body:JSON.stringify({...job,creditClientId:undefined,creditBox:undefined,saleMeta}),signal:ctrl.signal
  });
  let result={};try{result=await response.json()}catch(_){}
  if(!response.ok||!result.ok)throw Error(result.error||'No se pudo enviar el ticket a Windows');
  const accepted={v:1,version,hash,job,meta:{...saleMeta,vendedor:reportVendor},folioBox:job.folio?folioContext()?.box:null,recorded:result.recorded,printed:true,reportSaved:false,historySaved:false};
  keepAccepted(accepted);
  await closeAccepted(accepted);
 }catch(err){
  let saved=false;try{saved=!!acceptedPrint()}catch{saved=true}
  status(saved?'Cierre pendiente: '+err.message:'No se confirmó la impresión: '+(err.name==='AbortError'?'conexión agotada':err.message||'revisa el puente en Windows')+'. Verifica Windows antes de repetir. El carrito se conservó.',true);
 }finally{clearTimeout(timeout);busy=false;button.disabled=false;button.textContent=label}
}
// Ruta exclusiva de impresión. No usa el despachador comercial ni crea ventas.
const LOCAL_PRINT='https://local.ferrematerialesnavarro.bid:8767/impresion-local-v1';
const PC_PRINT='http://127.0.0.1:8768/impresion-local-v1';
function localPrintUrl(ctx){
 if(ctx.box==='PABLO')return LOCAL_PRINT;
 if(ctx.box==='COMPUTADORA'&&/Windows/i.test(navigator.userAgent||''))return PC_PRINT;
 return '';
}
function localPrintOptions(ctx,body,timeout){
 return {method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',
  headers:{Authorization:'Bearer '+ctx.token,'Content-Type':'application/json'},
  body:JSON.stringify({deviceId:ctx.deviceId,deviceToken:ctx.deviceToken,...body}),signal:AbortSignal.timeout(timeout)};
}
async function checkPCPrinter(ctx){
 try{
  const resp=await window.fetch(PC_PRINT,localPrintOptions(ctx,{action:'check'},3500)),r=await resp.json();
  return resp.ok&&r.ok===true&&r.box==='COMPUTADORA'&&r.printer==='POS-58-Series';
 }catch{return false;}
}
function puedeImprimirLocal(id){
 try{
  const ctx=offlineIdentity(),k=OFF_PREFIX+String(id),raw=localStorage.getItem(k);
  if(!raw||!localPrintUrl(ctx)||!grantValid(ctx,read(OFF_GRANT)))return false;
  const x=offlineRecord(k,JSON.parse(raw));
  return x.phase==='ready'&&!x.reportAck&&x.box===ctx.box&&x.deviceId===ctx.deviceId;
 }catch{return false;}
}
function savedOfflineJob(id){
 try{
  const ctx=offlineIdentity(),key=OFF_PREFIX+String(id),raw=localStorage.getItem(key);
  if(!raw)return null;
  const x=offlineRecord(key,JSON.parse(raw));
  if(x.phase!=='ready'||x.box!==ctx.box||x.deviceId!==ctx.deviceId)return null;
  return {job:x.job,box:x.box};
 }catch{return null}
}
function puedeImprimirSistema(id){return !!savedOfflineJob(id)}
function imprimirSistema(id){
 const saved=savedOfflineJob(id);
 if(!saved)return {ok:false,error:'Consulta la venta en su caja original.'};
 return window.NAVARRO_TICKET_DIRECTO_ESTADO?.imprimirVentaLocal?.(saved.job,saved.box)||{ok:false,error:'No se pudo preparar el comprobante. Consulta Tickets recientes.'};
}
async function printSavedOffline(id){
 if(puedeImprimirLocal(id))return imprimirLocal(id);
 return imprimirSistema(id);
}
async function imprimirLocal(id){
 if(!puedeImprimirLocal(id))return {ok:false,error:'Esta venta todavía no está lista para imprimir por red local.'};
 try{
  const ctx=offlineIdentity(),entry=read(OFF_PREFIX+String(id)),j=entry.job;
  const url=localPrintUrl(ctx);
  // This check never submits a ticket. If unavailable, native print is safe.
  const pcAttempt='navarro-pcprint-v3323:'+String(id);
  const priorPC=url===PC_PRINT&&localStorage.getItem(pcAttempt)!==null;
  if(url===PC_PRINT&&!await checkPCPrinter(ctx))return priorPC?{ok:false,error:'Ya solicitaste una impresión. Revisa el papel antes de abrir la impresora del sistema desde Tickets recientes.'}:imprimirSistema(id);
  if(url===PC_PRINT&&!priorPC){
   try{localStorage.setItem(pcAttempt,'1');if(localStorage.getItem(pcAttempt)!=='1')throw Error();}
   catch{return imprimirSistema(id);}
  }
  const job={jobId:j.jobId,at:j.at,rows:j.rows.map(({id,name,qty,total})=>({id,name,qty,total})),subtotal:j.subtotal,flete:j.flete,state:j.state,address:j.address,phone:j.phone};
  const resp=await window.fetch(url,localPrintOptions(ctx,{job},32000));
  const r=await resp.json();
  // These explicit validation rejections happen before reserving a job.
  if(url===PC_PRINT&&!priorPC&&[400,403,413,415].includes(resp.status)&&r.ok===false){try{localStorage.removeItem(pcAttempt);}catch{}return imprimirSistema(id);}
  if(!resp.ok||!r.ok||r.id!==j.jobId||r.queued!==true)return {ok:false,error:r.error||'Windows no confirmó la impresión local.'};
  return {ok:true,queued:true,provisional:true,duplicate:r.duplicate===true};
 }catch{return {ok:false,error:'No se confirmó la impresión local. Revisa el papel antes de volver a imprimir; usa Tickets recientes si necesitas otra copia. La venta sigue guardada.'};}
}
// Reimpresión explícita desde historial. Siempre crea un ID nuevo para que
// Windows pueda aceptar otra copia; nunca toca el carrito ni el pago actuales.
function cajaComprobantes(){
 try{return folioContext()?.box||'';}catch{return '';}
}
async function reimprimirDevolucion(id,entry){
 let ctx;
 try{ctx=folioContext();}catch{return {ok:false,error:'Reconoce la caja original antes de reimprimir.'};}
 if(!ctx||!entry?.job?.folio||!navigator.locks?.request)return {ok:false,error:'Vincula la caja original y usa una versión reciente de Safari o Chrome.'};
 const key='navarro-reimpresion-v3282:'+ctx.box+':'+id;
 busy=true;
 try{
  return await navigator.locks.request(key,{ifAvailable:true},async lock=>{
   if(!lock)return {ok:false,error:'Ya hay una copia pendiente en otra pestaña.'};
   const current=folioContext();
   if(!current||current.deviceId!==ctx.deviceId||current.box!==ctx.box||current.token!==ctx.token||!window.NAVARRO_HISTORIAL?.getReturn?.(id,ctx.box))throw Error();
   let copyId=localStorage.getItem(key);
   if(copyId===null){copyId=crypto.randomUUID();localStorage.setItem(key,copyId);}
   if(localStorage.getItem(key)!==copyId||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(copyId))throw Error();
   const ack=await returnPost(ctx,{id,copyId},true);
   if(ack.id!==id||ack.copyId!==copyId||ack.folio!==entry.job.folio||ack.queued!==true||ack.recorded!==false)throw Error();
   localStorage.removeItem(key);
   return {ok:true,queued:true,duplicate:ack.duplicate===true};
  });
 }catch{return {ok:false,error:'No se confirmó la copia. Revisa el papel; al reintentar se recuperará la misma solicitud.'};}
 finally{busy=false;}
}
async function reimprimir(id){
 if(pair){
  if((busy||offSync)&&localStorage.getItem('navarro-comprobante-v3157:'+String(id))!==null)return {ok:false,error:'Ya existe un trabajo en curso. Espera antes de reimprimir.'};
  const returned=window.NAVARRO_HISTORIAL?.getReturn?.(id,cajaComprobantes());
  if(returned)return reimprimirDevolucion(id,returned);
  if(localStorage.getItem('navarro-comprobante-v3157:'+String(id))!==null)return {ok:false,error:'Comprueba la caja original y el comprobante de la devolución.'};
 }
 if(localStorage.getItem(OFF_PREFIX+String(id))!==null){if(busy||offSync)return {ok:false,error:'Hay un trabajo en curso. Espera antes de imprimir.'};busy=true;try{return await printSavedOffline(id)}finally{busy=false}}
 if(!pair)return {ok:false,error:'Esta app no tiene impresora vinculada.'};
 if(busy)return {ok:false,error:'Ya existe un trabajo en curso; evita imprimir dos veces.'};
 const old=window.NAVARRO_HISTORIAL?.get?.(id);
 if(!old||!Array.isArray(old.rows)||!old.rows.length)return {ok:false,error:'Ticket no encontrado en este dispositivo.'};
 busy=true;
 const button=$('nv-print-ticket-button');
 if(button)button.disabled=true;
 try{
  const job={...old,creditClientId:undefined,creditBox:undefined,jobId:crypto.randomUUID(),reprintOf:old.jobId,...(old.paymentParts?{saleMeta:{paymentMethod:'mixed'}}:{})};
  // Ask the same authorized folio service whether this bridge can verify a correction.
  // A correction changes only the printed copy; the original sale, amounts and stock are immutable.
  let policy=null;
  if(old.state==='pagado'&&old.folio){
   const context=folioContext();
   let capable=false;try{capable=(await folioRequest(context,{action:'check'}))?.reprintPayment===1;}catch{}
   if(capable){
    policy='latest';job.reprintPaymentPolicy=policy;job.reprintAuth={deviceId:context.deviceId,deviceToken:context.deviceToken};
   }else if(!window.confirm('Este puente aún no puede comprobar correcciones del Panel. ¿Imprimir únicamente la copia original sin verificar cambios de pago?'))return {ok:false,error:'No se imprimió. Actualiza el puente para comprobar la corrección.'};
  }
  async function printCopy(){
   const response=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(pair.url.replace(/\/$/,'')+'/print',{
    method:'POST',mode:'cors',cache:'no-store',credentials:'omit',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+pair.token,'ngrok-skip-browser-warning':'true'},
    body:JSON.stringify(job),signal:AbortSignal.timeout(45000)
   });
   let result={};try{result=await response.json()}catch(_){}return {response,result};
  }
  let {response,result}=await printCopy();
  if(policy==='latest'&&!response.ok&&result.originalAllowed===true){
   if(!window.confirm(result.error+' ¿Imprimir la copia ORIGINAL, marcada sin verificar correcciones?'))return {ok:false,error:'No se imprimió. Consulta el Panel o espera a que sincronice.'};
   policy='original';job.reprintPaymentPolicy=policy;({response,result}=await printCopy());
  }
  if(!response.ok||!result.ok)return {ok:false,error:result.error||'Windows no confirmó el ticket.'};
  if(policy==='latest'&&result.paymentVerified!==true)return {ok:false,error:'Windows respondió pero no confirmó si verificó el pago. Revisa la copia física antes de repetir.'};
  if(policy==='original'&&result.paymentVerified!==false)return {ok:false,error:'Windows no confirmó que la copia original esté marcada. Revisa el papel antes de repetir.'};
  try{window.NAVARRO_HISTORIAL?.markReprint?.(id)}catch(_){}
  return {ok:true,queued:true,paymentVerified:result.paymentVerified,corrected:result.corrected===true};
 }catch(err){
  return {ok:false,error:err?.name==='AbortError'?'No se confirmó el envío en 45 segundos. Revisa si se imprimió antes de repetir.':'Falló la comunicación con la impresora; comprueba la conexión.'};
 }finally{busy=false;if(button)button.disabled=false}
}

/* Presupuestos RAW: ruta exclusiva. Nunca se usa /print, historial ni reportes. */
const pendingBudgetJobs=new Map();
async function imprimirPresupuesto(d){
 if(window.NAVARRO_COST_CHECKOUT_V1?.active?.())return {ok:false,error:'El precio de compra requiere folio de venta confirmado. No se imprimirá como presupuesto.'};
 if(!pair)return {ok:false,error:'Vincula la impresora de Windows.'};
 if(busy)return {ok:false,error:'Hay una impresión en curso.'};
 if(!d||!/^P-[A-Z0-9-]{4,50}$/.test(String(d.id||''))||!Array.isArray(d.rows)||!d.rows.length)return {ok:false,error:'Presupuesto inválido.'};
 const previous=pendingBudgetJobs.get(d.id);
 // Conservar el identificador ante una respuesta incierta, evitando duplicados inmediatos.
 const jobId=previous&&Date.now()-previous.at<300000?previous.jobId:crypto.randomUUID();
 pendingBudgetJobs.set(d.id,{jobId,at:Date.now()});
 const job={v:1,jobId,at:new Date().toISOString(),rows:d.rows.map(p=>({id:String(p.id),name:String(p.name).slice(0,200),qty:p.qty,unit:p.unit,total:p.total,special:!!p.special})),subtotal:d.subtotal,flete:d.flete,state:'none',client:String(d.client||'').slice(0,100),address:String(d.delivery?.address||'').slice(0,260),phone:String(d.delivery?.phone||'').slice(0,30)};
 busy=true;const btn=$('nv-print-ticket-button');if(btn)btn.disabled=true;
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),45000);
 try{
  const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(pair.url.replace(/\/$/,'')+'/presupuesto',{method:'POST',mode:'cors',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json','Authorization':'Bearer '+pair.token,'ngrok-skip-browser-warning':'true'},body:JSON.stringify({action:'print',kind:'presupuesto',folio:d.id,job}),signal:ctrl.signal});
  let r={};try{r=await res.json()}catch{}
  if(res.status===404)return {ok:false,error:'Instala el complemento de presupuestos V29.7.2 en Windows y reinicia el puente.'};
  if(!res.ok||r.ok!==true||r.kind!=='presupuesto'||r.recorded!==false)return {ok:false,error:r.error||'Windows no confirmó el presupuesto. No se enviará como venta.'};
  pendingBudgetJobs.delete(d.id);return {ok:true,queued:true};
 }catch(e){return {ok:false,error:'No se confirmó la impresión. Revisa la impresora y el puente antes de volver a intentarlo.'};}
 finally{clearTimeout(timer);busy=false;if(btn)btn.disabled=false;}
}


 // Las ventas en espera y los presupuestos reservan en la misma secuencia de Windows,
 // pero en una cola local independiente a la de ventas finalizadas.
 const DRAFT_RESERVE='navarro-v303-borrador-pendiente:';
 async function reservarFolioBorrador(d){
  if(window.NAVARRO_COST_CHECKOUT_V1?.active?.())throw Error('Finaliza al precio de compra confirmado; no guardes el presupuesto con esos importes.');
  const ctx=folioContext();
  if(!ctx)throw Error('Reconoce esta caja para guardar con folio compartido.');
  if(!navigator.locks?.request)throw Error('Actualiza Safari o Chrome para guardar con folios seguros.');
  return navigator.locks.request('navarro-folio-borrador:'+ctx.box,{ifAvailable:true},async lock=>{
   if(!lock)throw Error('Hay un guardado en curso en esta caja. Espera a que termine y reintenta; no se cambió el folio.');
   const check=await folioRequest(ctx,{action:'check'});
   if(!check||check.version!==303)throw Error('Instala el módulo de folios V30.3 en Windows y reinicia solo el puente.');
   localStorage.setItem(FOLIO_ACTIVE,'1');
   const {id,at,folio,draftJobId,...data}=d;
   const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(['borrador',data])));
   const hash=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
   const key=DRAFT_RESERVE+ctx.box;
   let p=read(key);
   if(p.hash!==hash||!p.job||p.saved)p={hash,job:crypto.randomUUID(),at:d.at};
   const raw=JSON.stringify(p);localStorage.setItem(key,raw);
   if(localStorage.getItem(key)!==raw)throw Error('No se pudo guardar la reserva local.');
   const r=await folioRequest(ctx,{action:'reserve',job:p.job,hash,cents:d.subtotal+d.flete});
   if(r.job!==p.job||!/^[0-9]{4,12}$/.test(r.folio)||Number(r.folio)<1)throw Error('Folio inválido de Windows.');
   if(r.confirmed)throw Error('El folio ya se guardó. Revisa el recuperador antes de repetir.');
   return {folio:r.folio,jobId:p.job,at:p.at,box:ctx.box};
  });
 }
 async function confirmarFolioBorrador(reserva){
  const ctx=folioContext();if(!ctx||reserva.box!==ctx.box)throw Error('Cambió la caja. Se conservó el documento.');
  const k=DRAFT_RESERVE+ctx.box,p=read(k);
  if(p.job===reserva.jobId)localStorage.setItem(k,JSON.stringify({...p,saved:true}));
  // Misma cola duradera de confirmación, sin afectar el carrito ni registrar una venta.
  const ack=FOLIO_ACK+ctx.box+':'+reserva.jobId;
  localStorage.setItem(ack,reserva.jobId);
  try{const r=await folioRequest(ctx,{action:'complete',job:reserva.jobId});if(r.confirmed&&r.job===reserva.jobId)localStorage.removeItem(ack)}catch{}
 }

function reservedMixed(){
 try{const c=folioContext(),p=c?read(FOLIO_PENDING+c.box):null;if(!p?.job||p.done||p.method!=='mixed')return null;const mix=window.NAVARRO_PAGO_MIXTO_V3316?.payment(p.mix,p.total);return mix?{...mix,total:p.total,mode:p.mode}:null;}catch{return null;}
}
window.NAVARRO_PRINT_SILENCIOSA=Object.freeze({version:7,build:3286,mixedCapabilityState,checkMixedCapability,reservedMixed,cajaComprobantes,vinculado:()=>!!pair,ocupado:()=>busy||offSync,offline:offlineStatus,estadoSincronizacion:saleSyncState,productosPendientes:offlineItems,ventaLocalPendiente:id=>localStorage.getItem(OFF_PREFIX+String(id))!==null,puedeImprimirLocal,puedeImprimirSistema,imprimirSistema(id){if(busy||offSync)return {ok:false,error:'Hay un trabajo en curso.'};return imprimirSistema(id)},reimprimir,imprimirPresupuesto,reservarFolioBorrador,confirmarFolioBorrador});
function init(){
 receivePair();
 const button=$('nv-print-ticket-button');
 if(!button)return;
 // Registrarlo siempre para que la nueva vinculación funcione sin recargar.
 button.addEventListener('click',autoPrint,true);
 setupPairUI(button);
 setupReports(button);
 refreshPairUI();paintOfflineQueue();void prepareOfflineGrant();void autoRecoverOffline().then(()=>scheduleOfflineSync());
 setInterval(()=>{paintOfflineQueue();if(!document.hidden){void prepareOfflineGrant();void autoRecoverOffline().then(()=>void flushOfflineCash())}},15000);
 window.addEventListener('online',()=>{paintOfflineQueue();void prepareOfflineGrant();void flushOfflineCash()});window.addEventListener('offline',paintOfflineQueue);
 window.addEventListener('navarro:stock-refresh',()=>{paintOfflineQueue();void prepareOfflineGrant()});
 let wasConnected=false;window.addEventListener('navarro:puente-estado',()=>{paintOfflineQueue();const next=bridgeConnected();if(next&&!wasConnected){void prepareOfflineGrant();scheduleOfflineSync()}wasConnected=next});
 window.addEventListener('storage',e=>{if(e.key?.startsWith(OFF_PREFIX))offlineChanged()});
 window.addEventListener('pageshow',()=>{void autoRecoverOffline().then(()=>scheduleOfflineSync())});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
