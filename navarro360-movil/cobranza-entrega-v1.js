/* NAVARRO 360 · COBRANZA Y ENTREGA V3 (19-11-2026)
   Flete automatico $50 para entrega bajo $1,000; opcion manual;
   telefono y direccion del cliente por venta. Sin SIFO ni WhatsApp.
*/
(function(){
'use strict';
if(window.NAVARRO_COBRANZA_ENTREGA)return;
const $=id=>document.getElementById(id);
const SALE_KEY='navarro360_cobranza_entrega_v1';
const ADDRESS_KEY='nv70-address';
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
function getObject(key){try{const o=JSON.parse(localStorage.getItem(key)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(_){return {}}}
function getSale(){try{const s=JSON.parse(sessionStorage.getItem(SALE_KEY)||'{}');return s&&typeof s==='object'&&!Array.isArray(s)?s:{}}catch(_){return {}}}
function saveSale(p){try{sessionStorage.setItem(SALE_KEY,JSON.stringify(p))}catch(_){}}
function saveAddress(address){
 try{sessionStorage.setItem(ADDRESS_KEY,address)}catch(_){}
 const old=$('nv70-address');
 if(old&&old.value!==address){old.value=address;old.dispatchEvent(new Event('input',{bubbles:true}))}
}
let cachedCatalog=null,cachedMap=null;
function pricesMap(){
 const raw=window.NAVARRO_DB;
 if(raw===cachedCatalog&&cachedMap)return cachedMap;
 cachedCatalog=raw;
 cachedMap=new Map((Array.isArray(raw)?raw:[]).filter(Array.isArray).map(p=>[String(p[0]),Number(p[2])]));
 if(!cachedMap.has('00000'))cachedMap.set('00000',20);
 return cachedMap;
}
function quote(){
 const cart=getObject('navarro_cart_v1'),clavos=getObject('navarro_clavos_importe_v1');
 const amounts=getObject('navarro_importes_cents_v1'),prices=getObject('navarro360_precio_caja_activa_v1');
 const map=pricesMap();
 let subtotal=0,subtotalProductos=0,valid=true,hasFreight=false,hasItems=false,invalidCode='';
 for(const [id,q] of Object.entries(cart)){
  const qty=Number(q),api=window.NAVARRO_PRECIOS_CATALOGO;
  const p=typeof api?.get==='function'?api.get(id):null;
  const base=typeof api?.get==='function'?(p?p.cents/100:NaN):(window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(id)?.price??map.get(id));hasItems=true;
  if(!Number.isFinite(qty)||qty<=0||!Number.isFinite(base)||base<=0){valid=false;invalidCode ||= id;continue}
  const c=Number(clavos[id]),v=Number(amounts[id]),override=Number(prices[id]);
  const special=Number.isSafeInteger(c)&&c>0?c:(Number.isSafeInteger(v)&&v>0?v:0);
  const unit=Number.isSafeInteger(override)&&override>0?override:Math.round(base*100);
  const itemTotal=special||Math.round(qty*unit);
  if(!Number.isSafeInteger(itemTotal)||itemTotal<=0){valid=false;invalidCode ||= id;continue}
  subtotal+=itemTotal;
  if(id==='7777000010')hasFreight=true;
  else subtotalProductos+=itemTotal;
 }
 return {subtotal,subtotalProductos,valid,hasFreight,hasItems,invalidCode};
}
let mounted=false;
let manualOverride=null,removingFreight=false;
function removeFreightProduct(q){
 // También permite cortesías cuando FLETE se agregó como artículo.
 if(!q.valid||!q.hasFreight||removingFreight)return q;
 const cart=getObject('navarro_cart_v1');
 const bridge=window.NAVARRO_CARRITO_EN_VIVO_V66;
 if(!Object.hasOwn(cart,'7777000010')||typeof bridge?.replace!=='function')return q;
 const next={...cart};delete next['7777000010'];
 removingFreight=true;
 try{
  const result=bridge.replace(next);
  if(result?.ok&&!Object.hasOwn(getObject('navarro_cart_v1'),'7777000010'))return quote();
 }catch(_){}
 finally{removingFreight=false}
 return q;
}
function puedeEditarFlete(){return window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true}
function envioGratis(centavos){return puedeEditarFlete()?centavos>=100000:centavos>99900}
function ensureFreeShipping(q){
 return envioGratis(q.subtotalProductos)?removeFreightProduct(q):q;
}
function saveSettings(){
 const s={delivery:!!$('nv-cobro-domicilio')?.checked,phone:String($('nv-cobro-phone')?.value||'').slice(0,30),
   override:manualOverride,address:String($('nv-cobro-address')?.value||'').trim().slice(0,260)};
 saveSale(s);
}
function update(){
 const address=$('nv-cobro-address'),delivery=$('nv-cobro-domicilio'),phone=$('nv-cobro-phone');
 const fee=$('nv-cobro-flete'),msg=$('nv-cobro-flete-info'),total=$('nv-cobro-total');
 if(!fee||!address||!delivery||!total)return;
 const needsDelivery=delivery.checked;
 const editable=puedeEditarFlete();
 fee.closest('label').style.display=editable?'':'none';
 if(!editable)manualOverride=null;
 $('nv-cobro-detalles').hidden=!needsDelivery;
 const q=ensureFreeShipping(quote());
 const free=q.valid&&envioGratis(q.subtotalProductos);
 // El envío gratis siempre prevalece sobre un flete activado manualmente.
 if(free)manualOverride=null;
 const auto=needsDelivery&&!free;
 if(free){
  fee.checked=false;fee.disabled=true;
  if(msg)msg.textContent=q.hasFreight?
   'Envío gratis desde $1,000. Retira FLETE del carrito antes de imprimir.':
   '✓ Envío gratis: los productos suman $1,000 o más. Flete eliminado automáticamente.';
 }else if(q.hasFreight){
  fee.checked=true;fee.disabled=false;
  if(msg)msg.textContent='Flete incluido como producto. Desmarca para quitarlo por cortesía.';
 }else{
  fee.disabled=false;
  fee.checked=needsDelivery&&(manualOverride==='cobrar'||(manualOverride!=='gratis'&&auto));
  if(msg)msg.textContent=manualOverride==='cobrar'?'Flete activado manualmente.':
   manualOverride==='gratis'?'✓ Flete eliminado por cortesía. Puedes volver a activarlo.':
   auto?'Flete automático de $50. Puedes desactivarlo por cortesía.':
   'Sin domicilio: flete opcional.';
 }
 if(!editable){
  fee.disabled=true;
  fee.checked=needsDelivery&&!free;
  if(msg)msg.textContent=free?'Envío gratis.':q.hasFreight?'Flete incluido en los productos.':'Flete a domicilio: $50.';
 }
 const amount=free||q.hasFreight?0:(fee.checked?5000:0);
 if(!q.valid){total.textContent='Revisa los precios del carrito antes de cobrar.'}
 else if(free&&q.hasFreight)total.textContent='Hay un flete existente en el carrito. Quítalo para aplicar el envío gratis.';
 else total.textContent='Productos: '+money(q.subtotal)+' · Flete adicional: '+money(amount)+' · TOTAL: '+money(q.subtotal+amount);
 const preview=$('nv-cobro-phone-preview');
 if(preview){
  const value=String(phone?.value||'').trim();
  preview.textContent=value?'Saldrá en ticket: Tel. cliente: '+value:'El teléfono aparecerá en el ticket cuando lo escribas.';
  preview.style.color=value&& !/^[+()\d\s.\-]{5,30}$/.test(value)?'#a42b2b':'#526857';
 }
 saveSettings();
}
function snapshot(){
 update();
 const q=quote();
 if(!q.valid)throw Error('Revisa el producto '+q.invalidCode+': falta un precio válido o la cantidad es incorrecta.');
 if(envioGratis(q.subtotalProductos)&&q.hasFreight)
  throw Error('Este pedido tiene envío gratis. Quita el producto FLETE antes de imprimir.');
 const address=String($('nv-cobro-address')?.value||$('nv70-address')?.value||'').trim().slice(0,260);
 const phone=$('nv-cobro-domicilio')?.checked?String($('nv-cobro-phone')?.value||'').trim().slice(0,30):'';
 if(phone&&!/^[+()\d\s.\-]{5,30}$/.test(phone))
  throw Error('Escribe un teléfono válido para incluirlo en el ticket (5 a 30 caracteres).');
 const flete=envioGratis(q.subtotalProductos)||q.hasFreight?0:($('nv-cobro-flete')?.checked?5000:0);
 return {address,phone,flete,delivery:!!$('nv-cobro-domicilio')?.checked||!!address,subTotalSinFlete:q.subtotalProductos,hasFreight:q.hasFreight};
}
function exportState(){
 saveSettings();
 const s=getSale();
 return {delivery:!!s.delivery,address:String(s.address||'').slice(0,260),
   phone:String(s.phone||'').slice(0,30),
   override:['cobrar','gratis'].includes(s.override)?s.override:null};
}
function restoreState(data){
 if(!data||typeof data!=='object'||Array.isArray(data))return false;
 const a=$('nv-cobro-address'),p=$('nv-cobro-phone'),d=$('nv-cobro-domicilio');
 if(!a||!p||!d)return false;
 a.value=String(data.address||'').slice(0,260);
 p.value=String(data.phone||'').slice(0,30);
 d.checked=!!data.delivery||!!a.value.trim();
 manualOverride=['cobrar','gratis'].includes(data.override)?data.override:null;
 saveAddress(a.value);
 update();
 return true;
}
function reset(){
 manualOverride=null;
 const ids=['nv-cobro-address','nv-cobro-phone'];
 for(const id of ids){const el=$(id);if(el)el.value=''}
 const d=$('nv-cobro-domicilio');if(d)d.checked=false;
 const f=$('nv-cobro-flete');if(f){f.checked=false;f.disabled=false}
 const old=$('nv70-address');if(old)old.value='';
 try{sessionStorage.removeItem(SALE_KEY);sessionStorage.removeItem(ADDRESS_KEY)}catch(_){}
 update();
}
function montarHistorialDomicilios(campo){
 const clave='navarro-domicilios-recientes-v1';
 const telefono=$('nv-cobro-phone');
 const endpoint='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/domicilios';
 const vinculo='navarro-domicilios-caja-v1';
 let ocupado=false,temporizador,revision=0,revalidar=false,repetir=false,fallos=0;
 const cajas=['COMPUTADORA','PABLO','DIANA','GOLI'];
 const tokenOK=t=>typeof t==='string'&&/^[a-f0-9]{64}$/i.test(t);
 const idOK=t=>typeof t==='string'&&/^[a-f0-9-]{36}$/i.test(t);
 const aviso=document.createElement('small');
 aviso.setAttribute('role','status');campo.after(aviso);
 function informar(m){if(aviso.textContent!==m)aviso.textContent=m}
 function credenciales(){
  try{
   const par=JSON.parse(localStorage.getItem('navarro360_print_bridge_pair_v1'));
   const equipo=JSON.parse(localStorage.getItem('navarro-inventario-device-v22'));
   if(String(par?.url||'').replace(/\/$/,'')!=='https://attentive-mystified-trustee.ngrok-free.dev'||!tokenOK(par?.token)||!tokenOK(equipo?.deviceToken)||!idOK(equipo?.deviceId))return null;
   const venta=JSON.parse(localStorage.getItem('navarro-ventas-equipo')||'null');
   const caja=JSON.parse(localStorage.getItem('navarro-v3070-caja-confirmada')||'null');
   const box=caja?.deviceId===equipo.deviceId&&cajas.includes(caja.box)?caja.box:cajas.includes(venta?.caja)?venta.caja:null;
   return {par,equipo,box};
  }catch{return null}
 }
 function vinculada(c){
  try{
   const a=JSON.parse(localStorage.getItem(vinculo));
   return c&&a?.id===c.equipo.deviceId&&cajas.includes(a.box)&&(!c.box||a.box===c.box)?a:null;
  }catch{return null}
 }
 function almacen(){const a=vinculada(credenciales());return a?clave+'-'+a.id:clave}
 async function enviar(body){
  return window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(endpoint,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(14000)});
 }
 async function sincronizar(){
  const c=credenciales();
  if(ocupado){repetir=true;return;}
  if(!c){informar('Domicilios locales · Este navegador aún no reconoce la caja');return}
  if(!navigator.onLine){informar('Sin internet · Domicilios guardados en este equipo');return}
  ocupado=true;
  let etapa='identidad local';
  informar('Comprobando sincronización de domicilios…');
  try{
   let a=vinculada(c);
   const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('navarro-address:'+c.equipo.deviceToken));
   const key=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
   const vigente=()=>{const n=credenciales();return !!n&&n.equipo.deviceId===c.equipo.deviceId&&n.equipo.deviceToken===c.equipo.deviceToken&&n.par.token===c.par.token&&n.box===c.box;};
   if(!a||revalidar){
    etapa='conexión Cloudflare';
    const destinoPuente=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.resolve(c.par.url.replace(/\/$/,''));
    // URL.pathname de una raíz HTTPS siempre es '/', incluso sin diagonal explícita.
    // Solo aceptar el origen autorizado, con o sin la diagonal final.
    const bridge=String(destinoPuente).replace(/\/$/,'');
    if(bridge!=='https://api.ferrematerialesnavarro.bid'||!vigente())throw Error('No se confirmó el puente permanente');
    etapa='reconocimiento de caja en servicio de domicilios';
    const alta=await enviar({action:'link',bridge,key,deviceId:c.equipo.deviceId,deviceToken:c.equipo.deviceToken,pairToken:c.par.token});
    if(!alta.ok){fallos++;informar('Reconocimiento de caja pendiente · '+(alta.status===503?'El servicio no pudo consultar el puente':alta.status===403?'La vinculación no fue reconocida':'Respuesta del servicio')+' ('+alta.status+')');return}
    const {box}=await alta.json();
    if(!vigente()||!cajas.includes(box)||(c.box&&c.box!==box))throw Error('No se confirmó la identidad de caja');
    revalidar=false;
    a={id:c.equipo.deviceId,box};
    etapa='guardado de vinculación local';
    const destino=clave+'-'+a.id;
    if(localStorage.getItem(destino)===null)localStorage.setItem(destino,JSON.stringify(leer(clave)));
    localStorage.setItem(vinculo,JSON.stringify(a));
   }
   etapa='lectura de domicilios locales';
   const inicio=revision,origen=almacen(),base=localStorage.getItem(origen);
   const migracion=origen+'-historial-importado';
   const pendientes=localStorage.getItem(migracion)!=='1'?leer(clave):[];
   const propios=leer(origen);
   const reunidos=combinar(propios,pendientes);
   const lote=reunidos.slice(0,60);
   etapa='servicio compartido de domicilios';
   const res=await enviar({action:'sync',box:a.box,key,rows:lote.map(r=>({...r,at:r.at||0}))});
   if(!res.ok){fallos++;if(res.status===403)revalidar=true;informar('Sincronización pendiente · Error '+res.status);return}
   etapa='validación de respuesta de domicilios';
   const {rows}=await res.json();
   if(!vigente()||origen!==almacen())return;
   if(!Array.isArray(rows)||rows.length>1000||rows.some(r=>!registroValido(r)))throw Error('Respuesta de domicilios inválida');
   if(inicio!==revision||base!==localStorage.getItem(origen)){repetir=true;return}
   etapa='guardado de historial local';
   const unidos=combinar(reunidos,rows);
   localStorage.setItem(origen,JSON.stringify(unidos));
   localStorage.setItem(migracion,'1');
   fallos=0;
   informar('Domicilios sincronizados · '+a.box+' · '+unidos.length+' en este equipo'+(unidos.length>60?' · Servicio: últimos 60 por consulta':''));
   if(document.activeElement===campo)mostrar();
  }catch(e){fallos++;const motivo=e?.name==='TimeoutError'||e?.name==='AbortError'?' · Tiempo agotado':e?.name==='QuotaExceededError'?' · Almacenamiento lleno':'';informar('Sincronización pendiente · '+etapa+motivo+' · Se conserva el historial local')}finally{ocupado=false;if(repetir){repetir=false;programar()}}
 }
 function programar(){clearTimeout(temporizador);temporizador=setTimeout(sincronizar,1200)}
 campo.addEventListener('focus',programar);
 window.addEventListener('online',programar);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)programar()});
 window.addEventListener('pageshow',programar);
 window.addEventListener('storage',e=>{if(!e.key||['navarro360_print_bridge_pair_v1','navarro-inventario-device-v22','navarro-v3070-caja-confirmada','navarro-ventas-equipo'].includes(e.key)){lista.replaceChildren();programar()}});
 const verificar=document.createElement('button');verificar.type='button';verificar.textContent='Sincronizar domicilios';verificar.style.cssText='display:block;min-height:38px;margin:5px 0;color:#205e40;background:white;border:1px solid #b5d2bd;border-radius:8px;padding:6px 10px';aviso.after(verificar);verificar.addEventListener('click',()=>{fallos=0;void sincronizar()});
 let tick=0;
 setInterval(()=>{if(document.hidden)return;verificar.hidden=!credenciales();if(++tick%Math.min(8,2**Math.min(fallos,3))===0)sincronizar()},30000);
 verificar.hidden=!credenciales();programar();
 const lista=document.createElement('div');
 lista.setAttribute('aria-label','Domicilios anteriores');
 lista.setAttribute('role','group');
 campo.after(lista);
 function normalizar(valor){
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
 }
 function registroValido(r){return !!r&&typeof r.direccion==='string'&&r.direccion.trim().length>0&&r.direccion.length<=260&&typeof r.telefono==='string'&&r.telefono.length<=30&&(r.at===undefined||Number.isFinite(r.at)&&r.at>=0);}
 function combinar(...listas){
  const mapa=new Map();
  for(const r of listas.flat()){
   if(!registroValido(r))continue;
   const k=normalizar(r.direccion),old=mapa.get(k),at=r.at||0;
   if(!old||at>=(old.at||0))mapa.set(k,{direccion:r.direccion.trim(),telefono:r.telefono.trim()||old?.telefono||'',at});
   else if(!old.telefono&&r.telefono)mapa.set(k,{...old,telefono:r.telefono.trim()});
  }
  return [...mapa.values()].sort((a,b)=>b.at-a.at);
 }
 function leer(origen=almacen()){
  try{
   const datos=JSON.parse(localStorage.getItem(origen)||'[]');
   if(!Array.isArray(datos))return [];
   return datos.map(v=>typeof v==='string'?{direccion:v,telefono:''}:v)
    .filter(registroValido);
  }catch(_){return []}
 }
 function guardar(conTelefono){
  const valor=campo.value.trim();
  if(!valor||!$('nv-cobro-domicilio').checked)return;
  const registros=leer();
  const coincide=v=>normalizar(v.direccion)===normalizar(valor);
  const anterior=registros.find(coincide);
  const nuevoTelefono=telefono.value.trim();
  if(conTelefono&&nuevoTelefono&&!/^[+()\d\s.\-]{5,30}$/.test(nuevoTelefono))return;
  const registro={direccion:valor,telefono:conTelefono?(nuevoTelefono||anterior?.telefono||''):anterior?.telefono||''};
  if(anterior?.direccion===registro.direccion&&anterior.telefono===registro.telefono)return;
  registro.at=Date.now();
  const anteriores=registros.filter(v=>!coincide(v));
  try{localStorage.setItem(almacen(),JSON.stringify([registro,...anteriores]));revision++;programar()}catch(_){}
 }
 function mostrar(){
  const palabras=normalizar(campo.value).split(' ');
  lista.replaceChildren();
  for(const registro of leer().filter(v=>palabras.every(p=>normalizar(v.direccion).includes(p))).slice(0,5)){
   const boton=document.createElement('button');
   boton.type='button';
   boton.textContent=registro.direccion;
   if(registro.telefono){const tel=document.createElement('small');tel.style.cssText='display:block;color:#526857;margin-top:4px';tel.textContent='Tel. '+registro.telefono;boton.append(tel);}
   boton.style.cssText='display:block;width:100%;text-align:left;padding:10px;margin:3px 0;border:1px solid #b5d2bd;border-radius:8px;background:white;color:#193b2a;white-space:normal';
   boton.addEventListener('click',()=>{
    campo.value=registro.direccion;
    telefono.value=registro.telefono;
    telefono.dispatchEvent(new Event('input',{bubbles:true}));
    campo.dispatchEvent(new Event('input',{bubbles:true}));
    guardar(true);
    campo.focus();
    lista.replaceChildren();
   });
   lista.appendChild(boton);
  }
 }
 campo.addEventListener('change',()=>guardar(false));
 telefono.addEventListener('change',()=>guardar(true));
 campo.addEventListener('focus',mostrar);
 campo.addEventListener('input',mostrar);
 function cerrarAlSalir(){
  setTimeout(()=>{if(document.activeElement!==campo&&!lista.contains(document.activeElement))lista.replaceChildren()},0);
 }
 campo.addEventListener('blur',cerrarAlSalir);
 lista.addEventListener('focusout',cerrarAlSalir);
}
function mount(){
 if(mounted)return;
 const bottom=$('send-whatsapp')?.parentElement,print=$('nv-print-ticket-button');
 if(!bottom||!print)return;
 mounted=true;
 const last=getSale(),addressFromSession=(()=>{try{return sessionStorage.getItem(ADDRESS_KEY)||''}catch(_){return ''}})();
 const section=document.createElement('section');section.id='nv-cobro-panel';
 section.setAttribute('aria-label','Datos de cobro, entrega y teléfono');
 section.innerHTML=

  '<label class="nv-cobro-check"><input type="checkbox" id="nv-cobro-domicilio" aria-controls="nv-cobro-detalles"> Entrega a domicilio</label>'+
  '<div id="nv-cobro-detalles" hidden><label class="nv-cobro-label" for="nv-cobro-address">Dirección de entrega</label>'+
  '<textarea id="nv-cobro-address" rows="2" maxlength="260" placeholder="Calle, número, colonia y referencias"></textarea>'+
  '<label class="nv-cobro-label" for="nv-cobro-phone">Teléfono del cliente (opcional)</label>'+
  '<input id="nv-cobro-phone" type="tel" inputmode="tel" autocomplete="off" maxlength="30" placeholder="Ej. 33 1234 5678">'+
  '<p id="nv-cobro-phone-preview" role="status" aria-live="polite" style="font:12px/1.4 system-ui;margin:5px 0">El teléfono aparecerá en el ticket cuando lo escribas.</p>'+
  '<label class="nv-cobro-check nv-cobro-shipping"><input type="checkbox" id="nv-cobro-flete"> Cobrar flete de $50</label>'+
  '<p id="nv-cobro-flete-info"></p>'+
  '<strong id="nv-cobro-total" role="status"></strong></div>';
 bottom.insertBefore(section,print);
 const style=document.createElement('style');style.id='nv-cobro-style';
 style.textContent=
  '#nv-cobro-panel{background:#f1f7f2;border:1px solid #b5d2bd;border-radius:13px;padding:12px;margin:12px 0;color:#193b2a;box-sizing:border-box;font-family:system-ui}'+
  '#nv-cobro-detalles[hidden]{display:none!important}'+
  '#nv-cobro-panel .nv-cobro-label{display:block;font-size:12px;font-weight:800;margin:10px 0 5px}'+
  '#nv-cobro-panel input[type=tel],#nv-cobro-panel textarea{display:block;width:100%;box-sizing:border-box;border:1px solid #b8cabc;border-radius:9px;padding:10px;font:16px system-ui;background:white;color:#152f24}'+
  '#nv-cobro-panel .nv-cobro-check{display:flex;gap:9px;align-items:center;font-size:13px;font-weight:850;margin:7px 0}'+
  '#nv-cobro-panel input[type=checkbox]{height:21px;width:21px;flex:0 0 21px;accent-color:#186c41}'+
  '#nv-cobro-panel .nv-cobro-shipping{border-top:1px solid #c5d8c9;margin-top:12px;padding-top:10px}'+
  '#nv-cobro-flete-info{font:12px/1.4 system-ui;margin:3px 0 8px;color:#526857}'+
  '#nv-cobro-total{display:block;padding:9px 0;border-top:1px dashed #9fb7a6;font:800 12px/1.5 system-ui}'+
  '#nv70-delivery .nv70-address{display:none!important}';
 document.head.appendChild(style);
 $('nv-cobro-address').value=String(last.address||addressFromSession).slice(0,260);
 $('nv-cobro-phone').value=String(last.phone||'').slice(0,30);
 $('nv-cobro-domicilio').checked=!!last.delivery||!!$('nv-cobro-address').value.trim();
 manualOverride=last.override==='cobrar'||last.override==='gratis'?last.override:null;
 $('nv-cobro-address').addEventListener('input',()=>{
  if($('nv-cobro-address').value.trim())$('nv-cobro-domicilio').checked=true;
  saveAddress($('nv-cobro-address').value.slice(0,260));update();
 });
 montarHistorialDomicilios($('nv-cobro-address'));
 $('nv-cobro-phone').addEventListener('input',update);
 $('nv-cobro-domicilio').addEventListener('change',()=>{
  if(!$('nv-cobro-domicilio').checked){$('nv-cobro-address').value='';$('nv-cobro-phone').value='';saveAddress('')}
  manualOverride=null;update();
 });
 $('nv-cobro-flete').addEventListener('change',()=>{
  if(!puedeEditarFlete()){update();return}
  const selected=$('nv-cobro-flete').checked;
  const q=quote();
  if(q.hasFreight&&!selected){
   const current=removeFreightProduct(q);
   if(current.hasFreight){
    manualOverride=null;update();
    window.alert('No se pudo retirar el flete del carrito. Elimina el artículo FLETE manualmente para aplicar la cortesía.');
    return;
   }
  }
  manualOverride=selected?'cobrar':'gratis';
  update();
 });
 document.addEventListener('input',e=>{
  if(e.target?.id==='nv70-address'&&e.target.value!==$('nv-cobro-address').value){
   $('nv-cobro-address').value=String(e.target.value||'').slice(0,260);
   if(e.target.value.trim())$('nv-cobro-domicilio').checked=true;
   update();
  }
 },true);
 const cart=$('cart-items');
 if(cart)new MutationObserver(update).observe(cart,{childList:true,subtree:true,characterData:true});
 window.addEventListener('storage',e=>{if(!e.key||e.key==='navarro_cart_v1'||e.key.includes('precio')||e.key.includes('importe'))update()});
 update();
}
window.NAVARRO_COBRANZA_ENTREGA=Object.freeze({version:3,snapshot,exportState,restoreState,reset,update});
function instalar(){
 mount();
 if(mounted)return;
 const espera=new MutationObserver(()=>{mount();if(mounted)espera.disconnect()});
 espera.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',instalar,{once:true});else instalar();
})();