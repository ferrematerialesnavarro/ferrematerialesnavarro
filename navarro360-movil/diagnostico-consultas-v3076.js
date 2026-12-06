/* NAVARRO 360 V3076: consultas de solo lectura. No modifica ventas, folios, precios ni stock. */
(function(){
'use strict';
const boxes=new Set(['COMPUTADORA','PABLO','DIANA','GOLI']);
const $=id=>document.getElementById(id);
const inventory=()=>window.NAVARRO_INVENTARIO_V22;
function authorized(){try{const i=inventory()?.estado?.();return i?.reconocido===true&&i?.impresora===true&&boxes.has(i.caja)&&window.NAVARRO_PRINT_SILENCIOSA?.vinculado?.()===true}catch{return false}}
function normalize(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim().replace(/\s+/g,' ')}
const brands=/\b(?:TRUPER|PRETUL|FOSET|FOSSET|HERMEX|VOLTECK|FIERO|KLINTEK|EXPERT|ULTRACRAFT)\b/g;
const family=/\b(?:PVC|CPVC|PPR|HIDRAULICO)\b/;
function spec(s){return normalize(s).replace(brands,'').replace(/\s+/g,' ').trim()}
function alternatives(product,rows,read){
 const key=spec(product.name);
 // No inferir equivalencias por palabras parecidas, ni para artículos sin material y medida explícita.
 if(!family.test(key)||!/\d/.test(key))return [];
 return rows.filter(r=>String(r[0])!==product.id&&spec(r[1])===key).map(r=>{
  const id=String(r[0]),stock=read(id);
  return {id,name:String(r[1]),stock:stock?.stock,confirmed:stock?.confirmed===true};
 }).filter(x=>x.confirmed&&Number.isFinite(x.stock)&&x.stock>0).slice(0,10);
}
function movements(entries,id){
 const seen=new Set(),out=[];
 for(const e of entries){const j=e?.job;if(!j||!['pagado','cobrar'].includes(j.state)||seen.has(j.jobId)||!Array.isArray(j.rows))continue;
  seen.add(j.jobId);for(const row of j.rows)if(String(row.id)===id&&Number.isFinite(row.qty)&&row.qty>0)out.push({folio:j.folio||'Sin folio',at:j.at,qty:row.qty,state:j.state});
 }return out.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
}
window.NAVARRO_CONSULTAS_V3076=Object.freeze({alternatives,movements});
function init(){
 const host=$('products');if(!host||$('nv-consultas-v3076'))return;
 const panel=document.createElement('details');panel.id='nv-consultas-v3076';panel.hidden=true;
 const el=(tag,value,parent)=>{const e=document.createElement(tag);if(value!==null)e.textContent=value;parent.append(e);return e};
 el('summary','Diagnóstico y consultas de mercancía',panel);
 const info=el('div',null,panel),button=el('button','Actualizar diagnóstico',panel);button.type='button';
 const caption=el('p','Consulta local de los últimos tickets conservados. No representa las ventas completas de las cuatro cajas.',panel);
 const field=el('input',null,panel);field.type='search';field.inputMode='numeric';field.placeholder='Código del producto';field.setAttribute('aria-label','Código del producto');
 const lookup=el('button','Consultar producto',panel);lookup.type='button';
 const result=el('div',null,panel);result.setAttribute('role','status');
 const css=el('style',null,document.head);css.textContent='#nv-consultas-v3076[hidden]{display:none!important}#nv-consultas-v3076{margin:10px 0;padding:12px;border:1px solid #b7d1c0;border-radius:12px;background:#f5faf6;color:#214d35;font:14px/1.5 system-ui}#nv-consultas-v3076 summary{font-weight:800;cursor:pointer}#nv-consultas-v3076 button,#nv-consultas-v3076 input{box-sizing:border-box;display:block;width:100%;margin:8px 0;padding:10px;border:1px solid #b7d1c0;border-radius:8px;background:white;color:#214d35;font:inherit}#nv-consultas-v3076 button{font-weight:750;cursor:pointer}#nv-consultas-v3076 p{margin:7px 0;overflow-wrap:anywhere}';
 host.before(panel);
 function visibility(){const allow=authorized();panel.hidden=!allow;if(!allow){panel.open=false;info.replaceChildren();result.replaceChildren();field.value=''}return allow}
 function diagnostic(){if(!visibility()||!panel.open)return;info.replaceChildren();
  try{const i=inventory().estado();const keys=Object.keys(localStorage);
   const pending=keys.filter(k=>k.startsWith('navarro-report-pending:')).length;
   const local=window.NAVARRO_HISTORIAL?.list?.();
   const f=window.NAVARRO_CART_STORAGE_V3057?.ok?.();
   for(const line of ['Caja reconocida: '+i.caja,'Red del navegador: '+(navigator.onLine?'Disponible (sin verificar servidor)':'Sin conexión'),'Impresora: vinculación registrada; salida física no comprobada','Existencias públicas: '+(i.publico?.error?'Error de consulta':(i.publico?.actualizado||'Sin fecha confirmada')),'Ventas pendientes de envío en este navegador: '+pending,'Guardado del carrito: '+(f===true?'Coincide con almacenamiento':f===false?'Requiere revisión':'No comprobado'),'Tickets locales disponibles: '+(Array.isArray(local)?local.length:'No comprobado')])el('p',line,info);
  }catch{el('p','No se pudo consultar el estado completo. No se cambió ningún dato.',info)}
 }
 function consult(){if(!visibility()||!panel.open)return;result.replaceChildren();
  const id=field.value.trim();if(!/^\d{5,30}$/.test(id)){el('p','Escribe el código completo del producto.',result);return}
  const product=window.NAVARRO_PRECIOS_CATALOGO?.get?.(id);if(!product){el('p','No se encontró el código en el catálogo actual.',result);return}
  el('strong',product.name,result);
  const read=inventory()?.lectorExistencias?.()||(()=>null),stock=read(id);
  el('p','Stock: '+(Number.isFinite(stock?.stock)?stock.stock:'Por confirmar')+(stock?.confirmed?' (confirmado)':' (no confirmado)'),result);
  const entries=window.NAVARRO_HISTORIAL?.entries?.()||[],m=movements(entries,id);
  el('p','Última venta en el historial local: '+(m.length?new Date(m[0].at).toLocaleString('es-MX'):'No aparece en los tickets conservados'),result);
  for(const x of m.slice(0,15))el('p',x.folio+' · '+new Date(x.at).toLocaleDateString('es-MX')+' · '+x.qty+' unidad(es)',result);
  if(stock?.confirmed&&stock.stock===0){const options=alternatives(product,window.NAVARRO_DB||[],read);
   el('strong','Posibles alternativas: descripción coincidente',result);
   if(!options.length)el('p','No hay alternativas verificadas por descripción y existencia. No se sugieren medidas distintas.',result);
   for(const x of options)el('p',x.id+' · '+x.name+' · Stock '+x.stock+' (verifica compatibilidad antes de vender)',result);
  }
  el('p','La ausencia de ventas locales no demuestra que el producto esté estancado. No se modifica el inventario.',result);
 }
 button.addEventListener('click',diagnostic);lookup.addEventListener('click',consult);
 panel.addEventListener('toggle',diagnostic);
 window.addEventListener('pageshow',visibility);window.addEventListener('navarro:stock-refresh',visibility);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)visibility()});
 setInterval(()=>{if(!document.hidden)visibility()},15000);visibility();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();