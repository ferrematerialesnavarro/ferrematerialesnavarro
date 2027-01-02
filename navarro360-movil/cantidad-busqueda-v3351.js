/* NAVARRO 360 V3351. Cantidad explícita en una búsqueda, nunca un cobro automático. */
(function(root){
'use strict';
const plain=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const words={DOS:2,TRES:3,CUATRO:4,CINCO:5,SEIS:6,SIETE:7,OCHO:8,NUEVE:9,DIEZ:10,ONCE:11,DOCE:12,TRECE:13,CATORCE:14,QUINCE:15,DIECISEIS:16,DIECISIETE:17,DIECIOCHO:18,DIECINUEVE:19,VEINTE:20,VEINTIUNO:21,VEINTIUN:21,VEINTIUNA:21,VEINTIDOS:22,VEINTITRES:23,VEINTICUATRO:24,VEINTICINCO:25,VEINTISEIS:26,VEINTISIETE:27,VEINTIOCHO:28,VEINTINUEVE:29};
const tens={TREINTA:30,CUARENTA:40,CINCUENTA:50,SESENTA:60,SETENTA:70,OCHENTA:80,NOVENTA:90};
const units={UN:1,UNO:1,UNA:1,DOS:2,TRES:3,CUATRO:4,CINCO:5,SEIS:6,SIETE:7,OCHO:8,NUEVE:9};
// A leading measure, model, barcode, or fractional dimension is not a quantity.
const measures=/^(?:PULG(?:ADA)?S?|METROS?|MTS?|M|CENTIMETROS?|CM|MILIMETROS?|MM|KILOMETROS?|KM|KILOS?|KILOGRAMOS?|KG|GRAMOS?|GRS?|LITROS?|LTS?|ML|VOLTS?|VOLTIO[S]?|V|W|WATTS?|AWG|PSI|RPM|CALIBRE|CEDULA|MODELO|SERIE|CODIGO|GRADOS?|X)$/;
function parse(raw){
 const text=String(raw??'').trim();if(!text||text.length>180)return null;
 const parts=text.split(/\s+/);if(parts.length<2)return null;
 const a=plain(parts[0]);let qty=0,used=1;
 if(/^[1-9]\d{0,3}$/.test(a))qty=Number(a);
 else if(Object.hasOwn(words,a))qty=words[a];
 else if(Object.hasOwn(tens,a)){
  qty=tens[a];
  if(plain(parts[1])==='Y'&&Object.hasOwn(units,plain(parts[2]||''))){qty+=units[plain(parts[2])];used=3;}
 }else return null;
 if(qty<2||qty>9999)return null;
 if(['X','×'].includes(plain(parts[used]||'')))used++;
 let explicitPieces=false;
 if(/^(?:PIEZAS?|PZAS?|UNIDADES?)$/.test(plain(parts[used]||''))){
  explicitPieces=true;used++;if(plain(parts[used]||'')==='DE')used++;
 }
 let query=parts.slice(used).join(' ').trim();
 const first=plain(parts[used]||'').replace(/[.,:;]+$/,'');
 const next=plain(parts[used+1]||'');
 // "METRO DE CABLE", "KILO DE CLAVO" and "SERIE DE LUCES" are product
 // names too. Only accept these words when followed by a name, not a size.
 const namePrefix=/^(?:METRO|KILO|KILOGRAMO|LITRO|SERIE)$/.test(first)&&/^(?:DE|CABLE|CUERDA)$/.test(next);
 const unitWords={METROS:['METRO','m'],KILOS:['KILO','kg'],KILOGRAMOS:['KILO','kg'],LITROS:['LITRO','L']};
 const unit=unitWords[first];
 if(unit&&next==='DE'&&parts[used+2]&&/^\p{L}/u.test(parts[used+2])){
  const noun=parts.slice(used+2).join(' ');
  return {quantity:qty,query:unit[0]+' DE '+noun,unit:unit[1],noun};
 }
 if(!query||(!/^\p{L}/u.test(first)&&!(explicitPieces&&/^\d/.test(first)))||(measures.test(first)&&!namePrefix)||/^(?:DE|DEL|POR|PARA|Y|SOBRE|ENTRE)$/.test(first))return null;
 return {quantity:qty,query};
}
const literal=(name,raw)=>{
 const norm=s=>plain(s).replace(/\s+/g,' ').trim();
 const needle=norm(raw),hay=norm(name);
 if(!needle)return false;
 const escaped=needle.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 return new RegExp('^'+escaped+'(?:$|[^A-Z0-9])').test(hay);
};
// Use the existing cart validators and persistence; never touch stock or prices.
function add(id,quantity){
 const api=root.NAVARRO_COBRO_RAPIDO_V3079,live=root.NAVARRO_CARRITO_EN_VIVO_V66;
 if(!Number.isInteger(quantity)||quantity<2||quantity>9999||!api?.canBulk?.(id))return {ok:false,reason:'Este producto requiere capturar su importe o cantidad desde su ficha.'};
 try{
  if(api.linked?.())return api.addBulk(id,quantity);
  if(!live?.snapshot||!live?.replace)return {ok:false,reason:'El carrito todavía no está listo.'};
  const cart=live.snapshot(),next=(Number(cart[id])||0)+quantity;
  if(next>9999)return {ok:false,reason:'La cantidad total supera 9,999.'};
  return live.replace({...cart,[id]:next});
 }catch(e){return {ok:false,reason:e?.message||'No se pudo agregar la cantidad.'};}
}
const label=(quantity,unit)=>String(quantity)+(unit?' '+unit:'');
root.NAVARRO_CANTIDAD_BUSQUEDA_V3351=Object.freeze({parse,literal,add,label});
})(typeof window!=='undefined'?window:globalThis);
