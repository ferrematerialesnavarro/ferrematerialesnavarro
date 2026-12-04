/* NAVARRO 360 V3065: sugerencias opcionales, por familia y diámetro del catálogo.
   Solo conexiones rectas de igual diámetro y adhesivos explícitos CPVC/PVC.
   Nunca añade sin un toque ni cambia cantidades, precios o stock directamente. */
(function(){
'use strict';
const ROWS=[["7777000489","CPVC","1”","codo","CODO 90° CPVC DE 1 PULGADA"],["7777000500","CPVC","1”","cople","COPLE CPVC DE 1 PULGADA"],["7777000501","CPVC","1”","tee","TEE CPVC DE 1 PULGADA"],["7777000477","CPVC","1”","tubo","TUBO CREMA CPVC DE 1 PULGADA (POR TRAMO)"],["7777000479","CPVC","1”","tubo","TUBO AZUL CPVC DE 1 PULGADA (POR TRAMO)"],["7777000485","CPVC","1”","tubo","TUBO CREMA CPVC DE 1 PULGADA (POR METRO)"],["7777000487","CPVC","1”","tubo","TUBO AZUL CPVC DE 1 PULGADA (POR METRO)"],["7777000491","CPVC","½”","codo","CODO 90° CPVC DE MEDIA"],["7777000498","CPVC","½”","cople","COPLE CPVC DE MEDIA"],["7777000503","CPVC","½”","tee","TEE CPVC DE MEDIA"],["7777000476","CPVC","½”","tubo","TUBO CREMA CPVC DE MEDIA (POR TRAMO)"],["7777000481","CPVC","½”","tubo","TUBO AZUL CPVC DE MEDIA  (POR TRAMO)"],["7777000482","CPVC","½”","tubo","TUBO CREMA CPVC DE MEDIA (POR METRO)"],["7777000486","CPVC","½”","tubo","TUBO AZUL CPVC DE MEDIA  (POR METRO)"],["7777000490","CPVC","¾”","codo","CODO 90° CPVC DE 3 CUARTOS"],["7777000499","CPVC","¾”","cople","COPLE CPVC DE 3 CUARTOS"],["7777000502","CPVC","¾”","tee","TEE CPVC DE 3 CUARTOS"],["7777000475","CPVC","¾”","tubo","TUBO CREMA CPVC DE 3 CUARTOS (POR TRAMO)"],["7777000480","CPVC","¾”","tubo","TUBO AZUL CPVC DE 3 CUARTOS  (POR TRAMO)"],["7777000483","CPVC","¾”","tubo","TUBO AZUL CPVC DE 3 CUARTOS  (POR METRO)"],["7777000484","CPVC","¾”","tubo","TUBO CREMA CPVC DE 3 CUARTOS (POR METRO)"],["7777001248","Hidráulico","1¼”","codo","CODO 90° HIDRAULICO 1 PULGADA UN CUARTO"],["7777001222","Hidráulico","1¼”","cople","COPLE  HIDRAULICO 1 PULGADA UN CUARTO"],["7777001208","Hidráulico","1¼”","tee","TEE HIDRAULICO 1 PULGADA UN CUARTO"],["7777001189","Hidráulico","1¼”","tubo","TUBO DE HIDRAULICO C.40 DE 1 PULGADA UN CUARTO (TRAMO)"],["7777001697","Hidráulico","1¼”","tubo","TUBO DE HIDRAULICO C.40 DE 1 PULGADA UN CUARTO (METRO)"],["7777001247","Hidráulico","1½”","codo","CODO 90° HIDRAULICO 1 PULGADA Y MEDIA"],["7777001221","Hidráulico","1½”","cople","COPLE HIDRAULICO 1 PULGADA Y MEDIA"],["7777001207","Hidráulico","1½”","tee","TEE HIDRAULICO 1 PULGADA Y MEDIA"],["7777001188","Hidráulico","1½”","tubo","TUBO DE HIDRAULICO C.40 DE 1 PULGADA Y MEDIA (TRAMO)"],["7777001696","Hidráulico","1½”","tubo","TUBO DE HIDRAULICO C.40 DE 1 PULGADA Y MEDIA (METRO)"],["7777001249","Hidráulico","1”","codo","CODO 90° HIDRAULICO 1 PULGADA"],["7777001223","Hidráulico","1”","cople","COPLE HIDRAULICO 1 PULGADA"],["7777001209","Hidráulico","1”","tee","TEE HIDRAULICO 1 PULGADA"],["7777001190","Hidráulico","1”","tubo","TUBO DE HIDRAULICO C.40 DE 1 PULGADA (TRAMO)"],["7777001698","Hidráulico","1”","tubo","TUBO DE HIDRAULICO C.40 DE 1 PULGADA (METRO)"],["7777001246","Hidráulico","2”","codo","CODO 90° HIDRAULICO 2 PULGADAS"],["7777001220","Hidráulico","2”","cople","COPLE HIDRAULICO 2 PULGADAS"],["7777001206","Hidráulico","2”","tee","TEE HIDRAULICO 2 PULGADAS"],["7777001187","Hidráulico","2”","tubo","TUBO DE HIDRAULICO C.40 DE 2 PULGADAS (TRAMO)"],["7777001695","Hidráulico","2”","tubo","TUBO DE HIDRAULICO C.40 DE 2 PULGADAS (METRO)"],["7777001251","Hidráulico","½”","codo","CODO 90° HIDRAULICO DE MEDIA"],["7777001225","Hidráulico","½”","cople","COPLE HIDRAULICO DE MEDIA"],["7777001211","Hidráulico","½”","tee","TEE HIDRAULICO DE MEDIA"],["7777001192","Hidráulico","½”","tubo","TUBO DE HIDRAULICO C.40 DE MEDIA"],["7777001193","Hidráulico","½”","tubo","TUBO HIDRAULICO LIGERO DE MEDIA"],["7777001250","Hidráulico","¾”","codo","CODO 90° HIDRAULICO 3 CUARTOS"],["7777001224","Hidráulico","¾”","cople","COPLE HIDRAULICO 3 CUARTO"],["7777001210","Hidráulico","¾”","tee","TEE HIDRAULICO 3 CUARTOS"],["7777001191","Hidráulico","¾”","tubo","TUBO DE HIDRAULICO C.40 DE 3 CUARTOS (TRAMO)"],["7777001699","Hidráulico","¾”","tubo","TUBO DE HIDRAULICO C.40 DE 3 CUARTOS (METRO)"],["7777000573","PPR / Termofusión","1”","codo","CODO 90° PPR DE 1 PULGADA (TERMO FUSION)"],["7777000586","PPR / Termofusión","1”","cople","COPLE PPR DE 1 PULGADA (TERMO FUSION)"],["7777000601","PPR / Termofusión","1”","tee","TEE PPR DE 1 PULGADA (TERMO FUSION)"],["7777000570","PPR / Termofusión","1”","tubo","TUBO PPR DE 1 PULGADA POR TRAMO (TERMO FUSION)"],["7777000572","PPR / Termofusión","½”","codo","CODO 90° PPR DE MEDIA (TERMO FUSION)"],["7777000588","PPR / Termofusión","½”","cople","COPLE PPR DE MEDIA (TERMO FUSION)"],["7777000604","PPR / Termofusión","½”","tee","TEE PPR DE MEDIA (TERMO FUSION)"],["7777000569","PPR / Termofusión","½”","tubo","TUBO PPR DE MEDIA POR TRAMO (TERMO FUSION)"],["7777000318","PPR / Termofusión","¾”","codo","CODO 90° PPR DE 3 CUARTOS (TERMO FUSION)"],["7777000319","PPR / Termofusión","¾”","cople","COPLE PPR DE 3 CUARTOS (TERMO FUSION)"],["7777000603","PPR / Termofusión","¾”","tee","TEE PPR DE 3 CUARTOS (TERMO FUSION)"],["7777000317","PPR / Termofusión","¾”","tubo","TUBO PPR DE 3 CUARTOS POR TRAMO (TERMO FUSION)"],["7777000628","PVC","1½”","codo","CODO 90° PVC 1 Y MEDIA"],["7777000631","PVC","1½”","cople","COPLE PVC 1 Y MEDIA"],["7777001390","PVC","1½”","cople","COPLE PVC 1 PULGADA Y MEDIA"],["7777000630","PVC","1½”","tee","TEE PVC 1 Y MEDIA"],["7777000626","PVC","1½”","tubo","TUBO PVC 1 Y MEDIA PULGADA POR TRAMO"],["7777000627","PVC","1½”","tubo","TUBO PVC 1 Y MEDIA PULGADA POR METRO"],["7777001409","PVC","2”","codo","CODO 90° PVC 2 PULGADAS"],["7777001389","PVC","2”","cople","COPLE PVC 2 PULGADAS"],["7777001399","PVC","2”","tee","TEE PVC 2 PULGADAS"],["7777001410","PVC","2”","tubo","TUBO PVC 2 PULGADAS POR METRO"],["7777001411","PVC","2”","tubo","TUBO PVC 2 PULGADAS POR TRAMO"],["7777001408","PVC","3”","codo","CODO 90° PVC 3 PULGADAS"],["7777001388","PVC","3”","cople","COPLE PVC 3 PULGADAS"],["7777001400","PVC","3”","tee","TEE PVC 3 PULGADAS"],["7777001412","PVC","3”","tubo","TUBO PVC 3 PULGADAS POR METRO"],["7777001413","PVC","3”","tubo","TUBO PVC 3 PULGADAS POR TRAMO"],["7777001407","PVC","4”","codo","CODO 90° PVC 4 PULGADAS"],["7777001387","PVC","4”","cople","COPLE PVC 4 PULGADAS"],["7777001397","PVC","4”","tee","TEE PVC 4 PULGADAS"],["7777001084","PVC","4”","tubo","TUBO PVC 4 PULGADAS POR TRAMO"],["7777001085","PVC","4”","tubo","TUBO PVC 4 PULGADAS POR METRO"],["7777001406","PVC","6”","codo","CODO 90° PVC 6 PULGADAS"],["7777001386","PVC","6”","cople","COPLE PVC 6 PULGADAS"],["7777001396","PVC","6”","tee","TEE PVC 6 PULGADAS"],["7777001082","PVC","6”","tubo","TUBO PVC 6 PULGADAS POR TRAMO"],["7777001083","PVC","6”","tubo","TUBO PVC 6 PULGADAS POR METRO"],["7503007746245","CPVC","","pegamento","CONTAC PEGAMENTO PARA CPVC 475 ML"],["7501199467139","PVC","","pegamento","PEGAMENTO PVC TANGIT 50 ML"],["7503007746092","PVC","","pegamento","PEGAMENTO PVC CONTACT 60ML"],["7501199462202","PVC","","pegamento","PEGAMENTO PVC UN CUARTO TANGIT"],["7503007746238","CPVC","","pegamento","PEGAMENTO CPVC CONTACT DE UN CUARTO"],["7503007746221","CPVC","","pegamento","PEGAMENTO CPVC UN OCTAVO"]];
function suggestions(rows,cart,get,read){
 const valid=r=>{const p=get(r[0]);return p&&p.name===r[4]&&Number.isSafeInteger(p.cents)&&p.cents>0?p:null};
 const active=rows.filter(r=>cart[r[0]]>0&&valid(r));
 const groups=new Map();
 for(const r of active)if(r[3]==='tubo'){const key=r[1]+'|'+r[2];if(!groups.has(key))groups.set(key,r);}
 const out=[],used=new Set();
 for(const anchor of groups.values()){
  const [,material,size]=anchor;
  for(const kind of ['codo','cople','tee','pegamento']){
   if(kind==='pegamento'&&!['PVC','CPVC'].includes(material))continue;
   const matches=r=>r[1]===material&&r[3]===kind&&(kind==='pegamento'||r[2]===size);
   if(active.some(matches))continue;
   const options=[];
   for(const r of rows){
    if(!matches(r)||cart[r[0]]>0||used.has(r[0]))continue;
    const p=valid(r);if(!p)continue;
    const info=read(r[0]);
    if(info?.negative||Number.isFinite(info?.stock)&&info.stock<=0)continue;
    options.push({id:r[0],name:p.name,cents:p.cents,material,size:kind==='pegamento'?'':size,kind,confirmed:info?.confirmed===true&&Number.isFinite(info.stock)&&info.stock>0,stock:info?.stock??null});
   }
   options.sort((a,b)=>Number(b.confirmed)-Number(a.confirmed)||a.cents-b.cents||a.id.localeCompare(b.id));
   if(options.length){out.push(options[0]);used.add(options[0].id);}
   if(out.length>=12)return out;
  }
 }
 return out;
}
window.NAVARRO_COMPLEMENTOS_V3065=Object.freeze({suggestions,version:3065});
const $=id=>document.getElementById(id),money=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
function init(){
 const cartHost=$('cart-items'),bottom=document.querySelector('.drawer-bottom');
 if(!cartHost||!bottom||$('nv-complementos-v3065'))return;
 const button=document.createElement('button');button.type='button';button.id='nv-complementos-v3065';button.hidden=true;
 button.style.cssText='display:block;width:100%;min-height:36px;margin:2px 0 6px;background:#f3f8f4;border:1px solid #bfd3c4;border-radius:9px;color:#205e40;font:750 13px system-ui;cursor:pointer';
 const css=document.createElement('style');css.textContent='#nv-complementos-v3065[hidden]{display:none!important}#nv-complementos-dialog::backdrop{background:#102e2280}';
 document.head.append(css);bottom.prepend(button);
 let list=[],dialog=null,frame=0,signature='',busy=false;
 function current(){
  const cart=window.NAVARRO_CARRITO_EN_VIVO_V66?.snapshot?.()||{};
  const get=window.NAVARRO_PRECIOS_CATALOGO?.get;
  if(typeof get!=='function')return [];
  const read=window.NAVARRO_INVENTARIO_V22?.lectorExistencias?.()||(()=>null);
  return suggestions(ROWS,cart,get,read);
 }
 function close(){if(dialog?.open)dialog.close();dialog?.remove();dialog=null;signature=''}
 function render(force=false){
  try{list=current()}catch{list=[]}
  button.hidden=!list.length;button.textContent='✦ Complementos sugeridos ('+list.length+')';
  if(!dialog?.open)return;
  const sig=JSON.stringify(list);if(!force&&sig===signature)return;signature=sig;
  const host=dialog.querySelector('[data-list]');host.replaceChildren();
  if(!list.length){const p=document.createElement('p');p.textContent='No hay más sugerencias para este carrito.';host.append(p);return}
  for(const p of list){
   const item=document.createElement('div');item.style.cssText='padding:10px 0;border-top:1px solid #d8e5db';
   const title=document.createElement('strong');title.textContent=p.name;
   const desc=document.createElement('small');desc.style.cssText='display:block;margin:5px 0;color:#50675a';desc.textContent=p.material+(p.size?' · '+p.size:'')+' · '+money.format(p.cents/100)+' · '+(p.confirmed?'Existencia '+p.stock:Number.isFinite(p.stock)?'Última existencia registrada: '+p.stock:'Existencia por confirmar');
   const add=document.createElement('button');add.type='button';add.textContent='+ Agregar 1';add.style.cssText='min-height:40px;background:#205e40;color:#fff;border:0;border-radius:9px;padding:8px 14px;font-weight:750';
   add.onclick=()=>{
    if(busy)return;
    try{
     const actual=current().find(x=>x.id===p.id);
     const note=dialog.querySelector('[role="status"]');
     if(!actual){note.textContent='La sugerencia cambió; revisa la lista.';render(true);return}
     if(window.NAVARRO_CART_STORAGE_V3057?.ok?.()===false){note.textContent='Revisa el guardado del carrito antes de agregar.';return}
     if(actual.cents!==p.cents){note.textContent='El precio cambió. Revisa el nuevo importe antes de agregar.';render(true);return}
     const api=window.NAVARRO_ESCANER_AGREGAR;if(typeof api!=='function'){note.textContent='Recarga la página.';return}
     busy=true;add.disabled=true;
     const r=api(actual.id);note.textContent=r?.ok?'✓ '+actual.name+' agregado.':(r?.reason||'Revisa el carrito antes de repetir.');
    }catch{if(dialog)dialog.querySelector('[role="status"]').textContent='No se confirmó el agregado. Revisa el carrito.'}
    finally{busy=false;render(true)}
   };
   item.append(title,desc,add);host.append(item);
  }
 }
 function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;render()})}
 button.onclick=()=>{
  close();list=current();if(!list.length){render();return}
  dialog=document.createElement('dialog');dialog.id='nv-complementos-dialog';dialog.style.cssText='width:min(90vw,440px);max-height:78dvh;overflow:auto;box-sizing:border-box;border:1px solid #bad2c0;border-radius:14px;padding:14px;background:#fff;color:#183b29;font:14px system-ui';
  const h=document.createElement('h3');h.textContent='Complementos para tu compra';
  const n=document.createElement('p');n.textContent='Sugerencias por material y medida nominal. Verifica tipo de unión, presión y aplicación antes de instalar. No se agregan automáticamente.';
  const note=document.createElement('p');note.setAttribute('role','status');
  const host=document.createElement('div');host.dataset.list='1';
  const exit=document.createElement('button');exit.type='button';exit.textContent='Cerrar';exit.style.cssText='width:100%;min-height:44px;border:1px solid #bed4c5;border-radius:9px;color:#205e40;background:#edf6ef;font-weight:750;margin-top:8px';exit.onclick=close;
  dialog.append(h,n,note,host,exit);document.body.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.showModal();render(true);
 };
 new MutationObserver(schedule).observe(cartHost,{childList:true,subtree:true});
 for(const ev of ['navarro:stock-refresh','navarro:precio-oficial-confirmado','pageshow','storage'])window.addEventListener(ev,schedule);
 render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();