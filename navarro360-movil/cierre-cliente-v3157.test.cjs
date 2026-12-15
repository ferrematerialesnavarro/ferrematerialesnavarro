'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),a=require('./cierre-cliente-v3157.js');
const id='12345678-1234-4123-8123-123456789abc';
const rows=[{code:'12345',name:'PRODUCTO',qtyMilli:1500,unitCents:2000,restore:true,amountCents:3000}];
const job={rows:[{id:'12346',name:'COMPRA',qty:2,unit:2500,total:5000}],subtotal:5000,flete:0};
const payload=()=>a.prepare({id,rows,job,confirmed:true,receivedCents:2000,refundCents:0});
const ack={ok:true,id,folio:'0001',record:{id,caja:'PABLO',mode:'cart',totalCents:3000,appliedCents:3000,refundCents:0},sale:{id,folio:'0001',caja:'PABLO'},ticket:{grossCents:5000,netCents:2000,refundCents:0}};
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('Cobro neto, devolución en efectivo y sobrante',()=>{
 assert.equal(a.calculate(rows,job).net,2000);assert.equal(a.calculate(rows).refund,3000);
 assert.equal(a.calculate(rows,{...job,rows:[{id:'12346',name:'COMPRA',qty:1,unit:2500,total:2500}],subtotal:2500}).refund,500);
});
test('Rechaza subtotales incorrectos, domicilio e importes especiales',()=>{
 assert.throws(()=>a.calculate(rows,{...job,subtotal:4000}));
 assert.throws(()=>a.calculate([{...rows[0],amountCents:1}],job));
 assert.throws(()=>a.calculate(rows,{...job,address:'domicilio'}));
 assert.throws(()=>a.calculate(rows,{...job,rows:[{...job.rows[0],special:true}]}));
});
test('Confirma el importe neto, nunca el bruto',()=>{
 assert.throws(()=>a.prepare({id,rows,job,confirmed:true,receivedCents:5000,refundCents:0}));
 assert.equal(payload().operation.sale.expectedNet,2000);
});
test('Recupera el UUID y el recibo aun si falla la red',async()=>{
 const s=memory(),j=a.journal(s,'PABLO'),p=payload();j.start(p,'v1',false);
 assert.throws(()=>j.start({...p,operation:{...p.operation,id:'12345678-1234-4123-8123-123456789abd'}},'v1',false));
 await assert.rejects(j.sendPending(async()=>{throw Error('red')}));
 assert.equal(j.read().payload.operation.id,id);
 const recovered=a.journal(s,'PABLO');assert.equal((await recovered.sendPending(async()=>ack)).phase,'accepted');
 assert.equal((await recovered.sendPending(async()=>{throw Error('no reenviar')})).ack.folio,'0001');
 assert.throws(()=>recovered.finish(id,false));recovered.finish(id,true);assert.equal(recovered.read(),null);
});
test('Un recibo de otra caja o folio incoherente no confirma el cierre',()=>{
 assert.throws(()=>a.verifyReceipt(payload(),{...ack,sale:{...ack.sale,folio:'0002'}},'PABLO'));
 assert.throws(()=>a.verifyReceipt(payload(),ack,'DIANA'));
});
