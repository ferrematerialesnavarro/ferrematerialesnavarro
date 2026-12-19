/* Edición directa de nombre y código en tarjetas, con servidor Windows V3095. */
(()=>{
'use strict';
const api=()=>window.NAVARRO_FICHAS_CATALOGO_V3095;
const codeOK=id=>typeof id==='string'&&/^\d{5,20}$/.test(id)&&!['00000','7777000010'].includes(id);
const CACHE='navarro-fichas-oficiales-v3095';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const FICHA_PUBLIC_HOST='https://api.ferrematerialesnavarro.bid', FICHA_OLD_HOST='https://attentive-mystified-trustee.ngrok-free.dev';
function creds(){
 const p=read('navarro360_print_bridge_pair_v1'),d=read('navarro-inventario-device-v22');
 if(!p||!d||![FICHA_PUBLIC_HOST,FICHA_OLD_HOST].includes(String(p.url||'').replace(/\/$/,''))||
    !/^[a-f0-9]{64}$/.test(p.token||'')||!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(d.deviceId||'')||!/^[a-f0-9]{64}$/.test(d.deviceToken||''))return null;
 const i=window.NAVARRO_INVENTARIO_V22?.estado?.();
 const box=window.NAVARRO_FOTOS_COMPARTIDAS_V3141?.cajaFoto?.()||(i?.reconocido?i.caja:null);
 if(!['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(box)||localStorage.getItem('navarro-v3070-vinculo-pendiente')!==null)return null;
 return {p,d,box};
}
function sameBox(a,b){
 return !!a&&!!b&&a.box===b.box&&a.p.url===b.p.url&&a.p.token===b.p.token&&a.d.deviceId===b.d.deviceId&&a.d.deviceToken===b.d.deviceToken;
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
 if(!sameBox(c,creds()))throw Error('Cambió la caja. Vuelve a abrir esta ficha.');
 const writing=data.action==='ficha-set';
 if(data.action!=='ficha-list'&&(!writing||!['name','barcode'].includes(data.field)||!codeOK(data.id)))throw Error('Operación no permitida en esta ficha.');
 if(navigator.onLine===false)throw Error('Sin conexión. No se pudo verificar el cambio en Windows.');
 let response;
 try{
  response=await fetch(FICHA_PUBLIC_HOST+'/productos',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
   headers:{Authorization:'Bearer '+c.p.token,'Content-Type':'application/json'},body:JSON.stringify({...c.d,...data}),signal:AbortSignal.timeout(14000)});
  if(response.status>=500)throw Error('Windows no responde.');
 }catch{
  throw Error(writing?'Windows no confirmó el cambio. Antes de reintentar, se verificará qué dato quedó.':'Windows no responde. No se pudo verificar la ficha.');
 }
 if(!sameBox(c,creds()))throw Error('Cambió la caja. Revisa la ficha antes de continuar.');
 let out;try{out=await response.json()}catch{}
 if(!response.ok||out?.ok!==true||!valid(out))throw Error(out?.error||'Windows no confirmó la ficha. Revisa la conexión de la caja.');
 return out;
}
async function refresh(){
 if(reading||busy)return;reading=true;
 try{
  const c=creds();
  const requests=[window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch('./fichas-oficiales-v3095.json?v='+Date.now(),{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(7000)}).then(r=>r.ok?r.json():null)];
  if(c&&window.NAVARRO_INVENTARIO_V22?.estado?.()?.reconocido)requests.push(post(c,{action:'ficha-list'}));
  const results=await Promise.allSettled(requests);
  const mirror=results[0];if(mirror.status==='fulfilled'&&valid(mirror.value)){mirrorRevision=mirror.value.revision;accept(mirror.value)}
  if(results[1]?.status==='fulfilled')accept(results[1].value);
 }catch(e){console.warn('Fichas: '+e.message)}finally{reading=false;buttons()}
}
function buttons(){
 const eligible=!!creds();
 document.querySelectorAll('#products article[data-card]').forEach(card=>{
  const id=card.dataset.card;
  for(const [selector,field] of [['.product-info h3','name'],['.product-code','barcode']]){
   const e=card.querySelector(selector);if(!e)continue;
   if(codeOK(id)&&eligible){e.dataset.nv3095Field=field;e.setAttribute('role','button');e.tabIndex=0;e.title=field==='name'?'Toca para modificar el nombre oficial':'Toca para modificar el código de barras';e.setAttribute('aria-label',e.title+': '+e.textContent)}
   else if(e.dataset.nv3095Field){delete e.dataset.nv3095Field;e.removeAttribute('role');e.removeAttribute('tabindex');e.removeAttribute('title');e.removeAttribute('aria-label')}
  }
 });
}
async function saveName(c,id,original,value){
 const current=await post(c,{action:'ficha-list'});
 if(!accept(current))throw Error('La versión de Windows está desactualizada. No se guardó otro cambio.');
 const item=api()?.get(id);if(!item||item.id!==id)throw Error('Producto no encontrado.');
 if(item.name===value)return {revision:current.revision};
 if(item.name!==original)throw Error('Otra caja cambió el nombre. Cierra y vuelve a abrir la ficha para editar el nombre actual.');
 const result=await post(c,{action:'ficha-set',id,field:'name',value,expected:item.version});
 if(!accept(result)||api()?.get(id)?.name!==value)throw Error('No se confirmó el nombre nuevo. Vuelve a consultar antes de repetir.');
 return result;
}
let nameDialog=null,nameState=null;
function closeName(){
 if(!nameState||nameState.saving)return;
 const state=nameState;nameState=null;nameDialog.hidden=true;
 if(state.opener?.isConnected)state.opener.focus({preventScroll:true});
}
function initNameDialog(){
 if(nameDialog)return;
 const box=document.createElement('div');box.id='nv3242-rename';box.hidden=true;
 box.innerHTML='<form role="dialog" aria-modal="true" aria-labelledby="nv3242-title"><h2 id="nv3242-title">Modificar nombre</h2><p data-name-code></p><label for="nv3242-name">Nombre del producto</label><input id="nv3242-name" type="text" maxlength="110" required autocomplete="off"><p role="status" data-name-status></p><button type="button" data-close>Cancelar</button><button type="submit" data-save>Guardar nombre</button></form>';
 const css=document.createElement('style');css.textContent='#nv3242-rename[hidden]{display:none!important}#nv3242-rename{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:#142c23af;padding:12px}#nv3242-rename form{box-sizing:border-box;width:min(100%,435px);background:white;color:#16412e;padding:16px;border-radius:16px;font:15px system-ui}#nv3242-rename h2{margin:0}#nv3242-rename input{width:100%;box-sizing:border-box;border:1px solid #8db39d;border-radius:8px;font:16px system-ui;padding:10px;margin-top:5px}#nv3242-rename button{min-height:44px;border:1px solid #8db39d;border-radius:8px;padding:8px 12px;margin:3px;font:750 14px system-ui;color:#17432f;background:#edf7ef}#nv3242-rename [data-save]{color:white;background:#176641}#nv3242-rename [data-name-status]{min-height:20px}';
 document.head.append(css);document.body.append(box);nameDialog=box;
 box.querySelector('[data-close]').addEventListener('click',closeName);
 box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeName();}});
 const form=box.querySelector('form'),input=box.querySelector('input'),save=box.querySelector('[data-save]'),status=box.querySelector('[data-name-status]');
 form.addEventListener('submit',async e=>{
  e.preventDefault();const state=nameState;if(!state||state.saving||busy)return;
  const value=input.value.trim().replace(/\s+/g,' ').toLocaleUpperCase('es-MX');
  if(value.length<3||value.length>110){status.textContent='Escribe un nombre de 3 a 110 caracteres.';return;}
  if(value===state.original){closeName();return;}
  state.saving=true;busy=true;save.disabled=true;input.readOnly=true;status.textContent='Comprobando la ficha con Windows…';
  try{
   const result=await saveName(state.c,state.id,state.original,value);
   if(nameState===state){state.original=value;status.textContent='Nombre guardado en Windows. '+(mirrorRevision>=result.revision?'Visible para clientes.':'Verificación de publicación pendiente.');box.querySelector('[data-close]').textContent='Cerrar';}
  }catch(error){if(nameState===state)status.textContent=error.message||'No se confirmó el nombre.';}
  finally{state.saving=false;busy=false;save.disabled=false;input.readOnly=false;buttons();}
 });
}
function openName(id,opener){
 const c=creds(),initial=api()?.get(id);if(!c||!codeOK(id)||!initial||initial.id!==id||nameState?.saving)return;
 initNameDialog();nameState={c,id,opener,original:initial.name,saving:false};
 nameDialog.querySelector('input').value=initial.name;
 nameDialog.querySelector('[data-name-code]').textContent='Código '+id;
 nameDialog.querySelector('[data-name-status]').textContent='Solo cambia el nombre de esta ficha.';
 nameDialog.querySelector('[data-close]').textContent='Cancelar';
 nameDialog.hidden=false;nameDialog.querySelector('input').focus();
}
async function editBarcode(id){
 if(busy)return;const c=creds();if(!c||!codeOK(id))return;busy=true;
 try{
  const initial=api()?.get(id);if(!initial||initial.id!==id)throw Error('Producto no encontrado.');
  const original=initial.barcode;
  const raw=prompt('Modificar código de barras · se conserva la clave interna del inventario',original);
  if(raw===null)return;
  const value=raw.trim();if(value===original)return;
  if(!codeOK(value))throw Error('Código inválido. Captura de 5 a 20 dígitos.');
  const current=await post(c,{action:'ficha-list'});if(!accept(current))throw Error('La versión de Windows está desactualizada. No se guardó otro cambio.');
  const item=api()?.get(id);if(!item||item.id!==id)throw Error('Producto no encontrado.');
  if(item.barcode!==value){
   if(item.barcode!==original)throw Error('Otra caja modificó el código. Vuelve a abrir esta ficha.');
   const other=api()?.get(value);if(other&&other.id!==id)throw Error('Ese código pertenece a otro producto.');
   if(!confirm('¿Guardar este código para todas las cajas y clientes?\n'+original+' → '+value))return;
   const result=await post(c,{action:'ficha-set',id,field:'barcode',value,expected:item.version});
   if(!accept(result)||api()?.get(id)?.barcode!==value)throw Error('No se confirmó el código nuevo. Vuelve a consultar.');
  }
  alert('Código guardado en Windows. '+(mirrorRevision>=latest.revision?'Publicación consultada.':'La publicación para clientes está pendiente de verificar.'));
 }catch(e){alert(e.message||'No se confirmó el código.')}finally{busy=false;buttons()}
}
function activate(e){
 if(e.type==='keydown'&&(e.repeat||!['Enter',' '].includes(e.key)))return;
 const target=e.target.closest?.('#products article[data-card] .product-info h3, #products article[data-card] .product-code');
 if(!target)return;
 const id=target.closest('article[data-card]')?.dataset.card;if(!codeOK(id))return;
 const field=target.matches('.product-code')?'barcode':'name';
 if(!creds())return;
 e.preventDefault();e.stopImmediatePropagation();
 if(field==='name')openName(id,target);else void editBarcode(id);
}
document.addEventListener('click',activate,true);document.addEventListener('keydown',activate,true);
const root=document.getElementById('products');if(root)new MutationObserver(buttons).observe(root,{childList:true,subtree:true});
const saved=read(CACHE);if(valid(saved))try{accept(saved)}catch{}
buttons();void refresh();setInterval(()=>{if(!document.hidden){buttons();void refresh()}},20000);
window.addEventListener('pageshow',()=>void refresh());window.addEventListener('online',()=>void refresh());window.addEventListener('navarro:stock-refresh',buttons);window.addEventListener('navarro:puente-estado',buttons);
window.NAVARRO_FICHAS_OFICIALES_V3095=Object.freeze({estado:()=>({revision:latest.revision,publicado:mirrorRevision>=latest.revision}),refresh});
})();