// Fraction syntax is shared by the store and supplier search. It never rewrites stock IDs or prices.
const nvWordNumbers={UN:1,UNO:1,UNA:1,DOS:2,TRES:3,CUATRO:4,CINCO:5,SEIS:6,SIETE:7,OCHO:8,NUEVE:9,DIEZ:10,ONCE:11,DOCE:12,TRECE:13,CATORCE:14,QUINCE:15,DIECISEIS:16,DIECISIETE:17,DIECIOCHO:18,DIECINUEVE:19,VEINTE:20,VEINTIUNO:21,VEINTIUN:21,VEINTIDOS:22,VEINTITRES:23,VEINTICUATRO:24,VEINTICINCO:25,VEINTISEIS:26,VEINTISIETE:27,VEINTIOCHO:28,VEINTINUEVE:29,TREINTA:30,TREINTAYUNO:31};
const nvDenominators={MEDIO:2,MEDIA:2,TERCIO:3,CUARTO:4,QUINTO:5,SEXTO:6,SEPTIMO:7,OCTAVO:8,NOVENO:9,DECIMO:10,ONCEAVO:11,DOCEAVO:12,TRECEAVO:13,CATORCEAVO:14,QUINCEAVO:15,DIECISEISAVO:16,DIECISIEISAVO:16,DIECIOCHOAVO:18,VEINTEAVO:20,VEINTICUATROAVO:24,TREINTAYDOSAVO:32,SESENTAYCUATROAVO:64};
const nvGlyphs={'½':'1/2','⅓':'1/3','⅔':'2/3','¼':'1/4','¾':'3/4','⅕':'1/5','⅖':'2/5','⅗':'3/5','⅘':'4/5','⅙':'1/6','⅚':'5/6','⅐':'1/7','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8','⅑':'1/9','⅒':'1/10'};
const nvPlain=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const nvNumber=x=>/^\d{1,3}$/.test(x)?Number(x):nvWordNumbers[nvPlain(x)];
function navarroOneEdit(a,b){
 if(a===b)return true;
 if(Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){
  const diff=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i]){diff.push(i);if(diff.length>2)return false;}
  return diff.length===1||(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]);
 }
 const [x,y]=a.length<b.length?[a,b]:[b,a];let i=0;
 while(i<x.length&&x[i]===y[i])i++;
 return x.slice(i)===y.slice(i+1);
}
const nvNumberPattern=Object.keys(nvWordNumbers).sort((a,b)=>b.length-a.length).map(x=>x.replace(/I/g,'[IÍ]').replace(/O/g,'[OÓ]').replace(/E/g,'[EÉ]')).join('|');
const nvFractionWords=new RegExp('\\b(\\d{1,3}|'+nvNumberPattern+')\\s+(TREINTA\\s+Y\\s+DOSAVOS?|SESENTA\\s+Y\\s+CUATROAVOS?|[\\p{L}]+)\\b(?!\\s+(?:DE\\s+)?(?:VUELTA|GIRO|CA[NÑ]A|LUNA|CARA|LABOR|CARTULINA)\\b)','giu');
function nvDenominator(word,fuzzy){
 const key=nvPlain(word).replace(/\s+/g,'').replace(/S$/,'').replace(/A$/,'O');
 if(nvDenominators[key])return nvDenominators[key];
 if(!fuzzy||key.length<5)return 0;
 const possibilities=new Set(Object.keys(nvDenominators).filter(x=>x.length>=5&&navarroOneEdit(x,key)).map(x=>nvDenominators[x]));
 return possibilities.size===1?[...possibilities][0]:0;
}
// The older FOSET plumbing labels encode inch fractions without separators.
function nvCompactPlumbing(value){
 const original=String(value??''), text=nvPlain(original);
 if(!/\b(?:PVC|CPVC|PPR|HIDRAULIC[OA]S?)\b/.test(text)||!/\b(?:CODO|COPLE|COPLA|TEE|TAPON|ADAPTADOR|VALVULA|REDUCCION|CONECTOR|UNION|NIPLE|TUBO)\b/.test(text)||!/\b(?:FOSET|FOSSET)\b/.test(text))return original;
 const existing={'12':'1/2','34':'3/4','114':'1 y 1/4','112':'1 y 1/2','212':'2 y 1/2'};
 return original.replace(/\b(12|34|114|112|212)(?=\s|PARA\b|$)/gi,(m,n,at)=>{
  const before=nvPlain(original.slice(0,at)),after=nvPlain(original.slice(at+m.length));
  if(/\b(?:CEDULA|CALIBRE|CLASE|SERIE|MODELO|CODIGO|GRADOS?|PRESION|DIAMETRO\s+EXTERIOR)\s*$/.test(before)||/^\s*(?:MM|CM|MTS?|METROS?|KG|LBS?|PSI|GRADOS?|°|PULGADAS?)\b/.test(after))return m;
  return existing[n];
 });
}
function navarroFractionSyntax(value,search=false){
 let s=nvCompactPlumbing(value);
 if(!search&&!/[0-9½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]|\b(?:MEDI[AO]|MITAD|CUARTOS?|OCTAVOS?|TERCIOS?|QUINTOS?|SEXTOS?|SEPTIMOS?|N[oO]VENOS?|D[ÉE]CIMOS?|[\p{L}]+AVOS?)\b/iu.test(s))return s;
 s=s.replace(/(\d)?([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒])/g,(_,n,f)=>(n?n+' y ':'')+nvGlyphs[f]);
 const proper=(a,b)=>Number(a)>0&&Number(a)<Number(b);
 const toWords=nvFractionWords;
 s=s.replace(toWords,(m,a,b)=>{
  const num=nvNumber(a);if(!num)return m;
  const den=nvDenominator(b,search);
  return den&&proper(num,den)?num+'/'+den:m;
 });
 if(search){
  s=s.replace(/\b(MEIDA|MEDAI|MDEIA)\b(?=\s*(?:$|\b(?:PULGADAS?|METROS?|LITROS?|KILOS?|TRUPER|DICA|HERMEX|URREA)\b))/gi,'MEDIA');
  s=s.replace(/\b(\d{1,2}|UN[OA]?|DOS|TRES|CUATRO|CINCO|SEIS)\s+Y\s+(?:MEDIA|MEDIO|MITAD)\b/gi,(m,a)=>nvNumber(a)+' y 1/2');
  s=s.replace(/\b(\d{1,3}|[\p{L}]+)\s+(?:SOBRE|ENTRE)\s+(\d{1,3}|[\p{L}]+)\b/giu,(m,a,b)=>{
   const num=nvNumber(a),den=nvNumber(b);return proper(num,den)?num+'/'+den:m;
  });
  s=s.replace(/\b(MEDI[AO]|MITAD)\b(?!\s+(?:CA[NÑ]A|LUNA|CARA|LABOR|VUELTA|CARTULINA|PUNTO|BA[NÑ]O)\b)(?=\s*(?:$|\b(?:PULGADAS?|METROS?|LITROS?|KILOS?|TRUPER|DICA|HERMEX|URREA|A|X)\b))/gi,'1/2');
 }
 const mixedWords=new RegExp('\\b('+nvNumberPattern+')\\s+Y\\s+(?=\\d{1,3}\\s*[/⁄–-]\\s*\\d)','giu');
 s=s.replace(mixedWords,(_,w)=>nvNumber(w)+' y ');
 const mark=search?'/':'-';
 const tail=/(?:^|[\s(,;:=×]|(?<=\d)[Xx])(\d{1,2})(?:\s+Y\s+|\s+|\s*[-–]\s*)(\d{1,3})(\s*[/⁄–-]\s*)(\d{1,3})(?![\p{L}\d/._+-]|\s*\/\s*\d)(?:\s*(?:[´'′]{2}|["″”]))?/giu;
 // Turn mixed measures into one lookup token, but keep literal series / model numbers.
 const protectedAt=(all,at,m,after)=>/\b(?:MODELO|SERIE|CODIGO|CLAVE|FOLIO|LOTE|RANGO|CALIBRE|AWG|CEDULA|RELACION|MEZCLA|PROPORCION)\s*[:#]?\s*$/i.test(nvPlain(all.slice(Math.max(0,at-40),at+(m[0]&&/\s/.test(m[0])?1:0))))||
   /^\s*(?:V|VOLTS?|W|WATTS?|PSI|AMPERES?|AWG|RPM|Hz)\b/i.test(after);
 const mixPrefix=/^[^0-9]/;
 s=s.replace(tail,(m,w,a,sep,b,at,all)=>{
  const end=all.slice(at+m.length);
  if(!proper(a,b)||protectedAt(all,at,m,end)||Number(w)<1||(!search&&!/[\/⁄]/.test(sep)&&/^\s*\d+[-–]\d+[-–]/.test(m)))return m;
  // A numeric digit joined to a previous punctuation-marked model is not a new measure.
  const before=all.slice(0,at);if(/\d[-–]\s*$/.test(before))return m;
  const pre=mixPrefix.test(m)?m[0]:'';
  return pre+w+(search?'+':' y ')+Number(a)+mark+Number(b);
 });
 s=s.replace(/(^|[\s(,;:=×]|(?<=\d)[Xx])(\d{1,3})\s*[/⁄–-]\s*(\d{1,3})(?=$|[\s,;:).´'′"″”]|[xX×](?=\s*\d))(?!\s*[\/–-]\s*\d)(?:\s*(?:[´'′]{2}|["″”]))?/gu,
 (m,pre,a,b,at,all)=>{
  if(!proper(a,b)||protectedAt(all,at,m,all.slice(at+m.length))||/[\/_.-]\s*$/.test(all.slice(0,at)))return m;
  return pre+Number(a)+mark+Number(b);
 });
 return s;
}
function navarroLegacyMeasureName(value){
 const original=String(value??'');
 const diameter=/\b(?:AGUA|BALERO|BISAGRA|BROCA|CAMPANA|CINTA|CONDUIT|CLAVO|CODO|CONECTOR(?:ES)?|CONEXI[OÓ]N|COPLE|CPVC|CRUZ|DICA|FLEXIDUCTO|GALVANIZAD[OA]|GAS|HIDR[AÁ]ULIC[OA]|LLAVE|MANGUERA|MEZCLADORA|NIPLE|NUDO|PICHANCHA|POLIDUCTO|POLIMEX|PPR|PVC|REDUCCI[OÓ]N|ROSCA|TAP[OÓ]N|TEE|TUBO|TUERCA|URREA|V[AÁ]LVULA|VARILLA|YEE)\b/i.test(original);
 const word={UN:1,UNO:1,UNA:1,DOS:2,TRES:3,CUATRO:4,CINCO:5,SEIS:6,SIETE:7,OCHO:8,NUEVE:9,DIEZ:10};
 const n=x=>word[x.toUpperCase()]??x;
 // inch suffixes only; a single apostrophe can indicate feet outside a known context.
 let s=original.replace(/(^|[\s(,x×])((?:\d{1,3}|UN[OA]?|DOS|TRES|CUATRO|CINCO|SEIS|SIETE|OCHO|NUEVE|DIEZ))(?:\s+(PULGADAS?|PULG\.?|METROS?|LITROS?|KILOS?)|\s*(?:[´'′]{1,2}|["″”]))?\s+Y\s+(?:MEDIA|MEDIO)(?:\s+(PULGADAS?|PULG\.?|METROS?|LITROS?|KILOS?))?(?![\p{L}\d])/giu,
 (_,pre,num,before,after)=>{const unit=before||after||'';return pre+n(num)+' y 1/2'+(unit&&!/^PULG/i.test(unit)?' '+unit:'');});
 s=s.replace(/(^|[\s(,x×])(\d{1,3})(?:\s*PULGADAS?|\s*[´'′]{1,2}|\s*["″”])?\s+(?:(?:Y\s+)?(?:UN|UNO|UNA|1)\s+CUARTO|MEDIA)(?:\s+PULGADAS?)?\b(?!\s+(?:DE\s+)?(?:VUELTA|GIRO)\b)/gi,(m,pre,x)=>diameter||/^PIJAS?\b/i.test(original)?pre+x+' y '+(/CUARTO/i.test(m)?'1/4':'1/2'):m);
 s=s.replace(/\b(?:TRES|3)\s+CUARTOS(?:\s+DE\s+PULGADA|\s+PULGADAS?)?\b/gi,'3/4')
    .replace(/\b(?:CINCO|5)\s+OCTAVOS\b/gi,'5/8').replace(/\b(?:TRES|3)\s+OCTAVOS\b/gi,'3/8').replace(/\b(?:SIETE|7)\s+OCTAVOS\b/gi,'7/8')
    .replace(/\b(?:UN[OA]?|1)\s+CUARTO(?=\s+(?:DE\s+)?PULGADAS?\b)/gi,'1/4')
    .replace(/\b(?:MEDIO|MEDIA|MITAD)\s+(?:DE\s+)?PULGADAS?\b/gi,'1/2')
    .replace(/\b(?:MEDIO|MEDIA)\s+(METROS?|LITROS?|KILOS?|CABALLO)\b/gi,'1/2 $1')
    .replace(/(^|[\s(,])((?:UN[OA]?|DOS|TRES|CUATRO|CINCO|SEIS|SIETE|OCHO|NUEVE|DIEZ))\s+PULGADAS?\b/gi,(_,pre,x)=>pre+n(x)+'´´')
    .replace(/(\d+(?:[.,]\d+)?)\s+(?:DE\s+)?PULGADAS?\b/gi,(m,x,at,all)=>/\/\s*$/.test(all.slice(0,at))||/\by\s+\d+\/$/i.test(all.slice(0,at))?x:x+'´´')
    .replace(/\b(\d+)\s*\/\s*(\d+)\s*(?:["″”]|[´'′]{2})/g,'$1/$2')
    .replace(/(\d)(?:["″”]|[´'′]{2})/g,'$1´´');
 if(diameter){
   s=s.replace(/\b(?:UN[OA]?|1)\s+(?:CUARTO|OCTAVO)(?!\s+(?:DE\s+)?(?:VUELTA|GIRO)\b)\b/gi,m=>/CUARTO/i.test(m)?'1/4':'1/8');
   s=s.replace(/\bMEDIA\b(?=\s*(?:$|[,(]|\b(?:POR|A|X|URREA|DICA|ROTOPLAST|SOLVEX|GALVANIZADO|POLIMEX|MANGUERA|BY[P]|VUELTA COMPLETA)\b))(?!\s+(?:CA[NÑ]A|LUNA|CARA|LABOR|CARTULINA)\b)/gi,'1/2');
   s=s.replace(/\b(\d{1,2})´(?![´\d])(?=\s|[,)]|$)/g,'$1´´');
 }
 if(/^(?:BROCHAS?|PIJAS?|CLAVOS?|MEZCLADORAS?|PICHANCHAS?|LLAVES?|NIPLES?)/i.test(original)){
   s=s.replace(/(\d{1,2})´(?![´\d])(?=\s|[,)]|$)/g,'$1´´');
   s=s.replace(/\bDE MEDIA(?=\s|$)/gi,(m,at,all)=>/\b(?:CA[NÑ]A|LUNA|CARA|LABOR|VUELTA)\b/i.test(all.slice(at+m.length).trim().split(/\s+/,1)[0])?m:'DE 1/2');
 }
 return s===original?s:s.replace(/(\b(?:HIDR[AÁ]ULIC[OA]|CPVC|PVC|PPR))(?=\d)/gi,'$1 ').replace(/\s{2,}/g,' ');
}
// Pure name display: reuse the formatted value instead of repeating dozens of regexes per card.
const nv3322Names=new Map();
function navarroMeasureName(value){
 const key=String(value??'');if(nv3322Names.has(key))return nv3322Names.get(key);
 const output=navarroFractionSyntax(navarroLegacyMeasureName(key));
 if(nv3322Names.size<24000)nv3322Names.set(key,output);
 return output;
}
window.NAVARRO_FORMAT_MEDIDA=navarroMeasureName;
window.NAVARRO_FRACTION_SYNTAX=navarroFractionSyntax;
window.NAVARRO_FUZZY_WORD=navarroOneEdit;
// Alias exclusivamente de consulta, no se cambian nombres, códigos ni el micrófono.
function navarroTeeQuery(raw){
 const original=String(raw??''),plain=nvPlain(original).trim().replace(/\s+/g,' ');
 if(!plain||!/[Tt]/.test(plain))return original;
 let q=plain,changed=false;
 // TPR es el atajo elegido por el negocio para TEE PPR; no cambia material TPR de mangos/herramientas.
 const prefix=/^(?:(?:BUSCO|NECESITO|QUIERO|BUSCAR|DAME|TIENES|HAY)\s+)?(?:(?:UN[OA]?|LA|EL|LAS|LOS)\s+)?/;
 const plumbing=/\b(?:PVC|CPVC|PPR|PEX|ABS|HIDRAULIC[OA]S?|GALVANIZAD[OA]S?|COBRE|POLIMEX|POLIDUCTO|TERM[OA]FUSION|TERMO\s*FUSION|SANITARI[OA]S?|CONEXION(?:ES)?|ROSCAD[OA]S?|LIS[OA]S?|MACHO|HEMBRA|CENTRO|LATERAL|REDUCCION(?:ES)?|REDUCID[OA]S?|PULGADAS?|FOSET|FOSSET|DICA|URREA)\b/;
 const measure=/(?:^|\s)(?:\d{1,3}(?:[\s/\-][0-9]{1,3})?|MEDI[AO]|MITAD|UN[OA]?|DOS|TRES|CUATRO|CINCO|SEIS|SIETE|OCHO|NUEVE|DIEZ|CUARTOS?|OCTAVOS?)(?=\s|$|[”"´'])|[½¼¾]/;
 const unrelated=/\b(?:MANGO|EMPUÑADURA|EMPU[NÑ]ADURA|CAUCHO|GOMA|SUELA|GUANTE|MARTILLO|PINZAS?|DESARMADOR|CABLE|TORNILLOS?|PIJAS?|LENTES|LLAVE\s+T|TUBERIA\s+TPR)\b/;
 const atStart=q.slice(q.match(prefix)?.[0].length||0);
 if(!unrelated.test(q)){
  const replaceStart=(rx,to)=>{
   const m=atStart.match(rx);if(!m)return;
   const rest=atStart.slice(m[0].length).trim();
   if(!rest||plumbing.test(rest)||measure.test(rest)||/^(?:DE\s+)?(?:FOSET|TRUPER|DICA|URREA)\b/.test(rest)){
     // Remove spoken request fillers only when the connection shorthand is unambiguous.
     q=to+(rest?' '+rest:'');changed=true;
   }
  };
  if(/^(?:TPR|T\s+P\s+R)\b/.test(atStart))replaceStart(/^(?:TPR|T\s+P\s+R)\b/,'TEE PPR');
  else if(/^(?:T|TE|TI|TES|TEES)\b/.test(atStart))replaceStart(/^(?:T|TE|TI|TES|TEES)\b/,'TEE');
  else if(plumbing.test(q)&&/\b(?:T|TE|TI|TES)(?=\s|$)/.test(q)){
   // Material followed by connection shorthand, or "conexión en T"; never replace inside words.
   q=q.replace(/\b(?:T|TE|TI|TES)\b(?=\s|$)/,(m,offset)=>{
    const left=q.slice(0,offset),right=q.slice(offset+m.length);
    if(plumbing.test(left)&&(measure.test(right)||!right.trim()||plumbing.test(right))||
       /\bCONEXION(?:ES)?\s+(?:EN\s+|TIPO\s+)?$/.test(left)){changed=true;return 'TEE';}
    return m;
   });
  }
 }
 if(/\bTEE\b/.test(q)){
   const size=q.replace(/\bMEDIA\b(?!\s+(?:VUELTA|CANA|LUNA|CARA)\b)/g,'1/2').replace(/\b(?:TERMO\s+FUSION|TERMOFUSION)\b/g,'PPR');
   // TERMOFUSION is PPR in this catalogue; do not introduce duplicates in the actual token set.
   if(size!==q){q=size;changed=true;}
 }
 return changed?q:original;
}
/* NAVARRO 360 — Buscador completo V4, 09-nov-2026.
   Consulta solamente la copia de NAVARRO_DB; no altera precios, carrito, escáner ni SIFO.
   Por nombre: primero artículos ajenos al Grupo Truper, después artículos relacionados
   del Grupo Truper. Por código: mantiene la búsqueda exacta del sistema existente.
*/
(function () {
  'use strict';
  const STOP = new Set('DE DEL LA LAS EL LOS LO UN UNA UNO Y CON PARA POR EN AL A LAS LOS GRADO GRADOS PULGADA PULGADAS PULG CALIBRE GRANO NUMERO NO'.split(' '));
  const WORD_NUMBERS = {CERO:'0',UNO:'1',UNA:'1',UN:'1',DOS:'2',TRES:'3',CUATRO:'4',CINCO:'5',SEIS:'6',SIETE:'7',OCHO:'8',NUEVE:'9',DIEZ:'10',DOCE:'12',CATORCE:'14',DIECISEIS:'16',DIECIOCHO:'18',VEINTE:'20',VEINTIDOS:'22',VEINTICUATRO:'24',TREINTA:'30',CUARENTA:'40',NOVENTA:'90'};
  // Las fracciones se convierten antes de separar palabras y números.
  // Solo interpretar medidas compactas en familias inequívocas de conexiones.
  // En herramientas, códigos, tornillos y calibres, 12 sigue siendo 12.
  function normalize(s,fromCatalog=false) {
    return navarroFractionSyntax(navarroLegacyMeasureName(s),true).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
      .replace(/(\d)([A-Z])/g,'$1 $2').replace(/([A-Z])(\d)/g,'$1 $2')
      .replace(/(\d)[.,](?=\d)/g,'$1.')
      .replace(/[^A-Z0-9/.+]+/g,' ').trim().replace(/\s+/g,' ')
      .replace(/(^|[^0-9])\./g,'$1 ').replace(/\.(?!\d)/g,' ').trim().replace(/\s+/g,' ')
      .replace(/\b([1-9]|1[0-2])\s+([1-9]\d*\/[1-9]\d*)\b/g,(all,whole,frac)=>{
        const [num,den]=frac.split('/').map(Number);
        return num<den?whole+'+'+frac:all;
      });
  }
  function root(w) {
    w = WORD_NUMBERS[w] || w;
    if (w === 'FOSET') return 'FOSSET';
    if (w === 'DUPLES' || w === 'DUPEX') return 'DUPLEX';
    if (w === 'HIDRAULICA' || w === 'HIDRAULICAS' || w === 'HIDRAULICOS') return 'HIDRAULICO';
    if (w === 'COPLE' || w === 'COPLES' || w === 'COPLA' || w === 'COPLAS') return 'COPLE';
    if (w === 'TEE' || w === 'TEES') return 'TEE';
    if (w==='ROSCA' || w==='ROSCADO' || w==='ROSCADA' || w==='ROSCADOS' || w==='ROSCADAS' || w==='ROSCABLE' || w==='ROSCABLES') return 'ROSCADO';
    if (w==='REDUCCIONES') return 'REDUCCION';
    if (w==='CONEXIONES') return 'CONEXION';
    if (['BLANCA','NEGRA','ROJA','AMARILLA','MORADA'].includes(w)) return w.slice(0,-1)+'O';
    if (w==='ADAPTADORES') return 'ADAPTADOR';
    if (w==='CONECTORES') return 'CONECTOR';
    if (w==='TAPONES') return 'TAPON';
    if (/^[A-Z]{4,}S$/.test(w) && !/^(TRES|GRIS|PLUS)$/.test(w)) return w.slice(0,-1);
    return w;
  }
  // Equivalencias de escritura, aplicadas tanto al índice como a la consulta.
  // Pega piso y pega azulejo son familias distintas; no se fusionan sus códigos.
  function commercialTerms(s){
    return s
      // Variantes ortográficas inequívocas de una misma familia, incluso separadas.
      .replace(/\bPI(?:C|K)A\s*PORT(?:E(?:S)?)?\b/g,'PICAPORTE')
      .replace(/\b(?:PEGA\s*(?:DE\s+|PARA\s+)?|PEGAMENTO\s+(?:DE\s+|PARA\s+)?|ADHESIVO\s+(?:DE\s+|PARA\s+)?)(?:AZULEJOS?|ZULEJOS?)\b/g,'PEGAZULEJO')
      .replace(/\bPEGAZULEJOS?\b/g,'PEGAZULEJO')
      .replace(/\b(?:PEGA\s*(?:DE\s+|PARA\s+)?|PEGAMENTO\s+(?:DE\s+|PARA\s+)?|ADHESIVO\s+(?:DE\s+|PARA\s+)?)(?:PISOS?)\b/g,'PEGAPISO')
      .replace(/\bPEGAPISOS?\b/g,'PEGAPISO')
      .replace(/\bCINTA\s+(?:DE\s+|PARA\s+)?AISLAR\b|\bCINTA\s+AISLANTES?\b/g,'CINTA AISLAR')
      .replace(/\bCINTA\s+(?:DE\s+)?TEFLON\b/g,'TEFLON');
  }
  function tokens(s,fromCatalog=false) {
    return commercialTerms(normalize(s,fromCatalog)).split(' ').filter(Boolean).filter(w => !STOP.has(w)).map(root);
  }
  const catalog = Array.isArray(window.NAVARRO_DB) ? window.NAVARRO_DB : [];
  const approved = window.NAVARRO_BUSCADOR_GENERICO;
  const verified = approved && approved.expected === 2189 && approved.loaded === 2189 && typeof approved.isApproved === 'function';
  const tokenIndex = new Map();
  const rows = [], indexedNames = new Map();
  for (const product of catalog) {
    const id=String(product[0]), name=String(product[1]);
    if (!/^\d{5,}$/.test(id)) continue;
    const normalized=normalize(name,true),tk=commercialTerms(normalized).split(' ').filter(Boolean).filter(w=>!STOP.has(w)).map(root),wordSet=new Set(tk),pos=rows.length;
    const row={id,name,tk,wordSet,flat:tk.join(' '),normalized,generic:!!(verified&&approved.isApproved(id,name))};rows.push(row);indexedNames.set(id,name);
    for (const token of wordSet) {
      let set=tokenIndex.get(token);
      if (!set) tokenIndex.set(token,set=new Set());
      set.add(pos);
    }
  }
  const vocabulary = [...tokenIndex.keys()];
  // Índice de prefijos: evita recorrer todo el vocabulario en cada pulsación.
  const prefixBuckets = new Map();
  for (const word of vocabulary) {
    const key=word.slice(0,2);
    if (!prefixBuckets.has(key)) prefixBuckets.set(key,[]);
    prefixBuckets.get(key).push(word);
  }
  const prefixCache = new Map();
  function findToken(token) {
    if (prefixCache.has(token)) return prefixCache.get(token);
    const found = new Set(tokenIndex.get(token) || []);
    // Sólo abreviaturas de texto; jamás aproximar un número, calibre, medida o material corto.
    if (token.length >= 3 && /^[A-Z]+$/.test(token) && !protectedTerms.has(token)) {
      for (const word of (prefixBuckets.get(token.slice(0,2))||[])) {
        if (word !== token && word.startsWith(token)) {
          for (const n of tokenIndex.get(word)) found.add(n);
        }
      }
    }
    if (prefixCache.size > 150) prefixCache.clear();
    prefixCache.set(token,found);
    return found;
  }
  // Corrección ortográfica contextual V3115: no aproximar códigos, medidas, siglas ni marcas.
  const protectedTerms=new Set(['PVC','CPVC','PPR','PEX','ABS','HDPE','PEAD','POLIMEX','TRUPER','PRETUL','FOSET','FOSSET','HERMEX','VOLTECK','FIERO','KLINTEK','EXPERT','ULTRACRAFT','CEMEX','DICA','URREA','COFLEX','SURTEK','FERMANY','BOSCH','DEWALT','MAKITA','IUSA','BTICINO','TOLTECA','CALIDRA','PERDURA','VIVIENDERO','CALI','NPT','PSI','AWG','MDF','MCA','ACERO','COBRE','LATON','GALVANIZADO']);
  const fuzzyCache=new Map(),fuzzyBuckets=new Map();
  const eligible=w=>/^[A-Z]{4,24}$/.test(w)&&!protectedTerms.has(w);
  for(const word of vocabulary){
    if(!eligible(word))continue;
    if(!fuzzyBuckets.has(word.length))fuzzyBuckets.set(word.length,[]);
    fuzzyBuckets.get(word.length).push(word);
  }
  function oneEdit(a,b){
    if(a===b)return true;
    if(Math.abs(a.length-b.length)>1)return false;
    if(a.length===b.length){
      let first=-1,second=-1;for(let i=0;i<a.length;i++)if(a[i]!==b[i]){if(first<0)first=i;else if(second<0)second=i;else return false;}
      return second<0||second===first+1&&a[first]===b[second]&&a[second]===b[first];
    }
    const short=a.length<b.length?a:b,long=a.length<b.length?b:a;
    let i=0;while(i<short.length&&short[i]===long[i])i++;
    return short.slice(i)===long.slice(i+1);
  }
  function editDistance(a,b){
    if(a===b)return 0;if(oneEdit(a,b))return 1;
    if(a.length<8||Math.abs(a.length-b.length)>2)return 3;
    let prev2=null,prev=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      const next=[i];for(let j=1;j<=b.length;j++){
        next[j]=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
        if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])next[j]=Math.min(next[j],prev2[j-2]+1);
      }prev2=prev;prev=next;
    }return prev[b.length];
  }
  function fuzzyWords(token){
    if(fuzzyCache.has(token))return fuzzyCache.get(token);
    if(!eligible(token))return [];
    const words=[];
    for(let n=token.length-1;n<=token.length+1;n++)for(const word of fuzzyBuckets.get(n)||[]){
      if(word!==token&&oneEdit(token,word))words.push({word,d:1});
    }
    if(fuzzyCache.size>=100)fuzzyCache.clear();
    fuzzyCache.set(token,words);return words;
  }
  function tokenMatches(row,t){return row.wordSet.has(t)||(/^[A-Z]{3,}$/.test(t)&&!protectedTerms.has(t)&&row.tk.some(w=>w.startsWith(t)))}
  function matching(groups,dictionary){
    if(!groups.length||groups.some(g=>!g.size))return [];
    const sorted=[...groups].sort((a,b)=>a.size-b.size);
    const selected=[];
    for(const i of sorted[0]){
      if(sorted.some(set=>!set.has(i)))continue;
      const row=rows[i],current=dictionary.get(row.id);
      if(current&&current.name===row.name)selected.push(row);
    }
    return selected;
  }
  // V3116: recuperar coincidencias parciales solo si falla la búsqueda completa.
  // Nunca descartar especificaciones explícitas: códigos, números, materiales, colores, marcas,
  // unidades, ángulos, tipo de conexión y familias inequívocas de producto.
  const mandatoryWords=new Set([...protectedTerms,...'HIDRAULICO SANITARIO CEDULA ROSCADO LISO MACHO HEMBRA CENTRO LATERAL INTERIOR EXTERIOR BLANCO NEGRO ROJO AMARILLO MORADO NARANJA AZUL VERDE GRIS CAFE ROSA TRANSPARENTE KILO KG G GR GRAMO L LT LITRO ML M METRO MT CM MM PZ PIEZA SACO BULTO TRAMO X CODO TEE COPLE TAPON TUBO VALVULA REDUCCION NIPLE ADAPTADOR CEMENTO ESMALTE PINTURA PEGAMENTO PEGAPISO PEGAZULEJO BROCA TORNILLO CLAVO VARILLA CABLE CONTACTO INTERRUPTOR'.split(' ')]);
  const filler=new Set('QUIERO NECESITO BUSCO BUSCAR TIENE TIENEN TIENES HAY PRECIO CUANTO CUESTA COSTO FAVOR PORFA PORFAVOR ALGUN ALGUNA ALGUNO ARTICULO PRODUCTO MATERIAL MOSTRAR DAME VENDEN DISPONIBLE EXTRA MAS'.split(' '));
  const mustKeep=t=>mandatoryWords.has(t)||!/^[A-Z]+$/.test(t)||[...mandatoryWords].some(w=>w!==t&&oneEdit(w,t));
  function partialMatches(tk,groups,fresh,dictionary){
    if(tk.length<2||tk.length>12)return [];
    const required=tk.map((t,i)=>mustKeep(t)?i:-1).filter(i=>i>=0);
    const optional=tk.map((t,i)=>!mustKeep(t)?i:-1).filter(i=>i>=0);
    if(!optional.length)return [];
    const best=[];
    let coverage=0;
    const consider=row=>{
      if(required.some(i=>!tokenMatches(row,tk[i])))return;
      const missed=optional.filter(i=>!tokenMatches(row,tk[i]));
      if(!missed.length||missed.length>2)return;
      const matched=tk.length-missed.length;
      if(matched<Math.ceil(tk.length/2))return;
      const words=tk.filter((t,i)=>!missed.includes(i)&&/^[A-Z]{3,}$/.test(t)&&!filler.has(t));
      // Evitar resultados basados únicamente en una medida, color o palabra de relleno.
      const anchors=words.filter(t=>!protectedTerms.has(t)&&!['BLANCO','NEGRO','ROJO','AMARILLO','MORADO','NARANJA','AZUL','VERDE','GRIS','CAFE','ROSA','TRANSPARENTE','HIDRAULICO','SANITARIO','ROSCADO','LISO','MACHO','HEMBRA','CENTRO','LATERAL','KILO','LITRO','METRO','PIEZA','SACO','BULTO','TRAMO'].includes(t));
      if(!anchors.length)return;
      // Con una sola palabra útil, aceptar ruido inequívoco o un término desconocido;
      // no convertir una búsqueda de dos productos distintos en una coincidencia arbitraria.
      if(matched===1&&missed.some(i=>!filler.has(tk[i])))return;
      if(matched<coverage)return;
      if(matched>coverage){coverage=matched;best.length=0;}
      best.push({...row,partialMissing:missed.map(i=>tk[i]),partialTokens:tk.filter((_,i)=>!missed.includes(i))});
    };
    // Recorrer candidatos indexados; si hay condiciones obligatorias, empezar por la más selectiva.
    const pool=required.length?[...groups[required.reduce((a,i)=>groups[i].size<groups[a].size?i:a,required[0])]]:new Set(groups.flatMap(g=>[...g]));
    for(const i of pool){const row=rows[i],p=dictionary.get(row.id);if(p?.name===row.name)consider(row);}
    for(const row of fresh)consider(row);
    return best;
  }
  let lastCorrection='',lastAlternatives=[],lastPartial=false;
  const nameOrder=new Intl.Collator('es',{numeric:true});
  function score(row,q) {
    let value=0;
    for (const token of q.tk) value+=row.wordSet.has(token)?18:4;
    const flat=row.flat, phrase=q.phrase;
    if (flat===phrase) value+=250;
    else if (flat.startsWith(phrase+' '))value+=100;
    else if (flat.includes(phrase))value+=60;
    if (row.normalized===q.normalized)value+=90;
    if (row.generic)value+=3;
    if(q.tk.includes('CEMENTO')&&q.tk.includes('GRIS')&&!q.tk.some(t=>['KILO','KG','SACO','BULTO','TONELADA'].includes(t)||/\d/.test(t))&&row.wordSet.has('SACO'))value+=160;
    if(q.tk.includes('CODO')&&!q.tk.some(t=>['45','90','22','60'].includes(t))&&row.wordSet.has('90'))value+=120;
    value+=Math.max(0,18-Math.max(0,row.tk.length-q.tk.length));
    return value;
  }
  // Semantic pair ordering only for measured screws/self-tappers. Never infer a missing size.
  const nvFastPrefix=/^(?:(?:BOLSA|CAJA|BLISTER|PAQUETE|JUEGO)\s+(?:CON\s+|DE\s+)?\d+\s+)?(TORNILLOS?|PIJAS?|RONDANAS?|ARANDELAS?|TUERCAS?)\b/;
  const nvFastFamilies=['TORNILLO','PIJA','RONDANA','TUERCA'];
  const nvFastBrand=/\b(?:TRUPER|PRETUL|FOSET|HERMEX|VOLTECK|FIERO|KLINTEK|ULTRACRAFT|EXPERT)\b/;
  const nvFastIgnored=/(?:^|\s)(?:MODELO|SERIE|CLAVE|CODIGO|FOLIO)\s*$/;
  const nvFastUnits=/(?:\s*(MM|CM|MILIMETROS?|CENTIMETROS?|PULGADAS?|PULGS?\.?|INCH|IN\b|[´'′]+|["″”]))?(?![\d/.+-]|[A-WYZ])/;
  const nvFastNumber=/(?:M\s*\d+(?:[.,]\d+)?|\d+(?:\s*(?:\+|Y|-)\s*|\s+)\d+\s*[/⁄–-]\s*\d+|\d+\s*[/⁄–-]\s*\d+|\d+(?:[.,]\d+)?)/;
  const nvFastDimension=new RegExp('^('+nvFastNumber.source+')'+nvFastUnits.source,'i');
  function fastDimension(s){
    const hit=s.match(nvFastDimension);
    if(!hit)return null;
    let n=hit[1].trim().replace(/[,]/g,'.');
    let unit=hit[2]||'';
    if(/^M/i.test(n)){unit='MM';n=n.replace(/^M\s*/i,'');}
    let value=Number(n),fraction=false;
    const mixed=n.match(/^(\d+)(?:\s*(?:Y|\+|-)\s*|\s+)(\d+)\s*[/⁄–-]\s*(\d+)$/);
    const frac=n.match(/^(\d+)\s*[/⁄–-]\s*(\d+)$/);
    if(mixed||frac){
      const [w,x,y]=mixed?mixed.slice(1).map(Number):[0,...frac.slice(1).map(Number)];
      if(!y||!x||x>=y)return null;
      value=w+x/y;fraction=true;
    }
    if(!Number.isFinite(value)||value<=0)return null;
    const units=/^(?:MM|MILIMETROS?)$/.test(unit)?'mm':/^(?:CM|CENTIMETROS?)$/.test(unit)?'cm':unit?'in':'';
    return {used:hit[0].length,value,units,fraction};
  }
  function fastText(raw){
    const separated=String(raw??'').replace(/(?<=\d)[X×✕](?=\s*(?:M?\d|[¼½¾⅛⅜⅝⅞]|MEDIA\b))/gi,' X ');
    const safeWords=separated
      .replace(/(\bX\s+)MEDIA(?=\b\s*(?:EL |POR |$))/gi,(_,head)=>head+'1/2')
      .replace(/\b(\d+)\s+(?:Y\s+)?(UN[OA]?|TRES|[13])\s+CUARTOS?\b/gi,(_,whole,num)=>whole+'+'+(nvNumber(num)||1)+'/4')
      .replace(/\b(CUATRO|CINCO|SEIS|SIETE|OCHO|NUEVE|DIEZ|DOCE|CATORCE|DIECISEIS)\s*(?=X(?:\s|\d|$))/gi,(_,word)=>nvNumber(word)+' ');
    return nvPlain(navarroFractionSyntax(safeWords,true)).replace(/(\d)(?=(?:TPI|UNC|UNF)\b)/g,'$1 ').replace(/\s+/g,' ').replace(/[×✕]/g,'X').trim();
  }
  function fastType(s,query){
    const exact=s.match(nvFastPrefix);
    if(exact)return {family:exact[1].replace(/S$/,'').replace(/^ARANDELA$/,'RONDANA'),rest:s.slice(exact[0].length),fix:''};
    if(!query)return null;
    const m=s.match(/^([A-Z]{4,9})\b/);if(!m)return null;
    const word=m[1],c=nvFastFamilies.filter(x=>navarroOneEdit(word,x));
    return c.length===1?{family:c[0],rest:s.slice(word.length),fix:word+' → '+c[0]}:null;
  }
  const fastMeasureKey=(d,implicit='',diameter=false)=>{
    const unit=d.units||implicit;
    if(diameter&&!unit&&!d.fraction&&Number.isInteger(d.value))return 'cal:'+d.value;
    return 'mm:'+Math.round(d.value*(unit==='mm'?1:unit==='cm'?10:25.4)*10000);
  };
  // Legacy manufacturer descriptions compact inch fractions (14, 112, 516).
  // Decode only the two dimensions of identifiable commercial fastener packages.
  // Never reinterpret a user-entered gauge or a model number.
  const fastCompact={'12':'1/2','14':'1/4','34':'3/4','18':'1/8','38':'3/8','58':'5/8','78':'7/8','316':'3/16','516':'5/16','716':'7/16','916':'9/16','1116':'11/16','1316':'13/16','1516':'15/16','532':'5/32'};
  function compactSize(n,mixed){
    if(fastCompact[n])return fastCompact[n];
    if(mixed){for(const [digits,frac] of Object.entries(fastCompact).sort((a,b)=>b[0].length-a[0].length)){
      const whole=n.slice(0,-digits.length);
      if(n.endsWith(digits)&&/^[1-9]$/.test(whole))return whole+'+'+frac;
    }}
    return n;
  }
  function fastLegacyPackage(raw){
    const name=nvPlain(raw);
    const m=name.match(/^((?:BOLSA|CAJA|BLISTER|PAQUETE)\s+(?:CON\s+|DE\s+)?\d+\s+(TORNILLOS?|PIJAS?|RONDANAS?|ARANDELAS?|TUERCAS?)\s+(?:[A-Z]+\s+)*?)(\d+)\s*X\s*(\d+)(?=\s|[A-Z]|$)(.*)$/);
    if(!m||/^(?:\s*(?:MM|CM|MILIMETROS?|CENTIMETROS?))\b/.test(m[5]))return raw;
    const screw=/^TORNILLO/.test(m[2]),pija=/^PIJA/.test(m[2]);
    // Explicit inch screw family / brand evidence; pija diameter is a gauge.
    const inchScrew=screw&&/\b(?:FIERO|TIPO MAQUINA|TIPO ESTUFA|TIPO COCHE|ACERO GRADO [258])\b/.test(m[5]);
    const inchPija=pija&&/\b(?:FIERO|PHILLIPS|KLATH|PUNTA BROCA|TABLAROCA|MULTIUSOS|CABEZA|COMBINADAS)\b/.test(m[1]+' '+m[5]);
    if(!inchScrew&&!inchPija)return raw;
    return m[1]+(inchScrew?compactSize(m[3],false):m[3])+' X '+compactSize(m[4],true)+' '+m[5].trim();
  }
  function fastDims(raw,query){
    const decoded=fastLegacyPackage(raw);
    const txt=fastText(decoded), type=fastType(txt,query);
    if(!type)return null;
    const {family,rest,fix}=type;
    const first=/(?:^|[\s(])(?:#\s*)?(?=[M\d])/gi;let m;
    while((m=first.exec(rest))){
      if(first.lastIndex===m.index)first.lastIndex++;
      const idx=m.index+m[0].length, pre=rest.slice(0,idx);
      if(nvFastIgnored.test(pre.trim()))continue;
      const left=fastDimension(rest.slice(idx));
      if(!left)continue;
      const end=idx+left.used, after=rest.slice(end);
      const cross=after.match(/^\s*(?:X)(?=\s*(?:$|[#M\d]|[A-Z]{2,}\b))\s*/i);
      if(cross){
        const rightText=after.slice(cross[0].length);
        const right=fastDimension(rightText);
        if(!right&&!query)continue;
        if(!right&&/^(?:[#\d]|M\s*\d)/.test(rightText))return {family,invalid:true};
        const suffix=right?rightText.slice(right.used):rightText;
        // A coefficient/pitch or third dimension is not a compatible two-dimensional fastener.
        if(right&&/^\s*(?:X\s*[#M\d]|[/–-]\s*\d)/.test(suffix))return {family,invalid:true};
        // For nuts the second dimension can be thread pitch (not a length).
        const thread=family==='TUERCA'&&/\b(?:TPI|UNC|UNF|HILOS? POR PULGADA)\b/.test(suffix);
        if(right&&thread&&(right.units||right.fraction||!Number.isInteger(right.value)))return {family,invalid:true};
        const long=right?(thread?'tpi:'+right.value:fastMeasureKey(right,left.units==='mm'?'mm':'')):null;
        return {family,fix,text:txt,legacyDisplay:decoded!==raw?navarroMeasureName(decoded.replace(/(\d)\+(\d)/g,'$1 Y $2')):'',diam:fastMeasureKey(left,'',true),long,secondRaw:right?.value,
          comparableRight:!!right&&!right.units&&!thread&&!right.fraction,attrs:pre+' '+suffix.replace(/\b(?:TPI|HILOS? POR PULGADA)\b/g,' ')};
      }
      // A bare fraction after «tornillo» fixes diameter. Bare length searches for pijas remain legacy.
      if(query&&after.trim()===''&&left.fraction&&family==='TORNILLO'&&!fastAttributes(pre).length)
        return {family,fix,text:txt,legacyDisplay:decoded!==raw?navarroMeasureName(decoded.replace(/(\d)\+(\d)/g,'$1 Y $2')):'',diam:fastMeasureKey(left,'',true),long:null,attrs:pre};
    }
    return null;
  }
  const fastStop=new Set(['EL','LA','LAS','LOS','DE','DEL','PARA','POR','A','CON','CALIBRE','NUMERO','NO','APROX','X']);
  function fastAttributes(raw){
    return nvPlain(raw).replace(/\bTABLA\s*RRO?CA\b/g,'TABLAROCA')
      .replace(/\b(GALVANIZAD|ZINCAD|CROMAD|DORAD|NEG[R]|OXIDAD|PLATEAD|INOXIDABLE)(?:A|O)S?\b/g,'$1')
      .replace(/\b(?:POR|EL)\s+(?:UN\s+)?CIENTOS?\b/g,' CIENTO ')
      .replace(/\b(?:POR|LA)\s+PIEZAS?\b/g,' PIEZA ')
      .match(/[A-Z\d]+/g)?.filter(w=>!fastStop.has(w)).map(root)||[];
  }
  const fastCatalog=new Map();
  for(const r of rows){
    const parsed=fastDims(r.name,false);
    if(parsed?.long)fastCatalog.set(r.id,{parsed,attrs:new Set(fastAttributes(r.name)),generic:r.generic});
  }
  let nav3296FastCache=null,nav3296FreshCache=null;
  function fastPoolFor(dictionary,revision){
    const cacheable=Number.isSafeInteger(revision);
    if(cacheable&&nav3296FastCache?.dictionary===dictionary&&nav3296FastCache.revision===revision)return nav3296FastCache.groups;
    const groups=new Map();
    for(const [id,p] of dictionary){
      if(!p?.name||!/^\d{5,30}$/.test(id))continue;
      const prior=indexedNames.get(id);
      let hit=prior===p.name?fastCatalog.get(id):null;
      if(!hit&&prior!==p.name){
        const parsed=fastDims(p.name,false);
        if(parsed?.long)hit={parsed,attrs:new Set(fastAttributes(p.name)),generic:!!(verified&&approved.isApproved(id,p.name))|| (prior===undefined&&!window.NAVARRO_FAMILIAS_ALTA_V1?.get?.(id,p.name)?.exactOnly&&!nvFastBrand.test(nvPlain(p.name)))};
      }
      if(!hit)continue;
      const key=hit.parsed.family+'|'+hit.parsed.diam;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push({id,prior,hit});
    }
    if(cacheable)nav3296FastCache={dictionary,revision,groups};
    return groups;
  }
  function searchFasteners(raw,dictionary,imgFor,revision){
    const q=fastDims(raw,true);
    if(!q)return null; // Same legacy ranking for all other products and unmeasured text.
    if(q.invalid)return [];
    let wanted=[...new Set(fastAttributes(q.attrs))];
    const pool=[];
    for(const {id,prior,hit} of fastPoolFor(dictionary,revision).get(q.family+'|'+q.diam)||[]){
      const p=dictionary.get(id);if(!p)continue;
      if(q.long&&hit.parsed.long!==q.long&&!(q.family==='TUERCA'&&q.comparableRight&&hit.parsed.long==='tpi:'+q.secondRaw))continue;
      const isFull=hit.parsed.text===q.text;
      // No widened matching for protected catalog items; exact full names still work.
      // The measured query explicitly requests all matching cards, including brands.
      // A verified family and diameter are mandatory; the parsed length must match when supplied.
      pool.push({id,p,hit,isFull});
    }
    let matches=pool.filter(r=>wanted.every(w=>r.hit.attrs.has(w)));
    if(!matches.length&&wanted.length){
      const paths=[];
      for(const [i,w] of wanted.entries()){
        if(w.length<5||!/^([A-Z]+)$/.test(w)||nvFastBrand.test(w)||pool.some(r=>r.hit.attrs.has(w)))continue;
        const context=pool.filter(r=>wanted.every((x,j)=>i===j||r.hit.attrs.has(x)));
        const candidates=new Set(context.flatMap(r=>[...r.hit.attrs]).filter(x=>x.length>=5&&!nvFastBrand.test(x)&&navarroOneEdit(x,w)));
        if(candidates.size===1)paths.push({i,w,other:[...candidates][0]});
      }
      if(paths.length===1){const x=paths[0];wanted[x.i]=x.other;matches=pool.filter(r=>wanted.every(w=>r.hit.attrs.has(w)));lastCorrection=x.w+' → '+x.other;}
    }
    if(q.fix)lastCorrection=[q.fix,lastCorrection].filter(Boolean).join(' · ');
    // Primero genéricos aprobados/altas genéricas; después las otras marcas.
    // Dentro de cada grupo mantener el orden numérico de menor a mayor.
    matches.sort((a,b)=>Number(b.hit.generic)-Number(a.hit.generic)||Number(a.hit.parsed.long.startsWith('tpi:'))-Number(b.hit.parsed.long.startsWith('tpi:'))||
      Number(a.hit.parsed.long.split(':')[1])-Number(b.hit.parsed.long.split(':')[1])||
      Number(b.isFull)-Number(a.isFull)||Number(b.hit.generic)-Number(a.hit.generic)||
      nameOrder.compare(a.p.name,b.p.name)||a.id.localeCompare(b.id));
    return matches.map(r=>({...r.p,display:navarroMeasureName(r.p.name),cat:'Catálogo general',sub:'',img:imgFor(r.id),...(r.hit.parsed.legacyDisplay?{searchMeasure:r.hit.parsed.legacyDisplay}:{})}));
  }
  function liveRowsFor(dictionary,revision){
    const cacheable=Number.isSafeInteger(revision);
    if(cacheable&&nav3296FreshCache?.dictionary===dictionary&&nav3296FreshCache.revision===revision)return nav3296FreshCache.rows;
    const fresh=[];
    for(const [id,p] of dictionary){
      if(!p||id==='00000'||!/^\d{5,30}$/.test(id)||indexedNames.get(id)===p.name)continue;
      const normalized=normalize(p.name,true),words=commercialTerms(normalized).split(' ').filter(Boolean).filter(w=>!STOP.has(w)).map(root),wordSet=new Set(words);
      fresh.push({id,name:p.name,tk:words,wordSet,flat:words.join(' '),normalized,generic:!!(verified&&approved.isApproved(id,p.name))});
    }
    if(cacheable)nav3296FreshCache={dictionary,revision,rows:fresh};
    return fresh;
  }
  // Recuperación conservadora: unir/separar términos sólo si las palabras existen en el catálogo;
  // admitir hasta dos correcciones de texto, conservando todos los números y atributos explícitos.
  function recoverFlexible(tk,dictionary,fresh){
    if(tk.length>10||tk.length===0||tk.some(t=>!t))return null;
    const freshWords=new Set(fresh.flatMap(r=>r.tk));
    const exists=w=>tokenIndex.has(w)||freshWords.has(w);
    const strict=w=>mandatoryWords.has(w)||!eligible(w);
    const politeness=new Set('QUIERO NECESITO BUSCO BUSCAR TIENE TIENEN TIENES HAY PRECIO CUANTO CUESTA COSTO FAVOR PORFA PORFAVOR ALGUN ALGUNA ALGUNO MOSTRAR DAME VENDEN DISPONIBLE'.split(' '));
    const variants=[];
    const add=(words,cost,description)=>{if(words.length&&words.some(x=>/^[A-Z]{3,}$/.test(x)&&!protectedTerms.has(x)&&!politeness.has(x)))variants.push({words,cost,description});};
    const filtered=tk.filter(w=>!politeness.has(w));
    if(filtered.length!==tk.length)add(filtered,1,'Sin palabras de solicitud');
    for(let i=0;i<tk.length-1;i++){
      const a=tk[i],b=tk[i+1];if(!/^[A-Z]{3,}$/.test(a)||!(/^[A-Z]{3,}$/.test(b))||protectedTerms.has(a)||protectedTerms.has(b))continue;
      const joined=a+b;if(exists(joined))add([...tk.slice(0,i),joined,...tk.slice(i+2)],1,a+' '+b+' → '+joined);
    }
    for(let i=0;i<tk.length;i++){
      const t=tk[i];if(strict(t)||exists(t))continue;
      if(t.length>=6)for(let j=3;j<t.length-2;j++){
       const a=t.slice(0,j),b=t.slice(j);
       if(exists(a)&&exists(b)&&!protectedTerms.has(a)&&!protectedTerms.has(b))add([...tk.slice(0,i),a,b,...tk.slice(i+1)],1,t+' → '+a+' '+b);
      }
    }
    // Do not substitute an existing word or a protected specification; prefixes are valid.
    const rareTypo=t=>{const exact=(tokenIndex.get(t)?.size||0)+fresh.filter(r=>r.wordSet.has(t)).length;if(exact<1||exact>2)return false;return fuzzyWords(t).some(x=>(tokenIndex.get(x.word)?.size||0)>=Math.max(4,exact*4));};
    const unknown=tk.map((t,i)=>!strict(t)&&((!exists(t)&&!findToken(t).size&&!fresh.some(r=>tokenMatches(r,t)))||rareTypo(t))?i:-1).filter(i=>i>=0);
    if(unknown.length>0&&unknown.length<=2){
      const knownIndices=tk.map((t,i)=>unknown.includes(i)?-1:i).filter(i=>i>=0);
      const ctxRows=knownIndices.length?[...matching(knownIndices.map(i=>findToken(tk[i])),dictionary),...fresh.filter(r=>knownIndices.every(i=>tokenMatches(r,tk[i])))]:null;
      const contextualWords=ctxRows?new Set(ctxRows.flatMap(r=>r.tk)):null;
      const replacements=unknown.map(i=>{
        const t=tk[i], found=new Set(fuzzyWords(t).map(x=>x.word));
        for(const w of freshWords)if(eligible(w)&&oneEdit(t,w))found.add(w);
        if(found.size===0&&t.length>=8){
          // Two edits only for long words, same initial and close length; no broad wildcard.
          for(let n=t.length-2;n<=t.length+2;n++)for(const w of fuzzyBuckets.get(n)||[])
            if(w[0]===t[0]&&editDistance(t,w)===2){found.add(w);if(found.size>12)break;}
        }
        return [...found].filter(w=>!contextualWords||contextualWords.has(w)).slice(0,13).map(w=>({word:w,d:oneEdit(t,w)?1:2}));
      });
      if(replacements.every(r=>r.length>0&&r.length<=12)){
        let beam=[{words:tk.slice(),cost:0,description:[]}];
        for(let j=0;j<unknown.length;j++){const next=[];for(const v of beam)for(const x of replacements[j]){const w=v.words.slice();w[unknown[j]]=x.word;next.push({words:w,cost:v.cost+x.d,description:[...v.description,tk[unknown[j]]+' → '+x.word]});}beam=next.sort((a,b)=>a.cost-b.cost).slice(0,40);}
        for(const v of beam)add(v.words,v.cost,v.description.join(' · '));
      }
    }
    const hits=[];let best=Infinity;const seen=new Set();
    for(const v of variants.sort((a,b)=>a.cost-b.cost)){
      if(v.cost>best)break;const key=v.words.join(' ');if(seen.has(key))continue;seen.add(key);
      const matchingRows=[...matching(v.words.map(findToken),dictionary),...fresh.filter(r=>v.words.every(w=>tokenMatches(r,w)))];
      if(!matchingRows.length)continue;best=v.cost;hits.push({...v,rows:matchingRows});
    }
    if(hits.length===1)return hits[0];
    if(hits.length>1)return {alternatives:hits.slice(0,6).map(v=>v.words.join(' '))};
    return null;
  }
  function searchByName(raw,dictionary,imgFor,revision) {
    lastCorrection='';lastAlternatives=[];lastPartial=false;
    const expandedQuery=navarroTeeQuery(raw);
    const screwMatches=searchFasteners(expandedQuery,dictionary,imgFor,revision);if(screwMatches!==null)return screwMatches;
    const normalized=normalize(expandedQuery);
    if(normalized.length<2 || /^\d+$/.test(normalized))return [];
    // Alias de consulta precisos: no alterar el nombre ni el precio de la ficha.
    let query=String(expandedQuery??'');
    if(query!==String(raw??''))lastCorrection=String(raw??'').trim()+' → '+query;
    query=query.replace(/\bCINTA\s+(?:DE\s+)?TEFL[ÓO]N\b/gi,'TEFLON');
    query=query.replace(/\bTE\s+(?=(?:DE\s+)?(?:PVC|CPVC|PPR|HIDR[AÁ]ULIC[OA])\b)/gi,'TEE ');
    const tk=[...new Set(tokens(query))];
    if(!tk.length)return [];
    const groups=tk.map(findToken);
    let selected=matching(groups,dictionary);
    // Reuse the live-name index until the caller signals a catalogue mutation.
    const fresh=liveRowsFor(dictionary,revision);
    selected=[...selected,...fresh.filter(row=>tk.every(t=>tokenMatches(row,t)))];
    if(!selected.length){
      // Solo corregir un término que NO exista como palabra exacta. Mantener todas las demás palabras y dimensiones.
      const freshWords=new Set(fresh.flatMap(row=>row.tk));
      const candidates=tk.map((t,i)=>eligible(t)&&!tokenIndex.has(t)&&!freshWords.has(t)?i:-1).filter(i=>i>=0);
      const matches=[];
      for(const i of candidates){
        const token=tk[i],rest=groups.filter((_,j)=>i!==j),context=rest.length?matching(rest,dictionary):null;
        const liveContext=fresh.filter(row=>tk.every((t,j)=>j===i||tokenMatches(row,t)));
        const possible=new Map(fuzzyWords(token).map(x=>[x.word,x.d]));
        for(const row of liveContext)for(const w of row.tk)if(eligible(w)&&w!==token&&oneEdit(token,w))possible.set(w,1);
        const addMatches=distance=>{
          for(const [word,d] of possible){
            if(d!==distance)continue;
            const corrected=groups.slice();corrected[i]=tokenIndex.get(word)||new Set();
            const hits=[...(context?context.filter(row=>row.wordSet.has(word)):matching(corrected,dictionary)),...liveContext.filter(row=>row.wordSet.has(word))];
            if(hits.length)matches.push({i,word,d,hits});
          }
        };
        addMatches(1);
        // Dos errores en palabras largas: solo dentro de un contexto reducido y si no hubo acierto de un error.
        if(!matches.length&&token.length>=8&&rest.length&&((context?.length||0)+liveContext.length)<=600){
          for(const row of [...(context||[]),...liveContext])for(const w of row.tk){
            if(eligible(w)&&w!==token&&!possible.has(w)&&editDistance(token,w)===2)possible.set(w,2);
          }
          addMatches(2);
        }
      }
      if(matches.length){
        const best=Math.min(...matches.map(x=>x.d)),plausible=matches.filter(x=>x.d===best);
        if(plausible.length===1){
          const hit=plausible[0];lastCorrection=tk[hit.i]+' → '+hit.word;tk[hit.i]=hit.word;selected=[...matching(tk.map(findToken),dictionary),...fresh.filter(row=>tk.every(t=>tokenMatches(row,t)))];
        }else{
          // Si hay varias palabras posibles, sugerir búsquedas, nunca elegir producto automáticamente.
          lastAlternatives=[...new Set(plausible.slice(0,6).map(x=>navarroMeasureName(tk.map((t,i)=>i===x.i?x.word:t).join(' ').replace(/(\d)\+(\d)/g,'$1 y $2'))))];
        }
      }
    }
    if(!selected.length){
      const recovered=recoverFlexible(tk,dictionary,fresh);
      if(recovered?.rows){tk.splice(0,tk.length,...recovered.words);selected=recovered.rows;lastCorrection=recovered.description;lastAlternatives=[];}
      else if(recovered?.alternatives?.length)lastAlternatives=recovered.alternatives;
    }
    // Alternativa comercial explícita: misma marca y demás especificaciones, nunca otra medida.
    // Solo se ofrecen adhesivos relacionados si la consulta identifica una sola familia y una marca conocida.
    const relatedFamily=tk.includes('PEGAZULEJO')&&!tk.includes('PEGAPISO')?'PEGAPISO':tk.includes('PEGAPISO')&&!tk.includes('PEGAZULEJO')?'PEGAZULEJO':'';
    if(relatedFamily&&tk.some(t=>['PERDURA','VIVIENDERO','CALI'].includes(t))){
      const alternate=tk.map(t=>t==='PEGAPISO'||t==='PEGAZULEJO'?relatedFamily:t);
      const related=[...matching(alternate.map(findToken),dictionary),...fresh.filter(row=>alternate.every(t=>tokenMatches(row,t)))];
      const ids=new Set(selected.map(row=>row.id));
      selected.push(...related.filter(row=>!ids.has(row.id)).map(row=>({...row,relatedFamily,relatedTokens:alternate})));
    }
    if(!selected.length&&!lastAlternatives.length){selected=partialMatches(tk,groups,fresh,dictionary);lastPartial=selected.length>0;}
    const q={tk,normalized,phrase:tk.join(' ')};
    // No ocultar productos del Grupo Truper: mostrar todos los nombres relacionados.
    // La procedencia prevalece sobre la relevancia para que los genéricos siempre
    // aparezcan primero; dentro de cada grupo se ordena por coincidencia.
    // Calcular la relevancia una vez por producto, no en cada comparación.
    const ranked=selected.map(row=>({row,points:score(row,row.partialTokens?{tk:row.partialTokens,normalized,phrase:row.partialTokens.join(' ')}:q)}));
    ranked.sort((a,b)=>
      // Un nombre completo exacto gana; después los genéricos aprobados.
      Number(!!a.row.relatedFamily)-Number(!!b.row.relatedFamily) ||
      Number(b.row.normalized===normalized)-Number(a.row.normalized===normalized) ||
      Number(b.row.generic)-Number(a.row.generic) ||
      b.points-a.points ||
      nameOrder.compare(a.row.name,b.row.name) ||
      a.row.id.localeCompare(b.row.id)
    );
    return ranked.map(({row:x})=>{
      const p=dictionary.get(x.id);
      return {...p,display:navarroMeasureName(p.name),cat:'Catálogo general',sub:'',img:imgFor(x.id),...(x.partialMissing?{searchPartial:x.partialMissing}: {}),...(x.relatedFamily?{searchRelated:'Adhesivo relacionado · verifica el tipo'}:{})};
    });
  }
  window.NAVARRO_BUSCADOR_COMPLETO = Object.freeze({
    version:'3342-flexible',
    partial:()=>lastPartial,
    correction:()=>lastCorrection,
    alternatives:()=>lastAlternatives.slice(),
    total:rows.length,
    genericos:rows.filter(x=>x.generic).length,
    protegidos:rows.filter(x=>!x.generic).length,
    searchByName
  });
})();



/* NAVARRO_AUTOCOMPLETAR_V61: sugerencias en vivo sin tocar el motor, carrito, foto ni SIFO. */
;(function(){
'use strict';
if(window.NAVARRO_AUTOCOMPLETAR_V61)return;
const db=Array.isArray(window.NAVARRO_DB)?window.NAVARRO_DB:[];
const buscador=window.NAVARRO_BUSCADOR_COMPLETO;
const aprobados=window.NAVARRO_BUSCADOR_GENERICO;
if(!buscador||buscador.total!==db.length||buscador.genericos!==2189||
   !aprobados||aprobados.loaded!==2189||typeof aprobados.isApproved!=='function')return;
const norm=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
 .replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ')
 .replace(/[^A-Z0-9/]+/g,' ').trim().replace(/\s+/g,' ');
const stop=new Set('DE DEL LA LAS EL LOS POR PARA CON EN AL UN UNA Y'.split(' '));
const aliases={DUPLES:'DUPLEX',DUPEX:'DUPLEX',HIDRAULICA:'HIDRAULICO',PULG:'PULGADA'};
const tokens=s=>norm(s).split(' ').filter(w=>w&&!stop.has(w)).map(w=>aliases[w]||w);
const rows=[], posting=new Map(), freq=new Map(), codeIndex=new Map();
for(const p of db){
 const id=String(p[0]??''),name=String(p[1]??'');
 if(!/^\d{5,}$/.test(id)||!name)continue;
 const tk=[...new Set(tokens(name))],i=rows.length,generic=!!aprobados.isApproved(id,name);
 rows.push({id,name,generic,tk,words:new Set(tk),normalized:norm(name)});
 codeIndex.set(id,i);
 for(const word of tk){
  if(!posting.has(word))posting.set(word,[]);
  posting.get(word).push(i);
  const f=freq.get(word)||{generic:0,total:0}; f.total++;if(generic)f.generic++;freq.set(word,f);
 }
}
const vocab=[...posting.keys()],cache=new Map(),vocabPrefix=new Map();
const suggestDictionary=new Map(db.map(p=>[String(p[0]),{id:String(p[0]),name:String(p[1]),price:Number(p[2])}]));
for(const word of vocab){const key=word.slice(0,2);if(!vocabPrefix.has(key))vocabPrefix.set(key,[]);vocabPrefix.get(key).push(word);}
function distance(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1;
 let prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const next=[i];let minimum=i;
  for(let j=1;j<=b.length;j++){
   next[j]=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   minimum=Math.min(minimum,next[j]);
  }
  if(minimum>max)return max+1;
  prev=next;
 }
 return prev[b.length];
}
function expand(t){
 if(cache.has(t))return cache.get(t);
 const exact=posting.has(t)?[t]:[],prefix=[],fuzzy=[];
 if(t.length>=2&&!/\d/.test(t)){
  for(const word of (vocabPrefix.get(t.slice(0,2))||[]))if(word!==t&&word.startsWith(t))prefix.push(word);
  if(!exact.length&&!prefix.length&&/^[A-Z]{4,}$/.test(t)){
   const limit=t.length>=7?2:1;
   for(const word of (vocabPrefix.get(t.slice(0,2))||vocab)){
    if(!/^[A-Z]{4,}$/.test(word)||word[0]!==t[0]||
       Math.abs(word.length-t.length)>limit)continue;
    const d=distance(t,word,limit);if(d<=limit)fuzzy.push({word,d});
   }
   fuzzy.sort((a,b)=>a.d-b.d||(freq.get(b.word)?.generic||0)-(freq.get(a.word)?.generic||0)||
      (freq.get(b.word)?.total||0)-(freq.get(a.word)?.total||0));
  }
 }
 prefix.sort((a,b)=>(freq.get(b)?.generic||0)-(freq.get(a)?.generic||0)||
   (freq.get(b)?.total||0)-(freq.get(a)?.total||0)||a.length-b.length);
 const out={matches:[...exact,...prefix.slice(0,45),...fuzzy.slice(0,4).map(x=>x.word)],
  completing:[...prefix.slice(0,3),...fuzzy.slice(0,2).map(x=>x.word)],
  corrected:fuzzy.length>0};
 if(cache.size>100)cache.clear();cache.set(t,out);return out;
}
function suggest(raw){
 const expanded=navarroTeeQuery(raw);
 const normalized=norm(expanded);
 if(normalized.length<2)return [];
 if(/^\d{5,}$/.test(normalized)){
  const live=window.NAVARRO_CATALOGO_V3083?.get?.(normalized);
  if(live)return [{type:'product',id:live.id,name:live.name,generic:!!aprobados.isApproved(live.id,live.name)}];
  if(window.NAVARRO_CATALOGO_V3083)return [];
  const pos=codeIndex.get(normalized);return pos==null?[]:[{type:'product',...rows[pos]}];
 }
 if(/^\d+$/.test(normalized))return [];
 const tk=tokens(expanded);if(!tk.length)return [];
 const snapshot=window.NAVARRO_CATALOGO_V3083?.searchSnapshot?.(raw);
 if(snapshot&&!snapshot.ready)return [];
 const consistent=snapshot?.rows??window.NAVARRO_CATALOGO_V3083?.search?.(raw)??buscador.searchByName(raw,suggestDictionary,()=>null);
 if(snapshot?.requestedQuantity)return consistent.slice(0,50).map(p=>({type:'product',id:p.id,name:p.name,generic:!!aprobados.isApproved(p.id,p.name)}));
 const correction=snapshot?.correction??(buscador.correction?.()||'');
 if(consistent.some(p=>p.searchRelated))return consistent.slice(0,6).map(p=>({type:'product',id:p.id,name:p.name,generic:!!aprobados.isApproved(p.id,p.name),related:p.searchRelated||''}));
 if(snapshot?.partial??buscador.partial?.())return consistent.slice(0,6).map(p=>({type:'product',id:p.id,name:p.name,generic:!!aprobados.isApproved(p.id,p.name),partial:p.searchPartial||[]}));
 if(!consistent.length){const alternatives=snapshot?.alternatives??(buscador.alternatives?.()||[]);if(alternatives.length)return alternatives.map(text=>({type:'word',text,corrected:true}));}
 // Medidas y correcciones siguen el motor principal, sin sugerir otra dimensión.
 if(correction||/\d|[½¼¾]|\b(?:MEDIA|MEDIO|OCTAVO|OCTAVOS|CUARTO|CUARTOS)\b/i.test(raw)){
   return consistent.slice(0,200).map(p=>({type:'product',id:p.id,name:p.name,generic:!!aprobados.isApproved(p.id,p.name)}));
 }
 const matches=tk.map(expand);if(matches.some(x=>!x.matches.length))return consistent.slice(0,6).map(p=>({type:'product',id:p.id,name:p.name,generic:!!aprobados.isApproved(p.id,p.name)}));
 // Los productos sugeridos ya están ordenados por el motor principal.
 const out=consistent.slice(0,48).map(p=>({type:'product',id:p.id,name:p.name,generic:!!aprobados.isApproved(p.id,p.name)})), last=matches[matches.length-1],lastWord=tk[tk.length-1];
 for(const word of last.completing){
  if(out.length>=50)break;
  if(word===lastWord)continue;
  const phrase=normalized.replace(/[^ ]+$/,word);
  if(phrase!==normalized&&!out.some(x=>x.text===phrase))
   out.push({type:'word',text:phrase,corrected:last.corrected});
 }
 return out;
}
window.NAVARRO_AUTOCOMPLETAR_V61=Object.freeze({suggest,items:rows.length,version:'61'});
function init(){
 const inputs=[document.getElementById('search-mobile'),document.getElementById('search')].filter(Boolean);
 if(!inputs.length)return;
 const css=document.createElement('style');
 css.textContent='.nv61-panel{position:fixed;z-index:2147483000;box-sizing:border-box;max-height:min(45vh,350px);overflow-y:auto;-webkit-overflow-scrolling:touch;background:#fff;border:1px solid #d1d9e5;box-shadow:0 12px 30px #001a354f;border-radius:0 0 16px 16px;padding:5px;color:#162940;text-align:left;font:500 14px/1.3 system-ui,sans-serif}.nv61-panel[hidden]{display:none!important}.nv61-item{appearance:none;display:flex;align-items:center;width:100%;min-height:48px;border:0;border-bottom:1px solid #e9edf2;background:white;color:#152e45;text-align:left;padding:9px 11px;gap:9px;font:inherit;cursor:pointer;border-radius:7px}.nv61-item:last-child{border-bottom:0}.nv61-item:focus,.nv61-item[aria-selected=true]{outline:2px solid #b18c39;background:#fff9eb}.nv61-symbol{width:24px;flex:0 0 24px;text-align:center;font-size:18px}.nv61-main{min-width:0;flex:1}.nv61-name{display:block;font-weight:750;overflow-wrap:anywhere}.nv61-extra{display:block;color:#68788a;font-size:11px;margin-top:3px}#search,#search-mobile{font-size:16px}.nv61-action{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;color:#17643e;font-size:14px;font-weight:850}.nv61-add{background:#e4f3e8;color:#175b36;border-radius:7px;padding:4px 7px;font-size:11px;white-space:nowrap}.nv61-item{min-height:60px}.nv61-name{font-size:14px}.nv61-extra{line-height:1.4}';
 document.head.appendChild(css);
 const popup=document.createElement('div');popup.id='nv61-sugerencias';
 popup.className='nv61-panel';popup.setAttribute('role','listbox');
 popup.setAttribute('aria-label','Sugerencias del catálogo');popup.hidden=true;document.body.appendChild(popup);
 let active=null,options=[],selected=-1,timer,composing=false,shownFor=null,shownQuery='';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function position(){
  if(!active||popup.hidden)return;
  const r=active.getBoundingClientRect();
  popup.style.left=Math.max(7,r.left)+'px';
  popup.style.width=Math.max(190,Math.min(r.width,innerWidth-14))+'px';
  popup.style.top=Math.max(0,r.bottom+2)+'px';
 }
 function hide(){
  clearTimeout(timer);popup.hidden=true;popup.textContent='';options=[];selected=-1;shownFor=null;shownQuery='';
  inputs.forEach(el=>el.setAttribute('aria-expanded','false'));
 }
 const money=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
 function productDetail(id){
  const product=window.NAVARRO_PRECIOS_CATALOGO?.get?.(id);
  const qty=window.NAVARRO_CARRITO_EN_VIVO_V66?.snapshot?.()?.[id]||0;
  const price=product&&Number.isSafeInteger(product.cents)?money.format(product.cents/100):'';
  return {price,qty};
 }
 function choose(i){
  const choice=options[i];if(!choice)return;
  const field=active;
  if(!field||field!==shownFor||field.value!==shownQuery){hide();if(field)schedule(field);return;}
  if(choice.type==='product'){
   // Agregar la sugerencia sin reemplazar la consulta por su código.
   const add=window.NAVARRO_ESCANER_AGREGAR;
   if(typeof add!=='function'){window.alert('El carrito aún no está listo.');return;}
   const requested=window.NAVARRO_CANTIDAD_BUSQUEDA_V3351?.parse(field.value)?(window.NAVARRO_CATALOGO_V3083?.searchSnapshot?.(field.value)?.requestedQuantity||0):0;
   let result;try{result=requested?window.NAVARRO_CANTIDAD_BUSQUEDA_V3351?.add(choice.id,requested):add(choice.id)}catch(e){window.alert(e.message||'No se pudo agregar.');return;}
   if(!result?.ok){if(result?.reason)window.alert(result.reason);return;}
   try{sessionStorage.setItem('navarro_ultimo_producto_v1',String(choice.id))}catch{}
   if(window.NAVARRO_CURSOR_CAJA_V3089?.fijarFicha?.(choice.id,field)||window.NAVARRO_CURSOR_CAJA_V3089?.preparar?.(field)){hide();return;}
   const item=popup.querySelector('[data-nv61="'+i+'"] .nv61-extra');
   if(item){const d=productDetail(choice.id);item.textContent=['✓ Agregado',d.qty>0?'En carrito: '+d.qty:''].filter(Boolean).join(' · ');}
   return;
  }
  hide();field.value=choice.text;
  field.dispatchEvent(new Event('input',{bubbles:true}));
 }
 function inlineCards(input){
  const result=document.getElementById('nv3275-mobile-results');
  return !!(input&&['search','search-mobile'].includes(input.id)&&result&&!result.hidden&&result.dataset.cards==='yes'&&input.closest('.mobile-search-wrap,.search-wrap')?.nextElementSibling===result);
 }
 function show(){
  if(inlineCards(active)){hide();return;}
  if(!active||document.activeElement!==active||composing){hide();return;}
  options=suggest(active.value);selected=-1;
  const quantitySnapshot=window.NAVARRO_CANTIDAD_BUSQUEDA_V3351?.parse(active.value)?window.NAVARRO_CATALOGO_V3083?.searchSnapshot?.(active.value):null;
  const requested=quantitySnapshot?.requestedQuantity||0;
  const quantityLabel=requested?window.NAVARRO_CANTIDAD_BUSQUEDA_V3351.label(requested,quantitySnapshot.requestedUnit):'';
  if(!options.length){hide();return;}
  popup.innerHTML=options.map((x,i)=>{
   const word=x.type==='word';
   const detail=word?null:productDetail(x.id);
   const secondary=word?(x.corrected?'Posible corrección · Toca para buscar':'Buscar en el catálogo'):
     ['Código '+x.id,x.generic?'Genérico':'',x.related||'',x.partial?.length?'Coincidencia parcial · sin '+x.partial.join(', '):'',detail.qty>0?'En carrito: '+detail.qty:''].filter(Boolean).map(esc).join(' · ');
   const bulk=!word&&window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()&&window.NAVARRO_COBRO_RAPIDO_V3079?.canBulk?.(x.id);
   return '<div class="nv3079-suggestion-row"><button type="button" class="nv61-item" role="option" aria-selected="false" data-nv61="'+i+'">'+
    '<span class="nv61-symbol" aria-hidden="true">'+(word?'⌕':'+')+'</span>'+
    '<span class="nv61-main"><span class="nv61-name">'+esc(word?x.text:x.name)+'</span>'+
    '<span class="nv61-extra">'+secondary+'</span></span>'+
    (word?'':'<span class="nv61-action"><strong>'+esc(detail.price)+'</strong><span class="nv61-add">'+(requested&&window.NAVARRO_COBRO_RAPIDO_V3079?.canBulk?.(x.id)?'Agregar '+quantityLabel:requested?'Revisar importe':'+ Agregar')+'</span></span>')+'</button>'+(bulk?'<button type="button" class="nv3079-bulk" data-nv3079-bulk="'+i+'" aria-label="Agregar varias unidades">+ Cant.</button>':'')+'</div>';
  }).join('');
  shownFor=active;shownQuery=active.value;popup.hidden=false;active.setAttribute('aria-expanded','true');position();
 }
 function schedule(input){
  active=input;clearTimeout(timer);
  if(shownFor!==input||shownQuery!==input.value)hide();
  if(!input.value.trim()){hide();return;}
  const numeric=window.NAVARRO_CURSOR_CAJA_V3089?.activo?.()&&/^\d{1,20}$/.test(input.value.trim());
  if(numeric){hide();timer=setTimeout(show,380);return;}
  timer=setTimeout(show,80);
 }
 inputs.forEach(el=>{
  el.setAttribute('aria-autocomplete','list');el.setAttribute('aria-controls',popup.id);
  el.setAttribute('aria-expanded','false');
  el.addEventListener('compositionstart',()=>{composing=true;});
  el.addEventListener('compositionend',()=>{composing=false;schedule(el);});
  el.addEventListener('focus',()=>{reanudar(el);schedule(el)});
  el.addEventListener('click',()=>{if(popup.hidden)schedule(el)});
  el.addEventListener('input',()=>{if(!composing)schedule(el);});
  el.addEventListener('keydown',e=>{
   if(inlineCards(el)){if(!popup.hidden)hide();return;}
   if(popup.hidden||!options.length)return;
   if(e.key==='Escape'){hide();return;}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    selected=(selected+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;
    [...popup.querySelectorAll('[data-nv61]')].forEach((btn,i)=>{
     btn.setAttribute('aria-selected',String(i===selected));if(i===selected)btn.scrollIntoView({block:'nearest'});
    });
   }else if(e.key==='Enter'&&selected>=0){e.preventDefault();choose(selected);}
  });
 });
 window.addEventListener('navarro:catalogo-altas-v3083',()=>{if(active&&document.activeElement===active&&!composing)schedule(active)});
 popup.addEventListener('mousedown',e=>e.preventDefault());
 popup.addEventListener('click',e=>{
  const bulk=e.target.closest('[data-nv3079-bulk]');
  if(bulk){
   const choice=options[Number(bulk.dataset.nv3079Bulk)],api=window.NAVARRO_COBRO_RAPIDO_V3079,keypad=window.NAVARRO_TECLADO_V3079;
   if(!active||active!==shownFor||active.value!==shownQuery){hide();return;}
   if(!choice||!api?.linked?.()||!api.canBulk(choice.id)||!keypad)return;
   const field=active;hide();field?.blur();
   keypad.open({title:'Agregar unidades',name:choice.name,initial:'',decimal:3,max:9999,apply:raw=>{
    const result=api.addBulk(choice.id,Number(raw));if(!result.ok)return result;
    return true;
   },onSuccess:()=>window.NAVARRO_CURSOR_CAJA_V3089?.fijarFicha?.(choice.id,field)||window.NAVARRO_CURSOR_CAJA_V3089?.preparar?.(field)});return;
  }
  const b=e.target.closest('[data-nv61]');if(b)choose(Number(b.dataset.nv61));
 });
 document.addEventListener('click',e=>{if(!popup.contains(e.target)&&!inputs.includes(e.target))hide();});
 const pausados=new Set();
 function reanudar(campo){
  if(pausados.delete(campo))campo.readOnly=false;
  return !!campo&&!campo.readOnly;
 }
 // Permite a F2 y a la cobranza continua reactivar únicamente las barras de búsqueda.
 window.NAVARRO_REANUDAR_BUSQUEDA_V3090=campo=>inputs.includes(campo)?reanudar(campo):!!campo&&!campo.readOnly;
 for(const campo of inputs){
  campo.addEventListener('pointerdown',()=>reanudar(campo),true);
  campo.addEventListener('touchstart',()=>reanudar(campo),{passive:true});
 }
 document.addEventListener('keydown',e=>{
  if(e.key==='Tab')inputs.forEach(reanudar);
 },true);
 function cerrarTeclado(){
  const campo=document.activeElement;
  if(!inputs.includes(campo))return;
  if(!campo.readOnly){campo.readOnly=true;pausados.add(campo)}
  campo.blur();
 }
 function cerrarBusqueda(){
  active=null;
  hide();
  cerrarTeclado();
 }
 let inicio=null,deslizando=false,dentro=false;
 document.addEventListener('touchstart',e=>{
  deslizando=false;
  dentro=popup.contains(e.target);
  const t=e.touches[0];
  inicio=t&&e.touches.length===1&&(active||inputs.includes(document.activeElement))?{x:t.clientX,y:t.clientY}:null;
 },{capture:true,passive:true});
 document.addEventListener('touchmove',e=>{
  if(!inicio||e.touches.length!==1)return;
  const t=e.touches[0],dy=Math.abs(t.clientY-inicio.y);
  if(dy<8||dy<=Math.abs(t.clientX-inicio.x))return;
  inicio=null;deslizando=true;
  if(dentro)cerrarTeclado();else cerrarBusqueda();
 },{capture:true,passive:true});
 document.addEventListener('touchend',()=>{
  if(deslizando)cerrarTeclado();
  deslizando=false;inicio=null;
 },{capture:true,passive:true});
 document.addEventListener('wheel',e=>{
  if(!e.deltaY||popup.contains(e.target))return;
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){active=null;hide();return;}
  cerrarBusqueda();
 },{capture:true,passive:true});
 window.addEventListener('scroll',e=>{
  if(inicio){
   if(popup.contains(e.target instanceof Node?e.target:null))cerrarTeclado();
   else cerrarBusqueda();
   inicio=null;
  }
  position();
 },{capture:true,passive:true});
 document.addEventListener('touchcancel',()=>{
  if(inicio||deslizando){if(dentro)cerrarTeclado();else cerrarBusqueda()}
  inicio=null;deslizando=false;
 },{capture:true,passive:true});
 window.addEventListener('navarro:scan-card-ready-v3094',()=>{hide()});
 window.addEventListener('resize',position,{passive:true});
 document.getElementById('clear-search')?.addEventListener('click',hide);
 document.getElementById('clear-search-mobile')?.addEventListener('click',hide);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
