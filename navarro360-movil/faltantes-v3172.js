/* NAVARRO V3172: bloc local, independiente de inventario y cobranza. */
(()=>{
'use strict';
if(document.getElementById('nv3172-faltantes'))return;
const KEY='navarro360_faltantes_v3172',MAX=2000;
const linked=()=>window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()===true&&window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true;
function saveNote(storage,key,value,expected){if((storage.getItem(key)||'')!==expected)throw Error('La nota cambió en otra pestaña. Copia tu texto antes de volver a abrirla.');storage.setItem(key,value);if(storage.getItem(key)!==value)throw Error('No se confirmó el guardado.');return value}
function shareUrl(value){const note=value.trim();if(!note)return '';return 'https://wa.me/?text='+encodeURIComponent('Hola, ¿nos puedes surtir estos faltantes para Ferremateriales Navarro?\n\n'+note+'\n\nGracias.')}
function init(){
 const anchor=document.querySelector('#catalogo .search-wrap')||document.getElementById('filters');if(!anchor||document.getElementById('nv3172-faltantes'))return;
 const el=(tag,id,label,host)=>{const n=document.createElement(tag);if(id)n.id=id;if(label)n.textContent=label;if(host)host.append(n);return n};
 const css=el('style',null,null,document.head);css.textContent=`
 #nv3172-faltantes[hidden]{display:none!important}#nv3172-faltantes{display:flex;align-items:center;justify-content:space-between;text-align:left;gap:12px;width:100%;min-height:76px;margin:14px 0;padding:14px 18px;box-sizing:border-box;border:0;border-radius:14px;background:#205e40;color:white;font:800 24px/1.15 system-ui;touch-action:manipulation}
 #nv3172-faltantes small{display:block;margin-top:5px;font:500 13px/1.35 system-ui;color:#e5f3e9}#nv3172-faltantes .nv3172-arrow{font-size:25px}
 #nv3172-note{width:min(94vw,520px);max-height:85dvh;box-sizing:border-box;padding:16px;border:0;border-radius:16px;background:#fff;color:#173d2a;overflow:auto;font:15px/1.4 system-ui}
 #nv3172-note::backdrop{background:#102a2088}#nv3172-note h2{font:800 22px system-ui;margin:0}#nv3172-note p{margin:7px 0;font-size:13px}#nv3172-note textarea{display:block;box-sizing:border-box;width:100%;min-height:160px;height:min(37dvh,320px);resize:vertical;border:1px solid #b8d0be;border-radius:10px;padding:13px;font:16px/1.6 system-ui;background:#fffef3;color:#17291d}
 #nv3172-note .nv3172-row{display:flex;justify-content:space-between;align-items:center;gap:8px}#nv3172-note button,#nv3172-note a{min-height:44px;box-sizing:border-box;border-radius:9px;padding:10px 13px;font:750 14px system-ui;text-align:center;touch-action:manipulation}#nv3172-note button{border:1px solid #b9d0be;background:#f4f8f4;color:#205e40}#nv3172-wa{display:block;margin-top:10px;background:#167b44;color:white;text-decoration:none}#nv3172-wa[aria-disabled=true]{opacity:.5}#nv3172-clear{margin-top:8px}#nv3172-status[data-error=true]{color:#9a331e}`;
 const open=el('button','nv3172-faltantes',null);open.type='button';open.hidden=true;open.setAttribute('aria-haspopup','dialog');const title=el('span',null,'FALTANTES',open);el('small',null,'Bloc de notas · mercancía por resurtir',title);const arrow=el('span',null,'›',open);arrow.className='nv3172-arrow';arrow.setAttribute('aria-hidden','true');anchor.before(open);
 const d=el('dialog','nv3172-note',null,document.body);d.setAttribute('aria-labelledby','nv3172-title');
 const head=el('div',null,null,d);head.className='nv3172-row';el('h2','nv3172-title','Faltantes',head);const close=el('button',null,'Cerrar ✕',head);close.type='button';close.autofocus=true;
 el('p',null,'Anota lo que haga falta, un producto por línea. Se guarda en este dispositivo.',d);
 const area=el('textarea','nv3172-text',null,d);area.maxLength=MAX;area.placeholder='Spray negro\nSpray blanco\nBroca metal';area.setAttribute('aria-label','Nota de mercancía faltante');
 const status=el('p','nv3172-status','',d);status.setAttribute('role','status');
 const wa=el('a','nv3172-wa','Compartir por WhatsApp',d);wa.target='_blank';wa.rel='noopener noreferrer';wa.setAttribute('aria-disabled','true');
 const clear=el('button','nv3172-clear','Vaciar nota',d);clear.type='button';
 let saved='',loaded=false;
 function msg(value,error=false){status.textContent=value;status.dataset.error=String(error)}
 function render(){let url='';try{url=shareUrl(area.value)}catch{}if(loaded&&url&&linked()&&area.value===saved){wa.href=url;wa.setAttribute('aria-disabled','false')}else{wa.removeAttribute('href');wa.setAttribute('aria-disabled','true')}clear.disabled=!loaded||!area.value}
 function persist(){if(!loaded||!linked())return false;try{saved=saveNote(localStorage,KEY,area.value,saved);msg('✓ Guardado en este dispositivo');render();return true}catch(e){msg('No se guardó. '+e.message+' Conserva la nota abierta y copia el texto.',true);render();return false}}
 function show(){if(!linked()||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()||d.open||document.querySelector('dialog[open],#drawer.open'))return;try{saved=localStorage.getItem(KEY)||'';area.value=saved;loaded=true;msg('✓ Nota guardada en este dispositivo')}catch{loaded=false;area.value='';msg('No se pudo leer la nota. Revisa el almacenamiento.',true)}render();try{d.showModal()}catch{msg('No se pudo abrir la nota.',true)}}
 function dismiss(){if(loaded&&area.value!==saved&&!persist())return;d.close()}
 open.onclick=show;close.onclick=dismiss;d.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 area.addEventListener('input',persist);
 wa.addEventListener('click',e=>{if(!loaded||!linked()||!area.value.trim()||!persist()||!wa.hasAttribute('href')){e.preventDefault();return}msg('Nota conservada. Elige el proveedor y envía el mensaje en WhatsApp.');});
 clear.onclick=()=>{if(!linked()||!loaded||!area.value||!confirm('¿Vaciar toda la nota de faltantes?'))return;const before=area.value;area.value='';if(!persist()){area.value=before;render()}};
 function refresh(){open.hidden=!linked();if(d.open&&!linked()){wa.removeAttribute('href');wa.setAttribute('aria-disabled','true');msg('La caja ya no está vinculada. La nota guardada se conserva.',true)}}
 window.addEventListener('storage',e=>{if(e.key!==KEY||!d.open)return;if(area.value===saved){saved=e.newValue||'';area.value=saved;msg('Nota actualizada desde otra pestaña');render()}else{msg('La nota cambió en otra pestaña. Copia tu texto antes de cerrar.',true);render()}});
 window.addEventListener('pageshow',refresh);window.addEventListener('navarro:stock-refresh',refresh);document.addEventListener('visibilitychange',refresh);setInterval(()=>{if(!document.hidden)refresh()},1500);refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();