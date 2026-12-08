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
 const BOXES=['COMPUTADORA','PABLO','DIANA','GOLI'];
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
 async function post(input){
  const p=printer();
  if(!p)throw Error('Vincula la impresora en esta misma aplicación para ajustar inventario.');
  const d=device();
  const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(p.url.replace(/\/$/,'')+'/inventario',{
   method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
   headers:{'Authorization':'Bearer '+p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},
   body:JSON.stringify({...d,...input}),signal:AbortSignal.timeout(15000)
  });
  let result={};try{result=await res.json()}catch{}
  if(!res.ok||result?.ok!==true){
   const message=res.status===404?'El módulo Inventario V22 todavía no funciona en Windows. Instálalo y reinicia el puente de impresión.':
    res.status===409?'El inventario fue cambiado por otra caja. Actualiza la existencia y vuelve a intentarlo.':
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
  const eligible=!!printer(),read=stockReader();
  document.querySelectorAll('#products [data-inventory-code],.nav-visual-dialog [data-inventory-code]').forEach(el=>{
   const p=read(el.dataset.inventoryCode);
   const value=p.stock===null?'Por confirmar':p.stock.toLocaleString('es-MX',{maximumFractionDigits:6});
   const date=p.stock===null?'':p.at&&Number.isFinite(Date.parse(p.at))?new Date(p.at).toLocaleDateString('es-MX',{timeZone:'America/Mexico_City'}):STOCK_DATE;
   const label=p.stock===null?'Existencia':p.confirmed?'Disponible':'Última existencia registrada';
   const state=p.stock===null||!p.confirmed||p.negative?'verify':p.stock===0?'empty':'available';
   const detail=date+(p.negative?' · verificar':'');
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
  if(!codeRE.test(code)||code==='00000')throw Error('Código no válido');
  await refresh();verifyCountBox();
  return writableReference(code);
 }
 let counting=false;
 async function applyPhysical(code,qty,reference,name){
  if(counting)throw Error('Hay otro ajuste en curso');
  if(!codeRE.test(code)||code==='00000'||typeof qty!=='number'||!Number.isFinite(qty)||qty<0||qty>100000000||Math.abs(qty*1000-Math.round(qty*1000))>1e-5)throw Error('Cantidad de conteo inválida');
  counting=true;
  try{
   const current=await preparePhysical(code);
   if(!sameReference(reference,current))throw Error('La existencia cambió durante la confirmación. Pulsa Confirmar ajuste nuevamente para revisar el valor actual. Tu cantidad sigue guardada.');
   if(current.known&&current.stock===qty)return {ok:true,unchanged:true,box,stock:qty};
   const version=crypto.randomUUID();
   try{await post({action:'count',code,qty,previous:current.version,version});}
   catch(e){if(!e.status)throw Error('No se confirmó el ajuste. Consulta el stock antes de repetir; el conteo se conserva.');throw e;}
   // Actualizar la ficha inmediatamente tras la respuesta exitosa de Windows.
   acceptedCount(code,qty,version);
   window.dispatchEvent(new CustomEvent('navarro:v29:confirmed',{detail:{type:'Conteo aceptado por Windows',code,name:String(name||code),before:current.stock,after:qty,box,eventId:version}}));
   try{await refresh()}catch{}
   return {ok:true,box,stock:qty};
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
 document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-inventory-edit]');
  if(!button)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(button.disabled)return;
  button.disabled=true;
  try{
   await ensure();await refresh();
   const code=button.dataset.inventoryEdit;
   if(!codeRE.test(code))throw Error('Código del producto no válido.');
   const row=overrides.get(code);
   const before=row?.[1]??publicStock?.rows.get(code)??window.NAVARRO_EXISTENCIAS?.[code]?.[0]??null;
   const name=button.closest('[data-card],[data-visual-inventory-code]')?.querySelector('h3,.nav-visual-product-name')?.textContent||code;
   const raw=prompt(name+' · '+code+'\nExistencia registrada: '+(before??'Sin dato')+'\nCantidad física contada:');
   if(raw===null)return;
   const value=raw.trim().replace(',','.');
   if(!/^\d+(\.\d{1,3})?$/.test(value)||Number(value)>100000000)throw Error('Escribe una existencia mayor o igual a cero, hasta tres decimales.');
   const qty=Number(value);
   if(!confirm(name+'\n'+(before??'Sin dato')+' → '+qty+'\n¿Guardar el conteo de '+box+'?'))return;
   const version=crypto.randomUUID();
   try{await post({action:'count',code,qty,previous:row?.[2]??null,version});}catch(e){if(!e.status)throw Error('No se confirmó el conteo. Consulta la existencia en Windows antes de repetirlo.');throw e;}
   acceptedCount(code,qty,version);
   window.dispatchEvent(new CustomEvent('navarro:v29:confirmed',{detail:{type:'Conteo aceptado por Windows',code,name,before,after:qty,box,eventId:version}}));
   try{await refresh();alert('Existencia guardada en Windows. Las demás cajas la consultarán al actualizar.');}catch{alert('Conteo aceptado por Windows. La actualización general está pendiente; no repitas el ajuste.');}
  }catch(e){alert(e.message||'No se pudo guardar el conteo.');refresh().catch(()=>{});}
  finally{button.disabled=false;}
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
 function automaticStock(force=false){
  if(document.hidden||navigator.onLine===false)return;
  const now=Date.now();
  if(!autoPublic&&(force||now>=nextPublic)){
   autoPublic=true;
   refreshPublic().finally(()=>{publicDelay=publicFailed?Math.min(publicDelay*2,240000):60000;nextPublic=Date.now()+publicDelay;autoPublic=false;});
  }
  if(printer()&&!autoPrivate&&(force||now>=nextPrivate)){
   autoPrivate=true;
   refresh().catch(()=>{}).finally(()=>{privateDelay=windowsFailed?Math.min(privateDelay*2,240000):60000;nextPrivate=Date.now()+privateDelay;autoPrivate=false;});
  }
 }
 window.addEventListener('pageshow',()=>{paint();automaticStock();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)automaticStock();});
 window.addEventListener('online',()=>automaticStock(true));
 paint();automaticStock();
 setInterval(()=>{automaticStock();if(!document.hidden)paint();},15000);
 window.NAVARRO_INVENTARIO_V22=Object.freeze({version:22,pintar:schedulePaint,referenciaConteo:countReference,prepararConteo:preparePhysical,aplicarConteo:applyPhysical,prepararEntrada:prepareReceipt,aplicarEntrada:applyReceipt,consultarEntrada:inspectReceipt,lectorExistencias:stockReader,recargarTodo:()=>Promise.allSettled([refreshPublic(),...(printer()?[refresh()]:[])]),recargarPublico:refreshPublic,consultaPublica:()=>({at:publicStock?.at??null,error:publicFailed,rows:Array.from(publicStock?.rows||[])}),estado:()=>({impresora:!!printer(),reconocido:verified,caja:box||null,privado:{actualizado:windowsAt??null,error:windowsFailed,consultando:!!loading,vigente:!!printer()&&verified&&windowsUrl===printer()?.url&&!!windowsAt&&!windowsFailed&&Date.now()-Date.parse(windowsAt)<=120000},publico:{actualizado:publicStock?.at??null,error:publicFailed,consultando:!!publicLoading}})});
})();
