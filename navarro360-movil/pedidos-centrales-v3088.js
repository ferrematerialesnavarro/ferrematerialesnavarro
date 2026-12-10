/* V3088: cliente de bandeja central. Requiere contrato /pedidos-v3088 instalado.
 Nunca modifica stock local, nunca muestra datos simulados como pedidos reales. */
(function(){'use strict';
const $=id=>document.getElementById(id),boxes=new Set(['COMPUTADORA','PABLO','DIANA','GOLI']);
const labels={new:'Nuevos',preparing:'En preparación',ready:'Listos',road:'En camino',delivering:'Conciliar entrega',delivered:'Entregados',cancelled:'Cancelados'};
const transitions=o=>({new:['preparing','cancelled'],preparing:['ready','cancelled'],ready:o.pickup?['delivered','cancelled']:['road','cancelled'],road:['delivered'],delivering:['delivered'],delivered:[],cancelled:[]})[o.stage]||[];
const actions={preparing:'Iniciar preparación',ready:'Marcar preparado',road:'Enviar a reparto',delivered:'Confirmar entrega',cancelled:'Cancelar pedido'};
const el=(tag,txt,parent)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(parent)parent.append(n);return n};
const button=(label,parent,fn)=>{const b=el('button',label,parent);b.type='button';b.onclick=fn;return b};
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
function context(){
 try{
  const i=window.NAVARRO_INVENTARIO_V22?.estado?.(),p=JSON.parse(localStorage.getItem('navarro360_print_bridge_pair_v1')||'null'),d=JSON.parse(localStorage.getItem('navarro-inventario-device-v22')||'null');
  if(!i?.reconocido||!boxes.has(i.caja)||window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()!==true||!/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)\/?$/.test(p?.url||'')||!/^[a-f0-9]{64}$/i.test(p.token||'')||!/^[a-f0-9-]{36}$/i.test(d?.deviceId||'')||!/^[a-f0-9]{64}$/i.test(d.deviceToken||''))return null;
  return {box:i.caja,url:p.url.replace(/\/$/,''),token:p.token,deviceId:d.deviceId,deviceToken:d.deviceToken};
 }catch{return null}
}
const same=(a,b)=>!!a&&!!b&&a.box===b.box&&a.url===b.url&&a.deviceId===b.deviceId&&a.deviceToken===b.deviceToken&&a.token===b.token;
async function call(ctx,input){
 const r=await fetch(ctx.url+'/pedidos-v3088',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+ctx.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({...input,deviceId:ctx.deviceId,deviceToken:ctx.deviceToken}),signal:AbortSignal.timeout(12000)});
 if(!same(ctx,context()))throw Error('Cambió la caja.');
 if(r.status===404)throw Error('Conexión central pendiente de instalar en Windows.');
 const data=await r.json().catch(()=>null);
 if(!r.ok||!data?.ok||data.box!==ctx.box||data.version!==3088)throw Error(data?.error||'No se confirmó la consulta central.');
 return data;
}
function adapt(o){const x=o?.sale;if(!x||o.schema!==3088||!Number.isSafeInteger(o.version))return null;return {...x,origin:'guest',stockPolicy:'on_delivery',version:o.version,stage:o.stage,pickup:o.pickup,stockApplied:o.stockStatus==='registrado_windows'||o.stockStatus==='sin_articulos_inventariables',stockStatus:o.stockStatus||'',paymentState:o.balance===0?'paid':'pending',balance:o.balance,alert:o.alert,updatedAt:o.updatedAt,at:o.receivedAt||x.at};}
function valid(o){return o&&o.origin==='guest'&&o.stockPolicy==='on_delivery'&&/^[0-9a-z-]{8,80}$/i.test(o.id||'')&&Number.isSafeInteger(o.version)&&o.version>=0&&Object.hasOwn(labels,o.stage)&&Array.isArray(o.rows)&&o.rows.length>0&&o.rows.length<=100&&o.rows.every(r=>/^\d{5,30}$/.test(r.id)&&typeof r.name==='string'&&Number.isFinite(r.qty)&&r.qty>0&&Number.isSafeInteger(r.total)&&r.total>0)&&Number.isSafeInteger(o.subtotal)&&o.rows.reduce((n,r)=>n+r.total,0)===o.subtotal&&[0,5000].includes(o.flete)&&typeof o.pickup==='boolean'&&Number.isFinite(Date.parse(o.at));}
function init(){
 const header=document.querySelector('.header-actions')||document.querySelector('header');if(!header)return;
 const bell=button('🔔 Pedidos',header,()=>{if(!context())return;panel.hidden=false;refresh()});bell.id='nv3088-bell';bell.hidden=true;
 const panel=el('section',null,document.body);panel.id='nv3088-panel';panel.hidden=true;panel.setAttribute('aria-label','Pedidos centrales');
 const top=el('div',null,panel);top.className='nv3088-top';el('h2','Centro de pedidos',top);button('Cerrar',top,()=>{panel.hidden=true});
 const status=el('p','Conectando…',panel);status.setAttribute('role','status');
 const toolbar=el('div',null,panel);toolbar.className='nv3088-tools';button('Actualizar',toolbar,refresh);
 let audio=null;
 button('Activar sonido',toolbar,async()=>{try{const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error();audio=audio||new C();await audio.resume();status.textContent='Sonido activo mientras la página permanezca abierta.'}catch{status.textContent='Sonido no disponible en este navegador.'}});
 const filters=el('div',null,panel);filters.className='nv3088-filters';
 const list=el('div',null,panel);
 let orders=[],filter='new',busy=false,changing=false,owner=null,connected=false,seen=new Set(),loaded=false,attempt=0,failed=0;
 const filterButtons={};for(const [k,v] of Object.entries(labels))filterButtons[k]=button(v,filters,()=>{filter=k;render()});
 const css=el('style',null,document.head);css.textContent='#nv3088-bell[hidden],#nv3088-panel[hidden]{display:none!important}#nv3088-bell{border:1px solid #bcd4c3;background:#f1f8f3;color:#205e40;border-radius:10px;padding:9px;font:800 13px system-ui}#nv3088-bell[data-alert=true]{background:#9c2828;color:white}#nv3088-panel{position:fixed;inset:10px;max-width:700px;margin:auto;z-index:2147483600;background:#f5faf6;color:#173c29;border:1px solid #b5d2bd;border-radius:16px;padding:14px;overflow:auto;box-shadow:0 0 0 100vmax #12352488;font:14px system-ui}#nv3088-panel button{border:1px solid #b5d2bd;background:white;color:#205e40;border-radius:9px;padding:10px;min-height:42px;font-weight:750;cursor:pointer}#nv3088-panel button[aria-pressed=true],#nv3088-panel .primary{background:#205e40;color:white}#nv3088-panel button:disabled{opacity:.5}#nv3088-panel .nv3088-top,#nv3088-panel .nv3088-tools,#nv3088-panel .nv3088-filters{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#nv3088-panel .nv3088-top{justify-content:space-between}#nv3088-panel .nv3088-order{border:1px solid #c9dfcf;background:white;border-radius:11px;padding:12px;margin:10px 0;overflow-wrap:anywhere}#nv3088-panel p{margin:7px 0}';
 function beep(){try{if(audio?.state==='running'){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.07;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.22)}}catch{}}
 function clear(){orders=[];seen.clear();loaded=false;connected=false;list.replaceChildren();bell.textContent='🔔 Pedidos';bell.dataset.alert='false'}
 function render(){
  if(!context())return;
  const open=orders.filter(o=>!['delivered','cancelled'].includes(o.stage)||o.stage==='delivered'&&o.paymentState!=='paid').length;
  bell.textContent=connected?'🔔 '+open+' pedidos':'🔔 Pedidos · sin conexión';bell.dataset.alert=String(connected&&open>0);
  if(panel.hidden)return;
  for(const [k,b] of Object.entries(filterButtons)){b.textContent=labels[k]+' ('+orders.filter(o=>o.stage===k).length+')';b.setAttribute('aria-pressed',String(filter===k));}
  list.replaceChildren();
  if(!connected){el('p','Sin información central confirmada. No se pueden cambiar entregas ni existencias.',list);return}
  const rows=orders.filter(o=>o.stage===filter).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  if(!rows.length)el('p','No hay pedidos en esta etapa.',list);
  for(const o of rows){
   const card=el('article',null,list);card.className='nv3088-order';
   el('strong','Pedido '+(o.folio||o.id)+' · '+money(o.subtotal+o.flete),card);
   el('p',new Date(o.at).toLocaleString('es-MX',{timeZone:'America/Mexico_City'})+' · '+(o.pickup?'Recoger en sucursal':'Entrega a domicilio'),card);
   if(!o.pickup)el('p',o.address||'Dirección por verificar',card);if(o.phone)el('p','Tel. '+o.phone,card);
   el('p',o.reference||'Forma de pago por verificar',card);el('p',o.paymentState==='paid'?'Pago confirmado':'Pago pendiente o por verificar',card);
   if(o.alert)el('strong',o.alert,card);
   const items=el('details',null,card);el('summary','Materiales ('+o.rows.length+')',items);
   for(const r of o.rows)el('p',r.qty+' × '+r.name+' · '+money(r.total),items);
   el('p',o.stockApplied===true?'Movimiento confirmado en Windows (publicación por verificar)':o.stage==='delivered'||o.stage==='delivering'?'Movimiento pendiente de confirmación; no repetir descuento':'Existencias sin descontar en este pedido',card);
   for(const stage of transitions(o)){const b=button(actions[stage],card,()=>change(o,stage));b.disabled=changing;b.className=stage==='cancelled'?'':'primary'}
  }
 }
 async function refresh(){
  const ctx=context();bell.hidden=!ctx;
  if(!ctx){panel.hidden=true;clear();owner=null;return}
  if(!same(owner,ctx)){clear();owner=ctx;attempt=0;failed=0}
  if(busy||changing||document.hidden)return;
  if(Date.now()-attempt<Math.min(60000,4000*2**failed))return;
  attempt=Date.now();busy=true;
  try{
   const data=await call(ctx,{action:'list'});
   const normalized=Array.isArray(data.orders)?data.orders.map(adapt):null;
   if(data.complete!==true||!normalized||!normalized.every(valid)||new Set(normalized.map(o=>o.id)).size!==normalized.length)throw Error('Lista central incompleta o inválida.');
   const incoming=normalized.filter(o=>o.stage==='new');
   if(loaded&&incoming.some(o=>!seen.has(o.id)))beep();
   for(const o of incoming)seen.add(o.id);loaded=true;orders=normalized;connected=true;failed=0;
   status.textContent='Conectado · Actualizado '+new Date().toLocaleTimeString('es-MX')+' · '+ctx.box;
  }catch(e){connected=false;failed=Math.min(failed+1,4);status.textContent=e.message+' No se confirma el conteo.'}
  finally{busy=false;render()}
 }
 let pending=null;
 async function change(o,stage){
  const ctx=context();if(!ctx||!connected||changing||busy||!same(owner,ctx))return;
  if(!transitions(o).includes(stage))return;
  if(['cancelled','delivered'].includes(stage)&&!confirm(stage==='delivered'?'¿Confirmas la entrega física? El servidor descontará las existencias una sola vez.':'¿Cancelar el pedido sin descontar existencias?'))return;
  const key=JSON.stringify([o.id,o.version,stage,ctx.box]);
  if(!pending||pending.key!==key)pending={key,operation:crypto.randomUUID()};
  changing=true;render();
  try{
   const data=await call(ctx,{action:'move',id:o.id,version:o.version,stage,operation:pending.operation,confirmDelivery:stage==='delivered'});
   const updated=adapt(data.order);if(!valid(updated)||updated.id!==o.id||updated.stage!==stage||![o.version+1,o.version+2].includes(updated.version))throw Error('No se confirmó el cambio de estado.');
   pending=null;filter=stage;status.textContent='Cambio confirmado.';if(stage==='delivered')window.NAVARRO_INVENTARIO_V22?.recargarTodo?.();
  }catch(e){status.textContent=e.message+' Consulta el pedido antes de repetir.'}
  finally{changing=false;connected=false;attempt=0;failed=0;await refresh()}
 }
 window.addEventListener('navarro:stock-refresh',refresh);window.addEventListener('online',()=>{attempt=0;refresh()});document.addEventListener('visibilitychange',refresh);setInterval(refresh,8000);refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();