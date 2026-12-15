/* NAVARRO V3171: copia completa del catálogo, sin autorizar escrituras offline. */
'use strict';
const PREFIX='navarro360-fullstore-',VERSION=PREFIX+'v3171-experiencia-offline',EXTRAS='navarro360-fotos-publicas-v1';
const BASE=new URL('./',self.location.href),INDEX=new URL('index.html',BASE).href,OFFLINE=new URL('offline.html',BASE).href;
const PUBLIC=new URL('altas-publicas-v25/catalogo.json',BASE).href;
const REQUIRED=["./catalogo-navarro-v71.js","./tienda-estilos-v71.css?v=72-scroll-cart","./manifest.webmanifest","./electricidad.css?v=6","./puente-transporte-v3104.js?v=3171-lan-resiliente","./navarro-v40-mejoras.js?v=3148-carlos","./lector-usb-v42.js?v=3133-alta-automatica","./fotos-plomeria-carrito-v47.js?v=47","./truper-fotos-catalogo-v53.js?v=53","./truper-fotos-integracion-v48.js?v=52","./carrito-fotos-v44.js?v=3141-fotos-compartidas","./buscar-foto-v57.js?v=3032-stock","./fotos-centradas-v58.css?v=58","./fotos-centradas-v58.js?v=58","./tarjetas-movil-v59.css?v=59","./tarjetas-boceto-v60.css?v=60","./carrito-scroll-v3021.css?v=3073-fluido","./mostrador-v3084.css?v=3084-dock2","./stock-visible-v3022.css?v=3032","./catalogo-navarro-v71.js?v=3072","./actualizacion-catalogo-20261123.js?v=3072","./existencias-completas-20261123.js?v=3072","./destacados-navarro-v71.js?v=3075-materiales","./plomeria-base-v71.js?v=3037-valvulas-hidraulico","./genericos-verificados-v71.js?v=3072","./atlas-fotos-v71.js","./electricidad-nav.js?v=7","./buscador-completo.js?v=3139-nombres-comerciales","./tienda-app-v25.js?v=3148-carlos","./altas-publicas-v25.js?v=3144-copia-local","./cobro-rapido-v3079.js?v=3089-cursor","./mostrador-v3080.js?v=3137-fraccion-universal","./carrito-seguro.js?v=3138-estabilidad","./ticket-directo-v1.js?v=3067-folios","./cobranza-entrega-v1.js?v=3109-domicilios-locales","./historial-tickets-v1.js?v=3145-folio-local","./caja-identidad-v1.js?v=13-ocultar-caja-activa","./impresion-automatica-v1.js?v=3149-recuperacion","./caja-expres-v3.js?v=3142-ticket-domicilio-unificado","./corte-caja-v1.js?v=2-metodos-pago","./arqueo-efectivo-v1.js?v=299-abonos","./reportes-diarios-v1.js?v=1-comparativos-caja","./respaldo-datos-v1.js?v=1-resguardar-recuperar","./fotos-recuperadas.js?v=3107c","./escaner-barras.js?v=3153-inventario-continuo","./inventario-stock-publico.js?v=3171-stock-estimado","./altas-inteligentes-v3082.js?v=3132-duplicar","./agregar-productos-v28-4.js?v=3148-carlos","./escaneo-altas-v28-3.js?v=3120-alta-pasos","./editar-productos-v25.js?v=3143-recuperar-fotos","./centro-admin-movil-v27-1.js?v=3152-stock-movil","./centro-admin-ampliado-v27-1.js?v=3152-stock-movil","./acceso-admin-v27-2.js?v=3152-stock-movil","./inventario-integral-v29.js?v=3063-auditoria","./ventas-espera-v1.js?v=3148-carlos","./inventario-fisico-v298.js?v=3153-inventario-continuo","./clientes-creditos-v299.js?v=3148-carlos","./precios-oficiales-v3039.js?v=3148-carlos","./fichas-oficiales-v3095.js?v=3148-carlos","./compras-control-v3042.js?v=3082-altas","./recepcion-mercancia-v3050.js?v=3095-fichas","./ordenes-compra-v3052.js?v=3095-fichas","./cuentas-proveedores-v3053.js?v=3053","./repartos-v3054.js?v=3054","./rentabilidad-v3055.js?v=3055","./frecuentes-v3060.js?v=3060","./notificaciones-v3061.js?v=3066-cierre","./complementos-v3065.js?v=stock-persistente-1","./vincular-caja-v3070.js?v=3148-carlos","./notificaciones-v3059.js?v=3059","./atajos-movil-v3103.js?v=3137-fraccion-universal","./cotizador-inteligente-v3101.js?v=3101","./diagnostico-v3106.js?v=3140-red-remota","./cobranza-movil-v3114.js?v=3115-express"].map(x=>new URL(x,BASE).href);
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
 const marker='<script>window.NAVARRO_OFFLINE_SNAPSHOT={build:3171,at:'+JSON.stringify(at)+'};<\/script>';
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
async function prepare(){
 const cache=await caches.open(VERSION);
 const entry=await requiredResponse(INDEX);
 const html=await entry.res.text();
 if(!html.includes('name="navarro-offline-build" content="3171"'))throw Error('Publicación aún no coincide con V3171');
 const at=new Date().toISOString();let size=entry.size;
 // Conserva una versión coherente: no se activa hasta que estén todos los archivos.
 for(let i=0;i<REQUIRED.length;i+=4){
  const batch=await Promise.all(REQUIRED.slice(i,i+4).map(async url=>({url,...await requiredResponse(url)})));
  for(const item of batch){size+=item.size;if(size>MAX_TOTAL)throw Error('Copia de catálogo demasiado grande');await cache.put(item.url,item.res)}
 }
 const off=await requiredResponse(OFFLINE);await cache.put(OFFLINE,off.res);
 const pub=await requiredResponse(PUBLIC);
 const data=await pub.res.clone().json();
 if(!validPublic(data))throw Error('Catálogo de altas inválido');
 await cache.put(PUBLIC,pub.res);
 await cache.put(INDEX,new Response(offlineHTML(html,at),{headers:{'content-type':'text/html; charset=utf-8','X-Navarro-Offline-Snapshot':'1'}}));
 await cache.put(new URL('__navarro_offline_ready__',BASE).href,new Response(JSON.stringify({build:3171,at,files:REQUIRED.length+3,bytes:size+off.size+pub.size}),{headers:{'content-type':'application/json'}}));
}
async function readiness(){
 const cache=await caches.open(VERSION),r=await cache.match(new URL('__navarro_offline_ready__',BASE).href);
 if(!r)return {ready:false,build:3171};
 const checks=await Promise.all([...SHELL,PUBLIC].map(url=>cache.match(url)));
 return {...await r.json(),ready:checks.every(Boolean),...await scannerStatus()};
}
self.addEventListener('install',e=>e.waitUntil((async()=>{try{await prepare();await prepareScanner(true).catch(()=>{});await self.skipWaiting()}catch(err){await caches.delete(VERSION);throw err}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const state=await readiness();if(!state.ready)throw Error('Copia incompleta');
 await self.clients.claim();
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&![VERSION,EXTRAS].includes(k)).map(k=>caches.delete(k)));
})()));
self.addEventListener('message',e=>{if(e.data?.type==='NAVARRO_OFFLINE_STATUS')e.waitUntil((async()=>{try{const x=await readiness();e.ports[0]?.postMessage(x);if(x.ready&&!x.scannerReady&&self.navigator?.onLine!==false)await prepareScanner()}catch{e.ports[0]?.postMessage({ready:false,build:3171})}})())});
function photoAllowed(type,control,size){return /^image\/(?:png|jpeg|webp|svg\+xml|x-icon|vnd\.microsoft\.icon)(?:\s*;|$)/i.test(type||'')&&!/(?:^|,)\s*(?:no-store|private)\b/i.test(control||'')&&Number.isSafeInteger(size)&&size>0&&size<=600000;}
let extraWrite=Promise.resolve();
function extra(request,response){
 const task=async()=>{
  if(!response.ok||response.type!=='basic'||!isExtra(new URL(request.url))||!response.body)return;
  const type=response.headers.get('content-type'),control=response.headers.get('cache-control');
  if(!photoAllowed(type,control,1))return;
  const length=Number(response.headers.get('content-length'));if(length>600000)return;
  const reader=response.body.getReader(),chunks=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>600000){await reader.cancel();return}chunks.push(value)}}finally{reader.releaseLock()}
  if(!photoAllowed(type,control,size))return;
  const c=await caches.open(EXTRAS);
  await c.put(request,new Response(new Blob(chunks,{type}),{headers:{'content-type':type}}));
  const keys=await c.keys();for(const k of keys.slice(0,Math.max(0,keys.length-160)))await c.delete(k);
 };
 extraWrite=extraWrite.then(task,task).catch(()=>{});return extraWrite;
}
function shouldFallback(status,type,required){return [502,503,504].includes(status)||(required&&status>=200&&status<300&&/text\/html/i.test(type||''))}
self.addEventListener('fetch',e=>{
 const request=e.request;if(request.method!=='GET')return;
 const u=new URL(request.url);if(SCANNER_URLS.has(u.href)&&request.destination==='script'&&request.mode==='cors'){e.respondWith(scannerFetch(request));return}if(!within(u))return;
 if(request.mode==='navigate'){
  if(!isCatalog(u))return;
  e.respondWith((async()=>{
   try{const response=await network(request,10000);if(![502,503,504].includes(response.status)){offlineClients.delete(e.resultingClientId);return response}}catch{}
   {
    const cache=await caches.open(VERSION);
    const state=await readiness();if(state.ready){const page=await cache.match(INDEX);if(page){rememberOffline(e.resultingClientId);return page}}
    return await cache.match(OFFLINE)||new Response('NAVARRO: conecta Internet para preparar el catálogo.',{status:503});
   }
  })());return;
 }
 if(publicPath(u)){
  e.respondWith((async()=>{
   try{const live=await network(request);if(![502,503,504].includes(live.status)){if(live.ok)e.waitUntil(refreshPublicCache(live.clone()));return live}}catch{}
   {
    const cache=await caches.open(VERSION),res=await cache.match(PUBLIC);if(!res)return Response.error();
    return new Response(await res.arrayBuffer(),{headers:{'content-type':'application/json','X-Navarro-Offline-Snapshot':'1'}});
   }
  })());return;
 }
 if(REQUIRED_SET.has(u.href)||isExtra(u)){
  e.respondWith((async()=>{
   // Al abrir la copia sin Internet, no esperar la red para cada uno de los archivos.
   if(REQUIRED_SET.has(u.href)&&(offlineClients.has(e.clientId)||self.navigator?.onLine===false)){const cached=await (await caches.open(VERSION)).match(request);if(cached)return cached}
   try{
    const res=await network(request);
    const required=REQUIRED_SET.has(u.href);
    if(shouldFallback(res.status,res.headers.get('content-type'),required&&/\.(?:js|css)$/i.test(u.pathname))){
     const saved=await (await caches.open(required?VERSION:EXTRAS)).match(request);
     if(saved)return saved;
     if(required&&res.ok)return Response.error();
    }
    if(isExtra(u)&&res.ok)e.waitUntil(extra(request,res.clone()).catch(()=>{}));
    return res;
   }
   catch{const cache=await caches.open(VERSION);return await cache.match(request)||await (await caches.open(EXTRAS)).match(request)||Response.error()}
  })());
 }
});