(() => {
 'use strict';
 /* Inventario V22: comparte la vinculacion YA existente de impresora,
    registra una clave distinta por dispositivo (maximo cuatro en Windows)
    y requiere ambas credenciales para cada conteo. No altera ventas ni fotos. */
 const PUBLIC_URL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/existencias';
 const STOCK_DATE='23 nov 2026';
 const PUBLIC_CACHE='navarro-stock-publicado-v1';
 const WINDOWS_CACHE='navarro-stock-caja-v1';
 function readCache(key){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
 }
 function writeCache(key,data){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
 }
 function snapshot(data){
  const at=Date.parse(data?.at);
  if(!Number.isFinite(at)||at>Date.now()+300000||!Array.isArray(data.rows)||!data.rows.length)return null;
  const rows=new Map();
  for(const row of data.rows){
   if(!Array.isArray(row)||typeof row[0]!=='string'||!row[0]||!Number.isFinite(row[1])||rows.has(row[0]))return null;
   rows.set(row[0],row[1]);
  }
  return {at:data.at,rows};
 }
 let publicStock=snapshot(readCache(PUBLIC_CACHE)),publicLoading=null,publicFailed=false;
 let savedWindows=readCache(WINDOWS_CACHE);
 let savedRows=new Map();
 function restoreWindows(data){
  savedRows=new Map();
  if(!Array.isArray(data?.rows)||!Number.isFinite(Date.parse(data.at)))return;
  for(const row of data.rows){
   if(Array.isArray(row)&&typeof row[0]==='string'&&Number.isFinite(row[1]))savedRows.set(row[0],row);
  }
 }
 restoreWindows(savedWindows);
 function keepWindows(rows,url,at){
  const data={url,at,rows:Array.from(rows.values(),r=>[r[0],r[1],null,r[3]||at])};
  writeCache(WINDOWS_CACHE,data);
  savedWindows=data;restoreWindows(data);
 }
 async function refreshPublic(){
  if(publicLoading)return publicLoading;
  publicLoading=(async()=>{
   try{
    const response=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(PUBLIC_URL,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Existencias no disponibles');
    const data=await response.json(),next=snapshot(data);
    if(!next||publicStock&&Date.parse(next.at)<Date.parse(publicStock.at))throw Error('Publicación de existencias incompleta o anterior');
    if(next.at!==publicStock?.at)writeCache(PUBLIC_CACHE,data);
    publicStock=next;
    publicFailed=false;
   }catch{publicFailed=true;}
   finally{publicLoading=null;paint();notifyStock();}
  })();
  return publicLoading;
 }
 const PAIR_KEY='navarro360_print_bridge_pair_v1';
 const DEVICE_KEY='navarro-inventario-device-v22';
 const BOXES=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'];
 let overrides=new Map(),loading=null,verified=false,verifiedUrl='',box='',windowsAt=null,windowsFailed=true,windowsUrl='';
 const recentWrites=new Map();let writeGeneration=0;
 function selectStock(code,privateRows,publicRows,base,meta){
 const row=privateRows.get(code),pub=publicRows.get(code),fallback=base?.[code]?.[0];
 const valid=x=>typeof x==='number'&&Number.isFinite(x);
 // Un registro privado antiguo no debe ocultar una publicación reciente.
 const hasWindows=valid(row?.[1]),hasPublic=valid(pub);
 const newerWindows=Date.parse(row?.[3]||meta.windowsAt)>Date.parse(meta.publicAt);
 const source=hasWindows&&(meta.windowsFresh||!hasPublic||newerWindows)?'windows':hasPublic?'publico':valid(fallback)?'catalogo':'sin-dato';
 const raw=source==='windows'?row[1]:source==='publico'?pub:source==='catalogo'?fallback:null;
 const recent=source==='windows'?meta.windowsFresh:source==='publico'?meta.publicFresh:false;
 return {stock:raw===null?null:Math.max(0,raw),source,confirmed:!!recent&&raw!==null&&raw>=0,negative:raw!==null&&raw<0,at:source==='windows'?row[3]||meta.windowsAt:source==='publico'?meta.publicAt:null,publicStock:valid(pub)?Math.max(0,pub):null,publicFresh:!!meta.publicFresh};
}
 const codeRE=/^\d{5,30}$/;
 const uuidRE=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
 const hexRE=/^[a-f0-9]{64}$/;
 function printer(){
  try{
   const p=JSON.parse(localStorage.getItem(PAIR_KEY)||'null');
   return p&&typeof p.url==='string'&&/^https:\/\/[a-z0-9-]+\.ngrok-free\.(?:dev|app)\/?$/.test(p.url)&&hexRE.test(p.token)?p:null;
  }catch{return null;}
 }
 function newToken(){
  const a=crypto.getRandomValues(new Uint8Array(32));
  return Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
 }
 function hint(){
  try{
   const sales=JSON.parse(localStorage.getItem('navarro-ventas-equipo')||'null');
   if(BOXES.includes(sales?.caja))return sales.caja;
   const id=String(window.NAVARRO_CAJA_IDENTIDAD?.codigo?.()||'').trim().toUpperCase();
   return BOXES.includes(id)?id:'';
  }catch{return '';}
 }
 function device(){
  const current=JSON.parse(localStorage.getItem(DEVICE_KEY)||'null');
  if(current&&uuidRE.test(current.deviceId)&&hexRE.test(current.deviceToken))return current;
  const data={deviceId:crypto.randomUUID(),deviceToken:newToken()};
  localStorage.setItem(DEVICE_KEY,JSON.stringify(data));
  return data;
 }
 // Solo las consultas sin efectos se pueden repetir ante un fallo de transporte.
 const readAction=input=>['check','list'].includes(input?.action);
 const transientHttp=s=>[408,429,500,502,503,504].includes(s);
 async function post(input){
  const p=printer();
  if(!p)throw Error('Vincula la impresora en esta misma aplicación para ajustar inventario.');
  const d=device();
  let res;
  const attempts=readAction(input)?2:1;
  for(let attempt=0;attempt<attempts;attempt++){
   const active=printer(),current=device();
   if(active?.url!==p.url||active?.token!==p.token||current.deviceId!==d.deviceId||current.deviceToken!==d.deviceToken)throw Error('Cambió la vinculación de esta caja.');
   try{
    res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(p.url.replace(/\/$/,'')+'/inventario',{
     method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
     headers:{'Authorization':'Bearer '+p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},
     body:JSON.stringify({...d,...input}),signal:AbortSignal.timeout(30000)
    });
    if(!transientHttp(res.status)||attempt+1===attempts||navigator.onLine===false)break;
   }catch(e){
    if(attempt+1===attempts||navigator.onLine===false){
     if(readAction(input))throw Error(navigator.onLine===false?'Sin Internet. Conecta Wi-Fi o datos móviles y vuelve a consultar.':'No se pudo consultar Windows desde esta red. Revisa que la computadora y el túnel Cloudflare estén activos.');
     throw Error('No se confirmó el ajuste en Windows. Puede haberse aplicado; consulta la existencia antes de repetir.');
    }
   }
   await new Promise(resolve=>setTimeout(resolve,800));
  }
  let result={};try{result=await res.json()}catch{}
  if(!res.ok||result?.ok!==true){
   const message=res.status===404?'El módulo Inventario V22 todavía no funciona en Windows. Instálalo y reinicia el puente de impresión.':
    res.status===409?'El inventario fue cambiado por otra caja. Actualiza la existencia y vuelve a intentarlo.':
    transientHttp(res.status)?'El servidor no respondió correctamente (HTTP '+res.status+'). Comprueba la conexión antes de repetir un ajuste.':
    result.error||'Windows no reconoció este dispositivo para inventario.';
   const error=Error(message);error.status=res.status;throw error;
  }
  return result;
 }
 async function ensure(){
  const p=printer();
  if(!p)throw Error('No hay impresora vinculada en esta aplicación.');
  if(verified&&verifiedUrl===p.url)return box;
  verified=false;
  try{
   const result=await post({action:'check'});box=result.box;verifiedUrl=p.url;verified=true;return box;
  }catch(error){
   if(error.status!==403)throw error;
  }
  const result=await post({action:'enroll',box:hint()});
  box=result.box;verified=true;verifiedUrl=p.url;
  return box;
 }

 function stockReader(){
  const p=printer(),now=Date.now(),onlineRows=p&&verified&&windowsUrl===p.url;
  const cached=p&&savedWindows?.url===p.url;
  const rows=onlineRows?overrides:cached?savedRows:new Map();
  const meta={windowsAt:onlineRows?windowsAt:cached?savedWindows.at:null,windowsFresh:!!onlineRows&&!!windowsAt&&!windowsFailed&&now-Date.parse(windowsAt)<=120000,publicAt:publicStock?.at??null,publicFresh:!!publicStock&&!publicFailed&&now-Date.parse(publicStock.at)<=600000};
  const pub=publicStock?.rows||new Map(),base=window.NAVARRO_EXISTENCIAS;
  return code=>{
   code=String(code);
   const recent=onlineRows&&rows.has(code)&&now-(recentWrites.get(code)||0)<=120000;
   return selectStock(code,rows,pub,base,{...meta,windowsFresh:meta.windowsFresh||recent});
  };
 }

 // Completar la ficha incluso si otro módulo reconstruye su contenido.
 // El código proviene de la tarjeta, no del texto ni de una coincidencia por nombre.
 function ensureCardControls(card){
  const code=String(card.dataset.card||card.dataset.visualInventoryCode||'');
  if(!codeRE.test(code)||code==='00000')return;
  const host=card.querySelector('.product-info,.nav-visual-body');
  if(!host)return;
  let label=host.querySelector('[data-inventory-code]');
  if(!label){
   label=document.createElement('div');label.className='nv-stock-box';
   label.dataset.inventoryCode=code;label.textContent='Existencia por confirmar';
   const anchor=host.querySelector('.product-code,.nav-visual-code');
   if(anchor)anchor.after(label);else host.prepend(label);
  }
  if(label.dataset.inventoryCode!==code){label.dataset.inventoryCode=code;delete label.dataset.nvStockSignature;}
  let button=host.querySelector('[data-inventory-edit]');
  if(!button){
   button=document.createElement('button');button.type='button';
   button.textContent='Ajustar stock';button.hidden=true;
   button.dataset.inventoryEdit=code;label.after(button);
  }
  if(button.dataset.inventoryEdit!==code)button.dataset.inventoryEdit=code;
 }
 function ensureVisibleCards(){
  document.querySelectorAll('#products article[data-card],.nav-visual-dialog article[data-visual-inventory-code]').forEach(ensureCardControls);
 }
 let paintQueued=false;
 function schedulePaint(){
  if(paintQueued)return;paintQueued=true;
  requestAnimationFrame(()=>{paintQueued=false;paint()});
 }
 function paint(){
  ensureVisibleCards();
  const eligible=!!printer(),read=stockReader(),pending=eligible?(window.NAVARRO_PRINT_SILENCIOSA?.productosPendientes?.()||{}):{};
  document.querySelectorAll('#products [data-inventory-code],.nav-visual-dialog [data-inventory-code]').forEach(el=>{
   const editable=eligible&&el.dataset.inventoryCode!=='00000'&&el.dataset.inventoryCode!=='7777000010';
   if(editable){el.dataset.nv3136Editable='1';el.setAttribute('role','button');el.tabIndex=0;el.title='Toca para ajustar existencia';el.setAttribute('aria-label','Ajustar existencia del producto '+el.dataset.inventoryCode)}
   else if(el.dataset.nv3136Editable){delete el.dataset.nv3136Editable;el.removeAttribute('role');el.removeAttribute('tabindex');el.removeAttribute('title');el.removeAttribute('aria-label')}
   const p=read(el.dataset.inventoryCode);
   const value=p.stock===null?'Por confirmar':p.stock.toLocaleString('es-MX',{maximumFractionDigits:6});
   const date=p.stock===null?'':p.at&&Number.isFinite(Date.parse(p.at))?new Date(p.at).toLocaleDateString('es-MX',{timeZone:'America/Mexico_City'}):STOCK_DATE;
   const label=p.stock===null?'Existencia':Number(pending[el.dataset.inventoryCode]||0)>0?'Existencia registrada (provisional)':p.confirmed?'Disponible':'Última existencia registrada';
   const state=p.stock===null||!p.confirmed||p.negative||Number(pending[el.dataset.inventoryCode]||0)>0?'verify':p.stock===0?'empty':'available';
   const localQty=Number(pending[el.dataset.inventoryCode]||0);
   const detail=date+(p.negative?' · verificar':'')+(localQty>0?' · '+localQty.toLocaleString('es-MX',{maximumFractionDigits:3})+' vendidas aquí, pendientes de recepción en Windows':'');
   const signature=JSON.stringify([label,value,detail,state]);
   if(el.dataset.nvStockSignature===signature&&el.querySelector('.nv-stock-quantity'))return;
   const heading=document.createElement('span');heading.className='nv-stock-heading';heading.textContent=label+':';
   const qty=document.createElement('strong');qty.className='nv-stock-quantity';qty.textContent=value;
   const stamp=document.createElement('small');stamp.className='nv-stock-date';stamp.textContent=detail;stamp.hidden=!detail;
   el.dataset.nvStockState=state;el.dataset.nvStockSignature=signature;
   el.replaceChildren(heading,qty,stamp);
  });
  document.querySelectorAll('#products [data-inventory-edit],.nav-visual-dialog [data-inventory-edit]').forEach(el=>{if(el.hidden===eligible)el.hidden=!eligible;});
 }
 function notifyStock(){window.dispatchEvent(new Event('navarro:stock-refresh'));}
 function acceptedCount(code,qty,version){
  const url=printer()?.url||'';
  if(windowsUrl!==url){overrides=new Map();recentWrites.clear();windowsAt=null;windowsFailed=true;}
  overrides.set(code,[code,qty,version,new Date().toISOString()]);windowsUrl=url;recentWrites.set(code,Date.now());writeGeneration++;
  const cumulative=new Map(savedWindows?.url===url?savedRows:[]);cumulative.set(code,overrides.get(code));
  keepWindows(cumulative,url,new Date().toISOString());
  paint();notifyStock();
 }
 async function refresh(){
  if(loading)return loading;
  loading=(async()=>{
   await ensure();
   const url=printer()?.url;
   let cursor=null;const incoming=new Map(),seenCursors=new Set(),generation=writeGeneration;let pages=0;
   do{
    if(++pages>1000)throw Error('La consulta de inventario excedió el límite de páginas. Se conservan los datos anteriores.');
    if(cursor!==null){const key=JSON.stringify(cursor);if(seenCursors.has(key))throw Error('Windows repitió una página del inventario.');seenCursors.add(key)}
    const page=await post({action:'list',cursor});
    if(!Array.isArray(page.rows))throw Error('Windows devolvió un inventario inválido.');
    for(const row of page.rows)if(Array.isArray(row)&&codeRE.test(row[0])&&Number.isFinite(row[1]))incoming.set(row[0],row);
    cursor=page.cursor;
   }while(cursor!==null&&cursor!==undefined);
   if(!url||printer()?.url!==url)throw Error('Cambió la vinculación');
   if(writeGeneration!==generation)throw Error('Se confirmó un ajuste durante la consulta. Se conserva el último conteo y se actualizará en la siguiente consulta.');
   overrides=incoming;recentWrites.clear();windowsAt=new Date().toISOString();windowsUrl=url;windowsFailed=false;
   keepWindows(incoming,url,windowsAt);
  })().catch(error=>{windowsFailed=true;throw error;}).finally(()=>{loading=null;paint();notifyStock();});
  return loading;
 }

 function countReference(code){
  code=String(code);
  const data=stockReader()(code),row=overrides.get(code);
  return {stock:data.stock,confirmed:data.confirmed,source:data.source,version:data.source==='windows'?row?.[2]??null:null};
 }

 // Una consulta privada exitosa confirma la versión de escritura incluso si
 // el producto nunca tuvo un ajuste V22. En ese caso previous=null, igual
 // que el ajuste manual existente. El catálogo público es solo orientativo.
 function writableReference(code){
  const row=overrides.get(code),data=countReference(code);
  if(row){
   if(typeof row[2]!=='string'||!row[2])throw Error('Windows no devolvió una versión válida para este producto.');
   return {stock:row[1],source:'windows',version:row[2],confirmed:true,known:true,negative:row[1]<0};
  }
  const raw=publicStock?.rows.get(code)??window.NAVARRO_EXISTENCIAS?.[code]?.[0]??null;
  return {stock:Number.isFinite(raw)?raw:null,source:data.source,version:null,confirmed:false,known:false,negative:Number.isFinite(raw)&&raw<0};
 }
 function sameReference(a,b){
  if(!a||!b||a.version!==b.version||a.known!==b.known)return false;
  // Si no existe ajuste privado, la versión nula protege contra una alta
  // concurrente. Un cambio visible en la referencia orientativa exige revisar.
  return a.stock===b.stock;
 }
 function verifyCountBox(){
  const admin=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.();
  if(!admin?.autorizado||String(admin.caja).toUpperCase()!==String(box).toUpperCase()||!BOXES.includes(box))throw Error('Caja sin autorización');
 }
 async function preparePhysical(code){
  if(!codeRE.test(code)||['00000','7777000010'].includes(code))throw Error('Código no válido');
  await refresh();verifyCountBox();
  return writableReference(code);
 }
 // La versión de referencia es comprobada por Windows en la escritura (CAS).
 // No descargar otra vez el catálogo completo si ya existe una referencia privada vigente.
 const countPendingPrefix='navarro-v3152-conteo-pendiente:';
 function pendingKey(code){const p=printer(),d=device();return countPendingPrefix+p?.url+':'+d.deviceId+':'+code}
 function pendingCount(code){const raw=localStorage.getItem(pendingKey(code));return raw?JSON.parse(raw):null}
 function savePendingCount(code,entry){const k=pendingKey(code),raw=JSON.stringify(entry);localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se guardó la protección del ajuste. No se envió nada.')}
 function clearPendingCount(code){localStorage.removeItem(pendingKey(code))}
 function validateCountAck(result,code,qty,version){const r=result?.row;if(!Array.isArray(r)||r[0]!==code||r[1]!==qty||r[2]!==version)throw Error('Windows no devolvió el comprobante exacto del ajuste. Consulta antes de repetir.')}
 async function reconcileCount(code){
  const pending=pendingCount(code);if(!pending)return null;
  await refresh();const current=writableReference(code);
  if(current.version===pending.version&&current.stock===pending.qty){clearPendingCount(code);return {applied:true,stock:current.stock,box,version:current.version}}
  // No repetir ni desechar automáticamente un ajuste de resultado incierto.
  return {applied:false,stock:current.stock,version:current.version,expected:pending.qty};
 }
 async function confirmVersionedCount(code,qty,reference,name){
  if(pendingCount(code)){
   const review=await reconcileCount(code);
   if(review?.applied&&review.stock===qty)return {ok:true,stock:qty,box,recovered:true};
   throw Error('Hay un ajuste anterior por verificar. Consulta la existencia y resuelve ese ajuste antes de continuar.');
  }
  let current=writableReference(code);
  if(current.known&&current.stock===qty){await refresh();current=writableReference(code)}
  if(!sameReference(reference,current))throw Error('La existencia cambió. Actualiza la referencia antes de guardar.');
  if(current.known&&current.stock===qty)return {ok:true,unchanged:true,box,stock:qty};
  const identity=pendingKey(code),originalBox=box,version=crypto.randomUUID();
  savePendingCount(code,{version,qty,previous:reference.version,at:new Date().toISOString()});
  let result;
  try{result=await post({action:'count',code,qty,previous:reference.version,version});validateCountAck(result,code,qty,version)}
  catch(e){
   // 409 significa que Windows rechazó esta versión; no se aplicó el ajuste.
   if(e.status===409&&identity===pendingKey(code))clearPendingCount(code);
   throw e;
  }
  if(identity!==pendingKey(code)||originalBox!==box)throw Error('La caja cambió durante el ajuste. Se conservó el comprobante pendiente en la caja original.');
  acceptedCount(code,qty,version);
  clearPendingCount(code);
  window.dispatchEvent(new CustomEvent('navarro:v29:confirmed',{detail:{type:'Conteo aceptado por Windows',code,name:String(name||code),before:reference.stock,after:qty,box,eventId:version}}));
  void refresh().catch(()=>{});
  return {ok:true,box,stock:qty};
 }
 let counting=false;
 async function applyPhysical(code,qty,reference,name){
  if(counting)throw Error('Hay otro ajuste en curso');
  if(!codeRE.test(code)||['00000','7777000010'].includes(code)||typeof qty!=='number'||!Number.isFinite(qty)||qty<0||qty>100000000||Math.abs(qty*1000-Math.round(qty*1000))>1e-5)throw Error('Cantidad de conteo inválida');
  counting=true;
  try{
   await ensure();verifyCountBox();
   if(!reference||!reference.known||windowsFailed||!windowsAt||Date.now()-Date.parse(windowsAt)>120000)await refresh();
   verifyCountBox();
   return await confirmVersionedCount(code,qty,reference,name);
  }finally{counting=false;}
 }

 // Recepción: solo sobre una existencia privada versionada; jamás sumar al catálogo orientativo.
 function receiptIntent(code,amount,current){
  if(!codeRE.test(code)||['00000','7777000010'].includes(code)||!Number.isFinite(amount)||amount<=0||Math.abs(amount*1000-Math.round(amount*1000))>1e-5)throw Error('Cantidad de entrada inválida.');
  if(!current?.known||!current.confirmed||current.source!=='windows'||typeof current.version!=='string'||!current.version||!Number.isFinite(current.stock)||current.stock<0)throw Error('Primero confirma la existencia física del producto en Windows; no se sumará a un stock orientativo.');
  const target=Math.round((current.stock+amount)*1000)/1000;
  if(target<=current.stock||target>100000000)throw Error('Existencia resultante inválida.');
  return {code,amount,before:current.stock,after:target,previous:current.version,version:crypto.randomUUID(),box};
 }
 async function prepareReceipt(code,amount){
  const current=await preparePhysical(code);return receiptIntent(code,amount,current);
 }
 async function inspectReceipt(intent){
  const current=await preparePhysical(intent.code);
  if(intent.box!==box)throw Error('La caja cambió.');
  return {applied:current.known&&current.version===intent.version&&current.stock===intent.after,current};
 }
 async function applyReceipt(intent){
  if(counting)throw Error('Hay otro ajuste en curso.');
  counting=true;
  try{
   const current=await preparePhysical(intent.code);
   if(intent.box!==box)throw Error('La caja cambió.');
   if(current.known&&current.version===intent.version&&current.stock===intent.after)return {ok:true,stock:intent.after};
   const checked=receiptIntent(intent.code,intent.amount,current);
   if(checked.previous!==intent.previous||checked.before!==intent.before||checked.after!==intent.after||!uuidRE.test(intent.version))throw Error('La existencia cambió; no se aplicó la entrada. Revisa el registro antes de continuar.');
   await post({action:'count',code:intent.code,qty:intent.after,previous:intent.previous,version:intent.version});
   acceptedCount(intent.code,intent.after,intent.version);
   window.dispatchEvent(new CustomEvent('navarro:v29:confirmed',{detail:{type:'Conteo aceptado por Windows',code:intent.code,name:intent.name||intent.code,before:intent.before,after:intent.after,box,eventId:intent.version}}));
   return {ok:true,stock:intent.after};
  }finally{counting=false}
 }

 // V3136: ajuste de existencias con tres operaciones, sobre el protocolo versionado V22.
 const quickMask=document.createElement('div');quickMask.id='nv3136-stock-mask';quickMask.hidden=true;
 quickMask.setAttribute('role','dialog');quickMask.setAttribute('aria-modal','true');quickMask.setAttribute('aria-labelledby','nv3136-stock-title');
 quickMask.innerHTML='<section id="nv3136-stock-panel"><div class="nv3136-head"><h2 id="nv3136-stock-title">Ajustar existencia</h2><button type="button" data-close aria-label="Cerrar">×</button></div><strong data-name></strong><small data-code></small><div class="nv3136-current"><small data-current-label>Existencia actual</small><strong data-current>Consultando…</strong></div><div data-modes class="nv3136-modes"><button type="button" data-mode="add">＋ Agregar mercancía</button><button type="button" data-mode="subtract">− Restar mercancía</button><button type="button" data-mode="set">Establecer existencia exacta</button></div><form data-entry hidden><label><span data-quantity-label>Cantidad</span><input name="qty" inputmode="decimal" autocomplete="off" placeholder="0"></label><div class="nv3136-result"><small>Existencia resultante</small><strong data-result>—</strong></div><button type="submit" data-save>Confirmar ajuste</button><button type="button" data-back>Regresar</button></form><p data-status role="status" aria-live="polite"></p><button type="button" data-retry hidden>Actualizar existencia</button></section>';
 document.body.append(quickMask);
 const quickStyle=document.createElement('style');
 quickStyle.textContent='#nv3136-stock-mask[hidden],#nv3136-stock-mask [hidden]{display:none!important}#nv3136-stock-mask{position:fixed;inset:0;z-index:2147483646;background:#0a221bcc;display:grid;place-items:center;padding:12px;box-sizing:border-box}#nv3136-stock-panel{box-sizing:border-box;width:min(100%,430px);max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;background:#fff;color:#173b2b;border-radius:17px;padding:18px;font:15px/1.35 system-ui}#nv3136-stock-panel h2{font:800 20px system-ui;margin:0}#nv3136-stock-panel .nv3136-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px}#nv3136-stock-panel [data-close]{width:42px;min-height:42px;padding:0;flex-shrink:0;font-size:24px}#nv3136-stock-panel [data-name]{display:block;font-size:16px;overflow-wrap:anywhere}#nv3136-stock-panel [data-code]{display:block;color:#63786b;margin:5px 0}#nv3136-stock-panel .nv3136-current,#nv3136-stock-panel .nv3136-result{padding:12px;border-radius:11px;background:#edf7f0;text-align:center;margin:12px 0}#nv3136-stock-panel .nv3136-current strong,#nv3136-stock-panel .nv3136-result strong{display:block;font-size:30px;color:#176a45}#nv3136-stock-panel .nv3136-modes,#nv3136-stock-panel form{display:grid;gap:9px}#nv3136-stock-panel button{border:1px solid #afd0bc;border-radius:10px;min-height:50px;padding:10px;color:#205e40;background:#f0f7f2;font:750 15px system-ui;cursor:pointer}#nv3136-stock-panel [data-mode="add"],#nv3136-stock-panel [data-save]{background:#176a45;color:white;border:0}#nv3136-stock-panel button:disabled{opacity:.5;cursor:default}#nv3136-stock-panel label{display:grid;gap:7px;font-weight:750}#nv3136-stock-panel input{box-sizing:border-box;width:100%;min-height:58px;border:1px solid #a8c9b4;border-radius:10px;font:800 26px system-ui;text-align:center;color:#173b2b;background:white}#nv3136-stock-panel p{font:13px/1.4 system-ui;margin:10px 0 0;min-height:18px;color:#526857}#nv3136-stock-panel [data-retry]{width:100%;margin-top:8px}[data-inventory-code][data-nv3136-editable="1"]{cursor:pointer;touch-action:manipulation}';
 document.head.append(quickStyle);
 const qk=s=>quickMask.querySelector(s),quickInput=qk('input[name="qty"]'),quickForm=qk('[data-entry]'),quickSave=qk('[data-save]');
 let quick=null,quickBusy=false,quickEpoch=0;
 const stockFmt=n=>Number.isFinite(n)?n.toLocaleString('es-MX',{maximumFractionDigits:3}):'Sin dato';
 const quickStatus=t=>{qk('[data-status]').textContent=t};
 function quickAuthorized(){return !!printer()&&verified&&BOXES.includes(String(box).toUpperCase())}
 function relativeAllowed(ref){return !!ref?.known&&ref.confirmed&&ref.source==='windows'&&typeof ref.version==='string'&&!!ref.version&&Number.isFinite(ref.stock)&&ref.stock>=0}
 function quickTarget(mode,raw,ref){
  const value=String(raw??'').trim().replace(',','.');
  if(!/^\d+(?:\.\d{1,3})?$/.test(value))throw Error('Escribe una cantidad válida, hasta tres decimales.');
  const n=Number(value);if(!Number.isFinite(n)||n>100000000)throw Error('Cantidad fuera de rango.');
  if(mode==='set')return n;
  if(!['add','subtract'].includes(mode)||!relativeAllowed(ref))throw Error('Primero establece la existencia física exacta.');
  if(n<=0)throw Error('La cantidad debe ser mayor que cero.');
  const result=Math.round((ref.stock+(mode==='add'?n:-n))*1000)/1000;
  if(result<0)throw Error('No puedes restar más de la existencia disponible.');
  if(result>100000000)throw Error('La existencia resultante supera el límite.');
  return result;
 }
 function paintQuick(){
  if(!quick)return;
  const ref=quick.ref,relative=relativeAllowed(ref);
  qk('[data-current]').textContent=ref?stockFmt(ref.stock):'Consultando…';
  qk('[data-current-label]').textContent=ref&&!relative?'Última existencia registrada · orientativa':'Existencia actual en Windows';
  for(const btn of quickMask.querySelectorAll('[data-mode]'))btn.disabled=quickBusy||!ref||quick.uncertain||btn.dataset.mode!=='set'&&!relative;
  qk('[data-close]').disabled=quickBusy;qk('[data-back]').disabled=quickBusy;quickInput.disabled=quickBusy;
  qk('[data-retry]').hidden=!quick.uncertain;qk('[data-retry]').disabled=quickBusy;
  quickForm.hidden=!quick.mode;
  qk('[data-modes]').hidden=!!quick.mode;
  let target=null;try{if(quick.mode)target=quickTarget(quick.mode,quickInput.value,ref)}catch{}
  qk('[data-result]').textContent=target===null?'—':stockFmt(target);
  quickSave.disabled=quickBusy||quick.uncertain||target===null;
 }
 async function refreshQuick(){
  const session=quick,epoch=++quickEpoch;if(!session)return;
  quickBusy=true;session.ref=null;session.uncertain=false;quickStatus('Consultando existencia en Windows…');paintQuick();
  try{
   await refresh();
   if(quick!==session||epoch!==quickEpoch)return;
   if(!quickAuthorized())throw Error('Caja sin autorización.');
   session.box=box;session.url=printer()?.url;session.ref=writableReference(session.code);
   if(pendingCount(session.code)){
    const review=await reconcileCount(session.code);session.ref=writableReference(session.code);
    if(!review.applied){session.uncertain=true;quickStatus('Ajuste anterior sin acuse. Windows muestra '+stockFmt(review.stock)+'. Revisa físicamente antes de resolverlo.');return;}
    session.mode='';quickInput.value='';quickStatus('✓ Ajuste anterior confirmado en Windows. No se repitió.');return;
   }
   quickStatus(relativeAllowed(session.ref)?'Elige cómo quieres ajustar la existencia.':'Aún no hay existencia privada confirmada. Establece el conteo físico exacto primero.');
  }catch(e){if(quick===session){session.uncertain=true;quickStatus(e.message||'No se pudo consultar Windows.');}}
  finally{if(quick===session){quickBusy=false;paintQuick()}}
 }
 function openQuick(code,name){
  if(quickBusy||quick||counting||!printer()||!codeRE.test(code)||code==='00000'||code==='7777000010')return false;
  quick={code,name:String(name||code),ref:null,mode:'',uncertain:false};quickMask.hidden=false;
  qk('[data-name]').textContent=quick.name;qk('[data-code]').textContent='Código '+code;
  void refreshQuick();return true;
 }
 function closeQuick(){if(quickBusy)return;quickEpoch++;quick=null;quickMask.hidden=true;}
 qk('[data-close]').addEventListener('click',closeQuick);
 quickMask.addEventListener('click',e=>{if(e.target===quickMask)closeQuick()});
 qk('[data-back]').addEventListener('click',()=>{if(!quick||quickBusy)return;quick.mode='';quickInput.value='';quickStatus('Elige cómo quieres ajustar la existencia.');paintQuick()});
 qk('[data-retry]').addEventListener('click',async()=>{if(!quick||quickBusy)return;const session=quick;if(pendingCount(session.code)){quickBusy=true;paintQuick();try{await ensure();if(!quickAuthorized())throw Error('Caja sin autorización');const review=await reconcileCount(session.code);if(review&&!review.applied){if(!confirm('Windows muestra '+stockFmt(review.stock)+'. ¿Ya verificaste físicamente el producto y quieres cerrar la revisión anterior? No se modificará stock.'))return;clearPendingCount(session.code)}session.mode='';quickInput.value='';}catch(e){quickStatus(e.message);return}finally{quickBusy=false;paintQuick()}}if(quick===session)void refreshQuick()});
 for(const btn of quickMask.querySelectorAll('[data-mode]'))btn.addEventListener('click',()=>{
  if(!quick||quickBusy||btn.disabled)return;quick.mode=btn.dataset.mode;quickInput.value='';
  qk('[data-quantity-label]').textContent=quick.mode==='add'?'Cantidad que entra':quick.mode==='subtract'?'Cantidad que sale':'Existencia física total';
  quickStatus('');paintQuick();try{quickInput.focus({preventScroll:true})}catch{quickInput.focus()}
 });
 quickInput.addEventListener('input',()=>{if(!quick||quickBusy)return;try{quickTarget(quick.mode,quickInput.value,quick.ref);quickStatus('')}catch(e){quickStatus(quickInput.value.trim()?e.message:'')}paintQuick()});
 quickForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!quick||quickBusy||counting||quick.uncertain)return;
  const session=quick;let qty;try{qty=quickTarget(session.mode,quickInput.value,session.ref)}catch(err){quickStatus(err.message);return}
  quickBusy=true;counting=true;quickStatus('Confirmando existencia con Windows…');paintQuick();
  let writeStarted=false;
  try{
   if(!session.ref?.known||windowsFailed||!windowsAt||Date.now()-Date.parse(windowsAt)>120000)await refresh();
   if(!quickAuthorized()||session.box!==box||session.url!==printer()?.url)throw Error('Cambió la caja o vinculación. Vuelve a consultar.');
   const current=writableReference(session.code);
   if(!sameReference(session.ref,current)){
    session.ref=current;session.uncertain=true;quickStatus('Otra caja modificó la existencia. Se conserva tu cantidad; actualiza y revisa el resultado antes de confirmar.');return;
   }
   writeStarted=true;
   const outcome=await confirmVersionedCount(session.code,qty,current,session.name);
   session.ref=writableReference(session.code);session.mode='';quickInput.value='';quickStatus(outcome.unchanged?'✓ La existencia ya coincide en Windows.':'✓ Existencia guardada en Windows.');
   // No mantener bloqueada la ventana por una descarga completa después de la confirmación.
   void refreshPublic();
  }catch(err){session.uncertain=true;if(writeStarted){/* conservar cantidad y operación para revisar */}quickStatus((err.message||'No se pudo confirmar el ajuste.')+(writeStarted?' Consulta la existencia antes de repetir; no se reenviará automáticamente.':' No se envió el ajuste. Actualiza la existencia para continuar.'));}
  finally{counting=false;quickBusy=false;paintQuick()}
 });
 document.addEventListener('keydown',e=>{
  if(!quickMask.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeQuick();return}
  if(e.key!=='Enter'&&e.key!==' ')return;
  const label=e.target.closest?.('[data-inventory-code][data-nv3136-editable="1"]');
  if(!label||e.repeat)return;e.preventDefault();e.stopImmediatePropagation();label.click();
 },true);
 document.addEventListener('click',event=>{
  const target=event.target.closest('[data-inventory-edit],[data-inventory-code]');
  if(!target||!printer()||target.hidden||target.disabled)return;
  const code=String(target.dataset.inventoryEdit||target.dataset.inventoryCode||'');
  if(!codeRE.test(code)||['00000','7777000010'].includes(code))return;
  event.preventDefault();event.stopImmediatePropagation();
  const name=target.closest('[data-card],[data-visual-inventory-code]')?.querySelector('h3,.nav-visual-product-name')?.textContent||code;
  openQuick(code,name);
 },true);
 const products=document.querySelector('#products');
 if(products)new MutationObserver(records=>{
  // No repintar por nuestros propios textos/animaciones ni por cambios de fotos.
  const changed=records.some(r=>r.target===products||Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches?.('article[data-card],.product-info')||n.querySelector?.('article[data-card],.product-info')))||Array.from(r.removedNodes).some(n=>n.nodeType===1&&(n.matches?.('[data-inventory-code],[data-inventory-edit],.product-info')||n.querySelector?.('[data-inventory-code],[data-inventory-edit]'))));
  if(changed)schedulePaint();
 }).observe(products,{childList:true,subtree:true});
 window.addEventListener('navarro:visual-products',schedulePaint);
 window.addEventListener('storage',e=>{if(!e.key||e.key===PAIR_KEY||e.key===DEVICE_KEY)schedulePaint()});
 // Consultas automáticas espaciadas; los ajustes y recepciones siguen consultando sin esperar.
 let nextPublic=0,nextPrivate=0,publicDelay=60000,privateDelay=60000,autoPublic=false,autoPrivate=false;
 function localAvailable(){const t=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();return t?.confirmado&&t.modo==='local'}
 function automaticStock(force=false){
  if(document.hidden||(navigator.onLine===false&&!localAvailable()))return;
  const now=Date.now();
  if(!localAvailable()&&navigator.onLine!==false&&!autoPublic&&(force||now>=nextPublic)){
   autoPublic=true;
   refreshPublic().finally(()=>{publicDelay=publicFailed?Math.min(publicDelay*2,240000):60000;nextPublic=Date.now()+publicDelay;autoPublic=false;});
  }
  if(printer()&&!autoPrivate&&(force||now>=nextPrivate)){
   autoPrivate=true;
   refresh().catch(()=>{}).finally(()=>{privateDelay=windowsFailed?Math.min(privateDelay*2,240000):60000;nextPrivate=Date.now()+privateDelay;autoPrivate=false;});
  }
 }
 let reconnectTimer=0;
 function reconnectStock(){
  clearTimeout(reconnectTimer);
  if(document.hidden||(navigator.onLine===false&&!localAvailable()))return;
  nextPrivate=0;nextPublic=0;
  reconnectTimer=setTimeout(()=>automaticStock(true),600);
 }
 window.addEventListener('pageshow',e=>{paint();if(e.persisted)reconnectStock();else automaticStock();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!windowsAt||Date.now()-Date.parse(windowsAt)>15000)reconnectStock();else automaticStock();}});
 window.addEventListener('online',reconnectStock);
 window.addEventListener('navarro:ventas-locales-cambio',schedulePaint);
 let previousRoute='';window.addEventListener('navarro:puente-estado',()=>{const t=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();if(t?.confirmado&&t.modo!==previousRoute){previousRoute=t.modo;reconnectStock()}else if(t?.estado==='sin-respuesta')previousRoute=''});
 navigator.connection?.addEventListener?.('change',reconnectStock);
 window.addEventListener('offline',()=>{windowsFailed=true;publicFailed=true;nextPrivate=0;nextPublic=0;paint();notifyStock()});
 paint();automaticStock();
 setInterval(()=>{automaticStock();if(!document.hidden)paint();},15000);
 window.NAVARRO_INVENTARIO_V22=Object.freeze({version:22,pintar:schedulePaint,referenciaConteo:countReference,prepararConteo:preparePhysical,aplicarConteo:applyPhysical,consultarAjustePendiente:reconcileCount,ajustePendiente:code=>{try{return pendingCount(code)}catch{return null}},resolverAjustePendiente:async code=>{await ensure();verifyCountBox();const review=await reconcileCount(code);if(review&&!review.applied){if(!confirm('Windows muestra '+review.stock+'. ¿Has verificado físicamente el producto y quieres cerrar la revisión del ajuste anterior? Esto no modifica stock.'))return false;clearPendingCount(code)}return true},prepararEntrada:prepareReceipt,aplicarEntrada:applyReceipt,consultarEntrada:inspectReceipt,lectorExistencias:stockReader,recargarTodo:()=>Promise.allSettled([refreshPublic(),...(printer()?[refresh()]:[])]),recargarPublico:refreshPublic,consultaPublica:()=>({at:publicStock?.at??null,error:publicFailed,rows:Array.from(publicStock?.rows||[])}),estado:()=>({impresora:!!printer(),reconocido:verified,caja:box||null,privado:{actualizado:windowsAt??null,error:windowsFailed,consultando:!!loading,vigente:!!printer()&&verified&&windowsUrl===printer()?.url&&!!windowsAt&&!windowsFailed&&Date.now()-Date.parse(windowsAt)<=120000},publico:{actualizado:publicStock?.at??null,error:publicFailed,consultando:!!publicLoading}})});
})();
