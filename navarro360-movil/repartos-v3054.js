/* NAVARRO 3054. Seguimiento operativo local de repartos. No modifica pagos, stock, reportes ni WhatsApp. */
function deliveryCore(){
 const steps=['pending','preparing','road','delivered'];
 function make(j,method){
  if(!j||typeof j.jobId!=='string'||!j.address?.trim()||!Number.isSafeInteger(j.subtotal+j.flete)||j.subtotal+j.flete<=0||!['pagado','cobrar'].includes(j.state))throw Error('Ticket de domicilio inválido.');
  return {id:j.jobId,folio:j.folio||j.jobId,at:j.at,address:j.address,phone:j.phone||'',client:j.client||'',rows:j.rows||[],total:j.subtotal+j.flete,paid:j.state==='pagado',method:['cash','card','transfer','credit'].includes(method)?method:'unknown',stage:'pending',driver:'',cashReturned:null,history:[]};
 }
 function move(r,stage,driver,at){
  if(!steps.includes(stage)||steps.indexOf(stage)!==steps.indexOf(r.stage)+1)throw Error('Avanza el reparto en orden.');
  if(['road','delivered'].includes(stage)&&!driver.trim())throw Error('Asigna al repartidor.');
  return {...r,stage,driver:driver.trim(),history:[...r.history,{stage,at,driver:driver.trim()}]};
 }
 function expected(r){return r.paid?0:r.method==='cash'?r.total:null}
 function handover(r,n,at){
  if(r.stage!=='delivered'||!Number.isSafeInteger(n)||n<0||n>999999999||r.cashReturned!==null)throw Error('Entrega o importe inválido; no se sobrescribió una devolución.');
  return {...r,cashReturned:n,returnedAt:at};
 }
 return {steps,make,move,expected,handover};
}
(()=>{
'use strict';
const c=deliveryCore(),$=id=>document.getElementById(id),sec=$('nv27-ventas');
if(!sec||window.NAVARRO_REPARTOS_V3054)return;
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI'];
function box(){const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();return a?.autorizado===true&&i?.reconocido&&i?.impresora&&a.caja===i.caja&&boxes.includes(a.caja)?a.caja:null}
const key=b=>'navarro-repartos-v3054:'+b;
function load(b){const a=JSON.parse(localStorage.getItem(key(b))||'[]');if(!Array.isArray(a))throw Error('Registro de repartos inválido; no se sobrescribió.');return a}
function save(b,a){if(box()!==b)throw Error('Caja no autorizada.');const raw=JSON.stringify(a);localStorage.setItem(key(b),raw);if(localStorage.getItem(key(b))!==raw)throw Error('No se confirmó el guardado.')}
async function mutate(b,fn){if(box()!==b)throw Error('Caja no autorizada.');if(!navigator.locks?.request)throw Error('Actualiza Safari o Chrome.');return navigator.locks.request(key(b),()=>save(b,fn(load(b))))}
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
const labels={pending:'Pendientes',preparing:'En preparación',road:'En camino',delivered:'Entregados'};
const el=(t,s,p)=>{const x=document.createElement(t);if(s!==undefined)x.textContent=s;if(p)p.append(x);return x};
const btn=(s,p,fn)=>{const x=el('button',s,p);x.type='button';x.className='nv27-btn';x.onclick=()=>Promise.resolve().then(fn).catch(e=>say(e.message));return x};
let opened=null,filter='pending';
const launch=el('button','🚚 Control de repartos',sec);launch.type='button';launch.className='nv27-btn';launch.style.cssText='width:100%;min-height:55px;border-radius:12px;background:#17643e;color:white;margin:10px 0';
const panel=el('section',undefined,sec);panel.hidden=true;panel.style.cssText='padding:12px;border:1px solid #b7d9c8;border-radius:12px;background:#f7faf8';
el('h3','Control inteligente de repartos',panel);el('p','Pedidos registrados en esta caja. Las entregas y el efectivo devuelto se anotan aquí; no confirman pagos bancarios ni cambian el estado de venta en el panel.',panel);
const status=el('p','',panel);status.setAttribute('role','status');function say(s){status.textContent=s}
const tiles=el('div',undefined,panel);tiles.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
const filters=new Map();
for(const s of c.steps){
 const b=btn('',tiles,()=>{filter=s;render()});b.style.cssText='min-height:85px;border-radius:10px;border:1px solid #bad0c1;background:white;color:#17643e;text-align:left;padding:10px';
 el('span',labels[s],b);const n=el('strong','0',b);n.style.cssText='display:block;font-size:26px';filters.set(s,{b,n});
}
const allCash=el('p','',panel),list=el('div',undefined,panel);
const imp=el('details',undefined,panel);el('summary','Recuperar pedido del historial local',imp);const importList=el('div',undefined,imp);
function imports(b){
 importList.replaceChildren();const known=new Set(load(b).map(r=>r.id)),h=window.NAVARRO_HISTORIAL;
 const available=(h?.list?.()||[]).filter(x=>!known.has(x.jobId)).map(x=>({j:h.get(x.jobId),method:x.method})).filter(x=>x.j?.address?.trim()&&['pagado','cobrar'].includes(x.j.state));
 if(!available.length)el('p','No hay tickets locales con dirección sin incorporar.',importList);
 for(const {j,method} of available)btn((j.folio||j.jobId.slice(-8))+' · '+j.address,importList,async()=>{
  if(!confirm('¿Este ticket corresponde a un pedido a domicilio de esta caja?'))return;
  // El historial antiguo no conserva la forma original de cobro del pedido por cobrar.
  const r=c.make(j,j.state==='pagado'?method:'unknown');
  await mutate(b,a=>a.some(x=>x.id===r.id)?a:[r,...a]);render();
 });
}
imp.addEventListener('toggle',()=>{if(imp.open&&opened===box())imports(opened)});
function update(b,id,fn){return mutate(b,a=>{if(!a.some(x=>x.id===id))throw Error('Pedido no encontrado.');return a.map(x=>x.id===id?fn(x):x)})}
function render(){
 if(panel.hidden)return;const b=opened;if(!b||box()!==b){panel.hidden=true;opened=null;return}
 const a=load(b);for(const [s,t] of filters){t.n.textContent=a.filter(r=>r.stage===s).length;t.b.setAttribute('aria-pressed',String(filter===s));t.b.style.outline=filter===s?'2px solid #17643e':'none'}
 const expected=a.filter(r=>r.stage==='road'||r.stage==='delivered'&&r.cashReturned===null).reduce((n,r)=>n+(c.expected(r)||0),0);
 const returned=a.reduce((n,r)=>n+(r.cashReturned||0),0);
 allCash.textContent='Efectivo previsto por regresar: '+money(expected)+' · Efectivo registrado de regreso: '+money(returned)+' (historial local, sin conciliar).';
 list.replaceChildren();const rows=a.filter(r=>r.stage===filter);
 if(!rows.length)el('p','No hay repartos en esta etapa.',list);
 for(const r of rows){
  const card=el('div',undefined,list);card.className='nv27-row';card.style.cssText='padding:12px;border:1px solid #d2e0d4;border-radius:10px;margin:8px 0;background:white';
  el('strong','Folio '+r.folio,card);el('p',r.address,card);if(r.phone)el('p','Tel. '+r.phone,card);
  el('p','Total '+money(r.total)+' · '+(r.paid?'Marcado pagado':'Por cobrar'),card);
  const due=c.expected(r);el('strong',due===null?'Cobro en efectivo por determinar':'Efectivo esperado: '+money(due),card);
  const items=el('details',undefined,card);el('summary','Ver mercancía',items);for(const p of r.rows)el('p',p.qty+' × '+p.name,items);
  el('p','Repartidor: '+(r.driver||'Sin asignar'),card);
  if(r.stage!=='delivered'){
   const next=c.steps[c.steps.indexOf(r.stage)+1];
   btn(({preparing:'Iniciar preparación',road:'Enviar a reparto',delivered:'Marcar entregado'})[next],card,async()=>{
    let driver=r.driver;if(next==='road'){const raw=prompt('Nombre del repartidor',driver);if(raw===null)return;driver=raw.trim().slice(0,100)}
    if(next==='delivered'&&!confirm('¿Confirmas que se entregó la mercancía?'))return;
    await update(b,r.id,x=>{if(x.stage!==r.stage)throw Error('El estado cambió; actualiza.');return c.move(x,next,driver,new Date().toISOString())});filter=next;render();
   });
  }else if(r.cashReturned===null){
   btn('Registrar efectivo devuelto',card,async()=>{const raw=prompt('Efectivo recibido del repartidor (MXN). No registra pago de cliente.',due===null?'':(due/100).toFixed(2));if(raw===null)return;const m=raw.trim().match(/^(\d{1,7})(?:[.,](\d{1,2}))?$/);if(!m)throw Error('Importe inválido.');const n=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));if(!confirm('¿Registrar '+money(n)+' de efectivo recibido?'))return;await update(b,r.id,x=>c.handover(x,n,new Date().toISOString()));render()});
  }else{el('p','Efectivo devuelto: '+money(r.cashReturned)+(due!==null?' · Diferencia: '+money(r.cashReturned-due):''),card)}
 }
 if(imp.open)imports(b);
}
btn('Actualizar',panel,render);
btn('Cerrar repartos',panel,()=>{panel.hidden=true;opened=null});
launch.onclick=()=>{opened=box();if(!opened){alert('Verifica los permisos.');return}panel.hidden=false;try{render()}catch(e){say(e.message)}};
window.addEventListener('navarro:pedido-confirmado',e=>{
 const b=box(),d=e.detail;if(!b||d?.box!==b)return;
 try{const r=c.make(d.job,d.method);mutate(b,a=>a.some(x=>x.id===r.id)?a:[r,...a]).then(()=>{if(opened===b)render()}).catch(e=>say('Pedido confirmado; recupera su ticket en Repartos. '+e.message))}catch(e){say(e.message)}
});
window.addEventListener('storage',e=>{if(opened&&e.key===key(opened))try{render()}catch(e){say(e.message)}});
setInterval(()=>{launch.hidden=!box();if(opened&&box()!==opened){panel.hidden=true;opened=null}},1000);launch.hidden=!box();
window.NAVARRO_REPARTOS_V3054=Object.freeze({version:3054});
})();