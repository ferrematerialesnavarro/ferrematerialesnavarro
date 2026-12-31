(()=>{
'use strict';
const $=s=>document.querySelector(s),grid=$('#grid'),search=$('#search'),more=$('#more'),chips=$('#chips');
const departments=['Herramientas','Plomería','Electricidad','Construcción','Pintura','Fijaciones','Herrajes','Baños','Jardinería'];
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const stockURL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/existencias';
const disabledURL='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/catalogo-disponibilidad';
let rows=[],stocks=null,disabled=null,prices=new Map(),names=new Map(),dept='Todos',limit=36,stockAt='',loading=false;
const requested=new URLSearchParams(location.search).get('categoria');
if(departments.includes(requested))dept=requested;
const get=async(url)=>{const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('No disponible');return r.json()};
function ordered(list){
 const buckets=departments.map(d=>list.filter(p=>p.department===d)),out=[];
 for(let i=0;out.length<list.length;i++){let found=false;for(const b of buckets)if(b[i]){out.push(b[i]);found=true}if(!found)break}
 return out;
}
function render(){
 const term=norm(search.value),parts=term.split(' ').filter(Boolean);
 const valid=rows.filter(p=>!disabled?.has(p.id)&&(!stocks||stocks.has(p.id)&&stocks.get(p.id)>0));
 const filtered=valid.filter(p=>(dept==='Todos'||p.department===dept)&&parts.every(t=>norm([p.id,p.name,p.department,p.family].join(' ')).includes(t)));
 chips.innerHTML=['Todos',...departments].map(d=>'<button type="button" data-dept="'+esc(d)+'" aria-pressed="'+(d===dept)+'">'+esc(d)+' <small>'+ (d==='Todos'?valid.length:valid.filter(p=>p.department===d).length)+'</small></button>').join('');
 $('#summary').textContent=filtered.length+' productos · Mostrando '+Math.min(limit,filtered.length)+(stocks?' · Existencia consultada '+new Date(stockAt).toLocaleString('es-MX',{timeZone:'America/Mexico_City'}):' · Disponibilidad por confirmar');
 grid.innerHTML=filtered.slice(0,limit).map(p=>{
  const price=prices.get(p.id),name=names.get(p.id)||p.name,amount=Number.isFinite(price)&&price>0?money.format(price):'Consultar precio';
  const detail='./index.html?producto='+encodeURIComponent(p.id)+'&v=3350';
  const wa='https://wa.me/525639129040?text='+encodeURIComponent('Hola, me interesa '+name+' (código '+p.id+'). ¿Me confirman precio y disponibilidad?');
  return '<article class="card"><a class="photo" href="'+esc(detail)+'" aria-label="Ver '+esc(name)+'"><img loading="lazy" decoding="async" src="'+esc(p.photo)+'" alt="'+esc(name)+'"></a><div class="body"><span class="tag">'+esc(p.department)+'</span><h2>'+esc(name)+'</h2><span class="code">Código '+esc(p.id)+'</span><span class="avail">'+(stocks?'Disponible en sistema':'Disponibilidad por confirmar')+'</span><strong class="price">'+amount+'</strong><div class="actions"><a href="'+esc(wa)+'" target="_blank" rel="noopener">Cotizar</a><a href="'+esc(detail)+'">Ver ficha</a></div></div></article>';
 }).join('')||'<p>No hay productos con esos filtros. Prueba otra búsqueda.</p>';
 more.hidden=limit>=filtered.length;
 $('#notice').textContent=stocks?'Precios en MXN. Las existencias son las registradas en el sistema; confirma disponibilidad y entrega antes de pagar.':'No se pudo consultar la disponibilidad actual. Confirma precio y existencia por WhatsApp antes de pagar.';
}
async function load(){
 if(loading)return;loading=true;
 try{
  const catalog=await get('./campana-catalogo-v1.json');
  const db=new Map((window.NAVARRO_DB||[]).map(r=>[String(r[0]),Number(r[2])]));
  prices=new Map(db);
  rows=ordered(catalog.products.filter(p=>db.has(p.id)&&/^\d{5,30}$/.test(p.id)&&/^\.\/(?:campana-fotos-v1\/\d+\.webp|assets\/navarro-publicada-\d+\.jpg)$/.test(p.photo)));
  const [pr,fn,st,ds]=await Promise.allSettled([get('./precios-oficiales-v3039.json'),get('./fichas-oficiales-v3095.json'),get(stockURL),get(disabledURL)]);
  if(pr.status==='fulfilled'&&pr.value.version===3039)for(const [id,cents] of pr.value.rows||[])if(Number.isSafeInteger(cents)&&cents>0)prices.set(id,cents/100);
  if(fn.status==='fulfilled'&&fn.value.version===3095)for(const r of fn.value.rows||[])if(r.name)names.set(r.id,r.name);
  if(st.status==='fulfilled'&&Array.isArray(st.value.rows)&&Number.isFinite(Date.parse(st.value.at))&&Date.now()-Date.parse(st.value.at)<86400000&&Date.parse(st.value.at)<=Date.now()+300000){
   stocks=new Map(st.value.rows);stockAt=st.value.at;
  }
  if(ds.status==='fulfilled'&&ds.value.ok===true&&Array.isArray(ds.value.codes))disabled=new Set(ds.value.codes);
  render();
 }catch{$('#summary').textContent='No se pudo cargar el catálogo ampliado.';grid.innerHTML='<p>Vuelve a cargar la página o <a href="./index.html">abre la tienda completa</a>.</p>';}
 finally{loading=false;}
}
chips.addEventListener('click',e=>{const b=e.target.closest('[data-dept]');if(!b)return;dept=b.dataset.dept;limit=36;render();});
search.addEventListener('input',()=>{limit=36;render();});
more.addEventListener('click',()=>{limit+=36;render();});
window.addEventListener('online',()=>void load());
void load();
})();
