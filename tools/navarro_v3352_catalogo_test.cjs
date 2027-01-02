/* Regression against the real catalogue and the application's search snapshot.
   No network, checkout, stock changes or cart writes. Run: node tools/navarro_v3352_catalogo_test.cjs */
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.join(__dirname,'..','navarro360-movil');
const c={console,document:{readyState:'loading',addEventListener(){}},addEventListener(){},navigator:{userAgent:'test'},setTimeout,clearTimeout};
c.window=c;c.globalThis=c;vm.createContext(c);
for(const file of ['catalogo-navarro-v71.js','actualizacion-catalogo-20261123.js','genericos-verificados-v71.js','cantidad-busqueda-v3351.js','buscador-completo.js'])
 vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),c,{filename:file});
const app=fs.readFileSync(path.join(base,'tienda-app-v25.js'),'utf8');
const part=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw Error('No se localizó '+a);return app.slice(i,j)};
vm.runInContext(`const LIST=window.NAVARRO_DB;
const dictionary=new Map(LIST.map(p=>[String(p[0]),{id:String(p[0]),name:String(p[1]),price:Number(p[2])}]));
dictionary.set('00000',{id:'00000',name:'PRODUCTOS VARIOS',price:20});
const localAltaCatalog=new Map(),isInactive=()=>false,shownName=n=>window.NAVARRO_FORMAT_MEDIDA?.(n)??n;
${part('const CLAVO_IDS=','/* V3057:')}
const esClavo=id=>CLAVO_IDS.has(String(id));
const norm=s=>String(s??'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
${part('function unidadVenta(id)','function esImporte(id)')}
let nav3222QueryCache=null,nav3296Revision=0;const nav3296RecentQueries=new Map();
${part('function nameSearchSnapshot(raw){','window.NAVARRO_CATALOGO_V3083=')}
window.testSnapshot=nameSearchSnapshot;window.testUnit=unidadVenta;
`,c);
let count=0,exactRescues=0;const failures=[];
for(const [id,name] of c.NAVARRO_DB){
 if(!/^\d{5,30}$/.test(id)||!name)continue;
 const original=c.testSnapshot(name),result=c.testSnapshot('4 piezas de '+name);
 const ids=Array.from(result.rows,p=>p.id),baseIds=Array.from(original.rows,p=>p.id);
 if(!baseIds.length)exactRescues++;
 if(original.requestedQuantity)failures.push({id,name,reason:'nombre normal reinterpretado',qty:original.requestedQuantity});
 if(result.requestedQuantity!==4||!ids.includes(id)||(baseIds.length&&JSON.stringify(baseIds)!==JSON.stringify(ids)))
  failures.push({id,name,qty:result.requestedQuantity||0,base:baseIds.length,found:ids.length});
 count++;
}
for(const [query,unit] of [['4 metros de cable duplex 20','m'],['5 kilos de alambre recocido','kg'],['3 litros de pintura','L']]){
 const s=c.testSnapshot(query);assert.equal(s.requestedUnit,unit,query);assert.ok(s.rows.length,query);
 for(const p of s.rows)assert.equal(c.testUnit(p.id),unit,query);
}
const unitWords={m:['metros','METRO'],kg:['kilos','KILO'],L:['litros','LITRO']};
let unitCount=0;
for(const [id,name] of c.NAVARRO_DB){
 const unit=c.testUnit(id);if(!unitWords[unit])continue;
 const [plural,singular]=unitWords[unit];
 const noun=name.replace(new RegExp('^(?:'+singular+'|KILOGRAMO)\\s+(?:DE\\s+)?','i'),'')
  .replace(new RegExp('\\s+(?:POR|AL)\\s+(?:'+singular+'|KILOGRAMO|KG|MTS?|LTS?)\\b','ig'),'').trim();
 if(!noun||noun.length>120)continue;
 const query='4 '+plural+' de '+noun,s=c.testSnapshot(query);unitCount++;
 if(s.requestedUnit!==unit||!s.rows.some(p=>p.id===id))failures.push({id,name,query,reason:'unidad'});
 for(const p of s.rows)if(c.testUnit(p.id)!==unit)failures.push({id,name,query,reason:'unidad incorrecta'});
}
for(const q of ['4 pulgadas','20 AWG cable','1/2 codo','7500464240798'])assert.equal(c.NAVARRO_CANTIDAD_BUSQUEDA_V3351.parse(q),null,q);
const code=c.testSnapshot('4 piezas de 7777001648');assert.equal(code.requestedQuantity,4);assert.ok(code.rows.some(p=>p.id==='7777001648'));
console.log(JSON.stringify({catalogo:count,correctos:count-failures.length,exactosRecuperados:exactRescues,productosPorUnidad:unitCount,fallos:failures.slice(0,20)},null,2));
if(failures.length)process.exitCode=1;
