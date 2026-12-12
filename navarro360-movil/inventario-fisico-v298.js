/* NAVARRO V29.8: conteo por caja, sin operaciones de venta. */

function physicalCore(){
 const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100000000&&Math.abs(n*1000-Math.round(n*1000))<1e-5;
 const round=n=>Math.round(n*1000)/1000;
 function update(rows,code,name,amount,mode,ref){
  const old=rows[code];
  if(old&&old.done)throw Error('Este producto ya se cerró. Inicia otro conteo.');
  const qty=round(mode==='sum'?(old?.qty||0)+amount:amount);
  if(!valid(amount)||!valid(qty))throw Error('Cantidad no válida');
  return {...rows,[code]:{code,name,qty,reference:old?.reference||ref,done:false,at:new Date().toISOString()}};
 }
 function diff(r){return r.reference?.confirmed?round(r.qty-r.reference.stock):null}
 return {valid,update,diff};
}


function searchPhysical(raw,base,extras,engine){
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ').replace(/\bMEDIA\b/g,' 1/2 ').replace(/(\d)\s*\/\s*(\d)/g,'$1/$2').replace(/[^A-Z0-9/]+/g,' ').trim();
 const query=norm(raw);
 if(query.length<2||/^\d+$/.test(query))return [];
 const dictionary=new Map();
 for(const p of base)if(Array.isArray(p)&&/^\d{5,30}$/.test(String(p[0]))&&String(p[0])!=='00000')dictionary.set(String(p[0]),{id:String(p[0]),name:String(p[1])});
 const stop=new Set(['DE','DEL','LA','EL','LOS','LAS','PARA','POR','CON','EN','Y']);
 const terms=query.split(/\s+/).filter(w=>!stop.has(w));
 if(!terms.length)return [];
 const matches=p=>{const words=norm(p.name).split(/\s+/);return terms.every(t=>words.some(w=>w===t||(!/\d/.test(t)&&t.length>=2&&w.startsWith(t))))};
 const fresh=extras.filter(p=>p&&/^\d{5,30}$/.test(String(p.code))&&String(p.code)!=='00000'&&!dictionary.has(String(p.code))&&typeof p.name==='string').map(p=>({id:String(p.code),name:p.name})).filter(matches);
 let original;
 if(typeof engine?.searchByName==='function')original=engine.searchByName(raw,dictionary,()=> '');
 else original=[...dictionary.values()].filter(matches);
 // El motor principal conserva medidas exactas y prioridad de genéricos.
 // Si una abreviatura de 2–3 letras no tiene coincidencias, usar prefijos de texto.
 if(!original.length&&terms.some(t=>/^[A-Z]{2,3}$/.test(t)))original=[...dictionary.values()].filter(matches);
 const unique=new Map();
 for(const p of [...original,...fresh])if(p&&p.id!=='00000'&&!unique.has(p.id))unique.set(p.id,{code:p.id,name:p.name});
 return [...unique.values()];
}

