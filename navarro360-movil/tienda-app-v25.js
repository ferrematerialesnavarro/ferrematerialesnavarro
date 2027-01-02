
(()=>{'use strict';
/* NAVARRO 360: PRODUCTOS VARIOS 00000, ficha especial con importe libre. */
if(Array.isArray(window.NAVARRO_DESTACADOS) && !window.NAVARRO_DESTACADOS.some(p=>String(p.id)==='00000'))
 window.NAVARRO_DESTACADOS.unshift({id:'00000',cat:'Todos',img:'',sub:'Importe libre'});
const WHATSAPP='525639129040';
const LIST=Array.isArray(window.NAVARRO_DB)?window.NAVARRO_DB:[];
const HIGHLIGHTS=Array.isArray(window.NAVARRO_DESTACADOS)?window.NAVARRO_DESTACADOS:[];
const dictionary=new Map(LIST.map(p=>[String(p[0]),{id:String(p[0]),name:String(p[1]),price:Number(p[2])}]));
const localAltaCatalog=new Map();
// Clave interna inmutable. Las correcciones de código son alias de lectura, nunca migraciones.
let fichaRows=new Map(),fichaAliases=new Map(),inactive=new Set(),rejectedInactive=new Map();
const isInactive=id=>inactive.has(id)||rejectedInactive.has(id);
function canonicalCode(raw){const code=String(raw??'').trim();if(dictionary.has(code))return code;const id=fichaAliases.get(code);return id&&dictionary.has(id)?id:code}
function shownName(name){return window.NAVARRO_FORMAT_MEDIDA?.(name)??name}
function fichaName(id,original){return shownName(fichaRows.get(id)?.name||original)}
// Label used by catalogue cards, cart and new tickets; raw dictionary names remain unchanged.
function cartName(id){const p=dictionary.get(id);if(!p)return 'Producto '+id;return localAltaCatalog.has(id)?p.name:fichaName(id,displayNames[id]||p.name)}
function fichaBarcode(id){return fichaRows.get(id)?.barcode||id}
function applyFichaNames(){
 for(const [id,r] of fichaRows){const item=dictionary.get(id);if(!item)continue;
  if(!Object.hasOwn(item,'originalName'))item.originalName=item.name;
  item.name=r.name||item.originalName;
 }
}
// Producto especial visible sin alterar el catálogo maestro de 17 mil productos.
dictionary.set('00000',{id:'00000',name:'PRODUCTOS VARIOS',price:20});
// Sólo clavos sueltos: no modifica empaques y blísteres.
dictionary.set('00000',{id:'00000',name:'PRODUCTOS VARIOS',price:20});
const CLAVO_IDS=new Set(["7777000024","7777000611","7777000835","7777001109","7777001848","7777001849","7777001857","7777001858","7777001859"]);
/* V3057: escritura recuperable del carrito; no restaura ventas ya vaciadas. */
function cartPersistence(storage){
 const keys=['navarro_cart_v1','navarro_clavos_importe_v1','navarro_importes_cents_v1','navarro360_precio_caja_activa_v1'],journal='navarro-cart-write-v3057';
 function object(raw){const x=JSON.parse(raw??'{}');if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Datos de carrito inválidos');return x}
 function validate(next){
  if(!Array.isArray(next)||next.length!==4||next.some(x=>typeof x!=='string'))throw Error('Respaldo inválido');
  const [cart,...maps]=next.map(object);
  for(const [id,n] of Object.entries(cart))if(!/^\d{5,30}$/.test(id)||typeof n!=='number'||!Number.isFinite(n)||n<=0||n>9999||Math.abs(n*1000-Math.round(n*1000))>1e-7)throw Error('Cantidad inválida en respaldo');
  for(const map of maps)for(const [id,n] of Object.entries(map))if(!Object.hasOwn(cart,id)||!Number.isSafeInteger(n)||n<=0||n>99999999)throw Error('Importe inválido en respaldo');
 }
 function replay(){
  const raw=storage.getItem(journal);if(raw===null)return false;
  const j=JSON.parse(raw);
  if(j?.v!==1||!Array.isArray(j.before)||j.before.length!==4||j.before.some(x=>x!==null&&typeof x!=='string'))throw Error('Respaldo pendiente inválido');
  validate(j.next);
  if(keys.some((k,i)=>{const v=storage.getItem(k);return v!==j.before[i]&&v!==j.next[i]}))throw Error('Conflicto de carrito entre pestañas. Conservamos los datos.');
  for(let i=0;i<keys.length;i++)if(storage.getItem(keys[i])!==j.next[i])storage.setItem(keys[i],j.next[i]);
  if(keys.some((k,i)=>storage.getItem(k)!==j.next[i])||storage.getItem(journal)!==raw)throw Error('No se confirmó la recuperación');
  storage.removeItem(journal);if(storage.getItem(journal)!==null)throw Error('Respaldo pendiente de cerrar');
  return true;
 }
 function commit(values){
  replay();
  const next=values.map(x=>JSON.stringify(x));validate(next);
  const before=keys.map(k=>storage.getItem(k));
  if(before.every((v,i)=>v===next[i]))return;
  before.forEach(object);
  const raw=JSON.stringify({v:1,before,next});
  storage.setItem(journal,raw);if(storage.getItem(journal)!==raw)throw Error('No se guardó el respaldo');
  replay();
 }
 function matches(values){
  try{return storage.getItem(journal)===null&&keys.every((k,i)=>{
   const a=object(storage.getItem(k)),b=values[i];
   return Object.keys(a).length===Object.keys(b).length&&Object.entries(b).every(([id,n])=>a[id]===n);
  })}catch{return false}
 }
 return {replay,commit,matches};
}
const cartStore=cartPersistence(localStorage);
let cartStorageError='',cartRecovered=false,bootFailed=false;
try{cartRecovered=cartStore.replay()}catch(e){bootFailed=true;cartStorageError=e.message||'No se pudo recuperar el carrito'}
const CLAVO_KEY='navarro_clavos_importe_v1';
const esClavo=id=>CLAVO_IDS.has(String(id));
let clavoCents={};
try{const old=JSON.parse(localStorage.getItem(CLAVO_KEY)||'{}');if(old&&typeof old==='object'&&!Array.isArray(old))for(const [id,n] of Object.entries(old))if(esClavo(id)&&Number.isInteger(n)&&n>0&&n<=99999999)clavoCents[id]=n}catch{}
const clavoImporte=id=>(clavoCents[id]||0)/100;
const tieneClavos=()=>Object.keys(cart).some(esClavo);
const displayNames={
 '7777001648':'CEMEX Tolteca Cemento Gris 25 kg',
 '7777001635':'CEMEX Cemento Blanco 25 kg',
 '7777000875':'CEMEX Cemento Antihumedad 25 kg',
 '7777000023':'Mortero CEMEX Tolteca 25 kg',
 '7777000019':'Multiplast CEMEX 25 kg',
 '7777000031':'Pegapiso Cali 20 kg',
 '7777001629':'Arena de río cernida',
 '7777001051':'Arena de río sin cernir'
};
const publicList=HIGHLIGHTS.map(x=>{const p=dictionary.get(String(x.id));return p?{...p,display:displayNames[p.id]||p.name,cat:x.cat,img:x.img,sub:x.sub||"",public:true}:null}).filter(Boolean);
if(!publicList.some(p=>p.id==='00000'))publicList.unshift({id:'00000',name:'PRODUCTOS VARIOS',price:20,display:'PRODUCTOS VARIOS',cat:'Todos',sub:'Por importe',img:'',public:true});
const publicCodes=new Set(publicList.map(x=>x.id));
/* V23: catálogo adicional almacenado por el servidor privado de Windows.
   No modifica LIST ni el índice original, protegiendo las búsquedas verificadas. */
const nv23Products=new Map();const nv25PublishedCodes=new Set();
// Consulta de lectura para autocompletado y escáner, no altera el catálogo base.
let nav3222QueryCache=null,nav3296Revision=0;
const nav3296RecentQueries=new Map();
function invalidateNameSearch(){nav3222QueryCache=null;nav3296RecentQueries.clear();nav3296Revision++;}

function nameSearchSnapshot(raw){
 const engine=window.NAVARRO_BUSCADOR_COMPLETO;
 if(!engine||engine.total!==LIST.length||engine.genericos!==2189)return {ready:false,rows:[],correction:'',partial:false,alternatives:[]};
 const value=String(raw??'');
 // Preserve punctuation/size syntax; only consolidate equivalent presentation.
 const key=value.normalize('NFC').trim().toUpperCase();
 if(nav3222QueryCache?.engine===engine&&nav3222QueryCache.key===key)return nav3222QueryCache.value;
 const remembered=nav3296RecentQueries.get(key);
 if(remembered?.engine===engine){
  nav3296RecentQueries.delete(key);nav3296RecentQueries.set(key,remembered);nav3222QueryCache=remembered;
  return remembered.value;
 }
 try{
  const valid=p=>!isInactive(p.id)&&!localAltaCatalog.has(p.id);
  let rows=engine.searchByName(value,dictionary,()=>null,nav3296Revision).filter(valid);
  let correction=engine.correction?.()||'',partial=!!engine.partial?.(),alternatives=engine.alternatives?.()||[];
  let requestedQuantity=0,requestedQuery='',requestedUnit='';
  const quantity=window.NAVARRO_CANTIDAD_BUSQUEDA_V3351,request=quantity?.parse(value);
  // Preserve exact product wording and every ordinary search. Only try the quantity
  // interpretation when the full text is not a literal catalog name.
  if(request&&!rows.some(p=>!p.searchPartial&&quantity.literal(p.name,value))){
   let found=engine.searchByName(request.query,dictionary,()=>null,nav3296Revision).filter(valid);
   let foundPartial=!!engine.partial?.();
   let foundCorrection=engine.correction?.()||'',foundAlternatives=engine.alternatives?.()||[];
   // A spelled-out unit must match the actual sale unit, never a package size.
   if(request.unit){
    found=found.filter(p=>unidadVenta(p.id)===request.unit);
    // Some verified loose-nail SKUs omit "por kilo" in the label. Search the
    // material too, but only keep rows with the same confirmed sale unit.
    const byMaterial=engine.searchByName(request.noun,dictionary,()=>null,nav3296Revision).filter(p=>valid(p)&&unidadVenta(p.id)===request.unit);
    const materialPartial=!!engine.partial?.();
    if(!materialPartial&&byMaterial.length){
     if(foundPartial){found=[];foundCorrection=engine.correction?.()||'';foundAlternatives=engine.alternatives?.()||[];}
     const seen=new Set(found.map(p=>p.id));for(const p of byMaterial)if(!seen.has(p.id)){found.push(p);seen.add(p.id);}
     foundPartial=false;
    }
    if(!found.length){
     foundPartial=materialPartial;foundCorrection=engine.correction?.()||'';foundAlternatives=engine.alternatives?.()||[];
    }
   }
   if(request.unit&&found.length){
    const clean=n=>String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
    const noun=clean(request.noun).split(/\s+/)[0];
    const primary=found.filter(p=>{
     const head=clean(p.name).replace(/^(?:METRO|KILO|KILOGRAMO|LITRO)\s+(?:DE\s+)?/,'').split(/[^A-Z0-9]+/)[0];
     return head===noun||head===noun+'S'||head+'S'===noun;
    });
    if(primary.length)found=primary;
   }
   if(!found.length&&/^\d{5,30}$/.test(request.query)){
    const byCode=dictionary.get(request.query);
    if(byCode&&valid(byCode))found=[{...byCode,display:byCode.name,cat:'Por código',sub:'',img:''}];
    foundPartial=false;foundCorrection='';foundAlternatives=[];
   }
   // Some legacy labels contain unusual measure syntax. Exact catalog names
   // remain usable even when the fuzzy engine cannot parse their syntax.
   if(!found.length||foundPartial){
    const exactName=n=>String(n).normalize('NFC').trim().toUpperCase().replace(/\s+/g,' ');
    const exact=exactName(request.query),hits=[];
    for(const p of dictionary.values())if(valid(p)&&exactName(p.name)===exact&&(!request.unit||unidadVenta(p.id)===request.unit))
     hits.push({...p,display:p.name,cat:'Catálogo general',sub:'',img:''});
    if(hits.length){found=hits;foundPartial=false;foundCorrection='';foundAlternatives=[];}
   }
   if((found.length&&!foundPartial)||request.unit){
    rows=foundPartial?[]:found;requestedQuantity=request.quantity;requestedQuery=request.query;requestedUnit=request.unit||'';
    correction=foundCorrection;partial=false;alternatives=foundAlternatives;
   }
  }
  rows=rows.map(p=>({...p,name:shownName(p.name),display:shownName(p.display||p.name)}));
  const result=Object.freeze({ready:true,rows,correction,partial,alternatives,requestedQuantity,requestedQuery,requestedUnit});
  nav3222QueryCache={key,engine,value:result};
  // Avoid retaining thousands of objects from broad searches on a phone.
  if(rows.length<=300){nav3296RecentQueries.set(key,nav3222QueryCache);if(nav3296RecentQueries.size>16)nav3296RecentQueries.delete(nav3296RecentQueries.keys().next().value);}
  return result;
 }catch{
  return {ready:false,rows:[],correction:'',partial:false,alternatives:[]};
 }
}
window.NAVARRO_CATALOGO_V3083=Object.freeze({search:raw=>nameSearchSnapshot(raw).rows,searchSnapshot:nameSearchSnapshot,get:code=>{const p=dictionary.get(canonicalCode(code));return p&&!isInactive(p.id)?{id:p.id,name:shownName(p.name),cents:Math.round(p.price*100)}:null}});
const categories=['Construcción','Plomería','Electricidad','Herramientas','Pintura','Todos'];
const subs=['Todos','Cementos y morteros','Pegapisos y acabados','Junteadores y boquillas','Arenas y agregados','Acero y estructuras','Ladrillos y paneles','Láminas y cubiertas'];
const toolSubs=['Todos',...new Set(publicList.filter(p=>p.cat==='Herramientas').map(p=>p.sub).filter(Boolean))];
const pesosFormatter=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
const nv3322StockFormatter=new Intl.NumberFormat('es-MX',{maximumFractionDigits:6});
const q=s=>document.querySelector(s),money=n=>pesosFormatter.format(n);
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// NAVARRO 360 DECIMALES WHATS V2: cantidad decimal visible y con cero inicial.
function formatearCantidad(n){return String(Number(Number(n).toFixed(3)));}
function leerCantidad(raw){
 const s=String(raw??'').trim().replace(',', '.');
 if(!/^(?:\d{1,4}(?:\.\d{1,3})?|\.\d{1,3})$/.test(s))return null;
 const n=Number(s);
 return Number.isFinite(n)&&n>0&&n<=9999?Number(n.toFixed(3)):null;
}
// NAVARRO 360 UNIDADES DE VENTA V2: el importe solo aplica a kilos, metros, litros
// y a los clavos sueltos ya confirmados. No usar la medida del empaque como unidad de venta.
function unidadVenta(id){
 const p=dictionary.get(String(id));
 if(!p||!Number.isFinite(p.price)||p.price<=0)return '';
 if(esClavo(id))return 'kg';
 if(p.unit==='kilo')return 'kg';
 if(p.unit==='metro')return 'm';
 if(p.unit==='litro')return 'L';
 const name=norm(p.originalName||p.name);
 // Unidad real: "POR KILO", "KILO DE", "METRO DE", "LITRO DE".
 // No deducir venta fraccionada solo por tamaños de envase ("BOLSA CON 1 KG", "1 LITRO").
 const m=name.match(/\b(?:POR|AL)\s+(KILOGRAMOS?|KILOS?|KG|METROS?|MTS?|LITROS?|LTS?)\b/)
       ||name.match(/^(KILOGRAMOS?|KILOS?|KG|METROS?|MTS?|LITROS?|LTS?)\s+DE\b/);
 // El catálogo también tiene presentaciones explícitas "METRO CABLE..." y "METRO CUERDA..."
 // sin "DE": son venta por metro, NO rollos/cajas por longitud nominal.
 if(!m){
  if(/^METRO\s+(?:CABLE|CUERDA)\b/.test(name))return 'm';
  return '';
 }
 return /^(?:KILO|KILOGRAMO|KG)/.test(m[1])?'kg':/^(?:METRO|MT)/.test(m[1])?'m':'L';
}
function esImporte(id){return unidadVenta(id)!=='';}
// La unidad de venta no cambia; las cajas vinculadas pueden fraccionar cualquier ficha física.
function permiteFraccion(id){id=String(id);return id!=='00000'&&dictionary.has(id)&&(esImporte(id)||assignedRegister());}
function permiteImporte(id){const p=dictionary.get(String(id));return !!p&&Number.isFinite(p.price)&&p.price>0&&permiteFraccion(id);}
const IMPORTE_KEY='navarro_importes_cents_v1';
const icons={'Herramientas':'🛠️','Construcción':'🧱','Plomería':'🚰','Electricidad':'⚡','Pintura':'🎨','Por código':'📦'};
const toolIcons={'Desarmadores':'🪛','Martillos y marros':'🔨','Taladros y rotomartillos':'🔩','Esmeriladoras':'⚙️','Cortadoras de piso y azulejo':'🪚','Serruchos y sierras':'🪚','Palas, picos y coas':'⛏️','Bombas de agua':'💧','Escaleras de tijera':'🪜','Pinzas y alicates':'🗜️','Llaves y dados':'🔧','Medición y niveles':'📏','Albañilería':'🧱','Brocas y discos':'⚙️','Otras herramientas':'🛠️'};
let category='Construcción',subcat='Todos',search='',lastFocus=null;
const LIMIT=140;
 const pageSize=()=>matchMedia('(max-width:700px), (max-width:1200px) and (pointer:coarse)').matches?48:LIMIT;
 let nameLimit=pageSize(), nameMatches=0;
// NAVARRO_PLOMERIA_V1: módulo de navegación independiente.
const plomeria=(typeof window.NAVARRO_CREATE_PLOMERIA==='function')?window.NAVARRO_CREATE_PLOMERIA({dictionary,isInactive,panel:q('#plumbing-panel'),onChange:()=>renderProducts()}):null;
const electricidad=(typeof window.NAVARRO_CREATE_ELECTRICIDAD==='function')?window.NAVARRO_CREATE_ELECTRICIDAD({dictionary,isInactive,panel:q('#electric-panel'),isApproved:window.NAVARRO_BUSCADOR_GENERICO?.isApproved,onChange:()=>renderProducts()}):null;
let pendingExtraCart={};let cart={}; try{const v=JSON.parse(localStorage.getItem('navarro_cart_v1')||'{}');if(v&&typeof v==='object'&&!Array.isArray(v)){for(const [k,n] of Object.entries(v)){if(Number.isFinite(n)&&n>0&&n<=9999&&Math.abs(n*1000-Math.round(n*1000))<1e-7){if(dictionary.has(k))cart[k]=n;else if(/^\d{5,30}$/.test(k))pendingExtraCart[k]=n;}}}}catch{}
// El módulo de impresión se carga después de este archivo. Recuperar importes
// autorizados ya guardados usando la misma validación de vinculación.
function storedRegister(){try{const p=JSON.parse(localStorage.getItem('navarro360_print_bridge_pair_v1')||'null');return !!(p&&/^https:\/\/[a-z0-9-]+\.ngrok-free\.(?:dev|app)\/?$/.test(p.url)&&/^[0-9a-f]{64}$/.test(p.token||''))}catch{return false}}
let importesCents={};
try{
 const old=JSON.parse(localStorage.getItem(IMPORTE_KEY)||'{}');
 if(old && typeof old==='object' && !Array.isArray(old)){
  for(const [id,n] of Object.entries(old))if((cart[id]||pendingExtraCart[id])&&(id==='00000'||esImporte(id)||storedRegister())&&!esClavo(id)&&Number.isSafeInteger(n)&&n>0&&n<=99999999)importesCents[id]=n;
 }
}catch{}
const importeFinal=id=>esClavo(id)?clavoImporte(id):((importesCents[id]||0)/100);
const officialPrices=new Map();
const PRICE_KEY='navarro360_precio_caja_activa_v1';
function salePrices(){try{return JSON.parse(localStorage.getItem(PRICE_KEY)||'{}')||{}}catch{return {}}}
function assignedRegister(){
 return window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
}
function unitCents(id,prices){return Number.isSafeInteger(prices[id])&&prices[id]>0?prices[id]:Math.round((dictionary.get(id)?.price||0)*100)}
function lineAmount(id,qty,prices){const cost=window.NAVARRO_COST_CHECKOUT_V1?.preview?.(id,qty);return cost?cost.total/100:importeFinal(id)||Math.round(qty*unitCents(id,prices))/100}
function importeCantidadValido(id,qty,prices=salePrices()){const cents=unitCents(id,prices);return Number.isSafeInteger(cents)&&cents>0&&Number.isSafeInteger(Math.round(qty*cents))&&Math.round(qty*cents)>0;}
function editSalePrice(id){
 if(window.NAVARRO_COST_CHECKOUT_V1?.active?.()){alert('Para corregir el costo abre la ficha y registra Costo de compra; no modifiques el precio de venta.');return;}
 if(!assignedRegister()||!cart[id])return;
 const prices=salePrices();
 const raw=prompt('Precio por unidad para esta venta: '+dictionary.get(id).name,(unitCents(id,prices)/100).toFixed(2));
 if(raw===null)return;
 const value=raw.trim().replace(',','.');
 if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(value)||Number(value)<=0){alert('Escribe un precio mayor a cero con hasta dos decimales.');return}
 prices[id]=Math.round(Number(value)*100);
 delete clavoCents[id];delete importesCents[id];
 save(prices);renderCart();renderProducts();
}
function cantidadDesdeImporte(id,importePesos){
 const p=dictionary.get(String(id));
 if(!p||!Number.isFinite(p.price)||p.price<=0||!Number.isFinite(importePesos)||importePesos<=0)return null;
 const price=unitCents(id,salePrices())/100;
 const cantidad=leerCantidad((importePesos/price).toFixed(3));
 if(cantidad===null)return null;
 return {cantidad,real:cantidad*price,diferencia:Math.abs(cantidad*price-importePesos)};
}
const count=()=>Math.round(Object.entries(cart).reduce((s,[id,n])=>s+(id==='00000'?1:n),0)*1000)/1000, subtotal=()=>{const prices=salePrices();return Object.entries(cart).reduce((s,[id,n])=>s+lineAmount(id,n,prices),0)};
function cartValues(prices=salePrices()){
 const all={...pendingExtraCart,...cart};
 const keep=map=>Object.fromEntries(Object.entries(map||{}).filter(([id,n])=>Object.hasOwn(all,id)&&Number.isSafeInteger(n)&&n>0&&n<=99999999));
 return [all,keep(clavoCents),keep(importesCents),keep(prices)];
}
function storageNotice(){
 const host=q('#cart-items');if(!host)return;
 let note=q('#nv-cart-storage-notice');
 if(!note){note=document.createElement('p');note.id='nv-cart-storage-notice';note.setAttribute('role','status');note.style.cssText='font:700 13px/1.4 system-ui;color:#a62d2d;padding:8px 0';host.before(note)}
 note.hidden=!cartStorageError&&!cartRecovered;
 note.style.color=cartStorageError?'#a62d2d':'#17643e';
 note.textContent=cartStorageError?'No se confirmó el guardado del carrito. No finalices todavía. '+cartStorageError:cartRecovered?'Carrito recuperado de una escritura interrumpida. Revisa productos e importes.':'';
}
window.NAVARRO_CART_STORAGE_V3057=Object.freeze({ok:()=>!cartStorageError&&cartStore.matches(cartValues())});
function save(prices=salePrices()){
 let ok=false;
 try{if(bootFailed)throw Error('Recarga la página para comprobar la recuperación.');const values=cartValues(prices);cartStore.commit(values);clavoCents=values[1];importesCents=values[2];cartStorageError='';ok=true}catch(e){bootFailed=true;cartStorageError=e.message||'Error de almacenamiento'}
 storageNotice();
 q('#cart-top-n').textContent=count();q('#floating-n').textContent=count()===1?'1 artículo':formatearCantidad(count())+' unidades';q('#floating-cart').hidden=count()===0;if(q('#mobile-count'))q('#mobile-count').textContent='('+count()+')';if(q('#mobile-total'))q('#mobile-total').textContent=cartTotalLabel();
 const thumbs=q('#mobile-thumbnails'); if(thumbs){thumbs.textContent=count()?count()+' unidades':'';}
 window.dispatchEvent(new Event('navarro:cart-updated-v3079'));
 return ok;
} 
function toast(msg){let t=document.querySelector('.toast');if(t)t.remove();t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),2400)}
let searchCorrection='',scanCardCode='',selectedCardCode='',lastScanCode='',numericPreviewTimer=0,nameSearchWaiting=false,catalogSearchNotice=null,lastProductMarkup=null;
function cancelNumericPreview(){clearTimeout(numericPreviewTimer);numericPreviewTimer=0;q('#catalogo')?.classList.remove('nv3107c-entrada-numerica');}

