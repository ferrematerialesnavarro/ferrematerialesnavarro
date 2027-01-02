/* Run against a local HTTP server: NAVARRO_TEST_URL=http://127.0.0.1:8111/navarro360-movil/index.html node tools/navarro_v3351_cantidad_test.cjs
   Requires Playwright and Chromium. CHROMIUM_EXECUTABLE can select an installed binary.
   All carts and pairing data live only in isolated test browser contexts. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.NAVARRO_TEST_URL||'http://127.0.0.1:8111/navarro360-movil/index.html';
const origin=new URL(url).origin;
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let checks=0;
 try{
  for(const width of [1280,390])for(const linked of [false,true]){
   const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<700,isMobile:width<700,serviceWorkers:'block'});
   await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   if(linked)await ctx.addInitScript(()=>{
    localStorage.setItem('navarro360_print_bridge_pair_v1',JSON.stringify({url:'https://prueba.ngrok-free.dev',token:'a'.repeat(64)}));
    localStorage.setItem('navarro360_codigo_caja_v1','PABLO');
   });
   const page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
   try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
    await page.waitForFunction(()=>!!window.NAVARRO_CATALOGO_V3083&&!!window.NAVARRO_COBRO_RAPIDO_V3079,null,{timeout:30000});
    assert.equal(await page.evaluate(()=>window.NAVARRO_COBRO_RAPIDO_V3079.linked()),linked);
    const field=page.locator(width<700?'#search-mobile':'#search');
    for(const [query,quantity] of [
     ['4 codos',4],['5 cementos',5],['cuatro codos PVC 1/2',4],
     ['5 piezas de codo',5],['treinta y dos tornillos',32],
     ['codo PVC 1/2',0],['cemento gris',0],['picaporte',0]
    ]){
     // Voice recognition commits its transcript with an input event.
     await field.evaluate((el,q)=>{el.value=q;el.dispatchEvent(new Event('input',{bubbles:true}));},query);
     const snap=await page.evaluate(q=>{const s=window.NAVARRO_CATALOGO_V3083.searchSnapshot(q);return {quantity:s.requestedQuantity||0,count:s.rows.length}},query);
     assert.equal(snap.quantity,quantity,query);assert.ok(snap.count>0,query);checks++;
    }
    for(const q of ['4 pulgadas','20 AWG cable','1/2 codo','7500464240798','2 x 4'])
     assert.equal(await page.evaluate(q=>window.NAVARRO_CANTIDAD_BUSQUEDA_V3351.parse(q),q),null,q);
    for(const [query,unit] of [['4 metros de cable duplex 20','m'],['5 kilos de alambre recocido','kg'],['3 litros de pintura','L']]){
     await field.fill(query);
     const result=await page.evaluate(q=>{const s=window.NAVARRO_CATALOGO_V3083.searchSnapshot(q);return {unit:s.requestedUnit,qty:s.requestedQuantity,count:s.rows.length}},query);
     assert.equal(result.unit,unit,query);assert.ok(result.count>0,query);checks++;
    }
    for(const [query,quantity] of [['4 codos',4],['5 cementos',5],['4 metros de cable duplex 20',4]]){
     await field.fill(query);
     const btn=page.locator('#products [data-nv3351-qty]').first();
     await btn.waitFor({state:'attached',timeout:15000});
     const id=await btn.getAttribute('data-nv3351-qty');
     const get=()=>page.evaluate(id=>window.NAVARRO_CARRITO_EN_VIVO_V66.snapshot()[id]||0,id);
     const before=await get();
     // Dispatch the same click as selecting a card; the result must persist.
     await btn.evaluate(el=>el.click());
     assert.equal(await get(),before+quantity,query);
     const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('navarro_cart_v1')||'{}')[id]||0,id);
     assert.equal(saved,before+quantity,'persistencia '+query);checks++;
    }
    await field.fill('picaporte');
    const card=page.locator('#products article[data-card]').first();await card.waitFor({state:'attached'});
    const id=await card.getAttribute('data-card');
    const before=await page.evaluate(id=>window.NAVARRO_CARRITO_EN_VIVO_V66.snapshot()[id]||0,id);
    await card.evaluate(el=>el.click());
    const after=await page.evaluate(id=>window.NAVARRO_CARRITO_EN_VIVO_V66.snapshot()[id]||0,id);
    assert.equal(after,before+1,'búsqueda normal');checks++;
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  }
 }finally{await browser.close();}
 console.log('Cantidad en buscador: '+checks+' comprobaciones aprobadas (PC/móvil, invitado/caja simulada).');
})().catch(e=>{console.error(e);process.exit(1)});
