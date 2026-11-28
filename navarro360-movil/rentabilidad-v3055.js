/* NAVARRO 3055. Rentabilidad estimada local, solo lectura de ventas, costos y arqueo. */
function profitabilityCore(){
 const valid=n=>Number.isSafeInteger(n)&&n>0;
 const physical=id=>/^\d{5,30}$/.test(String(id))&&!['00000','7777000010'].includes(String(id));
 function analyze(jobs,meta){
  const seen=new Set(),products=new Map();let sales=0,paid=0,credit=0,freight=0,various=0,known=0,unknown=0,cost=0;
  for(const j of jobs){
   if(!j||typeof j.jobId!=='string'||seen.has(j.jobId)||!['pagado','cobrar'].includes(j.state)||!Array.isArray(j.rows)||!valid(j.subtotal+j.flete))continue;
   if(!j.rows.every(r=>r&&valid(r.total)&&Number.isFinite(r.qty)&&r.qty>0)||j.rows.reduce((n,r)=>n+r.total,0)!==j.subtotal||!Number.isSafeInteger(j.flete)||j.flete<0)continue;
   seen.add(j.jobId);sales+=j.subtotal+j.flete;
   if(j.state==='pagado')paid+=j.subtotal+j.flete;else credit+=j.subtotal+j.flete;
   freight+=j.flete;
   for(const r of j.rows){
    const id=String(r.id);
    if(id==='7777000010'){freight+=r.total;continue}
    if(!physical(id)){various+=r.total;continue}
    const u=meta[id]?.cost,has=valid(u)&&u<=99999999,amount=has?Math.round(u*r.qty):null;
    if(has){known+=r.total;cost+=amount}else unknown+=r.total;
    let p=products.get(id);if(!p){p={code:id,name:String(r.name||id),qty:0,revenue:0,cost:has?0:null};products.set(id,p)}
    p.qty+=r.qty;p.revenue+=r.total;if(has)p.cost+=amount;
   }
  }
  const merchandise=known+unknown;
  return {tickets:seen.size,sales,paid,credit,freight,various,known,unknown,cost,margin:known-cost,coverage:merchandise?known/merchandise:null,products:[...products.values()].map(p=>({...p,margin:p.cost===null?null:p.revenue-p.cost}))};
 }
 function expenses(moves,selected){
  let recorded=0,operating=0,withdrawals=0,other=0;const items=[];
  for(const m of moves){
   if(!m||m.kind!=='out'||!valid(m.cents))continue;
   if(m.category==='expense'){recorded+=m.cents;items.push(m);if(selected.has(m.key))operating+=m.cents}
   else if(m.category==='withdrawal')withdrawals+=m.cents;else other+=m.cents;
  }
  return {recorded,operating,withdrawals,other,items};
 }
 return {analyze,expenses,physical};
}
(()=>{
'use strict';
const c=profitabilityCore(),$=id=>document.getElementById(id),sec=$('nv27-compras');
if(!sec||window.NAVARRO_RENTABILIDAD)return;
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI'];
function box(){const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();return a?.autorizado===true&&i?.reconocido&&a.caja===i.caja&&boxes.includes(a.caja)?a.caja:null}
const key=b=>'navarro-rentabilidad-clasificacion-v3055:'+b;
const day=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function date(s){const [y,m,d]=String(s).split('-').map(Number),x=new Date(y,m-1,d);if(!Number.isFinite(x.getTime())||day(x)!==s||y<2020||y>2100)throw Error('Fecha inválida.');return x}
function range(from,to){
 const a=date(from),z=date(to),days=[];
 if(a>z||to>day(new Date()))throw Error('Revisa las fechas.');
 for(let d=new Date(a);d<=z;d.setDate(d.getDate()+1)){if(days.length>=366)throw Error('Selecciona hasta 366 días.');days.push(day(d))}
 return days;
}
function readCosts(b){const d=JSON.parse(localStorage.getItem('navarro-compras-v3042:'+b)||'{}');return d.products||{}}
function readSelected(b){const v=JSON.parse(localStorage.getItem(key(b))||'[]');if(!Array.isArray(v)||v.some(x=>typeof x!=='string'))throw Error('Clasificación local inválida. No se modificó.');return new Set(v)}
async function classify(b,id,checked){
 if(box()!==b||opened!==b)throw Error('Caja no autorizada.');
 if(!navigator.locks?.request)throw Error('Actualiza Safari o Chrome.');
 await navigator.locks.request(key(b),()=>{if(box()!==b||opened!==b)throw Error('Caja no autorizada.');const s=readSelected(b);if(checked)s.add(id);else s.delete(id);const raw=JSON.stringify([...s]);localStorage.setItem(key(b),raw);if(localStorage.getItem(key(b))!==raw)throw Error('No se guardó la clasificación.')});
}
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
const el=(t,s,p)=>{const x=document.createElement(t);if(s!==undefined)x.textContent=s;if(p)p.append(x);return x};
const btn=(s,p,fn)=>{const x=el('button',s,p);x.type='button';x.className='nv27-btn';x.onclick=()=>{Promise.resolve().then(fn).catch(e=>say(e.message))};return x};
const field=(s,p,t='text')=>{const l=el('label',s,p);l.className='nv27-field';const x=el('input',undefined,l);x.type=t;x.className='nv27-input';return x};
let opened=null,last=null,filter='all',limit=30;
const launch=el('button','📈 Rentabilidad del negocio',sec);launch.type='button';launch.className='nv27-btn';launch.style.cssText='display:block;width:100%;min-height:54px;border-radius:12px;background:#17643e;color:white;margin:10px 0';sec.prepend(launch);
const panel=el('section',undefined,sec);launch.after(panel);panel.hidden=true;panel.style.cssText='padding:12px;background:#f7faf8;border:1px solid #bad0c1;border-radius:12px';
el('h3','Rentabilidad estimada',panel);
el('p','Solo esta caja y sus últimos 100 tickets disponibles. Costos actuales, no históricos. Los importes de ventas incluyen crédito; no equivalen a efectivo ni a utilidad contable. No se incluyen cancelaciones o devoluciones ausentes del historial.',panel);
const status=el('p','',panel);status.setAttribute('role','status');function say(s){status.textContent=s}
const dateRow=el('div',undefined,panel);dateRow.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
const from=field('Desde',dateRow,'date'),to=field('Hasta',dateRow,'date');
function preset(mode){const end=new Date(),start=new Date(end);if(mode==='week')start.setDate(start.getDate()-6);if(mode==='month')start.setDate(1);from.value=day(start);to.value=day(end);refresh()}
const presets=el('div',undefined,panel);for(const [id,label] of [['today','Hoy'],['week','7 días'],['month','Este mes']])btn(label,presets,()=>preset(id));
btn('Consultar periodo',panel,refresh);
const kpis=el('div',undefined,panel);kpis.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0';
function kpi(label,value,note,color='#17643e'){const r=el('div',undefined,kpis);r.style.cssText='padding:10px;border:1px solid #d0dfd2;background:white;border-radius:10px;overflow-wrap:anywhere';el('small',label,r);el('h3',value,r).style.cssText='margin:5px 0;color:'+color;if(note)el('small',note,r)}
const coverage=el('div',undefined,panel),outExpenses=el('div',undefined,panel);
const tabs=el('div',undefined,panel);const switches=new Map();
for(const [id,label] of [['all','Todos los vendidos'],['missing','Sin costo'],['profit','Mayor margen'],['loss','Con pérdida']])switches.set(id,btn(label,tabs,()=>{filter=id;limit=30;drawProducts()}));
const query=field('Buscar producto o código',panel);query.dataset.noCartScanner='1';query.oninput=()=>{limit=30;drawProducts()};
const list=el('div',undefined,panel),more=el('div',undefined,panel);
function validView(){return opened&&box()===opened&&!panel.hidden}
function refresh(){
 if(!validView())return;last=null;kpis.replaceChildren();coverage.replaceChildren();outExpenses.replaceChildren();list.replaceChildren();more.replaceChildren();
 try{
  const days=range(from.value,to.value),set=new Set(days),h=window.NAVARRO_HISTORIAL,arq=window.NAVARRO_ARQUEO_EFECTIVO_V1;
  if(typeof h?.list!=='function'||typeof arq?.leerDia!=='function')throw Error('No están disponibles Historial o Arqueo.');
  const entries=h.list(),jobs=entries.map(x=>h.get(x.jobId)).filter(j=>j&&Number.isFinite(Date.parse(j.at))&&set.has(day(new Date(j.at))));
  const v=c.analyze(jobs,readCosts(opened)),moves=days.flatMap(d=>arq.leerDia(d).moves.map(m=>({...m,key:d+':'+m.id,day:d}))),e=c.expenses(moves,readSelected(opened));
  last={v,e,from:from.value,to:to.value};
  kpi('Ventas registradas',money(v.sales),v.tickets+' tickets');kpi('Marcadas pagadas',money(v.paid));kpi('Por cobrar en tickets',money(v.credit),'No es saldo actualizado');kpi('Costo estimado de mercancía',money(v.cost),'Solo artículos con costo');
  kpi('Margen bruto estimado',v.known?money(v.margin):'Sin datos','Mercancía con costo',v.margin<0?'#a62d2d':'#17643e');
  kpi('Ventas sin costo',money(v.unknown),'No se cuentan como ganancia','#9a5d12');
  kpi('Gastos de arqueo registrados',money(e.recorded),'Salidas clasificadas como gasto');
  kpi('Resultado parcial',v.known?money(v.margin-e.operating):'Sin datos','Margen conocido menos gastos operativos seleccionados',v.margin-e.operating<0?'#a62d2d':'#17643e');
  const pct=v.coverage===null?null:100*v.coverage;
  el('strong',pct===null?'Sin ventas de mercancía en el periodo':'Cobertura de costos: '+pct.toFixed(1)+'% del importe de mercancía',coverage);
  if(pct!==null){const bar=el('div',undefined,coverage);bar.style.cssText='height:10px;border-radius:9px;background:#e3e9e5;overflow:hidden;margin:8px 0';const fill=el('div',undefined,bar);fill.style.cssText='height:100%;background:#237a45;width:'+pct+'%'}
  el('p','Flete excluido: '+money(v.freight)+' · Productos varios y otros excluidos: '+money(v.various)+'. No se estima su margen. Retiros: '+money(e.withdrawals)+' · Otras salidas: '+money(e.other)+'.',coverage);
  if(entries.length>=100)el('p','El historial alcanzó 100 tickets: faltan ventas anteriores. El periodo puede estar incompleto.',coverage);
  el('h4','Selecciona gastos operativos reales',outExpenses);
  el('p','Marca solo renta, servicios, sueldos u otros gastos del periodo. No marques compras de inventario, pagos a proveedores por mercancía ni retiros: se duplicaría el costo o se confundiría un movimiento de caja con un gasto.',outExpenses);
  const selected=readSelected(opened);
  for(const m of e.items){const l=el('label',undefined,outExpenses);l.style.cssText='display:flex;gap:8px;align-items:center;padding:7px 0';const cb=el('input',undefined,l);cb.type='checkbox';cb.checked=selected.has(m.key);el('span',m.day+' · '+(m.reason||'Sin motivo')+' · '+money(m.cents),l);cb.onchange=async()=>{cb.disabled=true;try{await classify(opened,m.key,cb.checked);refresh()}catch(err){say(err.message);cb.checked=!cb.checked;cb.disabled=false}}}
  if(!e.items.length)el('p','No hay gastos registrados en Arqueo para este periodo.',outExpenses);
  el('strong','Gastos operativos seleccionados: '+money(e.operating),outExpenses);
  say('Caja '+opened+' · '+days.length+' día(s) consultados.');drawProducts();
 }catch(err){say(err.message||'No se pudo calcular la rentabilidad.')}
}
function drawProducts(){
 if(!validView()||!last)return;
 list.replaceChildren();more.replaceChildren();const q=query.value.trim().toUpperCase();
 for(const [id,b] of switches)b.setAttribute('aria-pressed',String(id===filter));
 const rows=last.v.products.filter(p=>(filter==='all'||filter==='missing'&&p.cost===null||filter==='profit'&&p.margin!==null&&p.margin>=0||filter==='loss'&&p.margin!==null&&p.margin<0)&&(!q||(p.name+' '+p.code).toUpperCase().includes(q))).sort((a,b)=>filter==='profit'?b.margin-a.margin:filter==='loss'?a.margin-b.margin:b.revenue-a.revenue);
 el('p',rows.length+' productos en este filtro.',list);
 for(const p of rows.slice(0,limit)){const r=el('div',undefined,list);r.className='nv27-row';el('strong',p.name,r);el('small',p.code+' · Cantidad '+Number(p.qty.toFixed(3)),r);el('p','Venta '+money(p.revenue)+' · '+(p.cost===null?'Falta costo de compra':'Costo '+money(p.cost)+' · Margen '+money(p.margin)),r);if(p.cost===null)el('small','Registra el costo en Proveedores y costos.',r)}
 if(rows.length>limit)btn('Ver más',more,()=>{limit+=30;drawProducts()});
}
function csv(v){const s=String(v??'');return '"'+(/^[\s]*[=+\-@]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"'}
btn('Descargar rentabilidad CSV',panel,()=>{
 if(!validView()||!last)throw Error('Consulta un periodo.');
 const {v,e,from,to}=last,rows=[['Caja',opened,'Desde',from,'Hasta',to],['Indicador','MXN'],['Ventas registradas',v.sales/100],['Costo estimado',v.cost/100],['Margen conocido',v.known?v.margin/100:'Sin datos'],['Mercancía sin costo',v.unknown/100],['Gastos operativos seleccionados',e.operating/100],['Resultado parcial',v.known?(v.margin-e.operating)/100:'Sin datos'],[],['Código','Producto','Cantidad','Venta','Costo estimado','Margen estimado'],...v.products.map(p=>[p.code,p.name,p.qty,p.revenue/100,p.cost===null?'':p.cost/100,p.margin===null?'':p.margin/100])];
 const u=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=el('a',undefined,document.body);a.href=u;a.download='navarro-rentabilidad-'+opened+'-'+to+'.csv';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
});
btn('Cerrar rentabilidad',panel,()=>{panel.hidden=true;opened=null;last=null});
launch.onclick=()=>{const b=box();if(!b){alert('Verifica los permisos.');return}opened=b;panel.hidden=false;filter='all';limit=30;preset('month')};
window.addEventListener('storage',e=>{if(validView()&&[key(opened),'navarro-compras-v3042:'+opened,'navarro360_arqueo_efectivo_v1','navarro360_historial_tickets_v1'].includes(e.key))refresh()});
setInterval(()=>{launch.hidden=!box();if(opened&&box()!==opened){panel.hidden=true;opened=null;last=null}},1000);launch.hidden=!box();
window.NAVARRO_RENTABILIDAD=Object.freeze({version:3055});
})();