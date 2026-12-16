/* NAVARRO V3173: bloc compartido, independiente de inventario y cobranza. */
(()=>{
'use strict';
if(document.getElementById('nv3172-faltantes'))return;
const LEGACY='navarro360_faltantes_v3172',MAX=2000;
const linked=()=>window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()===true&&window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
function shareUrl(value){const note=value.trim();if(!note)return '';return 'https://wa.me/?text='+encodeURIComponent('Hola, ¿nos puedes surtir estos faltantes para Ferremateriales Navarro?\n\n'+note+'\n\nGracias.')}
function init(){
 const anchor=document.querySelector('#catalogo .search-wrap')||document.getElementById('filters');if(!anchor||document.getElementById('nv3172-faltantes'))return;
 const el=(tag,id,label,host)=>{const n=document.createElement(tag);if(id)n.id=id;if(label)n.textContent=label;if(host)host.append(n);return n};
 const css=el('style',null,null,document.head);css.textContent=`
 #nv3172-faltantes[hidden]{display:none!important}#nv3172-faltantes{display:flex;align-items:center;justify-content:space-between;text-align:left;gap:12px;width:100%;min-height:76px;margin:14px 0;padding:14px 18px;box-sizing:border-box;border:0;border-radius:14px;background:#205e40;color:white;font:800 24px/1.15 system-ui;touch-action:manipulation}
 #nv3172-faltantes small{display:block;margin-top:5px;font:500 13px/1.35 system-ui;color:#e5f3e9}#nv3172-faltantes .nv3172-arrow{font-size:25px}
 #nv3172-note{width:min(94vw,520px);max-height:85dvh;box-sizing:border-box;padding:16px;border:0;border-radius:16px;background:#fff;color:#173d2a;overflow:auto;font:15px/1.4 system-ui}
 #nv3172-note::backdrop{background:#102a2088}#nv3172-note h2{font:800 22px system-ui;margin:0}#nv3172-note p{margin:7px 0;font-size:13px}#nv3172-note textarea{display:block;box-sizing:border-box;width:100%;min-height:160px;height:min(37dvh,320px);resize:vertical;border:1px solid #b8d0be;border-radius:10px;padding:13px;font:16px/1.6 system-ui;background:#fffef3;color:#17291d}
 #nv3172-note .nv3172-row{display:flex;justify-content:space-between;align-items:center;gap:8px}#nv3172-note button,#nv3172-note a{min-height:44px;box-sizing:border-box;border-radius:9px;padding:10px 13px;font:750 14px system-ui;text-align:center;touch-action:manipulation}#nv3172-note button{border:1px solid #b9d0be;background:#f4f8f4;color:#205e40}#nv3172-wa{display:block;margin-top:10px;background:#167b44;color:white;text-decoration:none}#nv3172-wa[aria-disabled=true]{opacity:.5}#nv3172-clear{margin-top:8px}#nv3172-status[data-error=true]{color:#9a331e}`;
 css.textContent+=`
  #nv3172-note [hidden]{display:none!important}.nv3184-filtros{display:flex;gap:6px;margin:.7rem 0}
  #nv3172-note .nv3184-filtros button{flex:1;padding:.5rem .25rem}
  #nv3172-note .nv3184-filtros button[aria-pressed=true]{background:#17583b;color:#fff}
  #nv3184-truper{border:1px solid #c9dbce;border-radius:10px;padding:10px;margin:10px 0}
  #nv3184-truper input{box-sizing:border-box;min-height:44px;padding:8px;margin:4px 0;font:16px system-ui}
  #nv3184-truper-query,#nv3184-truper-results button{width:100%;text-align:left}
  #nv3184-truper-qty{width:6.5rem;margin-right:6px}
  #nv3184-truper-copy{display:block;margin-top:8px;width:100%}
 `;
 const open=el('button','nv3172-faltantes',null);open.type='button';open.hidden=true;open.setAttribute('aria-haspopup','dialog');const title=el('span',null,'FALTANTES',open);el('small',null,'Bloc de notas · mercancía por resurtir',title);const arrow=el('span',null,'›',open);arrow.className='nv3172-arrow';arrow.setAttribute('aria-hidden','true');anchor.before(open);

 const d=el('dialog','nv3172-note',null,document.body);d.setAttribute('aria-labelledby','nv3172-title');
 const h=el('div',null,null,d);h.className='nv3172-row';el('h2','nv3172-title','Faltantes compartidos',h);const close=el('button',null,'Cerrar ✕',h);close.type='button';
 const filters=el('div',null,null,d);filters.className='nv3184-filtros';filters.setAttribute('role','group');filters.setAttribute('aria-label','Filtrar faltantes');
 const tabs=[['all','Todos'],['truper','Truper'],['other','Otras notas']].map(([value,name])=>{
   const button=el('button',null,name,filters);button.type='button';
   button.onclick=()=>{active=value;render();if(value!=='all')void loadTruper();};
   return [value,button];
 });
 const label=el('p',null,'Lista de todas las cajas',d);
 const list=el('textarea','nv3173-list',null,d);list.readOnly=true;list.setAttribute('aria-label','Lista compartida');list.style.height='min(29dvh,240px)';list.placeholder='Consultando lista…';
 const truper=el('section','nv3184-truper',null,d);truper.hidden=true;
 el('h3',null,'Agregar faltante de Truper',truper);
 const query=el('input','nv3184-truper-query',null,truper);query.type='search';query.placeholder='Nombre, código Truper o código de barras';query.setAttribute('aria-label','Buscar producto Truper');query.autocomplete='off';
 const results=el('div','nv3184-truper-results',null,truper),notice=el('p',null,'',truper);notice.setAttribute('role','status');
 const qty=el('input','nv3184-truper-qty',null,truper);qty.type='number';qty.min='1';qty.max='99999';qty.step='1';qty.inputMode='numeric';qty.value='1';qty.setAttribute('aria-label','Cantidad de piezas');
 const truperAdd=el('button',null,'Agregar Truper a faltantes',truper);truperAdd.type='button';truperAdd.disabled=true;
 const copy=el('button','nv3184-truper-copy','Copiar códigos y cantidades para Excel',truper);copy.type='button';copy.disabled=true;
 const copyArea=el('textarea','nv3184-truper-clipboard',null,truper);copyArea.hidden=true;copyArea.readOnly=true;copyArea.setAttribute('aria-label','Códigos y cantidades para copiar');
 const manual=el('div',null,null,d);
 el('p',null,'Agrega mercancía (una por línea). Al cerrar se guarda y se sincroniza.',manual);
 const area=el('textarea','nv3173-add',null,manual);area.maxLength=MAX;area.style.minHeight='90px';area.style.height='100px';area.placeholder='Spray negro\nBroca metal';area.setAttribute('aria-label','Nuevos faltantes');
 const status=el('p','nv3172-status','',d);status.setAttribute('role','status');
 const add=el('button',null,'Agregar a la lista',d);add.type='button';
 const wa=el('a','nv3172-wa','Compartir lista completa por WhatsApp',d);wa.target='_blank';wa.rel='noopener noreferrer';wa.setAttribute('aria-disabled','true');
 const clear=el('button','nv3172-clear','Vaciar lista compartida',d);clear.type='button';
 const imp=el('button',null,'Recuperar nota anterior de este equipo',d);imp.type='button';imp.style.marginTop='8px';
 let ctx=null,local=null,raw=null,remote=null,online=false,busy=false,shareRev=null,failed=false,conflict=false;
 let active='all',core=null,loading=null,selected=null;
 function resetSelection(){selected=null;results.replaceChildren();qty.value='1';copyArea.hidden=true;notice.textContent='';}
 function selectProduct(x){selected=x;query.value=x.name||x.key;results.replaceChildren();el('p',null,'Código Truper '+x.code+' · '+x.key,results);qty.focus();qty.select();render();}
 function matches(){
  results.replaceChildren();selected=null;
  if(!core||query.value.trim().length<2){render();return;}
  const found=core.search(query.value);
  for(const x of found){const b=el('button',null,(x.name||x.key)+' · Truper '+x.code,results);b.type='button';b.onclick=()=>selectProduct(x);}
  if(!found.length)el('p',null,'Sin coincidencias verificadas. Puedes conservarlo en Otras notas.',results);
  render();
 }
 function loadTruper(){
  if(core||loading)return loading;
  notice.textContent='Cargando códigos Truper…';
  loading=window.NAVARRO_FALTANTES_TRUPER_V3184.load().then(value=>{core=value;notice.textContent='';if(query.value)matches();}).catch(()=>{notice.textContent='No se pudieron cargar los códigos. El bloc compartido sigue disponible.';}).finally(()=>{loading=null;render();});
  return loading;
 }
 query.addEventListener('input',()=>{if(!core)void loadTruper();matches();});
 query.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();if(selected)return;const found=core?.search(query.value)||[];if(found.length===1)selectProduct(found[0]);});
 qty.addEventListener('input',()=>render());
 truperAdd.onclick=()=>{
  const c=credentials();if(!c||!ctx||c.key!==ctx.key||!local||local.clear||conflict||local.queue.length>=100||!selected)return;
  try{
   const text=core.line(selected,Number(qty.value));
   save({...local,queue:[...local.queue,{id:crypto.randomUUID(),text}]});resetSelection();query.value='';msg('Faltante Truper guardado · pendiente de sincronizar');query.focus();render();void sync();
  }catch(e){msg(e.message,true);}
 };
 copy.onclick=async()=>{
  if(copy.disabled||credentials()?.key!==ctx?.key)return;
  const sheet=core.classify(remote.text).clipboard;if(!sheet)return;
  try{await navigator.clipboard.writeText(sheet);notice.textContent='Pedido copiado. Pégalo en Excel.';}
  catch{copyArea.value=sheet;copyArea.hidden=false;copyArea.focus();copyArea.select();notice.textContent='Selecciona y copia los códigos y cantidades.';}
 };
 const read=k=>JSON.parse(localStorage.getItem(k)||'null');
 function credentials(){try{const p=read('navarro360_print_bridge_pair_v1'),v=read('navarro-inventario-device-v22');if(!linked()||!p||!v||!['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(String(p.url).replace(/\/$/,''))||!/^[a-f0-9]{64}$/.test(p.token||'')||!/^[a-f0-9]{64}$/.test(v.deviceToken||'')||! /^[a-f0-9-]{36}$/i.test(v.deviceId||''))return null;return {p,v,key:'navarro-faltantes-v3173:'+v.deviceId}}catch{return null}}
 function msg(s,error=false){status.textContent=s;status.dataset.error=String(error)}
 function load(c){raw=localStorage.getItem(c.key);const x=JSON.parse(raw||'null')||{draft:'',queue:[],clear:null};if(typeof x.draft!=='string'||!Array.isArray(x.queue)||x.queue.length>100||x.queue.some(q=>typeof q.id!=='string'||typeof q.text!=='string')||x.clear&&(!Number.isSafeInteger(x.clear.expected)||typeof x.clear.id!=='string'))throw Error('Nota local inválida; se conserva.');local=x;area.value=x.draft;conflict=false}
 function save(x){if(!ctx||credentials()?.key!==ctx.key)throw Error('Cambió la caja.');if(localStorage.getItem(ctx.key)!==raw){conflict=true;throw Error('Cambió la nota en otra pestaña. Copia el texto antes de continuar.')}const next=JSON.stringify(x);localStorage.setItem(ctx.key,next);if(localStorage.getItem(ctx.key)!==next)throw Error('No se confirmó guardado.');raw=next;local=x}
 function render(){
  const sheet=core?.classify(remote?.text||'');
  list.value=active==='all'?remote?.text||'':sheet?(active==='truper'?sheet.verified:sheet.other).join('\n'):'';
  list.placeholder=active==='all'?'Consultando lista…':!core?'Cargando filtro…':!remote?'Lista aún no consultada':active==='truper'?'Sin faltantes Truper verificados':'Sin otras notas';
  for(const [value,button] of tabs)button.setAttribute('aria-pressed',String(active===value));
  truper.hidden=active!=='truper';manual.hidden=active==='truper';
  label.textContent=online?'Lista de todas las cajas':remote?'Última lista recibida · sin conexión confirmada':'Lista aún no consultada · no significa que esté vacía';
  const clean=!!local&&!local.queue.length&&!local.draft.trim()&&!area.value.trim()&&!local.clear&&!conflict;
  const url=remote?.text?shareUrl(remote.text):'';
  if(online&&clean&&url&&url.length<=12000){wa.href=url;wa.setAttribute('aria-disabled','false')}else{wa.removeAttribute('href');wa.setAttribute('aria-disabled','true')}
  clear.disabled=!online||!clean||!remote?.text||busy||shareRev!==remote.rev;
  add.hidden=active==='truper';
  add.disabled=!local||!area.value.trim()||conflict||!!local.clear;
  truperAdd.disabled=!local||!selected||!Number.isSafeInteger(Number(qty.value))||Number(qty.value)<1||Number(qty.value)>99999||!!local.clear||conflict||local.queue.length>=100;
  copy.disabled=!online||busy||!clean||!sheet?.clipboard||!!sheet?.overflow.length;
  if(active==='truper'&&sheet?.overflow.length)notice.textContent='Hay un código con más de 99,999 piezas. Revisa el total antes de copiar.';
  area.disabled=!local||conflict||!!local.clear;
  imp.hidden=!(localStorage.getItem(LEGACY)||'').trim();imp.disabled=!local||conflict||!!local.clear;
 }
 async function post(body){
  const c=credentials();if(!c||!ctx||c.key!==ctx.key)throw Error('Caja no vinculada');
  const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(c.p.url.replace(/\/$/,'')+'/faltantes-v3173',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+c.p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({deviceId:c.v.deviceId,deviceToken:c.v.deviceToken,...body}),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(10000):undefined});
  let x;try{x=await r.json()}catch{throw Error('Respuesta no confirmada')}
  if(!r.ok||x?.ok!==true||x.version!==3173||!Number.isSafeInteger(x.rev)||typeof x.text!=='string')throw Object.assign(Error(x?.error||'Servidor no disponible'),{status:r.status});
  if(credentials()?.key!==c.key)throw Error('Cambió la caja');if(x.rev<0||x.text.length>20000)throw Error('Respuesta inválida');
  return x;
 }
 function enqueue(){if(!local||conflict)return false;try{if(!ctx||credentials()?.key!==ctx.key)throw Error('Caja no vinculada');const text=area.value.trim();if(text.length>MAX||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text))throw Error('Nota inválida');if(text){if(local.clear||local.queue.length>=100)throw Error('Hay operaciones pendientes.');save({...local,draft:'',queue:[...local.queue,{id:crypto.randomUUID(),text}]});area.value='';msg('Guardado · pendiente de sincronizar')}render();return true}catch(e){msg(e.message,true);return false}}
 async function sync(){
  if(busy||!ctx||!local||conflict||document.hidden)return;busy=true;
  try{
   if(credentials()?.key!==ctx.key)throw Error('Caja no vinculada');
   const remoteNow=await post({action:'read'});remote=remoteNow;online=true;
   if(local.clear){const q=local.clear;try{const x=await post({action:'clear',...q});if(x.ack!==q.id)throw Error('Vaciado no confirmado');save({...local,clear:null});remote=x;shareRev=null}catch(e){if(e.status===409){save({...local,clear:null});remote=await post({action:'read'});shareRev=null;msg('Otra caja agregó mercancía. Comparte la lista actual antes de vaciarla.',true);return}throw e}}
   for(let n=0;n<10&&local.queue.length;n++){const q=local.queue[0];const x=await post({action:'append',...q});if(x.ack!==q.id)throw Error('Guardado no confirmado');save({...local,queue:local.queue.filter(z=>z.id!==q.id)});remote=x}
   failed=false;msg(local.queue.length?'Guardado local · sincronizando…':local.draft.trim()?'Borrador guardado en este dispositivo':'✓ Lista compartida actualizada');
  }catch(e){online=false;failed=true;msg('Sin sincronizar: '+e.message+'. Tus anotaciones se conservan.',true)}finally{busy=false;render()}
 }
 function show(){if(!linked()||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()||d.open||document.querySelector('dialog[open],#drawer.open'))return;const c=credentials();if(!c){alert('Reconoce esta caja para compartir faltantes.');return}try{if(busy&&ctx?.key!==c.key){alert('Hay una sincronización en curso.');return}if(ctx?.key!==c.key){ctx=c;remote=null;shareRev=null;online=false;active='all';query.value='';copyArea.value='';resetSelection();}if(!busy)load(c);online=false;render();d.showModal();void sync()}catch(e){alert(e.message)}}
 function dismiss(){if(area.value!==local?.draft){try{save({...local,draft:area.value})}catch(e){msg(e.message,true);return}}if(!enqueue())return;d.close();void sync()}
 open.onclick=show;close.onclick=dismiss;d.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 area.addEventListener('input',()=>{try{save({...local,draft:area.value});msg('Borrador guardado en este dispositivo');render()}catch(e){msg(e.message,true);render()}});
 add.onclick=()=>{if(enqueue())void sync()};
 wa.addEventListener('click',e=>{if(!wa.hasAttribute('href')||!online||busy||credentials()?.key!==ctx?.key){e.preventDefault();return}shareRev=remote.rev;msg('Envía en WhatsApp. Regresa y vacía la lista solo después de enviarla.');render()});
 clear.onclick=()=>{if(clear.disabled||credentials()?.key!==ctx?.key||!confirm('¿Ya enviaste esta lista por WhatsApp? Se vaciará para todas las cajas.'))return;try{save({...local,clear:{id:crypto.randomUUID(),expected:shareRev}});shareRev=null;render();void sync()}catch(e){msg(e.message,true)}};
 imp.onclick=()=>{const text=localStorage.getItem(LEGACY)||'';if(!text.trim()||!confirm('¿Agregar la nota anterior a la lista compartida? La copia anterior seguirá disponible en este dispositivo.'))return;try{if(!ctx||!local||text.length>MAX||local.queue.length>=100)throw Error('Nota anterior demasiado larga o cola llena. Copia el texto por partes.');const idKey=ctx.key+':legacy:'+text;let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}if(!local.queue.some(q=>q.id===id))save({...local,queue:[...local.queue,{id,text}]});void sync()}catch(e){msg(e.message,true)}};
 function refresh(){open.hidden=!linked();const c=credentials();if(!c||ctx&&ctx.key!==c.key){online=false;remote=null;shareRev=null;if(d.open){d.close();list.value='';area.value='';}if(busy)return;ctx=null;local=null;raw=null;render();if(!c)return}if(!ctx||ctx.key!==c.key){if(busy||d.open)return;try{ctx=c;remote=null;shareRev=null;online=false;load(c)}catch{return}}}
 window.addEventListener('storage',e=>{if(e.key===ctx?.key&&!busy){if(d.open&&area.value!==local?.draft){conflict=true;msg('Nota modificada en otra pestaña. Copia tu texto.',true)}else{try{load(ctx)}catch{}render()}}});
 window.addEventListener('online',()=>void sync());window.addEventListener('pageshow',()=>{refresh();void sync()});window.addEventListener('navarro:stock-refresh',refresh);
 setInterval(()=>{if(document.hidden)return;refresh();if(d.open||local?.queue.length||local?.clear)void sync()},4000);refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();