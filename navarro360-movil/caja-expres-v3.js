/* NAVARRO 360 — CAJA EXPRÉS V3 · COMPLEMENTO OPCIONAL DEL CARRITO
 * No intercepta imprimir/WhatsApp/SIFO ni cobra tarjetas ni modifica precios.
 * Para añadir favoritos reutiliza el escáner oficial.
 */
(function(){
'use strict';
if(window.NAVARRO_CAJA_EXPRES_V3)return;
const $=id=>document.getElementById(id);
const CART='navarro_cart_v1', CLAVOS='navarro_clavos_importe_v1';
const IMPORTES='navarro_importes_cents_v1', PRECIOS='navarro360_precio_caja_activa_v1';
const FAVORITOS='navarro360_favoritos_caja_v2';
const pesos=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const money=cents=>pesos.format(cents/100);
let catalogRef=null,catalog=null,root=null,view=null,noticeTimer=null;
let paymentConfirmation=null,cashAuto=true;
// Solo clasificar el método confirmado para la venta actual.
function fingerprint(){
 const keys=[CART,CLAVOS,IMPORTES,PRECIOS];
 const stored=keys.map(k=>{try{return localStorage.getItem(k)||''}catch(_){return ''}});
 const billing=window.NAVARRO_COBRANZA_ENTREGA?.snapshot?.();
 const q=quote();
 return JSON.stringify({stored,total:q.total,fee:q.flete,
  address:String(billing?.address||''),phone:String(billing?.phone||''),
  client:String($('nv-ticket-client')?.value||'').trim(),
  state:String($('nv-ticket-status')?.value||'none')});
}
function esInvitado(){return window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()!==true}
function notaPedido(){
 if(!esInvitado()||!paymentConfirmation)return '';
 try{if(paymentConfirmation.tag!==fingerprint())return ''}catch{return ''}
 return {card:'IMPORTANTE: llevar terminal para el cobro.',transfer:'Transferencia pendiente de verificar.',cash:'Cobrar en efectivo al entregar.'}[paymentConfirmation.requested]||'';
}
function clearPayment(){paymentConfirmation=null;cashAuto=true;window.NAVARRO_CLIENTES_V299?.clear?.();if(view?.method)view.method.value='cash';const cash=$('nv-ce-v2-cash');if(cash)cash.value='';for(const id of ['nv-mixed-cash','nv-mixed-card','nv-mixed-transfer','nv-mixed-received'])if($(id))$(id).value='';}
function pendiente(method){return method==='credit'||method==='receivable'}
function confirmedMethodForTicket(job){
 if(!paymentConfirmation||!job)return null;
 try{
  const method=paymentConfirmation.method;
  const validStatus=pendiente(method)?job.state==='cobrar':job.state==='pagado';
  if(!validStatus||paymentConfirmation.tag!==fingerprint()||
     Number(job.subtotal)+Number(job.flete)!==(quote().gross??quote().total))return null;
  return method;
 }catch(_){return null}
}
function confirmedMixedForTicket(job){
 if(confirmedMethodForTicket(job)!=='mixed')return null;
 return window.NAVARRO_PAGO_MIXTO_V3316?.payment?.(paymentConfirmation,Number(job.subtotal)+Number(job.flete))||null;
}
function mapCatalog(){
 const arr=window.NAVARRO_DB;
 if(!Array.isArray(arr))throw Error('El catálogo no está cargado.');
 if(arr!==catalogRef){
  catalogRef=arr;
  catalog=new Map(arr.filter(Array.isArray).map(x=>[String(x[0]),{name:String(x[1]||''),price:Number(x[2])}]));
 }
 return catalog;
}
function read(k){try{const v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(_){return {}}}
function loadFavorites(){
 try{
  const v=JSON.parse(localStorage.getItem(FAVORITOS)||'[]');
  return Array.isArray(v)?[...new Set(v.filter(x=>/^\d{5,30}$/.test(String(x))&&x!=='00000'))].slice(0,8):[];
 }catch(_){return []}
}
function saveFavorites(arr){
 try{localStorage.setItem(FAVORITOS,JSON.stringify(arr));return true}
 catch(_){announce('No hay espacio para guardar favoritos. Tu carrito no cambió.',true);return false}
}
function countCurrent(){
 const ids=Object.keys(read(CART));
 return ids.filter(id=>id!=='00000'&&mapCatalog().has(id)).slice(0,100);
}
function checkoutProduct(id,fallback){
 const api=window.NAVARRO_PRECIOS_CATALOGO;
 if(typeof api?.get==='function'){
  const p=api.get(id);
  return p&&Number.isSafeInteger(p.cents)&&p.cents>0?{name:p.name,price:p.cents/100}:null;
 }
 return fallback.get(id)||window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)||null;
}
function quote(){
 // La gratuidad puede retirar el producto FLETE. Primero aplicar la regla,
 // despues tomar el carrito actual para calcular cambio exacto.
 const billing=window.NAVARRO_COBRANZA_ENTREGA;
 if(typeof billing?.snapshot!=='function')throw Error('Abre el carrito y revisa el recuadro de domicilio.');
 let delivery,fee;try{delivery=billing.snapshot();fee=Number(delivery.flete)}catch(e){throw Error(e?.message||'Revisa los datos del domicilio o el flete.')}
 if(!Number.isSafeInteger(fee)||![0,5000].includes(fee))throw Error('Flete incorrecto. Revisa tu venta.');
 const entries=Object.entries(read(CART)),db=mapCatalog();
 const cl=read(CLAVOS),im=read(IMPORTES),ov=read(PRECIOS);
 if(!entries.length)return {subtotal:0,flete:0,total:0,count:0,exchange:!esInvitado()?window.NAVARRO_DEVOLUCION_CARRITO?.totalesCarrito?.(0):null};
 if(entries.length>100)throw Error('Revisa el carrito: tiene más de 100 productos.');
 const rows=[];
 let subtotal=0,hasFreight=false;
 for(const [id,value] of entries){
  const qty=Number(value),p=checkoutProduct(id,db)||(id==='00000'?{price:20,name:'PRODUCTOS VARIOS'}:null);
  if(!/^\d{5,30}$/.test(id)||!Number.isFinite(qty)||qty<=0||qty>9999||
     !p||!Number.isFinite(p.price)||p.price<=0)throw Error('Revisa el producto '+id+' y su cantidad.');
  const a=Number(cl[id]),b=Number(im[id]),c=Number(ov[id]);
  const special=Number.isSafeInteger(a)&&a>0?a:Number.isSafeInteger(b)&&b>0?b:0;
  const unit=Number.isSafeInteger(c)&&c>0?c:Math.round(p.price*100);
  const cost=special||Math.round(qty*unit);
  if(!Number.isSafeInteger(cost)||cost<=0)throw Error('Importe no válido del producto '+id);
  rows.push({id,name:p.name,qty:id==='00000'?1:qty,unit:id==='00000'?cost:unit,cost});
  subtotal+=cost;
  if(id==='7777000010')hasFreight=true;
 }
 if(hasFreight)fee=0;
 const cv=window.NAVARRO_COST_CHECKOUT_V1?.checkout?.(rows,{fee,delivery,hasFreight});
 if(cv){subtotal=0;for(const row of rows){const item=cv.rows.find(x=>x.id===row.id);row.unit=item.unit;row.cost=item.total;row.costPrecision=item.precision;subtotal+=row.cost;}}
 const total=subtotal+fee;
 if(!Number.isSafeInteger(total)||total<=0)throw Error('Total de venta no válido.');
 const exchange=!esInvitado()?window.NAVARRO_DEVOLUCION_CARRITO?.totalesCarrito?.(total):null;
 if(exchange&&(fee||delivery.delivery||hasFreight))throw Error('La devolución aplica solo a compras de mostrador, sin flete.');
 return {subtotal,flete:fee,gross:total,total:exchange?.net??total,count:entries.length,rows,delivery,exchange};
}
function enviarDomicilio(method){return ['cash','card','transfer','receivable'].includes(method) && $('nv-cobro-domicilio')?.checked}
function guestPaymentLabel(delivery){return delivery?'Pagar al recibir':'Pagar en sucursal'}
function guestPaymentNote(method,delivery){return method==='transfer'?'Transferencia pendiente de verificar.':method==='card'?(delivery?'Paga con tarjeta al recibir tu pedido.':'Paga con tarjeta en sucursal.'):method==='cash'?(delivery?'Pago en efectivo al recibir.':'Pago en efectivo al recoger.'):(delivery?'Paga cuando recibas tu pedido.':'Paga al recoger tu pedido.');}
function textoPedido(q,method='transfer',guest=esInvitado(),registeredState=null){
 const lines=['🏗️ *FERREMATERIALES NAVARRO*',q.delivery.delivery?'🚚 *PEDIDO A DOMICILIO*':guest?'🏪 *PEDIDO PARA RECOGER EN SUCURSAL*':'🛒 *PEDIDO*','','🛒 *TABLA DE PRODUCTOS*','```'+'PRODUCTO\nCANT  IMPORTE','-'.repeat(20)];
 for(const row of q.rows){
  const words=String(row.name).replace(/`/g,"'").trim().split(/\s+/);
  const parts=[''];
  for(const word of words){
   for(const chunk of word.match(/.{1,20}/gu)||[]){
    const last=parts.length-1;
    const next=(parts[last]+' '+chunk).trim();
    if(next.length<=20)parts[last]=next;else parts.push(chunk);
   }
  }
  lines.push(...parts, String(row.qty).padEnd(6)+money(row.cost));
 }
 lines[lines.length-1]+='```';
 lines.push('','💰 *Subtotal de productos: '+money(q.subtotal)+'*');
 if(q.delivery.delivery||q.flete)lines.push('🚚 *Flete: '+(q.flete?money(q.flete):q.rows.some(r=>r.id==='7777000010')?'Incluido en productos':'GRATIS')+'*');
 lines.push('💵 *TOTAL: '+money(q.total)+'*');
 if(q.delivery.delivery){
  lines.push('','📍 *DATOS DE ENTREGA*');
  if(q.delivery.address)lines.push('🏠 Dirección: '+q.delivery.address);
  if(q.delivery.phone)lines.push('📱 Teléfono: '+q.delivery.phone);
 }
 const cash=method==='cash',card=method==='card';
 // Por cobrar no es crédito de cliente: conservar la instrucción de entrega.
 if(method==='receivable'){
  lines.push('','*Método de pago: POR COBRAR*','⏳ *ESTADO: POR COBRAR*',q.delivery.delivery?'🚚 *COBRAR AL ENTREGAR*':guest?'*COBRAR AL RECOGER*':'*COBRO PENDIENTE*');
  return lines.join('\n');
 }
 const paid=registeredState===null?!guest&&!pendiente(method):registeredState==='pagado';
 if(guest){const delivery=q.delivery.delivery;lines.push('', 'Método de pago: '+({cash:'EFECTIVO',card:'TARJETA',transfer:'TRANSFERENCIA',receivable:guestPaymentLabel(delivery).toUpperCase()})[method], '⏳ *ESTADO: PENDIENTE DE PAGO*',guestPaymentNote(method,delivery));if(delivery&&card)lines.push('IMPORTANTE: LLEVAR TERMINAL PARA COBRAR AL ENTREGAR');return lines.join('\n')}
 lines.push('',cash?'💵 *Método de pago: EFECTIVO*':card?'💳 *Método de pago: TARJETA*':method==='credit'?'Método de pago: CRÉDITO':method==='receivable'?'Método de pago: POR COBRAR':'💳 *Método de pago: TRANSFERENCIA*',paid?'✅ *ESTADO: PAGADO*':'⏳ *ESTADO: POR COBRAR*',paid?'🚚 *ENTREGAR SIN COBRAR*':cash?'🚚 *COBRAR AL ENTREGAR*':card?'🚚 *IMPORTANTE: LLEVAR TERMINAL PARA COBRAR AL ENTREGAR*':method==='credit'?'Venta a crédito.':method==='receivable'?'Cobro pendiente.':'Depósito por verificar.');
 return lines.join('\n');
}

/* V30.4.5: el ticket confirmado es recuperable aunque WhatsApp no abra.
   No vuelve a registrar la venta al compartir. El grupo se elige en WhatsApp. */
const SHARE_KEY='navarro360-whatsapp-ticket-confirmado-v3045';
let shareDialog,shareLink,sharePreview,shareNotice,shareEntry,shareNative,shareCopy,shareTicket=null;
function whatsappURL(ticket){
 return (ticket.guest?'https://wa.me/525639129040?text=':'https://wa.me/?text=')+encodeURIComponent(ticket.text);
}
function savedShare(){
 try{const t=JSON.parse(localStorage.getItem(SHARE_KEY)||'null');return t&&typeof t.text==='string'&&t.text.length>0&&t.text.length<=100000&&typeof t.guest==='boolean'&&typeof t.folio==='string'&&t.guest===esInvitado()?t:null}catch{return null}
}
function rememberShare(t){
 shareTicket=t;
 try{localStorage.setItem(SHARE_KEY,JSON.stringify(t))}catch{}
 if(shareEntry)shareEntry.hidden=false;
}
function buildShareTicket(q,method,guest,folio,registeredState=null){
 if(!q?.rows?.length||!Number.isSafeInteger(q.total)||q.total<=0||!folio)throw Error('No se pudo preparar el ticket.');
 const id=String(folio),label=/^[0-9]{4,12}$/.test(id)?'FOLIO: ':'REFERENCIA DE PEDIDO: ';
 const lines=textoPedido(q,method,guest,registeredState).split('\n');lines.splice(2,0,'*'+label+id+'*');
 return {text:lines.join('\n'),guest,folio:id,kind:'pedido',method,at:new Date().toISOString()};
}
function isDelivery(job){return !!String(job?.address||'').trim()&&job.address!=='RECOGER EN SUCURSAL'}
function canonicalDelivery(job,method,guest){
 if(!job?.rows?.length||!Number.isSafeInteger(job.subtotal)||!Number.isSafeInteger(job.flete)||job.rows.reduce((n,r)=>n+r.total,0)!==job.subtotal)throw Error('Ticket inválido.');
 const q={rows:job.rows.map(r=>({...r,cost:r.total})),subtotal:job.subtotal,flete:job.flete,total:job.subtotal+job.flete,delivery:{delivery:isDelivery(job),address:job.address,phone:job.phone}};
 let shareMethod=method==='credit'&&!job.creditClientId?'receivable':method;
 if(!guest){
  if(job.state==='cobrar'&&!job.creditClientId)shareMethod='receivable';
  if(job.state==='pagado'&&!['cash','card','transfer'].includes(shareMethod))shareMethod='unknown';
  if(job.state!=='pagado'&&job.state!=='cobrar')shareMethod='unknown';
 }
 const t=buildShareTicket(q,shareMethod,guest,job.folio||job.jobId,guest?null:job.state);
 if(!guest&&shareMethod==='unknown'){
  t.text=t.text.replace('💳 *Método de pago: TRANSFERENCIA*','*Método de pago: SIN CLASIFICAR*');
  if(job.state!=='pagado'&&job.state!=='cobrar')t.text=t.text.replace('⏳ *ESTADO: POR COBRAR*','*ESTADO: SIN ESPECIFICAR*').replace('Depósito por verificar.','Verificar el pago antes de entregar.');
 }
 return {...t,jobId:job.jobId,format:3142};
}
function pendingGuestShare(t,reason,autoState='pending'){
 const lines=t.text.split('\n');
 lines.splice(3,0,'*Solicitud por confirmar con la ferretería. Precios y existencias sujetos a confirmación.*');
 return {...t,kind:'pedido-sin-confirmar',reason,autoState,text:lines.join('\n')};
}
function guardarTicketPedido(job,method,guest,options){
 const t=canonicalDelivery(job,method,guest),ticket=guest&&options?.unconfirmed?pendingGuestShare(t,options.reason,options.autoState):t;
 rememberShare(ticket);return ticket;
}
function ventaShare(job,method,guest){
 if(!job?.rows?.length||!Number.isSafeInteger(job.subtotal)||!Number.isSafeInteger(job.flete)||job.rows.reduce((n,r)=>n+r.total,0)!==job.subtotal)throw Error('Ticket inválido.');
 if(!guest&&isDelivery(job))return canonicalDelivery(job,method,guest);
 const folio=typeof job.folio==='string'&&/^[0-9]{4,12}$/.test(job.folio)?job.folio:null;
 const ref=folio||String(job.jobId||'');
 if(!ref)throw Error('No se encontró el identificador original.');
 const lines=['🏗️ *FERREMATERIALES NAVARRO*','*TICKET DE '+(job.address?'PEDIDO':'VENTA')+'*','*'+(folio?'FOLIO: ':'REFERENCIA ORIGINAL: ')+ref+'*',new Date(job.at).toLocaleString('es-MX',{timeZone:'America/Mexico_City'}),''];
 if(job.client)lines.push('Cliente: '+job.client);
 for(const r of job.rows)lines.push(r.name+' · '+r.id,String(r.qty)+' × '+money(r.unit)+' = '+money(r.total)+(r.special||Math.round(r.qty*r.unit)!==r.total?' (importe acordado)':''));
 lines.push('','Subtotal: '+money(job.subtotal),'Flete: '+money(job.flete),'*TOTAL: '+money(job.subtotal+job.flete)+'*');
 if(job.address)lines.push('Dirección: '+job.address);
 if(job.phone)lines.push('Teléfono: '+job.phone);
 const label={cash:'EFECTIVO',card:'TARJETA',transfer:'TRANSFERENCIA',mixed:'MIXTO',credit:job.creditClientId?'CRÉDITO':'POR COBRAR',receivable:'POR COBRAR',unknown:'SIN CLASIFICAR'}[method]||'SIN CLASIFICAR';
 if(method==='mixed'){
  const mix=window.NAVARRO_PAGO_MIXTO_V3316?.payment(job,job.subtotal+job.flete);
  if(!mix)throw Error('No se encontró el desglose del pago mixto.');
  lines.push('Pago mixto:','Efectivo '+money(mix.paymentParts.cash),'Tarjeta '+money(mix.paymentParts.card),'Transferencia '+money(mix.paymentParts.transfer));
  if(mix.paymentParts.cash)lines.push('Efectivo recibido '+money(mix.cashReceived),'Cambio '+money(mix.cashChange));
 }
 lines.push('Método registrado: '+label,'ESTADO REGISTRADO: '+({pagado:'PAGADO',cobrar:'POR COBRAR',none:'SIN ESPECIFICAR'}[job.state]||'SIN ESPECIFICAR'));
 if(job.state==='cobrar'&&label==='POR COBRAR')lines.push(job.address==='RECOGER EN SUCURSAL'?'*COBRAR AL RECOGER*':job.address?'🚚 *COBRAR AL ENTREGAR*':'*COBRO PENDIENTE*');
 lines.push('Gracias por su preferencia.');
 return {text:lines.join('\n'),guest:!!guest,folio:ref,kind:'venta',at:new Date().toISOString()};
}
function guardarTicketVenta(job,method,guest){const t=ventaShare(job,method,guest);rememberShare(t);return t}
function compartirTicketHistorial(job,method){const t=ventaShare(job,method,esInvitado());showShare(t)}
function normalizeSavedDelivery(t){
 if(!t||t.guest||t.format===3142)return t;
 const api=window.NAVARRO_HISTORIAL;
 const matches=(api?.list?.()||[]).filter(x=>String(x.folio||x.jobId)===t.folio);
 if(matches.length!==1)return t;
 const entry=matches[0],job=api.get(entry.jobId);
 if(!isDelivery(job))return t;
 try{return canonicalDelivery(job,entry.method,false)}catch{return t}
}
function shareUI(){
 if(shareDialog)return;
 const el=(tag,text,parent)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(parent)parent.append(x);return x};
 const b=(text,parent,fn)=>{const x=el('button',text,parent);x.type='button';x.onclick=fn;return x};
 shareDialog=el('dialog',undefined,document.body);shareDialog.id='nv3045-share';
 el('h3','Ticket listo para compartir',shareDialog).id='nv3087-share-title';
 shareNotice=el('p','',shareDialog);shareNotice.setAttribute('role','status');
 sharePreview=el('pre','',shareDialog);
 shareLink=el('a','Abrir WhatsApp',shareDialog);shareLink.target='_self';shareLink.rel='noopener noreferrer';shareLink.className='nv3045-primary';
 shareNative=b('Compartir ticket (elegir WhatsApp)',shareDialog,async()=>{
  if(!shareTicket||typeof navigator.share!=='function')return;
  try{await navigator.share({text:shareTicket.text});shareNotice.textContent='Si elegiste WhatsApp, revisa que el mensaje se haya enviado.'}
  catch(e){if(e.name!=='AbortError')shareNotice.textContent='Usa Abrir WhatsApp o Copiar ticket.'}
 });
 shareCopy=b('Copiar ticket',shareDialog,async()=>{
  if(!shareTicket)return;
  try{await navigator.clipboard.writeText(shareTicket.text);shareNotice.textContent='Ticket copiado. Pégalo en WhatsApp.'}
  catch{const range=document.createRange();range.selectNodeContents(sharePreview);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);shareNotice.textContent='Selecciona Copiar y pega el ticket en WhatsApp.'}
 });
 b('Cerrar',shareDialog,()=>shareDialog.close());
 const css=el('style',undefined,document.head);css.textContent='#nv3045-share{box-sizing:border-box;width:min(92vw,480px);max-height:86dvh;overflow:auto;border:1px solid #b8d5c0;border-radius:15px;padding:15px;color:#18382a;background:white;font:15px system-ui}#nv3045-share::backdrop{background:#09234499}#nv3045-share pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f1f7f2;border-radius:8px;padding:9px;font:12px/1.45 monospace;max-height:38dvh;overflow:auto}#nv3045-share button,#nv3045-share a{box-sizing:border-box;display:block;width:100%;margin:6px 0;padding:12px;border:1px solid #b8d5c0;border-radius:9px;background:#f1f7f2;color:#205e40;font:800 15px system-ui;text-align:center;text-decoration:none;cursor:pointer}#nv3045-share .nv3045-primary{background:#205e40;color:white}#nv3045-share [hidden],#nv3045-last-share[hidden]{display:none!important}#nv3045-last-share{box-sizing:border-box;width:100%;min-height:44px;margin:6px 0;border:1px solid #b8d5c0;border-radius:9px;background:#f1f7f2;color:#205e40;font:750 13px system-ui}';
 const close=$('nv-draft-entry')||$('nv-print-ticket-button')||$('nv-no-print');
 shareEntry=b('Abrir último ticket de WhatsApp',null,()=>{const t=shareTicket&&shareTicket.guest===esInvitado()?shareTicket:savedShare();if(t)showShare(t)});
 shareEntry.id='nv3045-last-share';shareEntry.textContent=esInvitado()?'Consultar último pedido':'Abrir último ticket de WhatsApp';shareEntry.hidden=!(shareTicket||savedShare());
 if(close)close.after(shareEntry);else $('drawer')?.append(shareEntry);
 window.addEventListener('pageshow',()=>{shareEntry.hidden=!(shareTicket?.guest===esInvitado()||savedShare())});
}
function refreshGuestShare(state,id,reason){
 const t=shareTicket?.folio===id?shareTicket:savedShare();
 if(!t?.guest||t.folio!==id||t.kind!=='pedido-sin-confirmar')return;
 if(state!=='received'&&state!=='rejected'&&state!=='expired')return;
 const next=state==='received'?{...t,kind:'pedido',autoState:state,text:t.text.split('\n').filter(line=>!line.startsWith('*Solicitud por confirmar con la ferretería.')).join('\n')}:{...t,autoState:state,reason:reason??t.reason};
 rememberShare(next);
 if(shareDialog?.open)showShare(next);
}
async function reconcileGuestShare(){
 try{
  const ticket=shareTicket??savedShare();
  if(!ticket?.guest||ticket.kind!=='pedido-sin-confirmar')return;
  const entry=await window.NAVARRO_PEDIDOS_COLA?.read(ticket.folio);
  if(entry)refreshGuestShare(entry.state,ticket.folio,entry.reason);
 }catch{}
}
window.addEventListener('navarro:pedido-estado-local',e=>{const v=e.detail;if(v?.state==='rejected'&&v.reason===422)window.NAVARRO_CATALOGO_ACTIVO_V1?.markRejected(v.inactiveCodes,v.catalogRevision);refreshGuestShare(v?.state,v?.id,v?.reason);});
window.addEventListener('pageshow',reconcileGuestShare);
function guestAppURL(t){return 'whatsapp://send?phone=525639129040&text='+encodeURIComponent(t.text);}
function rejectedRetiredGuest(t){return t?.guest===true&&t.kind==='pedido-sin-confirmar'&&t.autoState==='rejected'&&t.reason===422;}
function attemptOpenGuestShare(ticket){
 if(!ticket?.guest||rejectedRetiredGuest(ticket))return;
 // Nunca mostrar ni abrir en WhatsApp un pedido rechazado por un producto inhabilitado.
 const link=document.createElement('a');
 link.href=guestAppURL(ticket);link.hidden=true;link.rel='noopener noreferrer';
 document.body.append(link);try{link.click()}finally{link.remove()}
}
function showShare(t){
 t=normalizeSavedDelivery(t);shareUI();shareTicket=t;sharePreview.textContent=t.text;
 shareNotice.textContent=t.guest?'Envía este ticket al WhatsApp del negocio.':t.kind==='venta'?'Elige el cliente o el grupo Pedidos en WhatsApp. Compartir conserva el identificador y no registra otra venta.':'Elige el grupo Pedidos en WhatsApp y pulsa Enviar. El ticket ya está registrado; abrirlo otra vez no crea otra venta.';
 const pending=t.guest&&t.kind==='pedido-sin-confirmar';
 const confirmed=t.guest&&t.kind==='pedido';
 $('nv3087-share-title').textContent=confirmed?'✓ Pedido recibido':pending?'Pedido listo para WhatsApp':'Ticket listo para compartir';
 if(confirmed)shareNotice.textContent='Referencia: '+t.folio+' · Recibido para revisión. Pendiente de atención y pago. '+(t.method==='transfer'?'Envía el comprobante como archivo adjunto en WhatsApp.':'Confirma los detalles con la ferretería por WhatsApp.')+' Este comprobante no muestra el estado en tiempo real.';
 const retired=rejectedRetiredGuest(t);
 shareLink.hidden=retired;
 shareLink.textContent='Abrir WhatsApp';
 if(pending){
  const canRetry=!['rejected','expired'].includes(t.autoState);
  shareNotice.textContent='Referencia: '+t.folio+' · '+(canRetry?'El pedido está pendiente de registrar. Se reintentará sin cambiar esta referencia. Si cierras la página, vuelve a abrirla cuando tengas conexión.':'El panel no aceptó el registro automático. Comparte este ticket por WhatsApp para que la ferretería lo revise.')+(navigator.onLine===false?' WhatsApp requiere conexión para entregar el mensaje.':' Puedes compartir el ticket por WhatsApp.');
 }
 if(retired){
  $('nv3087-share-title').textContent='Pedido no registrado';
  shareNotice.textContent='Un producto ya no se ofrece. Cierra este aviso y quita las líneas marcadas como inhabilitadas del carrito antes de confirmar de nuevo.';
 }
 if(pending&&t.reason==='preparado')shareNotice.textContent='Registrando tu pedido. Si WhatsApp no se abrió, toca Abrir WhatsApp.';
 if(retired)shareLink.removeAttribute('href');
 else shareLink.href=t.guest&&navigator.onLine===false?guestAppURL(t):whatsappURL(t);
 shareCopy.hidden=t.guest;
 shareNative.hidden=t.guest||typeof navigator.share!=='function';
 if(!shareDialog.open)shareDialog.showModal();
}

function parseMoney(v){
 const s=String(v||'').trim().replace(/^\$\s*/,'').replace(/\s/g,'');
 if(!/^\d{1,8}(?:[.,]\d{1,2})?$/.test(s))return null;
 const [whole,dec='']=s.replace(',','.').split('.');
 const num=Number(whole)*100+Number((dec+'00').slice(0,2));
 return Number.isSafeInteger(num)&&num<=999999999?num:null;
}

function resolvePayment(method,guest,total,raw,allowZero=false){
 if(!['cash','card','transfer','credit','receivable'].includes(method))method='cash';
 if(!Number.isSafeInteger(total)||total<0||(!allowZero&&total===0))throw Error('Agrega productos antes de finalizar.');
 let received=null,change=null;
 if(!guest&&method==='cash'){
  received=String(raw??'').trim()===''?total:parseMoney(raw);
  if(received===null)throw Error('Revisa el efectivo recibido.');
  if(received<total)throw Error('El efectivo recibido es menor al total de la venta.');
  change=received-total;
 }
 return {method:guest||method==='receivable'?'credit':method,requested:method,state:guest||pendiente(method)?'cobrar':'pagado',received,change};
}

function mixedPayment(total,q,guest){
 if(guest||q.exchange||q.delivery?.delivery||q.flete||q.rows?.some(r=>r.id==='7777000010'))throw Error('Pago mixto requiere caja vinculada y venta de mostrador, sin domicilio ni devolución.');
 if(window.NAVARRO_PRINT_SILENCIOSA?.mixedCapabilityState?.()!==true)throw Error('Pago mixto requiere actualizar el puente y verificar la conexión de esta caja antes de recibir el cobro.');
 const parse=id=>{const raw=String($(id)?.value??'').trim();return raw===''?0:parseMoney(raw)};
 const paymentParts={cash:parse('nv-mixed-cash'),card:parse('nv-mixed-card'),transfer:parse('nv-mixed-transfer')};
 if(!Object.values(paymentParts).every(Number.isSafeInteger))throw Error('Revisa los importes del pago mixto, hasta dos decimales.');
 const sum=Object.values(paymentParts).reduce((a,b)=>a+b,0);
 if(sum!==total)throw Error(sum<total?'Faltan '+money(total-sum):'Sobran '+money(sum-total));
 if(Object.values(paymentParts).filter(n=>n>0).length<2)throw Error('Elige al menos dos formas de pago; si es una sola, selecciónala directamente.');
 const raw=String($('nv-mixed-received')?.value??'').trim(),received=raw===''?paymentParts.cash:parseMoney(raw);
 if(received===null||received<paymentParts.cash)throw Error('El efectivo recibido es menor que la parte en efectivo o no es válido.');
 if(!paymentParts.cash&&received)throw Error('Si no cobras efectivo, deja el efectivo recibido en cero.');
 const mix=window.NAVARRO_PAGO_MIXTO_V3316?.payment?.({paymentParts,cashReceived:received,cashChange:received-paymentParts.cash},total);
 if(!mix)throw Error('No se confirmó el desglose del pago mixto. Recarga NAVARRO 360.');
 return {...mix,method:'mixed',requested:'mixed',state:'pagado',received:null,change:mix.cashChange};
}
function announce(s,bad){
 const msg=$('nv-ce-v2-alert');if(!msg)return;
 msg.textContent=s;
 msg.style.color=bad?'#ab2a2a':'#205939';
 clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{if(msg.textContent===s)msg.textContent=''},6500);
}
function renderFavorites(){
 const list=$('nv-ce-v2-favorites'),available=$('nv-ce-v2-current');
 if(!list||!available)return;
 const db=mapCatalog(), fav=loadFavorites();
 list.replaceChildren();
 if(!fav.length){
  const p=document.createElement('p');p.textContent='Todavía no tienes favoritos. Agrégalos desde tu carrito.';list.appendChild(p);
 }
 for(const id of fav){
  const item=db.get(id);if(!item)continue;
  const row=document.createElement('div');row.className='nv-ce-v2-fav-row';
  const name=document.createElement('span');name.textContent=item.name+' · '+money(Math.round(item.price*100));
  const add=document.createElement('button');add.type='button';add.textContent='+ Agregar';add.dataset.favoriteAdd=id;
  const remove=document.createElement('button');remove.type='button';remove.textContent='✕';remove.dataset.favoriteRemove=id;remove.setAttribute('aria-label','Quitar '+item.name+' de favoritos');
  row.append(name,add,remove);list.appendChild(row);
 }
 available.replaceChildren();
 const current=countCurrent().filter(id=>!fav.includes(id));
 for(const id of current.slice(0,8)){
  const p=db.get(id);
  const b=document.createElement('button');b.type='button';b.className='nv-ce-v2-fav-chip';
  b.textContent='☆ '+p.name.slice(0,55);
  b.dataset.favoriteSave=id;available.appendChild(b);
 }
 $('nv-ce-v2-favorites-hint').textContent=fav.length+'/8 favoritos guardados solo en este dispositivo.';
}
function render(){
 if(!root||!view||root.hidden)return;
 // The expediente picker must stay usable even while a cost quote is unresolved.
 window.NAVARRO_CLIENTES_V299?.renderCheckout?.(view.method.value);
 let q;
 try{q=quote()}catch(e){
  $('nv-ce-v2-total').textContent='Revisar carrito';
  window.dispatchEvent(new CustomEvent('navarro:quote-v3079',{detail:{total:null}}));
  $('nv-ce-v2-split').textContent=e.message||'No se pudo calcular';
  $('nv-ce-v2-result').textContent='';
  $('nv-ce-v2-apply').disabled=true;
  renderFavorites();return;
 }
 $('nv-ce-v2-total').textContent=money(q.total);
 window.dispatchEvent(new CustomEvent('navarro:quote-v3079',{detail:{total:q.total}}));
 $('nv-ce-v2-split').textContent=q.exchange?'Compra '+money(q.gross)+' · Descuento por devolución −'+money(q.exchange.applied)+(q.exchange.refund?' · Sobrante a devolver '+money(q.exchange.refund):''):'Productos '+money(q.subtotal)+' · Envío adicional '+money(q.flete);
 const cash=$('nv-ce-v2-cash'),method=view.method.value;
 for(const button of root.querySelectorAll('[data-nv-payment-method]')){
  const active=button.dataset.nvPaymentMethod===method;
  button.setAttribute('aria-pressed',String(active));
 }
 if(!esInvitado()&&method==='cash'&&cashAuto)cash.value=q.count?(q.total/100).toFixed(2):'';
 const amount=parseMoney(cash.value);
 const tips=$('nv3115-cash-suggestions');if(tips){
  const suggested=esInvitado()||method!=='cash'||!q.count||!matchMedia('(pointer:coarse)').matches?[]:[20,50,100,200,500,1000].filter(n=>n*100>q.total).slice(0,2);
  const key=String(q.total)+':'+suggested.join(',');if(tips.dataset.key!==key){tips.dataset.key=key;tips.replaceChildren();for(const n of suggested){const b=document.createElement('button');b.type='button';b.dataset.cash=String(n);b.textContent='Recibe '+money(n*100)+' · Cambio '+money(n*100-q.total);tips.append(b)}}tips.hidden=!suggested.length||esInvitado();
 }
 const result=$('nv-ce-v2-result'),apply=$('nv-ce-v2-apply');
 const guest=esInvitado();
 const delivery=!!$('nv-cobro-domicilio')?.checked;
 const payLabel=guest?guestPaymentLabel(delivery):'Por cobrar';
 root.querySelector('[data-nv-payment-method="credit"]').hidden=guest;
 view.method.querySelector('option[value="credit"]').disabled=guest;
 const mixedAllowed=!guest&&!q.exchange&&!q.delivery?.delivery&&!q.flete&&!q.rows?.some(r=>r.id==='7777000010');
 const mixOption=view.method.querySelector('option[value="mixed"]'),mixTile=root.querySelector('[data-nv-payment-method="mixed"]');
 const printer=window.NAVARRO_PRINT_SILENCIOSA,available=printer?.mixedCapabilityState?.()===true;
 mixOption.disabled=!mixedAllowed||!available;mixTile.hidden=guest;mixTile.disabled=!mixedAllowed||!available;
 mixTile.title=mixedAllowed&&!available?'Esperando puente compatible y caja vinculada a reportes.':'Pago con dos o más métodos.';
 if(mixedAllowed)void printer?.checkMixedCapability?.();
 const reserved=printer?.reservedMixed?.();$('nv-mixed-restore').hidden=!reserved||reserved.total!==q.total;
 $('nv-mixed-restore').textContent=reserved?'Recuperar importes reservados · '+(reserved.mode==='imprimir'?'Imprimir':'Sin imprimir'):'Recuperar importes reservados';

 $('nv-mixed-section').hidden=guest||method!=='mixed';
 const creditButton=root.querySelector('[data-nv-payment-method="receivable"]');
 if(creditButton&&creditButton.textContent!=='🧾 '+payLabel)creditButton.textContent='🧾 '+payLabel;
 const option=view.method.querySelector('option[value="receivable"]');if(option)option.textContent='🧾 '+payLabel;
 const pick=$('nv3087-pickup'),ship=$('nv3087-delivery'),choice=$('nv3087-receive');
 if(choice){choice.hidden=!guest;pick.setAttribute('aria-pressed',String(!delivery));ship.setAttribute('aria-pressed',String(delivery));}
 const creditStatus=$('nv-credit-client-status');
 try{
  const clients=window.NAVARRO_CLIENTES_V299;
  clients?.renderCheckout?.(method);
  const show=method==='credit'&&!guest&&!clients?.checkoutStatus?.()?.authorized;
  creditStatus.hidden=!show;
  if(show)creditStatus.textContent=clients?'Reconoce esta caja para asignar un cliente. El crédito no se finalizará sin expediente.':'Cargando módulo de clientes. Si no aparece, vuelve a abrir la página.';
 }catch(e){creditStatus.hidden=method!=='credit'||guest;creditStatus.textContent='No se pudo mostrar Clientes: '+e.message;}
 const enviarPorWhatsApp=enviarDomicilio(method);
 $('nv-aviso-enviar').hidden=!guest&&!enviarPorWhatsApp;
 $('nv-aviso-enviar').textContent=guest?'Al confirmar, registraremos tu pedido y abriremos WhatsApp con el ticket listo. Tú decides cuándo enviarlo.':'Envía el ticket por WhatsApp para avisar al negocio y que prepare tu pedido. Si eres de caja, elige el grupo Pedidos.';
 apply.hidden=!enviarPorWhatsApp&&!guest;
 apply.textContent=guest?'Confirmar pedido':enviarPorWhatsApp?'Confirmar pedido y abrir WhatsApp':'Continuar';
 const current=guest||pendiente(method)?'cobrar':'pagado';
 $('nv-ce-v2-ticket-state').textContent=guest?'El pago se confirmará con la ferretería.':current==='pagado'?'Al finalizar: PAGADO':current==='cobrar'?'Al finalizar: POR COBRAR':'Estado actual del ticket: sin especificar';
 $('nv-ce-v2-cash-section').hidden=guest||method!=='cash';
 $('nv-guest-transfer').hidden=method!=='transfer';
 $('nv-transfer-instructions').hidden=!guest;
 $('nv-proof-link').hidden=guest||enviarPorWhatsApp;
 $('nv-share-order').hidden=guest||enviarPorWhatsApp;
 if(guest && method==='transfer' && q.count){
  const message=encodeURIComponent(textoPedido(q));
  $('nv-proof-link').href='https://wa.me/525639129040?text='+message;
  $('nv-share-order').href='https://wa.me/?text='+message;
 }
 apply.disabled=!q.count || (!guest && method==='cash' && cash.value.trim()!=='' && (amount===null || amount<q.total));
 result.textContent=guest?guestPaymentNote(method,delivery):'';
 if(!guest&&method==='mixed'){
  try{const mix=mixedPayment(q.total,q,guest);result.textContent='Importe completo · Cambio: '+money(mix.cashChange);}
  catch(e){result.textContent=e.message;apply.disabled=true;}
 }
 if(!guest && method==='cash' && cash.value.trim()!==''){
  result.textContent=amount===null?'Revisa el importe.':amount<q.total?'Faltan '+money(q.total-amount):'Cambio: '+money(amount-q.total);
 }
 result.dataset.nvCashState=!guest&&method==='cash'&&amount!==null?(amount<q.total?'short':'ready'):'neutral';
 for(const button of root.querySelectorAll('[data-cash]')){
  const active=button.dataset.cash==='exact'?cashAuto:!cashAuto&&amount===Number(button.dataset.cash)*100;
  button.setAttribute('aria-pressed',String(active));
 }
}

function prepareFinalPayment(){
 if(!root||!view)throw Error('La forma de pago todavía no está lista. Recarga NAVARRO 360.');
 const q=quote(),state=$('nv-ticket-status'),cash=$('nv-ce-v2-cash');
 if(!state)throw Error('No se encontró el estado del ticket.');
 const method=view.method.value||'cash';
 if(q.exchange?.waitingForPurchase)throw Error('Agrega productos de la nueva compra para aplicar el saldo a favor.');
 if(q.exchange&&!['cash','card','transfer'].includes(method))throw Error('La devolución al carrito requiere efectivo, tarjeta o transferencia de mostrador.');
 const result=method==='mixed'?mixedPayment(q.total,q,esInvitado()):resolvePayment(method,esInvitado(),q.total,cashAuto?'':cash.value,!!q.exchange);
 if(method==='credit'&&!esInvitado()&&typeof window.NAVARRO_CLIENTES_V299?.bindCheckout!=='function')throw Error('El módulo de clientes no está disponible. No se puede finalizar el crédito.');
 window.NAVARRO_CLIENTES_V299?.bindCheckout?.(method);
 if(result.received!==null)cash.value=(result.received/100).toFixed(2);
 state.value=result.state;
 state.dispatchEvent(new Event('input',{bubbles:true}));
 paymentConfirmation={method:result.method,requested:result.requested,tag:fingerprint(),received:result.received,change:result.change,...(method==='mixed'?{paymentParts:result.paymentParts,cashReceived:result.cashReceived,cashChange:result.cashChange}:{})};
 return result;
}
function applyPayment(){
 try{
  const result=prepareFinalPayment();
  announce(result.state==='cobrar'?'Ticket marcado POR COBRAR.':'Pago seleccionado. Finaliza cuando estés listo.',false);
  return true;
 }catch(e){announce(e.message,true);return false}
}
function onFavoritesClick(event){
 const b=event.target.closest('button[data-favorite-save],button[data-favorite-remove],button[data-favorite-add]');
 if(!b)return;
 const id=b.dataset.favoriteSave||b.dataset.favoriteRemove||b.dataset.favoriteAdd;
 const data=mapCatalog().get(id);if(!data){announce('Ese producto ya no está en el catálogo.',true);return}
 if(b.dataset.favoriteSave){
  const old=loadFavorites();if(old.includes(id))return;
  if(old.length>=8){announce('Límite de 8 favoritos. Quita uno para agregar otro.',true);return}
  if(saveFavorites([...old,id])){announce('☆ Favorito guardado: '+data.name,false);renderFavorites()}
  return;
 }
 if(b.dataset.favoriteRemove){
  if(saveFavorites(loadFavorites().filter(x=>x!==id))){announce('Producto quitado de favoritos.',false);renderFavorites()}
  return;
 }
 // No alterar cantidades directamente: reutilizar el mismo puente probado del escáner.
 const fn=window.NAVARRO_ESCANER_AGREGAR;
 if(typeof fn!=='function'){announce('El carrito todavía no está listo para agregar productos.',true);return}
 const result=fn(id);
 if(!result?.ok){announce(result?.reason||'No se agregó. Revisa el carrito.',true);return}
 announce('✓ Agregado mediante el carrito oficial: '+data.name,false);
 render();
}
function resetOnNewSale(){
 clearPayment();
 const input=$('nv-ce-v2-cash');if(input)input.value='';
 if(view?.method)view.method.value='cash';
 if(root)render();
}
function mount(){
 if(root)return;
 const billing=$('nv-cobro-panel'),print=$('nv-print-ticket-button');
 if(!billing||!print||!print.parentElement)return false;
 const details=document.createElement('section');details.id='nv-ce-v2';details.hidden=true;details.setAttribute('aria-labelledby','nv-payment-title');
 details.innerHTML=
  '<h2 id="nv-payment-title">Forma de pago</h2>'+
  '<section class="nv-ce-v2-content">'+

   '<div class="nv-ce-v2-total"><span>Total actual</span><strong id="nv-ce-v2-total">$0.00</strong></div>'+
   '<p id="nv-ce-v2-split" class="nv-ce-v2-subtotal"></p>'+
   '<label for="nv-ce-v2-method">Método</label>'+
   '<select id="nv-ce-v2-method"><option value="cash">💵 Efectivo</option><option value="transfer">🏦 Transferencia</option><option value="card">💳 Tarjeta de débito o crédito</option><option value="mixed">Pago mixto</option><option value="receivable">🧾 Por cobrar</option><option value="credit">Crédito</option></select>'+
   '<div class="nv-payment-tiles" role="group" aria-label="Seleccionar forma de pago"><button type="button" data-nv-payment-method="cash" aria-pressed="true">💵 Efectivo</button><button type="button" data-nv-payment-method="card" aria-pressed="false">💳 Tarjeta</button><button type="button" data-nv-payment-method="transfer" aria-pressed="false">🏦 Transferencia</button><button type="button" data-nv-payment-method="mixed" aria-pressed="false">💵💳 Mixto</button><button type="button" data-nv-payment-method="receivable" aria-pressed="false">🧾 Por cobrar</button><button type="button" data-nv-payment-method="credit" aria-pressed="false">Crédito</button></div>'+
   '<div id="nv-credit-client-slot"></div><p id="nv-credit-client-status" role="status" hidden></p>'+
   '<div id="nv-guest-transfer" hidden><dl><dt>Banco</dt><dd>Banamex</dd><dt>CLABE interbancaria</dt><dd><input readonly aria-label="CLABE interbancaria" value="002320701431657931"></dd><dt>Nombre del beneficiario</dt><dd>Diana Navarro</dd></dl><div id="nv-transfer-instructions" hidden><p>Cuando termines la transferencia, toca el botón y adjunta tu comprobante en el chat de Ferremateriales Navarro.</p><p><a id="nv-proof-link" target="_blank" rel="noopener noreferrer">Enviar pedido y comprobante por WhatsApp</a></p><p><a id="nv-share-order" target="_blank" rel="noopener noreferrer">Compartir pedido en otro chat</a></p><p>Tu pedido queda por cobrar hasta que confirmemos el depósito.</p></div></div>'+
   '<button type="button" id="nv-mixed-restore" hidden>Recuperar importes reservados</button>'+
   '<fieldset id="nv-mixed-section" hidden style="background:#fff;border:1px solid #b8d5c0;border-radius:9px;margin:10px 0;padding:12px">'+
    '<legend style="font-weight:750">Distribuye el total de la venta</legend>'+
    '<label for="nv-mixed-cash">Parte en efectivo</label><input id="nv-mixed-cash" type="text" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="0.00">'+
    '<label for="nv-mixed-card">Parte con tarjeta</label><input id="nv-mixed-card" type="text" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="0.00">'+
    '<label for="nv-mixed-transfer">Parte por transferencia</label><input id="nv-mixed-transfer" type="text" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="0.00">'+
    '<label for="nv-mixed-received">Efectivo recibido (exacto por defecto)</label><input id="nv-mixed-received" type="text" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="Exacto">'+
    '<small>Registra únicamente cobros ya recibidos. No cobra la tarjeta ni verifica depósitos. Requiere conexión y puente actualizado.</small></fieldset>'+
   '<div id="nv-ce-v2-cash-section">'+
    '<label for="nv-ce-v2-cash">Efectivo recibido (exacto por defecto)</label>'+
    '<input id="nv-ce-v2-cash" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej. 500.00" maxlength="12">'+
    '<div class="nv-ce-v2-quick"><button type="button" data-cash="exact">Exacto</button><button type="button" data-cash="50">$50</button><button type="button" data-cash="100">$100</button><button type="button" data-cash="200">$200</button><button type="button" data-cash="500">$500</button><button type="button" data-cash="1000">$1,000</button></div>'+
   '<div id="nv3115-cash-suggestions" hidden style="display:flex;flex-wrap:wrap;gap:6px;margin:7px 0"></div></div>'+
   '<strong id="nv-ce-v2-result" role="status">Escribe el efectivo recibido.</strong>'+
   '<p id="nv-ce-v2-ticket-state" class="nv-ce-v2-state"></p>'+
   '<p id="nv-aviso-enviar" hidden>Envía el ticket por WhatsApp para avisar al negocio y que prepare tu pedido. Si eres de caja, elige el grupo Pedidos.</p>'+
   '<button type="button" id="nv-ce-v2-apply">Continuar</button>'+

   '<p id="nv-ce-v2-alert" role="status"></p>'+
  '</section>';
 const first=$('nv-credit-ref-label')||$('nv-no-print')||print;
 print.parentElement.insertBefore(details,first.parentElement===print.parentElement?first:print);
 root=details;view={method:$('nv-ce-v2-method')};
 const receive=document.createElement('div');receive.id='nv3087-receive';receive.hidden=true;
 receive.innerHTML='<strong>¿Cómo quieres recibir tu pedido?</strong><div><button type="button" id="nv3087-pickup">Recoger en sucursal</button><button type="button" id="nv3087-delivery">Entrega a domicilio</button></div>';
 billing.prepend(receive);
 for(const [id,value] of [['nv3087-pickup',false],['nv3087-delivery',true]])$(id).onclick=()=>{if(!esInvitado())return;const d=$('nv-cobro-domicilio');if(!d)return;d.checked=value;d.dispatchEvent(new Event('change',{bubbles:true}));render();if(value)$('nv-cobro-address')?.focus()};
 const transfer=$('nv-guest-transfer'),copy=document.createElement('button');copy.type='button';copy.id='nv3087-copy-clabe';copy.textContent='Copiar CLABE';transfer.querySelector('dl').after(copy);
 copy.onclick=async()=>{const field=transfer.querySelector('input');try{await navigator.clipboard.writeText(field.value);copy.textContent='✓ CLABE copiada'}catch{field.focus();field.select();announce('Selecciona y copia la CLABE.',false)}};
 const instructions=$('nv-transfer-instructions');instructions.querySelector('p').textContent='Realiza tu transferencia. Confirma el pedido y después adjunta tu comprobante en WhatsApp.';
 instructions.lastElementChild.textContent='El depósito se verificará antes de marcar tu pedido como pagado.';
 const guestStyle=document.createElement('style');guestStyle.textContent='#nv3087-receive[hidden],#nv3087-copy-clabe[hidden]{display:none!important}#nv3087-receive{margin-bottom:10px}#nv3087-receive>div{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#nv3087-receive button,#nv3087-copy-clabe{border:1px solid #b5d2bd;border-radius:9px;background:white;color:#205e40;padding:10px;min-height:46px;font:800 14px system-ui}#nv3087-receive button[aria-pressed=true]{background:#205e40;color:white}html:not(.nv3086-caja-vinculada) #nv-cobro-domicilio{position:absolute;opacity:0;pointer-events:none}html:not(.nv3086-caja-vinculada) #nv-cobro-panel label:has(>#nv-cobro-domicilio){display:none!important}html:not(.nv3086-caja-vinculada) #nv-ce-v2 #nv3087-copy-clabe{display:block;width:100%;margin:8px 0}html.nv3086-caja-vinculada #nv3087-copy-clabe{display:none!important}';document.head.append(guestStyle);
 // The receipt choices also work before any item is added.
 receive.hidden=!esInvitado();
 $('nv3087-pickup').setAttribute('aria-pressed',String(!$('nv-cobro-domicilio')?.checked));$('nv3087-delivery').setAttribute('aria-pressed',String(!!$('nv-cobro-domicilio')?.checked));
 const style=document.createElement('style');style.id='nv-ce-v2-styles';
 style.textContent=[
  '#nv-confirmar-carrito{display:none!important}#nv-ce-v2[hidden],#nv-ce-v2 [hidden]{display:none!important}',
  '#nv-ce-v2{border:1px solid #b8d5c0;border-radius:12px;background:#f3faf4;margin:9px 0 12px;color:#153c29;font-family:system-ui}',
  '#nv-ce-v2>summary{cursor:pointer;padding:14px 12px;font:800 14px system-ui;list-style:revert;min-height:49px;box-sizing:border-box}',
  '#nv-ce-v2 .nv-ce-v2-mini{font-size:10px;font-weight:750;color:#4a7259;margin-left:4px}',
  '.nv-ce-v2-content{padding:0 12px 12px}.nv-ce-v2-warning{font:11px/1.45 system-ui;color:#5d6e61;margin:9px 0}',
  '.nv-ce-v2-total{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #c2dac8;padding:10px 0}',
  '.nv-ce-v2-total span{font-weight:800;font-size:13px}.nv-ce-v2-total strong{font:900 23px system-ui;color:#174b30}',
  '.nv-ce-v2-subtotal{font:12px/1.5 system-ui;color:#597062;margin:6px 0}',
  '#nv-ce-v2 label{display:block;font:800 13px system-ui;margin:13px 0 6px}',
  '#nv-ce-v2 select,#nv-ce-v2 input{width:100%;box-sizing:border-box;padding:11px;border:1px solid #abcbb5;background:white;color:#133e2b;border-radius:9px;font:16px system-ui;min-height:46px}',
  '#nv-ce-v2 .nv-ce-v2-quick{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}',
  '#nv-ce-v2 button{min-height:42px;border:1px solid #b2cbb8;border-radius:9px;padding:8px 10px;background:#e8f5ea;color:#1c5235;font:800 12px system-ui;cursor:pointer}',
  '#nv-ce-v2 button:disabled{opacity:.45;cursor:not-allowed}',
  '#nv-ce-v2-result{display:block;padding:10px 0;font:900 15px system-ui;color:#1d6641}',
  '#nv-ce-v2 .nv-ce-v2-state{font:12px system-ui;color:#587462;margin:4px 0 8px}',
  '#nv-ce-v2-apply{width:100%;background:#196640!important;color:white!important;min-height:48px!important;font-size:14px!important}',
  '.nv-ce-v2-favorites-title{font:900 14px system-ui;border-top:1px solid #c5dcca;margin-top:13px;padding-top:12px}',
  '.nv-ce-v2-fav-row{display:flex;align-items:center;gap:6px;border-bottom:1px solid #d1e2d5;padding:5px 0}',
  '.nv-ce-v2-fav-row span{font:12px system-ui;flex:1;min-width:0;overflow-wrap:anywhere}',
  '.nv-ce-v2-fav-row button{flex-shrink:0}.nv-ce-v2-fav-row button:last-child{background:#fff4f3!important;color:#a32b2b!important}',
  '#nv-ce-v2 .nv-ce-v2-fav-chip{white-space:normal;text-align:left;min-height:39px}',
  '#nv-ce-v2-alert{font:800 12px/1.4 system-ui;margin:6px 0;color:#205939}'
  ,'#nv-ce-v2{position:static;width:100%;box-sizing:border-box;padding:10px 0;overflow:visible}#nv-payment-title{font-size:17px;margin:2px 12px}'
  ,'#nv-proof-link{display:block;text-align:center;padding:12px;border-radius:9px;background:#205b3b;color:white;font-weight:750;text-decoration:none}#nv-guest-transfer dl{margin:12px 0;padding:14px;border:1px solid #b8d5c0;border-radius:10px;background:white}#nv-guest-transfer dt{font-size:13px;font-weight:700;color:#526857}#nv-guest-transfer dd{margin:2px 0 12px;font-weight:750}#nv-guest-transfer dd:last-child{margin-bottom:0}'
 ].join('');
 style.textContent+=' #nv-ce-v2 .nv-payment-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}#nv-ce-v2 .nv-payment-tiles button{min-height:56px;font-size:14px;text-align:center;background:#fff;border:2px solid #b2cbb8}#nv-ce-v2 .nv-payment-tiles button[aria-pressed="true"],#nv-ce-v2 .nv-ce-v2-quick button[aria-pressed="true"]{background:#196640;color:white;border-color:#196640}#nv-ce-v2 .nv-ce-v2-quick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}#nv-ce-v2 .nv-ce-v2-quick button{font-size:15px;min-height:45px}#nv-ce-v2-cash{font-size:24px!important;font-weight:800;text-align:center}#nv-ce-v2-result[data-nv-cash-state="ready"],#nv-ce-v2-result[data-nv-cash-state="short"]{padding:13px;border-radius:10px;text-align:center;font-size:22px;line-height:1.2;margin:8px 0}#nv-ce-v2-result[data-nv-cash-state="ready"]{background:#dff3e5;color:#14532d}#nv-ce-v2-result[data-nv-cash-state="short"]{background:#fff0e8;color:#9a3412}#nv-ce-v2-total{font-size:30px!important}';
 style.textContent+=' #nv-credit-client-slot:empty{display:none}#nv-credit-client-status:not([hidden]){display:block;padding:10px;background:#fff4e5;color:#8a4a12;border-radius:9px;font-size:13px;font-weight:700}#nv-credit-client-status[hidden]{display:none!important}';
 document.head.appendChild(style);
 // Mantener el selector original y sus eventos para lectores, teclado y otros módulos.
 const selector=view.method;
 selector.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
 selector.addEventListener('focus',()=>{selector.style.cssText=''});
 selector.addEventListener('blur',()=>{selector.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'});
 view.method.addEventListener('change',()=>{paymentConfirmation=null;window.NAVARRO_CLIENTES_V299?.renderCheckout?.(view.method.value);render()});
 const cashInput=$('nv-ce-v2-cash');
 window.NAVARRO_TECLADO_V3079?.attach?.(cashInput,{decimal:2,expanded:false});
 for(const id of ['nv-mixed-cash','nv-mixed-card','nv-mixed-transfer','nv-mixed-received']){
  const input=$(id);input.addEventListener('input',()=>{paymentConfirmation=null;render()});
  window.NAVARRO_TECLADO_V3079?.attach?.(input,{decimal:2,expanded:false});
 }
 $('nv-mixed-restore').onclick=()=>{
  const p=window.NAVARRO_PRINT_SILENCIOSA?.reservedMixed?.(),q=quote();
  if(!p||p.total!==q.total)return announce('El total actual no coincide con el pago mixto reservado. Verifica el carrito, no vuelvas a cobrar.',true);
  if(window.NAVARRO_PRINT_SILENCIOSA?.mixedCapabilityState?.()!==true)return announce('Conecta la caja para recuperar el mismo pago.',true);
  view.method.value='mixed';view.method.dispatchEvent(new Event('change',{bubbles:true}));
  for(const k of ['cash','card','transfer'])$('nv-mixed-'+k).value=(p.paymentParts[k]/100).toFixed(2);
  $('nv-mixed-received').value=(p.cashReceived/100).toFixed(2);
  paymentConfirmation=null;render();announce('Importes recuperados. Confirma el carrito original y utiliza '+(p.mode==='imprimir'?'Imprimir':'Finalizar sin imprimir')+'. No vuelvas a cobrar.',false);
 };
 window.addEventListener('navarro:pago-mixto-capacidad',render);
 window.addEventListener('navarro:puente-estado',()=>{if(!root.hidden)render()});
 const continueButton=$('nv-ce-v2-apply');
 const shortcutHint=document.createElement('small');shortcutHint.textContent='F8 Efectivo · ← → elegir pago · Tab / Mayús+Tab navegar · Enter confirmar selección';shortcutHint.style.cssText='display:block;color:#526857;font:12px/1.4 system-ui;margin:6px 0';
 details.querySelector('.nv-payment-tiles').after(shortcutHint);
 shortcutHint.hidden=esInvitado()||!matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)').matches;
 style.textContent+=' #nv-ce-v2 .nv-payment-tiles button:focus-visible,#nv-cobro-domicilio:focus-visible{outline:3px solid #2463b5;outline-offset:3px}';
 details.addEventListener('keydown',event=>{
  if(event.isComposing||event.ctrlKey||event.altKey||event.metaKey||details.inert||submitting||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.())return;
  const tile=event.target.closest?.('button[data-nv-payment-method]');
  if(tile&&!esInvitado()&&!event.shiftKey&&['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(event.key)){
   const tiles=[...details.querySelectorAll('[data-nv-payment-method]')].filter(x=>!x.hidden&&!x.disabled&&x.getClientRects().length);
   const index=tiles.indexOf(tile),step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:event.key==='ArrowDown'?2:-2;
   if(index<0)return;event.preventDefault();event.stopPropagation();
   const next=tiles[Math.max(0,Math.min(tiles.length-1,index+step))];
   if(next!==tile){
    // Crédito requiere activación deliberada para abrir el expediente del cliente.
    if(next.dataset.nvPaymentMethod!=='credit')next.click();
    next.focus({preventScroll:true});
   }return;
  }
  if(event.key!=='Enter')return;
  if(event.repeat){event.preventDefault();return}
  if(tile?.dataset.nvPaymentMethod==='cash'&&!esInvitado()){
   event.preventDefault();tile.click();cashInput.focus();cashInput.select();
  }else if(event.target===view.method && !esInvitado() && view.method.value==='cash'){
   event.preventDefault();cashInput.focus();cashInput.select();
  }else if(event.target===cashInput){
   event.preventDefault();render();
   const next=!continueButton.hidden&&!continueButton.disabled?continueButton:[$('nv-no-print'),$('nv-print-ticket-button')].find(b=>b&&!b.disabled&&b.getClientRects().length);next?.focus();
  }else if(event.target===continueButton && !continueButton.disabled){
   event.preventDefault();continueButton.click();
  }
 });
 $('nv-ce-v2-cash').addEventListener('input',()=>{cashAuto=!cashInput.value.trim();paymentConfirmation=null;if(!cashAuto)render();else $('nv-ce-v2-result').textContent='Se tomará el importe exacto.';});
 cashInput.addEventListener('focus',()=>{if(!esInvitado()&&cashAuto&&matchMedia('(pointer:coarse)').matches){try{cashInput.select()}catch{}}});
 cashInput.addEventListener('blur',()=>{if(!cashInput.value.trim()){cashAuto=true;render()}});
 let submitting=false;
 async function submitOrder(){
  if(submitting)return;
  render();
  if(continueButton.disabled)return;
  try{window.NAVARRO_CLIENTES_V299?.bindCheckout?.(view.method.value)}catch(e){announce(e.message,true);return;}
  if(esInvitado()||enviarDomicilio(view.method.value)){
   submitting=true;continueButton.disabled=true;details.inert=true;
   try{
    const method=view.method.value,guest=esInvitado();
    const q=quote();
    if(q.delivery.delivery&&!q.delivery.address?.trim())throw Error('Escribe la dirección de entrega antes de confirmar el pedido.');
    if(guest&&!q.delivery.delivery&&(q.flete||q.rows.some(r=>r.id==='7777000010')))throw Error('Retira el flete del carrito para recoger en sucursal.');
    prepareFinalPayment();
    if(typeof window.NAVARRO_CONFIRMAR_PEDIDO!=='function')throw Error('Recarga NAVARRO 360 para confirmar el pedido.');
    announce('Registrando pedido y preparando ticket…',false);
    const resultado=await window.NAVARRO_CONFIRMAR_PEDIDO(method==='receivable'?'credit':method);
    const folio=resultado?.folio;
    if(!folio)throw Error('No se recibió el folio. Revisa Tickets recientes antes de repetir.');
    const saved=shareTicket?.folio===String(folio)&&shareTicket.guest===guest&&shareTicket.format===3142&&shareTicket.method===method?shareTicket:null;
    const pending=guest&&resultado?.received===false;
    const t=pending?(saved?.kind==='pedido-sin-confirmar'&&saved.autoState===resultado.autoState&&saved.reason===resultado.reason?saved:pendingGuestShare(buildShareTicket(q,method,true,folio),resultado.reason,resultado.autoState)):(saved?.kind==='pedido'?saved:normalizeSavedDelivery(buildShareTicket(q,method,guest,folio)));
    rememberShare(t);showShare(t);
    attemptOpenGuestShare(t);
   }catch(error){
    announce(error.message||'No se pudo confirmar la recepción del pedido. El carrito se conserva.',true);
    window.alert(error.message||'No se pudo confirmar el pedido. Revisa el carrito antes de repetir.');
   }finally{submitting=false;details.inert=false;render()}
   return;
  }
  if(!applyPayment())return;
  const finalAction=[$('nv-no-print'),$('nv-print-ticket-button')].find(button=>button&&!button.disabled&&button.getClientRects().length);
  finalAction?.focus();
 }
 continueButton.addEventListener('click',()=>submitOrder());
 details.addEventListener('click',event=>{
  const methodButton=event.target.closest('button[data-nv-payment-method]');
  if(methodButton){
   if(submitting)return;
   view.method.value=methodButton.dataset.nvPaymentMethod;
   view.method.dispatchEvent(new Event('change',{bubbles:true}));
   if(view.method.value==='credit'&&!esInvitado()){
    try{window.NAVARRO_CLIENTES_V299?.beginCheckout?.()}catch(e){announce(e.message,true)}
   }
   return;
  }
  const b=event.target.closest('button[data-cash]');
  if(b){
   const amount=b.dataset.cash==='exact'?(()=>{try{return quote().total}catch(_){return 0}})():Number(b.dataset.cash)*100;
   cashAuto=b.dataset.cash==='exact';paymentConfirmation=null;
   $('nv-ce-v2-cash').value=(amount/100).toFixed(2);
   render();
  }else if(event.target.closest('button[data-favorite-save],button[data-favorite-remove],button[data-favorite-add]')){
   onFavoritesClick(event);
  }
 });
 const cart=$('cart-items');
 const returnBanner=document.createElement('aside');
 returnBanner.hidden=true;
 returnBanner.style.cssText='margin:0 0 10px;padding:12px;border:1px solid #8ab69a;border-radius:10px;background:#eaf5ee;color:#174f33;font-size:14px';
 const returnText=document.createElement('div');returnText.setAttribute('role','status');
 const removeReturn=document.createElement('button');removeReturn.type='button';removeReturn.textContent='Quitar saldo del carrito';
 removeReturn.className='nv3181-return-remove';removeReturn.style.cssText='margin-top:6px;min-height:44px;color:#174f33';
 returnBanner.append(returnText,removeReturn);cart?.before(returnBanner);
 removeReturn.onclick=async()=>{
  removeReturn.disabled=true;
  try{await window.NAVARRO_DEVOLUCION_CARRITO?.descartar?.();}
  catch(e){returnText.textContent=e.message}
  finally{removeReturn.disabled=false}
 };
 function showPreparedReturn(has){
  let state=null;
  if(!esInvitado()){
   try{state=window.NAVARRO_DEVOLUCION_CARRITO?.estadoPreparado?.()}catch(e){
    returnBanner.hidden=false;removeReturn.hidden=true;returnText.textContent=e.message;return;
   }
  }
  returnBanner.hidden=!state;removeReturn.hidden=!state||state.porRecuperar;
  if(!state){returnText.textContent='';return}
  const message=state.porRecuperar?'Devolución pendiente de recuperar. No vuelvas a cobrar.':
    'Saldo a favor: '+money(state.total)+(has?' · Se aplica al finalizar la compra.':' · Agrega productos para aplicarlo.');
  if(returnText.textContent!==message)returnText.textContent=message;
 }
 const confirmCart=$('nv-confirmar-carrito');
 const deliveryPanel=$('nv-cobro-panel');
 if(confirmCart && deliveryPanel)deliveryPanel.after(confirmCart);

 if(confirmCart)confirmCart.hidden=true;
 function syncConfirmCart(){
  const has=Object.values(read(CART)).some(qty=>Number(qty)>0);
  details.hidden=!has;
  showPreparedReturn(has);
  if(!has){resetOnNewSale();return}
  render();
 }
 syncConfirmCart();
 if(savedShare()){shareUI();void reconcileGuestShare();}
 if(cart)new MutationObserver(()=>{
  syncConfirmCart();
 }).observe(cart,{childList:true,subtree:false});
 // Primero cobranza guarda el cambio de domicilio/flete; luego caja recalcula.
 document.addEventListener('change',e=>{if(!root.hidden&&e.target?.id?.startsWith('nv-cobro-'))render()});
 // En los checkbox, input ocurre antes de change: no recalcular hasta que se guarde la cortesía.
 document.addEventListener('input',e=>{if(!root.hidden&&e.target?.id?.startsWith('nv-cobro-')&&e.target.type!=='checkbox')render()});
 document.addEventListener('click',e=>{
  if(e.target?.closest?.('#clear-cart'))setTimeout(()=>{if(!Object.keys(read(CART)).length){resetOnNewSale();syncConfirmCart()}},60);
 },true);
 window.addEventListener('storage',e=>{if(!e.key||([CART,CLAVOS,IMPORTES,PRECIOS].includes(e.key)||e.key.startsWith('navarro-devolucion-v3157:')))syncConfirmCart()});
 window.addEventListener('pageshow',syncConfirmCart);
 document.addEventListener('click',e=>{if(e.target?.closest('#cart-top,#floating-cart,#mobile-cart-open'))syncConfirmCart()},true);
 window.addEventListener('navarro:devolucion-carrito',()=>{cashAuto=true;paymentConfirmation=null;syncConfirmCart()});
 window.addEventListener('navarro:precio-compra-cambio',()=>{cashAuto=true;paymentConfirmation=null;syncConfirmCart()});
 let lastSaleSignature='';
 setInterval(()=>{if(details.hidden)return;const now=[...([CART,CLAVOS,IMPORTES,PRECIOS].map(k=>localStorage.getItem(k)||'')),$('nv-cobro-flete')?.checked,$('nv-cobro-domicilio')?.checked,esInvitado()].join('|');if(now!==lastSaleSignature){lastSaleSignature=now;render()}else if(!esInvitado())void window.NAVARRO_PRINT_SILENCIOSA?.checkMixedCapability?.()},750);
 return true;
}
function init(){
 if(mount())return;
 let attempts=0;
 const timer=setInterval(()=>{if(mount()||++attempts>=20)clearInterval(timer)},350);
}
window.NAVARRO_CAJA_EXPRES_V3=Object.freeze({version:5,build:3142,modo:'carrito-visible',prepararFinalizacion:prepareFinalPayment,calcular:quote,calcularDinero:parseMoney,notaPedido,metodoConfirmado:confirmedMethodForTicket,pagoMixtoConfirmado:confirmedMixedForTicket,limpiarMetodo:clearPayment,guardarTicketPedido,guardarTicketVenta,compartirTicketHistorial});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();