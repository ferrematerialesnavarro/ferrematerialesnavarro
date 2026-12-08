/* NAVARRO 360 V3101 — cotización por lista y duplicación autorizada. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), data=()=>window.NAVARRO_COTIZAR_DATOS_V3101, cart=()=>window.NAVARRO_BORRADOR_CARRITO;
const linked=()=>window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()===true;
const admin=()=>linked()&&window.NAVARRO_ALTAS_SYNC_V3083?.authorized?.()===true;
const busy=()=>window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true;
const money=c=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(c/100);
const el=(tag,txt,parent)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(parent)parent.append(n);return n};
const button=(txt,parent,fn)=>{const b=el('button',txt,parent);b.type='button';b.addEventListener('click',fn);return b};
function parse(line){
 let q=line.trim().replace(/^[•*–-]\s*/,'').replace(/^\d+[.)]\s+/,'');
 let qty=1;
 const m=q.match(/^(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:[x×]\s*|\s+)(.+)$/i);
 if(m){qty=Number(m[1].replace(',','.'));q=m[2].trim()}
 if(!q||qty<=0||qty>9999)throw Error('Cantidad o nombre inválido: '+line);
 // Eliminar palabras de conteo, no unidades reales ni dimensiones.
 const query=q.replace(/^(?:pzas?\.?|piezas?|sacos?|costales?|tramos?|unidades?)\s+(?:de\s+)?/i,'')
 .replace(/\b(varillas|codos|tubos|coples|coplas|conectores|tapones|reducciones|valvulas|válvulas|adaptadores|ladrillos|bloques|clavos|tornillos)\b/gi,w=>({varillas:'varilla',codos:'codo',tubos:'tubo',coples:'cople',coplas:'copla',conectores:'conector',tapones:'tapon',reducciones:'reduccion',valvulas:'valvula','válvulas':'válvula',adaptadores:'adaptador',ladrillos:'ladrillo',bloques:'block',clavos:'clavo',tornillos:'tornillo'})[w.toLowerCase()]||w)
 .replace(/^(?:cemento gris)$/i,'cemento gris');
 return {raw:line,query,qty,id:'',candidates:[],skip:false};
}
function search(term){
 const c=window.NAVARRO_CATALOGO_V3083;if(!c||!data())throw Error('El catálogo aún no está listo.');
 const exact=/^\d{5,30}$/.test(term.trim());
 const results=exact?[c.get(term.trim())]:c.search(term);
 const seen=new Set();return (results||[]).filter(Boolean).map(x=>data().get(x.id)).filter(x=>x&&x.cents>0&&!seen.has(x.id)&&seen.add(x.id)).slice(0,20);
}
function stock(id){return window.NAVARRO_INVENTARIO_V22?.lectorExistencias?.()?.(id)||{stock:null,confirmed:false}}
function validate(rows,draft,get){
 const adds={};
 for(const r of rows){
  if(r.skip)continue;
  const p=get(r.id),q=Number(r.qty);
  if(!p||!p.bulk||!Number.isFinite(q)||q<=0||q>9999||Math.abs(q*1000-Math.round(q*1000))>1e-7||(!p.fractional&&!Number.isInteger(q)))throw Error('Revisa cantidad y producto: '+r.raw);
  if(draft.clavos[r.id]||draft.importes[r.id])throw Error('El carrito ya tiene un importe especial para '+p.name);
  adds[r.id]=Math.round(((adds[r.id]||0)+q)*1000)/1000;
 }
 if(!Object.keys(adds).length)throw Error('Selecciona al menos un material.');
 const next={...draft,cart:{...draft.cart}};
 for(const [id,q] of Object.entries(adds)){
  next.cart[id]=Math.round(((next.cart[id]||0)+q)*1000)/1000;
  if(next.cart[id]>9999)throw Error('Cantidad acumulada supera 9,999: '+get(id).name);
 }
 return {next,adds};
}
const css=el('style',null,document.head);css.textContent='#nv3101-tools{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}#nv3101-tools button,#nv3101-dialog button{padding:10px 14px;border:1px solid #b7d2c0;border-radius:10px;background:#e8f5ec;color:#175a39;font:700 14px system-ui;cursor:pointer}#nv3101-tools button:first-child,#nv3101-dialog .nv3101-primary{background:#205e40;color:white}#nv3101-dialog{box-sizing:border-box;width:min(760px,96vw);max-height:90dvh;border:0;border-radius:15px;padding:16px;color:#17372b;background:white;overflow:auto;overscroll-behavior:contain;font:14px/1.4 system-ui}#nv3101-dialog::backdrop{background:#12281c99}#nv3101-dialog input,#nv3101-dialog select,#nv3101-dialog textarea{box-sizing:border-box;width:100%;min-width:0;padding:10px;border:1px solid #a9c1b2;border-radius:8px;font:16px system-ui;background:white;color:#17372b}#nv3101-dialog label{display:block;margin:6px 0}#nv3101-dialog h2{font-size:21px;margin:0}#nv3101-dialog .nv3101-row{border:1px solid #d4e1d8;border-radius:10px;margin:8px 0;padding:10px;display:grid;gap:6px}#nv3101-dialog .nv3101-inline{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#nv3101-dialog .nv3101-inline input{flex:1;min-width:100px;width:auto}#nv3101-dialog .nv3101-warning{color:#9d3d15}#nv3101-dialog button:disabled{opacity:.5}';
const host=$('products');if(!host)return;
const bar=el('div',null);bar.id='nv3101-tools';host.before(bar);
const dlg=el('dialog',null,document.body);dlg.id='nv3101-dialog';dlg.setAttribute('aria-labelledby','nv3101-title');
let mode='',rows=[],source=null;
const head=el('div',null,dlg);head.className='nv3101-inline';
const heading=el('h2','',head);heading.id='nv3101-title';
button('Cerrar',head,()=>dlg.close());
const body=el('div',null,dlg);
function open(title,type){if(!linked()||busy()||dlg.open||document.querySelector('dialog[open],.nv3079-modal,#nv23-mask:not([hidden]),#nav-cart-quantity-overlay:not([hidden])'))return false;mode=type;heading.textContent=title;body.replaceChildren();dlg.showModal();return true}
function quote(){
 if(!open('Cotización inteligente','quote'))return;
 el('p','Pega una lista de WhatsApp, un material por renglón. Revisa el producto, la medida y la cantidad antes de agregar. No se genera una venta.',body);
 const text=el('textarea',null,body);text.rows=5;text.maxLength=12000;text.placeholder='10 sacos de cemento gris\n5 varillas de 3/8\n20 codos PVC de 2"\n3 tubos CPVC de 1/2';text.setAttribute('aria-label','Lista de materiales');
 const msg=el('p','',body);msg.setAttribute('role','status');
 const list=el('div',null,body), summary=el('p','',body);
 const accept=button('Agregar seleccionados al carrito',body,()=>{
  if(!linked()||busy())return;
  try{
   const d=cart().capture(),v=validate(rows,d,id=>data().get(id));
   const priceChanged=rows.some(r=>!r.skip&&data().get(r.id)?.cents!==r.shownPrice);
   if(priceChanged){render();throw Error('Cambió un precio. Revisa la cotización actualizada antes de agregar.')}
   const warn=Object.entries(v.adds).some(([id,q])=>{const s=stock(id);return !s.confirmed||s.stock===null||v.next.cart[id]>s.stock});
   if(warn&&!confirm('Hay existencias insuficientes o sin verificar. ¿Agregar de todos modos como cotización? No se ha vendido nada.'))return;
   const res=cart().restore(v.next);
   if(!res.ok)throw Error(res.reason||'No se confirmó el guardado. Revisa el carrito antes de repetir.');
   msg.textContent='Productos agregados al carrito.';dlg.close();alert('Cotización agregada al carrito. Revisa el total antes de finalizar.');
  }catch(e){msg.textContent=e.message;}
 });accept.className='nv3101-primary';accept.disabled=true;
 function total(){
  let n=0,items=0,missing=0;
  for(const r of rows){if(r.skip)continue;const p=data().get(r.id);if(!p||!p.bulk||!Number.isFinite(r.qty)||r.qty<=0||r.qty>9999||(!p.fractional&&!Number.isInteger(r.qty))){missing++;continue}n+=Math.round(r.qty*p.cents);items++}
  summary.textContent=items+' partidas seleccionadas · '+money(n)+(missing?' · '+missing+' por revisar':'')+' (sin flete ni descuentos)';accept.disabled=!items||!!missing;
 }
 function render(){
  list.replaceChildren();
  for(const r of rows){
   const row=el('div',null,list);row.className='nv3101-row';el('strong',r.raw,row);
   const l=el('label','Omitir esta partida ',row),skip=el('input',null,l);skip.type='checkbox';skip.style.width='auto';skip.checked=r.skip;skip.onchange=()=>{r.skip=skip.checked;render()};
   if(r.skip)continue;
   const ql=el('label','Buscar / corregir material',row),searchBox=el('input',null,ql);searchBox.value=r.query;
   button('Buscar coincidencias',row,()=>{try{r.query=searchBox.value.trim();r.candidates=search(r.query);r.id='';render()}catch(e){msg.textContent=e.message}});
   const sl=el('label','Producto del catálogo',row),select=el('select',null,sl);
   el('option',r.candidates.length?'Elige la coincidencia correcta':'Sin coincidencias; corrige la búsqueda',select).value='';
   for(const p of r.candidates){const option=el('option',p.name+' · '+p.id+' · '+money(p.cents),select);option.value=p.id}
   select.value=r.id;select.onchange=()=>{r.id=select.value;render()};
   const qtyLabel=el('label','Cantidad',row),qty=el('input',null,qtyLabel);qty.type='number';qty.min='0.001';qty.max='9999';qty.step='0.001';qty.value=String(r.qty);qty.oninput=()=>{r.qty=Number(qty.value);total()};
   const p=data().get(r.id);
   if(p){r.shownPrice=p.cents;const s=stock(p.id);el('small','Unidad: '+p.unit+' · '+money(p.cents)+' por unidad',row);
    const st=el('small',s.stock===null?'Existencia sin dato':(s.confirmed?'Existencia: ':'Existencia de referencia: ')+s.stock,row);if(!s.confirmed||s.stock<r.qty)st.className='nv3101-warning';
    if(!p.bulk)el('small','Requiere importe especial. Omite esta partida y agrégala desde el carrito habitual.',row).className='nv3101-warning';
   }
  }total();
 }
 const run=button('Reconocer materiales',body,()=>{
  try{const lines=text.value.split(/\r?\n|;/).map(x=>x.trim()).filter(Boolean);if(!lines.length||lines.length>60)throw Error('Pega de 1 a 60 partidas.');
   rows=lines.map(parse);for(const r of rows){r.candidates=search(r.query);if(/^\d{5,30}$/.test(r.query)&&r.candidates.length===1)r.id=r.candidates[0].id}
   msg.textContent='Selecciona la coincidencia de cada material. No se eligen medidas automáticamente.';render();
  }catch(e){msg.textContent=e.message;}
 });body.insertBefore(run,list);rows=[];text.focus();
}
function duplicate(){
 if(!admin()||!open('Duplicar producto','duplicate'))return;
 el('p','Busca una ficha existente. Se abre una alta independiente con el nombre, precio oficial y unidad. El código estará vacío y el stock en cero.',body);
 const inp=el('input',null,body);inp.placeholder='Código de barras o nombre';inp.setAttribute('aria-label','Producto original');
 const msg=el('p','',body),results=el('div',null,body);msg.setAttribute('role','status');
 function find(){try{results.replaceChildren();for(const p of search(inp.value.trim())){
  const row=el('div',null,results);row.className='nv3101-row';el('strong',p.name,row);el('small',p.id+' · '+money(p.officialCents),row);
  button('Duplicar esta ficha',row,async()=>{if(!admin()||busy())return;dlg.close();try{await window.NAVARRO_DUPLICAR_V3101.abrir(p.id)}catch(e){alert(e.message)}});
 }if(!results.childElementCount)msg.textContent='No hay coincidencias.';else msg.textContent='Selecciona la ficha original.'}catch(e){msg.textContent=e.message}}
 button('Buscar producto',body,find);inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();find()}};inp.focus();
}
const qbtn=button('📋 Cotización inteligente',bar,quote),dbtn=button('＋ Duplicar producto',bar,duplicate);
function refresh(){bar.hidden=!linked();qbtn.hidden=!linked();dbtn.hidden=!admin();if(dlg.open&&(!linked()||mode==='duplicate'&&!admin()))dlg.close()}
for(const event of ['pageshow','navarro:stock-refresh'])window.addEventListener(event,refresh);
setInterval(()=>{if(!document.hidden)refresh()},1500);refresh();
window.NAVARRO_COTIZADOR_V3101=Object.freeze({version:3101,parse,validate});
})();