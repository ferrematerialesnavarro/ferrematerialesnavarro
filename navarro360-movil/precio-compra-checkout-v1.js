/* Private price basis per selected expediente. No catalog or API of public prices is changed. */
(function(){
'use strict';
if(window.NAVARRO_COST_CHECKOUT_V1)return;
const $=id=>document.getElementById(id),UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,HEX=/^[a-f0-9]{64}$/;
const money=c=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(c/100);
const exact=p=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2,maximumFractionDigits:4}).format(p/10000);
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return {}}};
const eligibleMethods=new Set(['cash','card','transfer','mixed','credit']);
let pendingAllowed=false,pendingKey='',pendingButton=null;let selected=null,owner=null,policy=null,quote=null,quoteKey='',lastKey='',missing=[],generation=0,busy=false,notice='',node=null,refresh=null,clearAmounts=null,body=null,timer=0;
function ctx(){try{
 const box=window.NAVARRO_INVENTARIO_V22?.estado?.()?.caja;
 if(!box||window.NAVARRO_INVENTARIO_V22?.estado?.()?.reconocido!==true||window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()!==true)return null;
 const pair=read('navarro360_print_bridge_pair_v1'),d=read('navarro-inventario-device-v22'),auto=read('navarro-ventas-equipo');
 if(!/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)\/?$/.test(pair.url||'')||!HEX.test(pair.token||'')||!UUID.test(d.deviceId||'')||!HEX.test(d.deviceToken||''))return null;
 return {box,url:pair.url.replace(/\/$/,''),token:pair.token,deviceId:d.deviceId,deviceToken:d.deviceToken,key:[box,pair.url,d.deviceId,pair.token,d.deviceToken].join(':'),automatic:auto.caja===box&&HEX.test(auto.token||'')};
 }catch{return null}}
