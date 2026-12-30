/* NAVARRO: etiquetas independientes de tickets. Solo caja Windows reconocida. */
(()=>{
'use strict';
const root=document.getElementById('products');if(!root)return;
const valid=c=>/^\d{5,30}$/.test(c||'')&&!['00000','7777000010'].includes(c);
const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const G=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
const P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const C128=['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'];
function validEAN(c){return c.length===13&&[...c.slice(0,12)].reduce((s,d,i)=>s+Number(d)*(i%2?3:1),0)%10===(10-Number(c[12]))%10;}
function encode(code){
 if(!valid(code))throw Error('Código inválido.');
 const ean=code.length===12?'0'+code:code;
 if(validEAN(ean)){
  const b='101'+[...ean.slice(1,7)].map((d,i)=>(P[+ean[0]][i]==='L'?L:G)[+d]).join('')+'01010'+[...ean.slice(7)].map(d=>L[+d].replace(/./g,a=>a==='1'?'0':'1')).join('')+'101';
  return {bits:b,format:'EAN/UPC'};
 }
 const odd=code.length%2;
 const words=odd?[104,Number(code[0])+16,99]:[105];
 for(let i=odd;i<code.length;i+=2)words.push(Number(code.slice(i,i+2)));
 words.push(words.reduce((s,x,i)=>s+(i?i*x:x),0)%103,106);
 return {bits:words.map(w=>[...C128[w]].map((n,i)=>(i%2?'0':'1').repeat(Number(n))).join('')).join(''),format:'CODE128'};
}
function svg(code){
 const enc=encode(code),b=enc.bits;
 // Integer thermal dots at 203 dpi. White quiet zone of at least 10 modules.
 const step=Math.min(3,Math.floor(372/(b.length+20)));
 if(step<2)throw Error('El código es demasiado largo para esta etiqueta.');
 const start=Math.floor((400-b.length*step)/2);
 let rect='';for(let i=0;i<b.length;i++)if(b[i]==='1')rect+='<rect x="'+(start+i*step)+'" y="0" width="'+step+'" height="75"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="50mm" height="10mm" viewBox="0 0 400 80" preserveAspectRatio="none" shape-rendering="crispEdges" aria-label="'+code+'">'+rect+'</svg>';
}
function page(code){const one='<div class="half">'+svg(code)+'<div class="digits">'+code+'</div></div>';return '<section class="label">'+one+one+'</section>';}
function enabled(){
 const s=window.NAVARRO_INVENTARIO_V22?.estado?.();
 const box=window.NAVARRO_FOTOS_COMPARTIDAS_V3141?.cajaFoto?.()||(s?.reconocido?s.caja:null);
 return /Windows/i.test(navigator.userAgent)&&s?.reconocido===true&&['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(String(box).toUpperCase())&&localStorage.getItem('navarro-v3070-vinculo-pendiente')===null;
}
function current(id){const item=window.NAVARRO_FICHAS_CATALOGO_V3095?.get?.(id);return item&&item.id===id&&valid(item.barcode)?item:null;}
let raf=0;
function paint(){
 const allowed=enabled();
 for(const card of root.querySelectorAll('article[data-card]')){
  const old=card.querySelector('[data-nv-etiquetas]'),id=card.dataset.card,info=card.querySelector('.product-info');
  if(!allowed||!valid(id)||!current(id)||!info){old?.remove();continue;}
  if(old)continue;
  const b=document.createElement('button');b.type='button';b.dataset.nvEtiquetas=id;
  b.textContent='Imprimir etiquetas';b.className='nv-etiquetas-btn';
  info.append(b);
 }
}
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()});}
const st=document.createElement('style');st.textContent='.nv-etiquetas-btn{display:block;width:100%;min-height:36px;margin:6px 0 0;border:1px solid #176641;background:#f2faf5;color:#176641;border-radius:8px;font:700 13px system-ui;cursor:pointer}';document.head.append(st);
// Solo la impresora de etiquetas local. No usa ni cambia el puente de tickets.
const endpoint='http://127.0.0.1:18768/print',pendingKey='navarro-etiquetas-pendiente-v1';
let printing=false;
async function labelKey(){
 const pair=JSON.parse(localStorage.getItem('navarro360_print_bridge_pair_v1')||'null');
 if(!/^[a-f0-9]{64}$/.test(pair?.token||''))throw Error('Esta caja no tiene vínculo de impresión.');
 const data=new TextEncoder().encode('navarro-labels-v1:'+pair.token);
 const hash=await crypto.subtle.digest('SHA-256',data);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
async function sendLabels(code,count,priceCents,b){
 if(printing)return;
 printing=true;b.disabled=true;b.textContent='Enviando etiquetas…';
 let job=null;
 try{
  const key=await labelKey();
  const status=await fetch(endpoint.replace('/print','/status'),{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','X-Navarro-Label-Key':key},body:'{}',signal:AbortSignal.timeout(4000)});
  const service=await status.json();
  if(!status.ok||service?.version<2||service?.priceLabels!==true)throw Error('La impresora de etiquetas necesita actualizarse para incluir precios.');
  let previous=null;try{previous=JSON.parse(sessionStorage.getItem(pendingKey)||'null')}catch{}
  if(previous&&(previous.code!==code||previous.count!==count||previous.priceCents!==priceCents)){
   if(!confirm('Hay una impresión anterior sin confirmación. Revisa que no haya quedado pendiente. ¿Continuar con este nuevo producto?'))return;
   previous=null;
  }
  job=previous?.id?previous:{id:crypto.randomUUID(),code,count,priceCents};
  sessionStorage.setItem(pendingKey,JSON.stringify(job));
  const r=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json','X-Navarro-Label-Key':key},body:JSON.stringify(job),signal:AbortSignal.timeout(95000)});
  const response=await r.json();
  if(!r.ok||response?.ok!==true||response.state!=='sent'||response.count!==count||response.priceCents!==priceCents){
   if([400,403].includes(r.status)||r.status===409&&!response.state&&String(response.error).includes('ocupada'))sessionStorage.removeItem(pendingKey);
   throw Error(response?.error||'No se confirmó la impresión. Revisa si salió antes de volver a intentar.');
  }
  sessionStorage.removeItem(pendingKey);b.textContent='✓ '+count+' etiqueta'+(count===1?' enviada':'s enviadas');
  setTimeout(()=>{if(b.isConnected)b.textContent='Imprimir etiquetas'},2200);
 }catch(e){b.textContent='Imprimir etiquetas';alert(e?.name==='TypeError'||e?.name==='TimeoutError'?'No se pudo confirmar el envío local. Si Chrome solicita acceso a la red local, permítelo. Revisa la impresora antes de repetir; se conservará la solicitud para no duplicarla.':e.message||'No se confirmó la impresión.')}
 finally{printing=false;b.disabled=false;if(b.textContent==='Enviando etiquetas…')b.textContent='Imprimir etiquetas';}
}
root.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-nv-etiquetas]');if(!b||!root.contains(b))return;
 e.preventDefault();e.stopImmediatePropagation();if(!enabled()||printing)return;
 const item=current(b.dataset.nvEtiquetas);if(!item){alert('No se confirmó el código de esta ficha.');return;}
 const price=window.NAVARRO_PRECIOS_CATALOGO?.get?.(item.id);
 if(!price||price.id!==item.id||!Number.isSafeInteger(price.cents)||price.cents<=0||price.cents>999999999){alert('No se confirmó el precio de venta de este producto.');return;}
 const n=prompt('¿Cuántas etiquetas físicas para '+item.name+'? Cada una incluye dos códigos y dos precios de $'+(price.cents/100).toFixed(2)+'.','1');
 if(n===null)return;
 if(!/^\d{1,3}$/.test(n.trim())||Number(n)<1||Number(n)>100){alert('Captura de 1 a 100 etiquetas.');return;}
 try{svg(item.barcode);void sendLabels(item.barcode,Number(n),price.cents,b)}catch(err){alert(err.message||'No se pudo preparar la etiqueta.');}
},true);
new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
for(const event of ['navarro:stock-refresh','navarro:puente-estado','navarro:catalogo-altas-v3083','pageshow'])window.addEventListener(event,schedule);
setInterval(()=>{if(!document.hidden)schedule()},10000);paint();
})();