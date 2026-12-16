/* Índice de pedidos por EAN. No modifica ventas, inventario ni notas sincronizadas. */
(function (host) {
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();
const compact=s=>norm(s).replace(/[^A-Z0-9]/g,'');
const add=(map,key,v)=>{if(key){if(!map.has(key))map.set(key,[]);map.get(key).push(v);}};
function noteDate(at=new Date()){
 return new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City',day:'2-digit',month:'2-digit',year:'numeric'}).format(at);
}
function noteCell(value,table=true){
 const text=String(value||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\x60/g,"'").replace(/\s+/g,' ').trim();
 return table?text.replace(/\|/g,'/'):text;
}
function formatNote({rows=[],other=[],date=noteDate(),onlyTruper=false,monospace=true}={}){
 if(!rows.length&&!other.length)return '';
 const parts=[onlyTruper?'PEDIDO TRUPER':'PEDIDO DE FALTANTES','Ferremateriales Navarro','Fecha: '+date];
 if(rows.length){
  const lines=['CÓDIGO | CANT. | DESCRIPCIÓN',...rows.map(({code,qty,description})=>code.padEnd(6)+' | '+String(qty).padStart(5)+' | '+noteCell(description))];
  parts.push('',...(monospace?['```'+lines.join('\n')+'```']:lines));
 }
 if(other.length)parts.push('', 'OTRAS NOTAS (SIN CÓDIGO VERIFICADO)',...other.map(x=>'• '+noteCell(x,false)).filter(x=>x!=='• '));
 return parts.join('\n');
}
function create(rows,catalog){
 const names=new Map((catalog||[]).filter(x=>Array.isArray(x)&&typeof x[1]==='string').map(x=>[String(x[0]),x[1]]));
 const byEAN=new Map(),byCode=new Map(),byKey=new Map(),keyAliases=new Map(),records=[];
 for(const [ean,code,key] of rows){
  if(!/^\d{12,14}$/.test(ean)||!/^\d{4,6}$/.test(code)||typeof key!=='string'||byEAN.has(ean)||byCode.has(code))throw Error('Índice de Truper inválido');
  const name=names.get(ean)||'',x={ean,code,key,name,words:norm(name+' '+key)};
  byEAN.set(ean,x);byCode.set(code,x);add(byKey,norm(key),x);add(keyAliases,compact(key),x);records.push(x);
 }
 function search(value){
  const q=norm(value);if(q.length<2)return [];
  const exact=byEAN.get(q)||byCode.get(q);if(exact)return [exact];
  if(byKey.has(q))return byKey.get(q).slice(0,8);
  if(keyAliases.has(compact(q)))return keyAliases.get(compact(q)).slice(0,8);
  if(/^\d+$/.test(q))return records.filter(x=>x.code.startsWith(q)||x.ean.startsWith(q)).slice(0,8);
  const words=q.split(/\s+/);return records.filter(x=>words.every(w=>x.words.includes(w))).slice(0,8);
 }
 function line(x,qty){
  if(!x||byEAN.get(x.ean)!==x||!Number.isSafeInteger(qty)||qty<1||qty>99999)throw Error('Escribe una cantidad entera de 1 a 99,999.');
  const name=(x.name||x.key).replace(/[\s|]+/g,' ').trim().slice(0,110);
  return 'TRUPER | '+x.code+' | '+qty+' | '+name;
 }
 function classify(text){
  const sums=new Map(),descriptions=new Map(),verified=[],other=[],overflow=new Set();
  for(const raw of String(text||'').split(/\r?\n/)){
   if(!raw.trim())continue;
   const m=raw.match(/^TRUPER \| (\d{4,6}) \| ([1-9]\d{0,4}) \| (.+)$/);
   if(!m||!byCode.has(m[1])){other.push(raw);continue;}
   verified.push(raw);
   if(!descriptions.has(m[1]))descriptions.set(m[1],noteCell(m[3])||noteCell(byCode.get(m[1]).name||byCode.get(m[1]).key));
   const total=(sums.get(m[1])||0)+Number(m[2]);sums.set(m[1],total);
   if(total>99999)overflow.add(m[1]);
  }
  const order=[...sums].filter(([code])=>!overflow.has(code)).sort(([a],[b])=>Number(a)-Number(b));
  return {verified,other,order,rows:order.map(([code,qty])=>({code,qty,description:descriptions.get(code)})),overflow:[...overflow],clipboard:order.map(([c,q])=>c+'\t'+q).join('\n')};
 }
 return {search,line,classify};
}
let ready;
const load=()=>ready??=(fetch('./faltantes-truper-indice-v1.json').then(res=>{if(!res.ok)throw Error('Índice no disponible');return res.json();}).then(rows=>create(rows,host.NAVARRO_DB)).catch(e=>{ready=null;throw e;}));
const api=Object.freeze({load,formatNote,noteDate});
if(typeof module==='object'&&module.exports)module.exports={create,formatNote,noteDate};
else host.NAVARRO_FALTANTES_TRUPER_V3184=api;
})(typeof window==='object'?window:globalThis);
