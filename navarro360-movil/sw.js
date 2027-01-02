/* NAVARRO V3155: copia completa del catálogo, sin autorizar escrituras offline. */
'use strict';
importScripts('./pedido-cola-v3202.js?v=3255-producto-activo');
self.addEventListener('sync',event=>{
 if(event.tag!==self.NAVARRO_PEDIDOS_COLA.syncTag)return;
 event.waitUntil(self.NAVARRO_PEDIDOS_COLA.flush(true).then(({pending})=>{if(pending)throw Error('Quedan pedidos por registrar.');}));
});
const BUILD=3352;
const PREFIX='navarro360-fullstore-',VERSION=PREFIX+'v'+BUILD+'-offline-folios',EXTRAS=VERSION+'-extras';
const BASE=new URL('./',self.location.href),INDEX=new URL('index.html',BASE).href,OFFLINE=new URL('offline.html',BASE).href;
const PUBLIC=new URL('altas-publicas-v25/catalogo.json',BASE).href;
const REQUIRED=["./campana-fotos-map-v1.js?v=3350","./enlace-producto-v3342.js?v=3342","./etiquetas-ficha-v3339.js?v=3339","./envio-externo-v3326.js?v=3326","./pago-mixto-v3316.js?v=3317-pagos-costo","./precio-compra-checkout-v1.js?v=3325-credito-automatico","./centro-sincronizacion-v3315.js?v=3346-lan-lectura","./busqueda-voz-v3342.js?v=3342","./pinturas-nav.js?v=3288-departamentos","./tornilleria-nav.js?v=3288-departamentos","./jardineria-nav.js?v=3288-departamentos","./banos-nav.js?v=3288-departamentos","./herrajes-nav.js?v=3288-departamentos","./materiales-destacados-v2.js?v=3288-departamentos","./fotos-referencia-v3278.js","./assets/navarro-referencias-familia-v3278.webp","./assets/navarro-referencias-familia-b-v3278.webp","./assets/navarro-referencias-familia-c-v3278.webp","./catalogo-disponibilidad-v1.js?v=3315-centro-sync","./faltantes-v3173.js?v=3344-mostrador","./faltantes-urrea-indice-v3.json","./faltantes-truper-v3184.js?v=3251-fracciones-guion","./faltantes-truper-indice-v1.json","./catalogo-navarro-v71.js","./tienda-estilos-v71.css?v=72-scroll-cart","./manifest.webmanifest","./electricidad.css?v=6","./puente-transporte-v3104.js?v=3147-red-automatica","./navarro-v40-mejoras.js?v=3322-velocidad","./lector-usb-v42.js?v=3272-lector","./fotos-plomeria-carrito-v47.js?v=47","./truper-fotos-catalogo-v53.js?v=53","./truper-fotos-integracion-v48.js?v=52","./carrito-fotos-v44.js?v=3141-fotos-compartidas","./buscar-foto-v57.js?v=3032-stock","./fotos-centradas-v58.css?v=3252-spray","./fotos-centradas-v58.js?v=3252-spray","./tarjetas-movil-v59.css?v=59","./tarjetas-boceto-v60.css?v=60","./carrito-scroll-v3021.css?v=3073-fluido","./mostrador-v3084.css?v=3344-mostrador","./stock-visible-v3022.css?v=3032","./catalogo-navarro-v71.js?v=3072","./actualizacion-catalogo-20261123.js?v=3072","./existencias-completas-20261123.js?v=3072","./destacados-navarro-v71.js?v=3075-materiales","./plomeria-base-v71.js?v=3296-fluido","./genericos-verificados-v71.js?v=3072","./atlas-fotos-v71.js","./electricidad-nav.js?v=3296-fluido","./cantidad-busqueda-v3351.js?v=3352","./buscador-completo.js?v=3352-cantidad","./familias-alta-v1.js","./familias-base-v1.js","./tienda-app-v25.js?v=3352-cantidad","./altas-publicas-v25.js?v=3233-foto-catalogo","./cobro-rapido-v3079.js?v=3089-cursor","./mostrador-v3080.js?v=3344-mostrador","./carrito-seguro.js?v=3343-carrito-ui","./ticket-directo-v1.js?v=3321-impresion-offline","./cobranza-entrega-v1.js?v=3109-domicilios-locales","./historial-tickets-v1.js?v=3321-impresion-offline","./caja-identidad-v1.js?v=13-ocultar-caja-activa","./impresion-automatica-v1.js?v=3345-diario-seguro","./pedido-cola-v3202.js?v=3255-producto-activo","./caja-expres-v3.js?v=3317-pagos-costo","./corte-caja-v1.js?v=3317-pagos-costo","./arqueo-efectivo-v1.js?v=3231-aviso-arqueo","./reportes-diarios-v1.js?v=3317-pagos-costo","./respaldo-datos-v1.js?v=3254-respaldo-folios","./fotos-recuperadas.js?v=3288-departamentos","./escaner-barras.js?v=3342-lectura-todas-cajas","./inventario-lan-lectura-v3346.js?v=3346","./inventario-stock-publico.js?v=3346-lan-lectura","./altas-inteligentes-v3082.js?v=3335-alta-original","./agregar-productos-v28-4.js?v=3335-google","./escaneo-altas-v28-3.js?v=3120-alta-pasos","./editar-productos-v25.js?v=3239-camara-caja","./centro-admin-movil-v27-1.js?v=3152-stock-movil","./centro-admin-ampliado-v27-1.js?v=3152-stock-movil","./acceso-admin-v27-2.js?v=3152-stock-movil","./inventario-integral-v29.js?v=3063-auditoria","./ventas-espera-v1.js?v=3148-carlos","./inventario-fisico-v298.js?v=3153-inventario-continuo","./clientes-creditos-v299.js?v=3317-pagos-costo","./precios-oficiales-v3039.js?v=3243-controles-tarjeta","./fichas-oficiales-v3095.js?v=3243-controles-tarjeta","./compras-control-v3042.js?v=3285-costo-preciso","./costo-ficha-privada-v3204.js?v=3348-costos-conflicto","./recepcion-mercancia-v3050.js?v=3095-fichas","./ordenes-compra-v3052.js?v=3095-fichas","./cuentas-proveedores-v3053.js?v=3053","./repartos-v3054.js?v=3054","./rentabilidad-v3055.js?v=3055","./frecuentes-v3060.js?v=3060","./notificaciones-v3061.js?v=3066-cierre","./complementos-v3065.js?v=stock-persistente-1","./vincular-caja-v3070.js?v=3313-offline-estable","./notificaciones-v3059.js?v=3059","./atajos-movil-v3103.js?v=3347-devoluciones","./cotizador-inteligente-v3101.js?v=3101","./diagnostico-v3106.js?v=3200-vinculo-en-estado","./cobranza-movil-v3114.js?v=3115-express"].map(x=>new URL(x,BASE).href);
const SHELL=[INDEX,OFFLINE,...REQUIRED];
const REQUIRED_SET=new Set(SHELL);
const MAX_TOTAL=90*1024*1024,MAX_FILE=24*1024*1024;
const SCANNER_CACHE='navarro360-scanner-libs-v1';
const SCANNER_GROUPS=[
 ['https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js','https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'],
 ['https://cdn.jsdelivr.net/npm/@ericblade/quagga2@1.12.1/dist/quagga.min.js','https://unpkg.com/@ericblade/quagga2@1.12.1/dist/quagga.min.js']
];
const SCANNER_URLS=new Set(SCANNER_GROUPS.flat());
let scannerPreparing=null,scannerAttempt=0;
async function scannerStatus(){
 const cache=await caches.open(SCANNER_CACHE);
 const available=await Promise.all(SCANNER_GROUPS.map(async group=>(await Promise.all(group.map(url=>cache.match(url)))).some(Boolean)));
 return {scannerReady:available.every(Boolean),scannerPrimary:available[0],scannerAlternative:available[1]};
}
async function scannerResource(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{
  const res=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal});
  if(!res.ok||res.type!=='cors'||!/(?:javascript|ecmascript)/i.test(res.headers.get('content-type')||''))throw Error('Motor inválido');
  const bytes=await res.clone().arrayBuffer();if(bytes.byteLength<10000||bytes.byteLength>8*1024*1024)throw Error('Tamaño de motor inválido');
  await (await caches.open(SCANNER_CACHE)).put(url,res.clone());return res;
 }finally{clearTimeout(timer)}
}
async function prepareScanner(force=false){
 if(scannerPreparing)return scannerPreparing;
 if(!force&&Date.now()-scannerAttempt<30000)return;
 scannerAttempt=Date.now();
 scannerPreparing=(async()=>{
  const cache=await caches.open(SCANNER_CACHE);
  await Promise.allSettled(SCANNER_GROUPS.map(async group=>{
   for(const url of group)if(await cache.match(url))return;
   for(const url of group)try{await scannerResource(url);return}catch{}
  }));
 })().finally(()=>{scannerPreparing=null});
 return scannerPreparing;
}
async function scannerFetch(request){
 const cache=await caches.open(SCANNER_CACHE),group=SCANNER_GROUPS.find(g=>g.includes(request.url))||[request.url];
 for(const url of [request.url,...group.filter(u=>u!==request.url)]){const saved=await cache.match(url);if(saved)return saved;}
 try{return await scannerResource(request.url)}catch{return Response.error()}
}
const offlineClients=new Set();
function rememberOffline(id){if(!id)return;offlineClients.add(id);if(offlineClients.size>100)offlineClients.delete(offlineClients.values().next().value)}
function within(u){return u.origin===BASE.origin&&u.pathname.startsWith(BASE.pathname)}
function isCatalog(u){return u.origin===BASE.origin&&(u.pathname===BASE.pathname||u.pathname===new URL(INDEX).pathname)}
function publicPath(u){return u.origin===BASE.origin&&u.pathname===new URL(PUBLIC).pathname}
function isExtra(u){return within(u)&&/\.(?:png|jpe?g|webp|svg|ico)$/i.test(u.pathname)}
async function network(request,ms=12000){const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),ms);try{return await fetch(new Request(request,{cache:'reload',signal:ctrl.signal}))}finally{clearTimeout(timer)}}
async function requiredResponse(url){
 const res=await network(url,30000);
 if(!res.ok||res.type!=='basic')throw Error('Falta recurso de catálogo: '+new URL(url).pathname);
 const bytes=await res.clone().arrayBuffer();if(!bytes.byteLength||bytes.byteLength>MAX_FILE)throw Error('Recurso fuera de límite');
 const type=res.headers.get('content-type')||'';
 if(/\.(?:js|css)(?:\?|$)/.test(url)&&/text\/html/i.test(type))throw Error('Recurso inválido');
 return {res,size:bytes.byteLength};
}
function offlineHTML(html,at){
 const marker='<script>window.NAVARRO_OFFLINE_SNAPSHOT={build:'+BUILD+',at:'+JSON.stringify(at)+'};<\/script>';
 return html.replace(/<head\b[^>]*>/i,m=>m+marker);
}
function validPublic(data){
 return data?.version===25&&Number.isFinite(Date.parse(data.updatedAt))&&Array.isArray(data.products)&&data.products.length<=1000&&data.aliases&&typeof data.aliases==='object'&&!Array.isArray(data.aliases)&&new Set(data.products.map(p=>p?.code)).size===data.products.length&&data.products.every(p=>p&&typeof p.code==='string'&&/^\d{5,30}$/.test(p.code)&&typeof p.name==='string'&&p.name.length>=3&&Number.isFinite(p.price)&&p.price>0&&Number.isFinite(p.stock)&&p.stock>=0&&['Construcción','Plomería','Electricidad','Herramientas','Pintura','Todos'].includes(p.cat)&&['pieza','metro','kilo','litro'].includes(p.unit));
}
let publicWrite=Promise.resolve();
function refreshPublicCache(response){
 const task=async()=>{if(!response.ok||response.type!=='basic')return;const body=await response.text();if(body.length>MAX_FILE)return;const data=JSON.parse(body);if(!validPublic(data))return;const cache=await caches.open(VERSION),old=await cache.match(PUBLIC);let at=0;try{at=Date.parse((await old?.json())?.updatedAt)||0}catch{}if(Date.parse(data.updatedAt)<=at)return;await cache.put(PUBLIC,new Response(body,{headers:{'content-type':'application/json; charset=utf-8'}}))};
 publicWrite=publicWrite.then(task,task).catch(()=>{});return publicWrite;
}
 const readyMarker=new URL('__navarro_offline_ready__',BASE).href;
 const buildNumber=k=>Number(/^navarro360-fullstore-v(\d+)-offline-folios$/.exec(k)?.[1]||0);
 async function previousBuilds(){
  const keys=(await caches.keys()).filter(k=>buildNumber(k)>0&&buildNumber(k)<BUILD).sort((a,b)=>buildNumber(b)-buildNumber(a));
  const ready=[];
  for(const k of keys){try{const c=await caches.open(k),r=await c.match(readyMarker),m=await r?.json();if(m?.build===buildNumber(k)&&await c.match(INDEX))ready.push(k)}catch{}}
  return ready;
 }
 async function cachedVersioned(request){
  const current=await caches.open(VERSION),same=await current.match(request);
  if(same)return same;
  for(const k of await previousBuilds()){const c=await caches.open(k),r=await c.match(request);if(r)return r;}
  return await (await caches.open(EXTRAS)).match(request)||null;
 }
 async function newestPublic(incoming){
  let best=null,bestAt=0;
  const options=[...(incoming?[incoming]:[])];
  try{const current=await caches.open(VERSION),r=await current.match(PUBLIC);if(r)options.push(r);}catch{}
  for(const k of await previousBuilds())try{const r=await (await caches.open(k)).match(PUBLIC);if(r)options.push(r);}catch{}
  for(const res of options)try{
   const data=await res.clone().json(),at=Date.parse(data.updatedAt);
   if(validPublic(data)&&at>bestAt){best=res;bestAt=at;}
  }catch{}
  return best;
 }
 async function serveOfflinePage(clientId){
  const cache=await caches.open(VERSION);
  const state=await readiness();
  if(state.ready){const page=await cache.match(INDEX);if(page){rememberOffline(clientId);return page;}}
  for(const k of await previousBuilds()){const page=await (await caches.open(k)).match(INDEX);if(page){rememberOffline(clientId);return page;}}
  return await cache.match(OFFLINE)||new Response('NAVARRO: conecta Internet para preparar el catálogo.',{status:503});
 }
