const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),os=require('node:os');
const crypto=require('node:crypto').webcrypto;
const base=path.join(__dirname,'..','navarro360-movil');
const src=fs.readFileSync(path.join(base,'faltantes-v3173.js'),'utf8');
const {create,formatNote,noteDate,supplierLine,splitSuppliers}=require('../navarro360-movil/faltantes-truper-v3184.js');
const core=create([['7506240653295','13470','WT350']],[['7506240653295','LUBRICANTE MULTIUSOS']]);
const deviceId='00000000-0000-4000-8000-000000000001',devKey='navarro-faltantes-v3173:'+deviceId;
const who={box:'PABLO',id:deviceId},url='https://api.ferrematerialesnavarro.bid';
const flush=()=>new Promise(setImmediate);
function paired(){
 return new Map([
 ['navarro360_print_bridge_pair_v1',JSON.stringify({url,token:'a'.repeat(64)})],
 ['navarro-inventario-device-v22',JSON.stringify({deviceId,deviceToken:'b'.repeat(64)})]
 ]);
}
function app(storage,net={online:true,fetch:()=>{throw Error('Windows apagado');}},persist=(k,v)=>storage.set(k,v)){
 const elements=new Map(),events={},docEvents={},intervals=[];
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.dataset={};this.style={};this.attributes={};this.value='';this.textContent='';}
  set id(id){this._id=id;elements.set(id,this)}
  get id(){return this._id}
  append(n){this.children.push(n)} before(n){this.append(n)} replaceChildren(){this.children=[]}
  setAttribute(k,v){this.attributes[k]=v} removeAttribute(k){delete this.attributes[k]} hasAttribute(k){return k in this.attributes}
  addEventListener(e,f){this.listeners[e]=f} focus(){} select(){}
  showModal(){this.open=true} close(){this.open=false}
 }
 const elem=id=>elements.get(id),body=new El('body'),anchor=new El('div');
 const window={NAVARRO_COBRO_RAPIDO_V3079:{linked:()=>storage.has('navarro360_print_bridge_pair_v1')},NAVARRO_PRINT_SILENCIOSA:{vinculado:()=>storage.has('navarro360_print_bridge_pair_v1')},NAVARRO_FALTANTES_TRUPER_V3184:{load:async()=>core,formatNote,supplierLine,splitSuppliers,noteDate:()=>noteDate(new Date("2026-12-16T03:00:00Z"))},NAVARRO_PUENTE_TRANSPORTE_V3104:{fetch:(...a)=>net.fetch(...a)},addEventListener:(e,f)=>{events[e]=f}};
 const document={head:new El('head'),body,hidden:false,readyState:'complete',getElementById:elem,querySelector:s=>s==='#catalogo .search-wrap'?anchor:null,createElement:tag=>new El(tag),addEventListener:(e,f)=>{docEvents[e]=f}};
 vm.runInNewContext(src,{window,document,localStorage:{getItem:k=>storage.get(k)??null,setItem:persist},navigator:{get onLine(){return net.online}},crypto,AbortSignal,Date:{now:()=>net.now??1000},setInterval:f=>intervals.push(f),alert:assert.fail});
 const flat=e=>[e,...e.children.flatMap(flat)];
 const button=label=>flat(body).find(e=>e.tag==='button'&&e.textContent===label);
 return {elem,button,events,docEvents,intervals,document,
  open:()=>elem('nv3172-faltantes').onclick(),
  type:text=>{const x=elem('nv3173-add');x.value=text;x.listeners.input()},
  save:()=>button('Guardar faltantes').onclick(),done:()=>button('Cerrar ✕').onclick(),status:()=>elem('nv3172-status').textContent};
}
const reply=x=>({ok:true,json:async()=>x});
function backend(dir){
 if(dir)return require(process.env.NAVARRO_WINDOWS_FALTANTES_MODULE).open(dir);
 let rev=0,text='';const log=new Map();
 return {db:{close(){}},execute(who,q){const view=()=>({ok:true,version:3173,rev,text});
  if(q.action==='read')return view();
  if(log.has(q.id)){assert.deepEqual(log.get(q.id),[who.id,q.text]);return {...view(),ack:q.id,duplicate:true}}
  assert.equal(q.action,'append');log.set(q.id,[who.id,q.text]);rev++;text=[text,q.text].filter(Boolean).join('\n');return {...view(),ack:q.id};
 }};
}
test('Apagón completo: restaura el borrador, guarda texto y Truper, y conserva la cola al reabrir',async()=>{
 const storage=paired(),net={online:false,fetch:()=>assert.fail('no red sin Internet')};
 const a=app(storage,net);a.open();a.type('Spray negro\nBroca metal');
 assert.equal(JSON.parse(storage.get(devKey)).draft,'Spray negro\nBroca metal');
 const b=app(storage,net);b.open();assert.equal(b.elem('nv3173-add').value,'Spray negro\nBroca metal');
 b.save();assert.equal(b.elem('nv3173-add').value,'');assert.match(b.status(),/automáticamente/);
 b.button('Truper').onclick();await flush();
 const q=b.elem('nv3184-truper-query');q.value='13470';q.listeners.input();
 b.elem('nv3184-truper-results').children[0].onclick();
 b.elem('nv3184-truper-qty').value='3';b.button('Agregar Truper a faltantes').onclick();
 const c=app(storage,net);c.open();
 assert.match(c.elem('nv3185-local').value,/Spray negro\nBroca metal\n\nTRUPER \| 13470 \| 3/);
 assert.equal(JSON.parse(storage.get(devKey)).queue.length,2);
 assert.equal(c.elem('nv3172-wa').hasAttribute('href'),false);
});
test('Windows vuelve con el iPhone aún conectado: reintenta sin botón y no duplica si perdió el acuse',async t=>{
 const root=process.env.NAVARRO_WINDOWS_FALTANTES_MODULE?fs.mkdtempSync(path.join(os.tmpdir(),'nav-faltantes-apagon-')):null;
 let srv=backend(root);t.after(()=>{srv.db.close();if(root)fs.rmSync(root,{recursive:true,force:true})});
 srv.execute(who,{action:'append',id:crypto.randomUUID(),text:'Nota compartida inicial'});
 const storage=paired();let windows=true,drop=false,attempts=[];
 const net={online:true,now:1000,async fetch(_url,opts){
  const q=JSON.parse(opts.body);
  if(!windows)throw Error('Windows apagado');
  const x=srv.execute(who,q);
  if(q.action==='append'){attempts.push(q.id);if(drop){drop=false;throw Error('Se perdió la respuesta después de guardar')}}
  return reply(x);
 }};
 const a=app(storage,net);a.open();await flush();
 assert.match(a.status(),/sincronizada/);assert.match(a.elem('nv3173-list').value,/Nota compartida inicial/);
 windows=false;a.type('Anotación del apagón');a.done();await flush();
 assert.equal(a.elem('nv3172-note').open,false);
 assert.equal(JSON.parse(storage.get(devKey)).queue.length,1);
 const b=app(storage,net);b.open();await flush();
 assert.match(b.elem('nv3173-list').value,/Nota compartida inicial/);assert.match(b.elem('nv3185-local').value,/Anotación del apagón/);
 b.done();await flush();
 windows=true;drop=true;net.now+=31000;b.intervals[0]();await flush();
 assert.equal(JSON.parse(storage.get(devKey)).queue.length,1);
 if(root){srv.db.close();srv=backend(root)} // Reactiva el SQLite real después del corte.
 net.now+=31000;b.intervals[0]();await flush();
 assert.equal(JSON.parse(storage.get(devKey)).queue.length,0);
 assert.equal(srv.execute(who,{action:'read'}).text,'Nota compartida inicial\nAnotación del apagón');
 assert.equal(attempts.length,2);assert.equal(attempts[0],attempts[1]);
 assert.equal(b.elem('nv3185-pendientes').hidden,true);assert.match(b.status(),/sincronizada/);
});
test('Con el bloc cerrado, vuelve a sincronizar cuando la app pasa al frente',async()=>{
 const storage=paired();let n=0;
 const net={online:false,async fetch(_url,opts){const q=JSON.parse(opts.body);if(q.action==='append')n++;return reply({ok:true,version:3173,rev:n,text:n?'Nota local':'',ack:q.id})}};
 const a=app(storage,net);a.open();a.type('Nota local');a.done();
 const b=app(storage,net);b.document.hidden=true;net.online=true;b.events.online();await flush();assert.equal(n,0);
 b.document.hidden=false;b.docEvents.visibilitychange();await flush();
 assert.equal(n,1);assert.equal(JSON.parse(storage.get(devKey)).queue.length,0);
});
test('No limpia el texto ni anuncia guardado si el almacenamiento local falla',()=>{
 const storage=paired();const net={online:false};
 const a=app(storage,net,()=>{throw new DOMException('Sin espacio','QuotaExceededError')});
 a.open();a.type('No perder este texto');a.save();a.done();
 assert.equal(a.elem('nv3173-add').value,'No perder este texto');assert.equal(a.elem('nv3172-note').open,true);assert.match(a.status(),/Sin espacio/);assert.equal(storage.has(devKey),false);
});
test('El service worker sirve el bloc y el catálogo ya preparados sin Internet y no intercepta escrituras',async()=>{
 const sw=fs.readFileSync(path.join(base,'sw.js'),'utf8');
 const origin='https://ferrematerialesnavarro.github.io/navarro360-movil/';
 const handlers={},cached=new Map();
 const cache={match:async input=>{const r=cached.get(typeof input==='string'?input:input.url);return r?.clone();}};
 vm.runInNewContext(sw,{self:{location:{href:origin+'sw.js?v=3187'},navigator:{onLine:false},addEventListener:(e,f)=>handlers[e]=f},
  URL,Request,Response,AbortController,setTimeout,clearTimeout,
  caches:{open:async()=>cache},fetch:async()=>{throw Error('Sin Internet')}});
 cached.set(origin+'__navarro_offline_ready__',new Response(JSON.stringify({build:3187,at:'2026-12-16T00:00:00Z'})));
 for(const [,rel] of sw.matchAll(/"(\.\/[^"]+)"/g)){cached.set(new URL(rel,origin).href,new Response('archivo preparado'))}
 for(const rel of ['index.html','offline.html','altas-publicas-v25/catalogo.json'])cached.set(origin+rel,new Response('archivo preparado'));
 cached.set(origin+'index.html',new Response('<meta name="navarro-offline-build" content="3187">'));
 cached.set(origin+'faltantes-v3173.js?v=3187',new Response(src));
 let respond;
 const view=(url,method='GET',mode='cors')=>{
  respond=null;handlers.fetch({request:{url,method,mode,destination:'',},resultingClientId:'one',clientId:'one',respondWith:p=>{respond=p}});return respond;
 };
 assert.match(await (await view(origin+'index.html','GET','navigate')).text(),/content="3187"/);
 assert.equal(await (await view(origin+'faltantes-v3173.js?v=3187')).text(),src);
 assert.equal(view(url+'/faltantes-v3173','POST'),null);
});

