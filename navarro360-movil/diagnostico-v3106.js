/* NAVARRO 360 V3106: diagnóstico de solo lectura, sin exponer credenciales ni datos de ventas. */
(function(){'use strict';
const $=id=>document.getElementById(id),transport=()=>window.NAVARRO_PUENTE_TRANSPORTE_V3104,inventory=()=>window.NAVARRO_INVENTARIO_V22;
const linked=()=>window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
const standalone=()=>navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)')?.matches===true;
function queueSummary(){
 let counts={reportes:0,revision:0,folios:0,recuperador:0,precios:0,cierre:0,pedido:0},unreadable=0;
 try{for(const k of Object.keys(localStorage)){
  let group=null;
  if(k.startsWith('navarro-report-pending:'))group='reportes';
  else if(k.startsWith('navarro-revision-pendiente:'))group='revision';
  else if(k.startsWith('navarro-v303-folio-ack:'))group='folios';
  else if(/^navarro-v303-(?:folio|borrador)-pendiente:/.test(k)){
   try{const p=JSON.parse(localStorage.getItem(k));if(p?.job&&!p.done&&!p.saved)group='folios';}catch{unreadable++;}
  }
  else if(k.startsWith('navarro-recuperador-v3044-pendiente:'))group='recuperador';
  else if(k.startsWith('navarro-decision-precios-v3039:'))group='precios';
  else if(k==='navarro-v3066-impresion-aceptada')group='cierre';
  else if(k==='navarro-pedido-invitado-pendiente')group='pedido';
  if(group)counts[group]++;
 }}catch{return {available:false,counts,unreadable}}
 return {available:true,counts,unreadable};
}
const stamp=at=>at&&Number.isFinite(Date.parse(at))?new Date(at).toLocaleString('es-MX',{timeZone:'America/Mexico_City',hour:'2-digit',minute:'2-digit',second:'2-digit',day:'2-digit',month:'2-digit'}):'Sin comprobación';
function model(){
 const t=transport()?.estado?.()||{},i=inventory()?.estado?.()||{},q=queueSummary(),p=i.privado||{},pub=i.publico||{};
 let health=navigator.onLine===false?'Sin Internet':t.confirmado?'Servidor responde':t.estado==='consultando'?'Comprobando…':t.estado==='http'?'Error HTTP '+t.http:t.estado==='identidad'?'Identidad no coincide':t.error?'Conexión no confirmada':'Pendiente de comprobar';
 return {health,ok:navigator.onLine!==false&&!!t.confirmado,checked:t.ultimaConsulta,box:i.reconocido?i.caja:null,privateText:p.consultando?'Consultando':p.vigente?'Actualizado':p.error?'Sin confirmar':'Pendiente',privateAt:p.actualizado,publicText:pub.consultando?'Consultando':pub.error?'Sin confirmar':pub.actualizado&&Date.now()-Date.parse(pub.actualizado)<=600000?'Publicación reciente':'Publicación sin confirmar',publicAt:pub.actualizado,q,services:t.servicios||{}};
}
let busy=false;
function render(){
 const root=$('nv3106-diagnostico');if(!root)return;
 const hasBox=linked(),setup=!hasBox&&standalone();
 root.hidden=!hasBox&&!setup;if(root.hidden)return;
 const summary=$('nv3106-summary'),privateBody=$('nv3106-privado'),entry=$('nv3071-vincular-inicio');
 if(privateBody)privateBody.hidden=!hasBox;
 if(setup){
  summary.textContent='Configurar caja';summary.dataset.good='0';
  if(entry)entry.hidden=false;
  return;
 }
 const m=model();
 if(entry){entry.hidden=!!m.box;if(m.box)entry.open=false;}
 summary.textContent='● '+m.health+(m.box?' · '+m.box:' · Caja por verificar');
 summary.dataset.good=m.ok?'1':'0';
 if(!root.open)return;
 const rows=[['Conexión Cloudflare / Windows',m.health+' · '+stamp(m.checked)],['Identidad de caja',m.box||'Sin confirmar'],['Inventario privado',m.privateText+' · '+stamp(m.privateAt)],['Existencias públicas',m.publicText+' · '+stamp(m.publicAt)]];
 for(const [label,paths] of [['Impresión',['/print','/presupuesto']],['Folios',['/folios-v303']],['Ventas al puente',['/ventas/recibir','/ventas/por-confirmar']],['Créditos',['/creditos-v30']],['Productos',['/productos']],['Precios',['/precios-v3039']]]){
  const a=paths.map(p=>m.services[p]).filter(Boolean).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
  rows.push([label,a?(a.estado==='respuesta-http-ok'?'Respuesta HTTP '+a.http:a.estado==='respuesta-http-error'?'HTTP '+a.http:'Sin respuesta')+' · '+stamp(a.at):'Sin solicitud comprobada']);
 }
 const list=$('nv3106-list');list.replaceChildren(...rows.map(([a,b])=>{const d=document.createElement('div'),l=document.createElement('strong'),v=document.createElement('span');l.textContent=a;v.textContent=b;d.append(l,v);return d;}));
 const labels={reportes:'Reportes',revision:'Revisiones',folios:'Folios',recuperador:'Recuperador',precios:'Precios',cierre:'Cierres',pedido:'Pedidos'};
 $('nv3106-queue').textContent=m.q.available?(Object.entries(m.q.counts).filter(([,n])=>n>0).map(([k,n])=>labels[k]+': '+n).join(' · ')||'No se detectaron registros de las colas revisadas')+(m.q.unreadable?' · '+m.q.unreadable+' registros por revisar':''):'No se pudo consultar el almacenamiento local';
 $('nv3106-test').disabled=busy;$('nv3106-backup').disabled=!$('nv-backup-open');
}
async function check(){if(busy||!linked()||navigator.onLine===false)return;busy=true;render();try{await transport()?.comprobar?.();await inventory()?.recargarTodo?.()}catch{}finally{busy=false;render();}}
function init(){
 const root=$('nv3106-diagnostico');if(!root)return;
 root.addEventListener('toggle',render);
 $('nv3106-test').addEventListener('click',check);
 $('nv3106-backup').addEventListener('click',()=>{if(linked())$('nv-backup-open')?.click();});
 window.addEventListener('navarro:puente-estado',render);window.addEventListener('navarro:stock-refresh',render);
 window.addEventListener('online',()=>{render();if(!document.hidden)check()});window.addEventListener('offline',render);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
 setInterval(()=>{if(!document.hidden)render();},5000);
 render();
}
window.NAVARRO_DIAGNOSTICO_V3106=Object.freeze({version:3106,estado:()=>linked()?model():null});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();