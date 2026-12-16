const assert=require('node:assert/strict'),{test}=require('node:test'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../navarro360-movil/precios-oficiales-v3039.js'),'utf8');
const start=src.indexOf("const PUBLIC=");
const end=src.indexOf("async function post(");
const boot=(p={})=>{
 const requests=[],applied=[],data=new Map(),pair={url:'https://api.ferrematerialesnavarro.bid',token:'a'.repeat(64)},window={};
 if(p.linked!==false)data.set('navarro360_print_bridge_pair_v1',JSON.stringify(pair));
 if(p.saved)data.set('navarro-precios-oficiales-v3039',JSON.stringify(p.saved));
 const prices=n=>({version:3039,revision:n,rows:[['12345',300,n]]});
 Object.assign(window,{NAVARRO_CARRITO_EN_VIVO_V66:{snapshot:()=>p.cart||{}},NAVARRO_PRINT_SILENCIOSA:{vinculado:()=>data.has('navarro360_print_bridge_pair_v1')},NAVARRO_PUENTE_TRANSPORTE_V3104:{async fetch(url){
  if(url.startsWith('./'))throw Error('Sin instantánea');
  if(!p.cloud)throw Error('Sin WAN');
  return {ok:true,json:async()=>prices(12)};
 }}});
 const context={window,AbortSignal,localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},
  api:()=>({apply:x=>applied.push(JSON.parse(JSON.stringify(x)))}),buttons(){},showNext(){},
  fetch:async(u,o)=>{
   requests.push({u,o});
   if(u.endsWith('/health?navarro=1'))return {ok:true,json:async()=>({ok:true,ready:true,service:p.wrong?'NAVARRO360':'NAVARRO360-LAN-PRUEBA',version:1})};
   if(p.unlink)data.delete('navarro360_print_bridge_pair_v1');
   return {ok:true,json:async()=>prices(9)};
  }};
 vm.runInNewContext(src.slice(start,end)+';globalThis.pilot={refresh,state:()=>({lanPrices,remoteOK,revision:latest.revision})}',context);
 return {pilot:context.pilot,requests,applied,data};
}
test('Con Internet no consulta LAN',async()=>{const b=boot({cloud:true});await b.pilot.refresh();assert.equal(b.requests.length,0);assert.equal(b.pilot.state().revision,12)});
test('Sin Internet, consulta por HTTPS local sin credenciales ni habilitar cobranza',async()=>{
 const b=boot();await b.pilot.refresh();assert.deepEqual(b.requests.map(x=>x.u),['https://local.ferrematerialesnavarro.bid:8767/health?navarro=1','https://local.ferrematerialesnavarro.bid:8767/precios-v3039']);
 for(const {o} of b.requests){assert.equal(o.method,'GET');assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');assert.ok(!Object.keys(o.headers).some(k=>k.toLowerCase()==='authorization'));}
 assert.equal(b.pilot.state().remoteOK,false);assert.equal(b.pilot.state().lanPrices,true);assert.equal(b.pilot.state().revision,9);
});
test('Solo acepta caja vinculada, salud reconocida y no retrocede versión',async()=>{
 for(const [p,calls] of [[{linked:false},0],[{wrong:true},1],[{unlink:true},2],[{saved:{version:3039,revision:10,rows:[['12345',400,10]]}},2]]){
   const b=boot(p);await b.pilot.refresh();assert.equal(b.requests.length,calls);assert.equal(b.pilot.state().remoteOK,false);assert.equal(b.pilot.state().lanPrices,false);
 }
});

test('El carrito abierto conserva sus precios y la copia sin Internet incluye el módulo correcto',async()=>{
 const b=boot({cart:{12345:1}});await b.pilot.refresh();assert.equal(b.pilot.state().revision,9);
 assert.equal(b.applied.length,0);
 for(const pathName of ['index.html','sw.js'])assert.match(fs.readFileSync(path.join(__dirname,'../navarro360-movil',pathName),'utf8'),/precios-oficiales-v3039\.js\?v=3189-lan-consulta/);
});
