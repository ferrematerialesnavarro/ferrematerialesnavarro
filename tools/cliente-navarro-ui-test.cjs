// Requiere playwright y Chromium. No usa una cuenta ni un servidor real.
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../navarro360-movil');
const server=http.createServer((req,res)=>{
 let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+(rel==='/'?'/index.html':rel));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 try{const data=fs.readFileSync(file);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css'})[path.extname(file)]||'application/octet-stream'}).end(data)}catch{res.writeHead(404).end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
   const page=await browser.newPage({viewport,serviceWorkers:'block'});let profile=null,created=0,moduleRequests=0,apiRequests=0;
   await page.route('**/*',async route=>{
    const url=route.request().url();
    if(url.includes('/cliente-navarro-v1.js'))moduleRequests++;
    if(url.includes('/cliente-navarro-config.js'))return route.fulfill({contentType:'application/javascript',body:"window.NAVARRO_CLIENTE_CONFIG={url:'https://demo.supabase.co',publishableKey:'sb_publishable_test123456789012345',privacyUrl:'https://example.com/privacidad'};"});
    if(url.startsWith('https://demo.supabase.co/')){
     apiRequests++;
     let data={};const req=route.request(),body=req.postDataJSON()||{};
     if(url.includes('grant_type=password'))data={access_token:'test-access',refresh_token:'test-refresh',expires_in:3600};
     else if(url.includes('cn_mi_cuenta'))data={perfil:profile,cupon_disponible:true,pedidos:[]};
     else if(url.includes('cn_perfil')){profile={nombre:body.p_nombre,telefono:body.p_telefono,domicilio:body.p_domicilio,promociones:body.p_promociones};data=profile}
     else if(url.includes('cn_recuperar_solicitud'))data=null;
     else if(url.includes('cn_cotizar'))data={lineas:[{codigo:'12345',nombre:'CODO',cantidad:2,unitario:15000,importe:30000}],subtotal:30000,base_cupon:30000,cupon_disponible:true};
     else if(url.includes('cn_pedido')){created++;data={id:'11111111-1111-4111-8111-111111111111',estado:'pendiente',lineas:body.p_cotizacion,subtotal:30000,descuento:1500,domicilio:body.p_domicilio}}
     return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data),headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST,GET,PUT,OPTIONS'}});
    }
    if(!url.startsWith('http://127.0.0.1:'))return route.abort();
    return route.continue();
   });
   await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
   assert.equal(moduleRequests,0);assert.equal(apiRequests,0);
   await page.getByRole('button',{name:'Mi cuenta',exact:true}).click();
   assert.equal(moduleRequests,1);assert.equal(apiRequests,0);
   await page.getByLabel('Correo electrónico').fill('ana@example.com');
   await page.getByLabel('Contraseña',{exact:true}).fill('test-password-123');
   await page.getByRole('button',{name:'Iniciar sesión'}).click();
   await page.waitForTimeout(500); if(!await page.locator('#cn-dialog').getByLabel('Nombre',{exact:true}).count()) throw Error('Estado login: '+await page.locator('#cn-dialog').innerText());
   await page.locator('#cn-dialog').getByLabel('Nombre',{exact:true}).fill('Ana López');
   await page.getByLabel('Celular (10 dígitos)').fill('3312345678');
   await page.getByLabel('Domicilio (opcional)').fill('Calle 123 Guadalajara');
   await page.locator('#cn-dialog input[required][type=checkbox]').check();
   await page.getByRole('button',{name:'Guardar datos'}).click();
   await page.getByText('Hola, Ana López').waitFor();
   await page.evaluate(()=>{localStorage.setItem('navarro_cart_v1',JSON.stringify({'12345':2}));window.NAVARRO_PRECIOS_CATALOGO={get:()=>({cents:15000})}});
   await page.getByRole('button',{name:'Pedir con mi cuenta'}).click();
   await page.getByText(/Total productos:/).waitFor();
   await page.getByRole('button',{name:'Preparar pedido para WhatsApp'}).click();
   await page.getByRole('link',{name:'Enviar por WhatsApp'}).waitFor();
   assert.equal(created,1);
   const href=await page.getByRole('link',{name:'Enviar por WhatsApp'}).getAttribute('href');assert.match(href,/wa.me\/525639129040/);
   await page.close();
  }
  console.log('OK: cuenta, domicilio y cupón en móvil y escritorio (API simulada)');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
