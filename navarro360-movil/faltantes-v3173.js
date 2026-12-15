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
 const open=el('button','nv3172-faltantes',null);open.type='button';open.hidden=true;open.setAttribute('aria-haspopup','dialog');const title=el('span',null,'FALTANTES',open);el('small',null,'Bloc de notas · mercancía por resurtir',title);const arrow=el('span',null,'›',open);arrow.className='nv3172-arrow';arrow.setAttribute('aria-hidden','true');anchor.before(open);

 const d=el('dialog','nv3172-note',null,document.body);d.setAttribute('aria-labelledby','nv3172-title');
 const h=el('div',null,null,d);h.className='nv3172-row';el('h2','nv3172-title','Faltantes compartidos',h);const close=el('button',null,'Cerrar ✕',h);close.type='button';
 const label=el('p',null,'Lista de todas las cajas',d);
 const list=el('textarea','nv3173-list',null,d);list.readOnly=true;list.setAttribute('aria-label','Lista compartida');list.style.height='min(29dvh,240px)';list.placeholder='Consultando lista…';
 el('p',null,'Agrega mercancía (una por línea). Al cerrar se guarda y se sincroniza.',d);
 const area=el('textarea','nv3173-add',null,d);area.maxLength=MAX;area.style.minHeight='90px';area.style.height='100px';area.placeholder='Spray negro\nBroca metal';area.setAttribute('aria-label','Nuevos faltantes');
 const status=el('p','nv3172-status','',d);status.setAttribute('role','status');
 const add=el('button',null,'Agregar a la lista',d);add.type='button';
 const exportBtn=el('button','nv3182-export','Copiar pedido Truper (código y cantidad)',d);exportBtn.type='button';exportBtn.style.display='block';exportBtn.style.width='100%';exportBtn.style.marginTop='8px';const exportNote=el('p',null,'Solo productos con código Truper verificado. Las demás anotaciones se conservan.',d);
 const wa=el('a','nv3172-wa','Compartir por WhatsApp',d);wa.target='_blank';wa.rel='noopener noreferrer';wa.setAttribute('aria-disabled','true');
 const clear=el('button','nv3172-clear','Vaciar lista compartida',d);clear.type='button';
 const imp=el('button',null,'Recuperar nota anterior de este equipo',d);imp.type='button';imp.style.marginTop='8px';
 let ctx=null,local=null,raw=null,remote=null,online=false,busy=false,shareRev=null,failed=false,conflict=false;
 const read=k=>JSON.parse(localStorage.getItem(k)||'null');
 function credentials(){try{const p=read('navarro360_print_bridge_pair_v1'),v=read('navarro-inventario-device-v22');if(!linked()||!p||!v||!['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(String(p.url).replace(/\/$/,''))||!/^[a-f0-9]{64}$/.test(p.token||'')||!/^[a-f0-9]{64}$/.test(v.deviceToken||'')||! /^[a-f0-9-]{36}$/i.test(v.deviceId||''))return null;return {p,v,key:'navarro-faltantes-v3173:'+v.deviceId}}catch{return null}}
 function msg(s,error=false){status.textContent=s;status.dataset.error=String(error)}
 function load(c){raw=localStorage.getItem(c.key);const x=JSON.parse(raw||'null')||{draft:'',queue:[],clear:null};if(typeof x.draft!=='string'||!Array.isArray(x.queue)||x.queue.length>100||x.queue.some(q=>typeof q.id!=='string'||typeof q.text!=='string')||x.clear&&(!Number.isSafeInteger(x.clear.expected)||typeof x.clear.id!=='string'))throw Error('Nota local inválida; se conserva.');local=x;area.value=x.draft;conflict=false}
 function save(x){if(!ctx||credentials()?.key!==ctx.key)throw Error('Cambió la caja.');if(localStorage.getItem(ctx.key)!==raw){conflict=true;throw Error('Cambió la nota en otra pestaña. Copia el texto antes de continuar.')}const next=JSON.stringify(x);localStorage.setItem(ctx.key,next);if(localStorage.getItem(ctx.key)!==next)throw Error('No se confirmó guardado.');raw=next;local=x}
 function render(){
  list.value=remote?.text||'';label.textContent=online?'Lista de todas las cajas':remote?'Última lista recibida · sin conexión confirmada':'Lista aún no consultada · no significa que esté vacía';
  const clean=!!local&&!local.queue.length&&!local.draft.trim()&&!area.value.trim()&&!local.clear&&!conflict;
  const url=remote?.text?shareUrl(remote.text):'';
  if(online&&clean&&url&&url.length<=12000){wa.href=url;wa.setAttribute('aria-disabled','false')}else{wa.removeAttribute('href');wa.setAttribute('aria-disabled','true')}
  clear.disabled=!online||!clean||!remote?.text||busy||shareRev!==remote.rev;
  let order=null;try{order=window.NAVARRO_PROVEEDOR_V3182?.aggregate(remote?.text||'')}catch{}exportBtn.disabled=!online||!clean||busy||!order?.rows.length;exportNote.textContent=order?order.rows.length+' códigos Truper · '+order.manual+' otras anotaciones · '+order.unverified+' sin verificar. Copiar pedido no vacía el bloc.':'Códigos de proveedor no disponibles.';
  add.disabled=!local||!area.value.trim()||conflict||!!local.clear;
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
 function show(){if(!linked()||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()||d.open||document.querySelector('dialog[open],#drawer.open'))return;const c=credentials();if(!c){alert('Reconoce esta caja para compartir faltantes.');return}try{if(busy&&ctx?.key!==c.key){alert('Hay una sincronización en curso.');return}if(ctx?.key!==c.key){ctx=c;remote=null;shareRev=null;online=false}if(!busy)load(c);online=false;render();d.showModal();void sync()}catch(e){alert(e.message)}}
 function dismiss(){if(area.value!==local?.draft){try{save({...local,draft:area.value})}catch(e){msg(e.message,true);return}}if(!enqueue())return;d.close();void sync()}
 window.NAVARRO_FALTANTES_V3182=Object.freeze({addProduct(text){if(!linked()||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()||document.querySelector('dialog[open],#drawer.open'))throw Error('Cierra el carrito o ventana actual antes de agregar faltantes.');if(busy)throw Error('Sincronización en curso. Intenta nuevamente.');const c=credentials();if(!c)throw Error('Caja no vinculada.');if(ctx?.key!==c.key){ctx=c;remote=null;online=false;shareRev=null}load(c);if(local.clear||local.queue.length>=100||conflict)throw Error('Hay operaciones pendientes.');save({...local,queue:[...local.queue,{id:crypto.randomUUID(),text}]});msg('Producto guardado · pendiente de sincronizar');render();d.showModal();void sync()}});
 exportBtn.onclick=async()=>{if(exportBtn.disabled||credentials()?.key!==ctx?.key)return;try{const order=window.NAVARRO_PROVEEDOR_V3182.aggregate(remote.text),out=order.rows.map(([code,qty])=>code+'\t'+qty).join('\n');if(!out)return;await navigator.clipboard.writeText(out);msg('Pedido Truper copiado. Pégalo en Excel o en tu pedido. El bloc no se ha vaciado.')}catch(e){msg('No se pudo copiar. '+e.message,true)}};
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