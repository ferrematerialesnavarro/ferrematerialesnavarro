(()=>{
'use strict';
const $=s=>document.querySelector(s),core=window.NAVARRO_CAMP_CORE,collections=window.NAVARRO_CAMP_COLLECTIONS||[];
const departments=['Herramientas','Plomería','Electricidad','Construcción','Pintura','Fijaciones','Herrajes','Baños','Jardinería'];
const collection=collections.find(c=>c.id===document.body.dataset.collection);
const storage='navarro-campana-cotizacion-v1',grid=$('#grid'),search=$('#search'),dialog=$('#quote-dialog');
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const quantity=new Intl.NumberFormat('es-MX',{maximumFractionDigits:3});
const stockURL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/existencias';
const disabledURL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/catalogo-disponibilidad';
const base='https://ferrematerialesnavarro.github.io/ferrematerialesnavarro/navarro360-movil/';
const collectionUrl=c=>base+'coleccion-'+c.id+'.html';
let rows=[],byId=new Map(),stocks=null,disabled=null,prices=new Map(),names=new Map(),dept='Todos',limit=36,stockAt='',loading=false,lines=[],storageOK=true;
const requested=new URLSearchParams(location.search).get('categoria');
if(departments.includes(requested)&&(!collection||collection.departments.includes(requested)))dept=requested;
function read(){try{return core.cleanList(JSON.parse(localStorage.getItem(storage)||'[]'))}catch{storageOK=false;return []}}
function save(){try{localStorage.setItem(storage,JSON.stringify(lines));storageOK=true}catch{storageOK=false}updateCount()}
function updateCount(){$('#quote-count').textContent=String(lines.length)}
function message(s){const el=$('#add-status');el.textContent=s;el.hidden=false;clearTimeout(message.timer);message.timer=setTimeout(()=>el.hidden=true,3000)}
const get=async url=>{const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('No disponible');return r.json()};
function ordered(list){const buckets=departments.map(d=>list.filter(p=>p.department===d)),out=[];for(let i=0;out.length<list.length;i++){let found=false;for(const b of buckets)if(b[i]){out.push(b[i]);found=true}if(!found)break}return out}
const name=p=>names.get(p.id)||p.name;
const price=p=>prices.get(p.id);
const available=p=>!!p&&!disabled?.has(p.id)&&(!stocks||stocks.has(p.id)&&stocks.get(p.id)>0);
const inScope=p=>!collection||collection.departments.includes(p.department);
const href=p=>'./index.html?producto='+encodeURIComponent(p.id)+'&v=3350';
function renderCollections(){
 $('#collections').innerHTML=collections.map(c=>'<a class="collection-card" href="./coleccion-'+esc(c.id)+'.html"'+(c===collection?' aria-current="page"':'')+'><strong>'+esc(c.title)+'</strong><small>'+esc(c.description)+'</small></a>').join('');
}
function render(){
 const term=norm(search.value),parts=term.split(' ').filter(Boolean);
 const valid=rows.filter(p=>inScope(p)&&available(p));
 const filtered=valid.filter(p=>(dept==='Todos'||p.department===dept)&&parts.every(t=>norm([p.id,name(p),p.department,p.family].join(' ')).includes(t)));
 const ds=collection?collection.departments:departments;
 $('#chips').innerHTML=['Todos',...ds].map(d=>'<button type="button" data-dept="'+esc(d)+'" aria-pressed="'+(d===dept)+'">'+esc(d)+' <small>'+(d==='Todos'?valid.length:valid.filter(p=>p.department===d).length)+'</small></button>').join('');
 $('#summary').textContent=filtered.length+' productos · Mostrando '+Math.min(limit,filtered.length)+(stocks?' · Existencia consultada '+new Date(stockAt).toLocaleString('es-MX',{timeZone:'America/Mexico_City'}):' · Disponibilidad por confirmar');
 grid.innerHTML=filtered.slice(0,limit).map(p=>{
  const cents=price(p),label=Number.isSafeInteger(cents)?money.format(cents/100):'Consultar precio',n=name(p),present=lines.some(x=>x[0]===p.id);
  return '<article class="card"><a class="photo" href="'+esc(href(p))+'" aria-label="Ver '+esc(n)+'"><img loading="lazy" decoding="async" src="'+esc(p.photo)+'" alt="'+esc(n)+'"></a><div class="body"><span class="tag">'+esc(p.department)+'</span><h2>'+esc(n)+'</h2><span class="code">Código '+esc(p.id)+'</span><span class="avail">'+(stocks&&disabled?'Disponible en sistema':'Disponibilidad por confirmar')+'</span><strong class="price">'+label+'</strong><button class="add-quote" type="button" data-add="'+esc(p.id)+'"'+(!Number.isSafeInteger(cents)?' disabled':'')+'>'+(present?'Agregar otra unidad':'Sumar a cotización')+'</button><div class="actions"><a href="'+esc(href(p))+'">Ver ficha</a></div></div></article>';
 }).join('')||'<p>No hay productos con esos filtros. Prueba otra búsqueda.</p>';
 more.hidden=limit>=filtered.length;
 $('#notice').textContent=stocks&&disabled?'Precios en MXN. Las existencias son las registradas en el sistema; confirma disponibilidad y entrega antes de pagar.':'No se pudo confirmar toda la disponibilidad actual. Consulta precio y existencia por WhatsApp antes de pagar.';
}
function priceMap(){return new Map([...prices].filter(([,v])=>Number.isSafeInteger(v)))}
function quoteText(){
 if(!lines.length)return null;let subtotal=0,entries=[];
 for(const [id,qty] of lines){
  const p=byId.get(id),c=p?price(p):null,total=core.lineCents(qty,c);
  if(!p||!available(p)||total===null)return null;
  subtotal+=total;const warn=stocks&&qty/1000>stocks.get(id)?' (cantidad por confirmar)':'';
  entries.push(quantity.format(qty/1000)+' × '+name(p)+' [Código '+id+'] · '+money.format(total/100)+warn);
 }
 return 'Hola, Ferremateriales Navarro. Me gustaría cotizar:\n'+entries.join('\n')+'\nSubtotal estimado: '+money.format(subtotal/100)+'\n¿Me confirman disponibilidad, precio y entrega?';
}
function renderQuote(){
 updateCount();const list=$('#quote-lines'),total=$('#quote-total'),send=$('#quote-whatsapp'),text=quoteText();
 list.innerHTML=lines.map(([id,qty])=>{
  const p=byId.get(id),c=p?price(p):null,n=p?name(p):'Producto no encontrado',amt=core.lineCents(qty,c);
  return '<div class="quote-row"><strong>'+esc(n)+'</strong><span class="code">'+esc(id)+(c!==null&&c!==undefined?' · '+money.format(c/100)+' c/u':'')+'</span>'+
   '<label>Cantidad <input inputmode="decimal" data-qty="'+esc(id)+'" value="'+esc(core.qtyText(qty))+'"></label>'+
   '<span>'+(amt===null?'Precio por confirmar':money.format(amt/100))+(p&&!available(p)?' · No disponible en sistema':'')+'</span>'+
   '<button class="ex-button secondary" type="button" data-remove="'+esc(id)+'">Quitar</button></div>';
 }).join('')||'<p>Aún no agregas productos.</p>';
 const sum=core.totalCents(lines,priceMap());total.textContent='Subtotal estimado: '+(sum===null?'Por confirmar':money.format(sum/100));
 const url=text?'https://wa.me/525639129040?text='+encodeURIComponent(text):'';
 const sendable=!!url&&url.length<=7000;
 if(sendable){send.href=url;send.removeAttribute('aria-disabled')}else{send.removeAttribute('href');send.setAttribute('aria-disabled','true')}
 $('#quote-copy').disabled=!text;$('#quote-clear').disabled=!lines.length;
 $('#quote-status').textContent=!storageOK?'No se pudo guardar en este dispositivo; conserva la lista abierta.':lines.length&&!text?'Quita los productos no disponibles o sin precio para continuar.':text&&!sendable?'La lista es larga. Copia el texto y pégalo en WhatsApp.':'';
 $('#quote-text').hidden=true;$('#quote-text').value='';
}
function openQuote(){renderQuote();if(!dialog.open)dialog.showModal()}
function add(id){
 const p=byId.get(id);if(!p||!available(p)||!Number.isSafeInteger(price(p)))return;
 const line=lines.find(x=>x[0]===id);
 if(line){if(line[1]+1000>core.MAX_QTY){message('Cantidad máxima alcanzada.');return}line[1]+=1000}
 else{if(lines.length>=core.MAX_LINES){message('Máximo 25 productos por lista.');return}lines.push([id,1000])}
 save();message('Agregado a tu lista de cotización.');render();
}
async function copyText(text,fallback,status){
 try{await navigator.clipboard.writeText(text);status.textContent='Copiado.'}
 catch{fallback.hidden=false;fallback.value=text;fallback.focus();fallback.select();status.textContent='Selecciona y copia el texto.'}
}
async function load(){
 if(loading)return;loading=true;
 try{
  const catalog=await get('./campana-catalogo-v1.json'),db=new Map((window.NAVARRO_DB||[]).map(r=>[String(r[0]),Number(r[2])]));
  rows=ordered(catalog.products.filter(p=>db.has(p.id)&&core.validCode(p.id)&&/^\.\/(?:campana-fotos-v1\/\d+\.webp|assets\/navarro-publicada-\d+\.jpg)$/.test(p.photo)));
  byId=new Map(rows.map(p=>[p.id,p]));prices=new Map();
  for(const [id,v] of db){const cents=Math.round(v*100);if(Number.isSafeInteger(cents)&&core.lineCents(1000,cents)!==null)prices.set(id,cents)}
  const [pr,fn,st,ds]=await Promise.allSettled([get('./precios-oficiales-v3039.json'),get('./fichas-oficiales-v3095.json'),get(stockURL),get(disabledURL)]);
  if(pr.status==='fulfilled'&&pr.value.version===3039)for(const [id,cents] of pr.value.rows||[])if(Number.isSafeInteger(cents)&&core.lineCents(1000,cents)!==null)prices.set(id,cents);
  if(fn.status==='fulfilled'&&fn.value.version===3095)for(const r of fn.value.rows||[])if(r.name)names.set(r.id,r.name);
  const stamp=st.status==='fulfilled'?Date.parse(st.value.at):NaN;
  stocks=st.status==='fulfilled'&&Array.isArray(st.value.rows)&&Number.isFinite(stamp)&&Date.now()-stamp<86400000&&stamp<=Date.now()+300000?new Map(st.value.rows):null;
  stockAt=stocks?st.value.at:'';
  disabled=ds.status==='fulfilled'&&ds.value.ok===true&&Array.isArray(ds.value.codes)?new Set(ds.value.codes):null;
  render();updateCount();if(dialog.open)renderQuote();
 }catch{$('#summary').textContent='No se pudo cargar el catálogo ampliado.';grid.innerHTML='<p>Recarga la página o abre la <a href="./index.html">tienda completa</a>.</p>';}
 finally{loading=false}
}
$('#collections').innerHTML=collections.map(c=>'<a class="collection-card" href="./coleccion-'+esc(c.id)+'.html"'+(c===collection?' aria-current="page"':'')+'><strong>'+esc(c.title)+'</strong><small>'+esc(c.description)+'</small></a>').join('');
$('#share-collection').addEventListener('click',async()=>{
 const url=collection?collectionUrl(collection):base+'campana.html',title=collection?.title||'Catálogo ampliado Navarro';
 const status=$('#share-status'),fallback=$('#share-fallback');$('#share-fallback-wrap').hidden=true;
 if(navigator.share){try{await navigator.share({title,url});status.textContent='Enlace compartido.';return}catch(e){if(e.name==='AbortError')return}}
 $('#share-fallback-wrap').hidden=false;await copyText(url,fallback,status);
});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('[data-dept]');if(b){dept=b.dataset.dept;limit=36;render()}});
search.addEventListener('input',()=>{limit=36;render()});
moreButton().addEventListener('click',()=>{limit+=36;render()});
function moreButton(){return $('#more')}
grid.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add)});
$('#quote-open').addEventListener('click',openQuote);$('#quote-close').addEventListener('click',()=>dialog.close());
$('#quote-lines').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(b){lines=lines.filter(x=>x[0]!==b.dataset.remove);save();renderQuote();render()}});
$('#quote-lines').addEventListener('change',e=>{
 const f=e.target.closest('[data-qty]');if(!f)return;const qty=core.parseQty(f.value),line=lines.find(x=>x[0]===f.dataset.qty);
 if(!line)return;if(!qty){f.value=core.qtyText(line[1]);$('#quote-status').textContent='Escribe una cantidad mayor a cero, con hasta 3 decimales.';return}
 line[1]=qty;save();renderQuote();render();
});
$('#quote-clear').addEventListener('click',()=>{if(lines.length&&confirm('¿Vaciar tu lista de cotización?')){lines=[];save();renderQuote();render()}});
$('#quote-copy').addEventListener('click',()=>{const text=quoteText();if(text)void copyText(text,$('#quote-text'),$('#quote-status'))});
$('#quote-whatsapp').addEventListener('click',e=>{if(!quoteText()||!e.currentTarget.href)e.preventDefault()});
window.addEventListener('storage',e=>{if(e.key===storage){lines=read();updateCount();if(dialog.open)renderQuote();render()}});
window.addEventListener('online',()=>void load());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dialog.open)void load()});
lines=read();updateCount();void load();
})();
