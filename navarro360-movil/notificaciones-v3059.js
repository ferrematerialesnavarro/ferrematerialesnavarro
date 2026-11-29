/* V3059: avisos de solo lectura, exclusivos del centro autorizado. */
function avisosCore(){
 function stock(codes,read,min){const r={zero:0,low:0,unknown:0};for(const id of new Set(codes.map(String))){if(!/^\d{5,30}$/.test(id)||['00000','7777000010'].includes(id))continue;const p=read(id);if(!p?.confirmed||p.negative||!Number.isFinite(p.stock)||p.stock<0)r.unknown++;else if(p.stock===0)r.zero++;else if(p.stock<=min)r.low++}return r}
 function queues(entries,box){const r={sales:0,review:0,orders:0,folios:0,invalid:0,other:0};for(const [k,raw] of entries){if(k.startsWith('navarro-v303-folio-ack:'+box+':')){r.folios++;continue}const sale=k.startsWith('navarro-report-pending:'),review=k.startsWith('navarro-revision-pendiente:'),order=k==='navarro-pedido-invitado-pendiente'||k.startsWith('navarro-pedido-anterior:');if(!sale&&!review&&!order)continue;try{const x=JSON.parse(raw),p=order?x.record:x;if(!p?.id||typeof p.caja!=='string')throw Error();if(p.caja!==box)r.other++;else r[sale?'sales':review?'review':'orders']++}catch{r.invalid++}}return r}
 function deliveries(rows){return {active:rows.filter(x=>['pending','preparing','road'].includes(x?.stage)).length,cash:rows.filter(x=>x?.stage==='delivered'&&x.paid===false&&x.method==='cash'&&x.cashReturned===null).length}}
 return {stock,queues,deliveries};
}
(()=>{
'use strict';
const $=id=>document.getElementById(id),menu=$('nv27-navigation'),sheet=$('nv26-sheet');
if(!menu||!sheet||window.NAVARRO_AVISOS_V3059)return;
const c=avisosCore(),boxes=['COMPUTADORA','PABLO','DIANA','GOLI'];
function box(){const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();return a?.autorizado===true&&i?.reconocido&&i?.impresora&&a.caja===i.caja&&boxes.includes(a.caja)?a.caja:null}
const el=(t,s,p)=>{const x=document.createElement(t);if(s!==undefined)x.textContent=s;if(p)p.append(x);return x};
const btn=(s,p,fn)=>{const x=el('button',s,p);x.type='button';x.className='nv27-btn';x.onclick=fn;return x};
const launch=btn('🔔 Avisos',menu.parentElement,()=>{if(!box())return;panel.hidden=!panel.hidden;if(!panel.hidden)render()});menu.after(launch);launch.hidden=true;launch.style.cssText='width:100%;min-height:45px;background:#17643e;color:white;margin:0 0 10px';
const panel=el('section',undefined,menu.parentElement);launch.after(panel);panel.hidden=true;panel.style.cssText='padding:12px;margin-bottom:12px;border:1px solid #c5d9ce;border-radius:12px;background:#f7fbf8';
el('h3','Centro de notificaciones',panel);const note=el('p','',panel),list=el('div',undefined,panel);
btn('Actualizar avisos',panel,()=>render());btn('Cerrar',panel,()=>{panel.hidden=true});
function read(k,d){const raw=localStorage.getItem(k);return raw===null?d:JSON.parse(raw)}
function go(tab){panel.hidden=true;menu.querySelector('[data-v27-tab="'+tab+'"]')?.click()}
let last=0,lastBox=null;
function render(){
 const b=box();if(!b||sheet.hidden){panel.hidden=true;list.replaceChildren();return}
 last=Date.now();list.replaceChildren();note.textContent='Caja '+b+' · Avisos del navegador y existencias confirmadas disponibles. No son notificaciones push ni resumen de todas las cajas.';
 let n=0;
 function card(title,desc,tab,urgent=false){n++;const row=el('div',undefined,list);row.className='nv27-row';row.style.borderLeft='4px solid '+(urgent?'#b54731':'#8b9d93');el('strong',title,row);el('small',desc,row);if(tab)btn('Consultar',row,()=>go(tab))}
 function safe(label,fn){try{fn()}catch{card(label+' por revisar','No se pudo leer esta fuente. Los registros se conservan.',null,true)}}
 safe('Sincronización',()=>{const q=c.queues(Object.keys(localStorage).filter(k=>/^navarro-(?:report-pending:|revision-pendiente:|pedido-|v303-folio-ack:)/.test(k)).map(k=>[k,localStorage.getItem(k)]),b);
 if(q.sales)card(q.sales+' ventas pendientes de sincronizar','Sin acuse confirmado en este navegador. No repitas el cobro.','ventas',true);
 if(q.review)card(q.review+' tickets en cola de revisión','Pendientes de envío, no necesariamente transferencias.','ventas',true);
 if(q.orders)card(q.orders+' intentos de pedido conservados','Verifica recepción antes de repetir.','ventas',true);
 if(q.folios)card(q.folios+' confirmaciones de folio pendientes','No reutilices el folio.','ventas',true);
 if(q.invalid||q.other)card((q.invalid+q.other)+' registros por revisar','Registros ilegibles o de otra identidad; se conservan.',null,true)});
 safe('Inventario',()=>{const reader=window.NAVARRO_INVENTARIO_V22?.lectorExistencias?.();if(!reader)throw Error();const cfg=read('navarro-compras-v3042:'+b,{}),min=Number.isFinite(cfg.settings?.min)&&cfg.settings.min>=0?cfg.settings.min:5;
 const s=c.stock([...(window.NAVARRO_DB||[]).map(x=>x[0]),...(window.NAVARRO_PUBLICOS_V25?.listar?.()||[]).map(x=>x.code)],reader,min);
 if(s.zero)card(s.zero+' productos agotados','Existencia confirmada disponible.','inventario',true);
 if(s.low)card(s.low+' productos con stock bajo','Umbral de compras: '+min+' unidades.','compras');
 if(s.unknown)card(s.unknown+' productos por verificar','No cuentan como agotados.','inventario')});
 safe('Repartos',()=>{const d=c.deliveries(read('navarro-repartos-v3054:'+b,[]));if(d.active)card(d.active+' repartos activos','Registrados en esta caja.','ventas');if(d.cash)card(d.cash+' entregas con efectivo por registrar','No equivale a pago confirmado.','ventas',true)});
 safe('Créditos',()=>{const x=window.NAVARRO_CLIENTES_V299?.estadoAvisos?.();if(!x?.fresh){card('Saldo de clientes por verificar','Consulta Clientes y sincroniza con Windows.','clientes');return}if(x.count)card(x.count+' clientes con saldo pendiente','Saldo compartido consultado: '+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(x.cents/100),'clientes')});
 safe('Precios',()=>{const h=read('navarro-compras-v3042:'+b,{}).history||[],count=new Set(h.filter(x=>x?.box===b&&x.id&&x.before!==x.after&&Date.parse(x.at)>=Date.now()-86400000).map(x=>x.id)).size;if(count)card(count+' cambios de precio en 24 horas','Cambios confirmados observados en esta caja.','compras')});
 safe('Proveedores',()=>{const a=read('navarro-cuentas-proveedores-v3053:'+b,[]),today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());let due=0;for(const x of a){if(!Number.isSafeInteger(x.amount)||!Array.isArray(x.payments)||x.payments.some(p=>!Number.isSafeInteger(p.amount)))throw Error();if(x.amount>x.payments.reduce((s,p)=>s+p.amount,0)&&x.due<=today)due++}if(due)card(due+' cuentas de proveedor vencidas o para hoy','Registro local.','compras',true)});
 if(!n)el('p','Sin avisos en las fuentes consultadas.',list);launch.textContent='🔔 Avisos · '+n;
}
setInterval(()=>{const b=box();launch.hidden=!b;if(!b||sheet.hidden||b!==lastBox){panel.hidden=true;list.replaceChildren();launch.textContent='🔔 Avisos';lastBox=b;return}if(!panel.hidden&&Date.now()-last>30000)render()},1500);
window.NAVARRO_AVISOS_V3059=Object.freeze({version:3059});
})();