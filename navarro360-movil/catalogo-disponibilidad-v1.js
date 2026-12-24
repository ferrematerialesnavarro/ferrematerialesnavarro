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
let rev=-1,busy=false,refreshing=null,button,manager=null,lastPublicCheck=0;
const pending=new Map();
function accept(data){
 if(data?.ok!==true||!Number.isSafeInteger(data.revision)||data.revision<rev||!Array.isArray(data.codes)||data.codes.length>30000||
   !data.codes.every(codeOK)||new Set(data.codes).size!==data.codes.length)return false;
 if(data.revision===rev){if(JSON.stringify(data.codes)!==JSON.stringify(api()?.codes()))return false;return api()?.hasRejections?.()?api().apply(data.codes,data.revision):true;}
 if(!api()?.apply(data.codes,data.revision))return false;
 rev=data.revision;
 updateButton();if(manager&&!busy)renderManager(manager);
 try{localStorage.setItem(storage,JSON.stringify({ok:true,revision:rev,codes:data.codes}))}catch{}
 return true;
}
async function post(op,box,input={}){
 const result=await fetch(host,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000),
 headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...box,...input})});
 if(!same(box,creds()))throw Error('Cambió la caja. Vuelve a abrir el producto.');
 if(!result.ok){const error=Error(result.status===409?'El estado cambió en otra caja. Revisa la ficha antes de confirmar nuevamente.':
  result.status===403?'Windows no confirmó esta caja vinculada.':result.status===503?'Windows no está disponible para autorizar este cambio. Vuelve a intentarlo cuando responda.':'No se confirmó el cambio. Consulta la lista antes de repetir.');error.status=result.status;throw error;}
 const data=await result.json();
 if(!accept(data)||!data.versions||typeof data.versions!=='object')throw Error('No se pudo comprobar el estado. Actualiza antes de repetir.');
 return data;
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
 const label='Productos inhabilitados ('+actualCodes().length+')';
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
 for(const b of manager.dialog.querySelectorAll('[data-action="disable"],[data-action="reactivate"],[data-action="confirm"],[data-action="cancel"],[data-mode]'))b.disabled=value||(!manager.authorized&&['disable','reactivate','confirm'].includes(b.dataset.action));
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
  rows=codes.map(id=>({id,name:api()?.known(id)?.name||'Producto sin ficha actual',disabled:true})).filter(x=>(x.name+' '+x.id).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().includes(raw));
  if(!rows.length){m.results.append(get('p',codes.length?'No hay coincidencias en inhabilitados.':'No hay productos inhabilitados.'));return}
 }
 for(const p of rows){
  const row=get('div');row.className='nv3297-row';
  const desc=get('div');desc.append(get('strong',p.name),get('small',p.id+' · '+(p.disabled?'No se ofrece':'Activo')));
  const btn=statusButton(p.disabled?'Reactivar':'Inhabilitar',()=>void prepare(m,p.id,p.disabled),p.disabled?'reactivate':'disable');
  btn.dataset.code=p.id;btn.disabled=busy||!m.authorized;
  row.append(desc,btn);m.results.append(row);
 }
}
function selectMode(m,mode){if(manager!==m||busy)return;clearConfirm(m);m.mode=mode;m.input.value='';renderManager(m);}
async function authorize(m){
 if(manager!==m||busy)return false;
 const box=creds();if(!box){m.authorized=false;announce(m,'Esta caja no está autorizada para modificar la disponibilidad.',true);renderManager(m);return false;}
 setBusy(true);m.authorized=false;announce(m,'Consultando estado y autorización…');
 try{
  const data=await post('list',box);
  if(manager!==m)return false;
  m.authorized=true;m.data=data;lastPublicCheck=Date.now();
  announce(m,'Conexión confirmada. Ocultar un producto no cambia existencias, precio ni historial.');
  return true;
 }catch(e){
  announce(m,(e.message||'No se pudo autorizar la caja.')+' Se muestra la última lista conocida; no se aplicó ningún cambio.',true);
  return false;
 }finally{setBusy(false);renderManager(m);}
}
async function prepare(m,id,active){
 if(manager!==m||busy||!codeOK(id)||(!active&&!activeCode(id)))return;
 clearConfirm(m);
 // Check backend identity and latest revision immediately before presenting the confirmation.
 if(!await authorize(m)||manager!==m)return;
 const data=m.data;
 if(data.codes.includes(id)!==active){announce(m,'El producto ya tiene ese estado. Lista actualizada.');renderManager(m);return}
 const name=api()?.known(id)?.name||'Producto sin ficha actual';
 m.confirmation={id,active,expected:Object.hasOwn(data.versions,id)?data.versions[id]:0,box:creds()};
 const label=active?'Volverá a aparecer en la tienda.':'Dejará de aparecer en la tienda y no se podrá agregar a una venta nueva.';
 m.confirmBox.hidden=false;m.confirmBox.append(get('strong',(active?'¿Reactivar ':'¿Inhabilitar ')+name+'?'),get('p',id+' · '+label+' Se conserva el historial y la existencia.'));
 const yes=statusButton(active?'Sí, reactivar':'Sí, inhabilitar',()=>void commit(m),'confirm');yes.dataset.disable=String(!active);
 m.confirmBox.append(yes,statusButton('Cancelar',()=>clearConfirm(m),'cancel'));
 try{m.confirmBox.scrollIntoView({block:'nearest',behavior:'instant'});yes.focus({preventScroll:true})}catch{}
}
async function commit(m){
 const c=m.confirmation;if(manager!==m||busy||!c||!m.authorized)return;
 const box=creds();if(!same(box,c.box)){clearConfirm(m);m.authorized=false;announce(m,'Cambió la caja. Vuelve a comprobar la autorización.',true);renderManager(m);return}
 setBusy(true);
 try{
  const prior=pending.get(c.id);
  const write=prior&&prior.active===c.active&&prior.expected===c.expected&&prior.box===box.box?prior:{code:c.id,active:c.active,expected:c.expected,id:crypto.randomUUID(),box:box.box};
  pending.set(c.id,write);
  const data=await post('set',box,write);
  if(data.codes.includes(c.id)===c.active)throw Error('No se confirmó el cambio. Consulta la lista antes de repetir.');
  pending.delete(c.id);m.data=data;lastPublicCheck=Date.now();clearConfirm(m);
  m.mode=c.active?'search':'inactive';m.input.value='';
  announce(m,c.active?'Producto reactivado. Disponible nuevamente.':'Producto inhabilitado. Ya no se ofrece en el catálogo.');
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
 const m={dialog,close,tabSearch,tabInactive,message,retry,input,confirmBox,results,authorized:false,mode:target||actualCodes().length===0?'search':'inactive',confirmation:null};
 manager=m;input.addEventListener('input',()=>{clearConfirm(m);renderManager(m)});
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)closeManager()});
 dialog.addEventListener('close',()=>{if(manager===m)manager=null;dialog.remove()},{once:true});
 document.body.append(dialog);
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
 renderManager(m);
 if(target){input.value=target;renderManager(m);void prepare(m,target,false);}else void authorize(m);
}
function admin(){
 const anchor=document.querySelector('#catalogo .search-wrap'),linked=!!creds();
 if(!button&&anchor){button=statusButton('Productos inhabilitados',()=>showManager());button.id='nv3297-manage';anchor.after(button);}
 if(button){button.hidden=!linked;updateButton();}
 if(manager&&!linked){manager.authorized=false;clearConfirm(manager);announce(manager,'Esta caja ya no está autorizada para editar.',true);renderManager(manager);}
}
window.NAVARRO_INHABILITAR_V1=Object.freeze({can:id=>!!creds()&&activeCode(id)&&!api()?.inactive(id),open:id=>showManager(id),gestionar:()=>showManager(),refresh});
const start=()=>{accept(read(storage));void refresh();admin();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('pageshow',()=>{void refresh();admin()});
window.addEventListener('online',()=>{void refresh();admin()});
window.addEventListener('focus',()=>{void refresh();admin()});
window.addEventListener('navarro:stock-refresh',admin);
window.addEventListener('navarro:puente-estado',admin);
window.addEventListener('storage',e=>{if(e.key===storage){accept(read(storage));updateButton()}else admin()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){void refresh();admin();}});
setInterval(()=>{void refresh();admin();},15000);
})();
