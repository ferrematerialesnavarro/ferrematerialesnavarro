(()=>{
'use strict';
const host='https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/catalogo-disponibilidad';
const storage='navarro-catalogo-disponibilidad-v1';
const codeOK=id=>typeof id==='string'&&/^\d{5,30}$/.test(id)&&!['00000','7777000010'].includes(id);
const api=()=>window.NAVARRO_CATALOGO_ACTIVO_V1;
const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
const get=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el};
const creds=()=>{
 const p=read('navarro360_print_bridge_pair_v1'),d=read('navarro-inventario-device-v22'),s=window.NAVARRO_INVENTARIO_V22?.estado?.();
 const box=window.NAVARRO_FOTOS_COMPARTIDAS_V3141?.cajaFoto?.()||(s?.reconocido?s.caja:null);
 if(!['COMPUTADORA','PABLO'].includes(box)||localStorage.getItem('navarro-v3070-vinculo-pendiente')!==null||!p||!d||
 !/^[a-f0-9]{64}$/.test(p.token||'')||!/^[a-f0-9]{64}$/.test(d.deviceToken||'')||!/^[a-f0-9-]{36}$/i.test(d.deviceId||''))return null;
 return {box,pairToken:p.token,deviceToken:d.deviceToken,deviceId:d.deviceId};
};
const same=(a,b)=>!!a&&!!b&&['box','pairToken','deviceToken','deviceId'].every(k=>a[k]===b[k]);
let rev=-1,serverCodes=[],busy=false,refreshing=null,button,manager=null,lastPublicCheck=0,syncing=null,deniedScope='';
const pending=new Map();
const QUEUE='navarro-inhabilitar-pendiente-v3298:';
const DENIAL='navarro-inhabilitar-denegado-v3298:';
const uuidOK=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);
const scope=box=>box&&uuidOK(box.deviceId)?box.box+':'+box.deviceId:'';
const keyFor=(box,code)=>QUEUE+scope(box)+':'+code;
function localAllowed(box=creds()){try{return !!scope(box)&&scope(box)!==deniedScope&&!localStorage.getItem(DENIAL+scope(box));}catch{return false;}}
function deny(box){deniedScope=scope(box);try{localStorage.setItem(DENIAL+deniedScope,'1')}catch{} updateCardAccess();}
function grant(box){deniedScope='';try{localStorage.removeItem(DENIAL+scope(box))}catch{} updateCardAccess();}
function validEntry(x,box,code){
 return !!x&&x.scope===scope(box)&&x.code===code&&codeOK(code)&&uuidOK(x.id)&&
  Number.isSafeInteger(x.baseRevision)&&x.baseRevision>=-1&&
  (x.expected===null||Number.isSafeInteger(x.expected)&&x.expected>=0)&&typeof x.attempted==='boolean'&&
  ['queued','conflict','denied'].includes(x.status)&&typeof x.at==='string';
}
function queued(box=creds()){
 if(!scope(box))return [];
 const prefix=QUEUE+scope(box)+':',out=[];
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;const code=k.slice(prefix.length),x=read(k);if(validEntry(x,box,code))out.push(x);}}
 catch{}
 return out.sort((a,b)=>a.at.localeCompare(b.at)||a.code.localeCompare(b.code));
}
function entryFor(code,box=creds()){return queued(box).find(x=>x.code===code)||null;}
function persist(box,x){
 if(!validEntry(x,box,x.code)||!same(box,creds()))throw Error('Cambió la vinculación.');
 const key=keyFor(box,x.code),value=JSON.stringify(x);
 localStorage.setItem(key,value);
 if(localStorage.getItem(key)!==value)throw Error('No se pudo conservar el cambio local. No se aplicó.');
}
function removeEntry(box,x){
 if(!same(box,creds()))return false;
 const key=keyFor(box,x.code),current=read(key);if(current?.id!==x.id)return false;
 localStorage.removeItem(key);return localStorage.getItem(key)===null;
}
function effectiveCodes(){
 return [...new Set([...serverCodes,...queued().filter(x=>x.status!=='denied').map(x=>x.code)])].sort();
}
function repaintLocal(revision){
 if(!api()?.apply(effectiveCodes(),revision))return false;
 updateButton();return true;
}
function queueDisable(box,code,baseline=rev,replacing=null){
 if(!localAllowed(box)||!activeCode(code))throw Error('Esta caja no tiene autorización local para inhabilitar.');
 const existing=entryFor(code,box);
 if(existing&&(!replacing||existing.id!==replacing.id))return existing;
 if(!existing&&queued(box).length>=500)throw Error('Hay 500 cambios pendientes. Sincroniza antes de continuar.');
 const value={scope:scope(box),code,id:crypto.randomUUID(),baseRevision:baseline,expected:null,attempted:false,status:'queued',at:new Date().toISOString()};
 // Durability first: never hide a product without retaining the intent.
 persist(box,value);repaintLocal();return value;
}
function updateEntry(box,x,changes){
 const current=entryFor(x.code,box);if(!current||current.id!==x.id)return null;
 const next={...current,...changes};persist(box,next);return next;
}

