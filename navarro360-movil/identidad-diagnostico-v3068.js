/* V3068: diagnóstico de identidad. Solo consulta, no reasigna ni escribe datos. */
(function(){
'use strict';
if(window.NAVARRO_IDENTIDAD_DIAG_V3068)return;
const BOXES=['COMPUTADORA','PABLO','DIANA','GOLI'];
const normal=x=>BOXES.includes(String(x||'').trim().toUpperCase())?String(x).trim().toUpperCase():null;
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const validUrl=u=>typeof u==='string'&&/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)\/?$/.test(u);
const token=t=>typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);
const uuid=t=>typeof t==='string'&&/^[a-f0-9-]{36}$/i.test(t);
function summarize(pair,sales,local,verified){
 const inv=normal(verified),report=normal(sales),label=normal(local);
 if(!pair)return 'Sin impresora vinculada en esta aplicación; se comporta como invitado.';
 if(!inv)return 'Impresora vinculada; falta confirmar la caja en Windows.';
 if(report&&report!==inv)return 'CONFLICTO: ventas e inventario reconocen cajas distintas. No finalices ventas hasta corregirlo.';
 if(label&&label!==inv)return 'El nombre local no coincide con Windows. Revisa antes de finalizar ventas.';
 if(!report)return 'Inventario confirmado; falta verificar el vínculo automático de ventas.';
 return 'Identidades coincidentes: '+inv+'. Verifica que sea la caja física correcta.';
}
window.NAVARRO_IDENTIDAD_DIAG_V3068=Object.freeze({version:3068,summarize});
function init(){
 const menu=document.getElementById('mobile-menu-panel'),anchor=document.querySelector('.brand');
 if(document.getElementById('nv3068-identidad'))return;
 const b=document.createElement('button');b.type='button';b.id='nv3068-identidad';b.textContent='Comprobar identidad de caja';
 b.style.cssText='border:1px solid #c3d6c8;border-radius:9px;background:#edf5ee;color:#205e40;min-height:38px;font:700 12px system-ui;padding:7px 10px;cursor:pointer;margin:4px 8px;';
 const area=document.createElement('div');area.style.cssText='text-align:right;padding:0 10px';area.append(b);
 const host=document.getElementById('catalogo');if(host)host.prepend(area);else if(anchor)anchor.after(area);else return;
 let dialog,checking=false,generation=0;
 function close(){generation++;checking=false;if(dialog?.open)dialog.close();dialog?.remove();dialog=null}
 b.onclick=()=>{
  close();dialog=document.createElement('dialog');dialog.style.cssText='width:min(92vw,460px);max-height:84dvh;overflow:auto;box-sizing:border-box;border:1px solid #bfd7c5;border-radius:14px;background:#fff;color:#183b29;padding:16px;font:14px system-ui';
  const el=(tag,txt)=>{const x=document.createElement(tag);x.textContent=txt;dialog.append(x);return x};
  el('h3','Identidad de este dispositivo');
  el('p','Comprobación de solo lectura. No muestra claves privadas ni cambia la asignación.');
  const rows=el('div',''),notice=el('p','');notice.setAttribute('role','status');
  const check=el('button','Comprobar en Windows');check.type='button';check.style.cssText='width:100%;min-height:44px;border:0;border-radius:9px;background:#205e40;color:white;font-weight:bold;margin:6px 0';
  const end=el('button','Cerrar');end.type='button';end.style.cssText='width:100%;min-height:42px;border:1px solid #bad3c3;border-radius:9px;background:#f1f7f2;color:#205e40;font-weight:bold';
  end.onclick=close;
  function state(){
   const p=read('navarro360_print_bridge_pair_v1'),d=read('navarro-inventario-device-v22'),v=read('navarro-ventas-equipo');
   const pair=validUrl(p?.url)&&token(p?.token),sales=validUrl(v?.url)&&token(v?.token)?normal(v.caja):null;
   const local=normal(window.NAVARRO_CAJA_IDENTIDAD?.codigo?.());
   return {p,d,pair,sales,local};
  }
  function paint(s,box,detail){
   rows.replaceChildren();
   for(const [label,value] of [['Impresora',s.pair?'Vinculada':'Sin vincular'],['Ventas (vínculo guardado)',s.sales||'Sin asignar'],['Nombre local',s.local||'Sin asignar'],['Inventario (confirmado en Windows)',box||'Sin confirmar'],['ID del dispositivo',uuid(s.d?.deviceId)?'…'+s.d.deviceId.slice(-8):'Sin identidad guardada']]){
    const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=label+': ';p.append(strong,document.createTextNode(value));p.style.cssText='padding:7px 0;margin:0;border-bottom:1px solid #dce7df';rows.append(p);
   }
   notice.textContent=summarize(s.pair,s.sales,s.local,box)+(detail?' '+detail:'');
  }
  async function verify(){
   if(checking)return;checking=true;check.disabled=true;
   const g=++generation,s=state();paint(s,null,'Consultando…');
   let box=null,detail='';
   try{
    if(!s.pair)detail='Abre la aplicación en el navegador donde se vinculó la impresora, o importa el vínculo privado desde allí.';
    else if(!uuid(s.d?.deviceId)||!token(s.d?.deviceToken))detail='Aún no hay una identidad de inventario guardada. Debe registrarse desde la computadora autorizada.';
    else{
     const res=await fetch(s.p.url.replace(/\/$/,'')+'/inventario',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+s.p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({action:'check',deviceId:s.d.deviceId,deviceToken:s.d.deviceToken}),signal:AbortSignal.timeout(12000)});
     let x;try{x=await res.json()}catch{}
     if(res.ok&&x?.ok===true)box=normal(x.box);
     if(!box)detail='Windows no confirmó la identidad (HTTP '+res.status+').';
    }
   }catch{detail='No se pudo consultar el puente. Comprueba que esté encendido.'}
   finally{if(g===generation&&dialog?.open){checking=false;check.disabled=false;paint(state(),box,detail)}}
  }
  check.onclick=verify;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('close',()=>{if(dialog&&!dialog.open)close()});
  dialog.showModal();paint(state(),null,'Pulsa Comprobar en Windows.');
 };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();