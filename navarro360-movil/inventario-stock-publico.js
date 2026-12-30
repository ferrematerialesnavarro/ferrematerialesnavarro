(() => {
 'use strict';
 /* Inventario V22: comparte la vinculacion YA existente de impresora,
    registra una clave distinta por dispositivo (maximo cuatro en Windows)
    y requiere ambas credenciales para cada conteo. No altera ventas ni fotos. */
 const PUBLIC_URL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/existencias';
 const STOCK_DATE='23 nov 2026';
 const nv3322StockNumber=new Intl.NumberFormat('es-MX',{maximumFractionDigits:6});
 const nv3322StockDate=new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City'});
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
  const data={url,at,rows:Array.from(rows.values(),r=>[r[0],r[1],typeof r[2]==='string'?r[2]:null,r[3]||at])};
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
  const eligible=!!printer(),read=stockReader(),pending=eligible?(window.NAVARRO_PRINT_SILENCIOSA?.productosPendientes?.()||{}):{},transport=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();
  document.querySelectorAll('#products [data-inventory-code],.nav-visual-dialog [data-inventory-code]').forEach(el=>{
   const editable=eligible&&el.dataset.inventoryCode!=='00000'&&el.dataset.inventoryCode!=='7777000010';
   if(editable){if(el.dataset.nv3136Editable!=='1'||el.getAttribute('aria-label')!=='Ajustar existencia del producto '+el.dataset.inventoryCode){el.dataset.nv3136Editable='1';el.setAttribute('role','button');el.tabIndex=0;el.title='Toca para ajustar existencia';el.setAttribute('aria-label','Ajustar existencia del producto '+el.dataset.inventoryCode)}}
   else if(el.dataset.nv3136Editable){delete el.dataset.nv3136Editable;el.removeAttribute('role');el.removeAttribute('tabindex');el.removeAttribute('title');el.removeAttribute('aria-label')}
   const lan=eligible?window.NAVARRO_INVENTARIO_LAN_V3346?.leer?.(el.dataset.inventoryCode):null;
   // Lectura de la ficha únicamente; el lector de referencias CAS y los ajustes siguen intactos.
   const original=read(el.dataset.inventoryCode);
   const p=lan?{...original,stock:lan.stock,negative:lan.negative,at:lan.at,confirmed:false,source:'windows-lan-lectura'}:original;
   const localQty=Number(pending[el.dataset.inventoryCode]||0);
   const estimated=p.stock!==null&&localQty>0&&(navigator.onLine===false||transport?.estado==='sin-respuesta'||!transport?.confirmado);
   // Display only: the private reference used by the CAS stock adjustment remains unchanged.
   const shown=estimated?Math.max(0,Math.round((p.stock-localQty)*1000)/1000):p.stock;
   const value=shown===null?'Por confirmar':nv3322StockNumber.format(shown);
   const date=p.stock===null?'':p.at&&Number.isFinite(Date.parse(p.at))?nv3322StockDate.format(new Date(p.at)):STOCK_DATE;
   let draft=null;try{draft=eligible?getDraft(el.dataset.inventoryCode):null}catch{}
   const label=lan?(estimated?'Disponible estimado aquí · red local':'Windows por red local · solo consulta')+(draft?' · ajuste pendiente':''):draft?(estimated?'Disponible estimado · ajuste local pendiente':'Existencia registrada · ajuste local pendiente'):p.stock===null?'Existencia':estimated?'Disponible estimado en esta caja':localQty>0?'Existencia registrada (provisional)':p.confirmed?'Disponible':'Última existencia registrada';
   const state=draft||p.stock===null||!p.confirmed||p.negative||Number(pending[el.dataset.inventoryCode]||0)>0?'verify':p.stock===0?'empty':'available';
   const detail=date+(lan?' · Consulta local '+new Date(lan.consultedAt).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})+'; no incluye ventas pendientes de otras cajas.':'')+(draft?' · '+({set:'Total físico',add:'Entrada',subtract:'Salida'}[draft.mode])+' '+stockFmt(draft.qty)+' guardado en este teléfono'+(draftPreview(draft)!==null?' · estimado: '+stockFmt(draftPreview(draft)):''):'')+(p.negative?' · verificar':'')+(localQty>0?' · '+localQty.toLocaleString('es-MX',{maximumFractionDigits:3})+' vendidas aquí, pendientes de recepción en Windows'+(estimated?' · base registrada: '+stockFmt(p.stock):''):'');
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
  if(getDraft(code))throw Error('Este producto tiene un ajuste local pendiente. Espera su sincronización o revisa el ajuste desde la tarjeta.');
  await refresh();verifyCountBox();
  if(getDraft(code))throw Error('Este producto tiene un ajuste local pendiente.');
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
   if(getDraft(code))throw Error('Este producto tiene un ajuste local pendiente.');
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
 const DRAFT_PREFIX='navarro-v3154-stock-borrador:';
 function draftIdentity(){
  const p=printer(),d=readCache(DEVICE_KEY),v=readCache('navarro-ventas-equipo'),done=readCache('navarro-v3070-caja-confirmada'),grant=readCache('navarro-v3145-caja-verificada');
  if(!p||!uuidRE.test(d?.deviceId||'')||!hexRE.test(d?.deviceToken||'')||!BOXES.includes(v?.caja)||v.url!==p.url||!hexRE.test(v.token||'')||localStorage.getItem('navarro360_codigo_caja_v1')!==v.caja)return null;
  if(localStorage.getItem('navarro-v3070-vinculo-pendiente')!==null)return null;
  const now=Date.now(),recentGrant=grant?.box===v.caja&&grant.deviceId===d.deviceId&&Number.isFinite(grant.at)&&grant.at<=now&&now-grant.at<=48*3600000;
  // Reuse only the same already verified device; do not authorize any remote write.
  if(!(verified&&box===v.caja&&verifiedUrl===p.url)&&!(done?.box===v.caja&&done.deviceId===d.deviceId&&done.url===p.url)&&!recentGrant)return null;
  return {box:v.caja,deviceId:d.deviceId,url:p.url};
 }
 function draftKey(code,id=draftIdentity()){return id?DRAFT_PREFIX+id.deviceId+':'+id.box+':'+code:null}
 function validDraft(d,id,code){return d&&d.box===id.box&&d.deviceId===id.deviceId&&d.url===id.url&&d.code===code&&codeRE.test(code)&&!['00000','7777000010'].includes(code)&&Number.isFinite(d.qty)&&d.qty>=0&&d.qty<=100000000&&Math.abs(d.qty*1000-Math.round(d.qty*1000))<1e-5&&['set','add','subtract'].includes(d.mode)&&(d.mode==='set'||d.qty>0)&&typeof d.name==='string'&&typeof d.at==='string'}
 function getDraft(code){const id=draftIdentity(),k=draftKey(code,id);if(!k)return null;const raw=localStorage.getItem(k);if(raw===null)return null;const d=JSON.parse(raw);if(!validDraft(d,id,code))throw Error('Borrador de stock inválido; se conserva sin cambios.');return d}
 function stockDrafts(){const id=draftIdentity();if(!id)return [];const prefix=DRAFT_PREFIX+id.deviceId+':'+id.box+':';return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>getDraft(k.slice(prefix.length))).filter(Boolean).sort((a,b)=>a.at.localeCompare(b.at))}
 function saveDraft(code,name,mode,qty,ref){
  const id=draftIdentity(),k=draftKey(code,id);if(!k)throw Error('Vincula primero esta caja con Windows.');
  if(pendingCount(code))throw Error('Existe un ajuste enviado sin acuse. No se puede sustituir por otro.');
  if(getDraft(code))throw Error('Ya hay un ajuste local para este producto. Revisa o descarta el anterior primero.');
  if(stockDrafts().length>=500)throw Error('Hay 500 ajustes pendientes. Revisa antes de continuar.');
  const d={...id,code,name:String(name||code).slice(0,200),mode,qty,base:Number.isFinite(ref?.stock)?ref.stock:null,baseVersion:ref?.source==='windows'&&uuidRE.test(ref?.version||'')?ref.version:null,at:new Date().toISOString()};
  if(!validDraft(d,id,code))throw Error('Cantidad inválida.');
  const raw=JSON.stringify(d);localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se confirmó el guardado local.');
  schedulePaint();paintDraftNotice();scheduleDraftSync();return d;
 }
 function removeDraft(code,expected){const k=draftKey(code);if(!k||JSON.stringify(getDraft(code))!==JSON.stringify(expected))throw Error('Cambió el ajuste local. Revisa de nuevo.');localStorage.removeItem(k);schedulePaint();paintDraftNotice()}
 function draftPreview(d){if(d.mode==='set')return d.qty;if(!Number.isFinite(d.base))return null;const n=Math.round((d.base+(d.mode==='add'?d.qty:-d.qty))*1000)/1000;return n>=0&&n<=100000000?n:null}
 function localRef(code){const s=stockReader()(code),p=printer();const row=s.source==='windows'?(p&&windowsUrl===p.url?overrides.get(code):null)||(p&&savedWindows?.url===p.url?savedRows.get(code):null):null;return {stock:s.stock,source:s.source,known:false,confirmed:false,version:row?.[1]===s.stock&&uuidRE.test(row?.[2]||'')?row[2]:null,negative:s.negative}}
 const quickMask=document.createElement('div');quickMask.id='nv3136-stock-mask';quickMask.hidden=true;
 quickMask.setAttribute('role','dialog');quickMask.setAttribute('aria-modal','true');quickMask.setAttribute('aria-labelledby','nv3136-stock-title');
 quickMask.innerHTML='<section id="nv3136-stock-panel"><div class="nv3136-head"><h2 id="nv3136-stock-title">Ajustar existencia</h2><button type="button" data-close aria-label="Cerrar">×</button></div><strong data-name></strong><small data-code></small><div class="nv3136-current"><small data-current-label>Existencia actual</small><strong data-current>Consultando…</strong></div><div data-modes class="nv3136-modes"><button type="button" data-mode="add">＋ Agregar mercancía</button><button type="button" data-mode="subtract">− Restar mercancía</button><button type="button" data-mode="set">Establecer existencia exacta</button></div><form data-entry hidden><label><span data-quantity-label>Cantidad</span><input name="qty" inputmode="decimal" autocomplete="off" placeholder="0"></label><div class="nv3136-result"><small>Existencia resultante</small><strong data-result>—</strong></div><button type="submit" data-save>Confirmar ajuste</button><button type="button" data-back>Regresar</button></form><p data-status role="status" aria-live="polite"></p><button type="button" data-retry hidden>Actualizar existencia</button><button type="button" data-review hidden>Revisar ajuste local</button><button type="button" data-discard hidden>Descartar ajuste local</button></section>';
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
 function draftAmount(raw){const s=String(raw??'').trim().replace(',','.');if(!/^\d+(?:\.\d{1,3})?$/.test(s))throw Error('Escribe una cantidad válida, hasta tres decimales.');const n=Number(s);if(!Number.isFinite(n)||n>100000000)throw Error('Cantidad fuera de rango.');return n}
 function paintQuick(){
  if(!quick)return;
  const ref=quick.ref,relative=relativeAllowed(ref),local=!quick.live,authorized=local?!!draftIdentity():quickAuthorized();
  const draft=quick.draft;
  qk('[data-current]').textContent=stockFmt(ref?.stock);
  qk('[data-current-label]').textContent=local?'Última existencia registrada · orientativa':relative?'Existencia actual en Windows':'Referencia orientativa · sin registro privado';
  for(const btn of quickMask.querySelectorAll('[data-mode]'))btn.disabled=quickBusy||!authorized||!!draft||quick.uncertain||(!local&&btn.dataset.mode!=='set'&&!relative);
  qk('[data-close]').disabled=quickBusy;qk('[data-back]').disabled=quickBusy;quickInput.disabled=quickBusy;
  qk('[data-retry]').hidden=quick.live&&!quick.uncertain&&!quick.querying;qk('[data-retry]').disabled=quickBusy||quick.querying;
  qk('[data-review]').hidden=!draft||!quick.live||quick.uncertain||!!draft.submitted||(!draft.autoReview&&!!navigator.locks?.request);qk('[data-review]').disabled=quickBusy||draftSyncBusy;
  qk('[data-discard]').hidden=!draft||quick.uncertain||!!draft.submitted&&(!quick.live||!!draft.autoAttempt&&!draft.autoReview);qk('[data-discard]').textContent=draft?.submitted?'Cerrar revisión del ajuste':'Descartar ajuste local';qk('[data-discard]').disabled=quickBusy||draftSyncBusy;
  quickForm.hidden=!quick.mode;qk('[data-modes]').hidden=!!quick.mode||!!draft;
  let target=null,valid=false;try{if(quick.mode){if(local){const n=draftAmount(quickInput.value);valid=quick.mode==='set'||n>0;target=valid?draftPreview({mode:quick.mode,qty:n,base:ref?.stock}):null}else{target=quickTarget(quick.mode,quickInput.value,ref);valid=true}}}catch{}
  qk('[data-result]').textContent=target===null?'—':stockFmt(target)+(local?' (estimado)':'');
  quickSave.textContent=local?'Guardar ajuste en este teléfono':'Confirmar ajuste';
  quickSave.disabled=quickBusy||quick.uncertain||!authorized||!valid||!!draft||(quick.live&&draftSyncBusy);
 }
 async function refreshQuick(){
  const session=quick,epoch=++quickEpoch;if(!session)return;
  session.querying=true;paintQuick();
  const current=()=>quick===session&&epoch===quickEpoch;
  let timeout;try{
   await Promise.race([refresh(),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Windows no está disponible ahora.')),3500)})]);
   if(!current())return;if(!quickAuthorized())throw Error('Caja sin autorización.');
   // Never replace the reference under an in-progress quantity entry.
   if(session.mode&&!session.live)return;
   session.live=true;session.box=box;session.url=printer()?.url;session.ref=writableReference(session.code);session.uncertain=false;
   if(pendingCount(session.code)){
    session.uncertain=true;
    quickStatus('Ajuste anterior enviado sin acuse. Pulsa Actualizar existencia para verificarlo.');
   }else if(session.draft)quickStatus(session.draft.autoReview||(!navigator.locks?.request?'Este navegador no admite el bloqueo automático. Revisa el ajuste.':session.draft.submitted&&!session.draft.autoAttempt?'Ajuste anterior sin comprobante; verifica físicamente.':'Ajuste local guardado. Se sincronizará automáticamente.'));
   else quickStatus('Elige cómo quieres ajustar la existencia.');
  }catch(e){if(current()&&!session.live)quickStatus(session.draft?'Ajuste local conservado. Revisa cuando Windows esté disponible.':'Windows no disponible. Puedes guardar un ajuste local sin esperar.')}
  finally{clearTimeout(timeout);if(current()){session.querying=false;paintQuick()}}
 }
 function openQuick(code,name){
  if(quickBusy||quick||(counting&&!draftSyncBusy)||!printer()||!codeRE.test(code)||['00000','7777000010'].includes(code))return false;
  let draft=null,uncertain=false;try{draft=getDraft(code);uncertain=!!pendingCount(code)}catch{uncertain=true}
  const t=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();
  const live=!!(t?.confirmado&&quickAuthorized()&&!windowsFailed&&windowsAt&&Date.now()-Date.parse(windowsAt)<120000);
  quick={code,name:String(name||code),ref:live?writableReference(code):localRef(code),live,mode:'',uncertain,draft,querying:false,box,url:printer()?.url};quickMask.hidden=false;
  quickInput.value='';qk('[data-name]').textContent=quick.name;qk('[data-code]').textContent='Código '+code;
  quickStatus(uncertain?'Ajuste anterior por verificar.':draft?'Ajuste local pendiente: '+({set:'total físico',add:'entrada',subtract:'salida'}[draft.mode])+' '+stockFmt(draft.qty):live?'Elige cómo quieres ajustar la existencia.':draftIdentity()?'Puedes guardar cambios en este teléfono aunque Windows esté apagado.':'Conecta Windows una vez para reconocer la caja.');
  paintQuick();if(!live||draft||uncertain)void refreshQuick();return true;
 }
 function closeQuick(){if(quickBusy)return;if(quick?.mode&&quickInput.value.trim()&&!confirm('¿Cerrar sin guardar esta cantidad?'))return;quickEpoch++;quick=null;quickMask.hidden=true;}
 qk('[data-close]').addEventListener('click',closeQuick);
 quickMask.addEventListener('click',e=>{if(e.target===quickMask)closeQuick()});
 qk('[data-back]').addEventListener('click',()=>{if(!quick||quickBusy)return;quick.mode='';quickInput.value='';quickStatus(quick.live?'Elige cómo quieres ajustar la existencia.':'Guarda un ajuste local sin esperar a Windows.');paintQuick()});
 qk('[data-retry]').addEventListener('click',async()=>{
  if(!quick||quickBusy||quick.querying)return;const s=quick;
  if(s.uncertain&&pendingCount(s.code)){
   quickBusy=true;paintQuick();try{await ensure();if(!quickAuthorized())throw Error('Caja sin autorización');const review=await reconcileCount(s.code);
    if(review?.applied){if(s.draft?.submitted&&s.draft.target===review.stock){removeDraft(s.code,s.draft);s.draft=null}s.mode='';quickInput.value='';s.uncertain=false;quickStatus('Ajuste anterior confirmado sin repetirlo.')}
    else if(confirm('Windows muestra '+stockFmt(review?.stock)+'. Verifica físicamente el producto. ¿Cerrar la revisión anterior sin modificar stock?')){clearPendingCount(s.code);s.uncertain=false;}
   }catch(e){quickStatus(e.message);return}finally{quickBusy=false;paintQuick()}
  }
  if(quick===s){if(s.mode&&!s.live){quickStatus('Guarda la cantidad local primero o regresa antes de actualizar.');return}void refreshQuick()}
 });
 qk('[data-discard]').addEventListener('click',()=>{const s=quick;if(!s||quickBusy||draftSyncBusy||s.uncertain||!s.draft||s.draft.submitted&&(!s.live||s.draft.autoAttempt&&!s.draft.autoReview))return;if(!confirm(s.draft.submitted?'¿Ya verificaste físicamente el producto y su existencia en Windows? Cerrar esta revisión no enviará ni repetirá ningún ajuste.':'¿Descartar solo el ajuste guardado en este teléfono? No cambia el stock de Windows.'))return;try{removeDraft(s.code,s.draft);s.draft=null;quickStatus('Borrador descartado.');paintQuick()}catch(e){quickStatus(e.message)}});
 qk('[data-review]').addEventListener('click',async()=>{
  const s=quick;if(!s||quickBusy||counting||draftSyncBusy||!s.draft||!s.live||s.uncertain||!s.draft.autoReview&&navigator.locks?.request)return;
  quickBusy=true;counting=true;paintQuick();
  try{
   await refresh();if(!quickAuthorized()||quick!==s)throw Error('Caja sin autorización.');
   const d=getDraft(s.code);if(JSON.stringify(d)!==JSON.stringify(s.draft))throw Error('Cambió el borrador.');
   const ref=writableReference(s.code);
   if(Number(window.NAVARRO_PRINT_SILENCIOSA?.productosPendientes?.()?.[s.code]||0)>0)throw Error('Sincroniza primero las ventas pendientes de este material.');
   if(d.submitted)throw Error('Este ajuste ya se intentó enviar. Verifica físicamente el stock y resuelve el acuse antes de aplicar otro.');
   const qty=d.mode==='set'?d.qty:quickTarget(d.mode,String(d.qty),ref);
   if(!confirm('Existencia actual: '+stockFmt(ref.stock)+'\nAjuste local: '+({set:'Total físico',add:'Entrada',subtract:'Salida'}[d.mode])+' '+stockFmt(d.qty)+'\nResultado: '+stockFmt(qty)+'\nVerifica que no se haya contado o registrado dos veces. ¿Aplicar ahora?'))return;
   // Persistir el intento antes de cualquier escritura; nunca recalcular un movimiento enviado.
   const marked={...d,submitted:true,target:qty};const k=draftKey(s.code),raw=JSON.stringify(marked);localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se guardó el intento.');s.draft=marked;
   await confirmVersionedCount(s.code,qty,ref,s.name);
   removeDraft(s.code,marked);s.draft=null;s.ref=writableReference(s.code);quickStatus('✓ Ajuste local confirmado en Windows.');void refreshPublic();
  }catch(e){s.uncertain=!!pendingCount(s.code);quickStatus(e.message||'No se confirmó el ajuste; se conserva.')}
  finally{quickBusy=false;counting=false;paintQuick()}
 });
 for(const btn of quickMask.querySelectorAll('[data-mode]'))btn.addEventListener('click',()=>{
  if(!quick||quickBusy||btn.disabled)return;quick.mode=btn.dataset.mode;quickInput.value='';
  qk('[data-quantity-label]').textContent=quick.mode==='add'?'Cantidad que entra':quick.mode==='subtract'?'Cantidad que sale':'Existencia física total';
  quickStatus(quick.live?'':'Se guardará localmente, pendiente de revisar en Windows.');paintQuick();try{quickInput.focus({preventScroll:true})}catch{quickInput.focus()}
 });
 quickInput.addEventListener('input',()=>paintQuick());
 quickForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!quick||quickBusy||(counting&&quick.live)||quick.uncertain||quick.draft)return;
  const s=quick;let qty,amount;try{amount=draftAmount(quickInput.value);if(s.mode!=='set'&&amount<=0)throw Error('La cantidad debe ser mayor que cero.');if(s.live)qty=quickTarget(s.mode,quickInput.value,s.ref)}catch(err){quickStatus(err.message);return}
  if(!s.live){try{s.draft=saveDraft(s.code,s.name,s.mode,amount,s.ref);s.mode='';quickInput.value='';quickStatus('✓ Ajuste guardado. Se sincronizará automáticamente al recuperar Windows.');paintQuick();if(!s.querying)void refreshQuick()}catch(e){quickStatus(e.message)}return}
  quickBusy=true;counting=true;quickStatus('Confirmando existencia con Windows…');paintQuick();
  let writeStarted=false;
  try{
   if(!s.ref?.known||windowsFailed||!windowsAt||Date.now()-Date.parse(windowsAt)>120000)await refresh();
   if(!quickAuthorized()||s.box!==box||s.url!==printer()?.url)throw Error('Cambió la vinculación.');
   if(Number(window.NAVARRO_PRINT_SILENCIOSA?.productosPendientes?.()?.[s.code]||0)>0)throw Error('Sincroniza primero las ventas pendientes de este material.');
   const current=writableReference(s.code);
   if(!sameReference(s.ref,current)){s.ref=current;quickStatus('Otra caja modificó la existencia. Revisa el resultado antes de confirmar.');return;}
   writeStarted=true;const outcome=await confirmVersionedCount(s.code,qty,current,s.name);
   s.ref=writableReference(s.code);s.mode='';quickInput.value='';quickStatus(outcome.unchanged?'✓ La existencia ya coincide.':'✓ Existencia guardada en Windows.');void refreshPublic();
  }catch(err){s.uncertain=!!pendingCount(s.code);if(!s.uncertain&&(windowsFailed||!window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.()?.confirmado)){s.live=false;s.ref=localRef(s.code);quickStatus('Windows no disponible. Tu cantidad se conserva; puedes guardar el ajuste localmente.')}else quickStatus(err.message+(writeStarted?' · Revisa antes de repetir.':''))}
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
 window.addEventListener('navarro:lan-stock-lectura',schedulePaint);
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
 // V3155: cola automática de ajustes. La versión enviada se guarda ANTES del POST.
 // Solo se repite la misma operación CAS, jamás se recalcula un intento incierto.
 let draftSyncBusy=false,draftSyncTimer=0,draftSyncNext=0,draftSyncCursor='',draftSyncLast='',draftSyncError='';
 const draftSalePending=code=>{
  const sale=window.NAVARRO_PRINT_SILENCIOSA;
  if(!sale||sale.offline?.()?.error||Number(sale.productosPendientes?.()?.[code]||0)>0)return true;
  for(const key of Object.keys(localStorage)){
   if(!/^(navarro-report-pending:|navarro-revision-pendiente:)/.test(key))continue;
   try{const s=JSON.parse(localStorage.getItem(key));if(!Array.isArray(s?.rows)||s.rows.some(row=>String(row.id)===code))return true}catch{return true}
  }
  return false;
 };
 function draftAutoTarget(d,ref){
  if(!relativeAllowed(ref)||!uuidRE.test(ref.version))return {review:'Sin referencia privada válida. Verifica el conteo físico.'};
  if(d.mode==='set'){
   if(ref.stock===d.qty)return {target:d.qty,unchanged:true};
   if(!Number.isFinite(d.base)||d.base!==ref.stock||(d.baseVersion&&d.baseVersion!==ref.version))return {review:'La existencia cambió desde el conteo físico. Revisa antes de sobrescribir.'};
   return {target:d.qty};
  }
  try{return {target:quickTarget(d.mode,String(d.qty),ref)}}catch(e){return {review:e.message}}
 }
 function replaceDraft(d,next){
  const k=draftKey(d.code);if(!k||JSON.stringify(getDraft(d.code))!==JSON.stringify(d))throw Error('El ajuste cambió en otra ventana.');
  const raw=JSON.stringify(next);localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se guardó el identificador del ajuste.');
  return next;
 }
 function flagDraft(d,message){return replaceDraft(d,{...d,autoReview:String(message).slice(0,240)})}
 function updateDraftModal(code,message){
  if(!quick||quick.code!==code||quickBusy||quick.mode)return;
  try{quick.draft=getDraft(code);quick.live=quickAuthorized()&&!windowsFailed;quick.ref=quick.live?writableReference(code):localRef(code);quick.uncertain=!!pendingCount(code);quickStatus(message);paintQuick()}catch{}
 }
 function finishDraft(d,ref,version){
  if(!draftIdentity()||draftIdentity().box!==d.box||draftIdentity().deviceId!==d.deviceId||draftIdentity().url!==d.url)throw Error('Cambió la vinculación; se conserva el ajuste.');
  removeDraft(d.code,d);draftSyncLast=d.name+' · '+stockFmt(ref.stock);draftSyncError='';
  updateDraftModal(d.code,'✓ Ajuste sincronizado automáticamente en Windows.');
  if(version)try{window.dispatchEvent(new CustomEvent('navarro:v29:confirmed',{detail:{type:'Ajuste local sincronizado',code:d.code,name:d.name,before:d.autoAttempt?.before??d.base,after:ref.stock,box:d.box,eventId:version}}))}catch{}
 }
 async function processDraft(d,ref){
  if(d.autoReview)return 'review';
  if(pendingCount(d.code)){flagDraft(d,'Ajuste anterior sin acuse. Verifica antes de continuar.');return 'review'}
  let attempt=d.autoAttempt;
  if(attempt){
   if(!d.submitted||!uuidRE.test(attempt.version||'')||!uuidRE.test(attempt.previous||'')||!Number.isFinite(attempt.target)||attempt.target<0||attempt.target>100000000||Math.abs(attempt.target*1000-Math.round(attempt.target*1000))>1e-5||!Number.isFinite(attempt.before)){flagDraft(d,'Identificador de ajuste inválido. Revisión necesaria.');return 'review'}
   if(ref.known&&ref.version===attempt.version&&ref.stock===attempt.target){finishDraft(d,ref,attempt.version);return 'done'}
   if(!ref.known||ref.version!==attempt.previous||ref.stock!==attempt.before){flagDraft(d,'Windows cambió después del intento anterior. No se repetirá el movimiento.');return 'review'}
  }else{
   if(d.submitted){flagDraft(d,'Intento anterior sin identificador verificable. No se repetirá.');return 'review'}
   if(draftSalePending(d.code))return 'wait';
   const plan=draftAutoTarget(d,ref);
   if(plan.review){flagDraft(d,plan.review);return 'review'}
   if(plan.unchanged){finishDraft(d,ref,null);return 'done'}
   attempt={version:crypto.randomUUID(),previous:ref.version,target:plan.target,before:ref.stock};
   d=replaceDraft(d,{...d,submitted:true,target:attempt.target,autoAttempt:attempt});
  }
  // A sales journal could have changed while the initial reference was loading.
  if(draftSalePending(d.code))return 'wait';
  if(document.hidden||(quick?.code===d.code&&(quick.mode||quick.querying))||!quickAuthorized()||draftIdentity()?.box!==d.box||draftIdentity()?.deviceId!==d.deviceId||draftIdentity()?.url!==d.url||JSON.stringify(getDraft(d.code))!==JSON.stringify(d))return 'wait';
  try{
   const result=await post({action:'count',code:d.code,qty:attempt.target,previous:attempt.previous,version:attempt.version});
   validateCountAck(result,d.code,attempt.target,attempt.version);
  }catch(e){
   if(e.status===409){flagDraft(d,'Windows rechazó la versión. Se conserva el ajuste sin repetirlo.');return 'review'}
   throw e;
  }
  if(draftIdentity()?.box!==d.box||draftIdentity()?.deviceId!==d.deviceId||draftIdentity()?.url!==d.url||!quickAuthorized())throw Error('Cambió la caja durante la sincronización.');
  acceptedCount(d.code,attempt.target,attempt.version);
  finishDraft(d,{stock:attempt.target},attempt.version);
  return 'done';
 }
 function scheduleDraftSync(delay=700){clearTimeout(draftSyncTimer);draftSyncTimer=setTimeout(()=>void syncDrafts(),delay)}
 async function syncDrafts(){
  if(draftSyncBusy||quickBusy||counting||document.hidden||!navigator.locks?.request)return;
  if(Date.now()<draftSyncNext){scheduleDraftSync(Math.max(100,draftSyncNext-Date.now()));return;}
  const id=draftIdentity(),transport=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();
  if(!id||!transport?.confirmado||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.())return;
  let rows;try{rows=stockDrafts().filter(d=>!d.autoReview&&(!quick||quick.code!==d.code||!quick.mode&&!quick.querying))}catch(e){draftSyncError=e.message;paintDraftNotice();return}
  if(!rows.length)return;
  draftSyncBusy=true;counting=true;paintDraftNotice();paintQuick();
  let advanced=false;
  try{
   await navigator.locks.request('navarro-stock-auto:'+id.deviceId,{ifAvailable:true},async lock=>{
    if(!lock)return;
    // Consultar identidad sin reinscribir el dispositivo ni cambiar el nombre de la caja.
    const auth=await post({action:'check'});if(auth.box!==id.box||JSON.stringify(draftIdentity())!==JSON.stringify(id))throw Error('Windows no reconoce la caja original.');
    box=auth.box;verified=true;verifiedUrl=id.url;
    await refresh();
    if(document.hidden||JSON.stringify(draftIdentity())!==JSON.stringify(id)||!quickAuthorized())return;
    const list=stockDrafts().filter(d=>!d.autoReview&&(!quick||quick.code!==d.code||!quick.mode&&!quick.querying));
    const offset=list.findIndex(d=>d.code===draftSyncCursor),start=offset<0?0:(offset+1)%list.length;
    for(const entry of list.slice(start).concat(list.slice(0,start)).slice(0,3)){
     if(document.hidden||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()||JSON.stringify(draftIdentity())!==JSON.stringify(id))break;
     if(quick?.code===entry.code&&(quick.mode||quick.querying))continue;
     draftSyncCursor=entry.code;
     if(draftSalePending(entry.code)&&!entry.autoAttempt)continue;
     try{
      const result=await processDraft(entry,writableReference(entry.code));
      if(result==='done')advanced=true;
      if(result==='review')updateDraftModal(entry.code,getDraft(entry.code)?.autoReview||'Revisión necesaria.');
     }catch(e){draftSyncError=e.message||'Sin acuse; ajuste conservado.';break}
    }
   });
  }catch(e){draftSyncError=e.message||'No se pudo sincronizar.'}
  finally{counting=false;draftSyncBusy=false;draftSyncNext=Date.now()+(advanced?1800:12000);schedulePaint();paintDraftNotice();paintQuick();if(advanced){void refreshPublic();scheduleDraftSync(2200)}}
 }
 const draftNotice=document.createElement('section');draftNotice.id='nv3315-stock-drafts';draftNotice.style.cssText='margin:8px 0;padding:10px;border:1px solid #c8dbcd;border-radius:10px;background:#f4f8f5;color:#20543b;font:13px system-ui';draftNotice.hidden=true;
 const draftTitle=document.createElement('button');draftTitle.type='button';draftTitle.style.cssText='width:100%;min-height:42px;font-weight:800;color:#205e40;background:white;border:1px solid #b7d9c8;border-radius:8px';draftNotice.append(draftTitle);
 const draftList=document.createElement('div');draftList.hidden=true;draftNotice.append(draftList);(document.getElementById('filters')||document.body.firstElementChild)?.after(draftNotice);
 draftTitle.onclick=()=>{draftList.hidden=!draftList.hidden;paintDraftNotice()};
 function adjustmentSyncState(){
  // Read only the linked box/device; no grant renewal or device creation, even during relinking.
  const own=window.NAVARRO_FOTOS_COMPARTIDAS_V3141?.cajaFoto?.(),p=readCache(PAIR_KEY),d=readCache(DEVICE_KEY);
  if(!BOXES.includes(own)||!p||typeof p.url!=='string'||!hexRE.test(p.token||'')||!uuidRE.test(d?.deviceId||'')||!hexRE.test(d?.deviceToken||''))return null;
  const id={box:own,deviceId:d.deviceId,url:p.url};
  const codes=new Set(),drafts=new Set(),review=new Set(),ack=new Set();
  let invalid=0;
  const base=DRAFT_PREFIX+id.deviceId+':'+id.box+':',sent=countPendingPrefix+id.url+':'+id.deviceId+':';
  for(const key of Object.keys(localStorage)){
   if(key.startsWith(base)){
    const code=key.slice(base.length);
    try{const d=JSON.parse(localStorage.getItem(key));if(!validDraft(d,id,code))throw Error();
     codes.add(code);drafts.add(code);if(d.autoReview)review.add(code);
    }catch{invalid++}
   }else if(key.startsWith(sent)){
    const code=key.slice(sent.length);
    try{const d=JSON.parse(localStorage.getItem(key));if(!codeRE.test(code)||!d||!uuidRE.test(d.version||'')||!Number.isFinite(d.qty))throw Error();
     codes.add(code);ack.add(code);
    }catch{invalid++}
   }
  }
  return {pendientes:codes.size,borradores:drafts.size,sinAcuse:ack.size,revision:review.size,ilegibles:invalid,sincronizando:!!draftSyncBusy};
 }
 function paintDraftNotice(){let rows=[];try{rows=stockDrafts()}catch{draftNotice.hidden=false;draftTitle.textContent='Ajustes locales por revisar';return}const review=rows.filter(d=>d.autoReview).length;draftNotice.hidden=!rows.length&&!draftSyncLast;draftTitle.textContent=draftSyncBusy?'Sincronizando ajustes de stock…':rows.length?'Ajustes pendientes: '+rows.length+(review?' · '+review+' por revisar':draftSyncError?' · reintento automático':' · sincronización automática'):'✓ Ajustes sincronizados · '+draftSyncLast;if(draftList.hidden)return;draftList.replaceChildren();for(const d of rows){const b=document.createElement('button');b.type='button';b.style.cssText='display:block;width:100%;min-height:44px;margin:5px 0;text-align:left';b.textContent=d.name+' · '+({set:'Total',add:'Entrada',subtract:'Salida'}[d.mode])+' '+stockFmt(d.qty)+(d.autoReview?' · '+d.autoReview:d.submitted?' · Verificando acuse':' · Pendiente automático');b.onclick=()=>openQuick(d.code,d.name);draftList.append(b)}}
 window.addEventListener('storage',e=>{if(e.key?.startsWith(DRAFT_PREFIX)){schedulePaint();paintDraftNotice()}});
 setInterval(paintDraftNotice,2000);paintDraftNotice();
 setInterval(()=>void syncDrafts(),12000);
 window.addEventListener('navarro:puente-estado',()=>{if(window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.()?.confirmado&&!draftSyncBusy)scheduleDraftSync()});
 window.addEventListener('navarro:ventas-locales-cambio',()=>{if(!draftSyncBusy)draftSyncNext=0;scheduleDraftSync()});
 window.addEventListener('online',()=>scheduleDraftSync());window.addEventListener('pageshow',()=>scheduleDraftSync());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleDraftSync()});scheduleDraftSync();
 paint();automaticStock();
 setInterval(()=>{automaticStock();if(!document.hidden)paint();},15000);
 window.NAVARRO_INVENTARIO_V22=Object.freeze({version:22,estadoSincronizacion:adjustmentSyncState,pintar:schedulePaint,referenciaConteo:countReference,prepararConteo:preparePhysical,aplicarConteo:applyPhysical,consultarAjustePendiente:reconcileCount,ajustePendiente:code=>{try{return pendingCount(code)}catch{return null}},resolverAjustePendiente:async code=>{await ensure();verifyCountBox();const review=await reconcileCount(code);if(review&&!review.applied){if(!confirm('Windows muestra '+review.stock+'. ¿Has verificado físicamente el producto y quieres cerrar la revisión del ajuste anterior? Esto no modifica stock.'))return false;clearPendingCount(code)}return true},prepararEntrada:prepareReceipt,aplicarEntrada:applyReceipt,consultarEntrada:inspectReceipt,lectorExistencias:stockReader,recargarTodo:()=>Promise.allSettled([refreshPublic(),...(printer()?[refresh()]:[])]),recargarPublico:refreshPublic,consultaPublica:()=>({at:publicStock?.at??null,error:publicFailed,rows:Array.from(publicStock?.rows||[])}),estado:()=>({impresora:!!printer(),reconocido:verified,caja:box||null,privado:{actualizado:windowsAt??null,error:windowsFailed,consultando:!!loading,vigente:!!printer()&&verified&&windowsUrl===printer()?.url&&!!windowsAt&&!windowsFailed&&Date.now()-Date.parse(windowsAt)<=120000},publico:{actualizado:publicStock?.at??null,error:publicFailed,consultando:!!publicLoading}})});
})();