function accept(data){
 if(data?.ok!==true||!Number.isSafeInteger(data.revision)||data.revision<rev||!Array.isArray(data.codes)||data.codes.length>30000||
   !data.codes.every(codeOK)||new Set(data.codes).size!==data.codes.length)return false;
 const next=[...data.codes].sort();
 if(data.revision===rev&&JSON.stringify(next)!==JSON.stringify(serverCodes))return false;
 const prior=serverCodes,priorRev=rev;
 serverCodes=next;rev=data.revision;
 if(!repaintLocal(data.revision)){serverCodes=prior;rev=priorRev;return false;}
 if(priorRev!==rev){
  try{localStorage.setItem(storage,JSON.stringify({ok:true,revision:rev,codes:serverCodes}))}catch{}
  if(manager&&!busy)renderManager(manager);
 }
 return true;
}
async function post(op,box,input={}){
 const result=await fetch(host,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000),
 headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...box,...input})});
 if(!same(box,creds()))throw Error('Cambió la caja. Vuelve a abrir el producto.');
 if(!result.ok){const error=Error(result.status===409?'El estado cambió en otra caja. Revisa la ficha antes de confirmar nuevamente.':
  result.status===403?'Windows no confirmó esta caja vinculada.':result.status===503?'Windows no está disponible para autorizar este cambio. Vuelve a intentarlo cuando responda.':'No se confirmó el cambio. Consulta la lista antes de repetir.');error.status=result.status;throw error;}
 const data=await result.json();
 if(!accept(data)||!data.versions||typeof data.versions!=='object'||Array.isArray(data.versions))throw Error('No se pudo comprobar el estado. Actualiza antes de repetir.');
 return data;
}
function syncQueue(){
 if(syncing||busy||document.hidden||navigator.onLine===false)return syncing;
 const box=creds();if(!scope(box)||!queued(box).some(x=>x.status==='queued'))return;
 let confirmed=0;
 syncing=(async()=>{
  let data;
  try{data=await post('list',box);grant(box);if(manager){manager.authorized=true;manager.data=data;}}
  catch(e){
   if(e.status===403&&same(box,creds())){
    deny(box);
    for(const x of queued(box).filter(q=>q.status==='queued'))updateEntry(box,x,{status:'denied'});
    repaintLocal();if(manager){announce(manager,'Windows rechazó la autorización. Los cambios pendientes requieren revisar la vinculación.',true);renderManager(manager);}
   }
   return;
  }
  for(let x of queued(box).filter(q=>q.status==='queued')){
   if(!same(box,creds()))break;
   try{
    // If the desired state is already confirmed, acknowledge without another write.
    if(data.codes.includes(x.code)){if(removeEntry(box,x))confirmed++;repaintLocal(data.revision);continue;}
    const savedVersion=Object.hasOwn(data.versions,x.code)?data.versions[x.code]:0;
    if(!Number.isSafeInteger(savedVersion)||savedVersion<0)throw Error('Versión no comprobada.');
    // Do not overwrite a newer decision from another caja.
    if((x.expected!==null&&x.expected!==savedVersion)||(x.expected===null&&savedVersion>Math.max(0,x.baseRevision))){
     updateEntry(box,x,{status:'conflict'});continue;
    }
    x=updateEntry(box,x,{expected:savedVersion,attempted:true});
    if(!x)continue;
    data=await post('set',box,{code:x.code,active:false,expected:x.expected,id:x.id});if(manager){manager.authorized=true;manager.data=data;}
    if(!data.codes.includes(x.code))throw Error('No se confirmó la inhabilitación.');
    if(removeEntry(box,x))confirmed++;repaintLocal(data.revision);
   }catch(e){
    if(e.status===409){updateEntry(box,x,{status:'conflict'});continue;}
    if(e.status===403){deny(box);updateEntry(box,x,{status:'denied'});repaintLocal();break;}
    // Failed or uncertain writes remain durable; next check reconciles before retrying same UUID.
    break;
   }
  }
 })().finally(()=>{
  syncing=null;repaintLocal();if(manager&&!busy){renderManager(manager);if(confirmed&&!queued().length)announce(manager,'Cambios sincronizados con el catálogo.');}
 });
 return syncing;
}
function refresh(){
 if(refreshing||document.hidden||navigator.onLine===false)return refreshing;
 refreshing=fetch(host,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(7000)})
 .then(r=>r.ok?r.json():null).then(data=>{if(data&&accept(data)){lastPublicCheck=Date.now();updateButton();return true}return false}).catch(()=>false).finally(()=>{refreshing=null});
 return refreshing;
}
// A visible administrative centre, with the original long-press shortcut and server-side authorization.
const style=get('style');
style.textContent=`
#nv3297-manage[hidden]{display:none!important}
#nv3297-manage{background:#eaf5ee!important;color:#205e40!important;border:1px solid #adccb7!important;border-radius:12px;padding:11px 16px;font:800 14px system-ui;min-height:44px;align-self:flex-start;cursor:pointer;margin:5px 0 10px!important}
#nv3297-manager{width:min(94vw,600px);max-width:600px;max-height:87dvh;box-sizing:border-box;padding:0;border:1px solid #b8cdbf;border-radius:17px;color:#1b3440;background:#fff;overflow:auto;font:15px/1.45 system-ui;box-shadow:0 15px 50px #182e3355}
#nv3297-manager::backdrop{background:#10283995}
#nv3297-manager[open]{display:block}
#nv3297-manager:not([open]){display:none}
#nv3297-manager header{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#164b38;color:#fff;padding:14px 15px;position:sticky;top:0;z-index:2}
#nv3297-manager header h2{margin:0;font-size:19px;font-weight:900}
#nv3297-manager .nv3297-inner{padding:14px}
#nv3297-manager .nv3297-tabs{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:10px 0}
#nv3297-manager button{border:1px solid #b9cfbf;background:#eff7f1;color:#18583c;border-radius:10px;min-height:44px;padding:9px 12px;font:750 14px system-ui;cursor:pointer}
#nv3297-manager button[aria-pressed=true],#nv3297-manager button[data-action=reactivate]{background:#176b46;color:#fff;border-color:#176b46}
#nv3297-manager button[data-action=disable]{background:#fff0ed;border-color:#dca89d;color:#a42921}
#nv3297-manager button[data-action=confirm]{background:#176b46;color:#fff;border-color:#176b46}
#nv3297-manager button[data-action=confirm][data-disable=true]{background:#aa3125;color:white;border-color:#aa3125}
#nv3297-manager button:disabled{opacity:.48;cursor:not-allowed}
#nv3297-manager input{width:100%;box-sizing:border-box;font:16px system-ui;border:1px solid #b8ccbf;border-radius:10px;padding:10px;margin:7px 0;min-height:46px;color:#153047;background:white}
#nv3297-manager .nv3297-row{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid #dce8df}
#nv3297-manager .nv3297-row strong{display:block;overflow-wrap:anywhere;font-size:14px}
#nv3297-manager .nv3297-row small{color:#63766c;font-size:12px}
#nv3297-manager .nv3297-message{padding:9px 11px;border-radius:9px;margin:8px 0;background:#edf6ef;color:#205e40;font:650 14px system-ui}
#nv3297-manager .nv3297-message[data-error=true]{background:#fff0e9;color:#943d2c}
#nv3297-manager .nv3297-confirm{background:#fff4e5;border:1px solid #e5d0ac;border-radius:12px;padding:12px;margin:9px 0}
#nv3297-manager .nv3297-confirm button{margin:5px 5px 0 0}
`;
document.head.append(style);
function statusButton(text,fn,kind){const b=get('button',text);b.type='button';b.onclick=fn;if(kind)b.dataset.action=kind;return b}
function activeCode(id){return api()?.known(id)?.id===id&&codeOK(id);}
function actualCodes(){return api()?.codes?.()||[]}
function updateButton(){
 if(!button)return;
 const count=queued().length;const label='Productos inhabilitados ('+actualCodes().length+')'+(count?' · '+count+' pendientes':'');
 if(button.textContent!==label)button.textContent=label;
}
function announce(m,text,error=false){
 if(!m||manager!==m)return;
 m.message.textContent=text;m.message.dataset.error=error?'true':'false';
}
function setBusy(value){
 busy=value;if(!manager)return;
 manager.close.disabled=value;
 manager.input.disabled=value;
 manager.retry.disabled=value;
 for(const b of manager.dialog.querySelectorAll('[data-action],[data-mode]'))if(b!==manager.close&&b!==manager.retry)b.disabled=value||b.dataset.locked==='true';
}
function clearConfirm(m){if(manager!==m)return;m.confirmation=null;m.confirmBox.replaceChildren();m.confirmBox.hidden=true;}
function closeManager(){
 if(!manager||busy)return;
 const m=manager;manager=null;
 if(m.dialog.open&&typeof m.dialog.close==='function')m.dialog.close();else m.dialog.remove();
}
function readSearch(term){
 const raw=String(term||'').trim();if(raw.length<2)return [];
 const ids=new Set(),out=[];
 const push=id=>{
  if(!codeOK(id)||ids.has(id))return;const p=api()?.known(id);if(!p)return;
  ids.add(id);out.push({id,name:p.name,disabled:api().inactive(id)});
 };
 if(/^\d{5,30}$/.test(raw)){
  const p=api()?.known(raw);if(p)push(p.id);
 }
 // Existing exact manufacturer-key and name engines; no additional catalog or stock.
 for(const p of window.NAVARRO_COBRO_RAPIDO_V3079?.search?.(raw)||[])push(p.id);
 for(const p of (window.NAVARRO_CATALOGO_V3083?.search?.(raw)||[]).slice(0,40))push(p.id);
 const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
 const terms=norm(raw).split(/\s+/).filter(Boolean);
 for(const id of actualCodes()){
  const p=api()?.known(id);if(terms.every(t=>norm((p?.name||'')+' '+id).includes(t)))push(id);
 }
 return out.slice(0,40);
}
function renderManager(m){
 if(manager!==m)return;
 const codes=actualCodes();
 m.tabInactive.textContent='Inhabilitados ('+codes.length+')';
 for(const b of [m.tabSearch,m.tabInactive])b.setAttribute('aria-pressed',String(b.dataset.mode===m.mode));
 m.input.placeholder=m.mode==='search'?'Nombre, clave o código de barras':'Filtrar por nombre o código';
 m.results.replaceChildren();
 let rows=[];
 if(m.mode==='search'){
  if(m.input.value.trim().length<2){m.results.append(get('p','Escribe el nombre o escanea el código del producto que quieres dejar de ofrecer.'));return;}
  rows=readSearch(m.input.value);
  if(!rows.length){m.results.append(get('p','No se encontraron productos con esa búsqueda.'));return}
 }else{
  const raw=m.input.value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
  rows=[...new Set([...codes,...queued().map(x=>x.code)])].map(id=>({id,name:api()?.known(id)?.name||'Producto sin ficha actual',disabled:api().inactive(id)})).filter(x=>(x.name+' '+x.id).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().includes(raw));
  if(!rows.length){m.results.append(get('p',codes.length?'No hay coincidencias en inhabilitados.':'No hay productos inhabilitados.'));return}
 }
 for(const p of rows){
  const row=get('div');row.className='nv3297-row';
  const entry=entryFor(p.id),desc=get('div');
  const label=entry?(entry.status==='conflict'?'Pendiente · Revisar cambio de otra caja':entry.status==='denied'?'Pendiente · Vinculación rechazada':'Inhabilitado aquí · Pendiente de sincronizar'):(p.disabled?'No se ofrece':'Activo');
  desc.append(get('strong',p.name),get('small',p.id+' · '+label));
  let btn,allowed=false;
  if(entry?.status==='conflict'){
   btn=statusButton('Revisar',()=>void prepare(m,p.id,false,entry),'resolve');allowed=localAllowed();
  }else if(entry?.status==='denied'){
   btn=statusButton('Comprobar conexión',()=>void authorize(m),'retry-local');allowed=!!creds();
  }else if(entry&&!entry.attempted){
   btn=statusButton('Cancelar pendiente',()=>confirmCancel(m,entry),'cancel-pending');allowed=localAllowed();
  }else if(entry){
   btn=statusButton('Pendiente',()=>{},'pending');
  }else{
   btn=statusButton(p.disabled?'Reactivar':'Inhabilitar',()=>void prepare(m,p.id,p.disabled),p.disabled?'reactivate':'disable');
   allowed=p.disabled?m.authorized:localAllowed();
  }
  btn.dataset.code=p.id;btn.dataset.locked=String(!allowed);btn.disabled=busy||!allowed;
  row.append(desc,btn);m.results.append(row);
 }
}
function selectMode(m,mode){if(manager!==m||busy)return;clearConfirm(m);m.mode=mode;m.input.value='';renderManager(m);}
async function authorize(m){
 if(manager!==m||m.checking)return false;
 const box=creds();if(!box){m.authorized=false;announce(m,'Esta caja no está autorizada para modificar la disponibilidad.',true);renderManager(m);return false;}
 m.checking=true;m.retry.disabled=true;
 if(!queued().length)announce(m,'Comprobando conexión. Puedes inhabilitar en este dispositivo sin esperar.');
 try{
  const data=await post('list',box);
  if(manager!==m)return false;
  grant(box);m.authorized=true;m.data=data;lastPublicCheck=Date.now();
  for(const x of queued(box).filter(e=>e.status==='denied'))updateEntry(box,x,{status:'queued'});
  repaintLocal();
  announce(m,queued().length?'Conexión confirmada. Sincronizando pendientes.':'Conexión confirmada. Ocultar un producto no cambia existencias, precio ni historial.');
  void syncQueue();return true;
 }catch(e){
  m.authorized=false;
  if(e.status===403){deny(box);for(const x of queued(box).filter(q=>q.status==='queued'))updateEntry(box,x,{status:'denied'});repaintLocal();announce(m,'Windows rechazó la autorización. Revisa la vinculación.',true);}
  else announce(m,'Windows no responde. Puedes inhabilitar aquí; el cambio se guardará y sincronizará al recuperar la conexión.');
  return false;
 }finally{m.checking=false;m.retry.disabled=busy;renderManager(m);}
}
function confirmCancel(m,entry){
 if(manager!==m||busy||entry.attempted)return;
 clearConfirm(m);m.confirmation={cancel:entry,box:creds()};
 m.confirmBox.hidden=false;m.confirmBox.append(get('strong','¿Cancelar el cambio pendiente?'),get('p','El producto volverá a mostrarse aquí si el servidor no lo ha inhabilitado.'));
 m.confirmBox.append(statusButton('Sí, cancelar',()=>void commit(m),'confirm'),statusButton('Conservar pendiente',()=>clearConfirm(m),'cancel'));
}
async function prepare(m,id,active,replacing=null){
 if(manager!==m||busy||!codeOK(id)||(!active&&!activeCode(id)))return;
 clearConfirm(m);
 if(active||replacing){
  if(!await authorize(m))return;
  if(manager!==m)return;
 }
 if(!active&&!localAllowed())return;
 if(active&&(!m.data?.codes?.includes(id)&&!serverCodes.includes(id))){announce(m,'El producto ya está activo.');renderManager(m);return;}
 const p=api()?.known(id),name=p?.name||'Producto sin ficha actual',box=creds();
 if(!box)return;
 m.confirmation={id,active,expected:m.data&&Object.hasOwn(m.data.versions,id)?m.data.versions[id]:0,box,replacing,baseline:rev};
 const label=active?'Volverá a aparecer cuando Windows confirme la reactivación.':replacing?'Confirma nuevamente el cambio frente al estado actualizado del servidor.':'Dejará de aparecer de inmediato en esta caja. Se sincronizará en cuanto Windows responda.';
 m.confirmBox.hidden=false;m.confirmBox.append(get('strong',(active?'¿Reactivar ':'¿Inhabilitar ')+name+'?'),get('p',id+' · '+label+' Se conserva el historial y la existencia.'));
 const yes=statusButton(active?'Sí, reactivar':'Sí, inhabilitar',()=>void commit(m),'confirm');yes.dataset.disable=String(!active);
 m.confirmBox.append(yes,statusButton('Cancelar',()=>clearConfirm(m),'cancel'));
 try{m.confirmBox.scrollIntoView({block:'nearest',behavior:'instant'});yes.focus({preventScroll:true})}catch{}
}
async function commit(m){
 const c=m.confirmation;if(manager!==m||busy||!c)return;
 const box=creds();if(!same(box,c.box)){clearConfirm(m);m.authorized=false;announce(m,'Cambió la caja. Vuelve a comprobar la autorización.',true);renderManager(m);return}
 if(c.cancel){
  const existing=entryFor(c.cancel.code,box);
  if(existing&&existing.id===c.cancel.id&&!existing.attempted&&removeEntry(box,existing)){repaintLocal();announce(m,'Cambio pendiente cancelado.');}
  else announce(m,'El cambio ya se está sincronizando. Espera la confirmación antes de reactivarlo.',true);
  clearConfirm(m);renderManager(m);return;
 }
 if(!c.active){
  try{
   queueDisable(box,c.id,c.baseline,c.replacing);clearConfirm(m);
   m.mode='inactive';m.input.value='';
   announce(m,'Producto inhabilitado en esta caja. Cambio guardado; se sincronizará automáticamente al recuperar conexión.');
  }catch(e){announce(m,e.message||'No se pudo guardar el cambio local.',true);}
  renderManager(m);void syncQueue();return;
 }
 if(!m.authorized)return;
 setBusy(true);
 try{
  const prior=pending.get(c.id),write=prior&&prior.active===true&&prior.expected===c.expected&&prior.box===box.box?prior:{code:c.id,active:true,expected:c.expected,id:crypto.randomUUID(),box:box.box};
  pending.set(c.id,write);
  const data=await post('set',box,write);
  if(data.codes.includes(c.id))throw Error('No se confirmó la reactivación.');
  pending.delete(c.id);m.data=data;lastPublicCheck=Date.now();clearConfirm(m);
  m.mode='search';m.input.value='';announce(m,'Producto reactivado. Disponible nuevamente.');
 }catch(e){
  if([400,403,409].includes(e.status))pending.delete(c.id);
  clearConfirm(m);m.authorized=false;announce(m,(e.message||'No se confirmó el cambio.')+' Toca Comprobar conexión antes de repetir.',true);
 }finally{setBusy(false);renderManager(m);void refresh();}
}
function showManager(target=null){
 if(busy||!creds())return;
 if(manager){if(target)void prepare(manager,target,false);return}
 const dialog=get('dialog');dialog.id='nv3297-manager';dialog.setAttribute('aria-labelledby','nv3297-title');
 const header=get('header'),title=get('h2','Administrar productos');title.id='nv3297-title';
 const close=statusButton('Cerrar',closeManager,'close');header.append(title,close);
 const inner=get('div');inner.className='nv3297-inner';
 inner.append(get('p','Inhabilita temporalmente sin borrar el producto, o reactívalo cuando lo vuelvas a manejar.'));
 const tabs=get('div');tabs.className='nv3297-tabs';
 const tabSearch=statusButton('Buscar producto',()=>selectMode(m,'search'));tabSearch.dataset.mode='search';
 const tabInactive=statusButton('Inhabilitados',()=>selectMode(m,'inactive'));tabInactive.dataset.mode='inactive';tabs.append(tabSearch,tabInactive);
 const message=get('p');message.className='nv3297-message';message.setAttribute('role','status');
 const retry=statusButton('Comprobar conexión',()=>void authorize(m),'retry');
 const input=get('input');input.type='search';input.inputMode='search';input.autocomplete='off';input.setAttribute('aria-label','Buscar productos');
 const confirmBox=get('section');confirmBox.className='nv3297-confirm';confirmBox.hidden=true;
 const results=get('div');results.id='nv3297-results';
 inner.append(tabs,message,retry,input,confirmBox,results);dialog.append(header,inner);
 const m={dialog,close,tabSearch,tabInactive,message,retry,input,confirmBox,results,authorized:false,checking:false,mode:target||actualCodes().length===0?'search':'inactive',confirmation:null};
 manager=m;input.addEventListener('input',()=>{clearConfirm(m);renderManager(m)});
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)closeManager()});
 dialog.addEventListener('close',()=>{if(manager===m)manager=null;dialog.remove()},{once:true});
 document.body.append(dialog);
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
 renderManager(m);
 if(target){input.value=target;renderManager(m);void prepare(m,target,false);}void authorize(m);
}
let quickDialog=null;
function updateCardAccess(){document.documentElement.classList.toggle('nv3299-can-disable',localAllowed());}
function canDisable(id){return localAllowed()&&activeCode(id)&&!api()?.inactive(id);}
function quickDisable(id){
 if(quickDialog||manager||busy||!canDisable(id))return false;
 const box=creds(),p=api()?.known(id),baseline=rev;if(!p||!box)return false;
 const dialog=get('dialog');dialog.id='nv3299-confirm';dialog.setAttribute('aria-labelledby','nv3299-question');
 const title=get('h2','¿Seguro que lo quieres inhabilitar?');title.id='nv3299-question';
 const name=get('p',p.name);name.className='nv3299-name';
 const detail=get('p','Código '+id+' · Se ocultará del catálogo en este dispositivo y se sincronizará al recuperar la conexión.');
 const error=get('p');error.setAttribute('role','alert');error.hidden=true;
 const controls=get('div');controls.className='nv3299-actions';
 const finish=()=>{if(quickDialog!==dialog)return;quickDialog=null;if(typeof dialog.close==='function'&&dialog.open)dialog.close();dialog.remove();};
 const cancel=statusButton('Cancelar',finish);
 const yes=statusButton('Sí, inhabilitar',()=>{
  if(quickDialog!==dialog||yes.disabled)return;
  if(!same(box,creds())||!canDisable(id)){error.textContent='Cambió la autorización o el producto. Cierra y comprueba su estado.';error.hidden=false;return;}
  yes.disabled=true;cancel.disabled=true;
  try{
   queueDisable(box,id,baseline);
   finish();
   const prior=document.querySelector('#nv3299-notice');if(prior)prior.remove();
   const msg=get('div','✓ Producto inhabilitado. Se sincronizará automáticamente.');msg.id='nv3299-notice';msg.setAttribute('role','status');document.body.append(msg);setTimeout(()=>msg.remove(),3000);
   void syncQueue();
  }catch(e){error.hidden=false;error.textContent=e.message||'No se pudo guardar el cambio.';yes.disabled=false;cancel.disabled=false;}
 });
 yes.className='nv3299-yes';controls.append(cancel,yes);dialog.append(title,name,detail,error,controls);
 quickDialog=dialog;dialog.addEventListener('cancel',e=>{e.preventDefault();finish()});
 dialog.addEventListener('close',()=>{if(quickDialog===dialog)quickDialog=null;dialog.remove()},{once:true});
 document.body.append(dialog);
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
 try{cancel.focus({preventScroll:true})}catch{}
 return true;
}
let lastAdminScope=null;
function admin(){
 const box=creds(),anchor=document.querySelector('#catalogo .search-wrap'),linked=!!box;updateCardAccess();
 if(!button&&anchor){button=statusButton('Productos inhabilitados',()=>showManager());button.id='nv3297-manage';anchor.after(button);}
 const key=scope(box);if(button&&lastAdminScope!==key){lastAdminScope=key;button.hidden=!linked;const next=effectiveCodes();if(JSON.stringify(next)!==JSON.stringify(api()?.codes?.()||[]))repaintLocal();else updateButton();}
 if(manager&&!linked){manager.authorized=false;clearConfirm(manager);announce(manager,'Esta caja ya no está autorizada para editar.',true);renderManager(manager);}
}
function disabledSyncState(){
 const box=creds();if(!box)return null;
 const rows=queued(box),prefix=QUEUE+scope(box)+':';
 let invalid=0;for(const k of Object.keys(localStorage).filter(k=>k.startsWith(prefix)))if(!rows.some(x=>keyFor(box,x.code)===k))invalid++;
 return {pendientes:rows.length,revision:rows.filter(x=>x.status!=='queued').length,ilegibles:invalid,sincronizando:!!syncing};
}
window.NAVARRO_INHABILITAR_V1=Object.freeze({estadoSincronizacion:disabledSyncState,can:canDisable,quick:quickDisable,open:id=>showManager(id),gestionar:()=>showManager(),refresh});
const start=()=>{accept(read(storage));admin();void refresh();void syncQueue();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('pageshow',()=>{void refresh();admin();void syncQueue()});
window.addEventListener('online',()=>{void refresh();admin();void syncQueue()});
window.addEventListener('focus',()=>{void refresh();admin();void syncQueue()});
window.addEventListener('navarro:stock-refresh',admin);
window.addEventListener('navarro:puente-estado',admin);
window.addEventListener('storage',e=>{if(e.key===storage){accept(read(storage));updateButton()}else if(e.key?.startsWith(QUEUE)){repaintLocal();if(manager&&!busy)renderManager(manager);}else admin()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){void refresh();admin();void syncQueue();}});
setInterval(()=>{void refresh();admin();void syncQueue();},15000);
})();
