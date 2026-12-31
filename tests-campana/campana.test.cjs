const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../navarro360-movil'),core=require(path.join(dir,'campana-core-v1.js'));
test('cantidades decimales seguras',()=>{
 assert.equal(core.parseQty('1.25'),1250);assert.equal(core.parseQty('0,125'),125);assert.equal(core.parseQty('9999.999'),9999999);
 for(const x of ['0','-1','1e3','10000','1.2345','NaN',''])assert.equal(core.parseQty(x),0);
});
test('redondeo por renglón y totales',()=>{
 assert.equal(core.lineCents(1500,199),299);
 assert.equal(core.totalCents([['7501234567890',1500],['7501234567891',1000]],new Map([['7501234567890',199],['7501234567891',100]])),399);
 assert.equal(core.totalCents([['7501234567890',1000]],new Map()),null);
});
test('no duplica ni acepta códigos inválidos',()=>{
 assert.deepEqual(core.cleanList([['7501234567890',1000],['7501234567890',2000],['bad',1000],['00000',1000]]),[['7501234567890',1000]]);
 assert.equal(core.qtyText(1005),'1.005');assert.equal(core.qtyText(1200),'1.2');
});
test('colecciones completas y fotografías válidas',()=>{
 const data=JSON.parse(fs.readFileSync(path.join(dir,'campana-catalogo-v1.json'))),w={};
 vm.runInNewContext(fs.readFileSync(path.join(dir,'campana-colecciones-v1.js'),'utf8'),{window:w});
 const cs=w.NAVARRO_CAMP_COLLECTIONS,covered=new Set(cs.flatMap(c=>c.departments));
 assert.equal(new Set(data.products.map(p=>p.id)).size,data.products.length);
 for(const p of data.products){assert.ok(covered.has(p.department),p.department);assert.ok(fs.existsSync(path.join(dir,p.photo)),p.id)}
 for(const c of cs){const html=fs.readFileSync(path.join(dir,'coleccion-'+c.id+'.html'),'utf8');assert.match(html,new RegExp('data-collection="'+c.id+'"'));assert.ok(fs.existsSync(path.join(dir,'campana-social-'+c.id+'.jpg')))}
});