// Índices existentes de fabricante. La clave solo apunta a fichas del catálogo,
// nunca crea productos, reemplaza su código interno ni suma al carrito.
const navOrderCodes=new Map();
let navOrderLoading=false,navOrderFailedAt=0;
const navModel=s=>String(s??'').normalize('NFKC').trim().toUpperCase().replace(/[‐‑–—]/g,'-');
const navCompact=s=>s.replace(/[./-]/g,'');
const navExplicitKey=raw=>/^CLAVE\s+([A-Z0-9][A-Z0-9./-]{0,39})$/.exec(navModel(raw))?.[1]||'';
function navCodeCandidates(code){
 if(/^\d{12}$/.test(code))return [code,'0'+code];
 if(/^0\d{12}$/.test(code))return [code,code.slice(1)];
 return [code];
}
function navNumericQuery(raw){
 const value=String(raw??'').trim();
 const grouped=value.replace(/[\s-]/g,'');
 return /^\d{12,30}$/.test(grouped)?grouped:value.replace(/\s/g,'');
}
function navCodeKind(raw){
 const value=navModel(raw);
 if(navExplicitKey(value))return 'explicit';
 return /^\d{4,6}$/.test(value)?'short':/^(?=.{2,40}$)(?=.*[A-Z])(?=.*\d)[A-Z\d]+(?:[.\/-][A-Z\d]+)*$/.test(value)?'model':'';
}
function navLoadOrderCodes(){
 if(navOrderLoading||Date.now()-navOrderFailedAt<10000)return;
 const sources=[['./faltantes-truper-indice-v1.json',3],['./faltantes-urrea-indice-v3.json',2]].filter(([url])=>!navOrderCodes.has(url));
 if(!sources.length)return;
 navOrderLoading=true;
 Promise.allSettled(sources.map(async ([url,n])=>{
  const response=await fetch(url,{signal:AbortSignal.timeout?.(8000)});
  if(!response.ok)throw Error('Índice no disponible');
  const rows=await response.json(),map=new Map(),aliases=new Map();
  if(!Array.isArray(rows)||!rows.length)throw Error('Índice vacío');
  for(const row of rows){
   if(!Array.isArray(row)||!/^[0-9]{12,14}$/.test(row[0]))continue;
   for(const value of row.slice(1,n)){
    const key=navModel(value);if(!key)continue;
    if(!map.has(key))map.set(key,new Set());
    map.get(key).add(row[0]);
    if(/[A-Z]/.test(key)){
     const k=navCompact(key);if(!aliases.has(k))aliases.set(k,new Set());
     aliases.get(k).add(row[0]);
    }
   }
  }
  navOrderCodes.set(url,{map,aliases});
 })).then(outcomes=>{
  navOrderLoading=false;
  if(outcomes.some(x=>x.status==='rejected'))navOrderFailedAt=Date.now();
  if(search.trim())renderProducts();
  window.dispatchEvent(new Event('navarro:claves-producto-listas'));
 });
}
function navExistingCode(code){
 for(const candidate of navCodeCandidates(code)){
  const item=dictionary.get(canonicalCode(candidate));
  if(item)return item; // No reinterpretar como otro producto si la ficha está inhabilitada.
 }
 return null;
}
function navOrderMatches(raw){
 const key=navExplicitKey(raw)||navModel(raw),kind=navCodeKind(raw);
 if(kind||/^[A-Z]{2,24}$/.test(key))navLoadOrderCodes();
 const matches=new Map();
 const indexes=[...navOrderCodes.values()];
 const literal=indexes.flatMap(({map})=>[...(map.get(key)||[])]);
 const matchesEAN=literal.length?literal:indexes.flatMap(({aliases})=>[...(aliases.get(navCompact(key))||[])]);
 for(const ean of matchesEAN){
  const item=navExistingCode(ean);
  if(item&&!isInactive(item.id))matches.set(item.id,item);
 }
 return [...matches.values()];
}
function navExactMatches(raw){
 const numeric=navNumericQuery(raw);
 const direct=/^\d{4,30}$/.test(numeric)?navExistingCode(numeric):null;
 const byModel=navOrderMatches(raw).filter(i=>i.id!==direct?.id);
 return direct&&!isInactive(direct.id)?[direct,...byModel]:byModel;
}
// El lector físico conserva códigos internos y EAN. Una clave corta que no
// sea código interno es búsqueda, no una orden para abrir Alta o cobrar.
window.NAVARRO_BUSQUEDA_CLAVES_V3272=Object.freeze({
 esConsultaCorta:raw=>/^\d{4,6}$/.test(navNumericQuery(raw))&&!navExistingCode(navNumericQuery(raw)),
 cargando:raw=>!!navCodeKind(raw)&&navOrderLoading
});

