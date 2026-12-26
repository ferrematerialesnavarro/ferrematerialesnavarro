/* NAVARRO 360 — historial de tickets locales V1
   Registra solo respuestas aceptadas por el puente Windows. NO confirma salida
   física, pago ni registro SIFO. La información pertenece a este navegador/PWA.
*/
(function(){
'use strict';
if(window.NAVARRO_HISTORIAL)return;
const KEY='navarro360_historial_tickets_v1',MAX=100;
const $=id=>document.getElementById(id);
const pesos=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const money=c=>pesos.format(c/100);
const clean=(s,limit)=>String(s??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,limit);
function normalizeMethod(state,method){
 if(state==='cobrar')return 'credit';
 if(state==='pagado'&&['cash','card','transfer','mixed'].includes(method))return method;
 return 'unknown';
}
const methodLabel=m=>({cash:'Efectivo',card:'Tarjeta',transfer:'Transferencia',mixed:'Mixto',credit:'Por cobrar',unknown:'Sin clasificar'})[m]||'Sin clasificar';
function validJob(job){
 if(!job||typeof job!=='object'||!Array.isArray(job.rows)||job.rows.length<1||job.rows.length>100)return null;
 if(typeof job.jobId!=='string'||!/^[0-9a-z-]{8,80}$/i.test(job.jobId))return null;
 let subtotal=0,rows=[];
 for(const row of job.rows){
  const id=String(row.id||''),qty=Number(row.qty),unit=Number(row.unit),total=Number(row.total);
  if(!/^\d{5,30}$/.test(id)||!Number.isFinite(qty)||qty<=0||qty>9999||
    !Number.isSafeInteger(unit)||unit<=0||unit>100000000||
    !Number.isSafeInteger(total)||total<=0||total>100000000)return null;
  subtotal+=total;
  rows.push({id,name:clean(row.name,200),qty,unit,total,special:!!row.special});
 }
 if(!Number.isSafeInteger(subtotal)||subtotal!==job.subtotal)return null;
 const flete=Number(job.flete||0);
 if(flete!==0&&flete!==5000)return null;
 const date=new Date(job.at||Date.now());
 const isMixed=['paymentParts','cashReceived','cashChange'].some(k=>job[k]!==undefined);
 const mix=isMixed?window.NAVARRO_PAGO_MIXTO_V3316?.payment(job,subtotal+flete):null;
 if(isMixed&&(!mix||job.state!=='pagado'))return null;
 return {v:1,jobId:job.jobId,...(typeof job.folio==='string'&&/^[0-9]{4,12}$/.test(job.folio)&&Number(job.folio)>0?{folio:job.folio}:{}),at:isNaN(date.getTime())?new Date().toISOString():date.toISOString(),
   rows,subtotal,flete,state:['pagado','cobrar'].includes(job.state)?job.state:'none',...(mix||{}),
   client:clean(job.client,100),phone:clean(job.phone,30),address:clean(job.address,260),...(job.state==='cobrar'&&typeof job.creditClientId==='string'&&/^[0-9a-z-]{8,80}$/i.test(job.creditClientId)&&['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(job.creditBox)?{creditClientId:job.creditClientId,creditBox:job.creditBox}:{})};
}
function load(){
 try{
  const data=JSON.parse(localStorage.getItem(KEY)||'[]');
  return Array.isArray(data)?data.filter(x=>x&&x.job&&validJob(x.job)).slice(0,MAX):[];
 }catch(_){return []}
}
function persist(arr){
 try{localStorage.setItem(KEY,JSON.stringify(arr));return true}catch(_){return false}
}
function record(job,paymentMethod){
 const fixed=validJob(job);if(!fixed||!!fixed.paymentParts!==(paymentMethod==='mixed'))return false;
 const all=load(),existing=all.find(x=>x.job.jobId===fixed.jobId);
 if(existing&&(JSON.stringify(validJob(existing.job))!==JSON.stringify(fixed)||normalizeMethod(fixed.state,existing.paymentMethod)!==normalizeMethod(fixed.state,paymentMethod)))return false;
 if(fixed.creditClientId){try{if(window.NAVARRO_CLIENTES_V299?.record?.(fixed)!==true)throw Error('registro pendiente');}catch(e){window.alert('Venta recibida. No se pudo asociar el crédito ahora; conserva el ticket y revisa Clientes antes de registrar abonos.');}}
 if(existing)return true;
 const entry={job:fixed,paymentMethod:normalizeMethod(fixed.state,paymentMethod),receivedAt:new Date().toISOString(),copies:0,source:'cola_windows'};
 const next=[entry,...all].slice(0,MAX);
 if(persist(next)){refreshCount();return true}
 // Safari puede llenar su almacenamiento: conservar por lo menos 1 ticket.
 for(const limit of [50,20,10,1]){
  if(persist(next.slice(0,limit))){refreshCount();return true}
 }
 return false;
}
function confirmarFolioLocal(job){
 const fixed=validJob(job);if(!fixed?.folio||fixed.state!=='pagado')return false;
 const all=load(),entry=all.find(x=>x.job.jobId===fixed.jobId);
 if(!entry)return record(fixed,'cash');
 const old=validJob(entry.job);if(!old||entry.paymentMethod!=='cash'||old.folio&&old.folio!==fixed.folio)return false;
 const {folio:oldFolio,...before}=old,{folio:newFolio,...after}=fixed;
 if(JSON.stringify(before)!==JSON.stringify(after))return false;
 if(old.folio===fixed.folio)return true;
 entry.job=fixed;const ok=persist(all);if(ok)refreshCount();return ok;
}
 // Definitive barcode mapping for an already paid offline ticket. Only codes and folio can change.
 function confirmarFolioLocalRemapeado(original,definitive){
  const before=validJob(original),after=validJob(definitive);
  if(!before||!after?.folio||before.folio!==after.folio||before.state!=='pagado'||after.state!=='pagado'||before.rows.length!==after.rows.length)return false;
  const {rows:br,...b}=before,{rows:ar,...a}=after;if(JSON.stringify(b)!==JSON.stringify(a))return false;
  for(let i=0;i<br.length;i++){const {id:oid,...r}=br[i],{id:nid,...z}=ar[i];if(JSON.stringify(r)!==JSON.stringify(z))return false;}
  const all=load(),entry=all.find(x=>x.job.jobId===before.jobId);
  if(!entry)return record(after,'cash');
  const old=validJob(entry.job);if(!old||entry.paymentMethod!=='cash'||old.folio&&old.folio!==after.folio)return false;
  const {folio:of,...oldBody}=old,{folio:bf,...beforeBody}=before,{folio:af,...afterBody}=after;
  if(JSON.stringify(oldBody)===JSON.stringify(afterBody)&&old.folio===after.folio)return true;
  if(JSON.stringify(oldBody)!==JSON.stringify(beforeBody))return false;
  entry.job=after;const ok=persist(all);if(ok)refreshCount();return ok;
 }
function get(id){
 const item=load().find(x=>x.job.jobId===id);
 return item?JSON.parse(JSON.stringify(item.job)):null;
}
function markReprint(id){
 const all=load(),item=all.find(x=>x.job.jobId===id);
 if(!item)return false;
 item.copies=Math.max(0,Number(item.copies)||0)+1;
 item.lastCopyAt=new Date().toISOString();
 const ok=persist(all);if(ok)render();return ok;
}
const RETURNS='navarro-comprobante-v3157:';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const cents=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
function returnEntry(id,box){
 if(!box||!uuid.test(id))return null;
 try{
  const a=JSON.parse(localStorage.getItem(RETURNS+id)||'null');
  if(a?.ok!==true||a.id!==id||a.folioPending||typeof a.folio!=='string'||!/^\d{4,12}$/.test(a.folio)||!Number(a.folio))return null;
  const r=a.record||a,mode=r.mode;
  if(r.id!==id||r.caja!==box||!['cash','cart'].includes(mode)||!Number.isFinite(Date.parse(r.at))||!Array.isArray(r.rows)||r.rows.length<1||r.rows.length>100)return null;
  const returned=r.rows.map(x=>({id:x.code,name:clean(x.name,200),qty:x.qtyMilli/1000,unit:x.unitCents,total:x.amountCents,special:false}));
  if(returned.some(x=>typeof x.id!=='string'||!/^\d{5,30}$/.test(x.id)||!Number.isFinite(x.qty)||x.qty<=0||x.qty>9999||!cents(x.unit)||!x.unit||!cents(x.total)||!x.total))return null;
  const refund=r.refundCents,applied=r.appliedCents,returnedTotal=returned.reduce((sum,x)=>sum+x.total,0);
  if(!cents(refund)||!cents(applied)||!cents(returnedTotal)||returnedTotal!==r.totalCents||returnedTotal!==refund+applied)return null;
  let job,paymentMethod,total;
  if(mode==='cash'){
   if(a.record||!refund||applied!==0) return null;
   job=validJob({jobId:id,folio:a.folio,at:r.at,rows:returned,subtotal:refund,flete:0,state:'pagado'});paymentMethod='cash';total=refund;
  }else{
   const sale=a.sale,ticket=a.ticket;
   if(sale?.id!==id||sale.caja!==box||sale.folio!==a.folio||sale.estado!=='pagado'||sale.metodo!==ticket?.method||!['cash','card','transfer'].includes(ticket?.method)||
     !cents(ticket?.netCents)||ticket?.grossCents!==sale.subtotal+sale.flete||ticket?.appliedCents!==applied||ticket?.refundCents!==refund||ticket.grossCents-applied!==ticket.netCents) return null;
   job=validJob({...sale,jobId:id,state:'pagado'});paymentMethod=ticket.method;total=ticket.netCents;
  }
  if(!job)return null;
  return {job,receivedAt:r.at,paymentMethod,returnMode:mode,returned,total,applied,refund,source:'comprobante_devolucion'};
 }catch{return null}
}
function returnBox(){
 return linked()?window.NAVARRO_PRINT_SILENCIOSA?.cajaComprobantes?.()||'':'';
}
function getReturn(id,box=returnBox()){
 if(box!==returnBox())return null;
 return returnEntry(id,box);
}
function displayEntries(){
 const box=returnBox(),ordinary=load().filter(x=>localStorage.getItem(RETURNS+x.job.jobId)===null);
 if(!box)return ordinary;
 const returned=[];
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i);
  if(key?.startsWith(RETURNS)){
   const e=returnEntry(key.slice(RETURNS.length),box);
   if(e)returned.push(e);
  }
 }
 const ids=new Set(returned.map(x=>x.job.jobId));
 return [...returned,...ordinary.filter(x=>!ids.has(x.job.jobId))].sort((a,b)=>Date.parse(b.receivedAt||b.job.at)-Date.parse(a.receivedAt||a.job.at)).slice(0,MAX);
}
function entryTotal(e){return e.returnMode?e.total:e.job.subtotal+e.job.flete;}
function refreshCount(){
 const el=$('nv-history-open');if(el)el.textContent='🧾 Tickets recientes ('+displayEntries().length+')';
}
let overlay,items,status,queryField,dateField,methodField;
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const day=x=>{const d=new Date(x);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(d):''};
function matchesTicket(entry,query,date,method){
 const j=entry.job,q=norm(query);
 if(date&&day(j.at)!==date)return false;
 if(method&&normalizeMethod(j.state,entry.paymentMethod)!==method)return false;
 if(!q)return true;
 const amount=q.replace(/^\$/,'').replace(/,/g,'');
 return [j.folio,j.jobId,j.client,j.phone,...j.rows.flatMap(r=>[r.name,r.id]),...(entry.returned||[]).flatMap(r=>[r.name,r.id])].some(v=>norm(v).includes(q))||
  (/^\d+(?:\.\d{1,2})?$/.test(amount)&&Math.round(Number(amount)*100)===entryTotal(entry));
}
function repeatPlan(job,get,canFractional){
 if(!job||!['pagado','cobrar'].includes(job.state))throw Error('Solo se pueden repetir ventas finalizadas.');
 const cart={};let total=0;
 for(const r of job.rows){
  if(r.special||r.id==='00000')throw Error('Este ticket contiene importes especiales. Captúralos manualmente.');
  const p=get(r.id);if(!p||!Number.isSafeInteger(p.cents)||p.cents<=0)throw Error('Producto no disponible: '+r.name);
  const qty=Math.round(((cart[r.id]||0)+r.qty)*1000)/1000;
  if(qty<=0||qty>9999||(!Number.isInteger(qty)&&!canFractional(r.id)))throw Error('Revisa cantidad de '+r.name);
  cart[r.id]=qty;total+=Math.round(p.cents*r.qty);
 }
 return {cart,total};
}
function returnEstimate(row,qty){
 if(!Number.isFinite(qty)||qty<0||qty>row.qty||Math.abs(qty*1000-Math.round(qty*1000))>1e-7)return null;
 if(Number.isInteger(row.qty)&&!Number.isInteger(qty))return null;
 return Math.round(row.total*qty/row.qty);
}
function linked(){return window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()===true}
function pending(){
 try{return window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true||Object.keys(localStorage).some(k=>k==='navarro-v3066-impresion-aceptada'||k.startsWith('navarro-v303-folio-pendiente:')||k.startsWith('navarro-v303-borrador-pendiente:')||k.startsWith('navarro-recuperador-v3044-pendiente:'))||!!localStorage.getItem('navarro-recuperador-v3044-activo')}catch{return true}
}
function repeatTicket(job){
 if(!linked()||pending())throw Error('Caja no autorizada o cierre/recuperación pendiente.');
 const api=window.NAVARRO_BORRADOR_CARRITO,live=window.NAVARRO_CARRITO_EN_VIVO_V66,cat=window.NAVARRO_PRECIOS_CATALOGO;
 if(!api||!live||!cat)throw Error('Catálogo o carrito no disponible.');
 if(Object.keys(api.capture().cart).length)throw Error('Termina o guarda el carrito actual primero. No se reemplazará.');
 const plan=repeatPlan(job,id=>cat.get(id),id=>live.canFractional(id));
 if(!confirm('¿Preparar una NUEVA venta con los artículos del folio '+(job.folio||'sin folio')+'? Precios actuales: '+money(plan.total)+'. No copia el pago, cliente, flete, descuentos ni folio anterior.'))return false;
 if(!linked()||pending()||Object.keys(api.capture().cart).length)throw Error('Cambió el estado del carrito.');
 const result=api.restore({cart:plan.cart,clavos:{},importes:{},prices:{}});
 if(!result?.ok)throw Error(result?.reason||'No se confirmó el carrito.');
 window.NAVARRO_COBRANZA_ENTREGA?.reset?.();window.NAVARRO_CAJA_EXPRES_V3?.limpiarMetodo?.();
 for(const id of ['nv-ticket-client','nv-credit-ref','nv-ce-v2-cash'])if($(id))$(id).value='';
 if($('nv-ticket-status'))$('nv-ticket-status').value='none';if($('nv-ticket-flete'))$('nv-ticket-flete').checked=false;
 close();$('cart-top')?.click();return true;
}
function reviewReturn(wrap,job){
 const old=wrap.querySelector('.nv-history-return');if(old){old.remove();return}
 const box=document.createElement('section');box.className='nv-history-return';
 const title=document.createElement('strong');title.textContent='Revisar posible devolución (solo cálculo)';box.append(title);
 const note=document.createElement('p');note.textContent='Importes proporcionales del ticket original. No registra devolución, no cambia existencias ni dinero y no verifica devoluciones anteriores. Flete excluido.';box.append(note);
 const fields=[];
 for(const row of job.rows){
  const l=document.createElement('label');l.textContent=row.name+' · vendido: '+row.qty+' · '+money(row.total);
  const input=document.createElement('input');input.type='number';input.min='0';input.max=String(row.qty);input.step=Number.isInteger(row.qty)?'1':'0.001';input.value='0';input.setAttribute('aria-label','Cantidad a revisar de '+row.name);
  if(row.special||row.id==='00000'){input.disabled=true;l.append(document.createTextNode(' · importe especial: revisar manualmente'))}
  l.append(input);box.append(l);fields.push({row,input});
 }
 const result=document.createElement('strong');result.setAttribute('role','status');box.append(result);
 function update(){let cents=0;for(const {row,input} of fields){if(input.disabled)continue;const v=returnEstimate(row,Number(input.value));if(v===null){result.textContent='Revisa las cantidades.';return}cents+=v}result.textContent='Importe estimado: '+money(cents)}
 box.addEventListener('input',update);update();wrap.append(box);
}
window.NAVARRO_HISTORIAL_UTIL_V3085=Object.freeze({matchesTicket,repeatPlan,returnEstimate});
function setMessage(message,failed){
 if(!status)return;
 status.textContent=message;status.style.color=failed?'#b02c2c':'#226341';
}
function makeRow(entry){
 const job=entry.job;
 const wrap=document.createElement('div');wrap.className='nv-history-item';
 const heading=document.createElement('div');heading.className='nv-history-heading';
 const left=document.createElement('strong');
 const d=new Date(entry.receivedAt||job.at);
 left.textContent=(job.folio?'Folio '+job.folio+' · ':'Ref. '+job.jobId+' · ')+(isNaN(d.getTime())?'Ticket':d.toLocaleString('es-MX',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}));
 const right=document.createElement('strong');right.textContent=money(entryTotal(entry));
 heading.append(left,right);wrap.appendChild(heading);
 const text=document.createElement('p');
 const details=[job.rows.length+' artículos',window.NAVARRO_PRINT_SILENCIOSA?.ventaLocalPendiente?.(job.jobId)?'Pendiente de sincronizar':job.folio?'Folio registrado':'Referencia local'];
 if(entry.returnMode)details.splice(0,details.length,entry.returnMode==='cash'?'Devolución en efectivo':'Venta con devolución',entry.returnMode==='cash'?'Devuelto '+money(entry.refund):'Cobrado '+money(entry.total));
 if(job.client)details.push(job.client);
 details.push(methodLabel(normalizeMethod(job.state,entry.paymentMethod)));
 if(entry.paymentMethod==='mixed'&&job.paymentParts)details.push('Efectivo '+money(job.paymentParts.cash)+' · Tarjeta '+money(job.paymentParts.card)+' · Transferencia '+money(job.paymentParts.transfer));
 if(entry.copies)details.push(entry.copies+' reimpresión(es)');
 text.textContent=details.join(' · ');
 wrap.appendChild(text);
 const actions=document.createElement('div');actions.className='nv-history-actions';
 const copy=document.createElement('button');copy.type='button';
 const provisional=()=>window.NAVARRO_PRINT_SILENCIOSA?.puedeImprimirSistema?.(job.jobId)===true;
 const label=()=>provisional()?'🖨 Imprimir provisional':'🖨 Reimprimir';
 const blocked=()=>window.NAVARRO_PRINT_SILENCIOSA?.ventaLocalPendiente?.(job.jobId)===true&&!provisional();
 copy.textContent=label();copy.disabled=blocked();
 copy.addEventListener('click',async()=>{
  const printer=window.NAVARRO_PRINT_SILENCIOSA;
  if(!printer?.vinculado?.()){setMessage('Primero vincula la impresora en este navegador.',true);return}
  copy.disabled=true;copy.textContent='Enviando…';
  try{
   const result=await printer.reimprimir(job.jobId);
   if(result?.ok){setMessage(result.system?'Comprobante abierto en la impresora del sistema. Confirma que salió el papel.':result.duplicate?'Ya se envió ese comprobante. No se imprimió una segunda copia.':result.provisional?'Comprobante pendiente de folio enviado a Windows. Confirma que salió el papel.':'✓ Copia enviada a la cola Windows. Confirma que salió el papel.',false);render()}
   else setMessage(result?.error||'No se recibió confirmación de Windows. No se reintentó automáticamente.',true);
  }catch(_){setMessage('No se confirmó la reimpresión. Revisa la impresora antes de repetirla.',true)}
  finally{copy.disabled=blocked();copy.textContent=label()}
 });
 actions.appendChild(copy);
 if(provisional()&&window.NAVARRO_PRINT_SILENCIOSA?.puedeImprimirLocal?.(job.jobId)){
  const system=document.createElement('button');system.type='button';system.textContent='Impresora del sistema';
  system.addEventListener('click',()=>{if(!confirm('Si ya solicitaste una impresión, verifica el papel antes de imprimir otra copia. ¿Abrir la impresora del sistema?'))return;const r=window.NAVARRO_PRINT_SILENCIOSA?.imprimirSistema?.(job.jobId);setMessage(r?.ok?'Selecciona la impresora disponible y confirma el papel.':r?.error||'No se pudo abrir la impresora.',!r?.ok)});
  actions.appendChild(system);
 }
 if(!entry.returnMode){
 const share=document.createElement('button');share.type='button';share.textContent='WhatsApp';
 share.addEventListener('click',()=>{try{const api=window.NAVARRO_CAJA_EXPRES_V3?.compartirTicketHistorial;if(typeof api!=='function')throw Error('Recarga NAVARRO 360.');api(job,entry.paymentMethod)}catch(e){setMessage(e.message,true)}});actions.appendChild(share);
 }
 const detailsButton=document.createElement('button');detailsButton.type='button';detailsButton.textContent='Ver artículos';
 detailsButton.addEventListener('click',()=>{
  let detailsNode=wrap.querySelector('.nv-history-details');
  if(detailsNode){detailsNode.remove();return}
  detailsNode=document.createElement('div');detailsNode.className='nv-history-details';
  if(entry.returnMode==='cart'){
   const summary=document.createElement('div');summary.textContent='Aplicado a la compra: '+money(entry.applied)+' · Devuelto en efectivo: '+money(entry.refund);detailsNode.appendChild(summary);
  }
  for(const r of job.rows){
   const line=document.createElement('div');
   line.textContent=r.name+' · '+r.qty+' pza/u × '+money(r.unit)+' · '+money(r.total);
   detailsNode.appendChild(line);
  }
  if(entry.returnMode==='cart')for(const r of entry.returned){const line=document.createElement('div');line.textContent='Devuelto: '+r.name+' · '+r.qty+' · '+money(r.total);detailsNode.appendChild(line);}
  if(job.flete){const line=document.createElement('div');line.textContent='Flete adicional · '+money(job.flete);detailsNode.appendChild(line)}
  if(job.phone){const line=document.createElement('div');line.textContent='Teléfono: '+job.phone;detailsNode.appendChild(line)}
  if(job.address){const line=document.createElement('div');line.textContent='Entrega: '+job.address;detailsNode.appendChild(line)}
  wrap.appendChild(detailsNode);
 });
 actions.appendChild(detailsButton);
 if(!entry.returnMode&&linked()&&['pagado','cobrar'].includes(job.state)){
  const again=document.createElement('button');again.type='button';again.textContent='Repetir venta';
  again.addEventListener('click',()=>{try{repeatTicket(job)}catch(e){setMessage(e.message,true)}});actions.append(again);
  const returns=document.createElement('button');returns.type='button';returns.textContent='Revisar devolución';returns.addEventListener('click',()=>reviewReturn(wrap,job));actions.append(returns);
 }
 wrap.appendChild(actions);
 return wrap;
}
function render(){
 if(!items)return;
 items.replaceChildren();
 const all=displayEntries();refreshCount();
 if(!all.length){
  const empty=document.createElement('p');empty.textContent='Aún no hay tickets registrados en este dispositivo. Los nuevos aparecerán aquí cuando Windows los acepte.';items.appendChild(empty);return;
 }
 const filtered=all.filter(x=>matchesTicket(x,queryField?.value,dateField?.value,methodField?.value));
 if(!filtered.length){const p=document.createElement('p');p.textContent='No hay tickets que coincidan en este dispositivo.';items.append(p);return}
 for(const item of filtered)items.appendChild(makeRow(item));
}
function close(){if(overlay){overlay.hidden=true;setMessage('',false)}}
function mount(){
 const print=$('nv-print-ticket-button'),bottom=print?.parentElement;
 if(!print||!bottom)return;
 const button=document.createElement('button');button.id='nv-history-open';button.type='button';
 button.textContent='🧾 Tickets recientes (0)';button.className='nv-history-open';
 bottom.insertBefore(button,print.nextSibling);
 overlay=document.createElement('div');overlay.id='nv-history-overlay';overlay.hidden=true;
 overlay.innerHTML='<section class="nv-history-box" role="dialog" aria-modal="true" aria-labelledby="nv-history-title">'+
  '<div class="nv-history-top"><h2 id="nv-history-title">🧾 Tickets recientes</h2><button type="button" id="nv-history-close" aria-label="Cerrar historial">✕</button></div>'+
  '<p class="nv-history-warning">Guardados solo en este iPhone o navegador. «En cola Windows» no confirma impresión física ni registro en SIFO. No se comparten entre equipos.</p>'+
  '<div class="nv-history-filters"><label>Buscar ticket<input id="nv-history-query" type="search" placeholder="Folio, cliente, artículo o importe" autocomplete="off"></label><label>Fecha<input id="nv-history-date" type="date"></label><label>Forma de pago<select id="nv-history-method"><option value="">Todas</option><option value="cash">Efectivo</option><option value="card">Tarjeta</option><option value="transfer">Transferencia</option><option value="mixed">Mixto</option><option value="credit">Por cobrar</option><option value="unknown">Sin clasificar</option></select></label><button id="nv-history-clear" type="button">Limpiar filtros</button></div>'+
  '<p id="nv-history-status" role="status"></p><div id="nv-history-list"></div></section>';
 document.body.appendChild(overlay);
 items=$('nv-history-list');status=$('nv-history-status');queryField=$('nv-history-query');dateField=$('nv-history-date');methodField=$('nv-history-method');
 queryField.addEventListener('input',render);dateField.addEventListener('change',render);methodField.addEventListener('change',render);$('nv-history-clear').addEventListener('click',()=>{queryField.value='';dateField.value='';methodField.value='';render()});
 const style=document.createElement('style');
 style.textContent=
  '#nv-history-overlay[hidden]{display:none!important}'+
  '.nv-history-open{display:block;width:100%;min-height:47px;margin:4px 0 8px;border:1px solid #acc9b3;border-radius:11px;background:#f1f7f2;color:#1c5d39;font:800 14px system-ui;cursor:pointer}'+
  '#nv-history-overlay{position:fixed;inset:0;z-index:2147483250;background:#071b2bdc;display:flex;align-items:center;justify-content:center;padding:13px;box-sizing:border-box}'+
  '.nv-history-box{width:100%;max-width:530px;max-height:90dvh;overflow:auto;border-radius:16px;background:white;padding:15px;box-sizing:border-box;color:#193529;font-family:system-ui}'+
  '.nv-history-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.nv-history-top h2{font-size:20px;margin:0}'+
  '.nv-history-top button{border:0;border-radius:10px;padding:9px 14px;background:#e8f0ed;font-size:18px}'+
  '.nv-history-warning{font:12px/1.5 system-ui;color:#67796d}'+
  '.nv-history-item{border:1px solid #d4e3d7;border-radius:12px;padding:11px;margin:8px 0}'+
  '.nv-history-heading{display:flex;justify-content:space-between;gap:10px;font:14px system-ui}.nv-history-item p{font:12px system-ui;color:#5c7160;margin:6px 0 9px}'+
  ' .nv-history-actions{display:flex;flex-wrap:wrap;gap:8px}.nv-history-actions button{flex:1;min-height:43px;border:0;border-radius:9px;background:#1a6944;color:white;font:800 13px system-ui}'+
  '.nv-history-actions button+button{background:#e6f1e9;color:#215c38}.nv-history-actions button:disabled{opacity:.5}'+
  '.nv-history-details{font:12px/1.7 system-ui;border-top:1px dashed #cbd8ce;margin-top:9px;padding-top:8px;overflow-wrap:anywhere}'+
  '#nv-history-status{font:800 12px/1.5 system-ui}'+
  '.nv-history-filters{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px;background:#f4faf6;border:1px solid #c7dccc;border-radius:10px}.nv-history-filters label:first-child{grid-column:1/-1}.nv-history-filters label,.nv-history-return label{display:flex;flex-direction:column;gap:4px;font:700 12px system-ui}.nv-history-filters input,.nv-history-filters select,.nv-history-return input{box-sizing:border-box;width:100%;min-width:0;min-height:40px;font:16px system-ui;border:1px solid #b9d1c0;border-radius:8px;padding:7px;background:white;color:#173c2a}.nv-history-filters button{background:#e4f1e7;border:1px solid #bad1c0;border-radius:8px;color:#205e40;padding:8px;font-weight:700}.nv-history-return{background:#f7faf7;border:1px solid #c4d8c9;border-radius:9px;padding:10px;margin-top:8px}.nv-history-return label{margin-bottom:8px}.nv-history-return strong:last-child{display:block;color:#205e40;padding:8px 0}';
 document.head.appendChild(style);
 button.addEventListener('click',()=>{if(!linked())return;render();overlay.hidden=false});
 $('nv-history-close').addEventListener('click',close);
 overlay.addEventListener('click',ev=>{if(ev.target===overlay)close()});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!overlay.hidden)close()});
 refreshCount();
 const refresh=()=>{if(overlay&&!overlay.hidden)render();else refreshCount();};
 window.addEventListener('navarro:devolucion-carrito',refresh);
 window.addEventListener('navarro:comprobante-devolucion',refresh);
 window.addEventListener('navarro:puente-estado',()=>{if(!linked())close();refresh();});
}
window.NAVARRO_HISTORIAL=Object.freeze({version:2,build:3286,record,get,getReturn,confirmarFolioLocal,confirmarFolioLocalRemapeado,markReprint,list:()=>displayEntries().map(x=>({jobId:x.job.jobId,folio:x.job.folio||null,at:x.receivedAt,total:entryTotal(x),copies:x.copies,method:normalizeMethod(x.job.state,x.paymentMethod)}))});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();