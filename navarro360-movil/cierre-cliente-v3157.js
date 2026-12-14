/* V3157: contrato de cierre conjunto. Rama de integración, no activado. */
(function(root){
'use strict';
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const CODE=/^\d{5,30}$/;
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'];
const integer=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const requireOK=(yes,msg)=>{if(!yes)throw Error(msg)};
const codeOK=c=>typeof c==='string'&&CODE.test(c)&&!['00000','7777000010'].includes(c);
const cents=(qty,unit)=>Number((BigInt(qty)*BigInt(unit)+500n)/1000n);
const validName=n=>typeof n==='string'&&n.trim().length>0&&n.length<=200;
// Reutilizar el cálculo V3156; aquí solo se aplican los límites del puente V3157.
function returnQuote(rows,gross=null){
 requireOK(Array.isArray(rows)&&rows.length>0&&rows.length<=100,'Agrega de 1 a 100 productos devueltos.');
 for(const r of rows)requireOK(r&&codeOK(r.code)&&validName(r.name)&&integer(r.qtyMilli,1,9999000)&&integer(r.unitCents,1,100000000)&&typeof r.restore==='boolean','Producto devuelto inválido.');
 const core=typeof module!=='undefined'&&module.exports?require('./devoluciones-core-v3156.js'):root.NAVARRO_DEVOLUCIONES_CORE;
 requireOK(core?.quote,'No está disponible el motor original de devoluciones.');
 const q=core.quote(rows,gross===null?'cash':'cart',gross??0);
 requireOK(q.rows.every((r,i)=>integer(r.amountCents,1,100000000)&&r.amountCents===rows[i].amountCents)&&integer(q.totalCents,1,100000000),'Importe devuelto inválido.');
 return {rows:q.rows.map(r=>({...r,name:r.name.trim()})),returned:q.totalCents,gross:gross??0,net:q.dueCents,applied:q.appliedCents,refund:q.refundCents};
}
function calculate(rows,job){
 if(!job)return returnQuote(rows);
 requireOK(Array.isArray(job.rows)&&job.rows.length>0&&job.rows.length<=100&&[0,5000].includes(job.flete),'Compra inválida.');
 requireOK(!job.address&&!job.phone&&!job.creditClientId&&!job.creditBox&&!job.reference,'Por ahora usa una compra de mostrador sin crédito ni entrega.');
 const saleRows=job.rows.map(r=>{
  const qtyMilli=Math.round(Number(r.qty)*1000);
  requireOK(r&&codeOK(r.id)&&validName(r.name)&&integer(qtyMilli,1,9999000)&&Math.abs(r.qty-qtyMilli/1000)<1e-9&&integer(r.unit,1,100000000)&&!r.special,'La compra combinada no admite productos varios, importe libre ni líneas especiales.');
  const total=cents(qtyMilli,r.unit);
  requireOK(integer(total,1,100000000)&&r.total===total,'La compra tiene un importe especial o descuento no admitido.');
  return {code:r.id,name:r.name.trim(),qtyMilli,unitCents:r.unit,total};
 });
 const subtotal=saleRows.reduce((n,r)=>n+r.total,0),gross=subtotal+job.flete;
 requireOK(integer(subtotal,1,100000000)&&subtotal===job.subtotal&&integer(gross,1,101000000),'El total de la compra cambió.');
 return {...returnQuote(rows,gross),saleRows,flete:job.flete};
}
function prepare({id,rows,job=null,method='cash',confirmed=false,receivedCents,refundCents}){
 requireOK(UUID.test(id||''),'Identificador inválido.');
 const q=calculate(rows,job);
 requireOK(confirmed===true&&receivedCents===q.net&&refundCents===q.refund,'Confirma el cobro neto y el efectivo entregado.');
 requireOK(!job||['cash','card','transfer'].includes(method),'Crédito o método mixto no admitido.');
 const operation={id:id.toLowerCase(),mode:job?'cart':'cash',rows:q.rows};
 if(job)operation.sale={method,flete:q.flete,rows:q.saleRows.map(({total,...r})=>r),expectedGross:q.gross,expectedNet:q.net,expectedRefund:q.refund,acceptExcess:q.refund>0};
 return {operation,confirmation:{confirmed:true,receivedCents:q.net,refundCents:q.refund}};
}
function verifyReceipt(payload,ack,box){
 const p=payload.operation,isCart=p.mode==='cart';
 requireOK(ack?.ok===true&&ack.id===p.id&&typeof ack.folio==='string'&&/^\d{4,12}$/.test(ack.folio),'No se confirmó el movimiento; conserva el identificador.');
 const record=isCart?ack.record:ack;
 const total=p.rows.reduce((n,r)=>n+r.amountCents,0);
 const applied=isCart?Math.min(total,p.sale.expectedGross):0;
 requireOK(record?.id===p.id&&record.caja===box&&record.mode===p.mode&&record.totalCents===total&&record.appliedCents===applied&&record.refundCents===payload.confirmation.refundCents,'El acuse no corresponde a esta devolución.');
 if(isCart)requireOK(ack.sale?.id===p.id&&ack.sale.folio===ack.folio&&ack.sale.caja===box&&ack.ticket?.grossCents===p.sale.expectedGross&&ack.ticket.netCents===p.sale.expectedNet&&ack.ticket.refundCents===p.sale.expectedRefund,'Acuse de compra incompleto.');
 return ack;
}
// Journal is written BEFORE any network call. No new ID on retry. Credentials
// are deliberately not stored here. Caller supplies authenticated transport.
function journal(storage,box){
 requireOK(boxes.includes(box),'Caja no autorizada.');
 const key='navarro-v3157-cierre:'+box;
 function read(){
  const raw=storage.getItem(key);
  if(raw===null)return null;
  const x=JSON.parse(raw);
  requireOK(x?.v===1&&x.box===box&&['pending','accepted'].includes(x.phase)&&UUID.test(x.payload?.operation?.id||''),'Cierre local inválido: requiere revisión.');
  if(x.phase==='accepted')verifyReceipt(x.payload,x.ack,box);
  return x;
 }
 function save(x){
  const raw=JSON.stringify(x);storage.setItem(key,raw);
  requireOK(storage.getItem(key)===raw,'No se confirmó el guardado local. No envíes otra operación.');
  return x;
 }
 function start(payload,version,print){
  requireOK(typeof version==='string'&&typeof print==='boolean'&&UUID.test(payload?.operation?.id||''),'Cierre inválido.');
  const old=read();
  if(old){
   requireOK(JSON.stringify(old.payload)===JSON.stringify(payload)&&old.version===version&&old.print===print,'Hay una devolución pendiente. Recupera el mismo cierre; no vuelvas a cobrar.');
   return old;
  }
  return save({v:1,box,phase:'pending',payload,version,print});
 }
 async function sendPending(transport){
  const x=read();requireOK(x,'No hay un cierre pendiente.');
  if(x.phase==='accepted')return x;
  const ack=verifyReceipt(x.payload,await transport({action:'commit',...x.payload}),box);
  const current=read();
  requireOK(current&&JSON.stringify(current.payload)===JSON.stringify(x.payload),'Cambió el cierre pendiente.');
  return save({...current,phase:'accepted',ack});
 }
 function finish(id,localSaved){
  const x=read();requireOK(x?.phase==='accepted'&&x.payload.operation.id===id&&localSaved===true,'Conserva el comprobante hasta guardar el cierre local.');
  storage.removeItem(key);
  requireOK(storage.getItem(key)===null,'No se pudo retirar el cierre confirmado.');
 }
 return Object.freeze({read,start,sendPending,finish});
}
const api=Object.freeze({calculate,prepare,verifyReceipt,journal});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NAVARRO_CIERRE_DEVOLUCION_V3157=api;
})(typeof window!=='undefined'?window:globalThis);