test('La nota de proveedor muestra fecha, código, cantidad y descripción, y manda solo Truper',async()=>{
 const storage=paired(),net={online:true,fetch:async(_url,o)=>{
  assert.equal(JSON.parse(o.body).action,'read');
  return reply({ok:true,version:3173,rev:12,text:'TRUPER | 13470 | 5 | Lubricante multiusos\nSin identificar | 2 | Brocas\nTRUPER | 13470 | 3 | Lubricante multiusos'});
 }};
 const a=app(storage,net);a.open();await flush();a.button('Truper').onclick();
 const preview=a.elem('nv3186-note'),wa=a.elem('nv3186-truper-wa');
 assert.equal(preview.hidden,false);assert.match(preview.children[1].children[1].textContent,/15\/12\/2026/);
 assert.deepEqual(preview.children[2].children[1].children[0].children.map(x=>x.textContent),['13470','8','Lubricante multiusos']);
 const only=new URL(wa.attributes.href).searchParams.get('text');
 assert.match(only,/PEDIDO TRUPER\nFerremateriales Navarro\nFecha: 15\/12\/2026/);
 assert.match(only,/CÓDIGO \| CANT\. \| DESCRIPCIÓN\n13470 +\| +8 \| Lubricante multiusos/);
 assert.doesNotMatch(only,/Brocas/);
 wa.listeners.click({preventDefault:()=>assert.fail('El pedido debe poder abrir WhatsApp')});
 assert.equal(a.elem('nv3172-clear').disabled,true);
 assert.equal(a.elem('nv3172-wa').hidden,true);
 a.button('Todos').onclick();
 const full=new URL(a.elem('nv3172-wa').attributes.href).searchParams.get('text');
 assert.match(full,/OTRAS NOTAS \(SIN CÓDIGO VERIFICADO\)\n• Sin identificar \| 2 \| Brocas/);
 a.button('Truper').onclick();a.events.offline();assert.equal(wa.hasAttribute('href'),false);assert.equal(preview.hidden,false);
});

