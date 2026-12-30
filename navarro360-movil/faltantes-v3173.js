/* NAVARRO V3211: Faltantes con guardado local y sincronización confirmada por Windows (protocolo V3173). */
(()=>{
'use strict';
if(document.getElementById('nv3172-faltantes'))return;
const LEGACY='navarro360_faltantes_v3172',MAX=2000;
const linked=()=>window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()===true&&window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
const noteApi=()=>window.NAVARRO_FALTANTES_TRUPER_V3184;
const CATEGORIES={plomeria:'Plomería',electricidad:'Electricidad'};
const URREA_CATALOG='supplier:__catalogo_urrea__';
const BLANK={code:'',qty:'',unit:'',description:''};
function shareUrl(note){if(!note)return '';try{return 'https://wa.me/?text='+encodeURIComponent(note.toWellFormed?.()||note)}catch{return ''}}
function init(){
 const anchor=document.querySelector('#catalogo .search-wrap')||document.getElementById('filters');if(!anchor||document.getElementById('nv3172-faltantes'))return;
 const el=(tag,id,label,host)=>{const n=document.createElement(tag);if(id)n.id=id;if(label)n.textContent=label;if(host)host.append(n);return n};
 const css=el('style',null,null,document.head);css.textContent=`
 #nv3172-faltantes[hidden]{display:none!important}#nv3172-faltantes{display:flex;align-items:center;justify-content:space-between;text-align:left;gap:12px;width:100%;min-height:76px;margin:14px 0;padding:14px 18px;box-sizing:border-box;border:0;border-radius:14px;background:#205e40;color:white;font:800 24px/1.15 system-ui;touch-action:manipulation}
 #nv3172-faltantes small{display:block;margin-top:5px;font:500 13px/1.35 system-ui;color:#e5f3e9}#nv3172-faltantes .nv3172-arrow{font-size:25px}
 #nv3172-note{width:min(94vw,520px);max-height:85dvh;box-sizing:border-box;padding:16px;border:0;border-radius:16px;background:#fff;color:#173d2a;overflow:auto;font:15px/1.4 system-ui}
 #nv3172-note::backdrop{background:#102a2088}#nv3172-note h2{font:800 22px system-ui;margin:0}#nv3172-note p{margin:7px 0;font-size:13px}#nv3172-note textarea{display:block;box-sizing:border-box;width:100%;min-height:160px;height:min(37dvh,320px);resize:vertical;border:1px solid #b8d0be;border-radius:10px;padding:13px;font:16px/1.6 system-ui;background:#fffef3;color:#17291d}
 #nv3172-note .nv3172-row{display:flex;justify-content:space-between;align-items:center;gap:8px}#nv3172-note button,#nv3172-note a{min-height:44px;box-sizing:border-box;border-radius:9px;padding:10px 13px;font:750 14px system-ui;text-align:center;touch-action:manipulation}#nv3172-note button{border:1px solid #b9d0be;background:#f4f8f4;color:#205e40}#nv3172-wa{display:block;margin-top:10px;background:#167b44;color:white;text-decoration:none}#nv3172-wa[aria-disabled=true]{opacity:.5}#nv3172-clear{margin-top:8px}#nv3172-status[data-error=true]{color:#9a331e}`;
 css.textContent+=`
  #nv3210-proveedor{border:0;border-radius:14px;padding:20px;width:min(420px,calc(100vw - 32px));box-sizing:border-box;color:#143f2c;background:#fff;box-shadow:0 8px 30px #0004}
  #nv3210-proveedor::backdrop{background:#10271980}#nv3210-proveedor h2{margin:0 0 10px;font:800 20px system-ui}
  #nv3210-proveedor p,#nv3210-proveedor label{margin:8px 0;font:600 15px system-ui}
  #nv3210-proveedor select{display:block;width:100%;min-height:46px;margin-top:7px;padding:8px;font:16px system-ui;color:#143f2c;background:#fff;border:1px solid #b6c9bc;border-radius:8px}
  #nv3210-proveedor [hidden]{display:none!important}
  #nv3214-order{margin:10px 0;padding:10px;border:1px solid #b6c9bc;border-radius:8px}
  #nv3214-order input{display:block;width:100%;box-sizing:border-box;min-height:44px;margin:5px 0;padding:8px;border:1px solid #b6c9bc;border-radius:7px;font:16px system-ui;text-transform:uppercase}
  #nv3210-proveedor .nv3210-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  #nv3210-proveedor button{border:1px solid #789080;border-radius:8px;padding:6px 12px;min-height:44px;font:700 15px system-ui;background:#fff;color:#143f2c}
  #nv3210-proveedor button:last-child{background:#206144;color:white;border-color:#206144}#nv3210-proveedor button:disabled{opacity:.55}
  #nv3212-editar{border:0;border-radius:14px;padding:18px;width:min(420px,calc(100vw - 32px));box-sizing:border-box;color:#143f2c;background:#fff;box-shadow:0 8px 30px #0004}
  #nv3212-editar::backdrop{background:#10271980}#nv3212-editar h2{margin:0 0 8px;font:800 20px system-ui}
  #nv3212-editar label,#nv3212-editar p{display:block;margin:8px 0;font:600 15px system-ui;overflow-wrap:anywhere}
  #nv3212-editar input{box-sizing:border-box;display:block;width:100%;min-height:46px;padding:8px;font:16px system-ui;border:1px solid #b6c9bc;border-radius:8px}
  #nv3212-editar button{margin:8px 8px 0 0;border:1px solid #789080;border-radius:8px;padding:7px 12px;min-height:44px;font:700 15px system-ui;background:#fff;color:#143f2c}
  #nv3212-editar button:last-child{background:#206144;color:#fff;border-color:#206144}#nv3212-error{color:#8c2921}
  #nv3172-note .nv3212-edit{min-width:44px;padding:4px 8px;flex:0 0 auto;font:700 13px system-ui}#nv3172-note .nv3212-edit:disabled{opacity:.45}
 `;
 css.textContent+=`
  #nv3172-note [hidden]{display:none!important}.nv3184-filtros{display:flex;flex-wrap:nowrap;gap:6px;margin:.7rem 0;overflow-x:auto;padding:3px 1px}
  #nv3172-note .nv3184-filtros button{flex:0 0 auto;padding:.5rem .7rem;white-space:nowrap}
  #nv3172-note .nv3184-filtros button[aria-pressed=true]{background:#17583b;color:#fff}
  #nv3184-truper{border:1px solid #c9dbce;border-radius:10px;padding:10px;margin:10px 0}
  #nv3184-truper input,#nv3246-truper-search input{box-sizing:border-box;min-height:44px;padding:8px;margin:4px 0;font:16px system-ui}
  #nv3184-truper-query,#nv3184-truper-results button{width:100%;text-align:left}
  #nv3184-truper-qty{width:6.5rem;margin-right:6px}
  #nv3184-truper-copy{display:block;margin-top:8px;width:100%}
  #nv3187-entry label{display:block;margin:7px 0 2px;font-weight:700}
  #nv3187-entry input,#nv3187-entry select{width:100%;border:1px solid #b8d0be;border-radius:8px;background:white;color:#173d2a;font:16px system-ui;min-height:44px;padding:6px;box-sizing:border-box}
  #nv3187-entry .nv3187-two{display:grid;grid-template-columns:minmax(4rem,1fr) minmax(5rem,1fr);gap:8px}
  #nv3187-entry button{display:block;width:100%;margin-top:9px;background:#17583b;color:white}
  #nv3187-entry button:disabled{opacity:.5}
  #nv3186-note{margin-top:14px;border:1px solid #b8d0be;border-radius:11px;overflow:hidden;background:#fffef6}
  #nv3186-note summary{padding:11px;color:#205e40;cursor:pointer;font-weight:800;min-height:44px;box-sizing:border-box}
  #nv3186-note header{margin:0;padding:10px 12px;background:#eaf2e7;color:#173d2a}
  #nv3186-note header strong,#nv3186-note header span{display:block}
  #nv3186-note header span{font-size:14px;margin-top:2px}
  #nv3186-note table{margin:0;width:100%;border-collapse:collapse;table-layout:fixed;font:14px/1.3 system-ui}
  #nv3186-note th,#nv3186-note td{padding:8px 5px;border-bottom:1px solid #d9e4da;text-align:left;vertical-align:top;overflow-wrap:anywhere}
  #nv3186-note th:first-child{width:3.6rem}#nv3186-note th:nth-child(2){width:3.8rem}
  #nv3186-note tbody tr:nth-child(even){background:#f5f9f0}#nv3186-note td:first-child,#nv3186-note td:nth-child(2){font-variant-numeric:tabular-nums}
  #nv3186-truper-wa{display:block;margin:8px 0 0;background:#167b44;color:white;text-decoration:none}
  #nv3186-truper-wa[aria-disabled=true]{opacity:.5}#nv3186-copy-note,#nv3186-copy-all{display:block;width:100%;margin-top:8px}
  #nv3185-pendientes{border:1px solid #dbbf83;border-radius:10px;padding:8px 10px;margin:10px 0;background:#fff7e5;color:#684a18}
  #nv3185-pendientes textarea{min-height:68px;height:min(19dvh,135px);background:white}
  #nv3190-rows{list-style:none;margin:0;padding:0;max-height:min(31dvh,270px);overflow:auto;border:1px solid #b8d0be;border-radius:10px;background:#fffef3}
  #nv3190-rows li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 7px 4px 11px;border-bottom:1px solid #dfebdf}
  #nv3190-rows li:last-child{border-bottom:0}#nv3190-rows span{min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}
  #nv3172-note .nv3190-remove{width:44px;min-width:44px;min-height:44px;padding:0;background:#fff1ed;color:#8c2921;border-color:#e6b8af;font-size:23px}
  #nv3172-note .nv3190-remove:disabled{opacity:.45}
  #nv3172-status{font-size:14px;font-weight:700;min-height:1.4em}
  #nv3172-note button:not(:disabled):focus-visible{outline:2px solid #176a45;outline-offset:2px}
 `;
 const open=el('button','nv3172-faltantes',null);open.type='button';open.hidden=true;open.setAttribute('aria-haspopup','dialog');const title=el('span',null,'FALTANTES',open);el('small',null,'Bloc de notas · mercancía por resurtir',title);const arrow=el('span',null,'›',open);arrow.className='nv3172-arrow';arrow.setAttribute('aria-hidden','true');anchor.before(open);

 const cards=document.getElementById('products'), cardBusy=new Set(), cardOps=new Map(), cardFeedback=new WeakMap();
 let cardFrame=0;
 const cardDialog=el('dialog','nv3210-proveedor',null,document.body);
 cardDialog.setAttribute('aria-labelledby','nv3210-title');cardDialog.setAttribute('aria-describedby','nv3210-product nv3210-status');
 el('h2','nv3210-title','Proveedor del faltante',cardDialog);
 const cardProduct=el('p','nv3210-product',null,cardDialog);
 const selectLabel=el('label',null,'Proveedores del Panel',cardDialog);selectLabel.htmlFor='nv3210-select';
 const cardSelect=el('select','nv3210-select',null,cardDialog);
 const cardOtherButton=el('button','nv3261-card-buscar','Buscar o escribir proveedor',cardDialog);cardOtherButton.type='button';
 cardOtherButton.onclick=()=>chooseProvider(cardSelect,'__write');
 const cardFavorites=el('div','nv3249-card-providers',null,cardDialog);cardFavorites.className='nv3249-providers';cardFavorites.setAttribute('role','group');cardFavorites.setAttribute('aria-label','Sugerencias para Truper');
 cardDialog.insertBefore(cardFavorites,selectLabel);
 const cardHabit=el('div','nv3249-card-habit',null,cardDialog);cardHabit.className='nv3249-habit';cardHabit.hidden=true;
 const cardHabitButton=el('button',null,null,cardHabit);cardHabitButton.type='button';
 const cardOther=el('input','nv3247-card-other',null,cardDialog);cardOther.placeholder='Buscar o escribir otro proveedor';cardOther.setAttribute('aria-label','Buscar otro proveedor');cardOther.maxLength=160;cardOther.autocomplete='off';cardOther.hidden=true;
 const cardSupplierMatches=makeSupplierLookup(cardOther,cardDialog,'nv3248-card-matches',()=>cardOther.dispatchEvent(new Event('input')));
 const cardStatus=el('p','nv3210-status',null,cardDialog);cardStatus.setAttribute('role','status');
 const cardRefresh=el('button','nv3226-card-refresh','Actualizar proveedores',cardDialog);cardRefresh.type='button';
 const cardFamilyButton=el('button','nv3228-card-urrea','Buscar clave en Urrea y sus marcas',cardDialog);cardFamilyButton.type='button';cardFamilyButton.setAttribute('aria-controls','nv3228-card-lookup');cardFamilyButton.setAttribute('aria-expanded','false');
 const cardFamilyLook=el('section','nv3228-card-lookup',null,cardDialog);cardFamilyLook.hidden=true;
 const cardFamilyLabel=el('label',null,'Nombre, modelo o código de barras',cardFamilyLook);cardFamilyLabel.htmlFor='nv3228-card-query';
 const cardFamilyQuery=el('input','nv3228-card-query',null,cardFamilyLook);cardFamilyQuery.type='search';cardFamilyQuery.autocomplete='off';cardFamilyQuery.maxLength=100;
 const cardFamilyHint=el('p','nv3228-card-hint',null,cardFamilyLook);cardFamilyHint.setAttribute('role','status');
 const cardFamilyResults=el('div','nv3228-card-results',null,cardFamilyLook);
 const cardFamilyRemove=el('button','nv3228-card-clear','Quitar modelo seleccionado',cardFamilyLook);cardFamilyRemove.type='button';cardFamilyRemove.hidden=true;
 const cardFamilyModel=el('p','nv3228-card-model',null,cardDialog);cardFamilyModel.setAttribute('aria-live','polite');cardFamilyModel.hidden=true;
 const cardDestination=el('p','nv3225-card-destination',null,cardDialog);cardDestination.setAttribute('aria-live','polite');
 const orderEntry=el('section','nv3214-order',null,cardDialog);orderEntry.hidden=true;
 const orderLabel=el('label',null,'Clave de pedido (no código de barras)',orderEntry);orderLabel.htmlFor='nv3214-key';
 const orderKey=el('input','nv3214-key',null,orderEntry);orderKey.type='text';orderKey.autocomplete='off';orderKey.spellcheck=false;orderKey.maxLength=30;
 const orderStatus=el('p','nv3214-status',null,orderEntry);orderStatus.setAttribute('role','status');
 const orderSource=el('a','nv3214-source','Ver ficha de referencia',orderEntry);orderSource.target='_blank';orderSource.rel='noopener noreferrer';orderSource.hidden=true;
 const cardActions=el('div',null,null,cardDialog);cardActions.className='nv3210-actions';
 const cardCancel=el('button','nv3210-cancel','Cancelar',cardActions);cardCancel.type='button';
 const cardSave=el('button','nv3210-save','Guardar en Faltantes',cardActions);cardSave.type='button';cardSave.disabled=true;
 let cardChoice=null;

 css.textContent+=`
  #nv3226-supplier-sync{margin:8px 0 10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  #nv3226-supplier-status{flex-basis:100%;margin:0}
  #nv3226-supplier-sync select{flex:1;min-width:min(160px,100%);max-width:100%;min-height:44px;background:#f0f7f2;color:#16432e;border:1px solid #80a790;border-radius:8px;padding:8px;font:650 16px system-ui}
  #nv3246-truper-search{border:1px solid #c9dbce;border-radius:10px;padding:10px;margin:8px 0}
  #nv3172-note #nv3246-truper-shortcut{width:100%;margin:6px 0;background:#205e40;color:#fff;border-color:#205e40;font-size:16px}
  #nv3227-urrea-shortcut{width:100%;min-height:46px;margin:6px 0;background:#205e40;color:white;border:1px solid #205e40;border-radius:9px;padding:7px 10px;font:750 16px system-ui}
  #nv3228-card-urrea{display:block;width:100%;background:#eaf4ee;margin:5px 0}
  #nv3228-card-lookup{background:#f1f8f3;border:1px solid #c9dbce;border-radius:10px;padding:9px}
  #nv3228-card-lookup input{font:16px system-ui;width:100%;padding:8px;box-sizing:border-box;min-height:44px;border:1px solid #b6c9bc;border-radius:7px}
  #nv3228-card-results{display:grid;gap:4px;max-height:25dvh;overflow:auto}
  #nv3228-card-results button{text-align:left}
  #nv3226-card-refresh{margin:0 0 8px}
  #products .nv3208-faltante{display:block;width:100%;min-height:44px;margin:7px 0 0;padding:6px 8px;border:1px solid #216142;border-radius:8px;background:#f0f8ef;color:#174e32;font:750 13px/1.2 system-ui;cursor:pointer;touch-action:manipulation}
  #products .nv3208-faltante:focus-visible{outline:2px solid #216142;outline-offset:2px}
  #products .nv3208-faltante:disabled{opacity:.7}
  #products .nv3208-feedback{display:block;margin-top:4px;font:650 12px/1.2 system-ui;color:#174e32}
  #products .nv3208-feedback:empty{display:none}
  #products .nv3208-feedback[data-error=true]{color:#8c2921}
 `;
 const d=el('dialog','nv3172-note',null,document.body);d.setAttribute('aria-labelledby','nv3172-title');
 const h=el('div',null,null,d);h.className='nv3172-row';el('h2','nv3172-title','Bloc de faltantes',h);const close=el('button',null,'Cerrar ✕',h);close.type='button';
 const filters=el('div',null,null,d);filters.className='nv3184-filtros';filters.setAttribute('role','group');filters.setAttribute('aria-label','Faltantes por proveedor');
 const familyShortcut=el('button','nv3227-urrea-shortcut','Buscar en Urrea y sus marcas',d);familyShortcut.type='button';familyShortcut.setAttribute('aria-controls','nv3223-urrea');
 const truperShortcut=el('button','nv3246-truper-shortcut','Buscar códigos Truper',d);truperShortcut.type='button';truperShortcut.setAttribute('aria-controls','nv3246-truper-search');truperShortcut.setAttribute('aria-expanded','false');
 const searchTruperSlot=el('section','nv3246-truper-search',null,d);searchTruperSlot.hidden=true;
 const directoryBar=el('section','nv3226-supplier-sync',null,d);
 d.insertBefore(truperShortcut,filters);d.insertBefore(searchTruperSlot,filters);d.insertBefore(familyShortcut,filters);d.insertBefore(directoryBar,filters);
 const directoryStatus=el('p','nv3226-supplier-status',null,directoryBar);directoryStatus.setAttribute('role','status');
 const directoryRefresh=el('button','nv3226-supplier-refresh','Actualizar proveedores',directoryBar);directoryRefresh.type='button';
 const supplierFilter=el('select','nv3226-provider-filter',null,directoryBar);supplierFilter.hidden=true;
 el('h3',null,'Blocs por proveedor',directoryBar);
 const noteFavorites=el('div','nv3249-note-providers',null,directoryBar);noteFavorites.className='nv3249-providers';noteFavorites.setAttribute('role','group');noteFavorites.setAttribute('aria-label','Blocs por proveedor');
 const noteOther=el('button',null,'Buscar o escribir proveedor',directoryBar);noteOther.type='button';noteOther.onclick=()=>chooseProvider(supplierFilter,'__write');
 const noteAll=el('button','nv3249-note-all','Todas las notas',directoryBar);noteAll.type='button';
 noteAll.onclick=()=>chooseProvider(supplierFilter,'all');
 supplierFilter.setAttribute('aria-label','Ver faltantes por proveedor');
 supplierFilter.addEventListener('change',()=>{
  if(supplierFilter.value==='__write'){customRow.hidden=false;notebookSupplierMatches();customName.focus();return;}
  customRow.hidden=true;
  if(!switchCategory(supplierFilter.value)){supplierFilter.value=active;return;}
  rowLimit=75;render();if(active==='truper'||active==='other')void loadTruper();
 });
 const customRow=el('div','nv3247-custom-row',null,directoryBar);customRow.hidden=true;
 const customName=el('input','nv3247-custom-name',null,customRow);customName.placeholder='Buscar o escribir otro proveedor';customName.setAttribute('aria-label','Buscar otro proveedor');customName.autocomplete='off';customName.maxLength=160;
 const customApply=el('button',null,'Abrir nota',customRow);customApply.type='button';
 const notebookSupplierMatches=makeSupplierLookup(customName,customRow,'nv3248-note-matches',()=>customApply.click());
 let customProvider='',truperOpen=false;
 customApply.onclick=()=>{
  const name=canonicalSupplier(customName.value);if(!name){customName.focus();return;}
  const key=supplierKey(name);if(key==='all'||key==='__catalogo_urrea__')return;
  if(!switchCategory(key==='truper'?'truper':'supplier:'+key))return;
  customProvider=name;customRow.hidden=true;rowLimit=75;render();
 };
 customName.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();customApply.click();}});
 css.textContent+=`
 #nv3172-note{width:min(94vw,610px);background:#fffdf4}
 #nv3172-note #nv3190-rows{max-height:none;background:#fffdf4;border-width:0 0 0 2px;border-color:#e6b4ac;border-radius:0;margin:8px 0;padding-left:8px}
 #nv3172-note #nv3190-rows li{min-height:44px;border-bottom:1px solid #d9e3db;padding:2px 0 2px 8px}
 #nv3172-note #nv3173-add{line-height:1.7;min-height:120px;background:#fffff7 repeating-linear-gradient(transparent 0,transparent calc(1.7em - 1px),#e1e8dc calc(1.7em - 1px),#e1e8dc 1.7em) 0 13px;font-size:16px}
 #nv3172-note #nv3173-list{min-height:64px;height:70px!important}
 #nv3172-note .nv3212-edit,#nv3172-note .nv3190-remove{border:0;background:transparent}
 #nv3172-note .nv3212-edit{padding:6px;flex-basis:auto;font-size:13px}
 #nv3172-note #nv3246-truper-shortcut{width:auto;margin-right:6px;font-size:14px}
 #nv3172-note #nv3227-urrea-shortcut{width:auto;margin:6px 0;background:#f4f8f4;color:#205e40;font-size:14px}
 #nv3247-custom-row{display:flex;flex-wrap:wrap;gap:6px;width:100%}
 #nv3247-custom-row input,#nv3247-card-other,#nv3247-family-other{min-width:0;min-height:44px;font:16px system-ui;border:1px solid #b6c9bc;border-radius:8px;padding:8px;box-sizing:border-box}
 #nv3247-custom-row input{flex:1}#nv3247-card-other,#nv3247-family-other{width:100%;margin-top:6px}
  .nv3248-supplier-matches{flex-basis:100%;width:100%;display:grid;gap:4px;max-height:180px;overflow:auto}
 .nv3248-supplier-matches[hidden]{display:none!important}
 #nv3172-note .nv3248-supplier-matches button,#nv3210-proveedor .nv3248-supplier-matches button{width:100%;margin:0;text-align:left;background:#f4f8f4;color:#205e40;border:1px solid #b9d0be;font-size:14px}
 #nv3172-note #nv3249-note-providers{max-height:clamp(110px,32vh,250px);overflow:auto;align-content:start;box-sizing:border-box;padding:4px}
 #nv3210-select{display:block;width:100%;min-height:44px;font-size:16px}
 #nv3210-proveedor .nv3249-providers[hidden],#nv3172-note .nv3249-providers[hidden]{display:none!important}
 .nv3249-providers{display:flex;flex-wrap:wrap;gap:6px;width:100%;margin:4px 0}
 #nv3172-note .nv3249-providers button,#nv3210-proveedor .nv3249-providers button{background:#f1f7ed;color:#16432e;border:1px solid #b9d0be;flex:1 1 9rem}
 #nv3172-note .nv3249-providers [aria-pressed=true],#nv3210-proveedor .nv3249-providers [aria-pressed=true]{background:#205e40;color:white}
 .nv3249-habit{margin:6px 0;background:#fff9df;border-left:3px solid #d2a74c;padding:5px 8px}
 #nv3172-note .nv3249-habit button,#nv3210-proveedor .nv3249-habit button{background:transparent;color:#23492a;border:0;text-align:left;padding:6px}
 #nv3172-note #nv3247-add{background:#205e40;color:white}
 #nv3172-note #nv3247-add:disabled{opacity:.5}
 #nv3247-more{margin-top:10px;font-size:13px}#nv3247-more summary{cursor:pointer;min-height:44px;display:flex;align-items:center}
 `;

 let panelNames=[],panelNamesDevice=null,panelNamesRequest=null,providerLabels=new Map(),directoryOKAt=0,directoryTriedAt=0,directoryIssue='';
 function paintTabs(allLines){
  const names=new Map();
  for(const candidate of panelNames)names.set(supplierKey(candidate),candidate);
  for(const candidate of archiveNames)if(!names.has(supplierKey(candidate)))names.set(supplierKey(candidate),candidate);
  for(const line of allLines){
   const row=noteApi()?.assignedSupplier?.(line);
   if(row&&!names.has(supplierKey(row.supplier)))names.set(supplierKey(row.supplier),row.supplier);
  }
  for(const section of Object.values(local?.sections||{}))if(section?.providerName&&!names.has(supplierKey(section.providerName)))names.set(supplierKey(section.providerName),section.providerName);
  if(customProvider)names.set(supplierKey(customProvider),customProvider);
  providerLabels=new Map([...names].map(([key,name])=>[key==='truper'?'truper':'supplier:'+key,name]));
  if(!providerLabels.has('truper'))providerLabels.set('truper','Truper');
  providerLabels.set(URREA_CATALOG,'Catálogo Urrea');
  const listed=[...providerLabels].filter(([key])=>key!==URREA_CATALOG)
   .sort(([,a],[,b])=>a.localeCompare(b,'es-MX'));
  const entries=[['all','Todas las notas'],...listed,['other','Sin proveedor']];
  if(active!=='all'&&active!==URREA_CATALOG&&!entries.some(([key])=>key===active))
   entries.push([active,providerLabels.get(active)||(active==='other'?'Sin proveedor':'Otra nota')]);
  entries.push(['__write','Buscar o escribir otro proveedor…']);
  if(JSON.stringify(entries)!==filters.dataset.signature){
   filters.dataset.signature=JSON.stringify(entries);supplierFilter.replaceChildren();
   for(const [value,name] of entries)el('option',null,name,supplierFilter).value=value;
  }
  supplierFilter.value=customRow.hidden?(active===URREA_CATALOG?'all':active):'__write';
  quickProviders(noteFavorites,[...listed,['other','Sin proveedor']],supplierFilter,false,false);
  noteAll.hidden=active==='all'&&customRow.hidden;
  familyShortcut.setAttribute('aria-pressed',String(active===URREA_CATALOG));
 }
 const label=el('p',null,'Lista de todas las cajas',d);
 const list=el('textarea','nv3173-list',null,d);list.readOnly=true;list.setAttribute('aria-label','Lista compartida');list.style.height='min(29dvh,240px)';list.placeholder='Consultando lista…';
 const sharedRows=el('ul','nv3190-rows',null,d);sharedRows.hidden=true;sharedRows.setAttribute('aria-label','Faltantes compartidos');
 const moreRows=el('button',null,'Ver más faltantes',d);moreRows.type='button';moreRows.hidden=true;moreRows.onclick=()=>{rowLimit+=75;render();};
 const removeHint=el('p',null,null,d);removeHint.hidden=true;
 const editDialog=el('dialog','nv3212-editar',null,document.body);
 editDialog.setAttribute('aria-labelledby','nv3212-title');editDialog.setAttribute('aria-describedby','nv3212-item nv3212-help');
 el('h2','nv3212-title','Editar cantidad',editDialog);
 const editItem=el('p','nv3212-item',null,editDialog);
 const editLabel=el('label',null,'Cantidad nueva',editDialog);editLabel.htmlFor='nv3212-qty';
 const editQty=el('input','nv3212-qty',null,editDialog);editQty.type='text';editQty.autocomplete='off';editQty.maxLength=9;
 const editHelp=el('p','nv3212-help',null,editDialog);
 const editError=el('p','nv3212-error',null,editDialog);editError.setAttribute('role','alert');
 const editButtons=el('div',null,null,editDialog);
 const editCancel=el('button','nv3212-cancel','Cancelar',editButtons);editCancel.type='button';
 const editSave=el('button','nv3212-save','Guardar cantidad',editButtons);editSave.type='button';
 let editChoice=null;
 const pendingBox=el('section','nv3185-pendientes',null,d);pendingBox.hidden=true;
 const pendingLabel=el('p','nv3185-pendientes-titulo',null,pendingBox);
 const pending=el('textarea','nv3185-local',null,pendingBox);pending.readOnly=true;pending.setAttribute('aria-labelledby',pendingLabel.id||'nv3185-pendientes-titulo');
 const truper=el('section','nv3184-truper',null,d);truper.hidden=true;
 const truperEntry=el('div',null,null,searchTruperSlot);el('h3',null,'Agregar faltante de Truper',truperEntry);
 const query=el('input','nv3184-truper-query',null,truperEntry);query.type='search';query.placeholder='Nombre, código Truper o código de barras';query.setAttribute('aria-label','Buscar producto Truper');query.autocomplete='off';
 const results=el('div','nv3184-truper-results',null,truperEntry);
 const truperPins=el('div','nv3261-truper-providers',null,truperEntry);truperPins.className='nv3249-providers';truperPins.setAttribute('role','group');truperPins.setAttribute('aria-label','Sugerencias para Truper');
 const truperHabit=el('div','nv3249-truper-habit',null,truperEntry);truperHabit.className='nv3249-habit';truperHabit.hidden=true;
 const truperHabitButton=el('button',null,null,truperHabit);truperHabitButton.type='button';
 const searchNotice=el('p',null,'',truperEntry),notice=el('p',null,'',truper);searchNotice.setAttribute('role','status');notice.setAttribute('role','status');
 const qty=el('input','nv3184-truper-qty',null,truperEntry);qty.type='number';qty.min='1';qty.max='99999';qty.step='1';qty.inputMode='numeric';qty.value='1';qty.setAttribute('aria-label','Cantidad de piezas');
 const truperAdd=el('button','nv3184-truper-add','Agregar Truper a faltantes',truperEntry);truperAdd.type='button';truperAdd.disabled=true;
 const manualEntry=el('section','nv3187-entry',null,truper);manualEntry.hidden=true;
 const manualTitle=el('h3',null,null,manualEntry);
 const searchSlot=el('div','nv3227-search-slot',null,d);d.insertBefore(searchSlot,directoryBar);
 const familyLookup=el('section','nv3223-urrea',null,manualEntry);familyLookup.hidden=true;
 el('h4',null,'Buscar en el catálogo de fabricante',familyLookup);
 const familyBrandLabel=el('label',null,'Marca',familyLookup);
 const familyBrand=el('select','nv3223-urrea-brand',null,familyBrandLabel);
 for(const name of ['Todas','URREA','DICA','SURTEK','FOY'])el('option',null,name,familyBrand).value=name==='Todas'?'':name;
 const familyField=el('div',null,null,familyLookup);
 const familyQuery=el('input','nv3223-urrea-query',null,familyField);familyQuery.type='search';familyQuery.autocomplete='off';familyQuery.maxLength=90;familyQuery.placeholder='Nombre, modelo o código de barras';familyQuery.setAttribute('aria-label','Buscar en catálogo Urrea y sus marcas');
 const familyResults=el('div','nv3223-urrea-results',null,familyLookup);familyResults.className='nv3223-urrea-results';
 const familyHint=el('p',null,null,familyLookup);familyHint.setAttribute('role','status');
 const familyEvidence=el('a','nv3224-urrea-source','Ver ficha de la clave',familyLookup);familyEvidence.hidden=true;familyEvidence.target='_blank';familyEvidence.rel='noopener noreferrer';
 const setFamilyEvidence=url=>{familyEvidence.hidden=!url;if(url)familyEvidence.href=url;else familyEvidence.removeAttribute('href');};

 let familySearchId=0;
 css.textContent+=' #nv3223-urrea:not([hidden]){background:#f1f8f3;border:1px solid #c9dbce;border-radius:10px;padding:10px;margin:8px 0}#nv3223-urrea h4{margin:0 0 5px}#nv3223-urrea-results{display:grid;gap:5px}#nv3223-urrea-results button{width:100%;text-align:left}#nv3223-urrea p{margin:5px 0}';

 const destinationLabel=el('label','nv3225-dest-label','Guardar en el proveedor',manualEntry);destinationLabel.htmlFor='nv3225-dest';
 const destination=el('select','nv3225-dest',null,manualEntry);
 let destinationSignature='',destinationOrigin='',destinationChoice;
 destination.addEventListener('change',()=>{destinationChoice=destination.value;render()});
 const familyOther=el('input','nv3247-family-other',null,manualEntry);familyOther.placeholder='Buscar o escribir otro proveedor';familyOther.setAttribute('aria-label','Buscar otro proveedor');familyOther.autocomplete='off';familyOther.maxLength=160;familyOther.hidden=true;familyOther.addEventListener('input',render);
 const familySupplierMatches=makeSupplierLookup(familyOther,manualEntry,'nv3248-family-matches',render);
 const descriptionLabel=el('label',null,'Descripción del producto',manualEntry);descriptionLabel.htmlFor='nv3187-description';
 const description=el('input','nv3187-description',null,manualEntry);description.type='text';description.maxLength=160;description.autocomplete='off';
 const codeLabel=el('label',null,'Código del proveedor (opcional)',manualEntry);codeLabel.htmlFor='nv3187-code';
 const supplierCode=el('input','nv3187-code',null,manualEntry);supplierCode.type='text';supplierCode.maxLength=30;supplierCode.autocomplete='off';
 const measures=el('div',null,null,manualEntry);measures.className='nv3187-two';
 const figure=el('div',null,null,measures),unitWrap=el('div',null,null,measures);
 const quantityLabel=el('label',null,'Cantidad',figure);quantityLabel.htmlFor='nv3187-qty';
 const manualQty=el('input','nv3187-qty',null,figure);manualQty.type='text';manualQty.inputMode='decimal';manualQty.maxLength=9;manualQty.placeholder='Ej. 5 o 2.5';
 const unitLabel=el('label',null,'Unidad',unitWrap);unitLabel.htmlFor='nv3187-unit';
 const unit=el('select','nv3187-unit',null,unitWrap);
 for(const [value,name] of [['','Sin especificar'],['pzas.','Piezas'],['m','Metros'],['rollos','Rollos'],['cajas','Cajas'],['juegos','Juegos']])el('option',null,name,unit).value=value;
 const manualAdd=el('button','nv3187-add','Guardar faltante',manualEntry);manualAdd.type='button';
 const preview=el('details','nv3186-note',null,truper);preview.hidden=true;
 el('summary',null,'Ver nota para proveedor',preview);
 const noteHead=el('header',null,null,preview),noteHeading=el('strong',null,'Pedido Truper · Ferremateriales Navarro',noteHead);
 const noteDay=el('span',null,null,noteHead);
 const table=el('table',null,null,preview);table.setAttribute('aria-label','Pedido para proveedor Truper');
 const heads=el('tr',null,null,el('thead',null,null,table));
 for(const title of ['Código','Cantidad','Descripción'])el('th',null,title,heads).setAttribute('scope','col');
 const noteRows=el('tbody',null,null,table);
 const truperWa=el('a','nv3186-truper-wa','Compartir nota Truper por WhatsApp',truper);truperWa.target='_blank';truperWa.rel='noopener noreferrer';truperWa.setAttribute('aria-disabled','true');
 const copyNote=el('button','nv3186-copy-note','Copiar nota para proveedor',truper);copyNote.type='button';copyNote.disabled=true;
 const truperHint=el('p',null,null,truper);
 const copy=el('button','nv3184-truper-copy','Copiar códigos y cantidades para Excel',truper);copy.type='button';copy.disabled=true;
 const copyArea=el('textarea','nv3184-truper-clipboard',null,truper);copyArea.hidden=true;copyArea.readOnly=true;copyArea.setAttribute('aria-label','Códigos y cantidades para copiar');
 const manual=el('div',null,null,d);
 el('p',null,'Escribe una mercancía por línea. Agrégala o cierra para dejarla guardada y lista para sincronizar.',manual);
 const area=el('textarea','nv3173-add',null,manual);area.maxLength=MAX;area.style.minHeight='90px';area.style.height='100px';area.placeholder='Spray negro\nBroca metal';area.setAttribute('aria-label','Nuevos faltantes');
 const status=el('p','nv3172-status','',d);status.setAttribute('role','status');
 const add=el('button','nv3247-add','Agregar al bloc',d);add.type='button';
 const wa=el('a','nv3172-wa','Compartir lista completa por WhatsApp',d);wa.target='_blank';wa.rel='noopener noreferrer';wa.setAttribute('aria-disabled','true');
 const copyAll=el('button','nv3186-copy-all','Copiar lista completa',d);copyAll.type='button';copyAll.hidden=true;
 const fullCopyArea=el('textarea','nv3186-copy-all-text',null,d);fullCopyArea.hidden=true;fullCopyArea.readOnly=true;fullCopyArea.setAttribute('aria-label','Lista completa para copiar');
 const historyBox=el('details','nv3262-previous',null,d);historyBox.hidden=true;
 el('summary',null,'Nota anterior',historyBox);
 const historyInfo=el('p',null,'',historyBox);
 const historyText=el('textarea',null,null,historyBox);historyText.readOnly=true;historyText.rows=8;historyText.style.width='100%';historyText.setAttribute('aria-label','Nota anterior de este proveedor');
 const archiveBar=el('div','nv3262-archive',null,d);archiveBar.hidden=true;
 const archiveHint=el('p',null,'Si ya enviaste la nota por WhatsApp, guárdala como Nota anterior. Si no la enviaste, conserva el bloc.',archiveBar);
 const archiveYes=el('button',null,'Ya la envié · Archivar y vaciar',archiveBar);archiveYes.type='button';
 const archiveNo=el('button',null,'No la envié',archiveBar);archiveNo.type='button';
 const clear=el('button','nv3172-clear','Vaciar lista compartida',d);clear.type='button';
 const recoverDraft=el('button','nv3211-recover','Recuperar borradores anteriores',d);recoverDraft.type='button';recoverDraft.hidden=true;
 const imp=el('button',null,'Recuperar nota anterior de este equipo',d);imp.type='button';imp.style.marginTop='8px';
 const more=el('details','nv3247-more',null,d);el('summary',null,'Más opciones y notas anteriores',more);
 const oldTruper=el('button',null,'Truper (notas anteriores)',more);oldTruper.type='button';
 oldTruper.onclick=()=>{if(switchCategory('truper')){customRow.hidden=true;render();}};
 const noProvider=el('button',null,'Ver notas sin proveedor',more);noProvider.type='button';
 noProvider.onclick=()=>{if(switchCategory('other')){customRow.hidden=true;render();}};
 more.append(clear,recoverDraft,imp,copyAll,fullCopyArea);
 d.insertBefore(directoryBar,truperShortcut);directoryStatus.hidden=directoryRefresh.hidden=true;filters.hidden=true;
 truper.prepend(preview);truper.prepend(manualEntry);d.insertBefore(manual,truper);d.insertBefore(add,truper);
 manual.firstElementChild.textContent='Escribe un faltante por renglón.';
 area.setAttribute('aria-label','Escribir en el bloc');
 qty.hidden=truperAdd.hidden=true;
 cardRefresh.hidden=true;

 let ctx=null,local=null,raw=null,remote=null,online=false,busy=false,shareRev=null,conflict=false;
 let retryAt=0,failures=0,lastHistory=null,sharePlan=null,archiveNames=[];
 const historyProvider=()=>active==='truper'?'truper':active.startsWith('supplier:')&&active!==URREA_CATALOG?active.slice(9):'';
 const validArchive=q=>!!q&&typeof q.provider==='string'&&q.provider.length>0&&q.provider.length<=256&&typeof q.name==='string'&&q.name.length<=160&&Number.isSafeInteger(q.expected)&&q.expected>=0&&Array.isArray(q.indices)&&q.indices.length>0&&q.indices.length<=6000&&q.indices.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&n<20000&&(!i||n>q.indices[i-1]))&&typeof q.note==='string'&&q.note.length<=10000&&!!q.note.trim();
 const shareCandidates=()=>Array.isArray(local?.shareCandidates)?local.shareCandidates.filter(validArchive):[];
 const pendingShareFor=provider=>shareCandidates().find(q=>q.provider===provider);
 const withoutShare=provider=>shareCandidates().filter(q=>q.provider!==provider);
 function setHistory(x){
  if(Array.isArray(x.historyNames))archiveNames=x.historyNames.map(supplierName).filter(Boolean);
  if(typeof x.historyProvider!=='string')return;
  const note=x.lastNote;
  lastHistory={provider:x.historyProvider,note:note&&typeof note.text==='string'&&note.text.length<=10000&&Number.isFinite(Date.parse(note.at))?note:null};
 }
 function stageShare(){
  if(!sharePlan||!online||busy||credentials()?.key!==ctx?.key)return true;
  try{save({...local,shareCandidates:[...withoutShare(sharePlan.provider),sharePlan]});return true;}
  catch(e){msg('No se pudo preparar el historial. Tu bloc sigue intacto.',true);return false;}
 }
 archiveNo.onclick=()=>{
  if(!pendingShareFor(historyProvider()))return;
  try{save({...local,shareCandidates:withoutShare(historyProvider())});msg('El bloc se conservó sin cambios.');render();}
  catch(e){msg(e.message,true);}
 };
 archiveYes.onclick=()=>{
  const q=pendingShareFor(historyProvider());
  if(archiveYes.disabled||!validArchive(q)||q.provider!==historyProvider()||credentials()?.key!==ctx?.key)return;
  try{save({...local,shareCandidates:withoutShare(q.provider),archive:{...q,id:crypto.randomUUID()}});render();void sync(true);}
  catch(e){msg(e.message,true);}
 };
 const validRemote=x=>!!x&&typeof x.text==='string'&&x.text.length<=20000&&Number.isSafeInteger(x.rev)&&x.rev>=0;
 const compactRemote=x=>({rev:x.rev,text:x.text,canRemove:x.canRemove===true,canEdit:x.canEdit===true,canArchiveNote:x.canArchiveNote===true});
 const validRemoval=x=>!!x&&typeof x.id==='string'&&Number.isSafeInteger(x.expected)&&x.expected>=0&&Number.isSafeInteger(x.index)&&x.index>=0&&typeof x.line==='string'&&!!x.line.trim()&&x.line.length<=2000&&!/[\r\n]/.test(x.line);
 const validEdit=x=>validRemoval(x)&&typeof x.text==='string'&&x.text!==x.line&&x.text.length<=MAX&&!!x.text.trim()&&!/[\r\n\u0000-\u001f\u007f-\u009f]/.test(x.text);
 function quantityEdit(line){
  let m=/^(TRUPER \| \d{4,6} \| )([1-9]\d{0,4})( \| .+)$/.exec(line);
  if(m)return {qty:m[2],integer:true,replace:n=>m[1]+n+m[3]};
  m=/^((?:NAVARRO-TARJETA \| \d{5,30}|NV3211-NOTA \| [^|\r\n]{1,1536} \| (?:[A-Za-z0-9][A-Za-z0-9._/#-]{0,29}|—)|NV3187-(?:PLOMERIA|ELECTRICIDAD) \| (?:[A-Za-z0-9][A-Za-z0-9._/#-]{0,29}|—)) \| )(\d{1,5}(?:\.\d{1,3})?)((?: (?:pzas\.|m|rollos|cajas|juegos))?)( \| .+)$/.exec(line);
  if(m&&Number(m[2])>0){
   const row=noteApi()?.assignedSupplier?.(line);
   const integer=line.startsWith('NAVARRO-TARJETA | ')&&!!core?.classify(line).verified.length||knownNamedTruper(row);
   return {qty:m[2],unit:m[3].trim(),integer,replace:n=>m[1]+n+m[3]+m[4]};
  }
  m=/^NAVARRO-PROVEEDOR \| (\d{5,30}) \| ([^|\r\n]{1,1536}) \| (.+)$/.exec(line);
  if(m)return {qty:'1',replace:n=>'NV3211-NOTA | '+m[2]+' | '+m[1]+' | '+n+' | '+m[3]};
  m=/^(\d{1,5}(?:[.,]\d{1,3})?)( × .+)$/.exec(line);
  if(m&&Number(m[1].replace(',','.'))>0)return {qty:m[1],replace:n=>n+m[2]};
  if(/^(?:TRUPER|NAVARRO-TARJETA|NAVARRO-PROVEEDOR|NV3211-NOTA|NV3187-(?:PLOMERIA|ELECTRICIDAD)) \|/.test(line))return null;
  return {qty:'1',implicit:true,replace:n=>n+' × '+line};
 }
 function closeQuantity(){
  const x=editChoice;editChoice=null;if(editDialog.open)editDialog.close();
  editError.textContent='';editQty.value='';editItem.textContent='';x?.button.focus();
 }
 function canChangeRow(row){return !!(online&&local&&!local.edit&&!local.remove&&!local.clear&&!local.archive&&!conflict&&!busy&&remote?.rev===row.expected&&credentials()?.key===ctx?.key);}
 function openQuantity(row,button){
  if(!canChangeRow(row)||remote?.canEdit!==true||editChoice)return;
  const rule=quantityEdit(row.line),c=credentials();if(!rule||!c)return;
  editChoice={row,rule,c,button};editItem.textContent=row.label;editQty.inputMode=rule.integer?'numeric':'decimal';editQty.value=rule.qty;
  editHelp.textContent=rule.integer?'Escribe un número entero de piezas.':rule.unit?'Conserva la unidad: '+rule.unit+'.':'Puedes usar hasta tres decimales.';
  editError.textContent='';try{editDialog.showModal();editQty.focus();editQty.select();}catch{closeQuantity();}
 }
 function saveQuantity(){
  const x=editChoice;if(!x)return;
  if(!sameDevice(x.c)||remote?.rev!==x.row.expected||remote?.canEdit!==true){closeQuantity();msg('La lista cambió o Windows no confirma la conexión. Vuelve a elegir el renglón.',true);return;}
  if(!canChangeRow(x.row)){editError.textContent='Espera a que termine la sincronización y vuelve a intentar.';return;}
  const value=editQty.value.trim().replace(',','.');
  if(!/^\d{1,5}(?:\.\d{1,3})?$/.test(value)||Number(value)<=0||Number(value)>99999||x.rule.integer&&!Number.isInteger(Number(value))){
   editError.textContent=x.rule.integer?'Ingresa de 1 a 99,999 piezas, sin decimales.':'Ingresa una cantidad entre 0.001 y 99,999.';return;
  }
  const next=String(Number(value));if(!x.rule.implicit&&Number(next)===Number(x.rule.qty.replace(',','.'))){closeQuantity();return;}
  const {expected,index,line}=x.row,text=x.rule.replace(next),job={id:crypto.randomUUID(),expected,index,line,text};
  if(!validEdit(job)){editError.textContent='No se pudo cambiar la cantidad de este renglón.';return;}
  try{save({...local,edit:job});closeQuantity();shareRev=null;msg('Cambio pendiente de confirmación de Windows…');render();void sync(true);}
  catch(e){editError.textContent=e.message;}
 }
 editSave.onclick=saveQuantity;editCancel.onclick=closeQuantity;
 editQty.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();saveQuantity();}});
 editDialog.addEventListener('cancel',event=>{event.preventDefault();closeQuantity();});
 editDialog.addEventListener('close',()=>{if(editChoice&&!editDialog.open)closeQuantity();});
 let rowLimit=75,listPaint='';
 function removeOne(row){
  if(!canChangeRow(row)||remote?.canRemove!==true)return;
  if(!confirm('¿Quitar este faltante de todas las cajas?\n\n'+row.label))return;
  try{save({...local,remove:{id:crypto.randomUUID(),expected:row.expected,index:row.index,line:row.line}});shareRev=null;msg('Quitando ese faltante…');render();void sync(true)}
  catch(e){msg(e.message,true)}
 }
 function paintShared(text,labels,includeLine){
  const expected=remote?.rev;
  const rows=text.split('\n').map((line,index)=>({line,index,expected,label:labels.get(line)||noteApi()?.productNoteLabel?.(line)||line})).filter(row=>row.line.trim()&&includeLine(row.line));
  const writable=!!(online&&local&&!local.edit&&!local.remove&&!local.clear&&!local.archive&&!conflict&&!busy);
  const enabled=writable&&remote?.canRemove===true,editable=writable&&remote?.canEdit===true;
  const key=JSON.stringify([active,expected,text,rows.length,rowLimit,enabled,editable,!!ctx,!!core]);
  if(listPaint!==key){
   listPaint=key;sharedRows.replaceChildren();
   for(const row of rows.slice(0,rowLimit)){
    const item=el('li',null,null,sharedRows);el('span',null,row.label,item);
    const button=el('button',null,'×',item);button.type='button';button.className='nv3190-remove';button.disabled=!enabled;
    button.setAttribute('aria-label','Eliminar '+row.label);button.onclick=()=>removeOne(row);
    const edit=el('button',null,'Editar cantidad',item);edit.type='button';edit.className='nv3212-edit';edit.disabled=!editable||!quantityEdit(row.line);
    edit.setAttribute('aria-label','Editar cantidad de '+row.label);edit.onclick=()=>openQuantity(row,edit);

   }
  }
  list.hidden=rows.length>0;sharedRows.hidden=!rows.length;moreRows.hidden=rows.length<=rowLimit;
  removeHint.hidden=!rows.length||busy;
  removeHint.textContent=local?.edit?'El cambio de cantidad está pendiente de confirmación de Windows.':local?.remove?'El borrado está pendiente de confirmación de Windows.':!online?'Conéctate a Windows para editar o quitar un faltante compartido.':remote?.canRemove!==true?'Actualiza el módulo de Faltantes de Windows para usar la X.':remote?.canEdit!==true?'Actualiza el módulo de Faltantes de Windows para editar cantidades.':'';
  if(!removeHint.textContent)removeHint.hidden=true;
 }
 let active='all',core=null,loading=null,selected=null,previewKey='',noteText='',fullText='';
 const inputs={code:supplierCode,qty:manualQty,unit,description};
 const hasDraft=draft=>!!draft&&Object.keys(BLANK).some(k=>!!draft[k]);
 const manualValues=()=>Object.fromEntries(Object.entries(inputs).map(([key,node])=>[key,node.value]));
 function paintManual(){
  const source=active.startsWith('supplier:')?local?.sections?.[active]:null;
  for(const [key,node] of Object.entries(inputs))node.value=source?.[key]||'';
 }
 function unchangedManual(){
  return !active.startsWith('supplier:')||Object.entries(manualValues()).every(([key,value])=>value===(local?.sections?.[active]?.[key]||''));
 }
 function keepManual(){
  if(unchangedManual())return true;
  try{save({...local,sections:{...local.sections,[active]:{...manualValues(),providerName:providerLabels.get(active)}}});return true}
  catch(e){msg('No se guardó el borrador: '+e.message,true);return false}
 }
 function switchCategory(value){
  if(area.value.trim()&&value!==active){msg('Agrega lo que escribiste antes de cambiar de nota.',true);area.focus();return false;}
  if(!keepManual())return false;
  active=value;destinationChoice=undefined;familySearchId++;familyBrand.value='';familyQuery.value='';familyResults.replaceChildren();familyHint.textContent='';setFamilyEvidence('');copyArea.hidden=true;copyArea.value='';preview.open=false;notice.textContent='';paintManual();return true;
 }
 for(const [key,node] of Object.entries(inputs))node.addEventListener(key==='unit'?'change':'input',()=>{
  if(node===description||node===supplierCode)setFamilyEvidence('');
  if(keepManual())msg('Borrador guardado en este dispositivo.');render();
 });
 manualAdd.onclick=()=>{
  const c=credentials();const supplier=manualSupplier();if(!active.startsWith('supplier:')||!supplier||!c||c.key!==ctx?.key||!local||conflict||local.clear||local.queue.length>=100)return;
  try{
   if(brandOf(description.value)&&!asOrderKey(supplierCode.value))
    throw Error('Escribe la clave del fabricante (no el código de barras) antes de guardar.');
   const values=manualValues(),exact=core?.barcode(values.code)||(isTruperProduct(values.description)?core?.exact(values.code):null);
   if(exact||isTruperProduct(values.description)){
    if(!exact||!/^\d{1,5}$/.test(values.qty))throw Error('Usa Buscar códigos Truper para escoger la clave y la cantidad.');
    values.code=exact.code;values.description=truperDescription(exact,values.description);
   }
   const text=noteApi().assignedSupplierLine(supplier,values);
   const sections={...local.sections};delete sections[active];
   save({...local,sections,queue:[...local.queue,{id:crypto.randomUUID(),text}]});
   const next='supplier:'+supplierKey(supplier);
   paintManual();if(active!==next)switchCategory(next);
   setFamilyEvidence('');msg('Guardado en '+supplier+' · pendiente de sincronizar');description.focus();render();void sync();
  }catch(e){msg(e.message,true)}
 };
 function hitLink(a,url,enabled){
  const ok=!!(enabled&&url&&url.length<=12000);a.setAttribute('aria-disabled',String(!ok));
  if(ok)a.setAttribute('href',url);else a.removeAttribute('href');
 }
 async function writeCopy(value,out,label,feedback){
  try{await navigator.clipboard.writeText(value);out.hidden=true;feedback('Nota copiada. Pégala en WhatsApp.')}
  catch{out.value=value;out.setAttribute('aria-label',label);out.hidden=false;out.focus();out.select();feedback('Mantén pulsado el texto seleccionado y toca Copiar.')}
 }
 function resetSelection(){qty.hidden=truperAdd.hidden=true;selected=null;results.replaceChildren();qty.value='1';copyArea.hidden=true;notice.textContent='';}
 function selectProduct(x){qty.hidden=truperAdd.hidden=false;selected=x;query.value=x.name||x.key;results.replaceChildren();el('p',null,'Código Truper '+x.code+' · '+x.key,results);qty.focus();qty.select();render();const c=credentials();void loadPurchaseVendor(c,[x.ean]).then(()=>{if(d.open&&selected===x&&sameDevice(c||{}))render();});}
 function matches(){
  results.replaceChildren();selected=null;qty.hidden=truperAdd.hidden=true;
  if(!core||query.value.trim().length<2){render();return;}
  const found=core.search(query.value);
  for(const x of found){const b=el('button',null,(x.name||x.key)+' · Truper '+x.code,results);b.type='button';b.onclick=()=>selectProduct(x);}
  if(!found.length)el('p',null,'Sin coincidencias verificadas. Revisa la clave o el código de barras.',results);
  render();
 }
 truperShortcut.onclick=()=>{
  if(!d.open||!credentials())return;
  truperOpen=!truperOpen;render();if(truperOpen){query.focus();void loadTruper();}
 };
 function loadTruper(){
  if(core||loading)return loading;
  searchNotice.textContent='Cargando códigos Truper…';
  loading=Promise.resolve().then(()=>{const api=noteApi();if(!api?.load)throw Error('Buscador no disponible');return api.load();}).then(value=>{core=value;searchNotice.textContent='';if(query.value)matches();}).catch(()=>{searchNotice.textContent='No se pudieron cargar los códigos. El bloc compartido sigue disponible.';}).finally(()=>{loading=null;render();});
  return loading;
 }
 query.addEventListener('input',()=>{if(!core)void loadTruper();matches();});
 query.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();if(selected)return;const found=core?.search(query.value)||[];if(found.length===1)selectProduct(found[0]);});
 qty.addEventListener('input',()=>render());
 truperAdd.onclick=()=>{
  const c=credentials();if(!c||!ctx||c.key!==ctx.key||!local||local.clear||conflict||local.queue.length>=100||!selected)return;
  try{
   const provider=providerLabels.get(active);
   if(!provider||active===URREA_CATALOG)throw Error('Elige primero el proveedor arriba del bloc.');
   const legacy=core.line(selected,Number(qty.value));
   const text=active==='truper'?legacy:noteApi().assignedSupplierLine(provider,{code:selected.code,qty:qty.value,description:truperDescription(selected)});
   const learn=active==='truper'?[]:makeTraining(provider,['truper:'+selected.code]);
   save({...local,queue:[...local.queue,{id:crypto.randomUUID(),text,learn}]});resetSelection();query.value='';msg('Faltante Truper guardado · pendiente de sincronizar');query.focus();render();void sync();
  }catch(e){msg(e.message,true);}
 };
 copy.onclick=async()=>{
  if(active!=='truper'||copy.disabled||credentials()?.key!==ctx?.key)return;
  const sheet=core.classify(remote.text).clipboard;if(!sheet)return;
  try{await navigator.clipboard.writeText(sheet);notice.textContent='Pedido copiado. Pégalo en Excel.';}
  catch{copyArea.value=sheet;copyArea.hidden=false;copyArea.focus();copyArea.select();notice.textContent='Selecciona y copia los códigos y cantidades.';}
 };
 copyNote.onclick=()=>{if(!copyNote.disabled&&credentials()?.key===ctx?.key&&stageShare()){void writeCopy(noteText,copyArea,'Nota para proveedor',s=>{notice.textContent=s});render();}};
 copyAll.onclick=()=>{if(!copyAll.disabled&&credentials()?.key===ctx?.key){
  shareRev=remote.rev;void writeCopy(fullText,fullCopyArea,'Lista completa para copiar',msg);render();
 }};
 truperWa.addEventListener('click',e=>{if(!truperWa.hasAttribute('href')||!online||busy||credentials()?.key!==ctx?.key||!stageShare()){e.preventDefault();return}
  notice.textContent=sharePlan?'Envía la nota en WhatsApp y regresa para marcar «Ya la envié».':'Revisa y elige el proveedor en WhatsApp. Esta acción no vacía la lista.';
  render();
 });
 const read=k=>JSON.parse(localStorage.getItem(k)||'null');
 function credentials(){try{const p=read('navarro360_print_bridge_pair_v1'),v=read('navarro-inventario-device-v22');if(!linked()||!p||!v||!['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(String(p.url).replace(/\/$/,''))||!/^[a-f0-9]{64}$/.test(p.token||'')||!/^[a-f0-9]{64}$/.test(v.deviceToken||'')||! /^[a-f0-9-]{36}$/i.test(v.deviceId||''))return null;return {p,v,key:'navarro-faltantes-v3173:'+v.deviceId}}catch{return null}}
 function msg(s,error=false){status.textContent=s;status.dataset.error=String(error)}
 function load(c){
  const saved=localStorage.getItem(c.key),x=JSON.parse(saved||'null')||{draft:'',queue:[],clear:null};
  if(typeof x.draft!=='string'||!Array.isArray(x.queue)||x.queue.length>100||x.queue.some(q=>!q||typeof q.id!=='string'||typeof q.text!=='string')||x.clear&&(!Number.isSafeInteger(x.clear.expected)||typeof x.clear.id!=='string')||x.remove&&!validRemoval(x.remove)||x.edit&&!validEdit(x.edit)||x.archive&&(!validArchive(x.archive)||typeof x.archive.id!=='string'))throw Error('Nota local inválida; se conserva sin cambios.');
  raw=saved;local=x;area.value=x.draft;conflict=false;
  if(x.draft.trim()&&x.draftScope&&x.draftScope!==URREA_CATALOG&&(!d.open||x.draftScope===active)){active=x.draftScope;customProvider=supplierName(x.draftProvider)||customProvider;}
  paintManual();
  if(!online)remote=validRemote(x.snapshot)?x.snapshot:null;
 }
 function adoptOtherTab(){
  if(!ctx||localStorage.getItem(ctx.key)===raw)return;
  if(area.value!==(local?.draft||'')||!unchangedManual()){conflict=true;throw Error('La nota cambió en otra pestaña. Copia tu texto antes de cerrar.')}
  load(ctx);
 }
 function acceptRemote(x,change){
  // Aplica el acuse a la versión local más reciente, sin borrar texto o entradas de otra pestaña.
  adoptOtherTab();
  const snapshot=compactRemote(x);
  if(change||snapshot.rev!==local.snapshot?.rev||snapshot.text!==local.snapshot?.text||snapshot.canRemove!==local.snapshot?.canRemove||snapshot.canEdit!==local.snapshot?.canEdit||snapshot.canArchiveNote!==local.snapshot?.canArchiveNote){
   const fields=change?.(local)||{};
   try{save({...local,...fields,snapshot});}
   catch(error){
    // An optional suggestion must not prevent an acknowledged note from leaving the queue.
    if(error.name!=='QuotaExceededError'||!Object.hasOwn(fields,'supplierHabits'))throw error;
    const {supplierHabits,...required}=fields;save({...local,...required,snapshot});
   }
  }
  setHistory(x);remote=snapshot;online=true;
 }
 function save(x){if(!ctx||credentials()?.key!==ctx.key)throw Error('Cambió la caja.');if(localStorage.getItem(ctx.key)!==raw){conflict=true;throw Error('Cambió la nota en otra pestaña. Copia el texto antes de continuar.')}const next=JSON.stringify(x);localStorage.setItem(ctx.key,next);if(localStorage.getItem(ctx.key)!==next)throw Error('No se confirmó guardado.');raw=next;local=x}
 function render(){
  const api=noteApi(),text=remote?.text||'';
  const split=api?.splitSuppliers?.(text)||{groups:{plomeria:[],electricidad:[]},labels:new Map(),remaining:text};
  const sheet=core?.classify(split.remaining);
  const shared=text.split(/\r?\n/).filter(x=>x.trim());
  const queuedLines=(local?.queue||[]).flatMap(q=>q.text.split(/\r?\n/));
  paintTabs([...shared,...queuedLines]);paintDirectoryStatus();notebookSupplierMatches();cardSupplierMatches();
  const provider=providerLabels.get(active)||'';
  truperAdd.textContent=provider&&active!==URREA_CATALOG?'Agregar a '+provider:'Elige proveedor para agregar';
  const pins=truperOpen&&selected?pinnedNames(cardProviders()):[];
  quickProviders(truperPins,pins.map(n=>['supplier:'+supplierKey(n),n]),supplierFilter,false,false);
  const purchase=truperOpen&&selected?currentPurchaseVendor(ctx,[selected.ean]):'';
  const preferred=purchase||(truperOpen&&selected?usualSupplier('truper:'+selected.code):'');
  truperHabit.hidden=!preferred;truperHabitButton.textContent=preferred?(purchase?'Proveedor de la última compra: ':'Proveedor habitual: ')+preferred:'';
  truperHabitButton.onclick=()=>{if(!preferred||!d.open||!sameDevice(ctx||{}))return;
   const key='supplier:'+supplierKey(preferred);if(!switchCategory(key))return;
   customProvider=preferred;customRow.hidden=true;render();qty.focus();
  };
  area.placeholder='Ej. 5 brocas para metal\nTruper: 13878 | 5';
  const groupOf=line=>{
   const row=api?.assignedSupplier?.(line);
   if(row){const key=supplierKey(row.supplier);return key==='truper'?'truper':'supplier:'+key;}
   return (core?core.classify(line).verified.length:/^TRUPER \|/.test(line))?'truper':'other';
  };
  const includeLine=line=>active==='all'||groupOf(line)===active;
  const resolvedRow=line=>{
   const row=api?.assignedSupplier?.(line);if(!row)return null;
   const exact=core?.barcode(row.code);
   if(exact)return {...row,code:exact.code};
   if(isTruperProduct(row.description)){
    const known=core?.exact(row.code);
    if(known)return {...row,code:known.code};
    if(!/^\d{4,6}$/.test(row.code))return null;
   }
   return row;
  };
  const displayLabels=new Map(split.labels);
  for(const line of [...shared,...queuedLines]){
   const original=api?.assignedSupplier?.(line),normalized=resolvedRow(line);
   if(normalized)displayLabels.set(line,normalized.qty+' × '+normalized.description+(normalized.code==='—'?'':' · '+normalized.code));
   else if(original)displayLabels.set(line,original.qty+' × '+original.description+' · Falta clave de pedido');
   else{
    const verified=core?.classify(line).rows[0];
    if(verified)displayLabels.set(line,verified.qty+' × '+verified.description+' · '+verified.code);
    else if(line.startsWith('NAVARRO-TARJETA | '))displayLabels.set(line,api.productNoteLabel(line).replace(/ \(cód\. \d+\)$/,''));
   }
  }
  const friendly=value=>value.split(/\r?\n/).map(line=>displayLabels.get(line)||api?.productNoteLabel?.(line)||line).join('\n');
  const safeNamed=row=>!!row&&(!brandOf(row.description)||!!asOrderKey(row.code));
  const namedRows=provider?shared.filter(includeLine).map(resolvedRow).filter(safeNamed):[];
  const unresolved=shared.filter(includeLine).some(line=>api?.assignedSupplier?.(line)&&!safeNamed(resolvedRow(line)));
  const rows=active==='truper'?[...(sheet?.rows||[]),...namedRows]:namedRows;
  list.value=friendly(shared.filter(includeLine).join('\n'));
  list.placeholder=!remote?'Lista aún no consultada':provider?'Sin faltantes de '+provider:active==='other'?'No hay notas sin proveedor':'Sin faltantes compartidos';
  paintShared(text,displayLabels,includeLine);if(active===URREA_CATALOG){list.hidden=true;label.textContent='';}else if(!shared.some(includeLine)){list.hidden=!remote;}
  truper.hidden=!provider;searchTruperSlot.hidden=!truperOpen;truperShortcut.setAttribute('aria-expanded',String(truperOpen));manualEntry.hidden=active!==URREA_CATALOG&&!hasDraft(local?.sections?.[active]);manual.hidden=active===URREA_CATALOG;
  manualTitle.textContent=active===URREA_CATALOG?'Agregar el producto a un proveedor':provider?'Agregar faltante de '+provider:'';
  const catalogOnly=active===URREA_CATALOG;
  const lookupParent=catalogOnly?searchSlot:manualEntry;
  if(familyLookup.parentNode!==lookupParent)lookupParent.prepend(familyLookup);
  familyLookup.hidden=!provider||!brandOf(provider);
  if(!familyLookup.hidden){const allowed=familyGroup(provider);for(const opt of familyBrand.options)opt.hidden=!!opt.value&&!allowed.includes(opt.value);}
  paintManualDestination(provider);
  familySupplierMatches();
  const target=manualSupplier();
  const requiresFamilyKey=!!provider&&!!brandOf(description.value);
  manualAdd.textContent=target?'Guardar en '+target:'Guardar faltante';
  codeLabel.textContent=requiresFamilyKey?'Clave del fabricante (obligatoria)':'Código del proveedor (opcional)';
  description.placeholder='Nombre o descripción del producto';
  label.hidden=active===URREA_CATALOG;
  label.textContent=(online?'Lista confirmada por Windows':remote?'Última lista sincronizada · puede haber cambios de otras cajas':'Todavía no hay una copia de la lista compartida en este teléfono')+(provider?' · '+provider:'');
  const n=local?.queue.length||0,sectionDrafts=Object.values(local?.sections||{}).some(hasDraft),draft=!!local?.draft.trim()||sectionDrafts;
  title.children[0].textContent=n?n+' '+(n===1?'nota pendiente':'notas pendientes')+' de sincronizar':draft?'Borrador guardado aquí':'Bloc de notas · mercancía por resurtir';
  const localView=(local?.queue||[]).map(q=>friendly(q.text.split(/\r?\n/).filter(includeLine).join('\n'))).filter(x=>x.trim());
  pendingBox.hidden=!localView.length;
  pendingLabel.textContent=localView.length+' '+(localView.length===1?'nota guardada aquí':'notas guardadas aquí')+' · pendientes de sincronizar';
  pending.value=localView.join('\n\n');
  const clean=!!local&&!local.queue.length&&!local.draft.trim()&&!area.value.trim()&&!local.clear&&!local.remove&&!local.edit&&!local.archive&&!conflict;
  const sections=Object.entries(split.groups).map(([key,rows])=>({key,rows}));
  const other=(sheet?.other||split.remaining.split(/\r?\n/).filter(x=>x.trim())).filter(x=>!api?.assignedSupplier?.(x)&&!/^TRUPER \|/.test(x)).map(x=>displayLabels.get(x)||x);
  const allNamed=new Map();
  for(const line of shared){const row=resolvedRow(line);if(!safeNamed(row))continue;const key=supplierKey(row.supplier);if(!allNamed.has(key))allNamed.set(key,{name:row.supplier,rows:[]});allNamed.get(key).rows.push(row);}
  const date=api?.noteDate?.()||'';
  const key=JSON.stringify([date,provider,rows]);
  if(key!==previewKey){
   previewKey=key;noteRows.replaceChildren();noteDay.textContent='Fecha: '+date;
   noteHeading.textContent='Pedido '+(provider||'de faltantes')+' · Ferremateriales Navarro';
   table.setAttribute('aria-label','Pedido para proveedor '+provider);
   for(const {code,qty,description} of rows){
    const tr=el('tr',null,null,noteRows);for(const value of [code,String(qty),description])el('td',null,value,tr);
   }
  }
  preview.hidden=!rows.length&&!unresolved;
  truperWa.textContent='Compartir nota'+(provider?' de '+provider:'')+' por WhatsApp';
  const canShare=online&&clean&&!busy;
  const onlyReady=canShare&&!!core&&rows.length>0&&(active.startsWith('supplier:')?!hasDraft(local?.sections?.[active])&&unchangedManual():!!sheet&&!sheet.overflow.length);
  const fullReady=canShare&&!unresolved&&!sectionDrafts&&unchangedManual()&&!!remote?.text&&!sheet?.overflow.length&&(!shared.some(x=>/^(?:TRUPER|NAVARRO-TARJETA) \|/.test(x))||!!sheet);
  const onlyOptions={rows,date,onlyTruper:active==='truper',providerName:provider},fullOptions={rows:sheet?.rows||[],sections,namedSections:[...allNamed.values()],other,date};
  noteText=api?.formatNote?.({...onlyOptions,monospace:false})||'';
  const archiveKey=historyProvider();
  const archiveIndices=[];
  if(archiveKey&&onlyReady&&remote?.canArchiveNote===true&&noteText.length<=10000){
   const verified=active==='truper'?new Set(sheet?.verified||[]):null;
   text.split('\n').forEach((line,i)=>{
    if(!line.trim())return;
    const original=api?.assignedSupplier?.(line);
    if(original?includeLine(line)&&safeNamed(resolvedRow(line)):verified?.has(line))archiveIndices.push(i);
   });
  }
  const candidate={provider:archiveKey,name:supplierName(provider),expected:remote?.rev,indices:archiveIndices,note:noteText};
  sharePlan=validArchive(candidate)?candidate:null;
  const pendingShare=pendingShareFor(archiveKey);
  const pendingArchive=!!archiveKey&&local?.archive?.provider===archiveKey;
  archiveBar.hidden=!archiveKey||!pendingShare&&!pendingArchive;
  archiveYes.hidden=archiveNo.hidden=pendingArchive;
  archiveYes.disabled=!online||!clean||busy||remote?.canArchiveNote!==true;
  archiveHint.textContent=pendingArchive?'Archivando la nota en Windows. El bloc se vacía al confirmarse.':'Si ya enviaste la nota por WhatsApp, guárdala como Nota anterior. Si no la enviaste, conserva el bloc.';
  const historyVisible=!!archiveKey&&remote?.canArchiveNote===true;
  const prior=lastHistory?.provider===archiveKey?lastHistory.note:null;
  if(historyBox.dataset.provider!==archiveKey){historyBox.open=false;historyBox.dataset.provider=archiveKey;}
  historyBox.hidden=!historyVisible;
  historyText.hidden=!prior;historyText.value=prior?.text||'';
  historyInfo.textContent=prior?'Compartida el '+new Date(prior.at).toLocaleString('es-MX',{timeZone:'America/Mexico_City'}):lastHistory?.provider===archiveKey?'Todavía no hay una nota anterior para este proveedor.':online?'Consultando la nota anterior…':'Reconecta para consultar la nota anterior.';
  fullText=api?.formatNote?.({...fullOptions,monospace:false})||'';
  const onlyUrl=shareUrl(api?.formatNote?.(onlyOptions)),fullUrl=shareUrl(api?.formatNote?.(fullOptions));
  hitLink(truperWa,onlyUrl,onlyReady);hitLink(wa,fullUrl,fullReady&&!provider);
  if(active==='other')hitLink(wa,shareUrl(api?.formatNote?.({other:shared.filter(includeLine).map(x=>friendly(x)),date})),canShare);
  wa.hidden=!!provider;clear.hidden=active!=='all';
  copyNote.disabled=!onlyReady||!noteText;
  copyAll.hidden=active!=='all'||!fullText||fullUrl.length<=12000;copyAll.disabled=!!provider||!fullReady||!fullText;
  if(copyAll.disabled)fullCopyArea.hidden=true;
  if(unresolved&&!provider&&online&&!busy&&!area.value.trim()&&!local?.queue.length)label.textContent+=' · Hay renglones sin clave que no se incluyen al compartir.';
  truperHint.textContent=unresolved?'Los renglones sin clave de pedido no se incluyen. Agrégalos con su clave para pedirlos.':active==='truper'&&sheet?.overflow.length?'Un código supera 99,999 piezas. Revisa el total antes de compartir.':onlyReady&&onlyUrl.length>12000?'La nota es larga. Usa «Copiar nota para proveedor» y pégala en WhatsApp.':rows.length&&!onlyReady?'Guarda los borradores y espera a que los faltantes estén sincronizados para compartir.':'';
  for(const node of Object.values(inputs))node.disabled=!local||conflict||!!local.clear;
  manualAdd.disabled=!local||!target||requiresFamilyKey&&!asOrderKey(supplierCode.value)||!description.value.trim()||!manualQty.value.trim()||conflict||!!local.clear||local.queue.length>=100;
  clear.disabled=!online||!clean||sectionDrafts||!unchangedManual()||!remote?.text||busy||shareRev!==remote.rev;
add.hidden=active===URREA_CATALOG;copy.hidden=active!=='truper';
  add.disabled=!local||!area.value.trim()||conflict||!!local.clear||local.queue.length>=100;
  truperAdd.disabled=!provider||active===URREA_CATALOG||!local||!selected||!Number.isSafeInteger(Number(qty.value))||Number(qty.value)<1||Number(qty.value)>99999||!!local.clear||conflict||local.queue.length>=100;
  copy.disabled=!online||busy||!clean||!sheet?.clipboard||!!sheet?.overflow.length;
  if(active==='truper'&&sheet?.overflow.length)notice.textContent='Hay un código con más de 99,999 piezas. Revisa el total antes de copiar.';
  recoverDraft.hidden=!Object.keys(CATEGORIES).some(key=>hasDraft(local?.sections?.[key]));
  area.disabled=!local||conflict||!!local.clear;
  imp.hidden=!(localStorage.getItem(LEGACY)||'').trim();imp.disabled=!local||conflict||!!local.clear;
 }
 async function post(body){
  const c=credentials();if(!c||!ctx||c.key!==ctx.key)throw Error('Caja no vinculada');
  const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(c.p.url.replace(/\/$/,'')+'/faltantes-v3173',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+c.p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify({deviceId:c.v.deviceId,deviceToken:c.v.deviceToken,...body}),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(10000):undefined});
  let x;try{x=await r.json()}catch{throw Error('Respuesta no confirmada')}
  if(!r.ok||x?.ok!==true||x.version!==3173||!Number.isSafeInteger(x.rev)||typeof x.text!=='string')throw Object.assign(Error(x?.error||'Servidor no disponible'),{status:r.status});
  const now=credentials();if(now?.key!==c.key||now.p.token!==c.p.token||now.v.deviceToken!==c.v.deviceToken)throw Error('Cambió la caja');if(!validRemote(x))throw Error('Respuesta inválida');
  return x;
 }
 function notebookLine(raw,provider,training){
  const api=noteApi(),m=raw.match(/^(?:truper\s*:\s*)?([a-z0-9._/#-]+)\s*\|\s*([1-9]\d{0,4})(?:\s*\|\s*(.+))?$/i);
  const q=m?.[1]||raw.trim(),byRef=core?.exact(q);
  const sameDescription=byRef?.name&&catalogSearchText(byRef.name)===catalogSearchText(m?.[3]||'');
  const found=core?.barcode(q)||((!m?.[3]||isTruperProduct(raw)||sameDescription)?byRef:null);
  if(found){
   const amount=Number(m?.[2]||1),desc=truperDescription(found,m?.[3]);
   if(provider&&supplierKey(provider)!=='truper')training.push('truper:'+found.code);
   return provider&&supplierKey(provider)!=='truper'?api.assignedSupplierLine(provider,{code:found.code,qty:String(amount),description:desc}):core.line(found,amount);
  }
  if(isTruperProduct(raw))
   throw Error('No encontré una clave Truper comprobada para «'+q.slice(0,48)+'». Usa Buscar códigos Truper para elegir el producto.');
  if(!provider)return raw;
  const item=m?{code:m[1],qty:m[2],description:m[3]||m[1]}:{};
  if(!m){const qty=raw.match(/^(\d{1,5}(?:[.,]\d{1,3})?)\s*(?:×\s*|\s+)(.+)$/);Object.assign(item,{qty:qty?.[1]||'1',description:qty?.[2]||raw});}
  if(brandOf(item.description)&&!asOrderKey(item.code))throw Error('Escribe la clave del fabricante o usa el buscador de Urrea.');
  return api.assignedSupplierLine(provider,item);
 }
 function enqueue(){
  if(!local||conflict)return false;
  try{
   if(!ctx||credentials()?.key!==ctx.key)throw Error('Caja no vinculada');
   const input=area.value.trim();
   if(input.length>MAX||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(input))throw Error('Nota inválida');
   if(input){
    const scope=local.draftScope||'all';
    const provider=scope==='truper'?'Truper':local.draftProvider||'';
    if(!core&&input.split(/\r?\n/).some(x=>/^\s*\d{4,14}(?:\s*\||\s*$)/.test(x))){void loadTruper();throw Error('Espera a que cargue el catálogo y vuelve a agregar. Tu borrador está guardado.');}
    const training=[];
    const text=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>notebookLine(x,provider,training)).join('\n');
    const learn=makeTraining(provider,training);
    if(text.length>MAX)throw Error('La nota es larga. Agrégala en partes.');
    if(local.clear||local.queue.length>=100)throw Error('Hay operaciones pendientes.');
    save({...local,draft:'',draftScope:'all',draftProvider:'',queue:[...local.queue,{id:crypto.randomUUID(),text,learn}]});
    area.value='';msg('Guardado · pendiente de sincronizar');
   }
   render();return true;
  }catch(e){msg(e.message,true);return false;}
 }
 function waiting(){
  if(conflict)return;
  const n=local?.queue.length||0,offline=navigator.onLine===false;
  if(local?.edit)msg('Cambio de cantidad pendiente. Se confirmará al reconectar con Windows.');
  else if(local?.archive)msg('Archivado pendiente. El bloc se conserva hasta confirmar con Windows.');
  else if(local?.remove)msg('Borrado pendiente. Se confirmará al reconectar con Windows.');
  else if(n)msg('Guardado en este teléfono. '+(offline?'Sin Internet. ':'Windows no confirmó la conexión. ')+'Se enviará automáticamente cuando vuelva.');
  else if(local?.draft.trim())msg('Borrador guardado en este teléfono. Agrega la nota o cierra el bloc para enviarla.');
  else msg(offline?'Sin Internet. Puedes seguir anotando faltantes.':'Sin conexión con Windows. Puedes seguir anotando faltantes.');
 }
 async function sync(force=false){
  if(busy||!ctx||!local||conflict||document.hidden||(!force&&Date.now()<retryAt))return;
  if(navigator.onLine===false){online=false;waiting();render();return}
  busy=true;render();
  try{
   if(credentials()?.key!==ctx.key)throw Error('Caja no vinculada');
   adoptOtherTab();
   const remoteNow=await post({action:'read',historyProvider:historyProvider()||undefined});acceptRemote(remoteNow);
   if(local.archive){
    const q=local.archive;
    if(remoteNow.canArchiveNote!==true){msg('Windows todavía no permite archivar. No se vació la nota.',true);return;}
    try{
     const x=await post({action:'archiveNote',...q});if(x.ack!==q.id)throw Error('Archivado no confirmado');
     acceptRemote(x,l=>l.archive?.id===q.id?{archive:null}:null);if(!archiveNames.some(n=>supplierKey(n)===q.provider))archiveNames.push(q.name);shareRev=null;
     failures=0;retryAt=0;msg('Guardada en Nota anterior. Solo se retiraron los renglones compartidos.');return;
    }catch(e){
     if(e.status!==409&&e.status!==400&&e.status!==413)throw e;
     adoptOtherTab();if(local.archive?.id===q.id)save({...local,archive:null});
     acceptRemote(await post({action:'read',historyProvider:historyProvider()||undefined}));shareRev=null;
     msg('No se archivó ni se vació la nota. Revisa el bloc antes de volver a compartir.',true);return;
    }
   }
   if(local.edit){
    const q=local.edit;
    if(remoteNow.canEdit!==true){msg('El puente de Windows aún no permite editar cantidades.',true);return;}
    try{
     const x=await post({action:'edit',...q});if(x.ack!==q.id)throw Error('Cambio de cantidad no confirmado');
     acceptRemote(x,l=>l.edit?.id===q.id?{edit:null}:null);shareRev=null;
     failures=0;retryAt=0;msg('Cantidad actualizada en la lista compartida.');return;
    }catch(e){
     if(e.status!==409)throw e;
     adoptOtherTab();if(local.edit?.id===q.id)save({...local,edit:null});
     acceptRemote(await post({action:'read'}));shareRev=null;
     msg('La lista cambió en otra caja. No se cambió la cantidad; vuelve a elegir el renglón.',true);return;
    }
   }
   if(local.remove){
    const q=local.remove;
    if(remoteNow.canRemove!==true){msg('El puente de Windows aún no permite quitar faltantes.',true);return;}
    try{
     const x=await post({action:'remove',...q});if(x.ack!==q.id)throw Error('Borrado no confirmado');
     acceptRemote(x,l=>l.remove?.id===q.id?{remove:null}:null);shareRev=null;
     failures=0;retryAt=0;msg('Faltante eliminado de la lista compartida.');return;
    }catch(e){
     if(e.status!==409)throw e;
     adoptOtherTab();if(local.remove?.id===q.id)save({...local,remove:null});
     acceptRemote(await post({action:'read'}));shareRev=null;
     msg('La lista cambió en otra caja. No se eliminó nada; vuelve a elegir el renglón.',true);return;
    }
   }
   if(local.clear){const q=local.clear;try{const x=await post({action:'clear',...q});if(x.ack!==q.id)throw Error('Vaciado no confirmado');acceptRemote(x,l=>l.clear?.id===q.id?{clear:null}:null);shareRev=null}catch(e){if(e.status===409){adoptOtherTab();if(local.clear?.id===q.id)save({...local,clear:null});acceptRemote(await post({action:'read'}));shareRev=null;msg('Otra caja agregó mercancía. Comparte la lista actual antes de vaciarla.',true);return}throw e}}
   for(let n=0;n<10&&local.queue.length&&!local.clear&&!document.hidden;n++){const q=local.queue[0];const x=await post({action:'append',id:q.id,text:q.text});if(x.ack!==q.id)throw Error('Guardado no confirmado');acceptRemote(x,l=>applyTraining(l,q.id));for(const op of cardOps.values())if(op.key===ctx.key&&op.id===q.id){op.state='Agregado en '+(op.supplier||'Sin proveedor');scheduleCards();}}
   failures=0;retryAt=0;msg(local.queue.length?'Guardado en este teléfono · sincronizando…':local.draft.trim()?'Borrador guardado en este teléfono':'✓ Lista sincronizada con Windows');
  }catch(e){
   online=false;shareRev=null;failures++;retryAt=Date.now()+Math.min(30000,3500*2**Math.min(failures-1,4));
   if(conflict||e.name==='QuotaExceededError'||e.name==='SecurityError'||/guardado local|confirmó guardado|nota local inválida/i.test(e.message))msg('No se actualizó el guardado local: '+e.message+' Conserva o copia el texto.',true);
   else if(e.status===401||e.status===403)msg('Windows no reconoció esta caja. Las notas siguen guardadas en este teléfono.',true);
   else if(e.status===404)msg('Windows no ofrece el servicio Faltantes. Las notas siguen guardadas en este teléfono.',true);
   else waiting();
  }finally{busy=false;render()}
 }
 function cardLabel(button,text,error=false){
  const feedback=cardFeedback.get(button);if(!feedback)return;
  feedback.textContent=text;feedback.dataset.error=String(error);
 }
 function cardCode(card){
  const code=card?.dataset.card||'';return /^\d{5,30}$/.test(code)&&!['00000','7777000010'].includes(code)?code:'';
 }
 function paintCards(){
  if(!cards)return;
  const c=credentials();
  for(const card of cards.querySelectorAll('article[data-card]')){
   const target=card.querySelector('.product-info,.product-bottom');
   let button=card.querySelector('button.nv3208-faltante');
   const code=cardCode(card);
   if(!c||!target||!code||!card.querySelector('h3')){
    if(button){cardFeedback.get(button)?.remove();button.remove();}continue;
   }
   if(!button){
    button=el('button',null,'Mandar a Faltantes',target);button.type='button';button.className='nv3208-faltante';button.setAttribute('aria-haspopup','dialog');
    const feedback=el('span',null,null,target);feedback.className='nv3208-feedback';feedback.setAttribute('role','status');
    cardFeedback.set(button,feedback);
   }
   const op=cardOps.get(code);
   button.disabled=cardBusy.has(code);
   if(op?.key===c.key)cardLabel(button,op.state);
   else if(op)cardLabel(button,'');
  }
 }
 function scheduleCards(){
  if(!cards||cardFrame)return;
  cardFrame=requestAnimationFrame(()=>{cardFrame=0;paintCards()});
 }
 function manualSupplier(){
  return destination.value==='__write'?canonicalSupplier(familyOther.value):[...destination.options].find(o=>o.value===destination.value&&o.value)?.textContent||'';
 }
 function paintManualDestination(provider){
  if(destinationOrigin!==active){destinationOrigin=active;destinationChoice=undefined;familyOther.value='';}
  const names=cardProviders();
  const signature=JSON.stringify(names);
  if(signature!==destinationSignature){
   destinationSignature=signature;destination.replaceChildren();el('option',null,'Elige proveedor',destination).value='';
   for(const n of names)el('option',null,n,destination).value=supplierKey(n);
   el('option',null,'Buscar o escribir otro proveedor…',destination).value='__write';
  }
  if(destinationChoice===undefined&&provider&&active!==URREA_CATALOG){
   destinationChoice=names.some(n=>supplierKey(n)===supplierKey(provider))?supplierKey(provider):'__write';
   if(destinationChoice==='__write')familyOther.value=provider;
  }
  destination.value=destinationChoice||'';
  familyOther.hidden=destination.value!=='__write';
 }
 function chooseProvider(select,value){
  select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));
 }
 function quickProviders(host,pins,select,disabled=false,includeLookup=true){
  const entries=includeLookup?[...pins,['__write','Buscar proveedor']]:pins;
  host.hidden=!entries.length;
  const signature=JSON.stringify(entries);
  if(host.dataset.items!==signature){
   host.dataset.items=signature;host.replaceChildren();
   for(const [value,label] of entries){const button=el('button',null,label,host);button.type='button';button.dataset.choice=value;button.onclick=()=>chooseProvider(select,value);}
  }
  for(const button of host.children){button.setAttribute('aria-pressed',String(button.dataset.choice===select.value));button.disabled=disabled;}
 }
 // Learning is private to this caja/device. Count acknowledged requests once, not pieces or retries.
 const trainingPeriod=180*86400000,trainingKey=/^(?:truper:\d{4,6}|ean:\d{14}|sku:\d{5,30})$/;
 function cardTrainingKey(choice){
  const found=truperForCard(choice);if(found)return 'truper:'+found.code;
  const barcode=choice.ean;
  return barcode?'ean:'+barcode:'sku:'+choice.code;
 }
 function makeTraining(supplier,keys){
  const name=supplierName(supplier);
  if(!name||supplierKey(name)==='truper')return [];
  return [...new Set(keys)].filter(k=>trainingKey.test(k)).slice(0,35).map(k=>[k,name]);
 }
 function supplierHabitRows(value,now){
  const rows=Array.isArray(value)?value.slice(0,6):[];
  return rows.filter(row=>row&&supplierName(row.name)&&Array.isArray(row.dates)).map(row=>({
   name:supplierName(row.name),dates:row.dates.filter(t=>Number.isSafeInteger(t)&&now-trainingPeriod<=t&&t<=now).sort((a,b)=>b-a).slice(0,10)
  })).filter(row=>row.dates.length);
 }
 function applyTraining(state,id){
  const entry=state.queue.find(x=>x.id===id);
  if(!entry)return null;
  const update={queue:state.queue.filter(x=>x.id!==id)};
  if(!Array.isArray(entry.learn)||!entry.learn.length)return update;
  const memory={...state.supplierHabits},now=Date.now(),seen=new Set();
  for(const pair of entry.learn.slice(0,35)){
   if(!Array.isArray(pair))continue;
   const [key,raw]=pair,name=supplierName(raw);if(typeof key!=='string'||!trainingKey.test(key)||!name||seen.has(key))continue;
   seen.add(key);const rows=supplierHabitRows(memory[key]?.rows,now),alias=catalogSearchText(name);
   const last=rows.find(row=>catalogSearchText(row.name)===alias);
   const dates=[now,...(last?.dates||[])].slice(0,10);
   memory[key]={at:now,rows:[{name,dates},...rows.filter(row=>row!==last)].slice(0,6)};
  }
  const ordered=Object.entries(memory).filter(([k,v])=>trainingKey.test(k)&&v?.at>=now-trainingPeriod).sort((a,b)=>b[1].at-a[1].at).slice(0,600);
  let budget=90000;const bounded=[];
  for(const [key,bucket] of ordered){
   budget-=key.length+JSON.stringify(bucket).length+5;if(budget<0)break;
   bounded.push([key,bucket]);
  }
  update.supplierHabits=Object.fromEntries(bounded);
  return update;
 }
 function usualSupplier(key){
  if(!ctx||credentials()?.key!==ctx.key||!trainingKey.test(key))return '';
  const rows=supplierHabitRows(local?.supplierHabits?.[key]?.rows,Date.now());
  rows.sort((a,b)=>b.dates.length-a.dates.length||b.dates[0]-a.dates[0]||a.name.localeCompare(b.name,'es-MX'));
  return rows[0]?canonicalSupplier(rows[0].name):'';
 }
 // A linked caja may read only the supplier and timestamp of the last confirmed Panel receipt.
 function purchaseCodes(codes){return [...new Set(codes.filter(x=>typeof x==='string'&&/^\d{5,30}$/.test(x)&&!['00000','7777000010'].includes(x)))].sort().slice(0,3);}
 const purchaseRequests=new Map(),purchaseMemory=new Map();
 function purchaseID(c,codes){return c.key+'|'+purchaseCodes(codes).join(',');}
 function purchaseCacheKey(c){return c.key+':proveedor-confirmado-panel-v3250';}
 function purchaseStore(c){try{const v=read(purchaseCacheKey(c));return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
 function currentPurchaseVendor(c,codes){
  if(!c||!sameDevice(c)||!purchaseCodes(codes).length)return '';
  const value=purchaseMemory.get(purchaseID(c,codes))||purchaseStore(c)[purchaseCodes(codes).join(',')];
  return value?.supplier&&Number.isFinite(value.checked)&&Date.now()-value.checked<45*86400000?supplierName(value.supplier):'';
 }
 function loadPurchaseVendor(c,codes){
  if(!c||!sameDevice(c)||navigator.onLine===false)return Promise.resolve();
  const valid=purchaseCodes(codes);if(!valid.length)return Promise.resolve();
  const id=purchaseID(c,valid),old=purchaseMemory.get(id);
  if(old&&Date.now()-old.checked<12000)return Promise.resolve();
  if(purchaseRequests.has(id))return purchaseRequests.get(id);
  const task=(async()=>{
   try{
    const res=await fetch('https://navarro-recepcion-pedidos.ferrematerialesnavar.chatgpt.site/proveedor-caja',{
     method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(16000):undefined,
     headers:{'Content-Type':'application/json'},body:JSON.stringify({codes:valid,deviceId:c.v.deviceId,deviceToken:c.v.deviceToken,pairToken:c.p.token})
    });
    if(!sameDevice(c)||!res.ok)return;
    const data=await res.json();if(!sameDevice(c)||data?.ok!==true)return;
    const supplier=data.supplier===null?null:supplierName(data.supplier),at=data.at;
    if(data.supplier!==null&&(!supplier||!Number.isFinite(Date.parse(at)))||data.supplier===null&&at!==null)return;
    const found={supplier,at,checked:Date.now()};
    purchaseMemory.set(id,found);
    if(purchaseMemory.size>180)purchaseMemory.delete(purchaseMemory.keys().next().value);
    try{
     const entries={...purchaseStore(c),[valid.join(',')]:found};
     localStorage.setItem(purchaseCacheKey(c),JSON.stringify(Object.fromEntries(Object.entries(entries).sort((a,b)=>b[1].checked-a[1].checked).slice(0,120))));
    }catch{}
   }catch{}
  })().finally(()=>purchaseRequests.delete(id));
  purchaseRequests.set(id,task);return task;
 }
 function cardPurchaseCodes(choice){return [choice.code,choice.scanned,truperForCard(choice)?.ean];}
 function refreshCardPurchase(choice){
  if(cardChoice!==choice)return;
  void loadPurchaseVendor(choice.c,cardPurchaseCodes(choice)).then(()=>{if(cardChoice===choice&&sameDevice(choice.c))checkCardSave();});
 }
 function supplierCandidates(){
  const names=new Map();
  function add(raw){const value=supplierName(raw);if(value&&!names.has(catalogSearchText(value)))names.set(catalogSearchText(value),value);}
  for(const name of panelNames)add(name);
  for(const name of providerLabels.values())if(name!=='Catálogo Urrea'&&name!=='Truper')add(name);
  return names;
 }
 function canonicalSupplier(raw){
  const name=supplierName(raw);return name?(supplierCandidates().get(catalogSearchText(name))||name):'';
 }
 function makeSupplierLookup(input,parent,id,onChoose){
  const results=el('div',id,null,parent);results.className='nv3248-supplier-matches';results.hidden=true;
  results.setAttribute('role','group');results.setAttribute('aria-label','Proveedores que coinciden');input.setAttribute('aria-controls',id);
  let signature='';
  function paint(){
   const q=catalogSearchText(input.value),words=q.split(/\s+/).filter(Boolean);
   const matches=input.hidden||input.closest('[hidden]')||!words.length?[]:[...supplierCandidates()]
    .filter(([name])=>name!==q&&words.every(word=>name.includes(word)))
    .sort(([a],[b])=>Number(b.startsWith(q))-Number(a.startsWith(q))||a.localeCompare(b,'es-MX'))
    .slice(0,8).map(([,name])=>name);
   const next=JSON.stringify(matches);if(next===signature)return;signature=next;
   results.replaceChildren();results.hidden=!matches.length;
   for(const name of matches){const b=el('button',null,name,results);b.type='button';b.onclick=()=>{input.value=name;paint();onChoose();};}
  }
  input.addEventListener('input',paint);
  input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&!results.hidden){e.preventDefault();results.querySelector('button')?.focus();}});
  return paint;
 }
 function supplierName(s){
  return typeof s==='string'&&s.length<=160&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(s)?s.replace(/`/g,"'").replace(/\s+/g,' ').trim():'';
 }
 function nameWord(w){let h=2166136261;for(const c of w)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
 function pinnedNames(names){
  // Match configured aliases using the private directory's display labels (never publish contact names here).
  const parts=name=>catalogSearchText(name).replace(/[^a-z0-9 ]/g,' ').split(/ +/).map(nameWord);
  return [[1985061012,659605496],[2277738344,3907181843]].map(ids=>names.find(n=>{const p=parts(n);return ids.every(x=>p.includes(x));})).filter(Boolean);
 }
 function isTruperProduct(name){return /\b(?:truper|trupper|pretul|foset|hermex|volteck|fiero|klintek|ultracraft)\b/i.test(name||'');}
 function truperDescription(product,fallback=''){
  const name=(product?.name||fallback||product?.key||'').trim().slice(0,151);
  return isTruperProduct(name)?name:name+' · Truper';
 }
 function knownNamedTruper(row){
  if(!row)return false;
  if(isTruperProduct(row.description)||core?.barcode(row.code))return true;
  const x=/^\d{4,6}$/.test(row.code)&&core?.exact(row.code);
  return !!x?.name&&catalogSearchText(x.name).startsWith(catalogSearchText(row.description));
 }
 function cardProviders(){
  return [...supplierCandidates().values()].sort((a,b)=>a.localeCompare(b,'es-MX'));
 }
 function truperCardPins(choice){
  return choice&&(truperForCard(choice)||isTruperProduct(choice.name))?pinnedNames(choice.names):[];
 }
 function cardProviderOrder(choice){
  const pins=truperCardPins(choice),keys=new Set(pins.map(supplierKey));
  return [...pins,...choice.names.filter(name=>!keys.has(supplierKey(name)))];
 }
 function supplierKey(s){return s.normalize('NFKC').toLocaleLowerCase('es-MX').replace(/\s+/g,' ').trim();}
 function sameDevice(c){const now=credentials();return !!(now&&now.key===c.key&&now.p.url===c.p.url&&now.p.token===c.p.token&&now.v.deviceToken===c.v.deviceToken);}
 const orderPattern=/^[A-Z0-9][A-Z0-9._/#-]{0,29}$/;
 function asOrderKey(value){const s=String(value||'').trim().toUpperCase();return orderPattern.test(s)&&!/^\d{12,14}$/.test(s)?s:'';}
 function asEAN(value){
  const s=String(value||'').trim();if(!/^\d{12,14}$/.test(s))return '';
  const d=s.padStart(14,'0');let sum=0;for(let i=0;i<13;i++)sum+=Number(d[i])*(i%2?1:3);
  return (sum+Number(d[13]))%10===0?d:'';
 }
 function brandOf(text){
  const words=supplierKey(text).split(/[^a-z0-9]+/);
  return ['DICA','STANZA','SURTEK','FOY','URREA'].find(b=>words.includes(b.toLowerCase()))||'';
 }
 function familyGroup(name){
  const names=supplierKey(name).split(/[^a-z0-9]+/);
  if(names.includes('herramientas'))return ['URREA','SURTEK','FOY'];
  const b=brandOf(name);
  if(b==='DICA'&&names.includes('urrea'))return ['DICA','URREA','STANZA'];
  if(b==='URREA')return ['URREA','DICA','SURTEK','FOY','STANZA'];
  return b?[b]:[];
 }
 function familySuppliers(registered){
  const names=[...registered];
  const add=name=>{if(!names.some(n=>supplierKey(n)===supplierKey(name)))names.push(name)};
  if(!registered.some(n=>familyGroup(n).includes('DICA')))add('Urrea / DICA');
  if(!registered.some(n=>familyGroup(n).includes('SURTEK')&&familyGroup(n).includes('FOY')))add('Urrea Herramientas');
  return names;
 }
 const selection=choice=>cardSelect.value==='__write'?canonicalSupplier(cardOther.value)||undefined:cardSelect.value.startsWith('p:')?choice.names.find(name=>'p:'+supplierKey(name)===cardSelect.value):undefined;
 function confirmedDirectory(c){
  if(panelNamesDevice&&sameDevice(panelNamesDevice))return panelNames;
  try{
   const saved=read(c.key+':proveedores-confirmados-v3225');
   return saved?.url===c.p.url&&Array.isArray(saved.names)?saved.names.map(supplierName).filter(Boolean).slice(0,1000):[];
  }catch{return [];}
 }
 function rememberDirectory(c,names){
  panelNames=names;panelNamesDevice=c;
  try{localStorage.setItem(c.key+':proveedores-confirmados-v3225',JSON.stringify({url:c.p.url,names}));}catch{}
 }
 const mappingId=choice=>choice.c.key+':clave-pedido-v3214:'+choice.code+':'+(choice.ean||'-');
 function remembered(choice){try{const x=JSON.parse(localStorage.getItem(mappingId(choice))||'null');return asOrderKey(x?.key)?x:null}catch{return null}}
 function remember(choice,key,pending){
  try{localStorage.setItem(mappingId(choice),JSON.stringify({key,pending}));return remembered(choice)?.key===key}catch{return false;}
 }
 let orderIndex;
 const catalogSearchText=raw=>String(raw||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\s|]+/g,' ').trim();
 const catalogSources=new Set(['miautoparte.com','dicalidad.com.mx','urrea.mx','fmodelo.com','www.elferretero.com.mx','medios.urrea.com']);
 function loadOrderIndex(){
  return orderIndex??=(fetch('./faltantes-urrea-indice-v3.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('Índice no disponible');return r.json()}).then(rows=>{
   if(!Array.isArray(rows)||rows.length>10000)throw Error('Índice no válido');
   const map=new Map();
   for(const x of rows){
    if(!Array.isArray(x)||![5,6].includes(x.length)||!x.every(v=>typeof v==='string'))continue;
    const [code,key,brand,name,source,storeName='']=x,ean=asEAN(code);
    if(!ean||!asOrderKey(key)||!['DICA','URREA','SURTEK','FOY','STANZA'].includes(brand)||!supplierName(name)||name.length>150||source.length>350)continue;
    let url;try{url=new URL(source)}catch{continue}
    if(url.protocol!=='https:'||!catalogSources.has(url.hostname)||url.username||url.password||url.port)continue;
    if(map.has(ean)){map.set(ean,null);continue;}
    map.set(ean,{ean,key,brand,name,storeName:supplierName(storeName)&&storeName.length<=150?storeName:'',url:url.href});
   }
   return map;
  }).catch(()=>{orderIndex=null;return null;}));
 }
 const allFamilyBrands=['URREA','DICA','SURTEK','FOY','STANZA'];
 function findFamilyMatches(map,q,allowed=allFamilyBrands,brand=''){
  const formatted=q.replace(/[\s-]+/g,'');
  const barcodeInput=/^\d{12,14}$/.test(formatted);
  const exactBar=barcodeInput?asEAN(formatted):'';
  const model=asOrderKey(q);
  const normalizeWords=value=>catalogSearchText(window.NAVARRO_FRACTION_SYNTAX?.(window.NAVARRO_FORMAT_MEDIDA?.(value)??value,true)??value).replace(/[.,;:"”'´]/g,' ').trim().split(/\s+/).filter(t=>t&&!['de','del','para','la','el','las','los','en','un','una','pulgada','pulgadas'].includes(t));
  const terms=normalizeWords(q);
  const nameScore=x=>{
   if(model&&x.key===model)return 4;
   if(!terms.length)return 0;
   const local=normalizeWords(x.storeName+' '+x.brand),official=normalizeWords(x.name+' '+x.brand+' '+x.key);
   const has=(words,t)=>words.some(w=>w===t||(t.length>=5&&(w===t+'s'||t===w+'s')));
   const combined=[...local,...official];
   if(x.storeName&&terms.every(t=>has(local,t)))return 3;
   if(terms.every(t=>has(official,t)))return 2;
   if(terms.every(t=>has(combined,t)))return 1;
   const missing=terms.filter(t=>!has(combined,t));
   if(missing.length===1&&/^[a-z]{4,}$/.test(missing[0])&&combined.some(w=>/^[a-z]{4,}$/.test(w)&&window.NAVARRO_FUZZY_WORD?.(w,missing[0])))return 0.6;
   const tail=terms.at(-1);
   return /^[a-z]{3,}$/.test(tail)&&terms.slice(0,-1).every(t=>has(combined,t))&&combined.some(w=>w.startsWith(tail))?0.5:0;
  };
  const fits=x=>!!x&&allowed.includes(x.brand)&&(!brand||x.brand===brand);
  return barcodeInput?(exactBar&&fits(map.get(exactBar))?[map.get(exactBar)]:[]):[...map.values()].filter(fits).map(row=>({row,score:nameScore(row)})).filter(x=>x.score)
    .sort((a,b)=>b.score-a.score||a.row.name.localeCompare(b.row.name,'es-MX')).slice(0,10).map(x=>x.row);
 }
 async function searchFamilyCatalog(){
  const n=++familySearchId,q=catalogSearchText(familyQuery.value),section=active,brand=familyBrand.value;
  const provider=providerLabels.get(section),allowed=familyGroup(provider||'');
  familyResults.replaceChildren();familyHint.textContent='';setFamilyEvidence('');
  if(!allowed.length||q.length<2)return;
  familyHint.textContent='Buscando…';
  const map=await loadOrderIndex();
  if(n!==familySearchId||active!==section||!d.open)return;
  if(!map){familyHint.textContent='No se pudo consultar el catálogo. Puedes escribir la clave confirmada del fabricante.';return;}
  const matches=findFamilyMatches(map,q,allowed,brand);
  familyHint.textContent=matches.length?'Elige la medida y el modelo. Solo se agrega a la nota para el proveedor.':'Sin coincidencia verificada. Escribe la clave del fabricante si la conoces.';
  for(const found of matches){
   const b=el('button',null,found.brand+' · '+found.key+' · '+(found.storeName||found.name),familyResults);b.type='button';
   b.onclick=()=>{
    if(active!==section||!sameDevice(ctx||{})||!local||conflict||local.clear)return;
    const previous=manualValues();
    if(!previous.qty||previous.code&&previous.code!==found.key)manualQty.value='1';
    const label=found.storeName||found.name;
    unit.value='pzas.';description.value=(brandOf(label)?label:found.brand+' '+label).slice(0,160);supplierCode.value=found.key;
    if(!keepManual()){for(const [k,v] of Object.entries(previous))inputs[k].value=v;return;}
    familyResults.replaceChildren();familyHint.textContent='Modelo '+found.key+' seleccionado. Revisa la cantidad antes de guardar.';setFamilyEvidence(found.url);
    familyQuery.value='';familySearchId++;render();manualQty.focus();manualQty.select();
   };
  }
 }
 familyShortcut.onclick=()=>{
  if(!d.open||!credentials())return;
  if(active!==URREA_CATALOG&&!switchCategory(URREA_CATALOG))return;
  rowLimit=75;render();void loadOrderIndex();familyQuery.focus();
 };
 familyQuery.addEventListener('input',()=>void searchFamilyCatalog());
 familyBrand.addEventListener('change',()=>void searchFamilyCatalog());
 familyQuery.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void searchFamilyCatalog();}});
 function resetCardFamily(){
  cardFamilyLook.hidden=true;cardFamilyButton.setAttribute('aria-expanded','false');
  cardFamilyQuery.value='';cardFamilyResults.replaceChildren();cardFamilyHint.textContent='';
  cardFamilyModel.hidden=true;cardFamilyModel.textContent='';cardFamilyRemove.hidden=true;
 }
 async function searchCardFamily(choice,initial=false){
  if(!choice||cardChoice!==choice||choice.saving)return;
  const ticket=choice.familyLookupTicket=(choice.familyLookupTicket||0)+1;
  const current=()=>cardChoice===choice&&choice.familyLookupTicket===ticket&&!cardFamilyLook.hidden&&sameDevice(choice.c)&&!choice.saving;
  cardFamilyResults.replaceChildren();cardFamilyHint.textContent='Buscando…';
  const map=await loadOrderIndex();
  if(!current())return;
  if(!map){cardFamilyHint.textContent='No se pudo abrir el catálogo. Si conoces la clave, puedes escribirla al elegir el proveedor.';return;}
  const exact=map.get(choice.ean),nameBrand=brandOf(choice.name);
  if(initial)cardFamilyQuery.value=exact&&(!nameBrand||nameBrand===exact.brand)?String(choice.scanned||choice.code):choice.name.slice(0,100);
  const query=catalogSearchText(cardFamilyQuery.value);
  if(query.length<2){cardFamilyHint.textContent='Escribe el nombre, modelo o código de barras.';return;}
  const matches=findFamilyMatches(map,query,nameBrand?[nameBrand]:allFamilyBrands);
  cardFamilyHint.textContent=matches.length?'Confirma el modelo de este mismo producto.':'Sin coincidencia. Prueba con la clave exacta o el código de barras.';
  for(const found of matches){
   const label=found.brand+' · '+found.key+' · '+(found.storeName||found.name);
   const sameBar=!!choice.ean&&found.ean===choice.ean;
   const usable=!choice.ean||sameBar;
   const b=el('button',null,label+(sameBar?' · Mismo código de barras':!usable?' · Código de barras distinto':''),cardFamilyResults);b.type='button';b.disabled=!usable;
   b.onclick=()=>{
    if(!current())return;
    choice.chosenModel=found;choice.familyLookupTicket++;cardFamilyResults.replaceChildren();
    cardFamilyHint.textContent=sameBar?'Coincidencia exacta por código de barras.':'Modelo seleccionado. Revisa que corresponda a esta tarjeta.';
    refreshOrder(choice,true);cardFamilyButton.focus();
   };
  }
 }
 cardFamilyButton.onclick=()=>{
  const choice=cardChoice;if(!choice||choice.saving)return;
  const enabled=cardFamilyLook.hidden;
  cardFamilyLook.hidden=!enabled;cardFamilyButton.setAttribute('aria-expanded',String(enabled));
  if(!enabled){choice.familyLookupTicket++;return;}
  if(!cardFamilyQuery.value)void searchCardFamily(choice,true);else void searchCardFamily(choice);
  cardFamilyQuery.focus();
 };
 cardFamilyQuery.addEventListener('input',()=>void searchCardFamily(cardChoice));
 cardFamilyQuery.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void searchCardFamily(cardChoice);}});
 cardFamilyRemove.onclick=()=>{
  if(!cardChoice||cardChoice.saving)return;
  cardChoice.chosenModel=null;cardFamilyHint.textContent='Modelo quitado de esta selección.';refreshOrder(cardChoice,true);cardFamilyQuery.focus();
 };
 function checkCardSave(){
  const choice=cardChoice;
  quickProviders(cardFavorites,truperCardPins(choice).map(n=>['p:'+supplierKey(n),n]),cardSelect,!!choice?.saving,false);
  cardOtherButton.disabled=!!choice?.saving;
  const purchase=choice?currentPurchaseVendor(choice.c,cardPurchaseCodes(choice)):'';
  const preferred=purchase||(choice?usualSupplier(cardTrainingKey(choice)):'');
  cardHabit.hidden=!preferred;
  cardHabitButton.textContent=preferred?(purchase?'Proveedor de la última compra: ':'Proveedor habitual: ')+preferred:'';
  cardHabitButton.disabled=!!choice?.saving;
  cardHabitButton.onclick=()=>{
   if(!preferred||cardChoice!==choice||!sameDevice(choice.c))return;
   const pinned=choice.names.find(n=>supplierKey(n)===supplierKey(preferred));
   if(pinned)chooseProvider(cardSelect,'p:'+supplierKey(pinned));
   else{cardOther.value=preferred;chooseProvider(cardSelect,'__write');}
   if(!cardSave.disabled)cardSave.focus();
  };
  const supplier=cardChoice?selection(cardChoice):undefined;
  cardDestination.textContent=supplier===undefined?'':supplier?'Se guardará en: '+supplier:'Se guardará en: Sin proveedor';
  const model=cardChoice?.chosenModel;
  cardFamilyModel.hidden=!model;
  cardFamilyModel.textContent=model?'Modelo elegido: '+model.brand+' '+model.key:'';
  cardFamilyRemove.hidden=!model;
  cardSave.disabled=!cardChoice||!!cardChoice.saving||supplier===undefined||(!core&&cardNeedsIndex(cardChoice))||(!orderEntry.hidden&&(!asOrderKey(orderKey.value)||cardChoice.truperRequired&&!/^\d{4,6}$/.test(orderKey.value.trim())));
 }
 function refreshOrder(choice,force=false){
  const vendor=selection(choice),chosen=choice.chosenModel,
   truperMatch=truperForCard(choice),truperProduct=!!truperMatch||isTruperProduct(choice.name),
   required=!!vendor&&(truperProduct||!!chosen||!!brandOf(choice.name));
  if(!force&&choice.orderVendor===vendor&&orderEntry.hidden===!required){checkCardSave();return;}
  choice.orderVendor=vendor;choice.typed=false;
  const ticket=choice.lookup=(choice.lookup||0)+1;
  orderEntry.hidden=!required;orderKey.value='';orderSource.hidden=true;orderSource.removeAttribute('href');
  orderKey.readOnly=false;orderStatus.textContent='';checkCardSave();
  if(!required)return;
  if(truperProduct){
   orderKey.value=truperMatch?.code||'';orderKey.readOnly=!!truperMatch;
   if(!truperMatch){const saved=remembered(choice)?.key;if(/^\d{4,6}$/.test(saved))orderKey.value=saved;}
   choice.referenceKey=truperMatch?.code||'';choice.truperRequired=true;
   orderStatus.textContent=truperMatch?'Clave Truper encontrada por el código del artículo.':'Captura la clave numérica Truper confirmada (4 a 6 dígitos). No uses el código de barras.';
   checkCardSave();return;
  }
  choice.truperRequired=false;
  if(chosen){
   choice.referenceKey=chosen.ean===choice.ean?chosen.key:'';
   orderKey.value=chosen.key;orderSource.href=chosen.url;orderSource.hidden=false;
   orderStatus.textContent=chosen.ean===choice.ean?'Coincidencia exacta por código de barras.':'Modelo elegido en el catálogo. Verifica la clave antes de guardar.';
   checkCardSave();return;
  }
  const localKey=remembered(choice);
  if(localKey)orderKey.value=localKey.key;
  orderStatus.textContent=localKey?'Clave guardada anteriormente. Puedes corregirla.':'Buscando la clave por código de barras…';
  checkCardSave();
  let found=null,sharedKey='',lookupComplete=false;
  const current=()=>cardChoice===choice&&choice.lookup===ticket&&sameDevice(choice.c);
  const paint=()=>{
   if(!current()||choice.typed)return;
   const saved=sharedKey||localKey?.key;
   const primaryBrand=brandOf(choice.name);
   const vendors=familyGroup(vendor);
   const fits=found&&(!primaryBrand||primaryBrand===found.brand)&&(!vendors.length||vendors.includes(found.brand));
   choice.referenceKey=fits?found.key:'';
   orderKey.value=saved||(fits?found.key:'');
   if(fits&&orderKey.value===found.key){orderSource.href=found.url;orderSource.hidden=false;}
   else orderSource.hidden=true;
   orderStatus.textContent=saved?'Clave guardada anteriormente. Puedes corregirla.':fits?'Coincidencia exacta por código de barras.':lookupComplete?'Por verificar. Captura la clave del fabricante para agregar el producto.':'Buscando la clave por código de barras…';
   checkCardSave();
  };
  if(choice.ean)void loadOrderIndex().then(x=>{found=x?.get(choice.ean)||null;lookupComplete=true;paint();});
  else{lookupComplete=true;paint();}
  if(navigator.onLine!==false)void post({action:'supplierCodeRead',product:choice.code,barcode:choice.ean||'-'}).then(shared=>{
   if(!current())return;
   choice.shared=shared?.canSupplierCodes===true;
   choice.expected=sharedKey=asOrderKey(shared?.supplierCode);
   paint();
  }).catch(()=>{});
 }
 function closeCardChoice(){
  const choice=cardChoice;cardChoice=null;
  cardSelect.disabled=false;orderKey.disabled=false;cardSelect.replaceChildren();cardSelect.value='';cardOther.value='';cardOther.hidden=true;cardSupplierMatches();orderKey.readOnly=false;cardStatus.textContent='';cardProduct.textContent='';cardSave.disabled=true;
  resetCardFamily();if(cardDialog.open)cardDialog.close();
  choice?.button.focus();
 }
 function providerOption(label,value){const o=el('option',null,label,cardSelect);o.value=value;return o;}
 function paintProviderChoices(choice){
  const previous=cardSelect.value;
  const ordered=cardProviderOrder(choice),signature=JSON.stringify(ordered);
  if(cardSelect.dataset.providers!==signature||!cardSelect.options.length){
   cardSelect.dataset.providers=signature;
   cardSelect.replaceChildren();providerOption('Elige un proveedor','');
   ordered.forEach(name=>providerOption(name,'p:'+supplierKey(name)));
   providerOption('Buscar o escribir otro proveedor…','__write');
   if([...cardSelect.options].some(o=>o.value===previous))cardSelect.value=previous;
  }
  cardOther.hidden=cardSelect.value!=='__write';cardSupplierMatches();refreshOrder(choice);
 }
 async function requestPanelNames(c,signal){
  const {p,v}=c;
  const response=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(p.url.replace(/\/$/,'')+'/inventario',{
   method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal,
   headers:{Authorization:'Bearer '+p.token,'Content-Type':'application/json','ngrok-skip-browser-warning':'true'},
   body:JSON.stringify({action:'proveedores-faltantes-v3210',deviceId:v.deviceId,deviceToken:v.deviceToken})
  });
  if([401,403].includes(response.status))throw Error('caja-no-confirmada');
  if([404,405].includes(response.status))throw Error('servicio-no-disponible');
  const data=await response.json();
  if(signal.aborted||!sameDevice(c)||!response.ok||data?.ok!==true||data.version!==3210||!Array.isArray(data.names)||data.names.length>1000)throw Error('No confirmado');
  const names=new Map();
  for(const raw of data.names){const s=supplierName(raw),k=supplierKey(s);if(s&&!names.has(k))names.set(k,s);}
  return [...names.values()].sort((a,b)=>a.localeCompare(b,'es-MX'));
 }
 function paintDirectoryStatus(){
  const loading=!!panelNamesRequest,connected=navigator.onLine!==false;
  const usable=panelNames.length;
  const message=loading?(usable?'Actualizando proveedores del Panel Navarro…':'Cargando proveedores del Panel Navarro…'):
   connected&&directoryOKAt&&!directoryIssue?(usable?usable+' proveedores del Panel Navarro.':'El Panel Navarro no devolvió proveedores registrados.'):
   usable?'Última lista guardada de proveedores del Panel Navarro.':
   !connected?'Sin Internet. Todavía no hay una lista de proveedores guardada en esta caja.':
   directoryIssue==='caja-no-confirmada'?'Windows no confirmó esta caja para consultar proveedores.':
   directoryIssue==='servicio-no-disponible'?'El puente no confirmó el servicio de proveedores.':
   directoryIssue?'No se pudo consultar el Panel Navarro. Se reintentará al reconectar.':'La lista se consulta desde el Panel Navarro.';
  if(directoryStatus.textContent!==message)directoryStatus.textContent=message;
  directoryRefresh.disabled=cardRefresh.disabled=loading||!connected;
  if(cardChoice&&!cardChoice.saving)cardSelect.disabled=false;
 }
 function applyDirectoryToCard(c,names){
  const choice=cardChoice;
  if(!choice||!sameDevice(choice.c)||choice.saving||cardSelect.matches(':focus'))return;
  choice.names=cardProviders();paintProviderChoices(choice);
 }
 function restorePanelNames(c){
  if(panelNamesDevice&&sameDevice(panelNamesDevice))return;
  directoryOKAt=0;directoryTriedAt=0;directoryIssue='';
  panelNames=confirmedDirectory(c);panelNamesDevice=c;
 }
 function loadSectionProviders(c,force=false){
  if(!c||!sameDevice(c)||document.hidden)return;
  restorePanelNames(c);
  if(navigator.onLine===false){paintDirectoryStatus();return;}
  if(panelNamesRequest){
   if(sameDevice(panelNamesRequest.c))return;
   panelNamesRequest.controller.abort();panelNamesRequest=null;
  }
  const now=Date.now();
  if(!force&&(directoryOKAt&&now-directoryOKAt<90000||directoryTriedAt&&now-directoryTriedAt<20000)){paintDirectoryStatus();return;}
  const controller=new AbortController(),req={c,controller};panelNamesRequest=req;directoryTriedAt=now;
  paintDirectoryStatus();
  const timer=setTimeout(()=>controller.abort(),16000);
  void (async()=>{
   try{
    const names=await requestPanelNames(c,controller.signal);
    if(panelNamesRequest!==req||!sameDevice(c))return;
    rememberDirectory(c,names);directoryOKAt=Date.now();directoryIssue='';
    applyDirectoryToCard(c,names);
   }catch(e){if(panelNamesRequest===req&&sameDevice(c))directoryIssue=e.message||'conexión';}
   finally{
    clearTimeout(timer);
    if(panelNamesRequest===req){panelNamesRequest=null;render();}
   }
  })();
 }
 cardRefresh.onclick=directoryRefresh.onclick=()=>loadSectionProviders(credentials(),true);
 function openCardChoice(card,button){
  const code=cardCode(card),c=credentials();
  const name=card?.querySelector('h3')?.textContent.replace(/[\s|\u0000-\u001f]+/g,' ').trim().slice(0,155);
  if(!c||!code||!name||cardBusy.has(code)||cardChoice||d.open)return;
  const visualCode=card.querySelector('.product-code')?.textContent.trim().match(/^Código\s+(\d{12,14})$/i)?.[1];
  const choice={code,c,name,button,scanned:visualCode,ean:asEAN(visualCode||code),names:cardProviders()};cardChoice=choice;cardProduct.textContent=name;
  resetCardFamily();cardStatus.textContent='';paintProviderChoices(choice);void Promise.resolve(loadTruper()).then(()=>{if(cardChoice===choice){cardStatus.textContent=core?'':'No se pudo cargar el catálogo Truper. Cierra y vuelve a intentar.';if(!cardSelect.matches(':focus'))paintProviderChoices(choice);refreshOrder(choice,true);refreshCardPurchase(choice);}});
  try{cardDialog.showModal();}catch{closeCardChoice();return;}
  cardCancel.focus();loadSectionProviders(c);paintDirectoryStatus();refreshCardPurchase(choice);
 }
 cardSelect.addEventListener('change',()=>{if(cardChoice){
  cardChoice.saveError=false;cardOther.hidden=cardSelect.value!=='__write';refreshOrder(cardChoice,true);
  cardSupplierMatches();if(!cardOther.hidden)cardOther.focus();
 }});
 cardSelect.addEventListener('blur',()=>{if(cardChoice)applyDirectoryToCard(cardChoice.c,panelNames);});
 cardOther.addEventListener('input',()=>{if(cardChoice){cardChoice.saveError=false;refreshOrder(cardChoice);}});
 orderKey.addEventListener('input',()=>{if(cardChoice){cardChoice.typed=true;orderSource.hidden=true;orderStatus.textContent='La clave quedará lista para próximos pedidos.';}checkCardSave();});
 cardCancel.onclick=closeCardChoice;
 cardDialog.addEventListener('cancel',event=>{event.preventDefault();closeCardChoice();});
 cardDialog.addEventListener('close',()=>{if(cardChoice&&!cardDialog.open)closeCardChoice();});
 cardSave.onclick=async()=>{
  const choice=cardChoice,value=cardSelect.value;
  if(!choice||!sameDevice(choice.c)||cardSave.disabled||!value)return;
  const supplier=selection(choice),key=orderEntry.hidden?'':asOrderKey(orderKey.value);
  if(supplier===undefined||!orderEntry.hidden&&!key)return;
  // A verified public model remains available without writing a second record to Windows.
  if(key&&(choice.typed||key!==choice.referenceKey)){
   if(choice.saving)return;
   choice.saving=true;cardSave.disabled=true;cardSelect.disabled=true;cardOther.disabled=true;orderKey.disabled=true;checkCardSave();
   try{
    let shared=false,expected=choice.expected||'';
    if(navigator.onLine!==false){
     const info=await post({action:'supplierCodeRead',product:choice.code,barcode:choice.ean||'-'}).catch(()=>null);
     if(cardChoice!==choice||!sameDevice(choice.c))return;
     const current=asOrderKey(info?.supplierCode);
     if(info?.canSupplierCodes===true){
      if(current&&current!==key&&current!==expected){choice.expected=current;orderKey.value=current;orderStatus.textContent='Otra caja ya guardó esta clave. Revísala antes de cambiarla.';return;}
      if(current!==key){
       const ack=await post({action:'supplierCodeSave',product:choice.code,barcode:choice.ean||'-',key,expected:current});
       if(ack.supplierCode!==key)throw Error('Windows no confirmó la clave.');
      }
      shared=true;
     }
    }
    if(cardChoice!==choice||!sameDevice(choice.c))return;
    if(!remember(choice,key,!shared)&&!shared)throw Error('No se pudo guardar la clave en esta caja.');
   }catch(e){orderStatus.textContent=e.message||'No se pudo guardar la clave. Reintenta.';return;}
   finally{choice.saving=false;cardSelect.disabled=false;cardOther.disabled=false;orderKey.disabled=false;checkCardSave();}
  }
  choice.saving=true;cardSelect.disabled=true;checkCardSave();
  await sendCard(choice,supplier,key);
  if(cardChoice===choice){choice.saving=false;cardSelect.disabled=false;checkCardSave();}
 };
 function cardNeedsIndex(choice){return !!choice&&[choice.scanned,choice.code].some(x=>/^\d{12,14}$/.test(x||''))}
 function truperForCard(choice){return core?.barcode(choice.scanned)||core?.barcode(choice.code)||(isTruperProduct(choice.name)?core?.exact(choice.code):null)||null;}
 async function sendCard(choice,supplier,key=''){
  const {code,c,name,button}=choice;
  if(!sameDevice(c)||cardBusy.has(code))return;
  cardBusy.add(code);button.disabled=true;
  try{
   if(cardChoice!==choice||!sameDevice(c))throw Error('Cambió la caja. Vuelve a intentarlo.');
   if(ctx?.key!==c.key){if(busy)throw Error('Hay una sincronización en curso.');refresh();}
   if(ctx?.key!==c.key||!local)throw Error('Vuelve a abrir Faltantes en esta caja.');
   adoptOtherTab();
   if(conflict||local.clear||local.remove||local.edit)throw Error('Hay un cambio pendiente en Faltantes.');
   const exact=truperForCard(choice);
   const truperProduct=!!exact||isTruperProduct(name);
   const orderCode=exact?.code||key;
    if(truperProduct&&!/^\d{4,6}$/.test(orderCode))throw Error('Falta la clave de pedido Truper. No se guardará el código de barras.');
   if(!supplier)throw Error('Elige o escribe el proveedor.');
   const text=orderCode?noteApi().assignedSupplierLine(supplier,{code:orderCode,qty:'1',description:truperProduct?truperDescription(null,name):name}):
    'NAVARRO-PROVEEDOR | '+code+' | '+encodeURIComponent(supplier)+' | '+name;
   if(supplierKey(noteApi()?.assignedSupplier?.(text)?.supplier||'')!==supplierKey(supplier))
    throw Error('No se pudo confirmar el proveedor. No se guardó el faltante.');
   const matches=line=>{
    if(line===text)return true;
    const row=noteApi()?.assignedSupplier?.(line);
    if(!row||supplierKey(row.supplier)!==supplierKey(supplier)||
       (orderCode?(row.code!==orderCode&&!(exact&&row.code===exact.ean)):row.description!==name))return false;
    const previousBrand=brandOf(row.description),thisBrand=brandOf(name);
    return !key||!previousBrand||!thisBrand||previousBrand===thisBrand;
   };
   const queued=local.queue.find(q=>q.text.split(/\r?\n/).some(matches));
   const already=String(remote?.text||local.snapshot?.text||'').split(/\r?\n/).some(matches);
   if(queued||already){
    cardOps.set(code,{key:c.key,id:queued?.id,supplier,state:queued?'Guardado en '+(supplier||'Sin proveedor')+' · pendiente de sincronizar':'Ya está en '+(supplier||'Sin proveedor')});
   }else{
    if(local.queue.length>=100)throw Error('La lista de pendientes está llena. Sincroniza y reintenta.');
    const id=crypto.randomUUID();
    const learn=makeTraining(supplier,[cardTrainingKey(choice)]);
    save({...local,queue:[...local.queue,{id,text,learn}]});
    cardOps.set(code,{key:c.key,id,supplier,state:'Guardado en '+(supplier||'Sin proveedor')+' · pendiente de sincronizar'});
   }
   closeCardChoice();cardLabel(button,cardOps.get(code).state);render();void sync(true);
  }catch(e){choice.saveError=true;cardStatus.textContent=e.message||'No se pudo guardar en Faltantes.';}
  finally{cardBusy.delete(code);button.disabled=false;}
 }
 cards?.addEventListener('click',event=>{
  const button=event.target.closest?.('button.nv3208-faltante');
  if(!button)return;
  event.preventDefault();event.stopImmediatePropagation();
  openCardChoice(button.closest('article[data-card]'),button);
 },true);
 if(cards)new MutationObserver(records=>{
  if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&
    (n.matches?.('article[data-card],.product-info,.product-bottom,h3')||n.querySelector?.('article[data-card],h3')))))scheduleCards();
 }).observe(cards,{childList:true,subtree:true});
 function show(){
  if(!linked()||d.open||document.querySelector('dialog[open]')||document.getElementById('nv-ce-v2')?.inert)return;
  if([...document.querySelectorAll('[role=dialog],[aria-modal=true]')].some(n=>n.id!=='drawer'&&!n.closest('[hidden],[aria-hidden=true]')&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none'))return;
  // La sincronización de ventas en segundo plano no bloquea la apertura del bloc.
  // Los diálogos reales y el carrito modal siguen protegidos.
  // El carrito fijo es una columna de trabajo, no un diálogo modal.
  const visibleCart=document.querySelector('#drawer.open');
  if(visibleCart){
   const dock=window.NAVARRO_CARRITO_MOSTRADOR_V3084;
   if(dock?.activo?.()!==true)return;
   dock.activar(true); // Normaliza el rol no modal aunque otro módulo lo haya dejado obsoleto.
   if(visibleCart.getAttribute('aria-modal')==='true')return;
  }
  const c=credentials();if(!c){alert('Abre Faltantes en una caja ya vinculada con Windows.');return}
  try{
   if(panelNamesDevice&&!sameDevice(panelNamesDevice)){panelNames=[];panelNamesDevice=null;}
   if(busy&&ctx?.key!==c.key){alert('Hay una sincronización en curso.');return}
   if(ctx?.key!==c.key){ctx=c;local=null;raw=null;remote=null;lastHistory=null;archiveNames=[];shareRev=null;online=false;active='all';customProvider='';customName.value='';query.value='';copyArea.value='';resetSelection();}
   restorePanelNames(c);
   if(!busy)load(c);
   customRow.hidden=true;truperOpen=false;if(!online)waiting();render();d.showModal();void loadSectionProviders(c);void loadTruper();void sync(true);
  }catch(e){alert(e.message)}
 }
 function dismiss(){if(!keepManual())return;if(area.value!==local?.draft){try{save({...local,draft:area.value,draftScope:active,draftProvider:providerLabels.get(active)||''})}catch(e){msg(e.message,true);return}}d.close();void sync()}
 open.onclick=show;close.onclick=dismiss;d.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 area.addEventListener('input',()=>{try{save({...local,draft:area.value,draftScope:active,draftProvider:providerLabels.get(active)||''});msg('Borrador guardado en este dispositivo');render()}catch(e){msg(e.message,true);render()}});
 add.onclick=()=>{if(enqueue())void sync()};
 wa.addEventListener('click',e=>{if(!wa.hasAttribute('href')||!online||busy||credentials()?.key!==ctx?.key){e.preventDefault();return}if(active==='all'){shareRev=remote.rev;msg('Envía en WhatsApp. Regresa y vacía la lista solo después de enviarla.');}else{msg('Revisa y elige el contacto en WhatsApp. No se vaciará la lista.');}render()});
 clear.onclick=()=>{if(clear.hidden||clear.disabled||credentials()?.key!==ctx?.key||!confirm('¿Ya enviaste esta lista por WhatsApp? Se vaciará para todas las cajas.'))return;try{save({...local,clear:{id:crypto.randomUUID(),expected:shareRev}});shareRev=null;render();void sync()}catch(e){msg(e.message,true)}};
 recoverDraft.onclick=()=>{
  if(!local||conflict||local.clear)return;
  if(area.value.trim()){msg('Agrega la nota en curso antes de recuperar otra.',true);return;}
  const sections={...local.sections},drafts=[];
  for(const [key,label] of Object.entries(CATEGORIES)){
   const x=sections[key];if(!hasDraft(x))continue;
   drafts.push(label+' · '+[x.code,x.qty,x.unit,x.description].filter(Boolean).join(' '));delete sections[key];
  }
  const draft=[area.value,...drafts].filter(Boolean).join('\n');
  if(draft.length>MAX){msg('El borrador es demasiado largo. Guarda primero la nota que estás escribiendo.',true);return;}
  try{save({...local,sections,draft,draftScope:'other',draftProvider:''});active='other';area.value=draft;msg('Borradores recuperados sin proveedor. Revisa el texto antes de guardarlo.');render();}catch(e){msg(e.message,true);}
 };
 imp.onclick=()=>{const text=localStorage.getItem(LEGACY)||'';if(!text.trim()||!confirm('¿Agregar la nota anterior a la lista compartida? La copia anterior seguirá disponible en este dispositivo.'))return;try{if(!ctx||!local||text.length>MAX||local.queue.length>=100)throw Error('Nota anterior demasiado larga o cola llena. Copia el texto por partes.');const idKey=ctx.key+':legacy:'+text;let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}if(!local.queue.some(q=>q.id===id))save({...local,queue:[...local.queue,{id,text}]});void sync()}catch(e){msg(e.message,true)}};
 function refresh(){if(editChoice&&!sameDevice(editChoice.c))closeQuantity();if(panelNamesDevice&&!sameDevice(panelNamesDevice)){panelNames=[];panelNamesDevice=null;}if(cardChoice&&!sameDevice(cardChoice.c))closeCardChoice();scheduleCards();open.hidden=!linked();const c=credentials();if(!c||ctx&&ctx.key!==c.key){online=false;remote=null;lastHistory=null;archiveNames=[];shareRev=null;retryAt=0;failures=0;if(d.open){d.close();list.value='';area.value='';for(const node of Object.values(inputs))node.value='';copyArea.hidden=true;copyArea.value='';}if(busy)return;ctx=null;local=null;raw=null;render();if(!c)return}if(!ctx||ctx.key!==c.key){if(busy||d.open)return;try{ctx=c;remote=null;shareRev=null;online=false;load(c);render()}catch{return}}}
 window.addEventListener('storage',e=>{if(e.key===ctx?.key&&!busy){try{adoptOtherTab()}catch(e){msg(e.message,true)}render()}});
 function resume(force=false){
  if(document.hidden)return;refresh();
  const c=credentials();
  if(c&&(force===true||d.open||cardChoice||!panelNamesDevice||!directoryOKAt))loadSectionProviders(c,force===true);
  if(c&&cardChoice&&!cardChoice.saving)refreshCardPurchase(cardChoice);
  if(d.open||local?.queue.length||local?.clear||local?.remove||local?.edit||local?.archive)void sync(force);
 }
 window.addEventListener('online',()=>resume(true));
 window.addEventListener('offline',()=>{online=false;shareRev=null;if(d.open)waiting();render()});
 window.addEventListener('pageshow',()=>resume(true));
 document.addEventListener?.('visibilitychange',()=>resume(true));
 window.addEventListener('navarro:stock-refresh',refresh);
 setInterval(resume,4000);resume();render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
