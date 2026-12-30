/* NAVARRO 360 V3315 — Centro privado de sincronización, lectura local sin alterar colas. */
(()=>{
'use strict';
const BOXES=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'],$=id=>document.getElementById(id);
const styles=`
#nv3315-sync[hidden],#nv3315-sync [hidden]{display:none!important}
#nv3315-sync{margin:8px 0 10px;background:#fbfdfb;border:1px solid #c5d9cb;border-radius:12px;color:#234531;font:14px/1.4 system-ui,sans-serif;overflow:hidden}
#nv3315-sync h3{font-size:15px;margin:0}
#nv3315-sync-summary{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:46px;padding:11px 13px;border:0;background:#edf7ef;color:#205e40;text-align:left;cursor:pointer;font:800 14px/1.35 system-ui}
#nv3315-sync-summary[data-tone="amber"]{background:#fff4dc;color:#815a16}
#nv3315-sync-badge{display:block;font-size:12px;font-weight:650;white-space:normal}
#nv3315-sync-body{padding:12px}
#nv3315-sync-connection{border-radius:8px;padding:10px 11px;background:#edf6ef;margin:0 0 10px;font-weight:650}
#nv3315-sync-connection[data-tone="amber"]{background:#fff3db;color:#795018}
#nv3315-sync-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.nv3315-sync-tile{min-width:0;box-sizing:border-box;border:1px solid #d1e0d5;border-radius:10px;padding:10px;background:#fff}
.nv3315-sync-tile[data-tone="amber"]{border-color:#dec48c;background:#fffaf0}
.nv3315-sync-tile strong{display:block;font-size:13px;line-height:1.4}
.nv3315-sync-number{display:block;font-size:22px;font-weight:850;line-height:1.25;margin:4px 0}
.nv3315-sync-note{display:block;color:#506657;font-size:12px;overflow-wrap:anywhere}
.nv3315-sync-tile button,#nv3315-sync-refresh{font:700 12px/1.3 system-ui;min-height:42px;border:1px solid #c3d5c6;border-radius:8px;padding:8px 10px;background:#f2faf4;color:#205e40;cursor:pointer;margin-top:8px}
#nv3315-sync-other{margin:10px 0;border-top:1px solid #d4e2d7;padding-top:8px}
#nv3315-sync-other summary{cursor:pointer;font-weight:750;min-height:35px}
#nv3315-sync-other ul{list-style:none;padding:0;margin:0}
#nv3315-sync-other li{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #e5ede7}
#nv3315-sync-other small{color:#5d6c62}
#nv3315-sync-foot{font-size:12px;color:#5b6e60;margin:8px 0 0}
@media(max-width:340px){#nv3315-sync-grid{grid-template-columns:1fr}}
`;
const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!=null)node.textContent=txt;return node};
function myBox(){
 // Same recognized identity used by photos and authorized purchase costs. Never infer identity from a selected box's label.
 try{const box=window.NAVARRO_FOTOS_COMPARTIDAS_V3141?.cajaFoto?.();return BOXES.includes(box)?box:null}catch{return null}
}
function safeRead(api){try{const x=api?.estadoSincronizacion?.();return x&&typeof x==='object'?x:null}catch{return null}}
const n=(data,k)=>Number.isSafeInteger(data?.[k])&&data[k]>=0?data[k]:0;
function normalize(data){return data&&data.listo!==false&&Number.isSafeInteger(data.pendientes)&&data.pendientes>=0?data:null}
let root,summary,badge,body,connection,other,othersList,foot,refresh,tiles,lastSig='',opened=false,lastBox=null;
const descriptors=[
 {key:'ventas',name:'Ventas',api:()=>window.NAVARRO_PRINT_SILENCIOSA,extra:x=>[
  n(x,'offline')+' sin Internet',n(x,'panel')+' al panel',n(x,'revision')+' en revisión',n(x,'cierres')+' cierres por comprobar'
 ].join(' · ')+' (pueden ser la misma venta).'},
 {key:'fotos',name:'Fotos',api:()=>window.NAVARRO_FOTOS_COMPARTIDAS_V3141,extra:x=>[
  n(x,'anteriores')+(x.anterioresPorVerificar?' anteriores sin verificar':' anteriores por cotejar'),n(x,'confirmados')+' respaldos confirmados',n(x,'revision')+' por revisar'
 ].join(' · '),jump:'nav-missing-photo-launch',action:'Ver fotos'},
 {key:'altas',name:'Altas',api:()=>window.NAVARRO_ALTAS_LOCALES_V3310,extra:x=>[
  n(x,'locales')+' guardadas aquí',n(x,'sinAcuse')+' sin acuse',n(x,'revision')+' por revisar',n(x,'privados')+' datos privados por recuperar'
 ].join(' · '),jump:'nv3309-altas-pendientes',action:'Ver altas'},
 {key:'ajustes',name:'Ajustes de stock',api:()=>window.NAVARRO_INVENTARIO_V22,extra:x=>[
  n(x,'borradores')+' borradores',n(x,'sinAcuse')+' sin acuse',n(x,'revision')+' por revisar'
 ].join(' · ')+' (pueden ser el mismo ajuste).',jump:'nv3315-stock-drafts',action:'Ver ajustes'},
 {key:'inhabilitar',name:'Productos inhabilitados',api:()=>window.NAVARRO_INHABILITAR_V1,extra:x=>n(x,'revision')+' requieren revisión.'}
];
function go(id){
 if(!myBox())return;
 const node=$(id);if(!node||node.hidden)return;
 if(node.tagName==='BUTTON')node.click();
 else if(node.tagName==='DETAILS')node.open=true;
 else if(id==='nv3315-stock-drafts'){const b=node.querySelector('button'),list=node.querySelector('div');if(list?.hidden)b?.click()}
 try{node.scrollIntoView({block:'nearest',behavior:'smooth'})}catch{}
}
function issueCount(data){return n(data,'revision')+n(data,'cierres')+n(data,'ilegibles')+n(data,'privados')+n(data,'otras')+n(data,'anteriores')}
function readConnection(){
 const transport=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();
 if(transport?.confirmado===true)return {tone:'good',text:transport.modo==='local'?'Windows confirmado por red local.':'Conexión con Windows confirmada.'};
 const lan=window.NAVARRO_INVENTARIO_LAN_V3346?.estado?.();
 if(lan?.activo===true)return {tone:'amber',text:'Inventario consultado por red local ('+lan.filas+' productos con registro). Las ventas y ajustes requieren confirmación por Internet.'};
 if(navigator.onLine===false)return {tone:'amber',text:'Sin Internet ni conexión confirmada con Windows. Se conservan los registros locales.'};
 return {tone:'amber',text:'Windows no confirmado. Los registros guardados aquí siguen pendientes de sus acuses.'};
}
function render(force=false){
 if(!root)return;
 const box=myBox();
 if(!box){
  if(lastBox!==null||!root.hidden){
   opened=false;root.hidden=true;body.hidden=true;summary.setAttribute('aria-expanded','false');badge.textContent='';connection.textContent='';othersList.replaceChildren();foot.textContent='';
   for(const t of tiles){t.number.textContent='';t.note.textContent='';if(t.jump)t.jump.hidden=true}
  }
  lastBox=null;lastSig='';return;
 }
 const changedBox=box!==lastBox;
 if(changedBox){opened=false;body.hidden=true;summary.setAttribute('aria-expanded','false');other.open=false;$('nv3346-lan-result')?.replaceChildren()}
 lastBox=box;root.hidden=false;
 const records=descriptors.map(d=>normalize(safeRead(d.api()))),state=readConnection();
 const visible=records.map((x,i)=>i!==4||!!x);
 const available=records.filter((x,i)=>visible[i]&&x),unknown=records.some((x,i)=>visible[i]&&!x);
 // Keep a badge meaningful without combining distinct kinds of operations into a misleading grand total.
 const monitored=available.some(x=>x.pendientes>0||issueCount(x)>0),running=available.some(x=>x.sincronizando);
 const status=monitored?'Pendientes por sincronizar':unknown?'Comprobación local incompleta':running?'Sincronización en curso':'Sin pendientes en las colas consultadas';
 const sign=JSON.stringify([box,state,records,opened,descriptors.map(x=>!!$(x.jump)&&!$(x.jump).hidden)]);
 if(!force&&!changedBox&&sign===lastSig)return;
 lastSig=sign;
 badge.textContent=box+' · '+status;summary.dataset.tone=monitored||unknown||state.tone==='amber'?'amber':'good';
 connection.textContent=state.text;connection.dataset.tone=state.tone;
 for(let i=0;i<tiles.length;i++){
  const t=tiles[i],x=records[i],cfg=descriptors[i];
  t.root.hidden=!visible[i];
  t.number.textContent=x?String(x.pendientes):'—';
  t.root.dataset.tone=x&&(x.pendientes>0||issueCount(x)>0)||!x?'amber':'good';
  t.note.textContent=x?cfg.extra(x)+(x.sincronizando?' · Trabajando…':'')+(n(x,'ilegibles')?' · '+x.ilegibles+' registros no legibles, conservados.':'')+(n(x,'otras')?' · '+x.otras+' entradas de otra caja no contadas.':''):'Sin datos confirmados; no equivale a cero.';
  if(t.jump){const goal=$(cfg.jump);t.jump.hidden=!x||!goal||goal.hidden}
 }
 if(changedBox||!othersList.childElementCount){
  othersList.replaceChildren();
  for(const name of BOXES.filter(x=>x!==box)){
   const row=el('li');row.append(el('strong','',name),el('small','','No verificada'));othersList.append(row);
  }
 }
 foot.textContent='Solo se consultan los registros guardados en este dispositivo, no los de toda la tienda. Las colas existentes se reintentan al recuperar la conexión; los acuses se verifican antes de retirar registros. No repitas cobros, altas ni ajustes pendientes.';
}
function init(){
 if($('nv3315-sync'))return;
 const style=el('style');style.textContent=styles;document.head.append(style);
 root=el('section');root.id='nv3315-sync';root.hidden=true;root.setAttribute('aria-label','Centro de sincronización');
 summary=el('button');summary.id='nv3315-sync-summary';summary.type='button';summary.setAttribute('aria-expanded','false');summary.setAttribute('aria-controls','nv3315-sync-body');
 const title=el('span','','Centro de sincronización');badge=el('span');badge.id='nv3315-sync-badge';summary.append(title,badge);
 body=el('div');body.id='nv3315-sync-body';body.hidden=true;
 connection=el('p');connection.id='nv3315-sync-connection';
 const grid=el('div');grid.id='nv3315-sync-grid';
 tiles=descriptors.map(cfg=>{
  const card=el('article','nv3315-sync-tile');card.dataset.kind=cfg.key;
  const name=el('strong','',cfg.name),number=el('span','nv3315-sync-number','—'),note=el('span','nv3315-sync-note','');
  card.append(name,number,note);let jump=null;
  if(cfg.jump){jump=el('button','',cfg.action);jump.type='button';jump.hidden=true;jump.onclick=()=>go(cfg.jump);card.append(jump)}
  grid.append(card);return {root:card,number,note,jump}
 });
 other=el('details');other.id='nv3315-sync-other';
 const otherTitle=el('summary','','Otras cajas · no verificadas'),otherText=el('p','','Sus colas locales no son accesibles desde este dispositivo. Consulta cada caja para confirmar sus pendientes.');
 othersList=el('ul');other.append(otherTitle,otherText,othersList);
 refresh=el('button','','Actualizar conteos');refresh.id='nv3315-sync-refresh';refresh.type='button';refresh.onclick=()=>render(true);
 foot=el('p');foot.id='nv3315-sync-foot';
 const lanButton=el('button','','Comprobar red local');lanButton.type='button';lanButton.id='nv3346-lan-check';
 const lanResult=el('p','','');lanResult.id='nv3346-lan-result';lanResult.setAttribute('role','status');
 lanButton.onclick=async()=>{
  const box=myBox(),api=window.NAVARRO_INVENTARIO_LAN_V3346;
  if(!box||!api||lanButton.disabled)return;
  lanButton.disabled=true;lanResult.textContent='Consultando inventario de Windows por Wi-Fi (solo lectura)…';
  try{const x=await api.diagnosticar();if(myBox()!==box){lanResult.textContent='';return}
   lanResult.textContent=x?.ok?'✓ Lectura local comprobada: '+x.filas+' productos con registro. No se modificó inventario ni se activaron ventas por LAN.':x?.ocupado?'Consulta en curso; espera unos segundos.':'No se confirmó la lectura local. Revisa Wi-Fi y permiso de red local del navegador.';
  }catch{lanResult.textContent='No se confirmó lectura local.'}finally{lanButton.disabled=false}
 };
 body.append(connection,lanButton,lanResult,grid,other,refresh,foot);root.append(summary,body);
 summary.onclick=()=>{if(!myBox())return;opened=!opened;body.hidden=!opened;summary.setAttribute('aria-expanded',String(opened));render(true)};
 ($('nv3106-diagnostico')||$('filters')||document.body.firstElementChild)?.after(root);
 render(true);
 // Pure in-memory/locally persisted reads only. Poll while the page is visible; no transport, retries or writes.
 for(const event of ['navarro:puente-estado','navarro:ventas-locales-cambio','navarro:altas-locales-v3310','navarro:fotos-compartidas-v3141','navarro:stock-refresh','navarro:lan-stock-lectura','storage','pageshow','online','offline'])window.addEventListener(event,()=>render());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render(true)});
 setInterval(()=>{if(!document.hidden)render()},2200);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
