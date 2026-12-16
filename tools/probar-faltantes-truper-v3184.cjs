const {test}=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const w=path.join(__dirname,'..','navarro360-movil');
const src=name=>fs.readFileSync(path.join(w,name),'utf8');
const rows=JSON.parse(src('faltantes-truper-indice-v1.json'));
const win={};vm.runInNewContext(src('catalogo-navarro-v71.js'),{window:win});
vm.runInNewContext(src('actualizacion-catalogo-20261123.js'),{window:win});
const {create}=require('../navarro360-movil/faltantes-truper-v3184.js'),core=create(rows,win.NAVARRO_DB);
test('15,646 pares únicos. El índice público únicamente exporta EAN, código y clave',()=>{
 assert.equal(rows.length,15646);assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);assert.equal(new Set(rows.map(r=>r[1])).size,rows.length);
 assert.ok(rows.every(r=>r.length===3&&r.every(x=>typeof x==='string')));
 assert.equal(core.search('7506240653295')[0].code,'13470');assert.equal(core.search('13470')[0].ean,'7506240653295');
 assert.equal(core.search('WT-350')[0].code,'13470');assert.ok(core.search('lubricante multiusos').some(x=>x.code==='13470'));
 const catalog=new Set(win.NAVARRO_DB.map(r=>String(r[0])));
 assert.ok(rows.every(r=>catalog.has(r[0])));
});
test('El pedido suma dos cajas, exporta solo verificados y conserva notas aparte',()=>{
 const first=core.line(core.search('13470')[0],2),second=core.line(core.search('13470')[0],5);
 const other=['Spray negro','TRUPER | 999999 | 100 | no verificado'];
 const result=core.classify([first,...other,second].join('\n'));
 assert.equal(result.clipboard,'13470\t7');assert.deepEqual(result.other,other);
 assert.throws(()=>core.line(core.search('13470')[0],1.25));assert.throws(()=>core.line({ean:'7506240653295'},2));
 const over=core.classify([core.line(core.search('13470')[0],99999),first].join('\n'));
 assert.deepEqual(over.overflow,['13470']);assert.equal(over.clipboard,'');
});
test('El sitio carga el filtro y su índice con la misma versión offline',()=>{
 const html=src('index.html'),sw=src('sw.js');
 assert.ok(html.indexOf('src="./faltantes-truper-v3184.js?v=3187"')<html.indexOf('src="./faltantes-v3173.js?v=3187"'));
 for(const asset of ['faltantes-v3173.js?v=3187','faltantes-truper-v3184.js?v=3187','faltantes-truper-indice-v1.json'])assert.ok(sw.includes('"./'+asset+'"'));
 assert.ok(html.includes('name="navarro-offline-build" content="3189"'));
 assert.ok(sw.includes('name="navarro-offline-build" content="3189"'));
});

