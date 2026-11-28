/* NAVARRO 3053 — cuentas por pagar locales. No mueve dinero ni modifica ventas, stock o arqueo. */
function payableCore(){
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toUpperCase();
 const cents=n=>Number.isSafeInteger(n)&&n>0&&n<=999999999;
 function parse(s){
  const m=String(s??'').trim().match(/^(\d{1,7})(?:[.,](\d{1,2}))?$/);
  if(!m)return null;const n=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));return cents(n)?n:null;
 }
 function date(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
 }
 function balance(d){return d.amount-d.payments.reduce((a,p)=>a+p.amount,0)}
 function add(list,d){
  if(!d.id||!norm(d.supplier)||!norm(d.invoice)||!cents(d.amount)||!date(d.issued)||!date(d.due)||d.due<d.issued)throw Error('Revisa proveedor, factura, importe y fechas.');
  if(list.some(x=>norm(x.supplier)===norm(d.supplier)&&norm(x.invoice)===norm(d.invoice)))throw Error('Esta factura ya se registró para ese proveedor.');
  return [{...d,payments:[]},...list];
 }
 function pay(list,id,p,expected){
  const d=list.find(x=>x.id===id);if(!d)throw Error('Cuenta no encontrada.');
  if(d.payments.some(x=>x.id===p.id))return list;
  const left=balance(d);if(left!==expected)throw Error('El saldo cambió. Actualiza y revisa el abono.');
  if(!p.id||!cents(p.amount)||p.amount>left||!date(p.date)||p.date<d.issued||!['Efectivo','Transferencia','Tarjeta','Otro'].includes(p.method))throw Error('Revisa el abono: no puede superar el saldo ni ser anterior a la factura.');
  return list.map(x=>x.id===id?{...x,payments:[...x.payments,p]}:x);
 }
 function state(d,today){return balance(d)===0?'paid':d.due<today?'late':'open'}
 function totals(list,today){return list.reduce((a,d)=>{const left=balance(d);a.total+=d.amount;a.paid+=d.amount-left;a.open+=left;if(state(d,today)==='late')a.late+=left;return a},{total:0,paid:0,open:0,late:0})}
 return {norm,cents,parse,date,balance,add,pay,state,totals};
}
(()=>{
'use strict';
const c=payableCore(),$=id=>document.getElementById(id),sec=$('nv27-compras');
if(!sec||window.NAVARRO_CUENTAS_PROVEEDORES)return;
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI'];
function box(){const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();return a?.autorizado===true&&i?.reconocido&&i?.impresora&&a.caja===i.caja&&boxes.includes(a.caja)?a.caja:null}
const key=b=>'navarro-cuentas-proveedores-v3053:'+b;
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
let opened=null,busy=false,filter='all';
function requireBox(b){if(!b||box()!==b||opened!==b||panel.hidden||sec.dataset.v27Active!=='yes'||$('nv26-sheet')?.hidden)throw Error('Abre Cuentas por pagar en una caja autorizada.')}
function load(b){
 const a=JSON.parse(localStorage.getItem(key(b))||'[]');
 if(!Array.isArray(a)||a.some(d=>!d||!c.cents(d.amount)||!Array.isArray(d.payments)||d.payments.some(p=>!p||!c.cents(p.amount))||c.balance(d)<0))throw Error('Registro local inválido. No se sobrescribió.');
 return a;
}
async function change(b,fn){
 requireBox(b);if(!navigator.locks?.request)throw Error('Actualiza Safari o Chrome para guardar de forma segura.');
 return navigator.locks.request(key(b),()=>{requireBox(b);const next=fn(load(b)),raw=JSON.stringify(next);localStorage.setItem(key(b),raw);if(localStorage.getItem(key(b))!==raw)throw Error('No se confirmó el guardado.');return next});
}
const el=(t,s,p)=>{const x=document.createElement(t);if(s!==undefined)x.textContent=s;if(p)p.append(x);return x};
const btn=(s,p,fn)=>{const x=el('button',s,p);x.type='button';x.className='nv27-btn';x.addEventListener('click',()=>{Promise.resolve().then(fn).catch(e=>say(e.message||'No se pudo completar.'))});return x};
const field=(label,p,type='text')=>{const l=el('label',label,p);l.className='nv27-field';const x=el('input',undefined,l);x.type=type;x.className='nv27-input';return x};
const select=(label,p,opts)=>{const l=el('label',label,p);l.className='nv27-field';const s=el('select',undefined,l);s.className='nv27-input';for(const [v,t] of opts){const o=el('option',t,s);o.value=v}return s};
const launch=el('button','💵 Cuentas por pagar a proveedores',sec);launch.type='button';launch.className='nv27-btn';launch.style.cssText='display:block;width:100%;min-height:52px;background:#17643e;color:white;border-radius:12px;margin:10px 0';
sec.prepend(launch);
const panel=el('section',undefined,sec);launch.after(panel);panel.hidden=true;panel.style.cssText='padding:12px;border:1px solid #b7d9c8;border-radius:12px;background:#f7faf8;margin-bottom:12px';
el('h3','Cuentas por pagar',panel);
el('p','Registro privado de esta caja. Anota facturas reales y pagos ya efectuados. No envía dinero ni registra salidas de efectivo en Arqueo.',panel);
const status=el('p','',panel);status.setAttribute('role','status');function say(s){status.textContent=s}
const summary=el('div',undefined,panel);summary.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
const form=el('details',undefined,panel);el('summary','+ Registrar factura o compra a crédito',form);
const supplier=field('Proveedor',form);supplier.maxLength=100;const choices=el('datalist',undefined,form);choices.id='nv3053-supplier-list';supplier.setAttribute('list',choices.id);
const invoice=field('Factura o referencia única',form);invoice.maxLength=100;
const amount=field('Importe total (MXN)',form);amount.inputMode='decimal';
const issued=field('Fecha de factura',form,'date'),due=field('Fecha de vencimiento',form,'date');
const order=select('Orden de compra (opcional)',form,[['','Sin orden']]);
btn('Guardar cuenta',form,async()=>{
 if(busy)return;const b=opened;requireBox(b);busy=true;
 try{
  const d={id:crypto.randomUUID(),supplier:supplier.value.trim(),invoice:invoice.value.trim(),amount:c.parse(amount.value),issued:issued.value,due:due.value,orderId:order.value||null,at:new Date().toISOString()};
  if(!d.amount)throw Error('Importe inválido.');
  if(d.orderId){const o=(window.NAVARRO_ORDENES_COMPRA?.options?.(b)||[]).find(x=>x.id===d.orderId);if(!o||c.norm(o.supplier)!==c.norm(d.supplier))throw Error('La orden no corresponde al proveedor.');}
  if(!confirm('¿Registrar '+money(d.amount)+' por pagar a '+d.supplier+'?'))return;
  await change(b,a=>c.add(a,d));supplier.value=invoice.value=amount.value='';issued.value=due.value=today();order.value='';form.open=false;render();say('Cuenta registrada.');
 }finally{busy=false}
});
order.onchange=()=>{if(order.value){const o=(window.NAVARRO_ORDENES_COMPRA?.options?.(opened)||[]).find(x=>x.id===order.value);if(o)supplier.value=o.supplier}};
const filters=el('div',undefined,panel);filters.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:10px 0';
const tabs=new Map();for(const [id,label] of [['all','Todas'],['open','Por pagar'],['late','Vencidas'],['paid','Liquidadas']]){const t=btn(label,filters,()=>{filter=id;render()});tabs.set(id,t)}
const query=field('Buscar proveedor o factura',panel);query.dataset.noCartScanner='1';query.oninput=()=>render();
const list=el('div',undefined,panel);
function row(label,value,sub){const x=el('div',undefined,summary);x.style.cssText='padding:10px;border:1px solid #d0e0d3;border-radius:9px;background:white;overflow-wrap:anywhere';el('small',label,x);el('h3',money(value),x).style.margin='5px 0';if(sub)el('small',sub,x)}
function refreshChoices(b){
 choices.replaceChildren();let suppliers=[];try{suppliers=JSON.parse(localStorage.getItem('navarro-compras-v3042:'+b)||'{}').suppliers||[]}catch{}
 for(const s of suppliers){const o=el('option',undefined,choices);o.value=s.name}
 const old=order.value;order.replaceChildren();const none=el('option','Sin orden',order);none.value='';
 for(const x of window.NAVARRO_ORDENES_COMPRA?.options?.(b)||[]){const o=el('option',x.label,order);o.value=x.id}
 order.value=old;
}
function paymentForm(b,d,parent){
 const wrap=el('details',undefined,parent);el('summary','Registrar abono o liquidar',wrap);
 const value=field('Importe pagado (MXN)',wrap);value.inputMode='decimal';
 const day=field('Fecha del pago',wrap,'date');day.value=today();
 const method=select('Forma de pago',wrap,['Efectivo','Transferencia','Tarjeta','Otro'].map(x=>[x,x]));
 const ref=field('Referencia del pago (opcional)',wrap);ref.maxLength=100;
 btn('Usar saldo completo',wrap,()=>{value.value=(c.balance(d)/100).toFixed(2)});
 btn('Guardar abono',wrap,async()=>{
  if(busy)return;requireBox(b);busy=true;
  try{const n=c.parse(value.value);if(!n||n>c.balance(d))throw Error('Importe inválido o mayor al saldo.');
   const p={id:crypto.randomUUID(),amount:n,date:day.value,method:method.value,reference:ref.value.trim(),at:new Date().toISOString()};
   if(p.date>today())throw Error('No registres un pago futuro como realizado.');
   if(!confirm('¿Registrar pago de '+money(n)+' a '+d.supplier+'? Esto no mueve dinero.'))return;
   await change(b,a=>c.pay(a,d.id,p,c.balance(d)));render();say('Abono registrado.');
  }finally{busy=false}
 });
}
function render(){
 if(panel.hidden)return;const b=opened;requireBox(b);
 const a=load(b),now=today(),t=c.totals(a,now);summary.replaceChildren();row('Total por pagar',t.open);row('Vencido',t.late);row('Pagos registrados',t.paid);row('Facturado',t.total);
 for(const [id,x] of tabs)x.setAttribute('aria-pressed',String(filter===id));
 const q=c.norm(query.value);const shown=a.filter(d=>(filter==='all'||filter==='open'&&c.balance(d)>0||c.state(d,now)===filter)&&(!q||c.norm(d.supplier+' '+d.invoice).includes(q))).sort((x,y)=>x.due.localeCompare(y.due));
 list.replaceChildren();if(!shown.length)el('p','Sin cuentas en este filtro.',list);
 for(const d of shown){
  const card=el('div',undefined,list);card.className='nv27-row';card.style.cssText='padding:12px;border:1px solid #d2dfd4;border-radius:10px;margin:8px 0;background:white';
  el('strong',d.supplier+' · '+d.invoice,card);
  const left=c.balance(d),state=c.state(d,now);el('p',({paid:'LIQUIDADA',late:'VENCIDA',open:'POR PAGAR'})[state]+' · Vence '+d.due,card).style.color=state==='late'?'#a62d2d':'#17643e';
  el('p','Factura '+money(d.amount)+' · Abonado '+money(d.amount-left),card);el('h3','Saldo: '+money(left),card);
  if(d.orderId)el('small','Orden OC-'+d.orderId.slice(0,8).toUpperCase(),card);
  if(d.payments.length){const history=el('details',undefined,card);el('summary','Historial de abonos ('+d.payments.length+')',history);for(const p of d.payments)el('p',p.date+' · '+money(p.amount)+' · '+p.method+(p.reference?' · '+p.reference:''),history)}
  if(left>0)paymentForm(b,d,card);
 }
}
btn('Exportar respaldo de cuentas y abonos',panel,()=>{const b=opened;requireBox(b);const uri=URL.createObjectURL(new Blob([JSON.stringify({box:b,at:new Date().toISOString(),accounts:load(b)},null,2)],{type:'application/json'})),a=el('a',undefined,document.body);a.href=uri;a.download='navarro-cuentas-proveedores-'+b+'.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),2000)});
btn('Cerrar cuentas por pagar',panel,()=>{if(busy)return;panel.hidden=true;opened=null});
launch.onclick=()=>{const b=box();if(!b){alert('Verifica los permisos de la caja.');return}opened=b;panel.hidden=false;try{issued.value=due.value=today();refreshChoices(b);render();say('Caja '+b+' · Registro local.')}catch(e){say(e.message)}};
window.addEventListener('storage',e=>{if(opened&&!busy&&e.key===key(opened)&&!panel.hidden)try{render()}catch(e){say(e.message)}});
setInterval(()=>{launch.hidden=!box();if(opened&&!busy&&(box()!==opened||sec.dataset.v27Active!=='yes'||$('nv26-sheet')?.hidden)){panel.hidden=true;opened=null}},1000);
launch.hidden=!box();window.NAVARRO_CUENTAS_PROVEEDORES=Object.freeze({version:3053});
})();