async function prepare(){
 // Keep one previous complete build while assembling the new build.
 const previous=(await previousBuilds())[0];
 for(const k of await caches.keys()){
  if(k.startsWith(PREFIX)&&![VERSION,EXTRAS,previous,previous+'-extras'].includes(k)&&buildNumber(k.replace(/-extras$/,''))<BUILD)await caches.delete(k);
 }
 const cache=await caches.open(VERSION);
 const entry=await requiredResponse(INDEX);
 const html=await entry.res.text();
 if(!html.includes('name="navarro-offline-build" content="'+BUILD+'"'))throw Error('Publicación aún no coincide con V'+BUILD);
 const at=new Date().toISOString();let size=entry.size;
 // Conserva una versión coherente: no se activa hasta que estén todos los archivos.
 for(let i=0;i<REQUIRED.length;i+=4){
  const batch=await Promise.all(REQUIRED.slice(i,i+4).map(async url=>({url,...await requiredResponse(url)})));
  for(const item of batch){size+=item.size;if(size>MAX_TOTAL)throw Error('Copia de catálogo demasiado grande');await cache.put(item.url,item.res)}
 }
 const off=await requiredResponse(OFFLINE);await cache.put(OFFLINE,off.res);
 let pub=null;try{pub=await requiredResponse(PUBLIC)}catch{}
 const valid=await newestPublic(pub?.res);
 if(!valid)throw Error('Catálogo de altas inválido');
 const pubSize=(await valid.clone().arrayBuffer()).byteLength;
 await cache.put(PUBLIC,valid);
 await cache.put(INDEX,new Response(offlineHTML(html,at),{headers:{'content-type':'text/html; charset=utf-8','X-Navarro-Offline-Snapshot':'1'}}));
 await cache.put(new URL('__navarro_offline_ready__',BASE).href,new Response(JSON.stringify({build:BUILD,at,files:REQUIRED.length+3,bytes:size+off.size+pubSize}),{headers:{'content-type':'application/json'}}));
}
async function readiness(){
 const cache=await caches.open(VERSION),r=await cache.match(new URL('__navarro_offline_ready__',BASE).href);
 if(!r)return {ready:false,build:BUILD};
 const checks=await Promise.all([...SHELL,PUBLIC].map(url=>cache.match(url)));
 return {...await r.json(),ready:checks.every(Boolean),...await scannerStatus()};
}
self.addEventListener('install',e=>e.waitUntil((async()=>{try{await prepare();await prepareScanner(true).catch(()=>{});await self.skipWaiting()}catch(err){await caches.delete(VERSION);throw err}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const state=await readiness();if(!state.ready)throw Error('Copia incompleta');
 await self.clients.claim();
 const previous=(await previousBuilds())[0];const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&![VERSION,EXTRAS,previous,previous+'-extras'].includes(k)).map(k=>caches.delete(k)));
})()));
self.addEventListener('message',e=>{if(e.data?.type==='NAVARRO_OFFLINE_STATUS')e.waitUntil((async()=>{try{const x=await readiness();e.ports[0]?.postMessage(x);if(x.ready&&!x.scannerReady&&self.navigator?.onLine!==false)await prepareScanner()}catch{e.ports[0]?.postMessage({ready:false,build:BUILD})}})())});
async function extra(request,response){if(!response.ok||response.type!=='basic')return;const length=Number(response.headers.get('content-length'));if(!Number.isFinite(length)||length<=0||length>600000)return;const c=await caches.open(EXTRAS);await c.put(request,response);const keys=await c.keys();for(const k of keys.slice(0,Math.max(0,keys.length-160)))await c.delete(k)}
self.addEventListener('fetch',e=>{
 const request=e.request;if(request.method!=='GET')return;
 const u=new URL(request.url);if(SCANNER_URLS.has(u.href)&&request.destination==='script'&&request.mode==='cors'){e.respondWith(scannerFetch(request));return}if(!within(u))return;
 if(request.mode==='navigate'){
  if(!isCatalog(u))return;
  e.respondWith((async()=>{
   if(self.navigator?.onLine===false)return serveOfflinePage(e.resultingClientId);
   try{const response=await network(request,10000);if(response.ok){offlineClients.delete(e.resultingClientId);return response}}catch{}
   return serveOfflinePage(e.resultingClientId);
  })());return;
 }
 if(publicPath(u)){
  e.respondWith((async()=>{
   if(self.navigator?.onLine!==false)try{const live=await network(request);if(live.ok){
     const data=await live.clone().json(),cached=await newestPublic(live.clone());
     if(validPublic(data)&&cached){const best=await cached.clone().json();if(Date.parse(data.updatedAt)>=Date.parse(best.updatedAt)){e.waitUntil(refreshPublicCache(live.clone()));return live}}
   }}catch{}
   const res=await newestPublic(null);if(!res)return Response.error();
   return new Response(await res.arrayBuffer(),{headers:{'content-type':'application/json','X-Navarro-Offline-Snapshot':'1'}});
  })());return;
 }
 if(REQUIRED_SET.has(u.href)||isExtra(u)||/\.(?:js|css|json|webmanifest)$/i.test(u.pathname)){
  e.respondWith((async()=>{
   // Al abrir la copia sin Internet, no esperar la red para cada uno de los archivos.
   if(offlineClients.has(e.clientId)||self.navigator?.onLine===false){const cached=await cachedVersioned(request);if(cached)return cached;if(self.navigator?.onLine===false)return Response.error();}
   try{
    const res=await network(request);
    const badScript=/\.(?:js|css)(?:\?|$)/i.test(u.href)&&/text\/html/i.test(res.headers.get('content-type')||'');
    if(res.ok&&!badScript){if(isExtra(u))e.waitUntil(extra(request,res.clone()).catch(()=>{}));return res;}
    const cached=await cachedVersioned(request);if(cached)return cached;return res;
   }catch{return await cachedVersioned(request)||Response.error()}
  })());
 }
});