function effectiveFamily(id,name,receivedCategory){
 const altas=window.NAVARRO_FAMILIAS_ALTA_V1;
 const existing=altas?.get(id,name)||window.NAVARRO_FAMILIAS_BASE_V1?.get(id,name);
 if(existing)return existing;
 const raw=receivedCategory??nv23Products.get(id)?.rawCategory;
 if(raw===undefined||!altas||altas.known(id))return null;
 const guess=(altas.suggest||window.NAVARRO_ALTAS_V3082?.category)?.(name);
 if(raw!=='Todos'&&categories.includes(raw)&&(!guess||raw!==guess.cat))return {department:raw,family:'',previousCategory:raw,dynamic:true};
 if(!guess)return null;
 return {...guess,previousCategory:raw,dynamic:true};
}
const deptKey=x=>x==='Tornillería'?'Fijaciones':x;
const deptLabel=x=>String(x||'').trim()||'Sin subfamilia confirmada';
let deptEpoch=0;
const collateCatalog=new Intl.Collator('es',{numeric:true});
function metadataFor(id){
 const item=dictionary.get(String(id));return item&&effectiveFamily(String(id),item.name);
}
function belongsDepartment(id,department){
 const tag=metadataFor(id);
 return !isInactive(String(id))&&(!tag||tag.department===deptKey(department));
}
function effectiveDepartmentRows(department,legacy=[]){
 department=deptKey(department);
 const rows=new Map();
 for(const row of legacy)if(row?.id&&belongsDepartment(row.id,department)&&dictionary.has(String(row.id)))
  {const product=departmentProduct(String(row.id),department);
   rows.set(String(row.id),{...row,...product,sub:row.sub||product.sub,legacy:true});}
 const add=(id,tag)=>{
  if(rows.has(id)||!tag||tag.department!==department||!belongsDepartment(id,department))return;
  const item=dictionary.get(id);
  if(!item)return;
  const catalogAllowed=nv23Products.has(id)?!tag.exactOnly&&!/\b(?:TRUPER|PRETUL|FOSET|HERMEX|VOLTECK|FIERO|KLINTEK|ULTRACRAFT|EXPERT)\b/i.test(item.name):window.NAVARRO_BUSCADOR_GENERICO?.isApproved?.(id,item.name)===true;
  if(!catalogAllowed)return;
  rows.set(id,{...departmentProduct(id,department),legacy:false});
 };
 for(const api of [window.NAVARRO_FAMILIAS_ALTA_V1,window.NAVARRO_FAMILIAS_BASE_V1]){
  for(const id of api?.ids?.(department)||[])add(id,metadataFor(id));
 }
 for(const id of nv23Products.keys())add(id,metadataFor(id));
 return [...rows.values()];
}
function departmentProduct(id,department){
 const p=exactProduct(id),tag=metadataFor(id);
 return {...p,name:dictionary.get(id)?.name||p.name,family:deptLabel(tag?.family||p.sub),department,
  cat:department,sub:tag?.family||p.sub||'',dynamicAlta:nv23Products.has(id)};
}
window.NAVARRO_DEPARTAMENTOS_V3288=Object.freeze({belongs:belongsDepartment,rows:effectiveDepartmentRows,revision:()=>deptEpoch,tag:metadataFor,linked:assignedRegister});
function exactProduct(code){
 code=canonicalCode(code);const item=dictionary.get(code);if(!item)return null;
 const feat=publicList.find(p=>p.id===code),manual=nv23Products.get(code);
 return {...feat,...manual,...item,display:fichaName(code,displayNames[code]||item.name),cat:manual?.cat||feat?.cat||'Por código',sub:manual?.sub||feat?.sub||'',img:manual?.img||feat?.img||window.NAVARRO_FOTOS_PAGINA?.[code]||'',photo:manual?.photo||feat?.photo||''};
}
function scanPreview(){return desktopRegister()&&!search.trim()&&scanCardCode?exactProduct(scanCardCode):null}
function productResults(){
  searchCorrection='';nameSearchWaiting=false;
  const preview=scanPreview();if(preview){nameMatches=1;return [preview]}
  // Búsqueda por código siempre exacta, en los 17,835 artículos disponibles.
  const entered=String(search||'').trim();
  const code=entered==='00'?'00000':navNumericQuery(entered);
  // Índice temporal por búsqueda: respeta altas y fotos actualizadas, y la primera ficha de cada código.
  let featuredById;
  const featured=id=>{if(!featuredById){featuredById=new Map();for(const p of publicList)if(!featuredById.has(p.id))featuredById.set(p.id,p)}return featuredById.get(id)};
  const photoFor=id=>featured(id)?.img||window.NAVARRO_FOTOS_PAGINA?.[id]||'';
  if(code==='00000'){nameMatches=1;return [exactProduct(code)];}
  const exact=navCodeKind(entered)||/^\d+$/.test(code)?navExactMatches(entered):[];
  if(exact.length){
    const confirmed=exact.filter(p=>!localAltaCatalog.has(p.id));
    nameMatches=confirmed.length;
    return confirmed.slice(0,nameLimit).map(p=>exactProduct(p.id));
  }
  if (/^\d+$/.test(code)) {nameMatches=0;return [];} // Código incompleto: nunca adivinar.
  const matchVarios=norm(entered);
  if(matchVarios==='VARIOS'||matchVarios.startsWith('PRODUCTOS VAR')||matchVarios.startsWith('PRODUCTO VAR')){
    nameMatches=1;
    const item=dictionary.get('00000');
    return [{...item,cat:'Todos',sub:'Importe libre',img:''}];
  }
  if(norm(entered)==='PRODUCTOS VARIOS'||norm(entered)==='VARIOS'){
    nameMatches=1;return publicList.filter(p=>p.id==='00000');
  }
  if (!entered) {
    nameMatches=0;
    if(category==='Todos'){const rows=publicList.filter(p=>!isInactive(p.id));nameMatches=Math.min(LIMIT,rows.length);return rows.slice(0,Math.min(nameLimit,LIMIT));}
    if(category==='Plomería'&&plomeria){const rows=plomeria.products();nameMatches=rows.length;return rows.slice(0,nameLimit);}
    if(category==='Electricidad'&&electricidad){const rows=electricidad.products();nameMatches=rows.length;return rows.slice(0,nameLimit);}
    const legacy=publicList.filter(p=>p.cat===category);
    const selected=effectiveDepartmentRows(category,legacy).filter(p=>!['Construcción','Herramientas'].includes(category)||subcat==='Todos'||p.family===subcat||p.sub===subcat);
    // Mostrar todas las familias en su orden definido y conservar las fichas originales.
    if(category==='Construcción'){
      const priority=p=>{const i=subs.indexOf(p.sub);return i>0?i:subs.length};
      selected.sort((a,b)=>priority(a)-priority(b));
      nameMatches=selected.length;
      return selected.slice(0,nameLimit);
    }
    nameMatches=selected.length;
    return selected.slice(0,nameLimit);
  }
  const snapshot=nameSearchSnapshot(entered);
  if(!snapshot.ready){nameSearchWaiting=true;nameMatches=0;return [];}
  if(!snapshot.rows.length&&/^[A-Z]{2,24}$/.test(navModel(entered))){
    const models=navOrderMatches(entered);nameMatches=models.length;
    if(models.length)return models.slice(0,nameLimit).map(p=>exactProduct(p.id));
  }
  searchCorrection=snapshot.correction;
  // Complete ordinary searches in one grid; very broad queries stay progressively expandable.
  const combined=snapshot.rows.slice(0,Math.max(nameLimit,200)).map(p=>{
    const item={...p,img:photoFor(p.id)},manual=nv23Products.get(p.id);
    return manual?{...item,...manual,display:p.name}:item;
  });
  nameMatches=snapshot.rows.length;
  return combined;
}
let nav3296FilterMarkup=null,nav3296SubMarkup=null;
function renderFilters(){
 const visualIcons={"Construcción": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M5 14h12v9H5zM19 14h12v9H19zM12 25h12v9H12zM26 25h12v9H26zM5 36h12v7H5zM19 36h12v7H19zM33 14h10v9H33z\"/></svg>", "Plomería": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M8 15h28v9H8zM20 9h9v6h-9zM29 19h10v11H29zM25 31c0 5-4 8-8 8s-8-3-8-8c0-4 8-14 8-14s8 10 8 14z\"/></svg>", "Electricidad": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M28 3L8 27h14l-4 18 23-27H27l1-15z\"/></svg>", "Herramientas": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M9 7l7 7 4-4-7-7 9 1 5 9-5 7 16 15-6 6-16-16-6 5-6-5 6-6 5 4 4-4-7-6-3-6z\"/></svg>", "Pintura": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M6 9h34v10H6zM21 19h5v8h-5zM23 27h2v13h-2zM14 42h20v3H14z\"/></svg>", "Todos": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M8 8h12v12H8zM28 8h12v12H28zM8 28h12v12H8zM28 28h12v12H28z\"/></svg>"};
 const filterMarkup=categories.map(c=>`<button type="button" class="filter ${c===category?'active':''}" data-cat="${esc(c)}"><span class="filter-icon" aria-hidden="true">${visualIcons[c]||visualIcons.Todos}</span><span>${esc(c==='Construcción'?'Materiales':c)}</span></button>`).join('');
 if(filterMarkup!==nav3296FilterMarkup||!q('#filters').firstElementChild){q('#filters').innerHTML=filterMarkup;nav3296FilterMarkup=filterMarkup;}
 const hasSubs=category==='Construcción'||category==='Herramientas';
 q('#subfilters').hidden=!hasSubs;
 const toggle=q('#subfilters-toggle');if(toggle){toggle.hidden=true;toggle.setAttribute('aria-expanded',String(hasSubs));}
 q('#subfilters').classList.toggle('expanded',hasSubs);
 const departmental=hasSubs?effectiveDepartmentRows(category,publicList.filter(p=>p.cat===category)):[];
 const options=category==='Construcción'?subs:category==='Herramientas'?toolSubs:[];
 const subMarkup=options.map(c=>{
  const label=c==='Todos'?(category==='Herramientas'?'Todas las herramientas':'Todos los materiales'):c;
  const count=departmental.filter(p=>c==='Todos'||p.family===c||p.sub===c).length;
  return `<button type="button" class="subfilter ${c===subcat?'active':''}" aria-pressed="${c===subcat}" data-sub="${esc(c)}"><span>${esc(label)}</span><small>${count} productos</small></button>`;
 }).join('');
 if(subMarkup!==nav3296SubMarkup||(!q('#subfilters').firstElementChild&&subMarkup)){q('#subfilters').innerHTML=subMarkup;nav3296SubMarkup=subMarkup;}
}
// V3102: captura continua con ratón desde categorías.
function menuCapture(){return matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)').matches&&!search.trim()&&!scanCardCode}
function mobileQuantity(){return assignedRegister()&&matchMedia('(max-width:700px), (max-width:900px) and (pointer:coarse)').matches&&new URLSearchParams(location.search).get('atajos')!=='0'}
function menuQtyHTML(id,n){
 return '<div class="card-qty nv3102-qty"><button type="button" data-dec="'+esc(id)+'" aria-label="Quitar una unidad" '+(n<=0?'disabled':'')+'>−</button><button type="button" class="nv3102-qty-value" data-qty-edit="'+esc(id)+'" aria-label="Escribir cantidad exacta" title="Escribir cantidad exacta">'+formatearCantidad(n)+'</button><button type="button" data-inc="'+esc(id)+'" aria-label="Agregar una unidad">+</button></div>';
}
function paintMenuQuantity(id){
 const cards=[...q('#products').querySelectorAll(`article[data-card="${String(id)}"]`)],n=cart[id]||0;
 for(const card of cards){
  card.classList.toggle('in-cart',n>0);
  const field=card.querySelector('.nv3102-qty-value');
  if(field){
   field.textContent=formatearCantidad(n);field.setAttribute('aria-label','Cantidad '+formatearCantidad(n)+'. Escribir cantidad exacta');
   const minus=card.querySelector('.nv3102-qty [data-dec]');if(minus)minus.disabled=n<=0;
  }else{
   const qty=card.querySelector('.product-bottom .card-qty'),label=qty?.querySelector('strong');
   if(n&&label)label.textContent=formatearCantidad(n);
   else{
    const slot=qty||card.querySelector('.product-bottom .card-prompt');
    if(slot)slot.outerHTML=plainCardQtyHTML(id,n);
   }
  }
  if(!importeFinal(id))card.querySelector('[data-nv3102-importe]')?.remove();
 }
 // Una búsqueda o actualización posterior puede reconstruir la lista; este toque no lo hace.
 if(cards.length)lastProductMarkup=null;
 return cards.length>0;
}
function plainCardQtyHTML(id,n){
 return n?`<div class="card-qty"><button type="button" data-dec="${esc(id)}" aria-label="Quitar una unidad">−</button><strong aria-live="polite">${formatearCantidad(n)}</strong><button type="button" data-inc="${esc(id)}" aria-label="Agregar una unidad">+</button></div>`:'<span class="card-prompt">+ Toca para agregar</span>';
}
window.NAVARRO_MENU_CAPTURA_V3102=Object.freeze({activo:menuCapture});
window.NAVARRO_TARJETAS_MOVIL_V3118=Object.freeze({activo:mobileQuantity,refresh:renderProducts,html:code=>mobileQuantity()&&dictionary.has(code)&&code!=='00000'?menuQtyHTML(code,cart[code]||0):''});
// Place the existing, interactive scan card first without duplicating it or moving focus.
let scanHome=null;
function prioritizeScanCard(active){
 const host=q('#products'),heading=q('#listing-title')?.closest('.listing-head');
 const searchWrap=q('#search')?.closest('.search-wrap');
 if(!host||!heading||!searchWrap)return;
 if(active){
  if(!scanHome){
   const headMark=document.createComment('navarro-catalog-heading');
   const hostMark=document.createComment('navarro-catalog-products');
   heading.before(headMark);host.before(hostMark);
   scanHome={headMark,hostMark};
  }
  if(searchWrap.nextElementSibling!==heading||heading.nextElementSibling!==host){
   searchWrap.after(heading,host);
  }
 }else if(scanHome){
  scanHome.headMark.replaceWith(heading);
  scanHome.hostMark.replaceWith(host);
  scanHome=null;
 }
}
// V3290: keep the single interactive grid directly under the VISIBLE search bar.
const phoneSearchMedia=matchMedia('(max-width:700px)');
const mobileResultsMedia=matchMedia('(max-width:700px), (max-width:1200px) and (pointer:coarse)');
let mobileResultHome=null,mobileResultObserver=null,mobileResultWrap=null;
function mobileSearchWrap(){
 return phoneSearchMedia.matches?q('#search-mobile')?.closest('.mobile-search-wrap'):q('#search')?.closest('.search-wrap');
}
function placeMobileResults(active,hasCards){
 const panel=q('#nv3275-mobile-results'),heading=q('#listing-title')?.closest('.listing-head');
 const host=q('#products'),more=q('#search-more-wrap'),empty=q('#no-results');
 const wrap=mobileSearchWrap();
 if(!panel||!heading||!host||!more||!empty||!wrap?.parentElement)return false;
 const nodes=[heading,host,more,empty];
 if(!active){
  mobileResultObserver?.disconnect();mobileResultObserver=null;mobileResultWrap=null;
  if(mobileResultHome){
   mobileResultHome.forEach((mark,i)=>mark.replaceWith(nodes[i]));
   if(catalogSearchNotice)empty.after(catalogSearchNotice);
   mobileResultHome=null;
  }
  panel.hidden=true;delete panel.dataset.cards;return false;
 }
 if(!mobileResultHome){
  mobileResultHome=nodes.map(node=>{const mark=document.createComment('navarro-mobile-result-home');node.before(mark);return mark;});
 }
 panel.dataset.cards=hasCards?'yes':'no';panel.hidden=false;
 const stayBelowSearch=()=>{
  if(panel.hidden||!mobileResultHome)return;
  // Late-loading tools insert near the products node. Leave these controls in
  // their original catalogue area, not between the search and its first card.
  const allowed=new Set([...nodes,catalogSearchNotice]);
  for(const child of [...panel.children]){
   if(!allowed.has(child))mobileResultHome[1].before(child);
  }
  let anchor=null;
  for(const node of [...nodes,...(catalogSearchNotice?[catalogSearchNotice]:[])]){
   if(anchor ? anchor.nextElementSibling!==node : panel.firstElementChild!==node){
    if(anchor)anchor.after(node);else panel.prepend(node);
   }
   anchor=node;
  }
  if(wrap.nextElementSibling!==panel)wrap.after(panel);
 };
 stayBelowSearch();
 if(!mobileResultObserver||mobileResultWrap!==wrap){
  mobileResultObserver?.disconnect();
  mobileResultWrap=wrap;
  mobileResultObserver=new MutationObserver(stayBelowSearch);
  mobileResultObserver.observe(wrap.parentElement,{childList:true});
  mobileResultObserver.observe(panel,{childList:true});
 }
 return true;
}
function revealMobileResults(){
 if(!mobileResultsMedia.matches||q('#nv3275-mobile-results')?.hidden!==false)return false;
 const wrap=mobileSearchWrap();
 if(!wrap?.getClientRects().length)return false;
 const card=q('#products article[data-card]'),rect=wrap.getBoundingClientRect();
 const viewport=window.visualViewport,top=viewport?.offsetTop||0,bottom=top+(viewport?.height||innerHeight);
 const head=q('.header')?.getBoundingClientRect();
 const visibleTop=head&&head.top<=top&&head.bottom>top?head.bottom:top;
 if(rect.top<visibleTop||rect.bottom>bottom-120||(card&&card.getBoundingClientRect().top>bottom-45)){
  const old=wrap.style.scrollMarginTop;wrap.style.scrollMarginTop=Math.max(0,visibleTop-top+4)+'px';
  try{wrap.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'})}finally{wrap.style.scrollMarginTop=old}
 }
 return true;
}
function revealMobileAfterSearch(){
 if(!mobileResultsMedia.matches)return;
 revealMobileResults();
 requestAnimationFrame(revealMobileResults);
}
mobileResultsMedia.addEventListener?.('change',()=>renderProducts(true));
phoneSearchMedia.addEventListener?.('change',()=>{if(mobileResultsMedia.matches)renderProducts(true)});
// V3291: the auxiliary tools must never interrupt a mobile department's cards.
const nv3291ToolIds=['nv3080-list-tool','nv-notices-v3061','nv-frequent-v3060','nv3101-tools'];
const nv3291ToolHomes=new Map();
let nv3291Tools=null;
function arrangeMobileCatalogTools(){
 const catalog=q('#catalogo'),foot=catalog?.querySelector('.catalog-footnote');
 if(!catalog||!foot)return;
 if(!mobileResultsMedia.matches){
  for(const [node,mark] of nv3291ToolHomes){
   if(mark.isConnected)mark.replaceWith(node);
   else foot.before(node);
  }
  nv3291ToolHomes.clear();nv3291Tools?.remove();nv3291Tools=null;
  return;
 }
 if(!nv3291Tools){
  nv3291Tools=document.createElement('section');
  nv3291Tools.id='nv3291-catalog-tools';
  nv3291Tools.setAttribute('aria-label','Herramientas de caja');
  foot.before(nv3291Tools);
 }
 for(const id of nv3291ToolIds){
  const node=document.getElementById(id);
  if(!node||node.parentElement===nv3291Tools)continue;
  if(!nv3291ToolHomes.has(node)){
   const mark=document.createComment('navarro-catalog-tool-home');
   // Keep restore markers in the catalogue, even if late initialization
   // inserted a tool next to a grid already moved to the mobile search.
   if(node.parentElement===catalog)node.before(mark);
   else foot.before(mark);
   nv3291ToolHomes.set(node,mark);
  }
  nv3291Tools.append(node);
 }
 // If a later tool was mounted first, maintain the familiar order.
 let prev=null;
 for(const id of nv3291ToolIds){
  const node=document.getElementById(id);
  if(node?.parentElement!==nv3291Tools)continue;
  if(prev?prev.nextElementSibling!==node:nv3291Tools.firstElementChild!==node){
   if(prev)prev.after(node);else nv3291Tools.prepend(node);
  }
  prev=node;
 }
}
function mountMobileCatalogTools(){
 const catalog=q('#catalogo'),panel=q('#nv3275-mobile-results');
 if(!catalog||!panel)return;
 // Notification centre may mount beside the already-relocated frequent-products tool.
 // Observe only direct children of this small host, not the product cards.
 let toolObserver=null,prior=null;
 const watch=()=>{
  arrangeMobileCatalogTools();
  if(nv3291Tools!==prior){
   toolObserver?.disconnect();prior=nv3291Tools;
   if(prior){toolObserver=new MutationObserver(arrangeMobileCatalogTools);toolObserver.observe(prior,{childList:true});}
  }
 };
 const layoutObserver=new MutationObserver(watch);
 layoutObserver.observe(catalog,{childList:true});
 layoutObserver.observe(panel,{childList:true});
 mobileResultsMedia.addEventListener?.('change',watch);
 watch();
}
function showCatalogSearchStatus(show){
 if(!catalogSearchNotice&&!show)return;
 if(!catalogSearchNotice){
  const box=document.createElement('div'),notice=document.createElement('p');
  box.className='no-results';notice.setAttribute('role','status');
  notice.textContent='Catálogo actualizándose. Por ahora puedes buscar por código de barras completo.';
  const again=document.createElement('button');again.type='button';again.textContent='Volver a comprobar catálogo';
  again.addEventListener('click',()=>{invalidateNameSearch();renderProducts();if(nameSearchWaiting)notice.textContent='Aún no coincide la versión del catálogo. Recarga NAVARRO 360 con conexión para volver a buscar por nombre.';});
  box.append(notice,again);q('#no-results').after(box);catalogSearchNotice=box;
 }
 catalogSearchNotice.hidden=!show;
}
 // Local pending altas are private preview cards, not server catalog objects.
 // A provisional code must never enter a cart, price table or stock ledger.
 function syncLocalAltaCatalog(){
  const api=window.NAVARRO_ALTAS_LOCALES_V3310;
  const rows=api?.fichas?.()||[],mapped=api?.resueltas?.()||[],want=new Map();
  const active=new Set([...Object.keys(cart),...Object.keys(pendingExtraCart)]);
  for(const r of rows){
   const id=r.originalCode||r.code;
   if(r.conflict&&!active.has(id))continue;
   if(!/^\d{5,30}$/.test(id)||!Number.isFinite(r.price)||r.price<=0||!Number.isFinite(r.stock)||r.stock<0)continue;
   // If a confirmed product already uses this code, do not replace it with an offline record.
   if(dictionary.has(id)&&!localAltaCatalog.has(id))continue;
   want.set(id,r);
  }
  for(const r of mapped){
   const id=r.originalCode;
   if(id!==r.code&&active.has(id)&&(!dictionary.has(id)||localAltaCatalog.has(id))&&!want.has(id))want.set(id,{...r,resolved:true});
  }
  let changed=false,cartChanged=false;
  for(const [id] of localAltaCatalog){
   if(want.has(id))continue;
   if(active.has(id)&&!nv23Products.has(id))continue; // Never lose cart identity during a reconnect or denial.
   localAltaCatalog.delete(id);
   if(!nv23Products.has(id)){
    dictionary.delete(id);if(window.NAVARRO_EXISTENCIAS)delete window.NAVARRO_EXISTENCIAS[id];
   }
   changed=true;
  }
  for(const [id,r] of want){
   const old=localAltaCatalog.get(id);if(!old||JSON.stringify(old)!==JSON.stringify(r))changed=true;
   localAltaCatalog.set(id,r);dictionary.set(id,{id,name:r.name,price:r.price,unit:r.unit,localAlta:true});
   if(!window.NAVARRO_EXISTENCIAS)window.NAVARRO_EXISTENCIAS={};
   window.NAVARRO_EXISTENCIAS[id]=[r.stock,0];
   if(Object.hasOwn(pendingExtraCart,id)){cart[id]=pendingExtraCart[id];delete pendingExtraCart[id];cartChanged=true;}
  }
  if(changed||cartChanged)invalidateNameSearch();
  if(cartChanged)save();
 }
 function localAltaRows(value,all=false){
  const rows=window.NAVARRO_ALTAS_LOCALES_V3310?.fichas?.()||[];
  const entered=String(value||'').trim();
  if(!entered&&!all)return [];
  const q=norm(shownName(entered)).split(' ').filter(t=>t&&!['DE','DEL','LA','EL','LOS','LAS'].includes(t));
  const isCode=/^\d{5,30}$/.test(entered);
  const unique=new Set();
  return rows.filter(r=>{
   const id=r.originalCode||r.code;
   if(!r||!/^\d{5,30}$/.test(id)||unique.has(r.id)||nv23Products.has(id)||!Number.isFinite(r.price)||!Number.isFinite(r.stock))return false;
   if(dictionary.has(id)&&!localAltaCatalog.has(id))return false;
   const n=norm(shownName(r.name));
   const matched=!entered||isCode?(!entered||[r.code,id].includes(entered)):q.length>0&&q.every(t=>n.includes(t));
   if(!matched)return false;unique.add(r.id);return true;
  }).map(r=>({...r,localCode:r.originalCode||r.code,localPending:true,display:shownName(r.name)}));
 }
 window.addEventListener('navarro:altas-locales-v3310',()=>{syncLocalAltaCatalog();renderProducts(true);renderCart();});
 window.addEventListener('navarro:ventas-locales-cambio',()=>{if(localAltaCatalog.size){syncLocalAltaCatalog();renderProducts(true)}});
  function renderProducts(reuseCards=false){
 cancelNumericPreview();
 nameSearchWaiting=false;
 const scanned=scanPreview();
 const selected=!search.trim()&&selectedCardCode&&assignedRegister()?exactProduct(selectedCardCode):null;
 const activePreview=scanned||selected,preview=activePreview&&!isInactive(activePreview.id)?activePreview:null;
 const plActive=category==='Plomería'&&!search.trim()&&!preview;
 const elActive=category==='Electricidad'&&!search.trim()&&!preview;
 if(plomeria)plomeria.render(plActive);
 if(electricidad)electricidad.render(elActive);
 const confirmed=(preview?[preview]:productResults()).filter(p=>!isInactive(p.id)&&!localAltaCatalog.has(p.id)).map(p=>({...p,name:fichaName(p.id,p.name),display:cartName(p.id),price:dictionary.get(p.id)?.price??p.price}));
 const pending=preview?[]:localAltaRows(search||((activePreview&&localAltaCatalog.has(activePreview.id))?activePreview.id:''),category==='Todos'&&!search.trim());
 const results=[...pending,...confirmed];nameMatches+=pending.length;
 const quantitySnapshot=window.NAVARRO_CANTIDAD_BUSQUEDA_V3351?.parse(search)?nameSearchSnapshot(search):null;
 const requestedQuantity=quantitySnapshot?.requestedQuantity||0;
 const quantityLabel=window.NAVARRO_CANTIDAD_BUSQUEDA_V3351?.label(requestedQuantity,quantitySnapshot?.requestedUnit)||'';
 q('#listing-title').textContent=elActive&&electricidad?electricidad.title():plActive&&plomeria?plomeria.title():search?'Resultados de búsqueda':category==='Todos'?'Productos destacados':category==='Construcción'?(subcat==='Todos'?'Materiales para construcción':subcat):category==='Herramientas'&&subcat!=='Todos'?subcat:category;
 q('#results-info').textContent=nameMatches>results.length?('Mostrando '+results.length+' de '+nameMatches+' productos · Refina la búsqueda o muestra más'):results.length+' producto'+(results.length===1?'':'s')+' · Consulta el catálogo';q('#no-results').hidden=results.length>0||plActive||elActive; if(plActive&&plomeria&&!results.length)q('#results-info').textContent=plomeria.intro();if(elActive&&electricidad&&!results.length)q('#results-info').textContent=electricidad.intro();q('#search-more-wrap').hidden=!(nameMatches>results.length);
 showCatalogSearchStatus(nameSearchWaiting);
 if(nameSearchWaiting&&!pending.length){q('#results-info').textContent='Catálogo actualizándose';q('#no-results').hidden=true;q('#search-more-wrap').hidden=true;}
 if(!results.length&&window.NAVARRO_BUSQUEDA_CLAVES_V3272.cargando(search)){
  q('#results-info').textContent='Buscando clave del producto…';q('#no-results').hidden=true;
 }
 if(pending.length)q('#results-info').textContent+=' · '+pending.length+' alta(s) local(es) pendiente(s)';
 if(requestedQuantity&&results.length)q('#results-info').textContent+=' · Cantidad solicitada: '+quantityLabel+' · Elige la presentación';
 if(searchCorrection&&results.length)q('#results-info').textContent+=' · Posible corrección: '+searchCorrection;
 if(results.some(p=>p.searchPartial?.length))q('#results-info').textContent+=' · Coincidencias parciales: revisa las palabras no encontradas en cada ficha.';
 q('#catalogo').classList.toggle('nv3092-ficha-escaneada',!!preview);
 const mobileSearch=mobileResultsMedia.matches&&!!(search.trim()||preview||(activePreview&&pending.length));
 // Restore phone results first when changing to desktop; its scan position has its own markers.
 if(!mobileSearch)placeMobileResults(false,false);
 prioritizeScanCard(!!preview&&!mobileSearch);
 if(mobileSearch)placeMobileResults(true,results.length>0);
 const dismiss=q('#nv3092-dismiss');if(dismiss){dismiss.hidden=!preview&&!mobileSearch;dismiss.textContent=mobileSearch||scanned?'Volver al catálogo':'Quitar ficha';}
 const materials=q('#nv3258-materiales');if(materials)materials.hidden=!preview;
 if(preview){q('#listing-title').textContent=scanned?'Último producto escaneado':'Producto seleccionado';q('#results-info').textContent='Ficha del artículo · buscador listo para el siguiente';q('#search-more-wrap').hidden=true;}
 const productHost=q('#products');
 productHost.dataset.nv3094Exact=preview?.id||'';
 const qtyMenu=menuCapture()||mobileQuantity();
 const productMarkup=results.map(p=>{
 if(p.localPending){
  const id=p.localCode,n=cart[id]||0,used=Number(window.NAVARRO_PRINT_SILENCIOSA?.productosPendientes?.()?.[id]||0),available=Math.max(0,p.stock-used);
  const photo=typeof p.photo==='string'&&p.photo.length<=70000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo)?p.photo:'';
  const visual=photo?`<img src="${photo}" alt="${esc(p.display)}" loading="lazy" style="width:100%;height:100%;object-fit:contain;border-radius:12px">`:'<span class="product-symbol" aria-hidden="true">📦</span>';
  return `<article class="product tap-product nv3310-alta-local ${n?'in-cart':''}" data-local-card="${esc(p.id)}" data-local-code="${esc(id)}" tabindex="0" aria-label="${esc(p.display)}; disponible en esta caja" style="border:2px solid #d3b56d"><div class="product-visual">${visual}</div><div class="product-info"><h3>${esc(p.display)}</h3><span class="product-code">${p.needsReserve?'Código definitivo por asignar':'Código '+esc(p.code)}</span><p style="color:#805323;font-weight:800">${p.conflict?'Alta requiere revisión':'⏳ Disponible en esta caja · sincronización pendiente'}</p><div class="nv-stock-box">Existencia local: ${esc(formatearCantidad(available))}</div><div class="product-bottom"><div><div class="price">${money(p.price)}</div><div class="price-note">Precio de venta</div></div>${p.conflict?'':plainCardQtyHTML(id,n)}</div><small style="display:block;color:#805323">${p.conflict?'Revisar la ficha antes de agregar.':'Cobra en efectivo y guarda la venta sin Internet.'}</small></div></article>`;
 }
 const n=cart[p.id]||0;
 const photoName=p.img||window.NAVARRO_ATLAS?.byCode?.[p.id]||'';
 const atlas=window.NAVARRO_ATLAS;
 const ix=atlas?.files?.[photoName];
 const hasPic=Number.isInteger(ix);
 const posX=hasPic?(ix%atlas.columns)*atlas.size:0;
 const posY=hasPic?Math.floor(ix/atlas.columns)*atlas.size:0;
 const candidatePhoto=p.photo||window.NAVARRO_CAMPANA_FOTOS_V1?.[p.id]||'';
 const approvedPhoto=(/^(?:data:image\/jpeg;base64,[A-Za-z0-9+/=]+|\.\/altas-publicas-v25\/img\/[a-f0-9-]+\.jpg|\.\/campana-fotos-v1\/\d+\.webp|\.\/assets\/navarro-publicada-\d+\.jpg)$/.test(candidatePhoto))?candidatePhoto:'';
 const pic=approvedPhoto?`<img src="${approvedPhoto}" alt="${esc(p.name)}" loading="lazy" style="max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;border-radius:12px">`:
   hasPic?`<span class="product-sprite" role="img" aria-label="Imagen del catálogo" style="background-position:-${posX}px -${posY}px;background-size:${atlas.columns*atlas.size}px ${atlas.rows*atlas.size}px"></span>`:
   `<span class="product-symbol" aria-hidden="true">${p.cat==='Herramientas'?(toolIcons[p.sub]||'🛠️'):(icons[p.cat]||'📦')}</span>`;
 const qty=p.id==='00000'?'<span class="card-prompt">Ingresar importe</span>':qtyMenu?menuQtyHTML(p.id,n):plainCardQtyHTML(p.id,n);
 const pencil=esImporte(p.id)?`<button type="button" class="card-importe" data-importe-edit="${esc(p.id)}" aria-label="Ingresar importe en pesos para ${esc(p.display||p.name)}" title="Ingresar importe en pesos">✏️</button>`:'';
 const stock=window.NAVARRO_EXISTENCIAS?.[p.id]?.[0];
 const stockLabel=Number.isFinite(stock)?'Disponible: '+nv3322StockFormatter.format(Math.max(0,stock))+' · 23 nov 2026':'Existencia por confirmar';
 const family=effectiveFamily(p.id,dictionary.get(p.id)?.name||p.name);
 return `<article ${family?`data-nav-departamento="${esc(family.department)}" data-nav-familia="${esc(family.family)}"`:''} class="product tap-product ${n?'in-cart':''}" data-card="${esc(p.id)}" tabindex="0" aria-label="${esc(p.display||p.name)}; precio base ${money(p.price)}. ${requestedQuantity?'Tocar para agregar '+quantityLabel:'Tocar para sumar una unidad'}">${/^\d{5,30}$/.test(p.id)&&!['00000','7777000010'].includes(p.id)?`<button type="button" class="nv3299-disable-card" data-nv3299-disable="${esc(p.id)}" aria-label="Inhabilitar ${esc(p.display||p.name)}" title="Inhabilitar producto">×</button>`:''}<div class="product-visual">${pic}${pencil}<span class="product-cat">${esc((p.sub&&p.cat!=='Por código'?p.sub:null)||family?.family||family?.department||p.cat)}</span></div><div class="product-info"><h3>${esc(p.display||p.name)}</h3><span class="product-code">Código ${esc(fichaBarcode(p.id))}</span>${p.searchMeasure?`<small style="display:block;color:#31566d;font-weight:750;font-size:12px;line-height:1.35;margin:4px 0">${esc(p.searchMeasure)}</small>`:''}${p.searchRelated?`<small style="display:block;color:#805323;font-weight:750;font-size:12px;line-height:1.3;margin:4px 0">${esc(p.searchRelated)}</small>`:''}${p.searchPartial?.length?`<small style="display:block;color:#805323;font-weight:750;font-size:12px;line-height:1.3;margin:4px 0">Coincidencia parcial · sin ${esc(p.searchPartial.join(", "))}</small>`:""}${p.id==='00000'?'':'<div class="nv-stock-box" data-inventory-code="'+esc(p.id)+'">'+stockLabel+'</div><button type="button" data-inventory-edit="'+esc(p.id)+'" hidden>Ajustar stock</button>'}<div class="product-bottom"><div><div class="price">${p.id==='00000'?'Importe libre':money(p.price)}</div><div class="price-note">${p.id==='00000'?'Base en SIFO: $20.00 · Indica el importe en WhatsApp':'Precio base'+(esImporte(p.id)?' por '+unidadVenta(p.id):'')}</div>${importeFinal(p.id)>0?'<div class="price-note" data-nv3102-importe>Importe del carrito: '+money(importeFinal(p.id))+'</div>':''}</div>${qty}</div>${requestedQuantity&&window.NAVARRO_COBRO_RAPIDO_V3079?.canBulk?.(p.id)?'<button type="button" class="btn" data-nv3351-qty="'+esc(p.id)+'" style="display:block;width:100%;margin-top:8px;background:#17643e;color:white;font-weight:800">Agregar '+quantityLabel+' al carrito</button>':''}${apartadoPublico(p,stock)}${permiteImporte(p.id)?`<button type="button" class="card-importe-inline" data-importe-edit="${esc(p.id)}" aria-label="Comprar por importe en pesos: ${esc(p.display||p.name)}">Por importe</button>`:''}</div></article>`;
 }).join('');
 // Same cards need no DOM replacement; keep injected stock/shortcut controls in place.
 if(reuseCards!==true||productMarkup!==lastProductMarkup||(!productHost.firstElementChild&&results.length)){
  productHost.innerHTML=productMarkup;
  lastProductMarkup=productMarkup;
 }
 enforceExactScanCards();
}
// Aislar la tarjeta real por código. No dejar que otro módulo vuelva a presentar destacados.
// Public requests are not reservations: staff confirms availability and agreed terms.
function apartadoPublico(p,stock){
 if(assignedRegister()||!/^\d{5,30}$/.test(String(p.id))||['00000','7777000010'].includes(String(p.id))||!Number.isFinite(p.price)||p.price<=0||(Number.isFinite(stock)&&stock<=0))return '';
 const message='Hola, me interesa solicitar un apartado a pagos de este producto:\n'+(p.display||p.name)+'\nCódigo: '+p.id+'\nPrecio publicado: '+money(p.price)+'\n¿Me pueden confirmar disponibilidad y condiciones para abonar y recoger al liquidar?';
 const href='https://wa.me/525639129040?text='+encodeURIComponent(message);
 return `<a class="nv-apartado-link" href="${esc(href)}" target="_blank" rel="noopener" style="display:block;margin-top:10px;padding:10px 8px;border:1px solid #177145;border-radius:10px;background:#eff8f1;color:#145b36;text-decoration:none;text-align:center;font-weight:750">Solicitar apartado a pagos<small style="display:block;font-size:11px;font-weight:500;margin-top:3px">Abona y recoge al liquidar</small></a>`;
}
function enforceExactScanCards(){
 const host=q('#products');if(!host)return;
 const code=host.dataset.nv3094Exact;if(!code)return;
 let kept=false;
 for(const node of [...host.children]){
  const match=code!=='reading'&&node.matches('article[data-card]')&&node.dataset.card===code&&!kept;
  if(match){kept=true;node.classList.add('nv3094-exact-card');if(node.hidden)node.hidden=false;}
  else node.remove();
 }
}
let cartScrollY=0,cartBodyStyle=null,cartDocked=false;
function focusWithoutScroll(el){try{el?.focus?.({preventScroll:true})}catch{}}
function openCart(){
 const drawer=q('#drawer');if(cartDocked){drawer.scrollTop=0;return}if(drawer.classList.contains('open'))return;
 lastFocus=document.activeElement;cartScrollY=window.scrollY||0;
 const body=document.body;
 cartBodyStyle={position:body.style.position,top:body.style.top,left:body.style.left,right:body.style.right,width:body.style.width,overflow:body.style.overflow};
 // El fondo permanece inmóvil; el cajón es el único contenedor que se desplaza.
 body.style.position='fixed';body.style.top=-cartScrollY+'px';body.style.left='0';body.style.right='0';body.style.width='100%';body.style.overflow='hidden';
 document.documentElement.classList.add('nv3073-cart-open');
 q('#overlay').hidden=false;drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');
 renderCart();drawer.scrollTop=0;focusWithoutScroll(q('#cart-close'));
}
function closeCart(){
 const drawer=q('#drawer');if(cartDocked){window.dispatchEvent(new Event('navarro:salir-mostrador-v3084'));return}if(!drawer.classList.contains('open'))return;
 drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');q('#overlay').hidden=true;
 document.documentElement.classList.remove('nv3073-cart-open');
 if(cartBodyStyle){Object.assign(document.body.style,cartBodyStyle);cartBodyStyle=null;}
 const old=document.documentElement.style.scrollBehavior;
 document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,cartScrollY);focusWithoutScroll(lastFocus);document.documentElement.style.scrollBehavior=old;
}
window.NAVARRO_CARRITO_MOSTRADOR_V3084=Object.freeze({
 activo:()=>cartDocked,
 activar(value){
  const drawer=q('#drawer'),root=document.documentElement,next=value===true;
  if(next===cartDocked){if(next){drawer.setAttribute('role','complementary');drawer.removeAttribute('aria-modal');q('#overlay').hidden=true;}return true;}
  if(next&&(!assignedRegister()||!matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine)').matches))return false;
  if(next&&window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true)return false;
  if(next){
   if(drawer.classList.contains('open'))closeCart();
   cartDocked=true;root.classList.add('nv3084-docked');root.classList.remove('nv3073-cart-open');q('#overlay').hidden=true;
   drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');drawer.setAttribute('role','complementary');drawer.removeAttribute('aria-modal');
   q('#cart-close').setAttribute('aria-label','Volver al buscador principal');q('#cart-close').title='Volver al buscador principal';
   renderCart();drawer.scrollTop=0;
  }else{
   cartDocked=false;root.classList.remove('nv3084-docked');drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');q('#overlay').hidden=true;
   q('#cart-close').setAttribute('aria-label','Cerrar carrito');q('#cart-close').title='Cerrar carrito';
  }
  return true;
 }
});
window.addEventListener('pageshow',()=>{if(!q('#drawer').classList.contains('open')&&cartBodyStyle){Object.assign(document.body.style,cartBodyStyle);cartBodyStyle=null;document.documentElement.classList.remove('nv3073-cart-open');}});
function repartirDescuento(rows,descuento){
 const base=rows.reduce((s,r)=>s+r.total,0);
 if(!Number.isSafeInteger(descuento)||descuento<1||descuento>base-rows.length)throw Error('El descuento debe dejar al menos un centavo por renglón de producto.');
 const capacidad=base-rows.length;
 let acumulado=0,asignado=0;
 return rows.map(r=>{
  acumulado+=r.total-1;
  const hasta=Number(BigInt(descuento)*BigInt(acumulado)/BigInt(capacidad));
  const neto=r.total-(hasta-asignado);asignado=hasta;
  return {...r,neto};
 });
}
function instalarDescuento(){
 const panel=document.getElementById('nv-descuento');
 if(!panel)return;
 const forma=panel.querySelector('form'),tipo=forma.elements.tipo,valor=forma.elements.valor;
 const autorizado=()=>assignedRegister()&&['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(String(window.NAVARRO_CAJA_IDENTIDAD?.codigo?.()||localStorage.getItem('navarro360_codigo_caja_v1')||'').toUpperCase());
 function actualizar(){panel.hidden=!autorizado()||!Object.keys(cart).length;if(panel.hidden)panel.open=false}
 new MutationObserver(actualizar).observe(document.getElementById('cart-items'),{childList:true});
 new MutationObserver(actualizar).observe(document.getElementById('drawer'),{attributes:true,attributeFilter:['class']});
 window.addEventListener('storage',actualizar);actualizar();
 if(new URLSearchParams(location.search).get('probar')==='descuento-total'){
  const resumen=document.createElement('section');
  resumen.setAttribute('aria-live','polite');panel.before(resumen);
  const titulo=document.createElement('strong');titulo.textContent='Prueba de descuento sobre el total';
  const detalle=document.createElement('div');resumen.append(titulo,detalle);
  let regla=null;
  function calcular(){
   const datos=window.NAVARRO_BORRADOR_CARRITO.capture(),envio=window.NAVARRO_COBRANZA_ENTREGA.snapshot();
   const fleteArticulo=datos.rows.filter(r=>r.id==='7777000010').reduce((s,r)=>s+r.total,0);
   const productos=datos.subtotal-fleteArticulo,flete=fleteArticulo+envio.flete,base=productos+flete;
   const rebaja=regla?(regla.tipo==='porcentaje'?Math.round(base*regla.valor/10000):regla.valor):0;
   return {productos,flete,base,rebaja,total:base-rebaja};
  }
  function pintar(){
   resumen.hidden=panel.hidden;
   if(panel.hidden){regla=null;return}
   try{
    const t=calcular();
    if(t.total<0){regla=null;return pintar()}
    const filas=[['Productos',t.productos],['Flete',t.flete],['Subtotal con flete',t.base]];
    if(regla)filas.push([regla.tipo==='porcentaje'?'Descuento ('+(regla.valor/100)+'%)':'Descuento por importe',-t.rebaja]);
    filas.push(['Total a pagar',t.total]);
    detalle.replaceChildren(...filas.map(([label,n])=>{
     const linea=document.createElement('div');linea.style.cssText='display:flex;justify-content:space-between;padding:4px 0';
     const importe=document.createElement('b');importe.textContent=money(n/100);linea.append(label,importe);return linea;
    }));
    panel.querySelector('summary').textContent=regla?'Editar descuento':'Agregar descuento';
    quitar.hidden=!regla;
   }catch{detalle.textContent='Esperando datos del carrito…'}
  }
  const quitar=document.createElement('button');quitar.type='button';quitar.textContent='Quitar descuento';
  quitar.onclick=()=>{regla=null;valor.value='';panel.open=false;pintar()};forma.append(quitar);
  forma.onsubmit=e=>{
   e.preventDefault();if(!autorizado())return;
   const v=valor.value.trim().replace(',','.');
   if(!/^\d{1,8}(?:\.\d{1,2})?$/.test(v))return alert('Escribe un valor con hasta dos decimales.');
   const n=Math.round(Number(v)*100);
   if(!n||(tipo.value==='porcentaje'?n>10000:n>calcular().base))return alert('Revisa el descuento. No puede superar la cuenta.');
   regla={tipo:tipo.value,valor:n};panel.open=false;pintar();
  };
  const nota=document.createElement('small');nota.textContent='Vista de prueba. El descuento de esta vista no se envía a cobro ni a impresión.';resumen.append(nota);
  new MutationObserver(pintar).observe(document.getElementById('cart-items'),{childList:true});
  new MutationObserver(pintar).observe(panel,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('change',()=>setTimeout(pintar,0));pintar();
  return;
 }
 forma.onsubmit=e=>{
  e.preventDefault();
  if(!autorizado()){actualizar();return}
  try{
   const api=window.NAVARRO_BORRADOR_CARRITO,d=api.capture();
   const filas=d.rows.filter(r=>r.id!=='7777000010'),base=filas.reduce((n,r)=>n+r.total,0);
   if(!base)throw Error('Agrega productos al carrito.');
   const texto=valor.value.trim().replace(',','.');
   if(!/^\d{1,8}(?:\.\d{1,2})?$/.test(texto))throw Error('Escribe un valor con hasta dos decimales.');
   const n=Math.round(Number(texto)*100);
   if(tipo.value==='porcentaje'&&n>10000)throw Error('El porcentaje excede el 100%.');
   const descuento=tipo.value==='porcentaje'?Math.round(base*n/10000):n;
   const cambios=repartirDescuento(filas,descuento);
   for(const r of cambios){
    if(r.neto===r.total)continue;
    delete d.clavos[r.id];delete d.importes[r.id];
    (esClavo(r.id)?d.clavos:d.importes)[r.id]=r.neto;
   }
   const resultado=api.restore(d);
   if(!resultado.ok)throw Error(resultado.reason);
   valor.value='';panel.open=false;
   toast('Descuento aplicado: '+money(descuento/100));
  }catch(error){alert(error.message)}
 };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',instalarDescuento,{once:true});else instalarDescuento();

function cartTotalLabel(){const active=window.NAVARRO_COST_CHECKOUT_V1?.active?.();return active&&Object.entries(cart).some(([id,qty])=>!window.NAVARRO_COST_CHECKOUT_V1.preview(id,qty))?'Por confirmar':money(subtotal())}
window.NAVARRO_COST_CART_V1=Object.freeze({clearAdjustments(){if(!window.NAVARRO_COST_CHECKOUT_V1?.active?.())return false;for(const id of Object.keys(cart)){delete clavoCents[id];delete importesCents[id];}save({});renderCart();renderProducts();return true;}});
window.addEventListener('navarro:precio-compra-cambio',()=>{renderCart();if(q('#mobile-total'))q('#mobile-total').textContent=cartTotalLabel()});
function renderCart(){
 const entries=Object.entries(cart),prices=salePrices(),costMode=window.NAVARRO_COST_CHECKOUT_V1?.active?.()===true,canEdit=assignedRegister()&&!costMode;
 q('#cart-items').innerHTML=entries.length?entries.map(([id,num])=>{
 const p=dictionary.get(id),imp=importeFinal(id),total=lineAmount(id,num,prices),confirmedCost=costMode?window.NAVARRO_COST_CHECKOUT_V1?.preview?.(id,num):null;
 if(isInactive(id))return `<div class="cart-line"><strong>${esc(cartName(id))}</strong><small>Producto inhabilitado. Quítalo para continuar.</small><div class="cart-controls"><button type="button" data-remove="${esc(id)}">Eliminar</button></div></div>`;
 if(id==='00000')return `<div class="cart-line"><strong>${esc(cartName(id))}</strong><small>00 · Cantidad: 1</small><div class="cart-controls"><button type="button" data-varios-edit>✎ Importe</button><button type="button" data-remove="00000">Eliminar</button><span class="line-total">${costMode&&!confirmedCost?'Por confirmar':money(total)}</span></div></div>`;
 return `<div class="cart-line"><strong>${esc(cartName(id))}</strong><small>${esc(id)} · ${costMode?confirmedCost?'Costo unitario '+window.NAVARRO_COST_CHECKOUT_V1.exact(confirmedCost.precision):'Costo unitario por confirmar':'Precio unitario '+money(unitCents(id,prices)/100)}${!costMode&&imp>0?' · Importe solicitado: '+money(imp):''}</small><div class="cart-controls"><div class="quant"><button type="button" data-dec="${esc(id)}" aria-label="Restar una unidad">−</button><span>${formatearCantidad(num)}</span><button type="button" data-inc="${esc(id)}" aria-label="Sumar una unidad">+</button></div>${canEdit?`<button type="button" data-price-edit="${esc(id)}">✎ Precio</button>`:""}<button type="button" data-qty-edit="${esc(id)}" aria-label="Escribir cantidad">Cantidad</button>${!costMode&&permiteImporte(id)?`<button type="button" data-importe-edit="${esc(id)}" aria-label="Ingresar importe total en pesos">✎ Importe</button>`:''}<button type="button" data-remove="${esc(id)}">Eliminar</button><span class="line-total">${costMode&&!confirmedCost?'Por confirmar':money(total)}</span></div></div>`;
 }).join(''):'<div class="empty-cart"><span style="font-size:50px">🛒</span><b>Tu carrito está vacío</b><p>Busca materiales y agrega lo que necesitas.</p></div>';
 q('#cart-total').textContent=cartTotalLabel();renderOrderPreview();q('#send-whatsapp').disabled=!entries.length;q('#clear-cart').hidden=!entries.length;
}
function agregarVarios(reemplazar=false,rawOverride){
 const id='00000';
 const prices=salePrices(),unit=unitCents(id,prices);
 const actual=cart[id]?Math.round(lineAmount(id,cart[id],prices)*100):0;
 const raw=rawOverride!==undefined?rawOverride:reemplazar?window.prompt('Productos varios · Nuevo importe total en pesos',(actual/100).toFixed(2)):window.prompt('Productos varios · Importe a agregar en pesos','');
 if(raw===null)return false;
 const value=raw.trim().replace(',','.');
 if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(value)||Number(value)<=0){window.alert('Escribe un importe mayor a cero con hasta dos decimales.');return false}
 const cents=(reemplazar?0:actual)+Math.round(Number(value)*100);
 const qty=Math.round(cents/unit*1000)/1000;
 if(qty<=0||qty>9999||cents>99999999){window.alert('El importe está fuera del rango del carrito.');return false}
 try{const draft=window.NAVARRO_BORRADOR_CARRITO.capture();draft.cart[id]=qty;draft.importes[id]=cents;
 const result=window.NAVARRO_BORRADOR_CARRITO.restore(draft);if(!result.ok)throw Error(result.reason);return true}catch(e){window.alert(e.message||'No se confirmó el importe.');return false}
}
function editarClavo(id){return editarImporte(id);}
function editarImporte(id,rawOverride){
 if(!dictionary.has(id))return false;
 if(!permiteImporte(id)){window.alert('El importe personalizado de este artículo requiere una caja vinculada y un precio válido.');return false;}
 const p=dictionary.get(id);
 if(!Number.isFinite(p.price)||p.price<=0){window.alert('No es posible convertir importes porque este artículo no tiene precio base positivo.');return false;}
 const previo=cart[id]?lineAmount(id,cart[id],salePrices()):0;
 const mensaje='Importe TOTAL en pesos de '+cartName(id)+'\nPrecio unitario: '+money(unitCents(id,salePrices())/100)+'\nLa cantidad se ajustará automáticamente.';
 const entrada=rawOverride!==undefined?rawOverride:window.prompt(mensaje,previo?previo.toFixed(2):'');
 if(entrada===null)return false;
 const val=String(entrada).trim().replace(/\s/g,'').replace(/^\$/,'').replace(',','.');
 if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(val)||Number(val)<=0){window.alert('Importe inválido. Escribe pesos con máximo 2 decimales.');return false;}
 const cents=Math.round(Number(val)*100);
 if(!Number.isSafeInteger(cents)||cents<1||cents>99999999){window.alert('Importe fuera del límite.');return false;}
 const calc=cantidadDesdeImporte(id,cents/100);
 if(!calc){window.alert('No es posible convertir este importe a una cantidad válida de hasta 3 decimales.');return false;}
 // La diferencia por redondeo de centavos es aceptada por el administrador.
 // WhatsApp conserva la cantidad en hasta 3 decimales; SIFO se ajusta manualmente si hace falta.
 const draft=window.NAVARRO_BORRADOR_CARRITO.capture();draft.cart[id]=calc.cantidad;
 if(esClavo(id)){draft.clavos[id]=cents;delete draft.importes[id];}
 else {draft.importes[id]=cents;delete draft.clavos[id];}
 const result=window.NAVARRO_BORRADOR_CARRITO.restore(draft);if(!result.ok){window.alert(result.reason);return false}toast(calc.diferencia>=0.005-1e-8?'✓ '+money(cents/100)+' · Según precio base: '+money(calc.real):'✓ Importe: '+money(cents/100));
 return true;
}
function editarCantidad(id,stay=false){
 if(!dictionary.has(id))return false;
 
 const p=dictionary.get(id);
 const actual=formatearCantidad(cart[id]||1);
 const entrada=window.prompt('Cantidad de '+cartName(id)+(permiteFraccion(id)?' (ejemplos: 0.66, 0.12, 1.25):':' (solo unidades enteras):'),actual);
 if(entrada===null)return false;
 const n=leerCantidad(entrada);
 if(n===null||(!permiteFraccion(id)&&!Number.isInteger(n))){window.alert(permiteFraccion(id)?'Cantidad inválida. Escribe entre 0.001 y 9999, con hasta 3 decimales.':'Este artículo se vende por unidad completa. Escribe una cantidad entera entre 1 y 9999.');return false;}
 if(!importeCantidadValido(id,n)){window.alert('Esa cantidad genera un importe menor a un centavo. Usa Por importe o una cantidad mayor.');return false;}
 cart[id]=n;delete clavoCents[id];delete importesCents[id];const ok=save();renderCart();if(id==='00000'||localAltaCatalog.has(id)||!paintMenuQuantity(id))renderProducts(true);if(ok)toast('✓ Cantidad actualizada: '+formatearCantidad(n));
 return ok;
}
function change(id,amount,stay=false,skipProducts=false){
 if(id==='00000'&&amount>0)return agregarVarios();
 if(!dictionary.has(id))return;
 if(amount>0&&isInactive(id)){toast('Este producto ya no se ofrece.');return false;}
 const before=cart[id]||0;
 const n=Math.max(0,Math.round((before+amount)*1000)/1000);
 if(n>9999){toast('Máximo 9,999 unidades. No se modificó el carrito.');return false;}
 if(n===before)return false;
 if(n&&!importeCantidadValido(id,n)){toast('Esa cantidad genera un importe menor a un centavo. Usa Por importe.');return false;}
 delete clavoCents[id];delete importesCents[id];
 if(n)cart[id]=n;else delete cart[id];
 const ok=save();renderCart();if(!skipProducts&&(id==='00000'||localAltaCatalog.has(id)||!paintMenuQuantity(id)))renderProducts(true);return ok;
}


/* NAVARRO 360 V66: puente seguro del carrito real, sin recargar.
   No modifica precios, búsqueda, escáner, WhatsApp ni SIFO. */
window.NAVARRO_CARRITO_EN_VIVO_V66=Object.freeze({
 version:66,
 snapshot:()=>({...cart}),
 canFractional:permiteFraccion,
 replace:function(entrada){
  if(Object.keys(pendingExtraCart).length||!entrada||typeof entrada!=='object'||Array.isArray(entrada))
   return {ok:false,reason:'Carrito inválido'};
  const nuevo={};
  for(const [id,valor] of Object.entries(entrada)){
   if(!dictionary.has(id)||isInactive(id)&&valor>(cart[id]||0)||typeof valor!=='number'||!Number.isFinite(valor)||
      valor<=0||valor>9999||
      Math.abs(valor*1000-Math.round(valor*1000))>1e-7||
      (!permiteFraccion(id)&&id!=='00000'&&!Number.isInteger(valor)))
     return {ok:false,reason:'Cantidad o presentación inválida para el código '+id};
   if((cart[id]||0)!==valor&&!importeCantidadValido(id,valor))return {ok:false,reason:'La cantidad genera un importe menor a un centavo para '+id+'. Usa Por importe.'};
   nuevo[id]=Math.round(valor*1000)/1000;
  }
  const anterior=cart,clavosAnteriores=clavoCents,importesAnteriores=importesCents;
  const clavosNuevos={...clavoCents},importesNuevos={...importesCents};
  for(const id of new Set([...Object.keys(cart),...Object.keys(nuevo)])){
   if((cart[id]||0)!==(nuevo[id]||0)){
    delete clavosNuevos[id];
    delete importesNuevos[id];
   }
  }
  try{
   cart=nuevo;clavoCents=clavosNuevos;importesCents=importesNuevos;
   if(!save())throw Error('No se confirmó el almacenamiento');
   const guardado=JSON.parse(localStorage.getItem('navarro_cart_v1')||'{}');
   const claves=Object.keys(nuevo);
   if(!guardado||Object.keys(guardado).length!==claves.length||
      claves.some(id=>guardado[id]!==nuevo[id]))throw Error('No se pudo guardar el carrito');
   renderCart();renderProducts();
   return {ok:true,items:claves.length};
  }catch(error){
   cart=anterior;clavoCents=clavosAnteriores;importesCents=importesAnteriores;
   try{save();renderCart();renderProducts()}catch(_){}
   return {ok:false,reason:'No se aplicó el cambio; el carrito anterior se conservó'};
  }
 }
});


/* V29.7: captura y recuperación de borradores con los importes reales en memoria. */
window.NAVARRO_BORRADOR_CARRITO=Object.freeze({
 capture(){
  if(!window.NAVARRO_CART_STORAGE_V3057.ok())throw Error('No se confirmó el guardado. Recarga y revisa el carrito.');
  if(Object.keys(pendingExtraCart).length)throw Error('Espera a que carguen todos los productos del carrito.');
  const blocked=Object.keys(cart).find(isInactive);
  if(blocked)throw Error('Quita del carrito el producto inhabilitado '+blocked+' antes de continuar.');
  const prices=salePrices(),rows=Object.entries(cart).map(([id,qty])=>{
   const p=dictionary.get(id),unit=unitCents(id,prices),total=Math.round(lineAmount(id,qty,prices)*100);
   if(!p||!Number.isFinite(qty)||qty<=0||qty>9999||!Number.isSafeInteger(unit)||unit<=0||!Number.isSafeInteger(total)||total<=0)throw Error('Revisa el producto '+id);
   return {id,name:p.name,qty,unit,total,special:importeFinal(id)>0};
  });
  return {cart:{...cart},clavos:{...clavoCents},importes:{...importesCents},prices:{...prices},rows,subtotal:rows.reduce((a,p)=>a+p.total,0)};
 },
 restore(d){
  const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  if(!isObj(d)||!isObj(d.cart)||Object.keys(pendingExtraCart).length)return {ok:false,reason:'Carrito no disponible'};
  const next={};
  for(const [id,qty] of Object.entries(d.cart)){
   if(!/^\d{5,30}$/.test(id)||!dictionary.has(id)||isInactive(id)&&qty>(cart[id]||0)||typeof qty!=='number'||leerCantidad(String(qty))!==qty||(!permiteFraccion(id)&&id!=='00000'&&!Number.isInteger(qty)))return {ok:false,reason:'Producto o cantidad no disponible: '+id};
   next[id]=qty;
  }
  const clean=(obj,kind)=>{
   const result={};
   if(obj==null)return result;
   if(!isObj(obj))throw Error('Importes inválidos');
   for(const [id,n] of Object.entries(obj)){
    if(!Object.hasOwn(next,id))continue;
    if(!Number.isSafeInteger(n)||n<=0||n>99999999||(kind==='clavo'&&!esClavo(id))||(kind==='importe'&&id!=='00000'&&!esImporte(id)&&!assignedRegister()))throw Error('Importe no válido para '+id);
    result[id]=n;
   }
   return result;
  };
  const prev={cart,clavoCents,importesCents,prices:salePrices()};
  try{
   const cl=clean(d.clavos,'clavo'),im=clean(d.importes,'importe'),pr=clean(d.prices,'precio');
   if(Object.keys(pr).length&&!assignedRegister())throw Error('Vincula una caja para recuperar precios editados.');
   if(next['00000']&&!im['00000'])throw Error('Falta importe de productos varios.');
   for(const [id,qty] of Object.entries(next))if(!(cl[id]||im[id])&&!importeCantidadValido(id,qty,pr))throw Error('La cantidad genera un importe menor a un centavo para '+id+'. Usa Por importe.');
   cart=next;clavoCents=cl;importesCents=im;
   if(!save(pr))throw Error('No se confirmó el almacenamiento');
   const same=(key,expected)=>{const v=JSON.parse(localStorage.getItem(key)||'{}');return Object.keys(v).length===Object.keys(expected).length&&Object.entries(expected).every(([k,n])=>v[k]===n)};
   if(!same('navarro_cart_v1',next)||!same(CLAVO_KEY,cl)||!same(IMPORTE_KEY,im)||!same(PRICE_KEY,pr))throw Error('No se confirmó el almacenamiento');
   renderCart();renderProducts();return {ok:true};
  }catch(e){
   cart=prev.cart;clavoCents=prev.clavoCents;importesCents=prev.importesCents;
   try{save(prev.prices);renderCart();renderProducts()}catch{}
   return {ok:false,reason:e.message||'No se restauró el carrito'};
  }
 }
});

/* V3079: acceso rápido, sin modificar directamente claves de almacenamiento. */
function openAmount(id,replace=false,onSuccess){
 const p=dictionary.get(id);if(!p)return false;
 if(id!=='00000'&&!permiteImporte(id))return false;
 const keypad=window.NAVARRO_TECLADO_V3079;
 if(!keypad){const ok=id==='00000'?agregarVarios(replace):editarImporte(id);if(ok)onSuccess?.();return ok}
 const initial=cart[id]&&(id!=='00000'||replace)?lineAmount(id,cart[id],salePrices()).toFixed(2):'';
 keypad.open({title:id==='00000'?(replace?'Nuevo importe total':'Importe a agregar'):'Importe total en pesos',name:cartName(id),initial,decimal:2,max:999999.99,apply:raw=>id==='00000'?agregarVarios(replace,raw):editarImporte(id,raw),onSuccess});
 return true;
}
function canBulk(id){const p=dictionary.get(id);return !!p&&!isInactive(id)&&Number.isFinite(p.price)&&p.price>0&&id!=='00000'&&!esClavo(id)&&!importeFinal(id);}
function addBulk(id,quantity){
 if(!assignedRegister())return {ok:false,reason:'Esta función es exclusiva de cajas vinculadas.'};
 if(!canBulk(id))return {ok:false,reason:'Este artículo requiere su importe o cantidad desde el carrito.'};
 if(typeof quantity!=='number'||leerCantidad(String(quantity))!==quantity)return {ok:false,reason:'Escribe una cantidad de 0.001 a 9,999, con hasta tres decimales.'};
 try{
  const draft=window.NAVARRO_BORRADOR_CARRITO.capture();
  const next=Math.round(((draft.cart[id]||0)+quantity)*1000)/1000;
  if(next>9999)return {ok:false,reason:'La cantidad total supera 9,999.'};
  draft.cart[id]=next;
  const result=window.NAVARRO_BORRADOR_CARRITO.restore(draft);
  if(result.ok){try{sessionStorage.setItem('navarro_ultimo_producto_v1',id)}catch{}}
  return result.ok?{ok:true,quantity:next}:result;
 }catch(e){return {ok:false,reason:e.message||'No se pudo agregar la cantidad.'}}
}
function counterSearch(raw){
 const term=String(raw||'').trim();if(term.length<2)return [];
 if(term==='00'||/^PRODUCTOS?\s+VARIOS$/i.test(term))return [{id:'00000',name:'PRODUCTOS VARIOS',cents:null}];
 const exact=navCodeKind(term)||/^\d+$/.test(navNumericQuery(term))?navExactMatches(term):[],prices=salePrices();
 if(exact.length)return exact.slice(0,12).map(item=>({id:item.id,name:shownName(item.name),cents:unitCents(item.id,prices)}));
 if(/^\d+$/.test(navNumericQuery(term)))return [];
 const engine=window.NAVARRO_BUSCADOR_COMPLETO;
 if(!engine||engine.total!==LIST.length||engine.genericos!==2189)return [];
 const rows=engine.searchByName(term,dictionary,()=>null,nav3296Revision).filter(x=>!isInactive(x.id));
 return (rows.length?rows:navOrderMatches(term)).slice(0,12).map(x=>({id:x.id,name:x.name,cents:unitCents(x.id,prices)}));
}
// V3101: lectura de ficha y precio efectivo; no modifica catálogo.
window.NAVARRO_COTIZAR_DATOS_V3101=Object.freeze({
 get(code){const id=canonicalCode(code),p=exactProduct(id);if(!p||id==='00000'||isInactive(id))return null;
 return {id,name:p.display||p.name,cents:unitCents(id,salePrices()),officialCents:Math.round(p.price*100),cat:p.cat,unit:({kg:'kilo',m:'metro',L:'litro'})[unidadVenta(id)]||'pieza',img:p.img||window.NAVARRO_ATLAS?.byCode?.[id]||'',photo:p.photo||'',bulk:canBulk(id),fractional:permiteFraccion(id)}}
});
window.NAVARRO_COBRO_RAPIDO_V3079=Object.freeze({canBulk,addBulk,openAmount,subtotal:()=>Math.round(subtotal()*100),count,linked:assignedRegister,search:counterSearch});
/* Escáner: no multiplica clavos, solicita importe. */
function repaintAvailability(){invalidateNameSearch();renderProducts(true);renderCart();window.dispatchEvent(new Event('navarro:catalogo-disponibilidad'));}
window.NAVARRO_CATALOGO_ACTIVO_V1=Object.freeze({known:code=>exactProduct(code),codes:()=>[...inactive].sort(),inactive:code=>isInactive(canonicalCode(code)),hasRejections:()=>rejectedInactive.size>0,markRejected(codes,revision){
 if(!Array.isArray(codes)||codes.length>100)return;
 const before=rejectedInactive.size;
 const confirmedRevision=Number.isSafeInteger(revision)&&revision>=0?revision:0;
 for(const code of codes){if(typeof code==='string'&&Object.hasOwn(cart,code)&&!['00000','7777000010'].includes(code))rejectedInactive.set(code,Math.max(rejectedInactive.get(code)||0,confirmedRevision));}
 if(rejectedInactive.size!==before)repaintAvailability();
},apply(codes,revision){
 if(!Array.isArray(codes)||codes.some(id=>typeof id!=='string'||!/^\d{5,30}$/.test(id)||['00000','7777000010'].includes(id)))return false;
 const next=new Set(codes);let changed=next.size!==inactive.size||[...next].some(code=>!inactive.has(code));inactive=next;for(const [code,blockedAt] of rejectedInactive)if(Number.isSafeInteger(revision)&&revision>=blockedAt){rejectedInactive.delete(code);changed=true;}if(changed)repaintAvailability();return true;
}});
window.NAVARRO_ESCANER_AGREGAR=function(rawCode,options){
 const code=canonicalCode(rawCode);
 if(isInactive(code))return {ok:false,reason:'Producto inhabilitado. No se agregó al carrito.'};
 if(code==='00'||code==='00000')return {ok:agregarVarios(),especial:'PRODUCTOS VARIOS'};
 if(!/^\d{5,}$/.test(code)||!dictionary.has(code))return {ok:false,reason:'Código no disponible en el catálogo'};
 if(esClavo(code))return editarClavo(code)?{ok:true,quantity:cart[code],importe:clavoImporte(code)}:{ok:false,reason:'Falta confirmar el importe de clavos'};
 const before=cart[code]||0;
 const expected=Math.round((before+1)*1000)/1000;
 if(expected>9999)return {ok:false,reason:'El siguiente escaneo superaría 9,999 unidades. No se agregó.'};
 const field=options?.field;
 const singlePaint=options?.source==='usb'&&desktopRegister()&&field===document.activeElement&&field.isConnected&&['search','search-mobile'].includes(field.id);
 const changed=change(code,1,false,singlePaint);
 try{const saved=JSON.parse(localStorage.getItem('navarro_cart_v1')||'{}');if(changed&&cart[code]===expected&&saved?.[code]===expected)return {ok:true,quantity:cart[code]}}catch(_){}
 return {ok:false,reason:'No se confirmó el guardado del carrito. Comprueba las cantidades antes de reintentar'};
};

function composeOrder(){
 if(Object.keys(cart).some(id=>localAltaCatalog.has(id)))return '';
 if(Object.keys(cart).some(isInactive))return '';
 /* Artículos nuevos se pueden pedir a un vendedor, pero no se envían como códigos
    que el bot SIFO todavía no conoce. El catálogo original conserva su formato. */
 if(Object.keys(cart).some(id=>nv23Products.has(id))){
  const rows=['Hola, quiero realizar este pedido de NAVARRO 360. Favor de confirmar disponibilidad y pago:'];
  let total=0;
  for(const [id,n] of Object.entries(cart)){
   const p=dictionary.get(id);if(!p||!Number.isFinite(n)||n<=0)return '';
   if(id!=='00000'&&!permiteFraccion(id)&&!Number.isInteger(n))return '';
   const amount=lineAmount(id,n,salePrices());total+=amount;
   rows.push(formatearCantidad(n)+' × '+p.name+' (Código '+id+') · '+money(amount));
  }
  rows.push('TOTAL ESTIMADO: '+money(total));
  rows.push('Pedido pendiente de confirmación por vendedor.');
  return rows.join('\n');
 }
 const lines=[];
 for(const [id,n] of Object.entries(cart)){
  const p=dictionary.get(id);
  if(!p||!Number.isFinite(n)||n<=0)continue;
  // Se conserva la cantidad física capturada; el ticket mantiene el importe exacto.
  if(id!=='00000'&&!permiteFraccion(id)&&!Number.isInteger(n))return '';
  let cantidad=n;
  if(permiteFraccion(id)){
   const importe=importeFinal(id);
   
   if(importe){
    const calc=cantidadDesdeImporte(id,importe);
    if(!calc)return '';
    cantidad=calc.cantidad;
   }
  }
  lines.push(formatearCantidad(cantidad)+' '+id);
 }
 return lines.join('\n');
}
function renderOrderPreview(){
 const target=q('#order-message-preview');if(!target)return;
 const msg=composeOrder();
 target.textContent=msg|| (Object.keys(cart).length?'Revisa cantidades e importes del carrito antes del envío.':'Agrega productos al carrito para preparar el mensaje.');
}
function send(){
 if(window.NAVARRO_COST_CHECKOUT_V1?.active?.()){alert('Finaliza al costo con el botón de caja después de confirmar el folio; no se enviará un pedido sin validar.');return;}
 if(!window.NAVARRO_CART_STORAGE_V3057.ok()){alert('No se confirmó el guardado. Recarga y revisa el carrito.');return;}
 const msg=composeOrder();
 if(!msg){window.alert('Revisa las cantidades e importes del carrito. Las cajas vinculadas pueden utilizar hasta tres decimales en todos los productos.');return;}
 window.open('https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');
}
async function copyOrder(){
 if(window.NAVARRO_COST_CHECKOUT_V1?.active?.()){alert('Finaliza al costo con el botón de caja.');return;}
 const msg=composeOrder();
 if(!msg){window.alert('Revisa las cantidades e importes antes de copiar el pedido.');return;}
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(msg);toast('✓ Pedido copiado');}
 catch{const t=q('#order-message-preview');q('#order-verify').open=true;renderOrderPreview();if(t){const selection=window.getSelection();const range=document.createRange();range.selectNodeContents(t);selection.removeAllRanges();selection.addRange(range);toast('Selecciona el texto para copiarlo')}}
}
/* V23: permite agregar artículos del servidor privado sin alterar ni uno del catálogo base. */
window.NAVARRO_NUEVOS_PRODUCTOS_V23=Object.freeze({
 version:23,
 contains:code=>dictionary.has(canonicalCode(code)),
 apply:rows=>{
  if(!Array.isArray(rows))return 0;
  let changed=0;
  for(const p of rows){
   if(!p||typeof p!=='object')continue;
   const id=String(p.code||''),name=String(p.name||'').trim();
   const price=officialPrices.has(id)?officialPrices.get(id)/100:Number(p.price),stock=Number(p.stock);
   if(!/^\d{5,30}$/.test(id)||name.length<3||!Number.isFinite(price)||price<=0||!Number.isFinite(stock)||stock<0)continue;
   if(dictionary.has(id)&&!nv23Products.has(id)){
    if(!localAltaCatalog.has(id))continue;
    const m=window.NAVARRO_ALTAS_LOCALES_V3310?.resueltas?.()?.find(x=>x.originalCode===id&&x.code===id);
    if(!m||String(m.name).trim().replace(/\s+/g,' ').toUpperCase()!==name.trim().replace(/\s+/g,' ').toUpperCase()||Math.round(m.price*100)!==Math.round(price*100))continue;
    localAltaCatalog.delete(id);
   }
   const currentCategory=categories.includes(p.cat)?p.cat:'Todos';
   const family=effectiveFamily(id,fichaRows.get(id)?.name||name,currentCategory);
   // Only move a verified historical designation or neutral default; keep any subsequent manual choice.
   const cat=family?.previousCategory===currentCategory&&categories.includes(family.department)?family.department:currentCategory;
   const unit=['pieza','metro','kilo','litro'].includes(p.unit)?p.unit:'pieza';
   const photo=typeof p.photo==='string'&&p.photo.length<=70000&&/^(?:data:image\/jpeg;base64,[A-Za-z0-9+/=]+|\.\/altas-publicas-v25\/img\/[a-f0-9-]+\.jpg)$/.test(p.photo)?p.photo:'';
   const row={id,name,display:name,price,cat,rawCategory:currentCategory,unit,img:'',sub:family?.family&&family.department===cat&&['Construcción','Herramientas','Pintura'].includes(cat)?family.family:(unit==='pieza'?'':'Venta por '+unit),photo,public:true,updatedAt:String(p.updatedAt||p.at||''),uid:String(p.uid||'')};
   const prior=nv23Products.get(id);
   const oldAt=Date.parse(prior?.updatedAt||''),newAt=Date.parse(row.updatedAt);
   // No sustituir una ficha más reciente por una copia retrasada de GitHub o Windows.
   if(prior&&Number.isFinite(oldAt)&&Number.isFinite(newAt)&&newAt<oldAt)continue;
   if(!prior||JSON.stringify(prior)!==JSON.stringify(row))changed++;
   nv23Products.set(id,row);
   dictionary.set(id,{id,name:fichaRows.get(id)?.name||name,originalName:name,price,unit});
   if(Object.hasOwn(pendingExtraCart,id)){cart[id]=pendingExtraCart[id];delete pendingExtraCart[id];}
   if(!publicCodes.has(id)){publicList.unshift(row);publicCodes.add(id);}
   else{const idx=publicList.findIndex(x=>x.id===id);if(idx>=0)publicList[idx]=row;}
   if(!window.NAVARRO_EXISTENCIAS)window.NAVARRO_EXISTENCIAS={};
   window.NAVARRO_EXISTENCIAS[id]=[stock,0];
  }
  if(changed){invalidateNameSearch();save();renderProducts(true);renderCart();window.dispatchEvent(new Event('navarro:catalogo-altas-v3083'));}
  return changed;
 },
 replacePublished:(rows,aliases)=>{
  if(!Array.isArray(rows)||!aliases||typeof aliases!=='object')return 0;
  const codes=new Set(rows.map(p=>String(p.code||'')));
  for(const code of Array.from(nv25PublishedCodes)){
   if(codes.has(code))continue;
   nv25PublishedCodes.delete(code);
   if(!nv23Products.has(code))continue;
   nv23Products.delete(code);
   dictionary.delete(code);publicCodes.delete(code);
   const i=publicList.findIndex(p=>p.id===code);if(i>=0)publicList.splice(i,1);
  }
  // Migrar carritos guardados tras una corrección de código nuevo.
  for(const [oldCode,newCode] of Object.entries(aliases)){
   if(!/^\d{5,30}$/.test(oldCode)||!/^\d{5,30}$/.test(newCode)||oldCode===newCode)continue;
   const qty=cart[oldCode]??pendingExtraCart[oldCode];
   if(qty&&Number.isFinite(qty)&&qty>0){
    if(dictionary.has(oldCode))delete cart[oldCode];else delete pendingExtraCart[oldCode];
    pendingExtraCart[newCode]=(pendingExtraCart[newCode]||0)+qty;
    if(pendingExtraCart[newCode]>9999)pendingExtraCart[newCode]=9999;
   }
  }
  for(const p of rows)nv25PublishedCodes.add(String(p.code||''));
  invalidateNameSearch();
  const added=window.NAVARRO_NUEVOS_PRODUCTOS_V23.apply(rows);
  save();renderProducts(true);renderCart();
  return added;
 },
 migrate:(oldCode,newCode)=>{
  const oldId=String(oldCode),newId=String(newCode);
  if(!nv23Products.has(oldId)||!nv23Products.has(newId)||oldId===newId)return false;
  const qty=cart[oldId]??pendingExtraCart[oldId]??0;
  if(qty>0)cart[newId]=Math.min(9999,Number((Number(cart[newId]||0)+qty).toFixed(3)));
  delete cart[oldId];delete pendingExtraCart[oldId];
  invalidateNameSearch();nv23Products.delete(oldId);dictionary.delete(oldId);publicCodes.delete(oldId);
  const i=publicList.findIndex(p=>p.id===oldId);if(i>=0)publicList.splice(i,1);
  save();renderProducts();renderCart();return true;
 },
 // V3318: lista de altas definitivas para revisar fotografías; no expone costos ni cambia el catálogo.
 listaParaFotos:()=>Array.from(nv23Products,([id,p])=>[id,p.name]).filter(([id])=>dictionary.has(id)&&!localAltaCatalog.has(id)&&!isInactive(id)),
 get:code=>{const p=nv23Products.get(String(code));return p?{...p}:null},
 remove:code=>{
  const id=String(code);if(!nv23Products.has(id))return false;
  invalidateNameSearch();nv23Products.delete(id);dictionary.delete(id);publicCodes.delete(id);
  const i=publicList.findIndex(p=>p.id===id);if(i>=0)publicList.splice(i,1);
  delete cart[id];delete pendingExtraCart[id];
  save();renderProducts();renderCart();return true;
 }
});
window.NAVARRO_ALTAS_CONSULTA_V3082=Object.freeze({
 get(code){const x=dictionary.get(canonicalCode(code));return x?{id:x.id,name:x.name,cents:Math.round(x.price*100),unit:x.unit||'pieza'}:null},
 similar(raw){
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ').trim();
  const term=norm(raw);if(term.length<3)return [];
  const words=term.split(' ').filter(x=>x.length>=2);if(!words.length)return [];
  const out=[];for(const x of dictionary.values()){if(x.id==='00000')continue;const n=norm(x.name),exact=n===term;if(exact||n.includes(term)||words.every(w=>n.includes(w)))out.push({id:x.id,name:x.name,cents:Math.round(x.price*100),unit:x.unit||'pieza',exact})}
  return out.sort((a,b)=>Number(b.exact)-Number(a.exact)||a.name.length-b.name.length||a.name.localeCompare(b.name,'es')).slice(0,8);
 }
});
window.NAVARRO_NOMBRE_VISIBLE_V3343=id=>cartName(canonicalCode(id));
window.NAVARRO_PRECIOS_CATALOGO=Object.freeze({
 get:id=>{const p=dictionary.get(canonicalCode(id));return p?{id:p.id,name:p.name,cents:Math.round(p.price*100)}:null},
 apply(rows){
  let changed=false;const raw=new Map(LIST.map(p=>[String(p[0]),p]));const featured=new Map(publicList.map(p=>[p.id,p]));
  for(const [id,cents] of rows){
   officialPrices.set(id,cents);
   const p=dictionary.get(id);if(!p||Math.round(p.price*100)===cents)continue;
   p.price=cents/100;if(raw.has(id))raw.get(id)[2]=p.price;if(featured.has(id))featured.get(id).price=p.price;if(nv23Products.has(id))nv23Products.get(id).price=p.price;changed=true;
  }
  if(changed){deptEpoch++;invalidateNameSearch();renderProducts(true);renderCart();}
 }
});
window.NAVARRO_FICHAS_CATALOGO_V3095=Object.freeze({
 get(code){const id=canonicalCode(code),item=dictionary.get(id);if(!item)return null;return {id,name:fichaName(id,displayNames[id]||item.name),barcode:fichaBarcode(id),version:fichaRows.get(id)?.version||0}},
 resolve:canonicalCode,
 apply(rows){
  const next=new Map(),aliases=new Map();
  for(const r of rows){next.set(r.id,r);for(const code of r.aliases){if(dictionary.has(code)&&code!==r.id)throw Error('Código en conflicto con catálogo: '+code);aliases.set(code,r.id)}}
  // No crear productos ni cambiar la clave, foto, stock o precio.
  for(const [id] of fichaRows){const item=dictionary.get(id);if(item&&Object.hasOwn(item,'originalName'))item.name=item.originalName;}
  fichaRows=next;fichaAliases=aliases;applyFichaNames();invalidateNameSearch();
  renderProducts(true);renderCart();window.dispatchEvent(new Event('navarro:catalogo-altas-v3083'));return true;
 }
});
// A transport notification is emitted for every HTTP response; it is not a catalogue edit.
let nav3296Register=assignedRegister(),nav3296Queued=false;
function nav3296CatalogChanged(){
 deptEpoch++;invalidateNameSearch();
 if(nav3296Queued)return;
 nav3296Queued=true;
 requestAnimationFrame(()=>{
  nav3296Queued=false;
  if(!search.trim()&&['Construcción','Herramientas'].includes(category))renderFilters();
  renderProducts(true);
  window.dispatchEvent(new Event('navarro:catalogo-v3296-listo'));
 });
}
for(const evt of ['navarro:familias-catalogo','navarro:catalogo-altas-v3083','navarro:catalogo-disponibilidad'])window.addEventListener(evt,nav3296CatalogChanged);
function nav3296RegisterChanged(){
 const now=assignedRegister();if(now===nav3296Register)return;
 nav3296Register=now;
 // Permission changes are immediate. Never keep a linked-box view on unlink.
 deptEpoch++;renderProducts(true);
 window.dispatchEvent(new Event('navarro:catalogo-v3296-listo'));
}
for(const evt of ['navarro:puente-estado','storage','pageshow','navarro:stock-refresh'])window.addEventListener(evt,nav3296RegisterChanged);

/* Vista complementaria. No reemplaza los submenús ni la búsqueda general. */
function mountCompleteFamilies(){
 const tabs=q('#filters');if(!tabs)return;
 const wrapper=document.createElement('section');wrapper.className='nv-familias-v3287';
 const open=document.createElement('button');open.type='button';open.className='subfilter';
 const detail=document.createElement('div');detail.id='nv-familias-listado-v3287';detail.hidden=true;
 const select=document.createElement('select');select.setAttribute('aria-label','Subfamilia');
 const meta=document.createElement('p');meta.setAttribute('role','status');
 const list=document.createElement('ul');const more=document.createElement('button');more.type='button';more.textContent='Mostrar 48 más';
 const close=document.createElement('button');close.type='button';close.textContent='Cerrar listado';
 detail.append(select,meta,list,more,close);wrapper.append(open,detail);tabs.after(wrapper);
 const locale=new Intl.Collator('es',{numeric:true});
 const areas=new Set(['Construcción','Plomería','Electricidad','Herramientas','Pintura','Jardinería','Fijaciones','Baños','Herrajes','Todos']);
 const normalizeDept=raw=>({Materiales:'Construcción',Tornillería:'Fijaciones'})[raw]||raw;
 const visibleDept=d=>d==='Construcción'?'Materiales':d;
 let current=normalizeDept(tabs.querySelector('[data-cat].active')?.dataset.cat||'Todos'),limit=48,all=[];
 function hide(){detail.hidden=true;open.setAttribute('aria-expanded','false');}
 function populate(){
  const privileged=assignedRegister();
  const seen=new Set(),data=[];
  for(const api of [window.NAVARRO_FAMILIAS_ALTA_V1,window.NAVARRO_FAMILIAS_BASE_V1]){
   for(const id of api?.ids?.(current)||[]){
    if(seen.has(id)||isInactive(id))continue;
    const p=dictionary.get(id),tag=p&&api.get(id,p.name);
    if(!tag||(!privileged&&tag.exactOnly&&window.NAVARRO_BUSCADOR_GENERICO?.isApproved?.(id,p.name)!==true))continue;
    seen.add(id);data.push({id,family:tag.family||'Sin subfamilia confirmada',name:fichaName(id,p.name)});
   }
  }
  // Only post-snapshot altas infer classification; never use this for base or reviewed unknowns.
  for(const [id,p] of nv23Products){
   if(seen.has(id)||isInactive(id))continue;
   const tag=effectiveFamily(id,dictionary.get(id)?.name||p.name);
   if(!tag?.dynamic||tag.department!==current)continue;
   seen.add(id);data.push({id,family:tag.family||'Sin subfamilia confirmada',name:fichaName(id,p.name)});
  }
  data.sort((a,b)=>locale.compare(a.name,b.name)||a.id.localeCompare(b.id));
  all=data;
  const previous=select.value;
  select.replaceChildren(new Option('Todas las subfamilias',''),...[...new Set(all.map(x=>x.family))].sort((a,b)=>a.localeCompare(b,'es')).map(f=>new Option(f,f)));
  if([...select.options].some(opt=>opt.value===previous))select.value=previous;
 }
 function draw(){
  const found=select.value?all.filter(x=>x.family===select.value):all;
  list.replaceChildren();
  for(const r of found.slice(0,limit)){
   const li=document.createElement('li'),button=document.createElement('button');button.type='button';
   button.textContent=r.name+' · '+r.id;button.dataset.nvFamiliaCodigo=r.id;
   li.append(button);list.append(li);
  }
  meta.textContent=found.length?'Mostrando '+Math.min(found.length,limit)+' de '+found.length:(!window.NAVARRO_FAMILIAS_BASE_V1?'Cargando familias…':'No hay artículos visibles en esta subfamilia.');
  more.hidden=found.length<=limit;
 }
 function caption(){
  open.hidden=!assignedRegister()||!areas.has(current);
  if(open.hidden)hide();
  open.textContent=current==='Todos'?'Ver artículos sin menú propio':'Ver todos en '+visibleDept(current);
  open.setAttribute('aria-controls',detail.id);
 }
 tabs.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-cat]');if(!button)return;
  current=normalizeDept(button.dataset.cat);hide();select.replaceChildren();limit=48;caption();
 },true);
 open.addEventListener('click',()=>{if(!assignedRegister())return;if(!detail.hidden){hide();return}limit=48;populate();draw();detail.hidden=false;open.setAttribute('aria-expanded','true');});
 close.addEventListener('click',hide);
 select.addEventListener('change',()=>{limit=48;draw();});
 more.addEventListener('click',()=>{limit+=48;draw();});
 list.addEventListener('click',event=>{
  const id=event.target.closest?.('[data-nv-familia-codigo]')?.dataset.nvFamiliaCodigo;
  if(!id||isInactive(id))return;
  hide();syncSearchField(id);
  const card=q('#products')?.querySelector('article[data-card="'+id+'"]');
  if(card){card.scrollIntoView({block:'nearest'});focusWithoutScroll(card);}
 });
 for(const field of [q('#search'),q('#search-mobile')])field?.addEventListener('input',()=>{if(field.value.trim())hide();});
 window.addEventListener('navarro:catalogo-v3296-listo',()=>{caption();if(!detail.hidden){populate();draw();}});
 caption();hide();
}