test('Plomería y Electricidad se guardan con y sin código, se separan sin red y comparten solo su pedido',async t=>{
 const root=process.env.NAVARRO_WINDOWS_FALTANTES_MODULE?fs.mkdtempSync(path.join(os.tmpdir(),'nav-proveedores-')):null;
 const srv=backend(root);t.after(()=>{srv.db.close();if(root)fs.rmSync(root,{recursive:true,force:true})});
 srv.execute(who,{action:'append',id:crypto.randomUUID(),text:'TRUPER | 13470 | 2 | Lubricante\nNota libre anterior\nPLOMERIA | C-01 | 5 | No reclasificar notas anteriores'});
 const storage=paired(),net={online:false,fetch:async(_url,opts)=>reply(srv.execute(who,JSON.parse(opts.body)))};
 const enter=(a,id,text,event='input')=>{const el=a.elem('nv3187-'+id);el.value=text;el.listeners[event]()};
 const a=app(storage,net);a.open();a.button('Plomería').onclick();
 enter(a,'description','Tubo PVC sanitario 2 pulgadas');enter(a,'qty','2,5');enter(a,'unit','m','change');
 const b=app(storage,net);b.open();b.button('Plomería').onclick();assert.equal(b.elem('nv3187-description').value,'Tubo PVC sanitario 2 pulgadas');b.elem('nv3187-add').onclick();
 assert.match(b.elem('nv3185-local').value,/— \| 2\.5 m \| Tubo PVC/);
 b.button('Electricidad').onclick();
 assert.equal(b.elem('nv3185-pendientes').hidden,true);
 enter(b,'description','Interruptor doble');enter(b,'code','0008-A');enter(b,'qty','7');enter(b,'unit','pzas.','change');
 b.elem('nv3187-add').onclick();
 assert.match(b.elem('nv3185-local').value,/0008-A \| 7 pzas\. \| Interruptor doble/);
 assert.doesNotMatch(b.elem('nv3185-local').value,/Tubo PVC/);
 assert.equal(JSON.parse(storage.get(devKey)).queue.length,2);
 b.done();
 net.online=true;b.events.online();await flush();assert.equal(JSON.parse(storage.get(devKey)).queue.length,0);
 b.open();await flush();b.button('Plomería').onclick();
 const link=()=>new URL(b.elem('nv3186-truper-wa').attributes.href).searchParams.get('text');
 assert.match(link(),/PEDIDO PLOMERÍA[\s\S]*2\.5 m[\s\S]*Tubo PVC/);
 assert.doesNotMatch(link(),/Electricidad|Interruptor|Lubricante|No reclasificar/);
 b.button('Electricidad').onclick();
 assert.match(link(),/PEDIDO ELECTRICIDAD[\s\S]*0008-A[\s\S]*7 pzas\.[\s\S]*Interruptor doble/);
 assert.doesNotMatch(link(),/Tubo PVC|Lubricante/);
 b.button('Otras notas').onclick();await flush();
 assert.equal(b.elem('nv3173-list').value,'Nota libre anterior\nPLOMERIA | C-01 | 5 | No reclasificar notas anteriores');
 b.button('Todos').onclick();
 const full=new URL(b.elem('nv3172-wa').attributes.href).searchParams.get('text');
 assert.match(full,/TRUPER[\s\S]*Lubricante[\s\S]*PLOMERÍA[\s\S]*Tubo PVC[\s\S]*ELECTRICIDAD[\s\S]*Interruptor doble[\s\S]*OTRAS NOTAS/);
 assert.equal(b.elem('nv3172-clear').disabled,true);
});