(function(){
'use strict';
const core=physicalCore(),$=id=>document.getElementById(id),api=()=>window.NAVARRO_INVENTARIO_V22;
const area=$('nv27-inventario');if(!area)return;
const boxes=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'];
const activeBox=()=>{const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=api()?.estado?.();return a?.autorizado&&i?.impresora&&boxes.includes(a.caja)?a.caja:null};
const key=b=>'navarro360-conteo-fisico-v298-'+b;
const el=(tag,txt,parent)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(parent)parent.append(x);return x};
const btn=(txt,parent,fn)=>{const b=el('button',txt,parent);b.type='button';b.className='nv27-btn';b.addEventListener('click',fn);return b};
let doc=null,box=null,busy=false,ready=false,selected=null,editing=null,listLimit=50,storedRaw=null;
function say(s){status.textContent=s}
function read(b){const raw=localStorage.getItem(key(b));storedRaw=raw;if(raw===null)return {id:crypto.randomUUID(),at:new Date().toISOString(),rows:{}};const d=JSON.parse(raw);if(!d||!d.rows||typeof d.rows!=='object'||Array.isArray(d.rows))throw Error('Borrador inválido; se conservó sin cambios');return d;}
function store(next){if(!box||activeBox()!==box)throw Error('Caja no autorizada');if(localStorage.getItem(key(box))!==storedRaw)throw Error('El borrador cambió en otra ventana. Cierra y vuelve a abrir el inventario sin perder los cambios guardados.');const raw=JSON.stringify(next);localStorage.setItem(key(box),raw);if(localStorage.getItem(key(box))!==raw)throw Error('No se confirmó el guardado');storedRaw=raw;doc=next;}
function product(raw){
 const code=String(raw||'').trim().replace(/[\s-]/g,'');
 if(!/^\d{5,30}$/.test(code)||['00000','7777000010'].includes(code))return null;
 const options=[code];if(code.length===13&&code.startsWith('0'))options.push(code.slice(1));if(code.length===12)options.push('0'+code);
 for(const c of options){const live=window.NAVARRO_CATALOGO_V3083?.get?.(c);if(live)return {code:live.id,name:live.name};const r=window.NAVARRO_NUEVOS_PRODUCTOS_V23?.get?.(c);if(r)return {code:c,name:r.name};const p=window.NAVARRO_DB?.find(x=>String(x[0])===c);if(p)return {code:c,name:String(p[1])};}
 return null;
}
function active(){return ready&&!busy&&!!doc&&activeBox()===box&&panel.open&&area.dataset.v27Active==='yes'&&!$('nv26-sheet')?.hidden}
function record(code,n,mode){if(!active())throw Error('Abre el conteo en una caja autorizada');const p=product(code);if(!p)throw Error('Código no registrado');if(api().ajustePendiente?.(p.code))throw Error('Hay un ajuste de este material por verificar. Resuélvelo antes de cambiar su cantidad.');const ref=api().referenciaConteo(p.code);const rows=core.update(doc.rows,p.code,p.name,n,mode,ref);store({...doc,rows});selected=p.code;render();return {ok:true};}
function start(){
 if(busy)return;
 const b=activeBox();if(!b){ready=false;say('Verifica los permisos de tu caja.');render();return;}
 try{
  // El borrador es local: no ocultar la cámara mientras Windows responde.
  box=b;doc=read(b);ready=true;render();say('Conteo local de '+b+'. Consultando existencias…');
  const current=doc.id;
  Promise.resolve(api().recargarTodo()).then(outcomes=>{
   if(ready&&!busy&&box===b&&doc?.id===current&&panel.open) {
    const state=api().estado?.();say(state?.privado?.vigente?'Los ajustes solo se aplican al confirmar.':'Sin existencia privada vigente. Puedes contar y guardar el borrador; confirma al reconectar.');if(field.value.trim().length>=2&&!editing)lookup();
   }
  }).catch(()=>{if(ready&&box===b&&doc?.id===current)say('Sin conexión: puedes contar; verifica la existencia antes de ajustar.')});
 }catch(e){ready=false;say(e.message||'No se pudo abrir el conteo');render()}
}
async function apply(r){
 if(!active()||r.done)return;
 if(editing){say('Primero guarda o cancela la cantidad que estás editando.');return;}
 if(api().ajustePendiente?.(r.code)){say('Revisa el ajuste pendiente de este material antes de confirmarlo otra vez.');return;}
 busy=true;render();say('Consultando Windows para confirmar '+r.name+'…');
 try{
  const current=await api().prepararConteo(r.code);
  if(activeBox()!==box||!panel.open||area.dataset.v27Active!=='yes'||$('nv26-sheet')?.hidden)throw Error('Vuelve a abrir el conteo para confirmar.');
  const changed=r.reference?.confirmed&&(r.reference.stock!==current.stock||(r.reference.source==='windows'&&r.reference.version!==current.version));
  const delta=current.stock===null?'Sin referencia':Math.round((r.qty-current.stock)*1000)/1000;
  const note=changed?'\nLa existencia cambió desde el conteo. Verifica que la cantidad física siga siendo correcta.':!current.known?'\nLa existencia anterior es orientativa; se registrará tu conteo físico como ajuste.':'';
  if(!confirm(r.name+'\nRegistrado: '+(current.stock??'Sin dato')+'\nFísico: '+r.qty+'\nDiferencia: '+delta+note+'\n¿Guardar esta cantidad como existencia real?')){say('Cantidad conservada en el borrador.');return;}
  const result=await api().aplicarConteo(r.code,r.qty,current,r.name);
  if(!result?.ok)throw Error('No se confirmó el ajuste');
  store({...doc,rows:{...doc.rows,[r.code]:{...r,reference:{...current,confirmed:current.known},done:true,appliedAt:new Date().toISOString(),box:result.box}}});
  say('✓ '+r.name+' · Stock guardado: '+r.qty+(result.unchanged?' (sin cambio)':''));
 }catch(e){say(e.message||'No se pudo guardar. Tu cantidad sigue en el borrador.');}
 finally{busy=false;render()}
}
async function recount(r){
 if(!active()||r.done||api().ajustePendiente?.(r.code)||!confirm('¿Actualizar referencia y volver a contar '+r.name+'?'))return;
 busy=true;render();
 try{await api().recargarTodo();const ref=api().referenciaConteo(r.code);if(!ref.confirmed)throw Error('La existencia sigue sin confirmar');store({...doc,rows:{...doc.rows,[r.code]:{...r,reference:ref,at:new Date().toISOString()}}});openQuantity(r.code,r.name,'');say('Referencia actualizada. Captura la cantidad física.');}
 catch(e){say(e.message)}finally{busy=false;render()}
}
function parse(raw){const s=String(raw).trim().replace(',','.');if(!/^\d+(?:\.\d{1,3})?$/.test(s))return null;const n=Number(s);return core.valid(n)?n:null;}
function openQuantity(code,name,value){if(!doc||!ready)return;editing={code,name};quantityPanel.hidden=false;quantityName.textContent=name+' · '+code;quantityInput.value=value;try{quantityInput.focus({preventScroll:true})}catch{quantityInput.focus()}quantityPanel.scrollIntoView({block:'nearest'});}
function closeQuantity(){editing=null;quantityPanel.hidden=true;quantityInput.value='';}
function render(){
 const allowed=!!activeBox();panel.hidden=!allowed;if(!allowed||!doc||!ready){controls.hidden=true;results.replaceChildren();return;}
 controls.hidden=false;for(const b of controls.querySelectorAll('button,input,select'))b.disabled=busy;
 const rows=Object.values(doc.rows),open=rows.filter(r=>!r.done);
 stats.textContent=rows.length+' productos · '+open.length+' pendientes · '+(rows.length-open.length)+' confirmados · '+open.filter(r=>core.diff(r)!==null&&core.diff(r)!==0).length+' con diferencia';
 results.replaceChildren();
 let list=rows.filter(r=>filter.value==='all'||filter.value==='pending'&&!r.done||filter.value==='diff'&&!r.done&&core.diff(r)!==null&&core.diff(r)!==0||filter.value==='missing'&&!r.done&&core.diff(r)<0&&core.diff(r)!==null||filter.value==='extra'&&!r.done&&core.diff(r)>0);
 list.sort((a,b)=>Number(a.done)-Number(b.done)||String(b.at).localeCompare(a.at));
 for(const r of list.slice(0,listLimit)){
  const row=el('div',undefined,results);row.style.cssText='padding:10px 0;border-bottom:1px solid #dce5ec';
  el('strong',r.name+' · '+r.code,row);
  const delta=core.diff(r);
  el('p','Registrado: '+(r.reference?.stock??'Sin dato')+' · Físico: '+r.qty+' · Diferencia: '+(delta===null?'Por verificar':(delta>0?'+':'')+delta)+(r.done?' · Confirmado':''),row).style.margin='4px 0';
  if(!r.done){
   const pending=api().ajustePendiente?.(r.code);
   const edit=btn('Cantidad',row,()=>{if(active()&&!pending)openQuantity(r.code,r.name,String(r.qty))});edit.disabled=busy||!!pending;
   const applyBtn=btn('Confirmar ajuste',row,()=>apply(r));applyBtn.disabled=busy||!!pending;applyBtn.style.cssText='background:#205e40;color:white;border:0';
   const retry=btn('Volver a contar',row,()=>recount(r));retry.disabled=busy||!!pending;
   const remove=btn('Quitar',row,()=>{if(!active()||api().ajustePendiente?.(r.code)||!confirm('¿Quitar del borrador? No cambia el stock.'))return;try{const rows={...doc.rows};delete rows[r.code];store({...doc,rows});render()}catch(e){say(e.message)}});remove.disabled=busy||!!pending;
   if(pending){el('p','Ajuste enviado sin confirmación. La cantidad se conserva.',row);const resolve=btn('Verificar ajuste pendiente',row,async()=>{if(!active())return;busy=true;render();try{const review=await api().consultarAjustePendiente(r.code);if(review?.applied&&review.stock===r.qty){store({...doc,rows:{...doc.rows,[r.code]:{...r,done:true,appliedAt:new Date().toISOString(),box:review.box}}});say('✓ Ajuste confirmado sin repetirlo.')}else{if(await api().resolverAjustePendiente(r.code))say('Revisión cerrada. Vuelve a comprobar el conteo físico antes de confirmar.')}}catch(e){say(e.message)}finally{busy=false;render()}});resolve.disabled=busy;}
  }
 }
 if(list.length>listLimit)btn('Mostrar más ('+Math.min(listLimit,list.length)+' de '+list.length+')',results,()=>{listLimit+=50;render()});
}
const panel=el('details');panel.id='nv298-physical';panel.hidden=true;
// Primer acceso de Inventario, antes del resumen y los listados.
area.prepend(panel);
panel.style.cssText='margin:12px 0;padding:12px;border:1px solid #b7d9c8;border-radius:10px;background:#f4faf6';
el('summary','Inventario físico con escáner',panel).style.fontWeight='800';
const status=el('p','Abre para cargar el conteo.',panel);status.setAttribute('role','status');
const controls=el('div',undefined,panel);controls.hidden=true;
const form=el('form',undefined,controls);form.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:8px 0';
const field=el('input',undefined,form);field.type='text';field.inputMode='search';field.autocomplete='off';field.placeholder='Nombre, medida o código';field.className='nv27-input';field.style.cssText='flex:1 1 140px;min-width:0;width:auto';field.setAttribute('aria-label','Buscar material para conteo por nombre o código');
const camera=btn('📷 Inventario continuo',form,()=>{
 if(!active()){say('Abre el conteo en una caja autorizada.');return}
 if(typeof window.NAVARRO_ESCANER_CONTEO_CONTINUO!=='function'){say('No se cargó el escáner continuo. Recarga la página con conexión.');return}
 if(editing){say('Guarda o cancela la cantidad antes de abrir la cámara.');return}
 window.NAVARRO_ESCANER_CONTEO_CONTINUO?.();
});
const unitCamera=btn('Escanear de 1 en 1',form,()=>{if(active()&&!editing)window.NAVARRO_ESCANER_CONTEO?.()});unitCamera.style.cssText='min-height:44px;flex:1 0 100%';
camera.id='nv298-camera';camera.style.cssText='flex:0 0 auto;background:#205e40;color:#fff;min-height:48px;min-width:100px;border:0;font-size:14px;white-space:nowrap';camera.setAttribute('aria-label','Abrir cámara del inventario físico');
const submit=el('button','Buscar / sumar código',form);submit.type='submit';submit.className='nv27-btn';submit.style.cssText='flex:1 0 100%';
const suggestions=el('div',undefined,controls);suggestions.setAttribute('aria-label','Coincidencias de materiales');suggestions.style.cssText='max-height:320px;overflow:auto';
let searchTimer=0,searchLimit=15;
function clearLookup(){clearTimeout(searchTimer);field.value='';suggestions.replaceChildren();searchLimit=15;}
function extrasForSearch(){return window.NAVARRO_PUBLICOS_V25?.listar?.()||[]}
function lookup(){
 clearTimeout(searchTimer);suggestions.replaceChildren();
 if(!active())return;
 const raw=field.value.trim();if(raw.length<2)return;
 const compact=raw.replace(/[\s-]/g,'');
 const exact=/^\d{5,30}$/.test(compact)?product(compact):null;
 const matches=exact?[exact]:searchPhysical(raw,window.NAVARRO_DB||[],extrasForSearch(),window.NAVARRO_BUSCADOR_COMPLETO);
 if(!matches.length){el('p','Sin coincidencias. Escribe más letras, una medida o el código completo.',suggestions);return}
 el('small',matches.length+' coincidencias · Selecciona el material para capturar la cantidad.',suggestions);
 for(const p of matches.slice(0,searchLimit)){
  const row=el('div',undefined,suggestions);row.style.cssText='border-bottom:1px solid #dce5ec;padding:7px 0';
  const ref=api().referenciaConteo(p.code),existing=doc.rows[p.code];
  const b=btn(p.name,row,()=>{
   if(!active())return;
   if(doc.rows[p.code]?.done){say('Este producto ya está confirmado. Inicia otro conteo para modificarlo.');return}
   if(api().ajustePendiente?.(p.code)){say('Primero verifica el ajuste pendiente de este material.');return;}
   openQuantity(p.code,p.name,String(doc.rows[p.code]?.qty??''));
  });
  b.style.cssText='display:block;text-align:left;width:100%;white-space:normal;overflow-wrap:anywhere';
  el('small',p.code+' · '+(ref.confirmed?'Registrado: '+ref.stock:'Existencia por verificar')+(existing?' · Físico: '+existing.qty+(existing.done?' · Confirmado':'') :''),row);
 }
 if(matches.length>searchLimit)btn('Mostrar más ('+Math.min(searchLimit,matches.length)+' de '+matches.length+')',suggestions,()=>{searchLimit+=15;lookup()});
}
field.addEventListener('input',()=>{searchLimit=15;clearTimeout(searchTimer);suggestions.replaceChildren();searchTimer=setTimeout(lookup,130)});
form.addEventListener('submit',e=>{
 e.preventDefault();const raw=field.value.trim();
 if(!/^\d{5,30}$/.test(raw.replace(/[\s-]/g,''))){lookup();return}
 try{record(raw,1,'sum');clearLookup();field.focus();say('Unidad guardada en el borrador.')}catch(err){say(err.message)}
});
const quantityPanel=el('form',undefined,controls);quantityPanel.hidden=true;quantityPanel.style.cssText='padding:12px;margin:8px 0;border:1px solid #a8cdb7;border-radius:10px;background:white';
const quantityName=el('strong','',quantityPanel);const quantityInput=el('input',undefined,quantityPanel);quantityInput.type='text';quantityInput.inputMode='decimal';quantityInput.autocomplete='off';quantityInput.placeholder='Cantidad física total';quantityInput.setAttribute('aria-label','Cantidad física total');quantityInput.className='nv27-input';quantityInput.style.cssText='display:block;width:100%;box-sizing:border-box;font-size:24px;min-height:52px;margin:8px 0';
const saveQty=el('button','Guardar cantidad en borrador',quantityPanel);saveQty.type='submit';saveQty.className='nv27-btn';saveQty.style.cssText='width:100%;min-height:48px;background:#205e40;color:white;border:0';btn('Cancelar edición',quantityPanel,closeQuantity);
quantityPanel.addEventListener('submit',e=>{e.preventDefault();if(!active()||!editing)return;const qty=parse(quantityInput.value);if(qty===null){say('Cantidad inválida. Usa hasta tres decimales, incluido 0.');return}try{record(editing.code,qty,'set');closeQuantity();clearLookup();say('Cantidad guardada. Pulsa Confirmar ajuste para actualizar el stock.')}catch(e){say(e.message)}});
const stats=el('p','',controls);
const filter=el('select',undefined,controls);filter.className='nv27-input';filter.setAttribute('aria-label','Filtrar conteo');
for(const [v,t] of [['all','Todos'],['pending','Pendientes'],['diff','Diferencias'],['missing','Faltantes'],['extra','Sobrantes']]){const o=el('option',t,filter);o.value=v;}
filter.addEventListener('change',()=>{listLimit=50;render()});
btn('Nuevo conteo',controls,()=>{if(!active())return;if(Object.values(doc.rows).some(r=>!r.done)){say('Confirma o quita los productos pendientes antes de iniciar otro conteo.');return;}if(!confirm('¿Archivar este conteo e iniciar otro?'))return;try{const k=key(box)+'-historial',raw=localStorage.getItem(k),old=raw?JSON.parse(raw):[];if(!Array.isArray(old))throw Error('Historial no válido');localStorage.setItem(k,JSON.stringify([doc,...old].slice(0,30)));store({id:crypto.randomUUID(),at:new Date().toISOString(),rows:{}});render();say('Nuevo conteo iniciado.')}catch(e){say(e.message)}});
btn('Exportar historial y conteo',controls,()=>{if(!active())return;try{const raw=localStorage.getItem(key(box)+'-historial');const history=raw?JSON.parse(raw):[];const url=URL.createObjectURL(new Blob([JSON.stringify({box,actual:doc,historial:history},null,2)],{type:'application/json'}));const a=el('a',undefined,document.body);a.href=url;a.download='navarro-conteo-'+box+'.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}catch(e){say(e.message)}});
const results=el('div',undefined,controls);
panel.addEventListener('toggle',()=>{if(panel.open){if(!ready)start()}else{ready=false;clearLookup()}});
let entered=false;
function syncEntry(){
 const b=activeBox(),visible=!!b&&area.dataset.v27Active==='yes'&&!$('nv26-sheet')?.hidden;
 panel.hidden=!b;
 if(box&&b&&b!==box){ready=false;doc=null;box=null;storedRaw=null;closeQuantity();clearLookup();panel.open=false;entered=false;render()}
 if(!visible){entered=false;return}
 if(!entered){entered=true;panel.open=true;if(!ready)start();else render();}
}
$('nv27-navigation')?.addEventListener('click',()=>setTimeout(syncEntry,0));
setInterval(syncEntry,350);
setTimeout(syncEntry,0);
// El modo continuo no suma unidades: captura el total físico del SKU elegido.
function continuousContext(code){
 if(!active()||editing)throw Error('Abre el inventario en una caja autorizada y termina cualquier edición.');
 const p=product(code);if(!p)throw Error('Código no registrado.');
 const row=doc.rows[p.code];
 return {code:p.code,name:p.name,box,docId:doc.id,qty:row?.qty??null,done:!!row?.done,pending:!!api().ajustePendiente?.(p.code),reference:api().referenciaConteo(p.code)};
}
function checkContinuous(s){
 if(!s||!active()||editing||s.box!==box||s.docId!==doc.id)throw Error('Cambió el conteo o la caja. Vuelve a abrir el inventario.');
 const p=product(s.code);if(!p||doc.rows[s.code]?.done)throw Error('Este material ya está confirmado o no existe.');
 if(api().ajustePendiente?.(s.code))throw Error('Ajuste anterior por verificar en el borrador. No repitas el conteo.');
 return p;
}
function checkPendingSales(code){if(Number(window.NAVARRO_PRINT_SILENCIOSA?.productosPendientes?.()?.[code]||0)>0)throw Error('Hay ventas de este material pendientes de sincronizar en esta caja. Sincroniza y vuelve a contar antes de confirmar.');}
async function continuousReference(s){
 checkContinuous(s);checkPendingSales(s.code);
 const ref=await api().prepararConteo(s.code);
 checkContinuous(s);checkPendingSales(s.code);
 return ref;
}
function validContinuousQty(qty){if(!core.valid(qty))throw Error('Cantidad inválida. Usa cero o hasta tres decimales.')}
function saveContinuous(s,qty){
 validContinuousQty(qty);const p=checkContinuous(s);
 return record(p.code,qty,'set');
}
async function confirmContinuous(s,qty,ref){
 validContinuousQty(qty);const p=checkContinuous(s);
 if(!ref||typeof ref.known!=='boolean'||ref.known&&(!ref.confirmed||typeof ref.version!=='string'))throw Error('Consulta primero la existencia en Windows.');
 // Primero persiste la cantidad, para que una pérdida de conexión no borre el trabajo.
 saveContinuous(s,qty);
 checkPendingSales(p.code);
 const currentRow=doc.rows[p.code];
 store({...doc,rows:{...doc.rows,[p.code]:{...currentRow,reference:ref}}});
 busy=true;render();say('Confirmando '+p.name+' en Windows…');
 const originalBox=box,originalDoc=doc.id;
 try{
  const result=await api().aplicarConteo(p.code,qty,ref,p.name);
  if(!result?.ok)throw Error('Windows no confirmó el ajuste.');
  if(box!==originalBox||doc?.id!==originalDoc||activeBox()!==originalBox)throw Error('Ajuste recibido, pero cambió la caja. Revisa el borrador original.');
  store({...doc,rows:{...doc.rows,[p.code]:{...doc.rows[p.code],done:true,appliedAt:new Date().toISOString(),box:result.box}}});
  say('✓ '+p.name+' · Stock confirmado: '+qty);
  return {ok:true,unchanged:!!result.unchanged};
 }catch(e){say(e.message||'Ajuste no confirmado. Cantidad guardada.');throw e}
 finally{busy=false;render()}
}
window.NAVARRO_CONTEO_FISICO=Object.freeze({activo:active,buscar:product,sumar:code=>record(code,1,'sum'),abrirContinuo:continuousContext,consultarContinuo:continuousReference,guardarContinuo:saveContinuous,confirmarContinuo:confirmContinuous});
render();
})();
