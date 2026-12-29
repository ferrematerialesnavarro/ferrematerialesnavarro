/* Alta inteligente: conserva autorización y protocolo de productos V25. */
(function(){'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
function category(name){
 const n=String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9/.-]+/g,' ').trim();
 const has=re=>re.test(n);
 if(!n||has(/\b(?:CABLE (?:DE ACERO|ACERADO)|CABLE PARA FRENO)\b/))return null;
 const core=new Set(['Construcción','Plomería','Electricidad','Herramientas','Pintura']);
 const found=[];
 const add=(department,family)=>found.push({cat:core.has(department)?department:'Todos',department,family});
 if(has(/\b(?:PIJAS?|TORNILLOS?|TAQUETES?|CLAVOS?|RONDANAS?|TUERCAS?)\b/)&&has(/^(?:(?:CAJA|BOLSA)(?: CON)? \d+ )?(?:PIJAS?|TORNILLOS?|TAQUETES?|CLAVOS?|RONDANAS?|TUERCAS?)\b/)&&!has(/DE BANCO|TANQUE Y TAZA|PARA WC|PARA MOTOR|PARA PVC/))
  add('Fijaciones',has(/TAQUETE/)?'Taquetes y anclas':has(/\bCLAVOS?\b/)?'Clavos y grapas':has(/RONDANA|TUERCA/)?'Tuercas y rondanas':'Pijas y tornillos');
 if(has(/\b(?:MANGUERA(?:S)? (?:DE JARDIN|PARA JARDIN|PARA RIEGO)|ASPERSORES?|FUMIGADORES?|TIJERAS? DE PODA|PODADORAS?)\b/)&&!has(/LAVABO|FREGADERO|PARA GAS|REGADERA/))
  add('Jardinería',has(/MANGUERA/)?'Mangueras de jardín':has(/ASPERSOR/)?'Aspersores y pistolas':has(/FUMIGADOR/)?'Fumigadores':'Herramientas de jardín');
 if(has(/\b(?:BISAGRAS?|CERRADURAS?|CANDADOS?|CERROJOS?|CORTINEROS?|JALADERAS?|CORREDERAS? PARA CAJON)\b/)&&!has(/TIPO BISAGRA|PARA INSTALAR CERRADURAS|PIJA|TORNILLO/))
  add('Herrajes',has(/BISAGRA/)?'Bisagras':has(/CERRADURA/)?'Cerraduras y chapas':has(/CANDADO/)?'Candados':has(/CERROJO/)?'Pasadores y cerrojos':has(/CORTINERO/)?'Cortineros':has(/CORREDERA/)?'Correderas para cajón':'Jaladeras y perillas');
 if(has(/\b(?:REGADERAS?|TOALLEROS?|JABONERAS?|ASIENTO PARA WC|KIT DE INSTALACION (?:PARA )?WC|SAPO (?:PARA )?WC|FLOTADOR PARA WC|TORNILLO PARA TANQUE Y TAZA)\b/)&&!has(/MANGUERA PARA JARDIN|CALEFACCION INDUSTRIAL/))
  add('Baños',has(/REGADERA/)?'Regaderas y accesorios':has(/ASIENTO/)?'Sanitarios y asientos':has(/WC|TANQUE Y TAZA/)?'Reparación de sanitario':'Accesorios para baño');
 if(has(/\b(?:CODO|TUBO|TUBERIA|COPLE|TEE|REDUCCION|VALVULA|PEGAMENTO|CEMENTO|CONECTOR|NIPLE)\b/)&&!has(/\b(?:CABLE|CONDUIT|POLIDUCTO|CORTADOR|TIJERA|TORNILLO|BROCA)\b/)){
  if(has(/\bCPVC\b/))add('Plomería','CPVC');
  else if(has(/\b(?:PPR|TERMOFUSION|TERMO FUSION|TUBOPLUS)\b/))add('Plomería','PPR');
  else if(has(/\b(?:HIDRAULIC[OA]|VALVULA (?:DE )?(?:ESFERA|BOLA|COMPUERTA|CHECK))\b/)&&!has(/\b(?:GATO|MAQUINA|MOTOR|CARBURADOR|GAS)\b/))add('Plomería','Hidráulico');
  else if(has(/\bPVC\b/)&&!has(/\bVALVULA\b/)&&has(/\b(?:1 (?:Y )?1[/-]2|(?:DE|X) [2-9](?: |$)|(?:40|50|63|75|90|100|110|125|150|160|200) ?MM)\b/))add('Plomería','PVC');
  else if(has(/\bCOBRE\b/))add('Plomería','Cobre');
  else if(has(/\bGALVANIZAD[OA]\b/))add('Plomería','Galvanizado');
 }
 if(!found.some(x=>x.department==='Plomería')&&has(/\b(?:LLAVE (?:ANGULAR|DE JARDIN|DE CHORRO|COMPUERTA)|MEZCLADORA PARA (?:LAVABO|FREGADERO)|MONOMANDO|CESPOL|COLADERA|TINACO|MANGUERA (?:FLEXIBLE )?PARA (?:LAVABO|WC|FREGADERO))\b/))
  add('Plomería',has(/TINACO/)?'Tinacos y depósitos':'Fontanería');
 if(has(/\b(?:CEMENTO|MORTERO|CAL HIDRATADA|BLOCK|LADRILLO|YESO|VARILLA CORRUGADA|GRAVA|ARENA (?:DE RIO|AMARILLA)|PEGA (?:AZULEJO|PORCELANATO)|PEGAPISO|JUNTEADOR)\b/)&&!has(/\b(?:PVC|CPVC|PPR|PIJA|TORNILLO|CORTADOR|BROCA|SERRUCHO|DISCO|PINTURA)\b/))
  add('Construcción',has(/ARENA|GRAVA/)?'Arenas y agregados':has(/LADRILLO|BLOCK/)?'Ladrillos y paneles':has(/VARILLA/)?'Acero y estructuras':has(/JUNTEADOR/)?'Junteadores y boquillas':has(/PEGAPISO|PEGA /)?'Pegapisos y acabados':'Cementos y morteros');
 if(has(/\b(?:CABLE (?:DUPLEX|ELECTRICO|UNIPOLAR|THW|THHW|COAXIAL|USO RUDO|PARA BOCINA)|EXTEN[SC]ION (?:ELECTRICA|PARA LUZ)|CANALETA ELECTRICA|CONDUIT|POLIDUCTO|CLAVIJA|FOCO|LAMPARA|MULTICONTACTO|APAGADOR|CONTACTO (?:DOBLE|DUPLEX|ATERRIZADO)|CINTA AISLANTE|PASTILLA PARA (?:LA )?LUZ|CENTRO DE CARGA)\b/)&&!has(/\b(?:ESTUFA|GAS|SOPLETE|MOTOR|ROTOMARTILLO|ELECTRODO)\b/))
  add('Electricidad',has(/FOCO|LAMPARA/)?'Iluminación':has(/CONDUIT|POLIDUCTO|CANALETA/)?'Canalización y conduit':has(/AISLANTE/)?'Cintas aislantes':has(/PASTILLA|CENTRO DE CARGA/)?'Protección y tableros':has(/CLAVIJA/)?'Clavijas y adaptadores':has(/CONTACTO|APAGADOR/)?'Contactos y apagadores':'Cables y conductores');
 if(has(/\b(?:PINTURA|ESMALTE|BARNIZ|BROCHA|THINNER|RODILLO PARA PINTURA)\b/))add('Pintura',has(/BROCHA|RODILLO/)?'Brochas y rodillos':has(/THINNER/)?'Solventes y preparadores':'Pinturas y esmaltes');
 if(has(/\b(?:TALADRO|ROTOMARTILLO|MARTILLO|DESARMADOR|PINZA|FLEXOMETRO|ESMERILADORA|BROCA|SERRUCHO|CAJA PARA HERRAMIENTAS)\b/))
  add('Herramientas',has(/TALADRO|BROCA/)?'Taladros y rotomartillos':has(/DESARMADOR/)?'Desarmadores':has(/MARTILLO/)?'Martillos y marros':has(/PINZA/)?'Pinzas y prensas':has(/ESMERILADORA/)?'Esmeriladoras':has(/SERRUCHO/)?'Serruchos y sierras':has(/FLEXOMETRO/)?'Medición y trazado':'Herramientas de taller');
 const unique=new Map(found.map(x=>[x.department,x]));
 return unique.size===1?[...unique.values()][0]:null;
}
const el=(tag,txt,parent)=>{const e=document.createElement(tag);if(txt!==null)e.textContent=txt;if(parent)parent.append(e);return e};
const btn=(txt,parent,fn)=>{const b=el('button',txt,parent);b.type='button';b.addEventListener('click',fn);return b};
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n);
const equivalentCodes=code=>[code,...(code.length===12?['0'+code]:code.length===13&&code.startsWith('0')?[code.slice(1)]:[])];
const parseVariants=(raw,current)=>[...new Set(String(raw).split(/\r?\n/).map(x=>x.trim()).filter(x=>x.length>=3&&x.length<=110&&x!==current))].slice(0,20);
function mount(o){
 const f=o.form,fields=['code','name','price','stock','cat','unit'],lookup=()=>window.NAVARRO_ALTAS_CONSULTA_V3082;
 const wide=(tag)=>{const x=el(tag,null);x.className='nv23-wide nv3082-block';return x};
 const codeInfo=wide('div');o.codeField.closest('label').after(codeInfo);
 const matches=wide('div');f.elements.name.closest('label').after(matches);
 const cat=wide('div');f.elements.unit.closest('label').after(cat);
 const priv=wide('details');priv.id='nv3082-private-cost';cat.after(priv);el('summary','Precio de compra y proveedor (privado)',priv);
 const cost=el('input',null,el('label','Precio de compra unitario ($, opcional)',priv));cost.type='number';cost.min='0';cost.max='999999.99';cost.step='.0001';cost.inputMode='decimal';cost.placeholder='Ej. 0.506';
 // PC: el costo forma parte visible del alta, no de un menú cerrado.
 const desktopAlta=()=>!matchMedia('(max-width:760px), (pointer:coarse)').matches;
 function placePrivate(){
  if(desktopAlta()){f.elements.price.closest('label').before(priv);priv.open=true;}
  else cat.after(priv);
 }
 placePrivate();
 const supplier=el('select',null,el('label','Proveedor',priv));
 const newSupplier=el('input',null,el('label','O nuevo proveedor',priv));newSupplier.maxLength=100;
 const margin=el('p','',priv);
 const variants=wide('details');o.save.parentElement.before(variants);el('summary','Variantes y diferentes medidas',variants);el('p','Nombre completo por línea. Cada variante requiere código, precio, existencia y foto propios.',variants);
 const text=el('textarea',null,variants);text.rows=3;text.maxLength=2400;text.placeholder='Codo CPVC 90° 3/4\nCodo CPVC 90° 1 pulgada';
 const qStatus=el('p','',variants);btn('Preparar siguientes productos',variants,()=>{if(o.busy()||!valid())return;queue=parseVariants(text.value,f.elements.name.value.trim());showQueue();persist()});
 const family=el('input',null,el('label','Nombre base de la familia (opcional)',variants));family.maxLength=100;family.placeholder='ESMALTE NARANJA';
 const measures=el('input',null,el('label','Medidas / colores separados por coma',variants));measures.maxLength=500;measures.placeholder='1/4, 1/2, 1 litro';
 btn('Preparar familia',variants,()=>{
  if(o.busy()||!valid())return;
  const prefix=family.value.trim(),names=[...new Set(measures.value.split(',').map(x=>x.trim()).filter(Boolean).map(x=>prefix+' '+x))];
  if(prefix.length<3||!names.length||names.length>20||names.some(x=>x.length>110)){o.state.textContent='Escribe un nombre base y de 1 a 20 variantes válidas.';return;}
  if(queue.length&&!confirm('¿Sustituir las variantes pendientes?'))return;
  const first=f.elements.name.value.trim();
  if(!first){f.elements.name.value=names.shift();o.invalidatePhoto();}
  queue=names.filter(x=>x!==f.elements.name.value.trim());text.value=queue.join('\n');showQueue();refresh();persist();
  o.state.textContent='Familia preparada. Cada producto requiere su propio código, precio y existencia.';
 });
 const next=el('button','Guardar y registrar otro');next.type='submit';o.save.after(next);o.save.textContent='Guardar y publicar';
 const duplicate=el('button','Guardar y duplicar producto');duplicate.type='submit';duplicate.id='nv3110-duplicate';next.after(duplicate);duplicate.style.flex='1 1 100%';duplicate.style.background='#155c39';
 const hint=el('small','Conserva solo el nombre para registrar otra medida. Código, precio, existencia, foto y otros datos se limpian.');hint.className='nv23-wide';hint.style.color='#526857';o.save.parentElement.after(hint);
 const counter=wide('div');counter.setAttribute('role','status');counter.style.cssText='background:#e8f6ed;color:#155c39;padding:10px;border-radius:10px;font-weight:700';f.prepend(counter);
 const history=wide('details');f.append(history);const historyTitle=el('summary','Últimas altas de esta caja',history);btn('Verificar publicación',history,async()=>{if(o.busy()||!valid())return;await window.NAVARRO_PUBLICOS_V25?.recargar?.();if(valid()&&history.open)renderHistory()});const rows=el('div',null,history);
 const recent=wide('div');f.append(recent);
 history.addEventListener('toggle',()=>{if(history.open&&valid()&&!o.busy())renderHistory()});
 const keyboard=el('small','Enter: avanzar entre campos · Ctrl + Enter: guardar y duplicar nombre · Ctrl + Shift + Enter: guardar y registrar otro');keyboard.className='nv23-wide';hint.after(keyboard);
 const discard=btn('Descartar borrador',f,()=>{if(o.busy()||!valid()||!confirm('¿Descartar borrador? No elimina productos guardados.'))return;try{localStorage.removeItem(active+':draft')}catch{}o.resetForm();clear();refresh();o.state.textContent='Borrador descartado.'});discard.className='nv23-wide';
 const css=el('style',null,document.head);css.textContent='#nv23-panel{max-height:calc(100dvh - 24px);overscroll-behavior:contain}#nv23-form input,#nv23-form select,#nv23-form textarea{font-size:16px!important}#nv23-actions{flex-wrap:wrap}#nv23-actions button{min-height:48px;flex:1 1 135px}#nv23-actions button[type=submit]{background:#206443;color:#fff}#nv23-panel .nv3082-block{border:1px solid #b9d4c2;padding:10px;border-radius:10px;background:#f5faf6;color:#205e40}#nv23-panel .nv3082-block:empty{display:none}#nv23-panel .nv3082-block label{margin-top:8px}#nv23-panel .nv3082-block textarea{box-sizing:border-box;width:100%;padding:8px;border:1px solid #b9d4c2;border-radius:8px}#nv23-panel .nv3082-block button{background:white;border:1px solid #b5cfbd;color:#205e40;border-radius:8px;padding:8px;margin:3px;min-height:40px;font:700 12px system-ui}#nv23-panel .nv3082-block small{display:block;margin:5px 0}#nv23-panel .nv3082-row{padding:8px;border-bottom:1px solid #dbe8df;overflow-wrap:anywhere}#nv23-panel summary{font-weight:800;cursor:pointer}@media(min-width:761px) and (pointer:fine){#nv23-form>#nv3082-private-cost>summary{display:none}#nv23-form>#nv3082-private-cost label:first-of-type{margin-top:0;font-size:14px}#nv3082-private-cost input[type=number]{border:2px solid #8bba9c}}';
 let active=null,queue=[],timer=0,lastSaved=null,searchKey=null,codeKey=null,categoryKey=null,pausedUntil=0,similarName=null,similarRows=[],lastDraftRaw=null,sessionCodes=new Set();
 function resetChecks(){searchKey=codeKey=categoryKey=similarName=null;similarRows=[];}
 function paintCounter(){counter.textContent='Altas de esta sesión: '+sessionCodes.size+' · '+queue.length+' variantes pendientes';}
 function readSession(){try{const x=JSON.parse(sessionStorage.getItem(active+':session-v3111')||'[]');sessionCodes=new Set(Array.isArray(x)?x.filter(y=>typeof y==='string'&&/^\d{5,30}$/.test(y)):[])}catch{sessionCodes=new Set()}}
 function countSaved(code){sessionCodes.add(code);try{sessionStorage.setItem(active+':session-v3111',JSON.stringify([...sessionCodes]))}catch{}paintCounter()}
 function paintRecent(){recent.replaceChildren();if(!valid())return;const list=read(active+':history',[]);if(!Array.isArray(list)||!list.length)return;el('strong','Últimas altas · acceso rápido',recent);for(const x of list.slice(0,3)){const b=btn(x.name+' · '+money(x.price),recent,()=>go(x.code));b.title='Consultar ficha para modificar nombre, código, precio o existencia según permisos';}historyTitle.textContent='Últimas altas de esta caja ('+list.length+')'}
 const indicator=el('small','');indicator.setAttribute('role','status');indicator.style.cssText='display:block;margin:0 8px 8px;color:#205e40;font:600 12px/1.4 system-ui';indicator.hidden=true;o.button.after(indicator);
 function paintSaved(){
  if(!lastSaved||lastSaved.key!==o.key()){indicator.hidden=true;return}
  const x=lastSaved,publico=window.NAVARRO_PUBLICOS_V25,info=publico?.estado?.(),row=publico?.verificar?.(x.code);
  const verified=info?.listo&&!info.error&&row?.name===x.name&&Number(row.price)===x.price;
  indicator.hidden=false;indicator.textContent='✓ '+x.name+' · Guardado y disponible en esta caja · '+(verified?'Visible en catálogo público':x.published?'Enviado a publicación; por verificar':'Publicación pendiente')+(x.warning?' · '+x.warning:'');
 }
 window.addEventListener('navarro:altas-publicas-v3096',paintSaved);
 function valid(){return !!active&&active===o.key()}
 function read(k,otherwise){try{return JSON.parse(localStorage.getItem(k)||'null')??otherwise}catch{return otherwise}}
 function put(k,x){try{const raw=JSON.stringify(x);localStorage.setItem(k,raw);return localStorage.getItem(k)===raw}catch{return false}}
 function loadSuppliers(){supplier.replaceChildren();el('option','Sin asignar',supplier).value='';for(const s of window.NAVARRO_COMPRAS_V3042?.proveedoresAlta?.()||[])el('option',s.name,supplier).value=s.id}
 function showQueue(){qStatus.textContent=queue.length?queue.length+' variantes pendientes. Siguiente: '+queue[0]+'. Se guardarán una por una.':'';paintCounter()}
 function clear(){clearTimeout(timer);resetChecks();lastDraftRaw=null;cost.value='';newSupplier.value='';loadSuppliers();queue=[];text.value='';showQueue()}
 function persist(){
  if(!valid()||o.mask.hidden||o.busy())return false;
  const values=Object.fromEntries(fields.map(k=>[k,f.elements[k].value])),photo=o.photo();
  if(!values.code&&!values.name&&!values.price&&!cost.value&&!newSupplier.value&&!supplier.value&&!photo.data&&!queue.length){try{localStorage.removeItem(active+':draft')}catch{}return true}
  const draft={v:1,values,photo,cost:cost.value,supplier:supplier.value,newSupplier:newSupplier.value,queue};const raw=JSON.stringify(draft);if(raw===lastDraftRaw)return true;
  const ok=put(active+':draft',draft);if(ok)lastDraftRaw=raw;
  if(!ok)o.state.textContent='No se pudo guardar el borrador local.';return ok;
 }
 function open(){active=o.key();clear();if(!valid())return;placePrivate();readSession();family.value='';measures.value='';const d=read(active+':draft',null);
  if(d?.v===1&&d.values){for(const k of fields)if(typeof d.values[k]==='string')f.elements[k].value=d.values[k];cost.value=String(d.cost||'');supplier.value=String(d.supplier||'');newSupplier.value=String(d.newSupplier||'').slice(0,100);queue=Array.isArray(d.queue)?parseVariants(d.queue.join('\n'),f.elements.name.value.trim()):[];
   const photo=d.photo||{};o.restorePhoto({data:typeof photo.data==='string'&&photo.data.length<=70000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo.data)?photo.data:'',source:String(photo.source||'').slice(0,180),generated:photo.generated,localGenerated:photo.localGenerated===true});o.state.textContent='Borrador recuperado. Windows verificará el código.'}
  showQueue();refresh();paintRecent();if(history.open)renderHistory();
 }
 function go(id){
  if(o.busy())return false;
  if(typeof window.NAVARRO_MOSTRAR_ALTA_V3096!=='function')return false;
  o.close();return window.NAVARRO_MOSTRAR_ALTA_V3096(id);
 }
 function product(p,host,exact){const r=el('div',null,host);r.className='nv3082-row';el('strong',p.name,r);el('small',p.id+' · '+money(p.cents/100),r);btn(exact?'Consultar / ajustar stock o precio':'Consultar producto',r,()=>go(p.id));if(!exact)btn('Usar nombre y unidad',r,()=>{f.elements.name.value=p.name;f.elements.unit.value=['pieza','metro','kilo','litro'].includes(p.unit)?p.unit:'pieza';o.invalidatePhoto();refresh();persist()})}
 function refresh(){
  const code=o.codeField.value.trim(),name=f.elements.name.value.trim(),p=equivalentCodes(code).map(x=>lookup()?.get(x)).find(Boolean);
  const cKey=JSON.stringify([code,p||null]);
  if(cKey!==codeKey){codeKey=cKey;codeInfo.replaceChildren();
   if(p){el('strong','⚠ Este código ya existe. No se creará otro registro.',codeInfo);product(p,codeInfo,true)}else if(/^\d{5,30}$/.test(code))el('small','No encontrado en catálogo cargado. Windows validará el código.',codeInfo);
  }
  const key=name+'\n'+code;
  if(key!==searchKey){searchKey=key;matches.replaceChildren();
   if(similarName!==name){similarName=name;similarRows=lookup()?.similar(name)||[];}
   const found=similarRows.filter(x=>x.id!==code);
   if(found.length){el('strong','Productos similares · verifica marca y medida',matches);for(const x of found)product(x,matches,false)}
  }
  const k=name+'\n'+f.elements.cat.value;
  if(k!==categoryKey){categoryKey=k;cat.replaceChildren();const c=category(name);if(c){el('small','Familia sugerida: '+c.family,cat);if(f.elements.cat.value!==c.cat)btn('Usar '+c.cat,cat,()=>{f.elements.cat.value=c.cat;f.elements.cat.dispatchEvent(new Event('change',{bubbles:true}));refresh();persist()})}}

  const a=Number(cost.value),b=Number(f.elements.price.value);margin.textContent=a>0&&b>0?'Margen bruto estimado: '+money(b-a)+' por unidad · '+((b-a)/b*100).toFixed(1)+'%':'Datos locales; no se publican ni se comparten entre cajas.';
  o.save.disabled=!!p||o.busy();next.disabled=duplicate.disabled=o.save.disabled;
 }
 function print(x){let svg;try{svg=o.barcode(x.code)}catch(e){o.state.textContent=e.message;return}const w=window.open('','_blank','width=450,height=400');if(!w){o.state.textContent='Permite ventanas emergentes.';return}const d=w.document;d.title='Etiqueta NAVARRO';const body=d.body;body.style.cssText='text-align:center;font:16px Arial';el('strong','NAVARRO',body);el('p',x.name,body);el('h2',money(x.price),body);const img=el('div',null,body);img.innerHTML=svg;el('small','Código interno · Registrar en SIFO',body);w.focus();w.print()}
 function renderHistory(){rows.replaceChildren();if(!valid())return;const list=read(active+':history',[]);if(!Array.isArray(list)||!list.length){el('p','Sin altas registradas en este dispositivo.',rows);return}const fresh=window.NAVARRO_PUBLICOS_V25?.estado?.();
  for(const x of list.slice(0,50)){const r=el('div',null,rows);r.className='nv3082-row';el('strong',x.name,r);const pub=window.NAVARRO_PUBLICOS_V25?.verificar?.(x.code);const verified=fresh?.listo&&!fresh.error&&pub?.name===x.name&&Number(pub.price)===x.price;el('small',x.code+' · '+money(x.price)+' · '+new Date(x.at).toLocaleString('es-MX')+' · '+(verified?'Visible en catálogo consultado':x.published?'Enviado a publicación; verificar':'Guardado en Windows; publicación pendiente'),r);if(x.internal)btn('Imprimir etiqueta con precio',r,()=>print(x));if(read(active+':private-pending:'+x.code,null))btn('Recuperar costo/proveedor pendiente',r,()=>{if(!valid()||o.busy())return;const key=active+':private-pending:'+x.code,p=read(key,null);if(!p||p.code!==x.code)return;try{if(window.NAVARRO_COMPRAS_V3042?.altaPrivada?.(p.code,p.c,p.s,p.n,active,true,p.precision??null)!==true)throw Error('Servicio privado no disponible.');localStorage.removeItem(key);if(lastSaved?.code===p.code&&lastSaved.key===active){lastSaved.warning='';paintSaved()}renderHistory();o.state.textContent='✓ Costo y proveedor recuperados.'}catch(e){o.state.textContent='No se recuperó el costo: '+(e?.message||'error');}});btn('Consultar producto',r,()=>go(x.code))}
 }
 function before(name,submitter,ask=message=>confirm(message)){if(!valid())throw Error('Caja sin autorización.');if(equivalentCodes(o.codeField.value.trim()).some(x=>lookup()?.get(x)))throw Error('El código ya existe o corresponde al mismo UPC/EAN. Consulta el producto.');
  const raw=cost.value.trim().replace(',','.'),s=supplier.value,n=newSupplier.value.trim();
  const match=/^(?:\d{1,6}(?:\.\d{1,4})?|\.\d{1,4})$/.test(raw),[whole,part='']=raw.split('.');
  const precision=raw&&match?Number(whole)*10000+Number(part.padEnd(4,'0')):null,c=precision===null?null:Math.round(precision/100);
  if(raw&&(precision===null||!Number.isSafeInteger(precision)||precision<0||precision>9999999900)||n&&n.length<2)throw Error('Revisa el costo: hasta cuatro decimales, o vacío para omitir.');
  // El costo opcional nunca bloquea el alta pública por falta del módulo; se guarda después de la confirmación de Windows.
  if(lookup()?.similar(name).some(x=>x.exact)&&!ask('Existe un producto con ese nombre. ¿Confirmas que es diferente?'))return null;
  if(!persist()&&!ask('No se pudo conservar el borrador. ¿Continuar?'))return null;
  const duplicateRequested=submitter===duplicate||submitter?.id==='nv3132-alta-duplicate';
  return {c,precision,s,n,duplicate:duplicateRequested,next:duplicateRequested||submitter===next||queue.length>0,key:active};
 }
 function saved(x,data){let note=x.displayReady===false?'✓ Guardado en Windows. Actualizando la ficha en esta caja.':x.published?'✓ Disponible para cobrar en esta caja. Enviado a publicación.':'✓ Disponible para cobrar en esta caja. Publicación para clientes pendiente.';
  if(!valid()||active!==data.key){o.state.textContent=note+' La caja cambió. Verifica el registro.';return}
  if(data.c!==null||data.s||data.n){try{if(window.NAVARRO_COMPRAS_V3042?.altaPrivada?.(x.code,data.c,data.s,data.n,data.key,false,data.precision??null)!==true)throw Error('Servicio privado no disponible.')}catch(e){const kept=put(active+':private-pending:'+x.code,{code:x.code,c:data.c,precision:data.precision??null,s:data.s,n:data.n,at:new Date().toISOString()});note+=' Costo/proveedor no guardado: '+(e?.message||'error privado')+(kept?' · Datos conservados en esta caja; reintenta desde Historial de altas.':' · No se pudo conservar el costo; regístralo manualmente en Compras.');}}
  countSaved(x.code);
  lastSaved={...x,key:active,warning:note.includes('Costo/proveedor')?note.slice(note.indexOf('Costo/proveedor')):''};paintSaved();
  const old=read(active+':history',[]);if(!put(active+':history',[{...x,at:new Date().toISOString()},...(Array.isArray(old)?old:[]).filter(y=>y.code!==x.code)].slice(0,100)))note+=' Historial local no guardado.';
  try{localStorage.removeItem(active+':draft')}catch{}
  const remaining=queue.slice();o.resetForm();clear();
  if(data.duplicate){
   f.elements.name.value=String(x.name).toLocaleUpperCase('es-MX');f.elements.code.value='';f.elements.price.value='';f.elements.stock.value='';f.elements.cat.selectedIndex=-1;f.elements.unit.selectedIndex=-1;
   queue=remaining;showQueue();history.open=false;o.mask.querySelector('#nv23-panel').scrollTop=0;
   note+=' · Siguiente ficha: cambia medida, código, precio y existencia.';
   queueMicrotask(()=>{if(!valid()||o.mask.hidden||o.busy())return;persist();const field=f.elements.name;field.focus();const m=field.value.match(/(?:\d+\s+)?\d+\/\d+\s*$/);if(m)field.setSelectionRange(m.index,m.index+m[0].length);else field.setSelectionRange(field.value.length,field.value.length);});
  }else if(data.next){f.elements.cat.value=x.cat;f.elements.unit.value=x.unit;supplier.value=data.s;queue=remaining;if(queue.length)f.elements.name.value=queue.shift();showQueue();o.mask.querySelector('#nv23-panel').scrollTop=0;queueMicrotask(()=>persist())}
  else{history.open=true;history.scrollIntoView({block:'nearest'})}
  paintRecent();if(history.open)renderHistory();o.state.textContent=note;
  if(!data.next&&x.displayReady!==false){const shortcut=btn('Ver producto para cobrar',rows,()=>go(x.code));shortcut.style.cssText='display:block;width:100%;background:#205e40;color:white;font-weight:800';rows.prepend(shortcut);}
  return {show:!data.next};
 }
 // Local completion never pretends that stock or a barcode has been confirmed by Windows.
 function localSaved(x,data){
  if(!valid()||active!==data.key)return false;
  const remaining=queue.slice();o.resetForm();clear();
  if(data.duplicate){f.elements.name.value=x.name;f.elements.code.value='';f.elements.price.value='';f.elements.stock.value='';f.elements.cat.selectedIndex=-1;f.elements.unit.selectedIndex=-1;queue=remaining;showQueue();queueMicrotask(()=>persist());return true;}
  if(data.next){f.elements.cat.value=x.cat;f.elements.unit.value=x.unit;supplier.value=data.s;queue=remaining;if(queue.length)f.elements.name.value=queue.shift();showQueue();queueMicrotask(()=>persist());return true;}
  return false;
 }
 function backgroundSaved(x,data){
  if(o.key()!==data.key)return false;
  const key=data.key;
  if(data.c!==null||data.s||data.n){
   // Durable private data follows the definitive barcode only; never place it in public data.
   try{if(window.NAVARRO_COMPRAS_V3042?.altaPrivada?.(x.code,data.c,data.s,data.n,key,true,data.precision??null)!==true)throw Error('Costo pendiente');}
   catch(e){if(!put(key+':private-pending:'+x.code,{code:x.code,c:data.c,precision:data.precision??null,s:data.s,n:data.n,at:new Date().toISOString()}))return false;}
  }
  const old=read(key+':history',[]);
  return put(key+':history',[{code:x.code,name:x.name,price:x.price,stock:x.stock,cat:x.cat,unit:x.unit,published:x.published,internal:x.internal,displayReady:x.displayReady,at:new Date().toISOString()},...(Array.isArray(old)?old:[]).filter(y=>y.code!==x.code)].slice(0,100));
 }
 f.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||e.repeat||!valid()||o.busy()||o.mask.hidden||e.altKey||e.metaKey)return;
  const order=[f.elements.code,f.elements.name,...(desktopAlta()?[cost]:[]),f.elements.price,f.elements.stock,f.elements.cat,f.elements.unit],index=order.indexOf(e.target);
  if(index<0)return;
  if(e.ctrlKey){e.preventDefault();e.stopPropagation();const target=e.shiftKey?next:duplicate;if(!target.disabled)f.requestSubmit(target);return;}
  if(e.shiftKey)return;
  // El lector de altas conserva su propio Enter en código; aquí solo avanzar en los demás campos.
  e.preventDefault();e.stopPropagation();if(!e.target.reportValidity())return;
  if(index<order.length-1)order[index+1].focus();else if(queue.length&&!next.disabled)next.focus();else if(!duplicate.disabled)duplicate.focus();
 });
 f.addEventListener('input',e=>{if(o.busy()||!valid())return;pausedUntil=Date.now()+1000;if(e.target===f.elements.name)o.invalidatePhoto();clearTimeout(timer);timer=setTimeout(()=>{refresh();persist()},350)});
 f.addEventListener('change',()=>{if(valid()&&!o.busy()){clearTimeout(timer);refresh();persist()}});
 window.addEventListener('pagehide',()=>persist());
 window.addEventListener('navarro:stock-refresh',()=>{if(valid()&&!o.mask.hidden&&!o.busy())refresh()});
 window.addEventListener('navarro:catalogo-altas-v3083',()=>{resetChecks();if(valid()&&!o.mask.hidden&&!o.busy()){clearTimeout(timer);timer=setTimeout(refresh,350)}});
 window.addEventListener('navarro:altas-publicas-v3096',()=>{if(history.open&&valid()&&!o.mask.hidden&&!o.busy())renderHistory()});
 return {key:o.key,valid,open,typing:()=>Date.now()<pausedUntil,closed:()=>{active=null;clear()},persist,before,saved,localSaved,backgroundSaved,refresh,showSaved:go};
}
window.NAVARRO_ALTAS_V3082=Object.freeze({mount,category,parseVariants,equivalentCodes});
})();