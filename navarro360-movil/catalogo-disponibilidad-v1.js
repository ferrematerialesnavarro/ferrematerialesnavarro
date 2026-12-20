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
let rev=-1,busy=false,refreshing=null,button;
const pending=new Map();
function accept(data){
 if(data?.ok!==true||!Number.isSafeInteger(data.revision)||data.revision<rev||!Array.isArray(data.codes)||data.codes.length>30000||
   !data.codes.every(codeOK)||new Set(data.codes).size!==data.codes.length)return false;
 if(data.revision===rev){if(JSON.stringify(data.codes)!==JSON.stringify(api()?.codes()))return false;return api()?.hasRejections?.()?api().apply(data.codes,data.revision):true;}
 if(!api()?.apply(data.codes,data.revision))return false;
 rev=data.revision;
 try{localStorage.setItem(storage,JSON.stringify({ok:true,revision:rev,codes:data.codes}))}catch{}
 return true;
}
async function post(op,box,input={}){
 const result=await fetch(host,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000),
 headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...box,...input})});
 if(!same(box,creds()))throw Error('Cambió la caja. Vuelve a abrir el producto.');
 if(!result.ok){const error=Error(result.status===409?'El estado cambió en otra caja. Revisa la ficha antes de confirmar nuevamente.':
  result.status===403?'Windows no confirmó esta caja vinculada.':'No se confirmó el cambio. Consulta la lista antes de repetir.');error.status=result.status;throw error;}
 const data=await result.json();
 if(!accept(data)||!data.versions||typeof data.versions!=='object')throw Error('No se pudo comprobar el estado. Actualiza antes de repetir.');
 return data;
}
function refresh(){
 if(refreshing||document.hidden||navigator.onLine===false)return refreshing;
 refreshing=fetch(host,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(7000)})
 .then(r=>r.ok?r.json():null).then(data=>{if(data)accept(data)}).catch(()=>{}).finally(()=>{refreshing=null});
 return refreshing;
}
function statusButton(text,fn){const b=get('button',text);b.type='button';b.onclick=fn;b.className='btn btn-outline';b.style.margin='4px';return b}
function activeCode(id){return api()?.known(id)?.id===id&&codeOK(id);}
async function ask(id,active){
 if(busy||!activeCode(id))return;
 const box=creds();if(!box)return;
 const item=api().known(id);busy=true;
 try{
  const data=await post('list',box);
  if(data.codes.includes(id)!==active){pending.delete(id);alert('El producto ya tiene ese estado.');return;}
  if(!confirm((active?'¿Volver a ofrecer ':'¿Inhabilitar ')+item.name+' ('+id+')?\nNo cambia su stock, precio ni historial.'))return;
  const expected=Object.hasOwn(data.versions,id)?data.versions[id]:0;
  const prior=pending.get(id);
  const write=prior&&prior.active===active&&prior.expected===expected&&prior.box===box.box?prior:{code:id,active,expected,id:crypto.randomUUID(),box:box.box};
  pending.set(id,write);
  const saved=await post('set',box,write);
  if(saved.codes.includes(id)===active)throw Error('No se confirmó el cambio. Revisa la lista antes de repetir.');
  pending.delete(id);
  alert(active?'Producto reactivado.':'Producto inhabilitado.');
 }catch(e){if([400,403,409].includes(e.status))pending.delete(id);alert(e.message||'No se confirmó el cambio. Revisa la lista antes de repetir.');}
 finally{busy=false;void refresh();}
}
async function list(){
 const c=creds();if(!c||busy)return;
 busy=true;
 try{
   const data=await post('list',c);
   const dlg=get('dialog'),heading=get('h2','Productos inhabilitados');
   dlg.style.cssText='width:min(92vw,560px);max-height:80dvh;border:1px solid #b8d5c0;border-radius:12px;color:#18382a;padding:16px;box-sizing:border-box';
   dlg.append(heading,statusButton('Cerrar',()=>dlg.close()));
   if(!data.codes.length)dlg.append(get('p','No hay productos inhabilitados.'));
   else for(const id of data.codes){
     const row=get('div');row.style.cssText='padding:8px 0;border-bottom:1px solid #ddd';
     row.append(get('strong',(api()?.known(id)?.name||'Producto')+' · '+id));
     if(activeCode(id))row.append(statusButton('Reactivar',()=>{dlg.close();void ask(id,true)}));
     dlg.append(row);
   }
   dlg.addEventListener('close',()=>dlg.remove(),{once:true});document.body.append(dlg);dlg.showModal();
 }catch(e){alert(e.message||'No se pudo consultar esta lista.');}
 finally{busy=false;}
}
function admin(){
 const admin=document.querySelector('#catalogo .search-wrap'),linked=!!creds();
 if(!button&&admin){button=statusButton('Productos inhabilitados',()=>void list());admin.after(button);}
 if(button)button.hidden=!linked;
}
window.NAVARRO_INHABILITAR_V1=Object.freeze({can:id=>!!creds()&&activeCode(id),open:id=>void ask(id,false),refresh});
const start=()=>{accept(read(storage));void refresh();admin();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('pageshow',()=>{void refresh();admin()});
window.addEventListener('online',()=>{void refresh();admin()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){void refresh();admin();}});
setInterval(()=>{void refresh();admin();},30000);
})();
