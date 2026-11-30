/* NAVARRO V29. Inventario consultivo, historial local y detección de duplicados. Sin cambios a ventas. */
function inventoryCore(){
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
 const validCode=s=>/^\d{1,30}$/.test(String(s))&&String(s)!=='00';
 const num=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
 function combine(base,extra,read){
  const map=new Map();
  for(const r of base)if(Array.isArray(r)&&validCode(r[0])){const code=String(r[0]);map.set(code,{code,name:String(r[1]),price:num(r[2]),origin:'base'});}
  for(const p of extra)if(p&&validCode(p.code)&&!map.has(String(p.code)))map.set(String(p.code),{code:String(p.code),name:String(p.name),price:num(p.price),origin:'alta'});
  for(const p of map.values())Object.assign(p,read(p.code));
  return [...map.values()];
 }
 const physical=p=>!['00','00000','7777000010'].includes(String(p.code));
 const known=p=>p.confirmed===true&&Number.isFinite(p.stock)&&p.stock>=0&&!p.negative;
 function groups(rows,cfg){
  const all=rows.filter(physical),available=all.filter(p=>known(p)&&p.stock>0),zero=all.filter(p=>known(p)&&p.stock===0),unknown=all.filter(p=>!known(p));
  const low=cfg?available.filter(p=>p.stock<=cfg.min).sort((a,b)=>a.stock-b.stock||a.name.localeCompare(b.name)):[];
  return {all,available,zero,unknown,low,restock:cfg?restock(all,cfg.min,cfg.target):[]};
 }
 function restock(rows,min,target){return rows.filter(p=>physical(p)&&known(p)&&p.stock<=min).map(p=>({...p,need:Math.max(0,Math.ceil((target-p.stock)*1000)/1000)})).sort((a,b)=>a.stock-b.stock||a.name.localeCompare(b.name));}
 function similar(rows,name,code){
  const q=norm(name);if(q.length<4&&String(code||'').length<5)return [];
  const words=new Set(q.split(' ').filter(Boolean));
  return rows.map(p=>{const n=norm(p.name),w=new Set(n.split(' ').filter(Boolean));const overlap=[...words].filter(x=>w.has(x)).length;const score=code&&p.code===code?2:n===q&&q?1:words.size>=2?overlap/(words.size+w.size-overlap):0;return {p,score};}).filter(x=>x.score>=.55).sort((a,b)=>b.score-a.score||a.p.name.localeCompare(b.p.name)).slice(0,6);
 }
 function changes(before,after,at){
  if(!before)return [];
  const a=new Map(before.map(p=>[p.code,p])),b=new Map(after.map(p=>[p.code,p])),out=[];
  for(const [code,p] of b){const prev=a.get(code);if(!prev)out.push({at,code,name:p.name,type:'Alta publicada'});else for(const field of ['name','price','cat','unit'])if(prev[field]!==p[field])out.push({at,code,name:p.name,type:'Cambio de '+({name:'nombre',price:'precio',cat:'categoría',unit:'unidad'}[field]),before:prev[field],after:p[field]});}
  for(const [code,p] of a)if(!b.has(code))out.push({at,code,name:p.name,type:'Ya no aparece en publicación'});
  return out;
 }
 const acceptedTypes=new Set(['Alta aceptada por Windows','Corrección aceptada por Windows','Conteo aceptado por Windows','Precio oficial aceptado por Windows']);
 function category(x){
  if(x.type==='Precio oficial aceptado por Windows'||x.type==='Cambio de precio')return 'precio';
  if(x.type==='Conteo aceptado por Windows')return 'stock';
  if(x.type==='Alta aceptada por Windows'||x.type==='Alta publicada')return 'alta';
  if(x.type==='Corrección aceptada por Windows'||/^Cambio de (nombre|categoría|unidad)$/.test(x.type))return 'correccion';
  return 'otro';
 }
 function confirmed(x){return acceptedTypes.has(x.type)}
 function appendConfirmed(old,event){
  if(!old||typeof old!=='object'||!Array.isArray(old.history))throw Error('Historial local inválido; no se sobrescribió.');
  if(event.eventId&&old.history.some(x=>x?.eventId===event.eventId&&x?.type===event.type))return old;
  return {...old,history:[event,...old.history].slice(0,500)};
 }
 function selectHistory(history,{query='',kind='all',source='all',box='all',date=''}={}){
  const words=norm(query).split(' ').filter(Boolean);
  const formatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});
  return (Array.isArray(history)?history:[]).filter(x=>{
   if(!x||typeof x.type!=='string'||!validCode(x.code)||!Number.isFinite(Date.parse(x.at)))return false;
   if(kind!=='all'&&category(x)!==kind)return false;
   if(source!=='all'&&(source==='confirmed')!==confirmed(x))return false;
   if(box!=='all'&&(confirmed(x)?String(x.box||'Sin identificar'):'Sin identificar')!==box)return false;
   if(date&&formatter.format(new Date(x.at))!==date)return false;
   return words.every(w=>norm([x.code,x.name,x.type,x.box,x.before,x.after].join(' ')).includes(w));
  }).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 }
 return {norm,validCode,combine,restock,groups,known,similar,changes,confirmed,appendConfirmed,selectHistory};
}