function current(o){return !!(o&&owner===o.key&&ctx()?.key===o.key&&selected?.box===o.box)}
function rowShape(rows){return rows.map(r=>({id:String(r.id),qty:Number(r.qty)})).sort((a,b)=>a.id.localeCompare(b.id));}
const basket=()=>rowShape(Object.entries(read('navarro_cart_v1')).map(([id,qty])=>({id,qty})));
const basketKey=rows=>JSON.stringify(rowShape(rows));
function invalidate(){quote=null;quoteKey='';missing=[];pendingAllowed=false;pendingKey='';}
function announce(){paint();window.dispatchEvent(new Event('navarro:precio-compra-cambio'));}
function mount(){
 const wrap=$('nv299-credit-client');if(!wrap)return;
 if(node?.isConnected)return;
 node=document.createElement('div');node.id='nv-cost-checkout-status';node.style.cssText='border-radius:8px;background:#fff6db;padding:8px;margin:8px 0;color:#65431a';node.hidden=true;
 body=document.createElement('div');body.setAttribute('role','status');node.append(body);
 refresh=document.createElement('button');refresh.type='button';refresh.textContent='Comprobar precio de compra';refresh.style.cssText='min-height:42px;margin-top:5px;background:white;color:#71440a';refresh.onclick=()=>{void retry()};node.append(refresh);pendingButton=document.createElement('button');pendingButton.type='button';pendingButton.textContent='Continuar a crédito con costo pendiente';pendingButton.style.cssText='min-height:44px;margin-top:5px;background:#176640;color:white';pendingButton.onclick=()=>{if(pendingAllowed&&missing.length&&creditSelected()&&confirm('El importe del catálogo será PROVISIONAL. No es el costo de compra ni saldo definitivo. Corrige los costos en el expediente del Panel. No se registra pago. ¿Continuar?')){pendingKey=basketKey(basket());announce();}};node.append(pendingButton);
 clearAmounts=document.createElement('button');clearAmounts.type='button';clearAmounts.textContent='Quitar descuentos e importes personalizados';clearAmounts.style.cssText='min-height:42px;margin-top:5px;background:white;color:#71440a';clearAmounts.onclick=()=>{if(confirm('¿Conservar cantidades y quitar descuentos, precios especiales e importes personalizados SOLO de este carrito?')){window.NAVARRO_COST_CART_V1?.clearAdjustments?.();announce();}};node.append(clearAmounts);wrap.append(node);
}
function creditSelected(){return $('nv-ce-v2-method')?.value==='credit';}
function pending(){return !!(selected&&policy===true&&current(ctx())&&pendingAllowed&&missing.length&&pendingKey===basketKey(basket())&&creditSelected());}
function paint(){
 mount();if(!node)return;node.hidden=!selected||policy===false;
 if(node.hidden){body.textContent='';return;}
 body.textContent=notice||(policy===true?'Precio de compra: esperando cotización.':'Comprobando política de este expediente…');
 if(quote&&quoteKey===basketKey(basket()))body.textContent='Precio de compra confirmado por Windows · '+money(quote.subtotal)+' · '+quote.rows.length+' producto(s). El precio de venta del catálogo no cambió.';
 if(missing.length){body.textContent='Falta costo confirmado: '+missing.map(x=>x.id+' ('+x.reason+')').join(' · ')+(pendingAllowed?(pending()?'. Crédito provisional autorizado: los importes de catálogo se corregirán en Panel, sin cobrar.':'. Puedes continuar a crédito y corregir los costos luego en el Panel.'):'. Corrige el costo desde la ficha antes de finalizar.');}pendingButton.hidden=!pendingAllowed||!missing.length||!creditSelected()||pending();
 refresh.disabled=busy;clearAmounts.hidden=policy!==true||!hasAdjustments(basket());
}
async function request(o,input){
 if(!current(o))throw Error('Cambió la caja o el expediente.');
 const api=window.NAVARRO_PUENTE_TRANSPORTE_V3104;
 if(!api?.fetch)throw Error('Recarga NAVARRO 360 para consultar Windows.');
 const r=await api.fetch(o.url+'/folios-v303',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+o.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({...input,customerId:selected.id,deviceId:o.deviceId,deviceToken:o.deviceToken}),signal:AbortSignal.timeout(22000)});
 const x=await r.json().catch(()=>null);if(!current(o))throw Error('Cambió la caja o el expediente.');
 if(!r.ok||x?.ok!==true||x.box!==o.box||x.costCheckout!==1)throw Error(x?.error||'El puente no confirmó la política de precio de compra.');return x;
}
function verifyQuote(q,rows,id){
 if(!q||q.version!==1||q.customer!==id||!HEX.test(q.signature||'')||!Array.isArray(q.rows)||q.rows.length!==rows.length||basketKey(q.rows)!==basketKey(rows))return false;
 let sum=0;
 for(const r of q.rows){if(!Number.isSafeInteger(r.precision)||r.precision<=0||r.precision>10000000000||!HEX.test(r.revision||'')||! /^\d{1,4}(?:\.\d{1,3})?$/.test(String(r.qty))||r.unit!==Math.round(r.precision/100)||!Number.isSafeInteger(r.unit)||r.unit<=0||r.total!==Number((BigInt(Math.round(r.qty*1000))*BigInt(r.precision)+50000n)/100000n)||r.total<=0)return false;sum+=r.total;}
 return Number.isSafeInteger(sum)&&sum>0&&sum<=100000000&&sum===q.subtotal;
}
async function retry(force=true){
 if(!selected||policy===false)return;
 const o=ctx();if(!current(o)){notice='Caja no reconocida. El precio de compra no se confirmó.';invalidate();announce();return;}
 if(busy)return;
 const g=++generation,rows=basket(),key=basketKey(rows);
 busy=true;notice='Verificando precio de compra con Windows…';if(policy===true)invalidate();announce();
 try{
  if(policy===null){const p=await request(o,{action:'costPolicy'});if(g!==generation)return;if(typeof p.eligible!=='boolean')throw Error('No se confirmó la política.');policy=p.eligible;if(!policy){notice='';return;}}
  if(!o.automatic)throw Error('Vincula el envío automático de ventas de esta caja antes de cobrar al costo.');
  if(!rows.length){notice='Agrega productos para calcular el precio de compra.';lastKey=key;return;}
  if(rows.some(r=>['00000','7777000010'].includes(r.id)))throw Error('El precio de compra requiere productos físicos, no productos varios ni flete.');
  const result=await request(o,{action:'costQuote',rows});if(g!==generation||key!==basketKey(basket()))return;
  lastKey=key;
  if(!result.quote){if(!Array.isArray(result.missing)||!result.missing.length||result.missing.some(r=>!rows.some(x=>x.id===r.id)||typeof r.reason!=='string'))throw Error('Windows no confirmó los costos.');missing=result.missing;pendingAllowed=result.pendingCredit===true;notice='';return;}
  if(!verifyQuote(result.quote,rows,selected.id))throw Error('La cotización no coincide con los productos del carrito.');
  quote=result.quote;quoteKey=key;notice='';
 }catch(e){if(g===generation){invalidate();notice=e.message||'No se confirmó el costo. Conserva el carrito.';lastKey=key;}}
 finally{if(g===generation){busy=false;announce();if(policy===true&&key!==basketKey(basket()))schedule()}}
}
function choose(x){
 clear(false);if(!x||!UUID.test(x.id||''))return;
 const o=ctx();selected={id:x.id,box:x.box};owner=o?.key||'';policy=null;notice='Comprobando política del expediente…';announce();void retry();
}
function clear(notify=true){
 const changed=!!selected;generation++;clearTimeout(timer);selected=null;owner=null;policy=null;busy=false;notice='';lastKey='';invalidate();if(notify&&changed)announce();else paint();
}
function schedule(){
 if(!selected||policy===false||busy)return;
 const k=basketKey(basket());if(k===lastKey)return;
 if(quoteKey!==k)invalidate();notice='Recalculando precio de compra…';announce();clearTimeout(timer);timer=setTimeout(()=>void retry(false),150);
}
function checkActive(){
 if(!selected)return false;
 const o=ctx();if(!current(o))throw Error('Cambió la caja. Selecciona de nuevo el expediente.');
 if(policy===false)return false;
 if(policy!==true)throw Error('Espera que Windows confirme la política de precio de compra del expediente.');
 return true;
}
function preview(id,qty){
 if(!selected||policy===false||!current(ctx())||!quote||quoteKey!==basketKey(basket()))return null;
 return quote.rows.find(r=>r.id===id&&r.qty===qty)||null;
}
function hasAdjustments(rows){const a=[read('navarro360_precio_caja_activa_v1'),read('navarro_clavos_importe_v1'),read('navarro_importes_cents_v1')];return rows.some(r=>a.some(m=>Number(m[r.id])>0));}
function checkout(rows,{fee=0,delivery=null,hasFreight=false,exchange=null}={}){
 if(!checkActive())return null;
 if(fee||hasFreight||delivery?.delivery||delivery?.address||$('nv-cobro-domicilio')?.checked)throw Error('El precio de compra confirmado es para ventas de mostrador. El pedido a domicilio requiere revisión separada.');
 if(exchange||window.NAVARRO_DEVOLUCION_CARRITO?.totalesCarrito?.(quote?.subtotal||0))throw Error('Finaliza la devolución por separado antes de cobrar al precio de compra.');
 if(hasAdjustments(rows))throw Error('Quita el importe personalizado/descuento antes de cobrar al costo; conserva las cantidades exactas.');
 if(pending()&&pendingKey===basketKey(rows))return null;
 if(!quote||quoteKey!==basketKey(rows)||!verifyQuote(quote,rows,selected.id)){schedule();throw Error('No se confirmó el precio de compra de todos los productos. No finalices ni cobres hasta revisar los costos.');}
 return quote;
}
function identity(){if(!selected)return null;if(!current(ctx()))throw Error('Cambió la caja. Selecciona de nuevo el expediente.');return {...selected};}
window.NAVARRO_COST_CHECKOUT_V1=Object.freeze({choose,clear,identity,checkout,preview,pending,active:()=>!!selected&&policy!==false,key:()=>quote?.signature||'',exact,method:method=>eligibleMethods.has(method),recheck:()=>retry()});
window.addEventListener('navarro:cart-updated-v3079',schedule);
document.addEventListener('change',e=>{if(e.target?.id==='nv-ce-v2-method')paint()});
window.addEventListener('online',()=>{if(selected&&policy!==false)void retry()});
window.addEventListener('storage',e=>{if(['navarro_cart_v1','navarro360_print_bridge_pair_v1','navarro-inventario-device-v22'].includes(e.key))schedule()});
})();