q('#year').textContent=new Date().getFullYear();renderFilters();renderProducts();save();mountCompleteFamilies();mountMobileCatalogTools();
// V3107B: la ficha exacta se verifica al renderizar; sin observador permanente de tarjetas.
// Elegir una sección es navegación: no aplicar la consulta anterior a esa sección.
function browseCatalog(nextCategory,nextSubcategory='Todos'){
 scanCardCode=selectedCardCode='';
 category=nextCategory;subcat=nextSubcategory;
 renderFilters();
 const field=[q('#search'),q('#search-mobile')].find(el=>el?.getClientRects().length);
 if(search&&field){field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));}
 else syncSearchField('');
}
q('#filters').addEventListener('click',e=>{const btn=e.target.closest('[data-cat]');if(btn)browseCatalog(btn.dataset.cat)});
q('#subfilters').addEventListener('click',e=>{const btn=e.target.closest('[data-sub]');if(btn)browseCatalog(category,btn.dataset.sub)});
q('#nv3258-materiales')?.addEventListener('click',()=>{
 browseCatalog('Construcción');
 const section=q('#filters [data-cat="Construcción"]');
 focusWithoutScroll(section);
 section?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
});
// Al entrar a otro control de la página, soltar la ficha sin tocar el carrito.
function dismissPreviewOnNavigation(event){
 if(!selectedCardCode&&!scanCardCode)return;
 const control=event.target?.closest?.('button,a[href],summary,[role=button],[role=menuitem],[role=tab]');
 if(!control||control.matches('#nv3258-materiales,#nv3092-dismiss,#search-more')||
  control.closest('#filters,#subfilters,#products,#nv61-sugerencias,.search-wrap,.mobile-search-wrap,dialog,[role=dialog],#drawer'))return;
 const priorSelection=selectedCardCode,priorScan=scanCardCode;
 // Dejar que el botón original abra su sección primero.
 setTimeout(()=>{
  if(priorSelection!==selectedCardCode||priorScan!==scanCardCode||search.trim())return;
  scanCardCode=selectedCardCode='';
  renderProducts();
 },0);
}
document.addEventListener('click',dismissPreviewOnNavigation,true);
// V3074: ambas barras comparten texto y botón de borrado, independiente del carrito.
function syncSearchField(value,fromInput=false){
 cancelNumericPreview();
 if(String(value).trim())scanCardCode=selectedCardCode='';
 nameLimit=pageSize();search=value;
 for(const id of ['search','search-mobile']){const field=document.getElementById(id);if(field&&field.value!==value)field.value=value;}
 for(const id of ['clear-search','clear-search-mobile']){const button=document.getElementById(id);if(button){button.hidden=!value;button.style.display=value?'inline-flex':'none';}}
 // Solo la vista previa de escritura manual espera a que termine el número. ENTER del lector no espera.
 if(fromInput&&desktopRegister()&&/^\d{1,20}$/.test(String(value).trim())){
  q('#catalogo')?.classList.add('nv3107c-entrada-numerica');
  numericPreviewTimer=setTimeout(()=>{if(search===value)renderProducts();else cancelNumericPreview()},220);
  return;
 }
 renderProducts(true);
}
function desktopRegister(){return assignedRegister()&&matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)').matches}
function nextProductField(preferred){
 if(!desktopRegister()||document.hidden||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true)return null;
 if(document.querySelector('dialog[open],.nv3079-modal,#nav-cart-quantity-overlay:not([hidden])'))return null;
 const drawer=q('#drawer'),modalCart=drawer?.classList.contains('open')&&!cartDocked;
 const available=el=>{
  if(!el||!el.isConnected||el.disabled||!el.getClientRects().length)return false;
  if(el.readOnly)window.NAVARRO_REANUDAR_BUSQUEDA_V3090?.(el);
  return !el.readOnly;
 };
 if(modalCart)return null; // En PC F2 cierra el cajón temporal y vuelve al buscador principal.
 if(preferred&&['search','search-mobile'].includes(preferred.id)&&available(preferred))return preferred;
 return [q('#search'),q('#search-mobile')].find(available)||null;
}
// V3091: desplazamiento explícito que no deja el cursor bajo la cabecera fija.
function revealSearchField(field,force=false){
 const inCart=field.id==='nv3080-cart-search';
 const head=document.querySelector(inCart?'#drawer > .drawer-head':'.header');
 const r=field.getBoundingClientRect(),headerRect=head?.getBoundingClientRect();
 const top=headerRect&&headerRect.top<=1?Math.max(0,headerRect.bottom):0;
 const bottom=window.visualViewport?.height||innerHeight;
 if(force||r.top<top+12||r.bottom>bottom-12){
  field.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 }
}
function readyForNextProduct(preferred){
 const field=nextProductField(preferred);if(!field)return false;
 field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));
 focusWithoutScroll(field);
 try{field.setSelectionRange(0,0)}catch{}
 if(document.activeElement===field)revealSearchField(field);
 return document.activeElement===field;
}
function focusProductSearch(preferred){
 const field=nextProductField(preferred);if(!field)return false;
 // F2 siempre coloca la barra en una zona visible, aun si estaba detrás de la cabecera.
 revealSearchField(field,true);
 focusWithoutScroll(field);try{field.select()}catch{}
 if(document.activeElement===field)revealSearchField(field);
 return document.activeElement===field&&!field.readOnly;
}
// La ficha seleccionada es independiente de la consulta y del último escaneo.
function keepSelectedCard(id,preferred,keyboard=false){
 if(!search.trim()||!assignedRegister()||!dictionary.has(id)||id==='00000'||isInactive(id))return false;
 selectedCardCode=id;
 const field=preferred&&['search','search-mobile'].includes(preferred.id)?preferred:null;
 if(!keyboard&&desktopRegister()&&readyForNextProduct(field))return true;
 const input=field||[q('#search'),q('#search-mobile')].find(el=>el?.getClientRects().length);
 if(input){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}else syncSearchField('');
 if(keyboard)focusWithoutScroll(q('#products').firstElementChild);
 if(mobileResultsMedia.matches){
  // Before relayout, keep the result at the top of the viewport without reopening the keyboard.
  if(document.activeElement===q('#search-mobile')||(mobileResultsMedia.matches&&document.activeElement===q('#search')))document.activeElement.blur();
  revealMobileAfterSearch();
 }
 return true;
}
window.NAVARRO_CURSOR_CAJA_V3089=Object.freeze({activo:desktopRegister,preparar:readyForNextProduct,enfocar:focusProductSearch,fijarFicha:keepSelectedCard});
// Ficha real del último código reconocido: no se añade desde este módulo.
function registerScanCard(code,field){
 code=String(code||'');if(!desktopRegister()||!dictionary.has(code)||code==='00000')return false;
 lastScanCode=code;
 if(field?.id!=='nv3080-cart-search'){
  selectedCardCode='';scanCardCode=code;
 }
 return true;
}
function completeScanCard(code,field){
 if(!registerScanCard(code,field))return false;
 if(field?.id==='nv3080-cart-search')return false;
 // La consulta vacía y el código confirmado se cambian juntos, sin mostrar destacados.
 syncSearchField('');
 enforceExactScanCards();
 return q('#products').dataset.nv3094Exact===code&&!!q('#products').querySelector('article[data-card="'+code+'"]');
}
function revealScanCard(field){
 if(!field||field.id==='nv3080-cart-search'||document.activeElement!==field)return false;
 const preview=scanPreview();if(!preview)return false;
 const host=q('#products');
 if(host.dataset.nv3094Exact!==preview.id||!host.querySelector('article[data-card="'+preview.id+'"]'))renderProducts();
 prioritizeScanCard(true);
 enforceExactScanCards();
 const card=host.querySelector('article[data-card="'+preview.id+'"]');if(!card)return false;
 const r=card.getBoundingClientRect(),head=q('.header')?.getBoundingClientRect(),top=head&&head.top<=1?Math.max(0,head.bottom):0;
 const bottom=window.visualViewport?.height||innerHeight;
 if(r.top<top+8||r.bottom>bottom-12||field.getBoundingClientRect().top<top+8||field.getBoundingClientRect().bottom>bottom-12){
  const wrap=field.closest('.search-wrap')||field,old=wrap.style.scrollMarginTop;
  wrap.style.scrollMarginTop=(top+14)+'px';
  try{wrap.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'})}finally{wrap.style.scrollMarginTop=old}
 }
 return true;
}
function openLastScanCard(){
 if(!desktopRegister()||!lastScanCode||!dictionary.has(lastScanCode)||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true)return false;
 if(document.querySelector('dialog[open],.nv3079-modal,#nav-cart-quantity-overlay:not([hidden])'))return false;
 if(q('#drawer')?.classList.contains('open')&&!cartDocked)closeCart();
 const f=nextProductField(q('#search'));if(!f)return false;
 selectedCardCode='';scanCardCode=lastScanCode;
 f.value='';f.dispatchEvent(new Event('input',{bubbles:true}));
 focusWithoutScroll(f);revealScanCard(f);return true;
}
window.NAVARRO_FICHA_ESCANEO_V3092=Object.freeze({registrar:registerScanCard,completar:completeScanCard,mostrar:revealScanCard,verUltimo:openLastScanCard,ultimo:()=>desktopRegister()?lastScanCode:''});
q('#nv3092-dismiss')?.addEventListener('click',()=>{
 scanCardCode=selectedCardCode='';
 if(mobileResultsMedia.matches&&q('#nv3275-mobile-results')?.hidden===false){
  syncSearchField('');
  mobileSearchWrap()?.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
  return;
 }
 renderProducts();focusProductSearch(q('#search'));
});
// Consultar una ficha confirmada sin registrarla como venta ni simular una lectura USB.
window.NAVARRO_ALTA_CARRITO_V3311=Object.freeze({
 dependencia:id=>localAltaCatalog.has(String(id))?window.NAVARRO_ALTAS_LOCALES_V3310?.dependencia?.(String(id))||null:null,
 esLocal:id=>localAltaCatalog.has(String(id)),
 contiene:()=>Object.keys(cart).some(id=>localAltaCatalog.has(id)),
});
window.NAVARRO_MOSTRAR_ALTA_LOCAL_V3310=(code,name)=>{
 const row=(window.NAVARRO_ALTAS_LOCALES_V3310?.fichas?.()||[]).find(x=>x.code===code||x.originalCode===code);
 if(!row)return false;
 scanCardCode=selectedCardCode='';syncSearchField(row.needsReserve?row.name:row.code);
 const card=q('#products article[data-local-card="'+row.id+'"]');
 if(!card)return false;
 if(mobileResultsMedia.matches)revealMobileAfterSearch();else card.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 return true;
};
window.NAVARRO_MOSTRAR_ALTA_V3096=code=>{
 const id=canonicalCode(code);if(!dictionary.has(id)||id==='00000')return false;
 if(q('#drawer')?.classList.contains('open')&&!cartDocked)closeCart();
 scanCardCode='';syncSearchField(id);
 const card=q('#products article[data-card="'+id+'"]');
 if(!card)return false;
 if(mobileResultsMedia.matches)revealMobileAfterSearch();
 else card.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 return true;
};
function clearSearchField(input){
 selectedCardCode='';
 input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));focusWithoutScroll(input);
}
for(const field of [q('#search'),q('#search-mobile')]){
 field.addEventListener('input',e=>{
  syncSearchField(e.target.value,true);
  if(e.target.value.trim())revealMobileAfterSearch();
 });
 field.addEventListener('keyup',e=>{
  if(!mobileResultsMedia.matches||e.key!=='Enter'||e.isComposing||q('#nv3275-mobile-results')?.dataset.cards!=='yes')return;
  e.target.blur();revealMobileAfterSearch();
 });
}
q('#clear-search').addEventListener('click',()=>clearSearchField(q('#search')));
q('#clear-search-mobile')?.addEventListener('click',()=>clearSearchField(q('#search-mobile')));
function showMoreProducts(){nameLimit=Math.max(nameLimit,search.trim()?200:0)+pageSize();renderProducts()}
q('#search-more').addEventListener('click',showMoreProducts);
if(typeof IntersectionObserver==='function'){
 const more=q('#search-more-wrap');
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)&&search.trim()&&!more.hidden&&nameMatches>Math.max(nameLimit,200)){
   showMoreProducts();
  }
 },{rootMargin:'200px'});
 observer.observe(more);
}
function requestedFromSearch(){
 return window.NAVARRO_CANTIDAD_BUSQUEDA_V3351?.parse(search)?nameSearchSnapshot(search):null;
}
function addRequestedQuantity(id,keyboard=false){
 const request=requestedFromSearch(),qty=request?.requestedQuantity||0;
 if(!qty)return false;
 if(!request.rows.some(p=>p.id===id)){toast('La búsqueda cambió. Elige de nuevo el producto.');return true;}
 const result=window.NAVARRO_CANTIDAD_BUSQUEDA_V3351?.add(id,qty);
 if(!result?.ok){toast(result?.reason||'No se confirmó la cantidad. Revisa la ficha.');return true;}
 keepSelectedCard(id,null,keyboard);
 return true;
}
q('#products').addEventListener('click',e=>{
 const local=e.target.closest('[data-local-card]');
 if(local){
  const id=local.dataset.localCode,record=localAltaCatalog.get(id);
  if(!record||record.conflict||!dictionary.has(id))return;
  const b=e.target.closest('button');
  if(b?.dataset.dec)change(id,-1);else if(b?.dataset.qtyEdit)editarCantidad(id);else change(id,1);
  return;
 }
 const card=e.target.closest('[data-card]');
 if(!card||!dictionary.has(card.dataset.card))return;
 const id=card.dataset.card;
 if(id==='00000'){openAmount('00000',false,()=>readyForNextProduct());return;}
 const btn=e.target.closest('button');
 if(btn){
  if(btn.dataset.nv3351Qty){e.preventDefault();e.stopPropagation();if(btn.dataset.nv3351Qty===id)addRequestedQuantity(id);return;}
  if(btn.dataset.nv3299Disable){e.preventDefault();e.stopPropagation();if(btn.dataset.nv3299Disable===id)window.NAVARRO_INHABILITAR_V1?.quick(id);return;}
  if(btn.dataset.importeEdit)openAmount(btn.dataset.importeEdit,false,()=>keepSelectedCard(id));
  else if(btn.dataset.inc&&change(btn.dataset.inc,1,true))keepSelectedCard(id);
  else if(btn.dataset.dec&&(cart[btn.dataset.dec]||0)>0)change(btn.dataset.dec,-1,true);
  else if(btn.dataset.qtyEdit&&editarCantidad(btn.dataset.qtyEdit,true))keepSelectedCard(id);
  return;
 }
 if(e.target.closest('a,input,select,textarea,label,summary,[contenteditable="true"]'))return;
 if(requestedFromSearch()?.requestedQuantity&&addRequestedQuantity(id))return;
 if(change(id,1,true))keepSelectedCard(id);
});
q('#products').addEventListener('keydown',e=>{
 const local=e.target.closest?.('[data-local-card]');if(local&&['Enter',' '].includes(e.key)&&!e.target.closest('button')){e.preventDefault();local.click();return;}
 if(e.repeat||(e.key!=='Enter'&&e.key!==' '))return;
 const card=e.target.closest('[data-card]');if(!card||card!==e.target)return;
 e.preventDefault();
 if(card.dataset.card==='00000'){if(agregarVarios())readyForNextProduct();return;}
 if(requestedFromSearch()?.requestedQuantity&&addRequestedQuantity(card.dataset.card,true))return;
 if(change(card.dataset.card,1,true))keepSelectedCard(card.dataset.card,null,true);
});
q('#cart-items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-varios-edit')){openAmount('00000',true);return;}if(b.dataset.priceEdit){editSalePrice(b.dataset.priceEdit);return;}if(b.dataset.importeEdit){openAmount(b.dataset.importeEdit);return;}if(b.dataset.remove){const id=b.dataset.remove;delete cart[id];delete clavoCents[id];delete importesCents[id];save();renderCart();renderProducts();return;}if(b.dataset.inc)change(b.dataset.inc,1);if(b.dataset.dec)change(b.dataset.dec,-1);if(b.dataset.qtyEdit)editarCantidad(b.dataset.qtyEdit)});
q('#mobile-cart-open').onclick=openCart;q('#mobile-whatsapp').onclick=()=>{if(count()>0)send();else window.open('https://wa.me/'+WHATSAPP,'_blank','noopener,noreferrer')};q('#cart-top').onclick=openCart;q('#floating-cart').onclick=openCart;q('#cart-close').onclick=closeCart;q('#overlay').onclick=closeCart;
const menuToggle=q('#mobile-nav-toggle'),menuPanel=q('#mobile-menu-panel');if(menuToggle&&menuPanel){menuToggle.addEventListener('click',()=>{const expanded=menuToggle.getAttribute('aria-expanded')==='true';menuPanel.hidden=expanded;menuToggle.setAttribute('aria-expanded',String(!expanded))});menuPanel.addEventListener('click',e=>{if(e.target.closest('a')){menuPanel.hidden=true;menuToggle.setAttribute('aria-expanded','false')}})}
q('#send-whatsapp').onclick=send;q('#copy-order').onclick=copyOrder;q('#clear-cart').onclick=()=>{cart={};pendingExtraCart={};clavoCents={};importesCents={};save({});renderCart();renderProducts()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!cartDocked&&q('#drawer').classList.contains('open'))closeCart()});
window.addEventListener('load',()=>{if(nameSearchWaiting)renderProducts();if(document.activeElement===document.body&&!q('#search')?.value&&!q('#search-mobile')?.value&&!q('#drawer')?.classList.contains('open'))readyForNextProduct()},{once:true});
})();

