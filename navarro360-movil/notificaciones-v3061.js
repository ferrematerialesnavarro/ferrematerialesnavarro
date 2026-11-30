/* V3061: avisos locales, solo lectura. Sin escrituras, envíos ni cambios en ventas. */
(function(){
'use strict';
if(window.NAVARRO_NOTIFICACIONES_V3061)return;
const groups=[
 ['report','navarro-report-pending:','Ventas pendientes de envío'],
 ['review','navarro-revision-pendiente:','Tickets pendientes de recepción'],
 ['ack','navarro-v303-folio-ack:','Confirmaciones de folio pendientes'],
 ['draft','navarro-recuperador-v3044-pendiente:','Operaciones del recuperador pendientes'],
 ['price','navarro-decision-precios-v3039:','Decisiones de precio pendientes'],
 ['old','navarro-pedido-anterior:','Pedidos archivados por revisar']
];
function queues(keys){
 const unique=new Set(keys);
 return groups.map(([id,prefix,label])=>({id,label,count:[...unique].filter(k=>k.startsWith(prefix)).length})).concat(
  [{id:'order',label:'Pedido en curso o sin confirmar',count:Number(unique.has('navarro-pedido-invitado-pendiente'))},{id:'closure',label:'Venta pendiente de cierre',count:Number(unique.has('navarro-v3066-impresion-aceptada'))}]);
}
function lowStock(base,read,product,frequent=[]){
 const ids=new Set(frequent);
 const result=[];let unknown=0,checked=0;
 for(const id of Object.keys(base||{}))if(Number.isFinite(base[id]?.[1])&&base[id][1]>0)ids.add(id);
 for(const id of ids){
  if(!/^\d{5,30}$/.test(id)||['00000','7777000010'].includes(id))continue;
  const p=product(id);if(!p)continue;
  const min=Number.isFinite(base?.[id]?.[1])&&base[id][1]>0?base[id][1]:0;
  const x=read(id);checked++;
  if(!x?.confirmed||x.negative||!Number.isFinite(x.stock)||x.stock<0){unknown++;continue}
  if(x.stock<=min)result.push({id,name:String(p.name||id),stock:x.stock,min});
 }
 result.sort((a,b)=>Number(b.stock===0)-Number(a.stock===0)||a.stock-b.stock||a.name.localeCompare(b.name,'es'));
 return {items:result,unknown,checked};
}
window.NAVARRO_NOTIFICACIONES_V3061=Object.freeze({version:3061,queues,lowStock});
const $=id=>document.getElementById(id);
const boxes=new Set(['COMPUTADORA','PABLO','DIANA','GOLI']);
function eligible(){
 const i=window.NAVARRO_INVENTARIO_V22?.estado?.();
 return window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true&&boxes.has(i?.reconocido?i.caja:window.NAVARRO_CAJA_IDENTIDAD?.codigo?.());
}
function init(){
 const host=$('nv-frequent-v3060')||document.querySelector('#catalogo .listing-head');
 if(!host||$('nv-notices-v3061'))return;
 const root=document.createElement('details');root.id='nv-notices-v3061';root.hidden=true;
 const summary=document.createElement('summary');summary.textContent='🔔 Centro de notificaciones';
 const note=document.createElement('p');note.textContent='Avisos de este dispositivo. No son una confirmación del panel general.';
 const content=document.createElement('div');
 const stock=document.createElement('div');
 root.append(summary,note,content,stock);host.before(root);
 const css=document.createElement('style');
 css.textContent='#nv-notices-v3061[hidden]{display:none!important}#nv-notices-v3061{margin:8px 0 12px;padding:10px 12px;border:1px solid #c4d8ca;border-radius:12px;background:#f4f9f5;color:#205e40;font:14px/1.4 system-ui}#nv-notices-v3061 summary{font-weight:850;cursor:pointer;padding:5px 0}#nv-notices-v3061 p{margin:6px 0;font-size:12px}#nv-notices-v3061 .nv-notice-row{border-top:1px solid #d4e2d8;padding:7px 0;overflow-wrap:anywhere}#nv-notices-v3061 .nv-notice-alert{color:#9b3c13}#nv-notices-v3061 button{border:1px solid #b5cebd;background:white;color:#205e40;border-radius:8px;padding:8px 10px;font:700 13px system-ui;min-height:40px;cursor:pointer}';
 document.head.append(css);
 let last='',lastStock='',lastStockAt=0,stockDirty=true;
 function line(parent,label,detail,warning=false){
  const d=document.createElement('div');d.className='nv-notice-row'+(warning?' nv-notice-alert':'');
  const t=document.createElement('strong');t.textContent=label;const p=document.createElement('p');p.textContent=detail;d.append(t,p);parent.append(d);return d;
 }
 function updateStock(){
  if(!root.open||root.hidden)return;
  if(!stockDirty&&Date.now()-lastStockAt<15000)return;
  stockDirty=false;lastStockAt=Date.now();
  let info;
  try{
   const read=window.NAVARRO_INVENTARIO_V22?.lectorExistencias?.(),product=window.NAVARRO_PRECIOS_CATALOGO?.get;
   if(typeof read!=='function'||typeof product!=='function')throw Error('Inventario todavía no disponible.');
   let recent=[];try{recent=window.NAVARRO_FRECUENTES_V3060?.rank?.(JSON.parse(localStorage.getItem('navarro360_historial_tickets_v1')||'[]'))?.slice(0,30).map(p=>p.id)||[]}catch{}
   info=lowStock(window.NAVARRO_EXISTENCIAS,read,product,recent);
  }catch{info=null}
  const sig=JSON.stringify(info);if(sig===lastStock)return;lastStock=sig;stock.replaceChildren();
  if(!info){line(stock,'Existencias','No se pudo consultar el inventario.');return}
  line(stock,'Existencias bajas: '+info.items.length,'Mínimos configurados y hasta 30 productos frecuentes (sin mínimo, solo agotados). '+info.checked+' revisados; '+info.unknown+' sin existencia reciente confirmada.',info.items.length>0);
  for(const x of info.items.slice(0,20)){
   const d=line(stock,x.name,'Disponible: '+x.stock+' · Mínimo: '+x.min,true);
   const b=document.createElement('button');b.type='button';b.textContent='Buscar producto';
   b.onclick=()=>{if(!eligible())return;const field=$('search')||$('search-mobile');if(!field)return;field.value=x.id;field.dispatchEvent(new Event('input',{bubbles:true}));$('catalogo')?.scrollIntoView({block:'start'})};
   d.append(b);
  }
  if(info.items.length>20)line(stock,'Más productos','Se muestran los primeros 20 de '+info.items.length+'.');
 }
 function refresh(){
  try{
   const allow=eligible();root.hidden=!allow;
   if(!allow){root.open=false;content.replaceChildren();stock.replaceChildren();last='';lastStock='';stockDirty=true;return}
   let q=null;try{q=queues(Object.keys(localStorage))}catch{}
   const cartOK=window.NAVARRO_CART_STORAGE_V3057?.ok?.();
   const inv=window.NAVARRO_INVENTARIO_V22?.estado?.();
   const price=window.NAVARRO_PRECIOS_OFICIALES?.estado?.();
   const online=navigator.onLine!==false;
   const pending=q?.reduce((n,x)=>n+x.count,0)||0;
   const warnings=pending+Number(!online)+Number(cartOK===false)+Number(inv?.publico?.error===true)+Number(price?.puente===false);
   const label='🔔 Centro de notificaciones'+(warnings?' ('+warnings+' avisos)':'');
   if(summary.textContent!==label)summary.textContent=label;
   if(!root.open)return;
   const date=inv?.publico?.actualizado,age=date?Date.now()-Date.parse(date):Infinity;
   const sig=JSON.stringify([q,cartOK,online,inv?.publico?.error,date,Number.isFinite(age)&&age<=600000,price?.puente]);
   if(sig!==last){
    last=sig;content.replaceChildren();
    line(content,online?'Red del dispositivo disponible':'Sin conexión de red',online?'La conexión al servidor se comprueba por separado.':'Mantén los registros locales y espera a recuperar la conexión.',!online);
    if(cartOK===false)line(content,'Carrito sin guardado confirmado','Recarga y revisa cantidades e importes antes de finalizar.',true);
    if(!q)line(content,'Colas no disponibles','No se pudo leer el almacenamiento local.',true);
    else{
     for(const r of q)if(r.count)line(content,r.label+': '+r.count,r.id==='closure'?'Abre el carrito y usa Revisar cierre pendiente. No repitas el cobro.':r.id==='old'?'Verifica en el panel antes de repetir.':r.id==='order'?'Revisa el pedido actual antes de crear otro.':'Consulta la función correspondiente; los registros no se eliminan desde aquí.',true);
     if(!pending)line(content,'Sin operaciones en las colas locales','Esto no confirma que el panel general haya recibido todos los tickets.');
    }
    line(content,'Inventario público',inv?.publico?.error?'Falló la última consulta.':date&&age<=600000?'Última consulta reciente: '+new Date(date).toLocaleString('es-MX'):date?'Última actualización antigua: '+new Date(date).toLocaleString('es-MX'):'Aún sin consulta confirmada.',inv?.publico?.error===true||age>600000);
    if(price?.puente===false)line(content,'Precios oficiales','El servicio de precios no ha confirmado una conexión. Se conserva el catálogo disponible.',true);
   }
   updateStock();
  }catch{if(!root.hidden){content.replaceChildren();line(content,'No se pudo actualizar el centro','No se modificó ningún registro.',true);last=''}}
 }
 root.addEventListener('toggle',()=>{stockDirty=true;refresh()});
 window.addEventListener('navarro:stock-refresh',()=>{stockDirty=true;refresh()});
 for(const ev of ['storage','online','offline','pageshow'])window.addEventListener(ev,refresh);
 setInterval(()=>{if(!document.hidden)refresh()},4000);
 refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();