test('El bloc pide guardar Truper por la cola existente y conserva el borrador libre',async()=>{
 const elements=new Map();
 class El {
  constructor(tag){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this.value='';this.textContent='';this.style={};this.attributes={};}
  set id(x){elements.set(x,this);}
  append(x){this.children.push(x);}
  after(x){this.append(x);}
  before(x){this.append(x);}
  replaceChildren(){this.children=[];}
  setAttribute(k,v){this.attributes[k]=v;}
  removeAttribute(k){delete this.attributes[k];}
  hasAttribute(k){return k in this.attributes;}
  addEventListener(k,f){this.listeners[k]=f;}
  focus(){}
  select(){}
  showModal(){this.open=true;}
 }
 const anchor=new El('div'),body=new El('body'),storage=new Map(),writes=[];
 const deviceId='00000000-0000-4000-8000-000000000001',devKey='navarro-faltantes-v3173:'+deviceId;
 storage.set('navarro360_print_bridge_pair_v1',JSON.stringify({url:'https://api.ferrematerialesnavarro.bid',token:'a'.repeat(64)}));
 storage.set('navarro-inventario-device-v22',JSON.stringify({deviceId,deviceToken:'b'.repeat(64)}));
 let rev=5, value='Nota anterior';
 const window={
  NAVARRO_FALTANTES_TRUPER_V3184:{load:async()=>core},
  NAVARRO_COBRO_RAPIDO_V3079:{linked:()=>true},NAVARRO_PRINT_SILENCIOSA:{vinculado:()=>true},
  NAVARRO_PUENTE_TRANSPORTE_V3104:{fetch:async(_url,o)=>{
   const q=JSON.parse(o.body);if(q.action==='append'){writes.push(q.text);value+='\n'+q.text;rev++;}
   return {ok:true,json:async()=>({ok:true,version:3173,rev,text:value,ack:q.id})};
  }},addEventListener(){}
 };
 const ctx={window,document:{head:new El('head'),body,readyState:'complete',getElementById:id=>elements.get(id),querySelector:s=>s==='#catalogo .search-wrap'?anchor:null,createElement:tag=>new El(tag)},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},crypto:require('node:crypto').webcrypto,setInterval:()=>{},alert:assert.fail,navigator:{},AbortSignal};
 vm.runInNewContext(src('faltantes-v3173.js'),ctx);
 const flush=()=>new Promise(setImmediate),flatten=e=>[e,...e.children.flatMap(flatten)];
 const option=label=>flatten(body).find(e=>e.tagName==='button'&&e.textContent===label);
 elements.get('nv3172-faltantes').onclick();await flush();
 const draft=elements.get('nv3173-add');draft.value='Otro renglón sin guardar';draft.listeners.input();
 option('Truper').onclick();await flush();
 const query=elements.get('nv3184-truper-query');query.value='13470';query.listeners.input();
 flatten(elements.get('nv3184-truper-results')).find(e=>e.tagName==='button').onclick();
 elements.get('nv3184-truper-qty').value='2';
 option('Agregar Truper a faltantes').onclick();await flush();
 assert.equal(writes.length,1,JSON.stringify({status:elements.get('nv3172-status').textContent,store:storage.get(devKey)}));assert.match(writes[0],/^TRUPER \| 13470 \| 2 \| /);
 assert.equal(JSON.parse(storage.get(devKey)).draft,'Otro renglón sin guardar');
 assert.doesNotMatch(elements.get('nv3173-list').value,/Nota anterior/);
 option('Otras notas').onclick();assert.equal(elements.get('nv3173-list').value,'Nota anterior');
 option('Todos').onclick();assert.match(elements.get('nv3173-list').value,/Nota anterior\nTRUPER/);
});

test('El ejemplo de libreta conserva el formato de tres columnas y descripciones diferentes',()=>{
 const {formatNote,noteDate}=require('../navarro360-movil/faltantes-truper-v3184.js');
 const rows=[
  {code:'13878',qty:5,description:'Rodillo'},
  {code:'44328',qty:5,description:'Cincho negro 30 cm'},
  {code:'44325',qty:5,description:'Cincho negro 25 cm'},
  {code:'44326',qty:5,description:'Cincho negro 20 cm'}
 ];
 const out=formatNote({rows,date:noteDate(new Date('2026-12-16T04:00:00Z')),onlyTruper:true,monospace:false});
 assert.equal(out.split('\n').length,9);
 assert.match(out,/Fecha: 15\/12\/2026/);
 assert.match(out,/13878 +\| +5 \| Rodillo/);
 assert.match(out,/44328 +\| +5 \| Cincho negro 30 cm\n44325 +\| +5 \| Cincho negro 25 cm\n44326 +\| +5 \| Cincho negro 20 cm/);
});

test('Las categorías manuales conservan códigos exactos, unidades y notas originales',()=>{
 const {supplierLine,splitSuppliers}=require('../navarro360-movil/faltantes-truper-v3184.js');
 const plumbing=supplierLine('plomeria',{qty:'02,250',unit:'m',description:'Tubo 3/4'});
 const electric=supplierLine('electricidad',{code:'00009/AB',qty:'3',unit:'rollos',description:'Cable'});
 const older='ELECTRICIDAD | 01024 | 5 | Nota antigua';
 const got=splitSuppliers([plumbing,electric,older].join('\n'));
 assert.deepEqual(got.groups.plomeria,[{code:'—',qty:'2.25 m',description:'Tubo 3/4'}]);
 assert.deepEqual(got.groups.electricidad,[{code:'00009/AB',qty:'3 rollos',description:'Cable'}]);
 assert.equal(got.remaining,older);
 for(const q of ['0','-2','2e1','100000','1.1234','2 3'])assert.throws(()=>supplierLine('plomeria',{qty:q,description:'Tubo'}));
 assert.throws(()=>supplierLine('electricidad',{code:'100 \n 200',qty:'3',description:'Cable'}));
});
