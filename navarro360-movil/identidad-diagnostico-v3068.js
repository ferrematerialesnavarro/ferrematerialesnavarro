/* V3069: diagnóstico en la propia página, sin ventanas emergentes.
   No modifica identidades, credenciales, folios ni ventas. */
(function(){
'use strict';
if(window.NAVARRO_IDENTIDAD_DIAG_V3068)return;
const BOXES=['COMPUTADORA','PABLO','DIANA','GOLI'];
const normal=x=>BOXES.includes(String(x||'').trim().toUpperCase())?String(x).trim().toUpperCase():null;
const raw=k=>{try{return localStorage.getItem(k)}catch{return null}};
const read=k=>{try{return JSON.parse(raw(k)||'null')}catch{return null}};
const validUrl=u=>typeof u==='string'&&/^https:\/\/[a-z0-9-]+\.ngrok-free\.(dev|app)\/?$/.test(u);
const token=t=>typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);
const uuid=t=>typeof t==='string'&&/^[a-f0-9]{36}$/i.test(t);
function summarize(pair,sales,local,verified){
 const inv=normal(verified),report=normal(sales),label=normal(local);
 if(!pair)return 'Este navegador no tiene impresora vinculada y funciona como invitado.';
 if(!inv)return 'Impresora vinculada; falta confirmar la caja en Windows.';
 if(report&&report!==inv)return 'CONFLICTO: ventas e inventario tienen cajas distintas.';
 if(label&&label!==inv)return 'El nombre local no coincide con la caja de Windows.';
 if(!report)return 'Windows reconoce '+inv+'; no se encontró vínculo automático de ventas.';
 return 'Identidades coincidentes: '+inv+'. Comprueba que corresponda al dispositivo físico.';
}
window.NAVARRO_IDENTIDAD_DIAG_V3068=Object.freeze({version:3069,summarize});
function init(){
 const root=document.getElementById('nv3069-identidad');
 if(!root)return;
 const get=id=>document.getElementById('nv3069-'+id);
 const notice=get('estado'),refresh=get('actualizar'),summary=get('resumen');
 let running=false,last=0;
 function state(){
  const p=read('navarro360_print_bridge_pair_v1'),d=read('navarro-inventario-device-v22'),v=read('navarro-ventas-equipo');
  const pair=!!(validUrl(p?.url)&&token(p?.token));
  const sales=validUrl(v?.url)&&token(v?.token)?normal(v.caja):null;
  const local=normal(raw('navarro360_codigo_caja_v1'))||normal(window.NAVARRO_CAJA_IDENTIDAD?.codigo?.());
  return {p,d,pair,sales,local};
 }
 function paint(s,box,detail){
  get('impresora').textContent=s.pair?'Vinculada':'Sin vincular';
  get('ventas').textContent=s.sales||'Sin asignar';
  get('local').textContent=s.local||'Sin asignar';
  get('windows').textContent=box||'Sin confirmar';
  get('id').textContent=uuid(s.d?.deviceId)?'…'+s.d.deviceId.slice(-8):'Sin identidad guardada';
  summary.textContent='Identidad de caja · '+(box||s.sales||s.local||(s.pair?'Por verificar':'Invitado'));
  notice.textContent=summarize(s.pair,s.sales,s.local,box)+(detail?' '+detail:'');
 }
 async function verify(){
  if(running)return;running=true;last=Date.now();
  const before=state();
  paint(before,null,before.pair?'Consultando Windows…':'');
  if(refresh)refresh.disabled=true;
  let box=null,detail='',timer=null;
  try{
   if(!before.pair)detail='Si es un equipo autorizado, comprueba la vinculación en la misma app que utilizas para vender.';
   else if(!uuid(before.d?.deviceId)||!token(before.d?.deviceToken))detail='No hay identidad de inventario válida guardada en esta aplicación.';
   else{
    const controller=new AbortController();timer=setTimeout(()=>controller.abort(),12000);
    const res=await fetch(before.p.url.replace(/\/$/,'')+'/inventario',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+before.p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({action:'check',deviceId:before.d.deviceId,deviceToken:before.d.deviceToken}),signal:controller.signal});
    let data;try{data=await res.json()}catch{}
    if(res.ok&&data?.ok===true)box=normal(data.box);
    if(!box)detail='Windows no confirmó la identidad (HTTP '+res.status+').';
   }
  }catch(e){detail=e?.name==='AbortError'?'Windows no respondió a tiempo.':'No se pudo comunicar con el puente de Windows.'}
  finally{
   if(timer!==null)clearTimeout(timer);
   const after=state();
   if(after.p?.url!==before.p?.url||after.p?.token!==before.p?.token||after.d?.deviceId!==before.d?.deviceId||after.d?.deviceToken!==before.d?.deviceToken){box=null;detail='La vinculación cambió durante la consulta. Actualiza la comprobación.'}
   paint(after,box,detail);running=false;if(refresh)refresh.disabled=false;
  }
 }
 const start=state();paint(start,null,'');
 const requested=new URLSearchParams(location.search).get('identidad')==='1';
 if(start.pair||requested)root.open=true;
 refresh?.addEventListener('click',verify);
 root.addEventListener('toggle',()=>{if(root.open&&!running&&Date.now()-last>5000)verify()});
 if(root.open)verify();
 window.addEventListener('pageshow',()=>{if(root.open&&!running&&Date.now()-last>5000)verify()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();