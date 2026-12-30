/* NAVARRO 360 V3080 — funciones de mostrador, sin cambiar el cierre de venta. */
(function(){
'use strict';
const $=id=>document.getElementById(id),api=()=>window.NAVARRO_COBRO_RAPIDO_V3079,draft=()=>window.NAVARRO_BORRADOR_CARRITO;
const allowed=()=>api()?.linked?.()===true;
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
const el=(tag,txt,parent)=>{const e=document.createElement(tag);if(txt!==null)e.textContent=txt;if(parent)parent.append(e);return e};
const button=(label,parent,fn)=>{const b=el('button',label,parent);b.type='button';b.addEventListener('click',fn);return b};
const readDraft=()=>{try{return allowed()?draft()?.capture():null}catch{return null}};
const sig=d=>JSON.stringify([d.cart,d.clavos,d.importes,d.prices,d.rows]);
function parseLine(line){
 const s=String(line).trim().replace(/^[-•]\s*/,'');const m=s.match(/^(\d{1,4})\s*(?:[x×]\s*|\s+)(.+)$/i);
 return m?{qty:Number(m[1]),query:m[2].trim()}:{qty:1,query:s};
}
function safeUndo(previous,current,expected){return !!(previous&&current&&expected&&sig(current)===expected)}
window.NAVARRO_MOSTRADOR_V3080=Object.freeze({parseLine,safeUndo});
function init(){
 const drawer=$('drawer'),items=$('cart-items'),products=$('products');if(!drawer||!items||!products)return;
 const css=el('style',null,document.head);css.textContent=
 '#nv3080-tools[hidden],#nv3080-undo[hidden],#nv3080-side[hidden],#nv3080-counter-toggle[hidden],#nv3080-list-tool[hidden]{display:none!important}#nv3080-tools{padding:10px 18px;border-bottom:1px solid #d6e4da;background:#f6faf7;color:#19472e;font:14px system-ui}#nv3080-tools .nv3080-field{display:flex;gap:6px}#nv3080-tools input,#nv3080-list-tool textarea{flex:1;min-width:0;width:100%;box-sizing:border-box;padding:10px;border:1px solid #a7c4b0;border-radius:8px;font:16px system-ui;background:white;color:#153f29}#nv3080-tools button,#nv3080-side button,#nv3080-counter-toggle,#nv3080-list-tool button{border:1px solid #b6d0bf;background:#e8f3eb;color:#205e40;border-radius:8px;min-height:42px;padding:8px;font:750 13px system-ui;cursor:pointer}#nv3080-tools .nv3080-primary,#nv3080-side .nv3080-primary{background:#205e40;color:#fff}#nv3080-results .nv3080-row,#nv3080-list-tool .nv3080-row{display:flex;align-items:center;gap:7px;padding:7px 0;border-bottom:1px solid #d5e3da}#nv3080-results .nv3080-row span,#nv3080-list-tool .nv3080-row span{flex:1;min-width:0;overflow-wrap:anywhere;font:700 13px/1.35 system-ui}#nv3080-results small,#nv3080-list-tool small{display:block;font-weight:500;color:#50675a;margin-top:4px}#nv3080-recent{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#nv3080-recent button{min-height:36px;font-size:12px;text-align:left}#nv3080-feedback{margin:5px 0;font:700 12px system-ui}#nv3080-side{position:fixed;right:12px;top:100px;bottom:16px;width:320px;overflow:auto;z-index:12;background:#fff;border:1px solid #b6cebe;border-radius:14px;padding:14px;box-sizing:border-box;color:#173f2c;box-shadow:0 5px 24px #0002;font:14px system-ui}#nv3080-side p{border-bottom:1px solid #dce7df;padding:7px 0;margin:0;overflow-wrap:anywhere}#nv3080-side button{width:100%;margin:5px 0}#nv3080-side strong{display:block;font-size:24px;margin:10px 0}#nv3080-counter-toggle{margin:8px}#nv3080-list-tool{padding:10px;margin:8px 0;border:1px solid #c4d9ca;border-radius:10px;color:#205e40}#nv3080-list-tool summary{font-weight:800;cursor:pointer}#nv3080-list-tool textarea{display:block;margin:8px 0;resize:vertical}#nv3080-list-tool select{width:100%;font:14px system-ui;padding:8px;margin:5px 0}#nv3080-list-tool p{font:13px/1.4 system-ui} @media(min-width:1100px){html.nv3080-counter:not(.nv3073-cart-open) body{padding-right:350px;box-sizing:border-box}html.nv3080-counter:not(.nv3073-cart-open) #floating-cart{display:none!important}}html.nv3073-cart-open #nv3080-side{visibility:hidden;pointer-events:none}';
 const tools=el('section',null);tools.id='nv3080-tools';tools.hidden=true;items.before(tools);
 const field=el('div',null,tools);field.className='nv3080-field';
 const input=el('input',null,field);input.id='nv3080-cart-search';input.type='search';input.dataset.noCartScanner='1';input.placeholder='Nombre, clave o código de barras';input.autocomplete='off';input.setAttribute('aria-label','Buscar dentro del carrito');
 button('×',field,()=>{input.value='';renderSearch()}).setAttribute('aria-label','Limpiar búsqueda');
 button('📷',field,()=>{if(typeof window.NAVARRO_ESCANER_VENTA_V3080==='function')window.NAVARRO_ESCANER_VENTA_V3080();else say('Escáner no disponible. Recarga la página.')}).setAttribute('aria-label','Abrir cámara');
 const feedback=el('p','',tools);feedback.id='nv3080-feedback';feedback.setAttribute('role','status');
 const scanView=button('Ver ficha del último escaneado',tools,()=>window.NAVARRO_FICHA_ESCANEO_V3092?.verUltimo?.());scanView.id='nv3092-cart-view';scanView.hidden=true;
 const undo=button('↶ Deshacer último cambio de cantidad',tools,undoAction);undo.id='nv3080-undo';undo.hidden=true;
 const results=el('div',null,tools);results.id='nv3080-results';
 const recent=el('div',null,tools);recent.id='nv3080-recent';
 let recentIds=[],previous=null,expected=null,observed=null,undoing=false,timer=0;
 try{recentIds=JSON.parse(sessionStorage.getItem('nv3080-recent')||'[]').filter(x=>/^\d{5,30}$/.test(x)&&x!=='00000').slice(0,6)}catch{}
 function say(s){feedback.textContent=s}
 function forget(){previous=null;expected=null;undo.hidden=true}
 function busy(){try{return window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()===true||!!localStorage.getItem('navarro-v3066-impresion-aceptada')}catch{return true}}
 function undoAction(){
  if(!allowed()||busy())return;
  const now=readDraft();if(!safeUndo(previous,now,expected)){forget();say('El carrito cambió. No se aplicó el deshacer.');return}
  const old=previous;forget();undoing=true;
  try{const r=draft().restore(old);say(r?.ok?'Último cambio revertido.':r?.reason||'No se pudo revertir.');}catch(e){say(e.message)}finally{undoing=false;refresh()}
 }
 function refreshRecent(){
  recent.replaceChildren();if(!input.isConnected||input.value.trim()||!recentIds.length)return;
  el('small','Últimos agregados en esta sesión:',recent);
  for(const id of recentIds){const p=window.NAVARRO_PRECIOS_CATALOGO?.get?.(id);if(p)button(p.name,recent,()=>add(p,1))}
 }
 function add(p,n){
  if(!allowed()||busy())return;
  try{
   if(p.id==='00000'){api().openAmount(p.id,false,()=>window.NAVARRO_CURSOR_CAJA_V3089?.preparar?.(input));return}
   const result=n===1?window.NAVARRO_ESCANER_AGREGAR?.(p.id):api().addBulk(p.id,n);
   say(result?.ok?'✓ '+p.name+' agregado.':result?.reason||'No se confirmó el agregado.');if(result?.ok&&!window.NAVARRO_CURSOR_CAJA_V3089?.preparar?.(input))renderSearch();
  }catch(e){say(e.message)}
 }
 function renderSearch(){
  results.replaceChildren();if(!allowed())return;
  const term=input.value.trim();if(term.length<2){refreshRecent();return}
  recent.replaceChildren();let rows;try{rows=api().search(term)}catch{say('No se pudo consultar el catálogo.');return}
  if(!rows.length){el('p',window.NAVARRO_BUSQUEDA_CLAVES_V3272?.cargando(term)?'Buscando clave del producto…':'No hay coincidencias seguras.',results);return}
  for(const p of rows){
   const row=el('div',null,results);row.className='nv3080-row';const name=el('span',p.name,row);el('small',p.id+' · '+(p.cents===null?'Importe libre':money(p.cents)),name);
   button('+1',row,()=>add(p,1)).className='nv3080-primary';
   if(api().canBulk(p.id))button('+ Cant.',row,()=>window.NAVARRO_TECLADO_V3079?.open({title:'Agregar unidades',name:p.name,initial:'',decimal:3,max:9999,apply:raw=>{const r=api().addBulk(p.id,Number(raw));if(r.ok){say('✓ '+p.name+' agregado.');renderSearch()}return r},onSuccess:()=>window.NAVARRO_CURSOR_CAJA_V3089?.preparar?.(input)}));
  }
 }
 window.addEventListener('navarro:claves-producto-listas',()=>{if(input.value.trim())renderSearch()});
 input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(renderSearch,100)});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();renderSearch()}});
 // Solo deshacer cambios explícitos +/- o eliminar una línea, nunca cierres, presupuestos ni vaciado general.
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b||!allowed())return;
  if(b.matches('#nv-no-print,#nv-print-ticket-button,#nv-ce-v2-apply,#clear-cart,#nv-draft-entry,#send-whatsapp')){forget();listRows.replaceChildren();paste.value='';return}
  if(b.closest('#nv299-credit-client')){forget();return}
  if(!b.closest('#cart-items')||!b.matches('[data-dec],[data-inc],[data-remove],[data-nav-remove]')||busy())return;
  const before=readDraft();if(!before)return;
  queueMicrotask(()=>{const after=readDraft();if(!after||sig(before)===sig(after)||busy())return;previous=before;expected=sig(after);undo.hidden=false});
 },true);
 window.addEventListener('navarro:quantity-edit-v3080',e=>{const before=e.detail?.before,after=readDraft();if(!allowed()||busy()||!before||!after||sig(before)===sig(after))return;previous=before;expected=sig(after);undo.hidden=false});
 const dock=()=>window.NAVARRO_CARRITO_MOSTRADOR_V3084;
 const bar=el('div',null);bar.id='nv3084-toolbar';bar.hidden=true;
 const searchHost=$('search')?.closest('.search-wrap');if(searchHost)searchHost.before(bar);else products.before(bar);
 const toggle=el('strong','Modo mostrador automático',bar);toggle.id='nv3080-counter-toggle';toggle.setAttribute('role','status');
 el('small','F2 Buscar · F4 Domicilio · F8 Efectivo · ← → Forma de pago · F9 Terminar sin imprimir',bar);
 const header=$('cart-title')?.parentElement;
 const shortcuts=el('div',null);shortcuts.id='nv3084-jumps';shortcuts.hidden=true;header?.append(shortcuts);
 button('Productos ↑',shortcuts,()=>drawer.scrollTo({top:0,behavior:'auto'}));
 button('Cobrar ↓',shortcuts,()=>{const t=$('nv-ce-v2');if(t&&!t.hidden)t.scrollIntoView({block:'start'})});
 const wide=matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine)'), desktop=matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)');let counter=false,retry=0;
 const otherDialogOpen=()=>[...document.querySelectorAll('dialog[open],[role=dialog],[aria-modal=true]')].some(n=>n!==drawer&&!n.closest('[hidden],[aria-hidden=true]')&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none');
 function syncSearchMount(){
  if(desktop.matches){if(field.isConnected){input.value='';results.replaceChildren();recent.replaceChildren();field.remove();results.remove();recent.remove();}}
  else if(!field.isConnected){tools.prepend(field);tools.append(results,recent);}
 }
 // Cada apertura empieza en mostrador para una caja vinculada de escritorio.
 // Se mantiene activo mientras sea una caja vinculada y quepa la columna.
 function setCounter(v){
  const next=!!v&&wide.matches&&allowed();
  if(!dock()?.activar(next))return false;
  counter=next;
  toggle.textContent=counter?'✓ Modo mostrador activo':'Modo mostrador · preparando';
  tools.hidden=!allowed();shortcuts.hidden=!counter;
  return true;
 }
 window.addEventListener('navarro:salir-mostrador-v3084',()=>{if(wide.matches&&allowed()){window.NAVARRO_CURSOR_CAJA_V3089?.enfocar?.($('search'));return;}setCounter(false)});
 const list=el('details',null);list.id='nv3080-list-tool';products.before(list);
 el('summary','Cotizar lista de materiales',list);el('p','Una línea por material. Ejemplo: 10 x cemento gris. Revisa cada coincidencia antes de agregar.',list);
 const paste=el('textarea',null,list);paste.rows=4;paste.maxLength=4000;paste.placeholder='10 x cemento gris\n5 x codo CPVC 1/2';
 const listRows=el('div',null,list);button('Buscar coincidencias',list,()=>{
  listRows.replaceChildren();if(!allowed())return;
  const lines=paste.value.split(/\r?\n/).map(parseLine).filter(x=>x.query).slice(0,20);
  for(const line of lines){
   const box=el('div',null,listRows);el('p',line.qty+' × '+line.query,box);
   if(!Number.isInteger(line.qty)||line.qty<1||line.qty>9999){el('small','Cantidad no válida.',box);continue}
   const matches=api().search(line.query).filter(p=>api().canBulk(p.id));
   if(!matches.length){el('small','Sin coincidencia apta para cantidad. Busca este artículo individualmente.',box);continue}
   const select=el('select',null,box);const empty=el('option','Seleccionar producto…',select);empty.value='';
   for(const p of matches){const o=el('option',p.name+' · '+money(p.cents)+' · '+p.id,select);o.value=p.id}
   const result=el('small','',box);
   const apply=button('Agregar esta línea',box,()=>{if(!select.value||!allowed()||busy())return;const r=api().addBulk(select.value,line.qty);result.textContent=r.ok?'✓ Agregado':r.reason;if(r.ok){apply.disabled=true;select.disabled=true}});
   apply.disabled=true;select.addEventListener('change',()=>{apply.disabled=!select.value});
  }
 });
 let audio=null;
 function unlock(){try{if(!allowed())return;const C=window.AudioContext||window.webkitAudioContext;if(C&&!audio)audio=new C();if(audio?.state==='suspended')audio.resume().catch(()=>{})}catch{}}
 document.addEventListener('pointerdown',unlock,{passive:true,once:true});
 window.addEventListener('navarro:usb-feedback-v3080',e=>{
  if(!allowed())return;say(e.detail.message);scanView.hidden=!window.NAVARRO_FICHA_ESCANEO_V3092?.ultimo?.();
  try{if(navigator.vibrate)navigator.vibrate(e.detail.error?[45,50,45]:40);if(audio?.state==='running'){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=e.detail.error?260:880;g.gain.value=.06;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.12)}}catch{}
 });
 function refresh(){
  syncSearchMount();const permitted=allowed();scanView.hidden=!permitted||!window.NAVARRO_FICHA_ESCANEO_V3092?.ultimo?.();tools.hidden=!permitted;bar.hidden=!permitted||!wide.matches;toggle.hidden=bar.hidden;list.hidden=!permitted;
  if(!permitted){forget();recentIds=[];input.value='';results.replaceChildren();recent.replaceChildren();listRows.replaceChildren();paste.value='';}
  counter=dock()?.activo?.()===true;
  if(counter&&(!permitted||!wide.matches))setCounter(false);
  else if(permitted&&wide.matches){
   if(!counter&&!otherDialogOpen())setCounter(true);
   else if(counter)shortcuts.hidden=false;
   if(!counter&&!retry)retry=setTimeout(()=>{retry=0;refresh()},750);
  }
  if((!permitted||!wide.matches)&&retry){clearTimeout(retry);retry=0;}
  tools.hidden=!permitted;
  const d=readDraft();
  if(!d){forget();observed=null;return}
  if(!undoing&&expected&&sig(d)!==expected)forget();
  if(observed&&!undoing){
   const added=Object.keys(d.cart).filter(id=>id!=='00000'&&d.cart[id]>(observed.cart[id]||0));
   if(added.length){recentIds=[...new Set([...added,...recentIds])].slice(0,6);try{sessionStorage.setItem('nv3080-recent',JSON.stringify(recentIds))}catch{}}
  }
  observed=d;refreshRecent();
  // En modo mostrador, las líneas y el total son los del carrito original.
 }
 document.addEventListener('keydown',e=>{
  if(!allowed()||e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||document.querySelector('.nv3079-modal,#nav-cart-quantity-overlay:not([hidden]),#nav-scan-overlay:not([hidden])'))return;
  if(!desktop.matches||!['F2','F4','F8','F9'].includes(e.key)||document.querySelector('#nv23-mask:not([hidden]),#nv-draft-overlay:not([hidden]),dialog[open]'))return;
  if(e.defaultPrevented||busy()||$('nv-ce-v2')?.inert)return;
  // Los diálogos ajenos al carrito conservan sus teclas. No cerrar ni finalizar desde un atajo.
  if(otherDialogOpen())return;
  e.preventDefault();
  if(e.key==='F2'){if(drawer.classList.contains('open')&&!dock()?.activo?.())$('cart-close')?.click();window.NAVARRO_CURSOR_CAJA_V3089?.enfocar?.($('search'))}
  if(e.key==='F4'||e.key==='F8'||e.key==='F9'){
   if(!drawer.classList.contains('open')&&!dock()?.activo?.())$('cart-top')?.click();
   const target=e.key==='F4'?$('nv-cobro-domicilio'):e.key==='F8'?$('nv-ce-v2')?.querySelector('[data-nv-payment-method="cash"]'):$('nv-no-print');
   if(!target||target.disabled||target.closest('[hidden],[inert]')||!target.getClientRects().length)return;
   if(e.key==='F8'){
    if(!api()?.count?.())return;
    // Reutiliza el selector real de pago, no confirma ni finaliza la venta.
    target.click();
   }
   target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});
   target.focus({preventScroll:true});
  }
 });
 wide.addEventListener?.('change',refresh);desktop.addEventListener?.('change',refresh);window.addEventListener('pageshow',refresh);window.addEventListener('navarro:stock-refresh',refresh);
 window.addEventListener('navarro:cart-updated-v3079',()=>queueMicrotask(refresh));
 window.addEventListener('navarro:puente-estado',refresh);
 document.addEventListener('close',()=>queueMicrotask(refresh),true);
 $('cart-close')?.addEventListener('click',()=>queueMicrotask(refresh));
 refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();