(function(){
'use strict';
const core=inventoryCore(),$=id=>document.getElementById(id);
const KEY='navarro360-v29-observaciones',SET='navarro360-v29-resurtido';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const persist=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const allowed=()=>{const a=window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();return a?.autorizado===true&&i?.impresora===true&&['COMPUTADORA','PABLO','DIANA','GOLI'].includes(String(a.caja).toUpperCase())};
const el=(tag,text,parent)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(parent)parent.append(x);return x};
const button=(text,parent,fn)=>{const x=el('button',text,parent);x.type='button';x.className='nv27-btn';x.addEventListener('click',fn);return x};
const base=()=>Array.isArray(window.NAVARRO_DB)?window.NAVARRO_DB:[];
let publicRows=[],publicAt=null,publicFresh=false,all=[],busy=false,publicError='',limit=60;
const sec=$('nv27-inventario'),form=$('nv23-form');
if(!sec&&!form)return;
function rebuild(){
 const api=window.NAVARRO_INVENTARIO_V22;
 const snap=api?.consultaPublica?.();
 const read=api?.lectorExistencias?.()||(()=>({stock:null,confirmed:false,source:'sin-dato'}));
 all=core.combine(base(),publicRows,read);
 return snap;
}
function recordPublic(next,at){
 if(!allowed())return;
 let old;try{const raw=localStorage.getItem(KEY);old=raw===null?{last:null,history:[]}:JSON.parse(raw);if(!old||!Array.isArray(old.history))throw Error('Historial local inválido; no se sobrescribió.');}catch(e){publicError=e.message;return;}
 const prev=Array.isArray(old.last)?old.last:null;
 const history=old.history;
 const stamp=Date.parse(at);if(prev&&(!Number.isFinite(stamp)||stamp<=Date.parse(old.at)))return;
 const delta=core.changes(prev,next,at);
 if(!persist(KEY,{last:next,at,history:[...delta.reverse(),...history].slice(0,500)}))publicError='No se pudo guardar el historial en este navegador.';
}
function observed(e){
 const inv=window.NAVARRO_INVENTARIO_V22?.estado?.();if(!allowed()&&!(inv?.impresora&&inv?.reconocido))return;
 const d=e.detail;if(!d||!core.validCode(d.code)||!['Alta aceptada por Windows','Corrección aceptada por Windows','Conteo aceptado por Windows'].includes(d.type))return;
 const boxes=['COMPUTADORA','PABLO','DIANA','GOLI'];
 const candidate=d.box||(inv?.reconocido?inv.caja:null)||window.NAVARRO_CENTRO_AMPLIADO_V27?.estado?.().caja;
 const event={at:new Date().toISOString(),code:String(d.code),name:String(d.name||d.code).slice(0,120),type:d.type,before:d.before,after:d.after,box:boxes.includes(candidate)?candidate:'Sin identificar'};
 if(typeof d.eventId==='string'&&/^[0-9a-z-]{8,80}$/i.test(d.eventId))event.eventId=d.eventId;
 saveEvent(event);
}
function saveEvent(event){
 try{
  const raw=localStorage.getItem(KEY),old=raw===null?{last:null,history:[]}:JSON.parse(raw);
  const next=core.appendConfirmed(old,event);
  if(next!==old&&!persist(KEY,next))throw Error('No se pudo guardar el historial.');
  renderHistory();
 }catch(e){publicError=e.message||'No se pudo guardar el historial en este navegador.';if(historyNotice)historyNotice.textContent=publicError}
}
window.addEventListener('navarro:v29:confirmed',observed);
window.addEventListener('navarro:precio-oficial-confirmado',e=>{
 const d=e.detail;
 if(!d||!core.validCode(d.code)||!['COMPUTADORA','PABLO','DIANA','GOLI'].includes(d.box)||!Number.isSafeInteger(d.after)||d.after<=0||!Number.isSafeInteger(d.before)||d.before<=0||typeof d.id!=='string'||!/^[0-9a-z-]{8,80}$/i.test(d.id))return;
 const p=window.NAVARRO_PRECIOS_CATALOGO?.get?.(String(d.code));
 saveEvent({eventId:d.id,at:Number.isFinite(Date.parse(d.at))?new Date(d.at).toISOString():new Date().toISOString(),code:String(d.code),name:String(p?.name||d.code).slice(0,120),type:'Precio oficial aceptado por Windows',before:d.before,after:d.after,box:d.box,cents:true});
});
async function refresh(){
 if(busy)return;busy=true;publicFresh=false;render();
 try{
 const api=window.NAVARRO_PUBLICOS_V25;
 if(!api||!await api.recargar())throw Error(api?.estado?.().error||'No se pudo consultar el catálogo de altas');
 const state=api.estado();const list=api.listar?.();
 if(!Array.isArray(list))throw Error('No hay lista pública disponible');
 const next=list.map(p=>({code:String(p.code),name:String(p.name),price:p.price,cat:p.cat,unit:p.unit}));
 publicRows=next;publicAt=state.actualizado;publicFresh=true;publicError='';
 recordPublic(next,publicAt||state.ultimaConsulta);
 }catch(e){publicError=String(e.message||'Sin conexión');}
 try{await window.NAVARRO_INVENTARIO_V22?.recargarTodo?.()}catch{}
 finally{busy=false;rebuild();render();showSimilar();}
}
let area,status,stats,minField,targetField,search,filter,results,historyBox,more,actions,matchCount;
let historySearch,historyKind,historySource,historyDate,historyActor,historyNotice,historyMore,historyLimit=40,historySignature='';
const tiles=new Map();
const filters=[['all','Todos','Catálogo de mercancía','#345d53'],['available','Disponibles','Existencia mayor a cero','#17643e'],['low','Stock bajo','Existencia positiva hasta el mínimo','#8a5207'],['zero','Agotados','Existencia confirmada en cero','#a62d2d'],['restock','Por resurtir','Agotados y stock bajo','#80530c'],['unknown','Por verificar','Sin existencia reciente válida','#53616d']];
function settings(){const min=Number(minField?.value),target=Number(targetField?.value);return Number.isFinite(min)&&Number.isFinite(target)&&min>=0&&target>min&&target<=100000000&&minField?.value!==''&&targetField?.value!==''?{min,target}:null}
function render(){
 if(!area)return;
 const ok=allowed();actions.hidden=!ok;status.textContent=ok?'Caja autorizada · '+(busy?'Consultando…':publicError||('Altas públicas: '+(publicFresh?'consulta correcta':'sin verificar')+' · '+(publicAt||'sin fecha'))):'Verifica la vinculación en Permisos para usar las herramientas.';
 if(!ok){stats.textContent='';results.replaceChildren();historyBox.replaceChildren();return;}
 rebuild();
 const cfg=settings(),g=core.groups(all,cfg);
 stats.textContent='Selecciona una tarjeta para filtrar. Las cifras corresponden a todo el catálogo; Disponibles incluye Stock bajo. Las existencias antiguas o negativas se clasifican en Por verificar.';
 for(const [id,t] of tiles){
  const disabled=!cfg&&['low','restock'].includes(id);t.btn.disabled=disabled;
  t.count.textContent=disabled?'—':g[id].length.toLocaleString('es-MX');
  t.btn.setAttribute('aria-pressed',String(filter.value===id));
 }
 const q=core.norm(search.value);let list=g[filter.value]||g.all;
 if(q)list=list.filter(p=>core.norm(p.name+' '+p.code).includes(q));
 matchCount.textContent=(filters.find(x=>x[0]===filter.value)?.[1]||'Todos')+' · '+list.length.toLocaleString('es-MX')+' resultados';
 results.replaceChildren();if(!cfg)el('p','Introduce un mínimo válido y un objetivo mayor al mínimo.',results);
 if(!list.length)el('p','No hay productos que coincidan con este filtro y búsqueda.',results);
 for(const p of list.slice(0,limit)){
  const r=el('div',undefined,results);r.style.cssText='padding:10px 0;border-bottom:1px solid #dce5ec';
  el('strong',p.name+' · '+p.code,r);
  const known=core.known(p),label=!known?'POR VERIFICAR':p.stock===0?'AGOTADO':cfg&&p.stock<=cfg.min?'STOCK BAJO':'DISPONIBLE';
  const pill=el('span',label,r);pill.style.cssText='display:table;margin-top:6px;border-radius:7px;padding:4px 8px;font:800 12px system-ui;color:'+(known?p.stock===0?'#a62d2d':cfg&&p.stock<=cfg.min?'#8a5207':'#17643e':'#53616d')+';background:'+(known?p.stock===0?'#fde8e8':cfg&&p.stock<=cfg.min?'#fff1d6':'#e5f5e9':'#eef1f3');
  el('p',(p.stock===null?'Existencia por confirmar':'Existencia: '+p.stock)+(' · '+(p.source==='windows'?'Windows':p.source==='publico'?'Público':p.source==='catalogo'?'Catálogo anterior':'Sin fuente')+(p.confirmed?'':' · verificar'))+(p.source==='windows'&&p.publicFresh&&p.publicStock!==null&&p.publicStock!==p.stock?' · publicado: '+p.publicStock+' (diferente)':'')+(p.need!==undefined?' · sugerido: '+p.need:''),r).style.margin='4px 0';
  button('Buscar para ajustar stock',r,()=>{if(!allowed())return;$('nv26-close')?.click();const input=$('search')||$('search-mobile');if(input){input.value=p.code;input.dispatchEvent(new Event('input',{bubbles:true}));$('products')?.scrollIntoView({block:'start'});}});
 }
 more.hidden=list.length<=limit;more.textContent='Ver más ('+Math.min(limit,list.length)+' de '+list.length+')';
 renderHistory();
}
function filteredHistory(){
 const raw=localStorage.getItem(KEY),data=raw===null?{history:[]}:JSON.parse(raw);
 if(!Array.isArray(data?.history))throw Error('Historial local inválido. No se modificó.');
 return core.selectHistory(data.history,{query:historySearch?.value,kind:historyKind?.value,source:historySource?.value,box:historyActor?.value,date:historyDate?.value});
}
const histMoney=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'});
function displayValue(x,v){
 if(v===undefined||v===null)return 'Sin dato';
 if(x.cents&&Number.isSafeInteger(v))return histMoney.format(v/100);
 if((x.type==='Alta aceptada por Windows'||x.type==='Cambio de precio')&&typeof v==='number')return histMoney.format(v);
 return String(v);
}
function renderHistory(){
 if(!historyBox||!allowed()||!$('nv3063-auditoria')?.open)return;
 try{
  const h=filteredHistory(),shown=h.slice(0,historyLimit),sig=JSON.stringify([h.length,shown]);
  if(sig===historySignature&&historyBox.childNodes.length)return;historySignature=sig;
  historyNotice.textContent=h.length+' movimiento(s) local(es) coincidente(s).';
  historyBox.replaceChildren();
  if(!h.length)el('p','No hay movimientos con estos filtros.',historyBox);
  for(const x of shown){
   const row=el('div',undefined,historyBox);row.className='nv27-row';
   el('strong',x.type+' · '+x.name,row);
   el('small',x.code+' · '+new Date(x.at).toLocaleString('es-MX',{timeZone:'America/Mexico_City'}),row);
   el('small',core.confirmed(x)?'Caja: '+(x.box||'Sin identificar'):'Cambio observado en publicación · autor desconocido',row);
   if(x.before!==undefined||x.after!==undefined)el('small',(x.before!==undefined?displayValue(x,x.before)+' → ':'')+displayValue(x,x.after),row);
  }
  historyMore.hidden=h.length<=historyLimit;historyMore.textContent='Ver más ('+shown.length+' de '+h.length+')';
 }catch(e){historySignature='';historyBox.replaceChildren();historyNotice.textContent=e.message||'No se pudo leer el historial.';historyMore.hidden=true}

}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
function csvCell(v){let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
if(sec){
 area=el('section',undefined,sec);area.id='nv29-inventory';area.style.cssText='margin-top:16px;padding:12px;border:1px solid #b7d9c8;border-radius:12px;background:#fff';
 el('h3','Inventario inteligente',area);
 status=el('p','',area);status.setAttribute('role','status');
 stats=el('p','',area);
 actions=el('div',undefined,area);actions.hidden=true;
 const tilesHost=el('div',undefined,actions);tilesHost.className='nv29-filter-grid';tilesHost.setAttribute('role','group');tilesHost.setAttribute('aria-label','Filtros rápidos de existencias');
 const css=el('style');css.textContent='#nv29-inventory .nv29-filter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0 16px}#nv29-inventory .nv29-filter-tile{box-sizing:border-box;display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:4px;min-height:100px;padding:10px;border:1px solid #d2ded6;border-radius:12px;background:white;color:var(--nv29-accent);font:800 13px system-ui;cursor:pointer;overflow-wrap:anywhere}#nv29-inventory .nv29-filter-tile strong{font:850 25px system-ui;color:inherit}#nv29-inventory .nv29-filter-tile small{font:11px/1.3 system-ui;color:#4d6057}#nv29-inventory .nv29-filter-tile[aria-pressed=true]{outline:2px solid var(--nv29-accent);outline-offset:-2px;background:#edf6ef}#nv29-inventory .nv29-filter-tile:disabled{opacity:.55;cursor:default}';
 document.head.append(css);
 for(const [id,label,desc,color] of filters){
  const btn=el('button',undefined,tilesHost);btn.type='button';btn.className='nv29-filter-tile';btn.style.setProperty('--nv29-accent',color);btn.setAttribute('aria-pressed','false');
  el('span',label,btn);const count=el('strong','—',btn);el('small',desc,btn);tiles.set(id,{btn,count});
  btn.addEventListener('click',()=>{if(!allowed())return;filter.value=id;limit=60;render()});
 }
 el('p','Alertas y lista de resurtido son sugerencias, no órdenes de compra. Ajustes de stock siguen en el módulo autorizado.',actions);
 const saved=read(SET,{min:5,target:10});
 const field=(label,value)=>{const l=el('label',label,actions);const f=el('input',undefined,l);f.type='number';f.min='0';f.step='0.001';f.max='100000000';f.value=value;f.className='nv27-input';return f};
 minField=field('Alertar con existencia igual o menor a',saved.min??5);targetField=field('Objetivo de resurtido',saved.target??10);
 for(const f of [minField,targetField])f.addEventListener('change',()=>{if(!allowed())return;const x=settings();if(x&&!persist(SET,x))publicError='No se pudieron guardar los niveles.';limit=60;render()});
 button('Actualizar existencias y catálogo',actions,refresh);
 button('Descargar lista de resurtido CSV',actions,()=>{if(!allowed())return;const cfg=settings();if(!cfg)return;rebuild();const lines=[['Código','Producto','Existencia','Cantidad sugerida','Fuente'],...core.restock(all,cfg.min,cfg.target).map(p=>[p.code,p.name,p.stock,p.need,p.source==='windows'?'Windows':'Pública reciente'])];download('navarro-resurtido.csv','\uFEFF'+lines.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')});
 search=el('input',undefined,actions);search.type='search';search.placeholder='Buscar código o nombre';search.className='nv27-input';search.setAttribute('aria-label','Buscar inventario');
 filter=el('select',undefined,actions);filter.className='nv27-input';filter.setAttribute('aria-label','Filtrar inventario');for(const [v,label] of filters){const o=el('option',label,filter);o.value=v;}filter.value='all';filter.hidden=true;filter.style.display='none';
 search.addEventListener('input',()=>{limit=60;render()});
 matchCount=el('p','',actions);matchCount.setAttribute('role','status');
 results=el('div',undefined,actions);more=button('Ver más',actions,()=>{limit+=60;render()});
 const audit=el('details',undefined,actions);audit.id='nv3063-auditoria';audit.style.cssText='margin-top:15px;padding:10px;border:1px solid #bed4c5;border-radius:12px';
 el('summary','Auditoría de movimientos',audit).style.cssText='font:850 16px system-ui;color:#205e40;cursor:pointer;padding:8px 0';
 el('p','Hasta 500 eventos de este navegador. Los cambios publicados observados no identifican a la caja que los hizo. No es un historial central ni inalterable.',audit);
 historySearch=el('input',undefined,audit);historySearch.type='search';historySearch.placeholder='Buscar nombre o código';historySearch.className='nv27-input';
 function auditSelect(label,options){const l=el('label',label,audit);l.className='nv27-field';const f=el('select',undefined,l);for(const [v,t] of options)el('option',t,f).value=v;return f}
 historyKind=auditSelect('Movimiento',[['all','Todos'],['precio','Precios'],['stock','Existencias'],['alta','Altas de productos'],['correccion','Correcciones'],['otro','Otros']]);
 historySource=auditSelect('Origen',[['all','Todos'],['confirmed','Aceptados por Windows'],['observed','Observados en publicación']]);
 historyActor=auditSelect('Caja registrada',[['all','Todas'],['COMPUTADORA','Computadora'],['PABLO','Pablo'],['DIANA','Diana'],['GOLI','Goli'],['Sin identificar','Sin identificar']]);
 const dateLabel=el('label','Fecha (opcional)',audit);dateLabel.className='nv27-field';historyDate=el('input',undefined,dateLabel);historyDate.type='date';
 historyNotice=el('p','',audit);historyNotice.setAttribute('role','status');
 historyBox=el('div',undefined,audit);
 historyMore=button('Ver más',audit,()=>{historyLimit+=40;renderHistory()});
 for(const f of [historySearch,historyKind,historySource,historyActor,historyDate])f.addEventListener(f===historySearch?'input':'change',()=>{historyLimit=40;historySignature='';renderHistory()});
 button('Limpiar filtros',audit,()=>{historySearch.value=historyDate.value='';historyKind.value=historySource.value=historyActor.value='all';historyLimit=40;historySignature='';renderHistory()});
 button('Exportar consulta CSV',audit,()=>{if(!allowed())return;try{const h=filteredHistory(),lines=[['Fecha ISO','Tipo','Origen','Caja','Código','Producto','Antes','Después'],...h.map(x=>[x.at,x.type,core.confirmed(x)?'Aceptado por Windows':'Observado',core.confirmed(x)?x.box||'Sin identificar':'Sin identificar',x.code,x.name,displayValue(x,x.before),displayValue(x,x.after)])];download('navarro-auditoria-local.csv','\uFEFF'+lines.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')}catch(e){historyNotice.textContent=e.message}});
 button('Exportar historial completo JSON',audit,()=>{if(allowed())try{const raw=localStorage.getItem(KEY),h=raw===null?[]:JSON.parse(raw).history;if(!Array.isArray(h))throw Error('Historial inválido');download('navarro-historial-local.json',JSON.stringify(h,null,2),'application/json')}catch(e){historyNotice.textContent=e.message}});
 audit.addEventListener('toggle',()=>{if(audit.open){historySignature='';renderHistory()}});
 window.addEventListener('storage',e=>{if(e.key===KEY){historySignature='';renderHistory()}});
 $('nv26-entry')?.addEventListener('click',()=>{render();refresh()});
 $('nv27-navigation')?.addEventListener('click',e=>{if(e.target.closest('[data-v27-tab="inventario"]')){render();refresh()}});
 $('nv27-verify')?.addEventListener('click',()=>setTimeout(render,1500));
 setInterval(()=>{if(!document.hidden&&!$('nv26-sheet')?.hidden){if(allowed()&&publicFresh)recordPublic(publicRows,publicAt||window.NAVARRO_PUBLICOS_V25?.estado?.().ultimaConsulta);render()}},5000);
 window.addEventListener('online',()=>{if(!$('nv26-sheet')?.hidden)refresh()});
 window.addEventListener('navarro:stock-refresh',()=>{if(!$('nv26-sheet')?.hidden)render()});
}
let similarBox,timer;
function showSimilar(){
 if(!form||!similarBox||$('nv23-mask')?.hidden)return;
 rebuild();const name=form.elements.name.value,code=form.elements.code.value.trim();similarBox.replaceChildren();
 const matches=core.similar(all,name,code);
 const existing=code&&window.NAVARRO_NUEVOS_PRODUCTOS_V23?.contains(code);
 similarBox.hidden=!matches.length&&!existing;if(similarBox.hidden)return;
 el('strong',existing?'Código ya registrado; no crees otro producto con ese código.':'Revisa posibles productos similares antes de dar de alta.',similarBox);
 for(const {p,score} of matches)el('p',p.name+' · '+p.code+(score===2?' · código exacto':''),similarBox);
}
if(form){
 similarBox=el('div');similarBox.hidden=true;similarBox.className='nv23-wide';similarBox.style.cssText='padding:10px;border:1px solid #d4b36b;border-radius:9px;background:#fff8e7;color:#473711';
 form.elements.name.closest('label')?.after(similarBox);
 const change=()=>{clearTimeout(timer);timer=setTimeout(showSimilar,220)};
 for(const field of [form.elements.name,form.elements.code])field.addEventListener('input',change);
 $('nv23-open')?.addEventListener('click',()=>{change();if(!publicFresh)refresh()});
}
window.NAVARRO_INVENTARIO_V29=Object.freeze({version:3063,refresh});
render();
})();
