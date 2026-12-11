/* Edición directa de nombre y código en tarjetas, con servidor Windows V3095. */
(()=>{
'use strict';
const api=()=>window.NAVARRO_FICHAS_CATALOGO_V3095;
const codeOK=id=>typeof id==='string'&&/^\d{5,20}$/.test(id)&&!['00000','7777000010'].includes(id);
const CACHE='navarro-fichas-oficiales-v3095';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
function creds(){
 const p=read('navarro360_print_bridge_pair_v1'),d=read('navarro-inventario-device-v22');
 const i=window.NAVARRO_INVENTARIO_V22?.estado?.();
 if(!i?.reconocido||!['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(i.caja)||!p||!d||!/^https:\/\/[a-z0-9-]+\.ngrok-free\.(?:dev|app)\/?$/.test(p.url)||!(/^[a-f0-9]{64}$/.test(p.token))||!(/^[a-f0-9-]{36}$/i.test(d.deviceId))||!(/^[a-f0-9]{64}$/.test(d.deviceToken)))return null;
 return {p,d};
}
function valid(x){
 if(!x||x.version!==3095||!Number.isSafeInteger(x.revision)||x.revision<0||!Array.isArray(x.rows)||x.rows.length>30000)return false;
 const ids=new Set(),aliases=new Set();
 for(const r of x.rows){
  if(!r||!codeOK(r.id)||ids.has(r.id)||typeof r.name!=='string'||r.name.length>110||(r.name&&r.name.length<3)||!codeOK(r.barcode)||!Number.isSafeInteger(r.version)||r.version<1||r.version>x.revision||!Array.isArray(r.aliases)||r.aliases.length>50)return false;
  if(r.barcode!==r.id&&!r.aliases.includes(r.barcode))return false;
  ids.add(r.id);
  for(const a of r.aliases){if(!codeOK(a)||a===r.id||aliases.has(a))return false;aliases.add(a)}
 }
 return ![...aliases].some(a=>ids.has(a));
}
let latest={version:3095,revision:0,rows:[]},applied=-1,busy=false,reading=false,mirrorRevision=-1;
function accept(x){
 if(!valid(x)||x.revision<latest.revision||x.revision===latest.revision&&JSON.stringify(x.rows)!==JSON.stringify(latest.rows))return false;
 if(applied!==x.revision){
  api()?.apply(x.rows);applied=x.revision;
 }
 latest={version:3095,revision:x.revision,rows:x.rows};
 try{localStorage.setItem(CACHE,JSON.stringify(latest))}catch{}
 return true;
}
async function post(c,data){
 const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(c.p.url.replace(/\/$/,'')+'/productos',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+c.p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({...c.d,...data}),signal:AbortSignal.timeout(15000)});
 let x;try{x=await r.json()}catch{}
 if(!r.ok||!x?.ok||!valid(x))throw Error(x?.version===undefined&&x?.error==='Operación no permitida'?'Instala el módulo de fichas V3095 en Windows y reinicia el puente.':x?.error||'No se confirmó la corrección en Windows.');
 const now=creds();if(!now||now.d.deviceId!==c.d.deviceId||now.p.token!==c.p.token)throw Error('Cambió la caja. Vuelve a consultar.');
 return x;
}
async function refresh(){
 if(reading||busy)return;reading=true;
 try{
  const c=creds();
  const requests=[window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch('./fichas-oficiales-v3095.json?v='+Date.now(),{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(7000)}).then(r=>r.ok?r.json():null)];
  if(c)requests.push(post(c,{action:'ficha-list'}));
  const results=await Promise.allSettled(requests);
  const mirror=results[0];if(mirror.status==='fulfilled'&&valid(mirror.value)){mirrorRevision=mirror.value.revision;accept(mirror.value)}
  if(results[1]?.status==='fulfilled')accept(results[1].value);
 }catch(e){console.warn('Fichas: '+e.message)}finally{reading=false;buttons()}
}
function buttons(){
 const eligible=!!creds();
 document.querySelectorAll('#products article[data-card]').forEach(card=>{
  const id=card.dataset.card,allowed=eligible&&codeOK(id);
  for(const [selector,field] of [['.product-info h3','name'],['.product-code','barcode']]){
   const e=card.querySelector(selector);if(!e)continue;
   if(allowed){e.dataset.nv3095Field=field;e.setAttribute('role','button');e.tabIndex=0;e.title=field==='name'?'Toca para modificar el nombre oficial':'Toca para modificar el código de barras';e.setAttribute('aria-label',e.title+': '+e.textContent)}
   else if(e.dataset.nv3095Field){delete e.dataset.nv3095Field;e.removeAttribute('role');e.removeAttribute('tabindex');e.removeAttribute('title');e.removeAttribute('aria-label')}
  }
 });
}
async function edit(id,field){
 if(busy)return;const c=creds();if(!c||!codeOK(id))return;busy=true;
 try{
  const initial=api()?.get(id);if(!initial)throw Error('Producto no encontrado.');
  const original=field==='name'?initial.name:initial.barcode;
  // Mostrar el nombre inmediatamente al tocar la tarjeta, sin esperar la red.
  const raw=prompt(field==='name'?'Editar nombre oficial del producto (para todas las cajas y clientes)':'Modificar código de barras · se conserva la clave interna del inventario',original);
  if(raw===null)return;
  const value=field==='name'?raw.trim().replace(/\s+/g,' ').toLocaleUpperCase('es-MX'):raw.trim();
  if(value===original)return;
  if(field==='name'?(value.length<3||value.length>110):!codeOK(value))throw Error('Dato inválido. Revisa el nombre o código.');
  if(field==='barcode'&&!confirm('¿Guardar cambio oficial para todas las cajas y clientes?\n'+original+' → '+value))return;
  const current=await post(c,{action:'ficha-list'});if(!accept(current))throw Error('La versión de Windows está desactualizada. Revisa la sincronización antes de editar.');
  const item=api()?.get(id);if(!item)throw Error('Producto no encontrado.');
  if((field==='name'?item.name:item.barcode)!==original)throw Error('Otra caja modificó este dato. Toca nuevamente el producto para editar la versión actual.');
  if(field==='barcode'){const other=api()?.get(value);if(other&&other.id!==id)throw Error('Ese código pertenece a otro producto.');}
  const result=await post(c,{action:'ficha-set',id,field,value,expected:item.version});
  if(!accept(result))throw Error('Windows respondió, pero la versión no se pudo aplicar. Consulta antes de reintentar.');
  alert('Cambio guardado en Windows. '+(mirrorRevision>=result.revision?'Publicación consultada.':'La publicación para invitados está pendiente de verificar.'));
 }catch(e){alert(e.message||'No se confirmó el cambio.')}finally{busy=false;buttons()}
}
function activate(e){
 if(e.type==='keydown'&&(e.repeat||!['Enter',' '].includes(e.key)))return;
 const target=e.target.closest?.('#products article[data-card] .product-info h3, #products article[data-card] .product-code');
 if(!target||!creds())return;
 const id=target.closest('article[data-card]')?.dataset.card;if(!codeOK(id))return;
 const field=target.matches('.product-code')?'barcode':'name';
 e.preventDefault();e.stopImmediatePropagation();
 void edit(id,field);
}
document.addEventListener('click',activate,true);document.addEventListener('keydown',activate,true);
const root=document.getElementById('products');if(root)new MutationObserver(buttons).observe(root,{childList:true,subtree:true});
const saved=read(CACHE);if(valid(saved))try{accept(saved)}catch{}
buttons();void refresh();setInterval(()=>{if(!document.hidden){buttons();void refresh()}},20000);
window.addEventListener('pageshow',()=>void refresh());window.addEventListener('online',()=>void refresh());window.addEventListener('navarro:stock-refresh',buttons);
window.NAVARRO_FICHAS_OFICIALES_V3095=Object.freeze({estado:()=>({revision:latest.revision,publicado:mirrorRevision>=latest.revision}),refresh});
})();