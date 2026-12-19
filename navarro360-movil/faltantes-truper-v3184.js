/* Índice de pedidos por EAN. No modifica ventas, inventario ni notas sincronizadas. */
(function (host) {
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();
const displayProduct=s=>host.NAVARRO_FORMAT_MEDIDA?.(s)??s;
const nameTerms=s=>norm(host.NAVARRO_FRACTION_SYNTAX?.(displayProduct(s),true)??s).replace(/[^A-Z0-9/+]+/g,' ').trim().split(/\s+/).filter(t=>t&&!['DE','DEL','Y','LA','EL','PULGADA','PULGADAS'].includes(t));
const compact=s=>norm(s).replace(/[^A-Z0-9]/g,'');
const add=(map,key,v)=>{if(key){if(!map.has(key))map.set(key,[]);map.get(key).push(v);}};
function noteDate(at=new Date()){
 return new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City',day:'2-digit',month:'2-digit',year:'numeric'}).format(at);
}
function noteCell(value,table=true){
 const text=String(value||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\x60/g,"'").replace(/\s+/g,' ').trim();
 return table?text.replace(/\|/g,'/'):text;
}
function productNote(line){
 const m=String(line).match(/^NAVARRO-TARJETA \| (\d{5,30}) \| (\d{1,5}(?:\.\d{1,3})?) \| ([^|\r\n]{1,155})$/);
 return m&&Number(m[2])>0?{ean:m[1],qty:m[2],name:m[3]}:null;
}
function assignedSupplier(line){
 const card=String(line).match(/^NAVARRO-PROVEEDOR \| (\d{5,30}) \| ([^|\r\n]{1,1536}) \| ([^|\r\n]{1,155})$/);
 const manual=String(line).match(/^NV3211-NOTA \| ([^|\r\n]{1,1536}) \| ([A-Za-z0-9][A-Za-z0-9._/#-]{0,29}|—) \| (\d{1,5}(?:\.\d{1,3})?(?: (?:pzas\.|m|rollos|cajas|juegos))?) \| ([^|\r\n]{1,160})$/);
 if(!card&&!manual)return null;
 try{
  const supplier=noteCell(decodeURIComponent(card?card[2]:manual[1]),false);
  if(!supplier||supplier.length>160||manual&&Number(manual[3].split(' ')[0])<=0)return null;
  return {supplier,code:card?card[1]:manual[2],qty:card?'1':manual[3],description:card?card[3]:manual[4]};
 }catch{return null;}
}
function productNoteLabel(line){
 const q=assignedSupplier(line);
 if(q)return q.qty+' × '+q.description+(q.code!=='—'?' (cód. '+q.code+')':'')+' · Proveedor: '+q.supplier;
 const p=productNote(line);
 return p?p.qty+' × '+p.name+' (cód. '+p.ean+')':line;
}
const SUPPLIERS=Object.freeze({plomeria:'Plomería',electricidad:'Electricidad'});
const SECTIONS=new Map([['plomeria','NV3187-PLOMERIA'],['electricidad','NV3187-ELECTRICIDAD']]);
const UNITS=new Set(['','pzas.','m','rollos','cajas','juegos']);
function supplierLine(section,{code='',qty='',unit='',description='' }={}){
 const prefix=SECTIONS.get(section);
 if(!prefix)throw Error('Selecciona Plomería o Electricidad.');
 const c=String(code).trim(),q=String(qty).trim().replace(',','.'),desc=noteCell(description,false);
 if(c&&!/^[A-Za-z0-9][A-Za-z0-9._/#-]{0,29}$/.test(c))throw Error('Revisa el código del proveedor o déjalo en blanco.');
 if(!/^\d{1,5}(?:\.\d{1,3})?$/.test(q)||Number(q)<=0||Number(q)>99999||!UNITS.has(unit))throw Error('Escribe una cantidad de 0.001 a 99,999.');
 if(!desc||desc.length>160)throw Error('Escribe la descripción del producto (hasta 160 caracteres).');
 return [prefix,c||'—',String(Number(q))+(unit?' '+unit:''),noteCell(desc)].join(' | ');
}
function assignedSupplierLine(supplier,values){
 const name=noteCell(supplier,false);
 if(!name||name.length>160)throw Error('Proveedor inválido.');
 const legacy=supplierLine('plomeria',values);
 return 'NV3211-NOTA | '+encodeURIComponent(name)+' | '+legacy.slice(legacy.indexOf(' | ')+3);
}
function splitSuppliers(value){
 const groups={plomeria:[],electricidad:[]},labels=new Map(),remaining=[];
 for(const line of String(value||'').split(/\r?\n/)){
  const m=line.match(/^NV3187-(PLOMERIA|ELECTRICIDAD) \| ([A-Za-z0-9][A-Za-z0-9._/#-]{0,29}|—) \| (\d{1,5}(?:\.\d{1,3})?)(?: (pzas\.|m|rollos|cajas|juegos))? \| (.{1,160})$/);
  if(!m||Number(m[3])<=0||Number(m[3])>99999){remaining.push(line);continue;}
  const key=m[1].toLowerCase(),row={code:m[2],qty:m[3]+(m[4]?' '+m[4]:''),description:m[5]};
  groups[key].push(row);
  labels.set(line,SUPPLIERS[key]+' · '+[row.code,row.qty,row.description].join(' | '));
 }
 return {groups,labels,remaining:remaining.join('\n')};
}
function formatNote({rows=[],other=[],sections=[],namedSections=[],date=noteDate(),onlyTruper=false,supplier='',providerName='',monospace=true}={}){
 if(!rows.length&&!other.length&&!sections.some(x=>x.rows.length)&&!namedSections.some(x=>x.rows.length))return '';
 const selected=onlyTruper?'Truper':noteCell(providerName,false)||SUPPLIERS[supplier];
 const parts=[selected?'PEDIDO '+selected.toLocaleUpperCase('es-MX'):'PEDIDO DE FALTANTES','Ferremateriales Navarro','Fecha: '+date];
 const table=(lines,suffix)=>{
  if(!lines.length)return;
  const width=Math.max(6,...lines.map(x=>Math.min(30,String(x.code).length))), qwidth=Math.max(5,...lines.map(x=>String(x.qty).length));
  const text=['CÓDIGO'.padEnd(width)+' | '+'CANT.'.padStart(qwidth)+' | DESCRIPCIÓN',...lines.map(({code,qty,description})=>code.padEnd(width)+' | '+String(qty).padStart(qwidth)+' | '+noteCell(displayProduct(description)))];
  parts.push('',...(suffix?[suffix]:[]),...(monospace?['```'+text.join('\n')+'```']:text));
 };
 table(rows,!selected&&(sections.some(x=>x.rows.length)||namedSections.length)?'TRUPER':'');
 for(const group of sections){if(SUPPLIERS[group.key])table(group.rows,SUPPLIERS[group.key].toLocaleUpperCase('es-MX'));}
 for(const group of namedSections)table(group.rows,noteCell(group.name).toLocaleUpperCase('es-MX'));
 if(other.length)parts.push('', 'OTRAS NOTAS (SIN CÓDIGO VERIFICADO)',...other.map(x=>'• '+noteCell(productNoteLabel(x),false)).filter(x=>x!=='• '));
 return parts.join('\n');
}
function create(rows,catalog){
 const names=new Map((catalog||[]).filter(x=>Array.isArray(x)&&typeof x[1]==='string').map(x=>[String(x[0]),x[1]]));
 const byEAN=new Map(),byCode=new Map(),byKey=new Map(),keyAliases=new Map(),barcodeAliases=new Map(),records=[];
 for(const [ean,code,key] of rows){
  if(!/^\d{12,14}$/.test(ean)||!/^\d{4,6}$/.test(code)||typeof key!=='string'||byEAN.has(ean)||byCode.has(code))throw Error('Índice de Truper inválido');
  const name=names.get(ean)||'',x={ean,code,key,name:displayProduct(name),words:nameTerms(name+' '+key)};
  byEAN.set(ean,x);add(barcodeAliases,ean.padStart(14,'0'),x);byCode.set(code,x);add(byKey,norm(key),x);add(keyAliases,compact(key),x);records.push(x);
 }
 function search(value){
  const q=norm(value);if(q.length<2)return [];
  const exact=byEAN.get(q)||byCode.get(q);if(exact)return [exact];
  if(byKey.has(q))return byKey.get(q).slice(0,8);
  const sizeOnly=/^(?:\d+\+)?\d+\/\d+$/.test(host.NAVARRO_FRACTION_SYNTAX?.(q,true)??'');
  if(!sizeOnly&&keyAliases.has(compact(q)))return keyAliases.get(compact(q)).slice(0,8);
  if(/^\d+$/.test(q))return records.filter(x=>x.code.startsWith(q)||x.ean.startsWith(q)).slice(0,8);
  const words=nameTerms(q);if(!words.length)return [];
  const has=(x,t)=>x.words.some(w=>w===t||/^[A-Z]{3,}$/.test(t)&&w.startsWith(t));
  const direct=records.filter(x=>words.every(w=>has(x,w)));
  if(direct.length||!host.NAVARRO_FUZZY_WORD)return direct.slice(0,8);
  return records.filter(x=>{const missing=words.filter(w=>!has(x,w));return missing.length===1&&/^[A-Z]{4,}$/.test(missing[0])&&x.words.some(w=>/^[A-Z]{4,}$/.test(w)&&host.NAVARRO_FUZZY_WORD(w,missing[0]));}).slice(0,8);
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
   const marked=productNote(raw), exact=marked&&Number.isInteger(Number(marked.qty))&&byEAN.get(marked.ean);
   const code=exact?.code||m?.[1];
   if(!code||!byCode.has(code)){other.push(raw);continue;}
   verified.push(raw);
   if(!descriptions.has(code))descriptions.set(code,noteCell(m?.[3]||exact?.name||marked?.name)||noteCell(byCode.get(code).key));
   const total=(sums.get(code)||0)+(exact?Number(marked.qty):Number(m[2]));sums.set(code,total);
   if(total>99999)overflow.add(code);
  }
  const order=[...sums].filter(([code])=>!overflow.has(code)).sort(([a],[b])=>Number(a)-Number(b));
  return {verified,other,order,rows:order.map(([code,qty])=>({code,qty,description:descriptions.get(code)})),overflow:[...overflow],clipboard:order.map(([c,q])=>c+'\t'+q).join('\n')};
 }
 const exact=value=>{const q=norm(value);return byEAN.get(q)||byCode.get(q)||(byKey.get(q)?.length===1?byKey.get(q)[0]:null);};
 function barcode(value){
  const q=String(value??'').trim();if(!/^\d{12,14}$/.test(q))return null;
  const aliases=barcodeAliases.get(q.padStart(14,'0'));
  return byEAN.get(q)||(aliases?.length===1?aliases[0]:null);
 }
 return {search,exact,barcode,line,classify};
}
let ready;
const load=()=>ready??=(fetch('./faltantes-truper-indice-v1.json').then(res=>{if(!res.ok)throw Error('Índice no disponible');return res.json();}).then(rows=>create(rows,host.NAVARRO_DB)).catch(e=>{ready=null;throw e;}));
const api=Object.freeze({load,formatNote,noteDate,supplierLine,splitSuppliers,productNoteLabel,assignedSupplier,assignedSupplierLine,SUPPLIERS});
if(typeof module==='object'&&module.exports)module.exports={create,formatNote,noteDate,supplierLine,splitSuppliers,productNoteLabel,assignedSupplier,assignedSupplierLine,SUPPLIERS};
else host.NAVARRO_FALTANTES_TRUPER_V3184=api;
})(typeof window==='object'?window:globalThis);
