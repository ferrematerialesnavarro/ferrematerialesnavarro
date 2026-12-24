/* NAVARRO 360: importes de cobro mixto, todos en centavos enteros. */
(function(root,factory){
 'use strict';
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else if(root)root.NAVARRO_PAGO_MIXTO_V3316=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const methods=['cash','card','transfer'];
 const amount=x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000000;
 function parts(value,total){
  if(!amount(total)||total<=0||!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==3||!methods.every(k=>Object.hasOwn(value,k)&&amount(value[k])))return null;
  const out={cash:value.cash,card:value.card,transfer:value.transfer};
  return methods.reduce((a,k)=>a+out[k],0)===total&&methods.filter(k=>out[k]>0).length>=2?out:null;
 }
 function payment(value,total){
  const p=parts(value?.paymentParts,total);
  const received=value?.cashReceived,change=value?.cashChange;
  if(!p||!amount(received)||!amount(change)||received<p.cash||received-p.cash!==change||(!p.cash&&received!==0))return null;
  return {paymentParts:p,cashReceived:received,cashChange:change};
 }
 function equalParts(a,b,total){const x=parts(a,total),y=parts(b,total);return !!x&&!!y&&methods.every(k=>x[k]===y[k]);}
 function equalPayment(a,b,total){const x=payment(a,total),y=payment(b,total);return !!x&&!!y&&equalParts(x.paymentParts,y.paymentParts,total)&&x.cashReceived===y.cashReceived&&x.cashChange===y.cashChange;}
 return Object.freeze({version:1,methods:Object.freeze(methods),parts,payment,equalParts,equalPayment});
});
