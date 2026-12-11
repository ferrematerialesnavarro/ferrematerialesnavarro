
/* NAVARRO 360 V29.7 — Reutiliza las ventas en espera V1 y su misma clave local.
   No carga sus antiguos editores de precios ni toca el cierre de ventas.
   Un presupuesto es un borrador imprimible; no se llama al puente /print ni a reportes. */
(function(){
'use strict';
if(window.NAVARRO_VENTAS_ESPERA_V1)return;
const KEY='navarro360_ventas_en_espera_v1',MAX=30,$=id=>document.getElementById(id);
const moneyFmt=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const money=n=>moneyFmt.format(n/100);
const api=()=>window.NAVARRO_BORRADOR_CARRITO;
const linked=()=>window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
const delivery=()=>window.NAVARRO_COBRANZA_ENTREGA;
const make=(tag,label,parent)=>{const x=document.createElement(tag);if(label!==undefined)x.textContent=label;if(parent)parent.append(x);return x};
const button=(label,parent,fn)=>{const b=make('button',label,parent);b.type='button';b.addEventListener('click',fn);return b};
function load(){
 const raw=localStorage.getItem(KEY);if(raw===null)return [];
 const list=JSON.parse(raw);
 if(!Array.isArray(list)||list.some(d=>!d||typeof d.id!=='string'||!d.cart||typeof d.cart!=='object'||Array.isArray(d.cart)))throw Error('No se pudo leer el historial guardado. No se modificará.');
 return list;
}
function store(list){const raw=JSON.stringify(list);localStorage.setItem(KEY,raw);if(localStorage.getItem(KEY)!==raw)throw Error('No se confirmó el guardado.');}

const SHARED='navarro-recuperador-v3044-activo',PENDING='navarro-recuperador-v3044-pendiente:';
let remoteDocs=[],remoteBox='',remoteOnline=false,remoteLoading=false;
function context(){
 const i=window.NAVARRO_INVENTARIO_V22?.estado?.();
 try{const p=JSON.parse(localStorage.getItem('navarro360_print_bridge_pair_v1')||'null'),d=JSON.parse(localStorage.getItem('navarro-inventario-device-v22')||'null');
 if(!i?.reconocido||!['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(i.caja)||!p||!d||!/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)\/?$/.test(p.url)||!/^[a-f0-9]{64}$/.test(p.token)||!/^[a-f0-9-]{36}$/i.test(d.deviceId)||!/^[a-f0-9]{64}$/.test(d.deviceToken))return null;
 return {box:i.caja,url:p.url.replace(/\/$/,''),token:p.token,deviceId:d.deviceId,deviceToken:d.deviceToken,key:i.caja+':'+d.deviceId};
 }catch{return null}
}
async function call(ctx,p){
 if(!ctx||context()?.key!==ctx.key)throw Error('Caja no reconocida. Comprueba la vinculación.');
 const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(ctx.url+'/recuperador-v3044',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+ctx.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({...p,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken}),signal:AbortSignal.timeout(15000)});
 let x;try{x=await r.json()}catch{}
 if(context()?.key!==ctx.key)throw Error('Cambió la caja durante la operación.');
 if(!r.ok||x?.ok!==true||x.box!==ctx.box)throw Object.assign(Error(x?.error||'No se confirmó la operación en Windows.'),{status:r.status});
 return x;
}
async function sharedCheck(ctx){
 if(!ctx){if(localStorage.getItem(SHARED))throw Error('Comprueba la vinculación de la caja.');return false}
 try{const x=await call(ctx,{action:'check'});if(x.version!==3044)throw Error('Versión del recuperador incompatible.');localStorage.setItem(SHARED,'1');return true}
 catch(e){if(e.status===404&&!localStorage.getItem(SHARED))return false;throw e}
}
function pending(ctx,kind){const raw=localStorage.getItem(PENDING+ctx.key+':'+kind);return raw?JSON.parse(raw):null}
function journal(ctx,kind,value){const k=PENDING+ctx.key+':'+kind,raw=JSON.stringify(value);localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se pudo guardar la operación pendiente.')}
function unjournal(ctx,kind){localStorage.removeItem(PENDING+ctx.key+':'+kind)}
function currentSignature(){return JSON.stringify([api().capture(),delivery().exportState(),String($('nv-ticket-client')?.value||'').trim().slice(0,100)])}
async function refreshShared(){
 if(remoteLoading)return;remoteLoading=true;const ctx=context();if(dialog?.open&&!busy)say('Consultando documentos compartidos…');
 try{if(!ctx||!await sharedCheck(ctx)){remoteOnline=false;remoteDocs=[];remoteBox='';return}
 const x=await call(ctx,{action:'list'});if(!Array.isArray(x.docs)||x.docs.length>300)throw Error('Lista de Windows inválida');
 remoteDocs=x.docs.filter(d=>d&&typeof d.id==='string'&&d.cart&&typeof d.cart==='object'&&!Array.isArray(d.cart));remoteBox=ctx.key;remoteOnline=true;if(dialog?.open&&!busy)say('Documentos compartidos actualizados.');
 }catch(e){remoteOnline=false;if(remoteBox!==ctx?.key){remoteDocs=[];remoteBox=''}if(dialog?.open)say('Recuperador compartido: '+e.message)}
 finally{remoteLoading=false;if(dialog?.open&&!busy)safeRender();sync()}
}
async function saveShared(kind,ctx,snap,info,state,client,printQuote=true){
 if(pending(ctx,'take'))throw Error('Primero resuelve la recuperación pendiente.');
 const sig=JSON.stringify([snap,state,client]);let p=pending(ctx,'save');
 if(p&&(p.signature!==sig||p.doc.kind!==kind))throw Error('Hay un guardado pendiente. Conserva el carrito original y elige el mismo tipo de documento antes de repetir.');
 if(!p){
  const printer=window.NAVARRO_PRINT_SILENCIOSA,d=makeDraft(kind,snap,info,state,client,'',Date.now());
  say('Reservando folio compartido…');const r=await printer.reservarFolioBorrador(d);
  if(currentSignature()!==sig)throw Error('El carrito cambió. Revisa antes de guardar.');
  d.folio=r.folio;d.draftJobId=r.jobId;d.at=r.at;d.id=(kind==='presupuesto'?'P-':'NV-')+r.folio;
  // El carrito puede conservar precios temporales de renglones ya eliminados.
  for(const k of ['prices','clavos','importes'])d[k]=Object.fromEntries(Object.entries(d[k]||{}).filter(([id])=>Object.hasOwn(d.cart,id)));
  p={signature:sig,doc:d,reservation:r};journal(ctx,'save',p);
 }
 say('Guardando en la computadora principal…');const result=await call(ctx,{action:'save',doc:p.doc});
 if(result.state!=='guardado'||result.doc?.draftJobId!==p.doc.draftJobId)throw Error('El documento ya no está pendiente en Windows. Revisa su folio antes de repetir.');
 if(currentSignature()!==sig)throw Error('Documento guardado en Windows; el carrito cambió y se conservó. No lo dupliques.');
 const cleared=api().restore({cart:{},clavos:{},importes:{},prices:{}});
 if(!cleared.ok)throw Error('Documento guardado en Windows; no se pudo vaciar el carrito. No dupliques la venta.');
 resetMeta();
 try{await window.NAVARRO_PRINT_SILENCIOSA?.confirmarFolioBorrador?.(p.reservation)}catch{}
 unjournal(ctx,'save');
 say('Folio '+p.doc.folio+' guardado en las cuatro cajas. No se registró una venta.');
 remoteDocs=[{...p.doc,sourceBox:ctx.box},...remoteDocs.filter(x=>x.draftJobId!==p.doc.draftJobId)];remoteBox=ctx.key;remoteOnline=true;render();
 if(kind==='presupuesto'){if(printQuote)await print(p.doc);else say('Presupuesto '+p.doc.folio+' guardado. Puedes compartirlo sin imprimir.');}else dialog.close();
}
async function recoverShared(d){
 if(busy||!linked())return;busy=true;sync();const ctx=context();
 try{
  if(!ctx)throw Error('Caja no reconocida.');
  if(pending(ctx,'save'))throw Error('Primero resuelve el guardado pendiente.');
  if(Object.keys(api().capture().cart).length)throw Error('Primero termina o guarda el carrito actual.');
  let p=pending(ctx,'take');
  if(p&&p.job!==d.draftJobId)throw Error('Hay una recuperación pendiente. Reintenta ese folio primero.');
  if(!p){
   if(Array.isArray(d.rows)&&d.rows.some(r=>!window.NAVARRO_PRECIOS_CATALOGO?.get?.(r.id)))throw Error('Hay un producto aún no disponible en esta caja. Actualiza el catálogo antes de recuperar.');
   p={job:d.draftJobId,folio:d.folio,operation:crypto.randomUUID()};journal(ctx,'take',p)
  }
  const x=await call(ctx,{action:'take',job:p.job,operation:p.operation});
  if(x.state!=='recuperado'||x.doc?.draftJobId!==p.job)throw Error('Respuesta de recuperación inválida.');
  if(Object.keys(api().capture().cart).length)throw Error('La recuperación quedó reservada para esta caja. Vacía el carrito y reintenta el folio.');
  const doc=x.doc;
  // Mantener el precio del documento aunque otra caja haya actualizado el oficial.
  const restored={...doc,prices:{...doc.prices}};
  for(const row of doc.rows){const p=window.NAVARRO_PRECIOS_CATALOGO?.get?.(row.id);if(!p)throw Error('Falta el producto '+row.id+'. Actualiza el catálogo y reintenta el folio pendiente.');if(p.cents!==row.unit)restored.prices[row.id]=row.unit;}
  const result=api().restore(restored);if(!result.ok)throw Error(result.reason||'No se pudo restaurar. Reintenta el folio pendiente.');
  try{resetMeta();if(doc.delivery&&!delivery()?.restoreState?.(doc.delivery))throw Error('Datos de entrega no restaurados');if($('nv-ticket-client'))$('nv-ticket-client').value=String(doc.client||'').slice(0,100);unjournal(ctx,'take')}
  catch(e){const undo=api().restore({cart:{},clavos:{},importes:{},prices:{}});if(undo.ok)resetMeta();throw Error('Recuperación pendiente. '+(undo.ok?'Reintenta el mismo folio.':'Revisa el carrito antes de reintentar.'))}
  remoteDocs=remoteDocs.filter(x=>x.draftJobId!==p.job);dialog.close();
 }catch(e){if(e.status===409){say('El servidor informó un conflicto. Conservamos el folio pendiente hasta verificarlo.');}say(e.message||'No se confirmó la recuperación. Reintenta el folio pendiente.');}
 finally{busy=false;sync();void refreshShared()}
}
async function deleteShared(d){
 if(busy||!confirm('¿Eliminar este documento de todas las cajas?'))return;busy=true;sync();const ctx=context();
 try{if(!ctx)throw Error('Caja no reconocida');const x=await call(ctx,{action:'delete',job:d.draftJobId,operation:crypto.randomUUID()});if(x.state!=='eliminado')throw Error('No se confirmó la eliminación');remoteDocs=remoteDocs.filter(x=>x.draftJobId!==d.draftJobId);}
 catch(e){say(e.message)}finally{busy=false;sync();void refreshShared()}
}

async function reconcileSave(){
 if(busy)return;busy=true;sync();
 const ctx=context();
 try{
  if(!ctx)throw Error('Caja no reconocida.');
  const p=pending(ctx,'save');if(!p)return;
  if(Object.keys(api().capture().cart).length&&currentSignature()===p.signature)throw Error('El carrito original sigue abierto. Pulsa el mismo botón Guardar venta o Guardar e imprimir presupuesto.');
  const r=await call(ctx,{action:'save',doc:p.doc});
  if(!['guardado','recuperado','eliminado'].includes(r.state)||r.doc?.draftJobId!==p.doc.draftJobId)throw Error('No se confirmó el documento.');
  if(!confirm('Folio '+p.doc.folio+' confirmado en Windows ('+r.state+'). ¿Quitar solamente el aviso pendiente y conservar el carrito actual?'))return;
  try{await window.NAVARRO_PRINT_SILENCIOSA?.confirmarFolioBorrador?.(p.reservation)}catch{}
  unjournal(ctx,'save');say('Guardado verificado. El carrito actual no se modificó.');
 }catch(e){say(e.message)}finally{busy=false;sync();void refreshShared()}
}
function makeDraft(kind,snap,info,state,client,id,at){
 if(!['venta','presupuesto'].includes(kind)||!snap.rows.length||!Number.isSafeInteger(snap.subtotal)||snap.subtotal<=0||![0,5000].includes(info.flete))throw Error('Revisa el carrito y sus importes.');
 return {id,at,kind,...snap,delivery:state,client,payment:'none',flete:info.flete};
}
function resetMeta(){
 delivery()?.reset?.();window.NAVARRO_CAJA_EXPRES_V3?.limpiarMetodo?.();
 for(const id of ['nv-ticket-client','nv-credit-ref','nv-ce-v2-cash'])if($(id))$(id).value='';
 if($('nv-ticket-status'))$('nv-ticket-status').value='none';
 if($('nv-ticket-flete'))$('nv-ticket-flete').checked=false;
}
let dialog,entry,status,list,search,saveSale,saveQuote,saveDigital,closeButton,busy=false,displayLimit=30,renderSignature='';
let listTouchUntil=0;
function safeRender(force=false){try{render(force)}catch(e){say(e.message||'No se pudo mostrar el recuperador. Puedes cerrar sin perder datos.')}}
function say(s){status.textContent=s;}
let printingBudget=false;
async function print(d){
 if(printingBudget)return;
 printingBudget=true;say('Enviando presupuesto a la impresora térmica…');
 try{
  const result=await window.NAVARRO_PRINT_SILENCIOSA?.imprimirPresupuesto?.(d);
  if(!result?.ok){say((result?.error||'Impresión directa no disponible.')+' El presupuesto sigue guardado.');return;}
  say('Presupuesto enviado a la cola de Windows. No se registró como venta.');
 }catch(e){say('No se pudo confirmar la impresión. El presupuesto sigue guardado.');}
 finally{printingBudget=false;}
}
async function save(kind,printQuote=true){
 if(busy||!linked())return;
 busy=true;sync();say('Comprobando carrito y conexión…');
 try{
  // snapshot() aplica la lógica de flete que utiliza la venta normal.
  const info=delivery()?.snapshot?.();if(!info)throw Error('No están listos los datos de entrega.');
  const snap=api().capture(),state=delivery().exportState(),before=load();
  if(!snap.rows.length)throw Error('Agrega productos al carrito.');
  const client=String($('nv-ticket-client')?.value||'').trim().slice(0,100);
  const ctx=context();
  if(await sharedCheck(ctx)){await saveShared(kind,ctx,snap,info,state,client,printQuote);return;}
  if(before.length>=MAX)throw Error('Hay 30 documentos guardados. Recupera o elimina uno primero.');
  const d=makeDraft(kind,snap,info,state,client,'',Date.now());
  const signature=JSON.stringify([snap,state,client]);
  const printer=window.NAVARRO_PRINT_SILENCIOSA;
  if(typeof printer?.reservarFolioBorrador!=='function')throw Error('Recarga NAVARRO 360 para guardar con folio.');
  say('Asignando folio compartido…');sync();
  const r=await printer.reservarFolioBorrador(d);
  if(JSON.stringify([api().capture(),delivery().exportState(),String($('nv-ticket-client')?.value||'').trim().slice(0,100)])!==signature)throw Error('El carrito cambió mientras se asignaba el folio. Revisa antes de guardar.');
  const current=load();
  if(current.length>=MAX)throw Error('Hay 30 documentos guardados. Recupera o elimina uno primero.');
  d.folio=r.folio;d.draftJobId=r.jobId;d.at=r.at;d.id=(kind==='presupuesto'?'P-':'NV-')+r.folio;
  if(current.some(x=>x.id===d.id||x.draftJobId===d.draftJobId))throw Error('Este documento ya está guardado. Búscalo por su folio.');
  store([d,...current]);
  const cleared=api().restore({cart:{},clavos:{},importes:{},prices:{}});
  if(!cleared.ok){store(current);throw Error('No se pudo liberar el carrito. Se conservó la venta actual.');}
  resetMeta();if(search)search.value='';render();
  try{await printer.confirmarFolioBorrador(r)}catch(e){say('Folio '+d.folio+' guardado localmente. Revisa la conexión con Windows.');return;}
  say('Folio '+d.folio+' · '+(kind==='presupuesto'?'Presupuesto guardado. No se registró una venta.':'Venta guardada. Carrito libre para otro cliente.'));
  if(kind==='presupuesto'){if(printQuote)await print(d);else say('Presupuesto '+d.folio+' guardado. Puedes compartirlo sin imprimir.');}else dialog.close();
 }catch(e){say(e.message||'No se pudo guardar. Revisa el carrito.');}
 finally{busy=false;sync();if(dialog?.open)void refreshShared();}
}
function recover(d){
 if(busy||!linked())return;
 busy=true;
 try{
  if(Object.keys(api().capture().cart).length)throw Error('Primero guarda o termina el carrito actual.');
  const old=load();if(!old.some(x=>x.id===d.id))throw Error('Ya no está guardado.');
  const result=api().restore(d);if(!result.ok)throw Error(result.reason);
  try{
   resetMeta();
   if(d.delivery&&!delivery()?.restoreState?.(d.delivery))throw Error('No se recuperaron los datos de entrega.');
   if($('nv-ticket-client'))$('nv-ticket-client').value=String(d.client||'').slice(0,100);
   // Solo eliminar tras restaurar carrito, entrega y nombre correctamente.
   store(old.filter(x=>x.id!==d.id));
  }catch(e){
   const undo=api().restore({cart:{},clavos:{},importes:{},prices:{}});
   if(undo.ok)resetMeta();
   throw Error('No se completó la recuperación; el documento sigue guardado. '+(undo.ok?'':'Revisa el carrito antes de repetir.'));
  }
  dialog.close();
 }catch(e){say(e.message||'No se pudo recuperar.');}
 finally{busy=false;sync();}
}
/* V3064: cotización digital a partir del documento guardado, nunca de una venta. */
const quoteMoney=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const quoteQty=new Intl.NumberFormat('es-MX',{maximumFractionDigits:3});
function quoteClean(x,n){return String(x??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n)}
function quoteData(d){
 if(!d||!['presupuesto','venta'].includes(d.kind)||!Array.isArray(d.rows)||!d.rows.length||d.rows.length>100)throw Error('Presupuesto no válido.');
 const folio=String(d.folio||d.id||'');
 if(!/^(?:P-)?[0-9]{4,12}$/.test(folio))throw Error('No hay folio válido para compartir.');
 const at=new Date(d.at);
 if(!Number.isFinite(at.getTime()))throw Error('Fecha de presupuesto inválida.');
 const rows=d.rows.map(r=>{
  const id=String(r.id||''),name=quoteClean(r.name,200),qty=r.qty,unit=r.unit,total=r.total;
  if(!/^\d{5,30}$/.test(id)||!name||!Number.isFinite(qty)||qty<=0||qty>9999||!Number.isSafeInteger(unit)||unit<=0||!Number.isSafeInteger(total)||total<=0)throw Error('Revisa el producto '+id);
  return {id,name,qty,unit,total,agreed:r.special===true||Math.round(qty*unit)!==total};
 });
 const subtotal=rows.reduce((a,r)=>a+r.total,0),flete=d.flete??0;
 if(!Number.isSafeInteger(subtotal)||subtotal!==d.subtotal||![0,5000].includes(flete)||!Number.isSafeInteger(subtotal+flete))throw Error('Los importes del presupuesto no coinciden.');
 return {kind:d.kind,folio,at:at.toLocaleString('es-MX',{timeZone:'America/Mexico_City',dateStyle:'medium',timeStyle:'short'}),client:quoteClean(d.client,100),rows,subtotal,flete,total:subtotal+flete};
}
function quoteText(q){
 const pesos=c=>quoteMoney.format(c/100);
 const lines=['*FERREMATERIALES NAVARRO*','*'+(q.kind==='venta'?'VENTA GUARDADA':'COTIZACIÓN')+' · Folio '+q.folio+'*',q.at+(q.client?'\nCliente: '+q.client:''),''];
 for(const r of q.rows)lines.push(r.name+' · '+r.id,quoteQty.format(r.qty)+' × '+pesos(r.unit)+' = '+pesos(r.total)+(r.agreed?' (importe acordado)':''));
 lines.push('','Subtotal: '+pesos(q.subtotal),'Flete: '+pesos(q.flete),'*TOTAL: '+pesos(q.total)+' MXN*','',(q.kind==='venta'?'Venta guardada, aún no finalizada.':'Cotización, sujeta a confirmar existencias.')+' No es comprobante de pago.','Gracias por su preferencia.','WhatsApp del negocio: +52 56 3912 9040');
 return lines.join('\n');
}
function wrapQuote(ctx,text,max){
 const lines=[];let line='';
 for(const word of String(text).split(/\s+/)){
  const trial=line?line+' '+word:word;
  if(ctx.measureText(trial).width<=max){line=trial;continue}
  if(line){lines.push(line);line=''}
  let part='';
  for(const char of word){if(part&&ctx.measureText(part+char).width>max){lines.push(part);part=''}part+=char}
  line=part;
 }
 if(line)lines.push(line);
 return lines;
}
function quoteCanvas(q,logo){
 const canvas=document.createElement('canvas');canvas.width=900;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('No se pudo preparar la imagen.');
 ctx.font='600 24px system-ui';
 const lines=q.rows.map(r=>wrapQuote(ctx,r.name,802));
 ctx.font='22px system-ui';
 const clientLines=q.client?wrapQuote(ctx,'Cliente: '+q.client,812):[];
 const header=210+clientLines.length*28;
 const heights=lines.map(x=>x.length*30+77);
 canvas.height=header+heights.reduce((a,h)=>a+h,0)+275;
 if(canvas.height>15000||canvas.width*canvas.height>14000000)throw Error('Cotización extensa; comparte el texto completo.');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,900,canvas.height);
 ctx.fillStyle='#205e40';ctx.fillRect(0,0,900,12);
 if(logo?.complete&&logo.naturalWidth&&logo.naturalHeight){
  const ratio=Math.min(112/logo.naturalWidth,112/logo.naturalHeight);
  ctx.drawImage(logo,40,33,logo.naturalWidth*ratio,logo.naturalHeight*ratio);
 }
 const start=logo?.complete&&logo.naturalWidth?174:40;
 function text(t,x,y,font='24px system-ui',color='#183b29',align='left'){ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='top';ctx.fillText(t,x,y)}
 text('FERREMATERIALES NAVARRO',start,42,'bold 27px system-ui');
 text((q.kind==='venta'?'VENTA GUARDADA':'COTIZACIÓN')+' · '+q.folio,start,84,'bold 30px system-ui');
 text(q.at,start,128,'22px system-ui','#50675a');
 let y=170;
 for(const l of clientLines){text(l,40,y,'22px system-ui');y+=28}
 y=header;
 const pesos=c=>quoteMoney.format(c/100);
 for(let i=0;i<q.rows.length;i++){
  const r=q.rows[i],ls=lines[i],h=heights[i];
  ctx.fillStyle=i%2?'#ffffff':'#f4f8f5';ctx.fillRect(26,y,848,h-3);
  let yy=y+10;
  for(const l of ls){text(l,42,yy,'600 24px system-ui');yy+=30}
  text('Código '+r.id+(r.agreed?' · Importe acordado':''),42,yy,'18px system-ui','#50675a');
  text(quoteQty.format(r.qty)+' × '+pesos(r.unit),42,yy+26,'22px system-ui');
  text(pesos(r.total),852,yy+26,'bold 24px system-ui','#183b29','right');
  y+=h;
 }
 y+=15;
 text('Subtotal',42,y);text(pesos(q.subtotal),852,y,'24px system-ui','#183b29','right');y+=33;
 text('Flete',42,y);text(pesos(q.flete),852,y,'24px system-ui','#183b29','right');y+=39;
 ctx.fillStyle='#205e40';ctx.fillRect(26,y,848,63);
 text('TOTAL MXN',42,y+15,'bold 28px system-ui','#fff');
 text(pesos(q.total),852,y+15,'bold 30px system-ui','#fff','right');y+=83;
 text(q.kind==='venta'?'Venta guardada, no comprobante de pago.':'Cotización, no comprobante de pago.',42,y,'22px system-ui');y+=29;
 text('Sujeta a confirmar existencias. Gracias por su preferencia.',42,y,'21px system-ui');y+=29;
 text('WhatsApp: +52 56 3912 9040',42,y,'21px system-ui','#205e40');
 return canvas;
}
let quoteDialog=null,quoteUrl=null,quoteGeneration=0;
function closeQuote(){
 quoteGeneration++;if(quoteUrl){URL.revokeObjectURL(quoteUrl);quoteUrl=null}
 if(quoteDialog?.open)quoteDialog.close();
 quoteDialog?.remove();quoteDialog=null;
}
function openQuote(d){
 let q;try{q=quoteData(d)}catch(e){say(e.message);return}
 closeQuote();const generation=quoteGeneration;
 const dlg=make('dialog',undefined,document.body);quoteDialog=dlg;dlg.id='nv-quote-v3064';
 dlg.style.cssText='width:min(91vw,520px);max-height:85dvh;overflow:auto;box-sizing:border-box;border:1px solid #c5d9ca;border-radius:14px;padding:14px;background:white;color:#183b29;font:14px system-ui';
 const btn=(label,fn)=>{const b=button(label,dlg,fn);b.style.cssText='width:100%;min-height:44px;margin:5px 0;border:1px solid #c5d9ca;border-radius:9px;background:#205e40;color:white;font:750 14px system-ui';return b};
 make('h3',(q.kind==='venta'?'Venta guardada':'Cotización digital')+' · '+q.folio,dlg);
 make('p','Revisa el documento y elige el contacto de WhatsApp. Compartir no registra una venta.',dlg);
 const notice=make('p','Preparando imagen con el logotipo…',dlg);notice.setAttribute('role','status');
 const image=make('img',undefined,dlg);image.alt='Vista previa de la cotización';image.hidden=true;image.style.cssText='width:100%;height:auto;border:1px solid #d4e2d8;border-radius:8px';
 let file=null;
 const share=btn('Compartir imagen por WhatsApp',async()=>{
  if(!file||!linked())return;
  try{await navigator.share({files:[file],title:'Cotización Navarro '+q.folio})}
  catch(e){if(e?.name!=='AbortError')notice.textContent='No se pudo compartir. Descarga la imagen o comparte el texto.'}
 });share.disabled=true;share.hidden=true;
 const download=make('a','Descargar imagen',dlg);download.hidden=true;download.style.cssText='display:block;text-align:center;padding:12px;color:#205e40;font-weight:750';download.style.display='none';
 const body=quoteText(q);
 const textButton=btn('Compartir texto por WhatsApp',()=>{
  if(!linked())return;
  // Sin número fijo: WhatsApp permite elegir el destinatario.
  const url='https://wa.me/?text='+encodeURIComponent(body);
  if(url.length>12000){notice.textContent='El texto es extenso. Cópialo completo y pégalo en WhatsApp.';return}
  window.open(url,'_blank','noopener,noreferrer');
 });
 const copy=btn('Copiar texto',async()=>{if(!linked())return;try{await navigator.clipboard.writeText(body);notice.textContent='Texto copiado. Pégalo en el chat del cliente.'}catch{area.hidden=false;area.focus();area.select();notice.textContent='Selecciona y copia el texto.'}});
 const area=make('textarea',undefined,dlg);area.value=body;area.readOnly=true;area.hidden=true;area.style.cssText='width:100%;min-height:160px;box-sizing:border-box;font:14px system-ui';
 btn('Cerrar',closeQuote);
 dlg.addEventListener('cancel',e=>{e.preventDefault();closeQuote()});
 dlg.addEventListener('close',()=>{if(quoteDialog===dlg)closeQuote()});
 dlg.showModal();
 (async()=>{
  try{
   const logo=document.querySelector('.brand img');
   if(logo&&!logo.complete)try{await logo.decode()}catch{}
   if(generation!==quoteGeneration||quoteDialog!==dlg)return;
   const canvas=quoteCanvas(q,logo);
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Imagen no disponible')),'image/png'));
   canvas.width=canvas.height=1;
   if(generation!==quoteGeneration||quoteDialog!==dlg)return;
   quoteUrl=URL.createObjectURL(blob);image.src=quoteUrl;image.hidden=false;
   download.href=quoteUrl;download.download='Cotizacion-Navarro-'+q.folio+'.png';download.hidden=false;download.style.display='block';
   if(typeof File==='function'){file=new File([blob],download.download,{type:'image/png'});if(navigator.share&&navigator.canShare?.({files:[file]})){share.hidden=false;share.disabled=false}}
   notice.textContent='Imagen lista. En Compartir, selecciona WhatsApp y el cliente.';
  }catch(e){if(generation===quoteGeneration)notice.textContent='No se pudo generar la imagen. Puedes compartir el texto completo. '+(e.message||'')}
 })();
}

function render(force=false){
 let docs;try{docs=load()}catch(e){say(e.message);return}
 if(!force&&dialog?.open&&Date.now()<listTouchUntil)return;
 const oldScroll=dialog?.scrollTop||0;
 const ctx=context(),shared=ctx&&remoteBox===ctx.key?remoteDocs:[];
 const q=String(search?.value||'').trim().toLocaleLowerCase('es-MX');
 const sig=JSON.stringify([docs,shared,remoteOnline,ctx?.key,ctx?localStorage.getItem(PENDING+ctx.key+':save'):null,ctx?localStorage.getItem(PENDING+ctx.key+':take'):null,q,displayLimit]);
 if(!force&&sig===renderSignature)return;
 list.replaceChildren();renderSignature='';
 make('p',remoteOnline?'Base compartida conectada · '+shared.length+' documentos':'Documentos locales · conexión compartida sin confirmar',list);
 if(ctx){try{const pendingSave=pending(ctx,'save');if(pendingSave){const r=make('div',undefined,list);make('strong','Guardado pendiente · Folio '+pendingSave.doc.folio,r);button('Verificar guardado',r,reconcileSave);}const p=pending(ctx,'take');if(p){const row=make('div',undefined,list);make('strong','Recuperación pendiente · Folio '+p.folio,row);button('Reintentar recuperación',row,()=>recoverShared({draftJobId:p.job,folio:p.folio}));}}catch(e){say(e.message)}}
 docs=[...shared.map(d=>({...d,shared:true})),...docs];
 const filtered=docs.filter(d=>!q||[d.folio,d.id,d.client].some(v=>String(v||'').toLocaleLowerCase('es-MX').includes(q)));
 if(!filtered.length)make('p',docs.length?'No hay coincidencias con ese folio o cliente.':'No hay ventas ni presupuestos guardados.',list);
 for(const d of filtered.slice(0,displayLimit)){
  const row=make('div',undefined,list);row.className='nv-draft-row';
  const quote=d.kind==='presupuesto';
  make('strong',(quote?'Presupuesto':'Venta guardada')+' · Folio '+(d.folio||d.id),row);
  const total=Number.isSafeInteger(d.subtotal)?' · '+money(d.subtotal+(d.flete||0)):'';
  make('small',(d.shared?'Caja '+d.sourceBox+' · Compartido · ':'Guardado en este dispositivo · ')+new Date(d.at).toLocaleString('es-MX')+' · '+Object.keys(d.cart).length+' productos'+total,row);
  const actions=make('div',undefined,row);
  button('Recuperar',actions,()=>d.shared?recoverShared(d):recover(d));
  if(quote)button('Imprimir',actions,()=>{if(linked()&&!busy)print(d)});button(quote?'Compartir cotización':'Compartir venta guardada',actions,()=>{if(linked()&&!busy)openQuote(d)});
  button('Eliminar',actions,()=>{if(d.shared){void deleteShared(d);return}if(busy||!linked()||!confirm('¿Eliminar este documento guardado?'))return;try{store(load().filter(x=>x.id!==d.id));render();sync()}catch(e){say(e.message)}});
 }
 if(filtered.length>displayLimit)button('Mostrar más ('+filtered.length+' documentos)',list,()=>{displayLimit+=30;safeRender(true)});
 renderSignature=sig;if(dialog?.open)dialog.scrollTop=oldScroll;
}
function sync(){
 if(!entry)return;
 entry.hidden=!linked();
 let n=0;try{const ctx=context();n=load().length+(ctx&&remoteBox===ctx.key?remoteDocs.length:0)}catch{}
 const label='Guardar / recuperar'+(n?' ('+n+')':'');if(entry.textContent!==label)entry.textContent=label;
 const has=Object.keys(window.NAVARRO_CARRITO_EN_VIVO_V66?.snapshot?.()||{}).length>0;
 saveSale.disabled=saveQuote.disabled=saveDigital.disabled=!has||busy||!linked();
 if(closeButton)closeButton.disabled=busy;
 if(list){for(const b of list.querySelectorAll('button'))b.disabled=busy;}
}
function mount(){
 if(entry)return true;
 const print=$('nv-print-ticket-button');if(!print||!api()||!delivery()?.snapshot)return false;
 entry=make('button','Guardar / recuperar');entry.type='button';entry.id='nv-draft-entry';entry.hidden=true;
 print.after(entry);
 const style=make('style',undefined,document.head);
 style.textContent='#nv-draft-entry{display:block;width:100%;min-height:53px;margin:10px 0 9px;border:0;border-radius:12px;background:#205e40;color:white;font:850 15px system-ui;cursor:pointer;box-shadow:0 2px 6px #163d2928}#nv-draft-entry[hidden]{display:none!important}#nv-draft-dialog{position:fixed;inset:0;margin:auto;width:min(90vw,420px);max-height:82dvh;overflow:auto;border:1px solid #c5d9ca;border-radius:14px;padding:15px;background:white;color:#183b29;font:14px system-ui}#nv-draft-dialog::backdrop{background:#132a2280}#nv-draft-dialog h3{margin:6px 0 10px}#nv-draft-dialog button{min-height:42px;border:1px solid #c6d9ce;border-radius:9px;background:#edf5ef;color:#20563b;font:750 13px system-ui;padding:7px 10px;margin:3px}#nv-draft-dialog button:disabled{opacity:.45}#nv-draft-dialog .nv-draft-primary{background:#205e40;color:white;width:calc(100% - 6px)}.nv-draft-row{padding:9px 0;border-top:1px solid #dce6de}.nv-draft-row small{display:block;margin:4px 0;color:#53675c}';
 const overlay=make('div',undefined,document.body);overlay.id='nv3073-draft-overlay';overlay.hidden=true;
 dialog=make('section',undefined,overlay);dialog.id='nv-draft-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Ventas guardadas y presupuestos');
 Object.defineProperty(dialog,'open',{get:()=>!overlay.hidden});
 dialog.close=()=>{overlay.hidden=true;};
 dialog.showModal=()=>{overlay.hidden=false;dialog.scrollTop=0;};
 style.textContent+='#nv3073-draft-overlay[hidden]{display:none!important}#nv3073-draft-overlay{position:fixed;inset:0;z-index:2147483500;background:#132a2280;display:flex;justify-content:center;align-items:center;padding:12px;box-sizing:border-box;touch-action:pan-y}#nv3073-draft-overlay #nv-draft-dialog{position:relative;inset:auto;margin:0;max-height:calc(100% - 12px);height:auto;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;box-sizing:border-box;scroll-behavior:auto}#nv3073-draft-top{position:sticky;top:-15px;z-index:3;background:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid #dce6de}';
 const top=make('div',undefined,dialog);top.id='nv3073-draft-top';make('h3','Ventas guardadas y presupuestos',top);closeButton=button('Cerrar',top,()=>{if(!busy)dialog.close()});
 dialog.addEventListener('touchstart',()=>{listTouchUntil=Date.now()+1200},{passive:true});dialog.addEventListener('scroll',()=>{listTouchUntil=Date.now()+700},{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open){e.stopImmediatePropagation();if(!busy)dialog.close();}},true);
 saveSale=button('Guardar venta',dialog,()=>save('venta'));saveSale.className='nv-draft-primary';
 saveQuote=button('Guardar e imprimir presupuesto',dialog,()=>save('presupuesto'));saveQuote.className='nv-draft-primary';
 saveDigital=button('Guardar presupuesto digital (sin imprimir)',dialog,()=>save('presupuesto',false));saveDigital.className='nv-draft-primary';
 status=make('p','',dialog);status.setAttribute('role','status');
 search=make('input',undefined,dialog);search.type='search';search.placeholder='Buscar por folio o cliente';search.setAttribute('aria-label','Buscar por folio o cliente');search.style.cssText='width:100%;box-sizing:border-box;min-height:44px;border:1px solid #b8d5c0;border-radius:9px;padding:9px;font:16px system-ui;margin:8px 0';search.addEventListener('input',()=>{displayLimit=30;safeRender(true)});
 list=make('div',undefined,dialog);
 entry.addEventListener('click',()=>{if(!linked()||dialog.open)return;dialog.showModal();say('Cargando documentos…');search.value='';displayLimit=30;renderSignature='';sync();setTimeout(()=>{if(dialog.open){safeRender(true);void refreshShared()}},0)});
 new MutationObserver(sync).observe($('cart-items'),{childList:true});
 window.addEventListener('pageshow',sync);setInterval(sync,3000);setInterval(()=>{if(dialog.open&&!busy&&!document.hidden&&Date.now()>=listTouchUntil)void refreshShared()},20000);sync();
 window.NAVARRO_VENTAS_ESPERA_V1=true;return true;
}
if(!mount()){let attempts=0;const t=setInterval(()=>{if(mount()||++attempts>40)clearInterval(t)},250)}
})();
