'use strict';
// Contrato de dominio: ejecutar exclusivamente dentro de una transacción del
// almacén AUTORITATIVO de pedidos, existencias y auditoría. No usar una copia.
const boxes=new Set(['COMPUTADORA','PABLO','DIANA','GOLI']);
const states=['new','preparing','ready','road','delivered','cancelled'];
const next=o=>({new:['preparing','cancelled'],preparing:['ready','cancelled'],ready:o.pickup?['delivered','cancelled']:['road','cancelled'],road:['delivered'],delivered:[],cancelled:[]})[o.stage]||[];
function units(q){if(typeof q!=='number'||!Number.isFinite(q)||q<=0||q>9999||Math.abs(q*1000-Math.round(q*1000))>1e-7)throw Error('Cantidad inválida');return Math.round(q*1000)}
function lines(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error('Pedido sin líneas válidas');
 const m=new Map();
 for(const r of rows){
  if(typeof r.id!=='string'||!/^\d{5,30}$/.test(r.id))throw Error('Código inválido');
  if(['00000','7777000010'].includes(r.id))continue;
  const q=units(r.qty);m.set(r.id,(m.get(r.id)||0)+q);
 }
 return [...m].map(([code,milli])=>({code,milli}));
}
function move(tx,auth,input,at){
 if(!auth?.verified||!boxes.has(auth.box))throw Error('Caja no autorizada');
 if(!/^[0-9a-z-]{8,80}$/i.test(input.id||'')||!/^[0-9a-z-]{8,80}$/i.test(input.operation||'')||!Number.isSafeInteger(input.version)||input.version<0||!states.includes(input.stage))throw Error('Operación inválida');
 const signature=JSON.stringify([input.id,input.version,input.stage,auth.box]);
 const prior=tx.operation(input.operation);
 if(prior){if(prior.signature!==signature)throw Error('Operación ya utilizada con otros datos');return prior.result}
 const o=tx.order(input.id);
 if(!o||o.origin!=='guest'||o.stockPolicy!=='on_delivery')throw Error('Pedido no habilitado; revisar origen y descuentos anteriores');
 if(o.version!==input.version)throw Error('El pedido cambió en otra caja. Actualiza.');
 if(!next(o).includes(input.stage))throw Error('Transición de pedido inválida');
 if(input.stage==='delivered'){
  if(input.confirmDelivery!==true)throw Error('Confirma la entrega física');
  if(o.stockApplied||tx.stockEvent(o.id))throw Error('Existe un descuento previo; conciliar antes de continuar');
  const changes=lines(o.rows).map(({code,milli})=>{
   const before=tx.stockMilli(code);
   if(!Number.isSafeInteger(before)||before<milli)throw Error('Existencia insuficiente o no confirmada: '+code);
   return {code,before,after:before-milli};
  });
  for(const c of changes)tx.setStockMilli(c.code,c.after);
  tx.insertStockEvent(o.id,{at,box:auth.box,changes});
 }
 const updated={...o,stage:input.stage,version:o.version+1,updatedAt:at,stockApplied:input.stage==='delivered'?true:o.stockApplied};
 tx.putOrder(updated);
 tx.audit({id:o.id,from:o.stage,to:updated.stage,at,box:auth.box,operation:input.operation});
 const result={ok:true,order:updated};
 tx.putOperation(input.operation,{signature,result});
 return result;
}
function committed(orders){
 const out=new Map();
 for(const o of orders)if(o.origin==='guest'&&o.stockPolicy==='on_delivery'&&['new','preparing','ready','road'].includes(o.stage))
  for(const r of lines(o.rows))out.set(r.code,(out.get(r.code)||0)+r.milli);
 return Object.fromEntries(out);
}
function alerts(o,now){
 if(o.stage==='delivered')return o.paymentState==='paid'?null:'Cobro pendiente';
 if(o.stage==='cancelled')return null;
 const age=Math.max(0,(now-Date.parse(o.updatedAt||o.at))/60000);
 if(o.stage==='new')return age>=5?'Pedido nuevo sin atender':'Pedido nuevo';
 if(o.stage==='preparing')return age>=15?'Preparación demorada':null;
 if(o.stage==='ready')return age>=20?(o.pickup?'Pendiente de recoger':'Pendiente de reparto'):null;
 if(o.stage==='road')return age>=45?'Verificar entrega':null;
 return null;
}
module.exports={move,committed,alerts,next,lines};