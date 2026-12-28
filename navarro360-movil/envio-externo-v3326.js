/* NAVARRO 360 V3326 — cotizar paquetería externa sin generar pedido ni cobrar. */
(function(root){
'use strict';
const PHONE='525639129040',FREIGHT='7777000010';
const mxn=c=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(c/100);
const clean=(x,n)=>String(x??'').replace(/[\r\n\t]+/g,' ').trim().slice(0,n);
function prepare(d,form){
  if(!d||!Array.isArray(d.rows))throw Error('Espera a que cargue el carrito.');
  const rows=d.rows.filter(r=>r.id!==FREIGHT);
  if(!rows.length)throw Error('Agrega productos al carrito para cotizar el envío.');
  if(rows.length>100)throw Error('Para una lista de más de 100 productos, comunícate con la sucursal.');
  if(rows.some(r=>!/^\d{5,30}$/.test(String(r.id))||!Number.isFinite(r.qty)||r.qty<=0||!Number.isSafeInteger(r.total)||r.total<=0))throw Error('Revisa las cantidades e importes antes de cotizar.');
  const cp=clean(form.cp,20),city=clean(form.city,100),colony=clean(form.colony,120),address=clean(form.address,160);
  if(!/^\d{5}$/.test(cp))throw Error('Escribe un código postal de 5 dígitos.');
  if(!city||!colony||!address)throw Error('Completa municipio, colonia y calle con número.');
  const subtotal=rows.reduce((n,r)=>n+r.total,0);
  if(!Number.isSafeInteger(subtotal))throw Error('El importe no es válido.');
  const mode=form.mode==='rapida'?'Entrega rápida (si hay cobertura)':form.mode==='programada'?'Entrega programada / paquetería':'Mejor opción disponible';
  const lines=['SOLICITUD DE COTIZACIÓN DE ENVÍO · NAVARRO 360','No es una venta ni una autorización de cargo.','Destino: '+address+', '+colony+', '+city+', C.P. '+cp,'Preferencia: '+mode,'Productos:',...rows.map(r=>String(r.qty)+' × '+clean(r.name,150)+' ['+r.id+'] · '+mxn(r.total)),'Subtotal estimado de productos: '+mxn(subtotal),'Envío: por cotizar según distancia, peso, volumen y cobertura.','Total definitivo: pendiente.','Favor de confirmar el costo de envío y el total antes del pago. No soliciten recolección hasta confirmar el pago.'];
  return {message:lines.join('\n'),subtotal,items:rows.length};
}
if(typeof module==='object'&&module.exports){module.exports={prepare};return;}
const doc=root.document;
if(!doc)return;
function linked(){return root.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;}
function capture(){return root.NAVARRO_BORRADOR_CARRITO?.capture?.();}
function mount(){
  const bottom=doc.querySelector('#drawer .drawer-bottom'),anchor=doc.getElementById('order-verify');
  if(!bottom||!anchor||doc.getElementById('nv3326-shipping'))return;
  const section=doc.createElement('section');section.id='nv3326-shipping';
  section.innerHTML='<div style="font-weight:850;font-size:16px">¿Estás fuera de nuestra zona de reparto?</div><p style="margin:7px 0;font-size:14px;line-height:1.4">También podemos cotizar entrega por mensajería o paquetería, con costo de envío aparte. Confirma el total antes de pagar. Entrega cercana de productos pequeños: consulta disponibilidad de reparto propio sin flete.</p><button id="nv3326-open" type="button" class="btn btn-whatsapp" style="width:100%;min-height:46px">Cotizar envío a otra zona</button>';
  section.style.cssText='background:#edf6ef;color:#173f2e;border:1px solid #b5d3c3;border-radius:12px;padding:12px;margin:8px 0;box-sizing:border-box';
  bottom.insertBefore(section,anchor);
  // Dialog is modal: it never creates a sale, opens a payment screen or dispatches a courier.
  const dialog=doc.createElement('dialog');dialog.id='nv3326-dialog';dialog.setAttribute('aria-labelledby','nv3326-title');
  dialog.style.cssText='width:min(92vw,480px);max-height:90vh;overflow:auto;padding:18px;border:1px solid #b5d3c3;border-radius:15px;color:#173f2e;box-sizing:border-box;background:#fff;font:16px/1.45 system-ui';
  dialog.innerHTML='<h2 id="nv3326-title" style="font-size:21px;margin:0 0 8px">Cotizar envío externo</h2><p style="margin:0 0 12px">El costo no está incluido. Te confirmamos el envío y el total antes del pago; no se solicita un repartidor hasta que tu pago esté confirmado.</p><strong id="nv3326-subtotal"></strong><form id="nv3326-form"><label style="display:block;margin-top:12px">Código postal<input name="cp" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" autocomplete="postal-code" required></label><label style="display:block;margin-top:9px">Municipio y estado<input name="city" maxlength="100" autocomplete="address-level2" required></label><label style="display:block;margin-top:9px">Colonia<input name="colony" maxlength="120" required></label><label style="display:block;margin-top:9px">Calle y número<input name="address" maxlength="160" autocomplete="street-address" required></label><label style="display:block;margin-top:9px">Tipo de envío<select name="mode"><option value="mejor">Mejor opción disponible</option><option value="rapida">Rápido (si hay cobertura)</option><option value="programada">Programado / paquetería</option></select></label><p id="nv3326-status" role="status" aria-live="polite" style="color:#6a491d;min-height:22px"></p><button type="submit" class="btn btn-whatsapp" style="width:100%;min-height:46px">Solicitar cotización por WhatsApp</button><button id="nv3326-cancel" type="button" style="width:100%;min-height:42px;margin-top:8px;background:white;color:#205e40;border:1px solid #b5d3c3;border-radius:8px">Regresar al carrito</button></form>';
  for(const e of dialog.querySelectorAll('input,select'))e.style.cssText='display:block;width:100%;min-height:42px;font:16px system-ui;box-sizing:border-box;border:1px solid #b5d3c3;border-radius:8px;padding:8px;background:white;color:#173f2e';
  doc.body.appendChild(dialog);
  const status=doc.getElementById('nv3326-status'),form=doc.getElementById('nv3326-form'),open=doc.getElementById('nv3326-open');
  const visible=()=>{section.hidden=linked();if(section.hidden&&dialog.open)dialog.close();};
  const refresh=()=>{visible();try{const rows=capture()?.rows?.filter(r=>r.id!==FREIGHT)||[];open.disabled=!rows.length;}catch{open.disabled=true;}};
  open.addEventListener('click',()=>{if(linked())return;try{const rows=capture().rows.filter(r=>r.id!==FREIGHT),sum=rows.reduce((n,r)=>n+r.total,0);if(!rows.length)throw Error('Agrega productos primero.');doc.getElementById('nv3326-subtotal').textContent='Productos (estimado): '+mxn(sum)+' · envío por cotizar';status.textContent='';const addr=doc.getElementById('nv-cobro-address')?.value?.trim();if(addr&&!form.elements.address.value)form.elements.address.value=addr.slice(0,160);if(typeof dialog.showModal!=='function')throw Error('Actualiza el navegador para abrir el cotizador.');dialog.showModal();}catch(e){root.alert(e.message);}});
  doc.getElementById('nv3326-cancel').addEventListener('click',()=>dialog.close());
  form.addEventListener('submit',e=>{e.preventDefault();if(linked()){dialog.close();return;}try{
    if(root.navigator.onLine===false)throw Error('Sin internet. Conservamos tu carrito; vuelve cuando tengas conexión.');
    const fields={cp:form.elements.cp.value,city:form.elements.city.value,colony:form.elements.colony.value,address:form.elements.address.value,mode:form.elements.mode.value};
    const result=prepare(capture(),fields);
    const url='https://wa.me/'+PHONE+'?text='+encodeURIComponent(result.message);
    if(url.length>12500)throw Error('La lista es demasiado extensa. Divide la cotización o comunícate con la sucursal.');
    // This opens an editable message; the visitor decides whether to send.
    root.open(url,'_blank','noopener,noreferrer');
    status.textContent='Mensaje preparado. Envíalo por WhatsApp para que confirmemos el costo. Tu carrito no se ha vaciado y todavía no hay compra ni cargo.';
  }catch(e){status.textContent=e.message||'No se pudo preparar la cotización.';}});
  const cart=doc.getElementById('cart-items');if(cart)new MutationObserver(refresh).observe(cart,{childList:true,subtree:true,characterData:true});
  const drawer=doc.getElementById('drawer');if(drawer)new MutationObserver(refresh).observe(drawer,{attributes:true,attributeFilter:['class','aria-hidden']});
  root.addEventListener('storage',refresh);root.addEventListener('pageshow',refresh);
  refresh();
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})(globalThis);
