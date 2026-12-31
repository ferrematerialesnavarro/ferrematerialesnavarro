(function(root,factory){const core=factory();if(typeof module==='object'&&module.exports)module.exports=core;else root.NAVARRO_CAMP_CORE=core;})(typeof window==='undefined'?globalThis:window,()=>{
'use strict';
const MAX_LINES=25,MAX_QTY=9999999,MAX_CENTS=100000000;
const validCode=id=>typeof id==='string'&&/^\d{5,30}$/.test(id)&&!['00000','7777000010'].includes(id);
function parseQty(value){
 const s=String(value??'').trim().replace(',','.');
 if(!/^\d{1,4}(?:\.\d{1,3})?$/.test(s))return 0;
 const [whole,fraction='']=s.split('.'),n=Number(whole)*1000+Number(fraction.padEnd(3,'0'));
 return n>0&&n<=MAX_QTY?n:0;
}
function cleanList(raw){
 if(!Array.isArray(raw))return [];
 const out=[],seen=new Set();
 for(const row of raw){
  if(!Array.isArray(row)||!validCode(row[0])||!Number.isSafeInteger(row[1])||row[1]<1||row[1]>MAX_QTY||seen.has(row[0]))continue;
  seen.add(row[0]);out.push([row[0],row[1]]);if(out.length===MAX_LINES)break;
 }return out;
}
function lineCents(qty,price){
 if(!Number.isSafeInteger(qty)||qty<1||qty>MAX_QTY||!Number.isSafeInteger(price)||price<1||price>MAX_CENTS)return null;
 return Math.round(qty*price/1000);
}
function totalCents(lines,prices){
 let total=0;for(const [id,qty] of cleanList(lines)){const n=lineCents(qty,prices.get(id));if(n===null)return null;total+=n;}return Number.isSafeInteger(total)?total:null;
}
function qtyText(n){return String(Math.floor(n/1000))+(n%1000?'.'+String(n%1000).padStart(3,'0').replace(/0+$/,''):'');}
return Object.freeze({MAX_LINES,MAX_QTY,validCode,parseQty,cleanList,lineCents,totalCents,qtyText});
});
