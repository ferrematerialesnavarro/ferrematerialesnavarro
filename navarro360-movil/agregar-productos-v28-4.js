/* NAVARRO 360 V28.4: Alta de productos con recomendación de fotografías libres, cámara y galería. Protege el guardado V25. */
(()=>{'use strict';
 const PAIR_KEY='navarro360_print_bridge_pair_v1', DEVICE_KEY='navarro-inventario-device-v22';
 function altaPair(p){return !!(p&&typeof p.url==='string'&&['https://api.ferrematerialesnavarro.bid','https://attentive-mystified-trustee.ngrok-free.dev'].includes(p.url.replace(/\/$/,''))&&/^[a-f0-9]{64}$/.test(p.token||''))}
 function altaValues(v){return /^\d{5,30}$/.test(v.code)&&v.name.length>=3&&v.name.length<=110&&typeof v.priceText==='string'&&v.priceText.trim()!==''&&Number.isFinite(v.price)&&v.price>=0.01&&v.price<=100000000&&Math.abs(v.price*100-Math.round(v.price*100))<0.001&&typeof v.stockText==='string'&&v.stockText.trim()!==''&&Number.isFinite(v.stock)&&v.stock>=0&&v.stock<=100000000&&Math.abs(v.stock*1000-Math.round(v.stock*1000))<0.001&&['Construcción','Plomería','Electricidad','Herramientas','Pintura','Todos'].includes(v.cat)&&['pieza','metro','kilo','litro'].includes(v.unit)}
 const CATS=['Todos','Construcción','Plomería','Electricidad','Herramientas','Pintura'];
 const RE_CODE=/^\d{5,30}$/, RE_TOKEN=/^[a-f0-9]{64}$/, RE_UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
 const supplierOrigin='https://navarro-reportes-movil.ferrematerialesnavar.chatgpt.site';
 const supplierLaunch=location.hash.match(/^#proveedores-alta=([0-9a-f-]{36})(?:&codigo=(\d{12,14}))?$/i);
 let supplierReply=supplierLaunch&&RE_UUID.test(supplierLaunch[1])&&window.opener?window.opener:null;
 let busy=false,loading=false,photoPending=false;
 let loadPromise=null,lastAttempt=0,lastSuccess=0,failures=0,mutation=0,lastSnapshot='',lastSnapshotKey='',lastForced=0;
 const authorized=()=>!!smart.key();
 const boxes=['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'];
 function altaKey(){
  const p=pair(),d=device(),i=window.NAVARRO_INVENTARIO_V22?.estado?.();
  if(!p||!d||localStorage.getItem('navarro-v3070-vinculo-pendiente')!==null)return null;
  const live=i?.reconocido===true&&boxes.includes(i.caja)?i.caja:null;
  const box=live||window.NAVARRO_COMPRAS_V3042?.cajaCosto?.()||window.NAVARRO_FOTOS_COMPARTIDAS_V3141?.cajaFoto?.();
  return boxes.includes(box)?'navarro-altas-v3082:'+box+':'+d.deviceId:null;
 }
 function bridgeUnavailable(){
  const t=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();
  return navigator.onLine===false||t?.estado==='sin-respuesta'||!!window.NAVARRO_OFFLINE_SNAPSHOT;
 }
 function offlineError(e){return ![400,401,403,404,409,415,422].includes(e?.http);}

 function pair(){try{const p=JSON.parse(localStorage.getItem(PAIR_KEY)||'null');return altaPair(p)?p:null;}catch{return null;}}
 function device(){try{const d=JSON.parse(localStorage.getItem(DEVICE_KEY)||'null');return d&&RE_UUID.test(d.deviceId)&&RE_TOKEN.test(d.deviceToken)?d:null;}catch{return null;}}
 async function request(payload){
  const p=pair(),d=device();
  if(!p)throw Error('Esta aplicación no tiene vinculada la impresora de NAVARRO.');
  if(!d)throw Error('Falta reconocer esta caja en Inventario V22. Abre Ajustar stock para registrar tu caja.');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),payload.action==='create'?45000:20000);
  try{
  const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(p.url.replace(/\/$/,'')+'/productos',{
   method:'POST',credentials:'omit',redirect:'error',cache:'no-store',
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+p.token,'ngrok-skip-browser-warning':'true'},
   body:JSON.stringify({...d,...payload}),signal:controller.signal
  });
  let obj={};try{obj=await res.json()}catch{}
  if(!res.ok||obj.ok!==true){
   if(res.status===404)throw Object.assign(Error('Windows no tiene disponible el servicio de productos.'),{http:404});
   if(res.status===403)throw Object.assign(Error(obj.error||'Windows no reconoció esta caja. Abre NAVARRO desde tu icono habitual.'),{http:403});
   throw Object.assign(Error(obj.error||'No se pudo guardar en Windows. Comprueba la conexión.'),{http:res.status});
  }
  return obj;
  }catch(e){if(controller.signal.aborted)throw Error('Windows tardó en confirmar. Busca el código antes de repetir; el alta pudo haberse guardado.');throw e}finally{clearTimeout(timeout)}
 }
 const style=document.createElement('style');
 style.textContent=[
  '#nv23-open{display:block;max-width:280px;margin:10px 6px;padding:12px 16px;border:1px solid #9ac8b0;border-radius:12px;background:#ecf8f0;color:#16593b;font:bold 14px system-ui;cursor:pointer}',
  '#nv23-open[hidden],#nv23-mask[hidden]{display:none!important}',
  '#nv23-mask{position:fixed;inset:0;z-index:2147483640;display:grid;place-items:center;background:rgba(9,20,26,.76);padding:12px}',
  '#nv23-panel{box-sizing:border-box;background:#fff;color:#15352b;width:min(560px,100%);max-height:94vh;overflow:auto;border-radius:20px;padding:20px;box-shadow:0 20px 60px #0005;font:15px/1.4 system-ui}',
  '#nv23-panel h2{margin:0 0 7px;font-size:21px}',
  '#nv23-panel p{font-size:12px;color:#546c63;line-height:1.5}',
  '#nv23-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
  '#nv23-form label{display:flex;flex-direction:column;gap:5px;font-weight:700;font-size:12px}',
  '#nv23-form input,#nv23-form select{min-width:0;width:100%;box-sizing:border-box;background:#fff;color:#122b23;padding:11px;border:1px solid #bfcec5;border-radius:10px;font:15px system-ui}',
  '#nv23-form label.nv23-wide{grid-column:1/-1}',
  '#nv23-actions{display:flex;gap:10px;margin-top:14px;justify-content:flex-end}',
  '#nv23-actions button{border:0;border-radius:10px;padding:13px;font:bold 14px system-ui;cursor:pointer}',
  '#nv23-save{background:#176a45;color:white}#nv23-cancel{background:#e9f0ec;color:#234f37}',
  '#nv23-state{min-height:20px;font-size:13px;color:#7a3f20}',
  '#nv28-image{grid-column:1/-1;background:#f7faf7;border:1px solid #cdded5;border-radius:14px;padding:12px}',
  '#nv28-image h3{margin:0 0 6px;font:800 15px system-ui;color:#184832}',
  '#nv28-image .nv28-actions{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0}',
  '#nv28-image .nv28-actions button{border:1px solid #adc7ba;border-radius:10px;padding:10px;background:#fff;color:#174c37;font:750 12px system-ui;cursor:pointer;flex:1 1 135px}',
  '#nv28-image .nv28-actions button:first-child{background:#1b6448;color:#fff;border-color:#1b6448;flex:1 1 100%}',
  '#nv28-image .nv28-actions button:disabled{opacity:.6}',
  '#nv28-image .nv28-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}',
  '#nv28-image .nv28-option{overflow:hidden;display:block;text-align:left;border:1px solid #c8d9d1;border-radius:12px;background:white;padding:6px;cursor:pointer;color:#163d30;font:700 12px system-ui}',
  '#nv28-image .nv28-option img{display:block;width:100%;height:110px;object-fit:contain;background:#f4f7f5;border-radius:8px}',
  '#nv28-image .nv28-option span{display:block;white-space:normal;font-size:11px;padding:5px 2px;line-height:1.4}',
  '#nv28-image .nv28-note{font:12px/1.5 system-ui;color:#4e6b5d;margin:5px 0}',
  '#nv28-selected[hidden],#nv28-results[hidden],#nv28-google[hidden]{display:none!important}',
  '#nv28-selected{display:flex;gap:10px;align-items:center;padding:9px;border:1px solid #abcdb8;background:#ebf8ef;border-radius:11px}',
  '#nv28-selected img{height:90px;width:90px;object-fit:contain;background:white;border-radius:7px}',
  '#nv28-selected div{min-width:0;font-size:12px;flex:1;overflow-wrap:anywhere}',
  '@media(min-width:510px){#nv28-image .nv28-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
  '@media(max-width:420px){#nv23-panel{padding:14px}#nv23-form{gap:8px}}'
 ].join('');
 document.head.appendChild(style);
 const button=document.createElement('button');
 button.type='button';button.id='nv23-open';button.textContent='＋ Agregar producto nuevo';
 const anchor=document.getElementById('filters')||document.getElementById('products');
 if(anchor?.parentElement)anchor.parentElement.insertBefore(button,anchor);
 else document.body.appendChild(button);
 const mask=document.createElement('div');
 mask.id='nv23-mask';mask.hidden=true;mask.setAttribute('role','dialog');mask.setAttribute('aria-modal','true');mask.setAttribute('aria-labelledby','nv23-title');
 mask.innerHTML=[
  '<div id="nv23-panel"><h2 id="nv23-title">＋ Registro inteligente de productos</h2>',
  '<p>Solo cuatro cajas registradas. Si Windows está apagado, puedes guardar aquí las altas; se sincronizarán al recuperar la conexión. La ficha definitiva quedará disponible cuando Windows la confirme.</p>',
  '<form id="nv23-form">',
  '<label class="nv23-wide">Código de barras<input name="code" autocomplete="off" inputmode="numeric" pattern="[0-9]{5,30}" required maxlength="30" placeholder="Escanea o escribe el código"></label>',
  '<label class="nv23-wide">Nombre<input name="name" maxlength="110" minlength="3" required autocapitalize="characters" autocomplete="off" placeholder="ESCRIBE EL NOMBRE Y MEDIDA" style="text-transform:uppercase"></label>',
  '<label>Precio de venta ($)<input name="price" type="number" min="0.01" max="100000000" step="0.01" required></label>',
  '<label>Existencia inicial<input name="stock" type="number" min="0" max="100000000" step="0.001" required value="0"></label>',
  '<label>Categoría<select name="cat" required>',
  CATS.map(c=>'<option value="'+c+'">'+c+'</option>').join(''),
  '</select></label>',
  '<label>Unidad de venta<select name="unit" required><option value="pieza">Pieza</option><option value="metro">Metro</option><option value="kilo">Kilo</option><option value="litro">Litro</option></select></label>',
  '<section id="nv28-image" class="nv23-wide" aria-label="Fotografía del producto"><h3>📷 Fotografía del producto</h3>',
  '<p class="nv28-note">Agrega la marca o clave del empaque si la tienes. Así podemos distinguir modelos y medidas.</p>',
  '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><label>Marca (opcional)<input id="nv28-brand" maxlength="35" autocomplete="off" placeholder="Ej. DICA"></label><label>Modelo o clave (opcional)<input id="nv28-model" maxlength="30" autocomplete="off" placeholder="Ej. 3401CV"></label></div>',
  '<div class="nv28-actions">',
   '<button type="button" id="nv28-camera-button">📷 Tomar foto</button>',
   '<button type="button" id="nv28-gallery-button">🖼️ Elegir de galería</button>',
   '<button type="button" id="nv3310-paste-photo" style="flex:1 1 100%;background:#e4f3e8;color:#14543a">📋 Pegar imagen copiada</button>',
   '<button type="button" id="nv28-search" style="flex:1 1 100%">Recomendar fotos del catálogo</button>',
  '</div>',
  '<input type="file" id="nv28-camera" accept="image/*" capture="environment" hidden aria-label="Tomar foto con la cámara">',
  '<input type="file" id="nv28-gallery" name="image" accept="image/*" hidden aria-label="Elegir foto de la galería">',
  '<div id="nv3310-paste-box" hidden><div id="nv3310-paste-field" role="textbox" aria-label="Pegar la imagen copiada" contenteditable="true" inputmode="none" spellcheck="false" style="border:2px dashed #9ac8b0;border-radius:10px;min-height:58px;background:white;padding:12px;color:#176a45;font-weight:750">Mantén presionado aquí y toca Pegar</div></div>',
  '<p id="nv28-photo-message" class="nv28-note" role="status" aria-live="polite">Foto opcional. Busca en Google, copia la imagen y pégala aquí.</p>',
  '<div id="nv28-results" class="nv28-grid" hidden></div>',
  '<div id="nv28-selected" hidden><img alt="Vista previa de la foto seleccionada"><div><strong>Foto seleccionada</strong><p id="nv28-selected-source"></p><button type="button" id="nv28-clear" style="padding:7px;border:1px solid #adc7ba;border-radius:8px;background:white;color:#234">Cambiar foto</button></div></div>',
  '<p class="nv28-note">Revisa el empaque, modelo y medida. Solo se muestran fotos de NAVARRO y fotos libres con coincidencias; tú eliges cuál vincular.</p>',
  '</section>',
  '<div id="nv23-actions" class="nv23-wide"><button id="nv23-cancel" type="button">Cancelar</button><button id="nv23-save" type="submit">Guardar producto</button></div>',
  '</form><p id="nv23-state" role="status" aria-live="polite"></p></div>'
 ].join('');
 document.body.appendChild(mask);
 const form=mask.querySelector('#nv23-form'),state=mask.querySelector('#nv23-state'),save=mask.querySelector('#nv23-save');

 /* Código interno EAN-13: se RESERVA en Windows y se valida al guardar.
    No es un GTIN comercial de fabricante y debe registrarse aparte en SIFO. */
 const codeField=form.elements.code;
 const actions=document.createElement('div');actions.className='nv23-wide';actions.id='nv24-barcode-controls';
 actions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:1px 0 4px';
 actions.innerHTML='<button type="button" id="nv24-generate" style="border:1px solid #96c2a6;border-radius:9px;padding:10px;background:#e8f6ed;color:#155c39;font-weight:800">▥ Generar código de barras único</button>';
 codeField.closest('label').insertAdjacentElement('afterend',actions);
 const preview=document.createElement('div');preview.id='nv24-barcode-preview';preview.className='nv23-wide';preview.hidden=true;
 preview.style.cssText='padding:12px;border:1px solid #cfe1d7;border-radius:11px;background:white;color:#1f3d30;text-align:center';
 preview.innerHTML='<div id="nv24-barcode-image"></div><p style="font-size:12px">Código interno de la tienda · EAN-13. Dar de alta en SIFO antes de vender.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" id="nv24-copy" style="padding:9px;border-radius:9px">Copiar código</button><button type="button" id="nv24-print" style="padding:9px;border-radius:9px">Imprimir etiqueta</button></div>';
 actions.insertAdjacentElement('afterend',preview);
 let generated='',labelSvg='',localGenerated=false;
 function ean13Svg(code){
  if(!/^29\d{11}$/.test(code))throw Error('Código interno inválido');
  const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
  const G=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
  const R=['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1110100','1000100','1110010'];
  const parity=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
  let sum=0;for(let i=0;i<12;i++)sum+=Number(code[i])*(i%2===0?1:3);
  if(Number(code[12])!==(10-sum%10)%10)throw Error('Dígito de control inválido');
  const mode=parity[Number(code[0])];
  let bits='101';
  for(let i=0;i<6;i++){let n=Number(code[i+1]);bits+=(mode[i]==='L'?L:G)[n];}
  bits+='01010';
  for(let i=7;i<13;i++)bits+=R[Number(code[i])];
  bits+='101';
  if(bits.length!==95)throw Error('No se pudo representar el código de barras');
  let bars='';for(let i=0;i<bits.length;i++)if(bits[i]==='1')bars+='<rect x="'+(14+i)+'" y="4" width="1" height="'+(i<3||(i>=45&&i<50)||i>=92?36:32)+'"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="390" height="160" viewBox="0 0 123 51" role="img" aria-label="Código EAN 13 '+code+'" style="display:block;width:100%;max-width:390px;margin:auto;background:white"><rect width="123" height="51" fill="white"/><g fill="black">'+bars+'</g><text x="61.5" y="46.8" text-anchor="middle" font-family="monospace" font-size="6" font-weight="bold" letter-spacing="1.1">'+code+'</text></svg>';
 }
 const generateButton=actions.querySelector('#nv24-generate');
 function provisionalCode(){
  // Placeholder only for a durable local record. Never print or publish this number.
  for(let tries=0;tries<20;tries++){
   const bytes=crypto.getRandomValues(new Uint32Array(2)),digits='29'+String(bytes[0]*1000+bytes[1]%1000).slice(-10).padStart(10,'0');
   let sum=0;for(let j=0;j<12;j++)sum+=Number(digits[j])*(j%2?3:1);
   const code=digits+String((10-sum%10)%10);
   if(!window.NAVARRO_NUEVOS_PRODUCTOS_V23?.contains(code)&&!queuedEntries().some(x=>x.code===code))return code;
  }
  throw Error('No se pudo preparar la referencia local. Escanea o escribe un código existente.');
 }
 function selectGenerated(code,temporary){
  localGenerated=temporary;generated=code;codeField.value=code;
  labelSvg=temporary?'':ean13Svg(code);
  preview.querySelector('#nv24-barcode-image').innerHTML=labelSvg;preview.hidden=temporary;
  codeField.dispatchEvent(new Event('input',{bubbles:true}));
  state.textContent=temporary?'Referencia local preparada. Windows asignará el código definitivo al sincronizar. No imprimas todavía.':'✓ Código único reservado para esta caja. Completa el producto y guarda.';
 }
 generateButton.addEventListener('click',async()=>{
  if(busy||!smart.valid())return;const reservationKey=smart.key();busy=true;form.inert=true;generateButton.disabled=true;save.disabled=true;
  try{
   if(bridgeUnavailable()){selectGenerated(provisionalCode(),true);return;}
   state.textContent='Reservando código en Windows…';
   try{
    const result=await request({action:'reserve'});if(reservationKey!==smart.key())throw Error('Cambió la caja.');
    if(!/^29\d{11}$/.test(result.code))throw Error('Windows no devolvió un código válido');
    selectGenerated(result.code,false);
   }catch(error){
    if(reservationKey!==smart.key()||!offlineError(error))throw error;
    selectGenerated(provisionalCode(),true);
   }
  }catch(error){state.textContent=error.message||'No fue posible reservar el código';}
  finally{busy=false;form.inert=false;generateButton.disabled=false;smart.refresh();smart.persist();}
 });
 codeField.addEventListener('input',()=>{if(codeField.value!==generated){preview.hidden=true;generated='';labelSvg='';localGenerated=false;}});
 preview.querySelector('#nv24-copy').addEventListener('click',async()=>{
  if(!generated||localGenerated)return;
  try{await navigator.clipboard.writeText(generated);state.textContent='✓ Código copiado';}
  catch{codeField.focus();codeField.select();state.textContent='Selecciona el código y utiliza Copiar.';}
 });
 preview.querySelector('#nv24-print').addEventListener('click',()=>{
  if(!generated||!labelSvg||localGenerated)return;
  const w=window.open('','_blank','width=450,height=370');
  if(!w){state.textContent='Permite las ventanas emergentes para imprimir la etiqueta.';return;}
  w.document.open();
  w.document.write('<!doctype html><html><head><title>Etiqueta NAVARRO '+generated+'</title><style>body{font-family:Arial;text-align:center;margin:12px}svg{width:90mm;max-width:100%}p{font-size:12px}@media print{@page{size:100mm 55mm;margin:3mm}}</style></head><body><strong>NAVARRO · CÓDIGO INTERNO</strong>'+labelSvg+'<p>Registrar en SIFO antes de vender</p></body></html>');
  w.document.close();w.focus();w.print();
 });


 /* V28 — fotografías recomendadas de Openverse (CC0 / dominio público).
    Openverse requiere internet. Se selecciona una foto y se convierte localmente
    a JPEG comprimido antes de usar el endpoint V25. Sin imágenes externas persistentes.
    NO modifica permisos de altas ni la política de publicación. */
 const nv28Search=mask.querySelector('#nv28-search');
 const nv28Gallery=mask.querySelector('#nv28-gallery');
 const nv28Camera=mask.querySelector('#nv28-camera');
 const nv28Results=mask.querySelector('#nv28-results');
 const nv28Info=mask.querySelector('#nv28-photo-message');
 const nv28Selected=mask.querySelector('#nv28-selected');
 let nv28Data='',nv28Source='',nv28SearchKey='',nv28Searching=false,nv28Seq=0;
 const pasteButton=mask.querySelector('#nv3310-paste-photo'),pasteBox=mask.querySelector('#nv3310-paste-box'),pasteField=mask.querySelector('#nv3310-paste-field');
 let pasteEpoch=0,pasteReading=false;
 const pasteHint='Mantén presionado aquí y toca Pegar';
 const rasterPhoto=type=>/^image\/(?:png|jpe?g|webp|avif|gif|bmp|heic|heif|tiff)$/i.test(type||'');
 function resetPaste(){++pasteEpoch;pasteReading=false;pasteButton.disabled=false;pasteBox.hidden=true;pasteField.textContent=pasteHint;}


 const nv28BrandNames=new Set(('cemex truper pretul foset hermex volteck fiero polimex calidra bajaj urrea dica surtek foy coflex igoto perdura fermany rotoplas makita bosch dewalt stanley philips dexter kley moen helvex rugo evans iusa argos kobrex tecnolite comex berel sika estwing milwaukee makita akron gesa catusa tuboplus durman genebre fleximatic resistol wd40').split(' '));
 const nv28Stop=new Set('a al articulo con de del el en foto fotografia imagen la las los marca modelo mod para pieza piezas por producto un una y'.split(' '));
 const nv28VariantsLex=[['pvc','cpvc','pex','ppr'],['blanco','negro','gris','rojo','verde','amarillo','azul','naranja','transparente','cafe'],['macho','hembra'],['roscado','soldable','pegable','compresion'],['recto','angular'],['satinado','brillante','mate'],['inoxidable','galvanizado','cobre','bronce','laton','aluminio'],['giro','vuelta'],['entrada','salida']];
 const nv28Plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const nv28Lex=s=>nv28Plain(s)
  .replace(/(\d)\s*(?:["″”]|´´|'')/g,'$1 pulg ')
  .replace(/\bpulgadas?\b|\bpulg\.?/g,'pulg')
  .replace(/\b(?:de\s+)?media(?=\s+pulg|\s+(?:dica|urrea|coflex|foset)\b|\s*$)/g,'1/2')
  .replace(/\btres\s+cuartos\b|\b3\s+cuartos\b/g,'3/4')
  .replace(/\bcuarto\s+de\s+vuelta\b/g,'1/4 vuelta')
  .replace(/\bmid\.?\b/g,'medio')
  .replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ')
  .replace(/(\d)\s*\/\s*(\d)/g,'$1/$2')
  .replace(/(\d),(\d)/g,'$1.$2').replace(/\b(?:jpeg|jpg|png|webp)\b/g,' ')
  .replace(/\b(centimetros?|milimetros?|metros?|litros?|mililitros?|kilogramos?)\b/g,w=>w.startsWith('centi')?'cm':w.startsWith('milim')?'mm':w.startsWith('milil')?'ml':w.startsWith('metr')?'m':w.startsWith('litr')?'l':'kg')
  .replace(/([0-9])\s*(mm|cm|ml|m|l|kg|g|pulg|v|w|hp|aw[g])\b/g,'$1 $2')
  .replace(/[^a-z0-9./]+/g,' ').trim().split(/\s+/).map(w=>w.replace(/^[./]+|[./]+$/g,'')).filter(Boolean);
 function nv28Model(raw){
  return nv28Plain(raw).trim().replace(/[^a-z0-9./_-]+/g,'').slice(0,30);
 }
 function nv28Commercial(raw){
  const code=String(raw||'').trim();if(!/^(?:\d{8}|\d{12,14})$/.test(code)||/^0+$/.test(code)||/^777700/.test(code)||/^2\d{12}$/.test(code)||/^2\d{11}$/.test(code))return '';
  let sum=0;for(let i=code.length-2,f=3;i>=0;i--,f=4-f)sum+=Number(code[i])*f;
  return (10-sum%10)%10===Number(code.at(-1))?code:'';
 }
 function nv28PhotoIdentity(rawName,rawCode){
  const value=String(rawName||'').normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\bEXTENCION\b/gi,'EXTENSIÓN').slice(0,200);
  const codes=[...new Set((value.match(/\b\d{8,14}\b/g)||[]).map(nv28Commercial).filter(Boolean))];
  const barcode=nv28Commercial(rawCode)||(codes.length===1?codes[0]:'');
  const name=value.replace(/(?:\b(?:c[oó]digo(?: de barras)?|ean|upc|gtin)\s*[:#-]?\s*)?\b\d{8,14}\b/gi,token=>{
   const code=/\d+$/.exec(token)?.[0]||'';
   return nv28Commercial(code)||/^777700\d{4}$|^2\d{11,12}$/.test(code)?' ':token;
  }).replace(/\s+/g,' ').trim();
  return {name,barcode};
 }
 function nv28Profile(rawName,rawBarcode,rawModel,rawBrand){
  const {name,barcode}=nv28PhotoIdentity(rawName,rawBarcode);
  const lex=nv28Lex(name), model=nv28Model(rawModel),
   brandText=nv28Lex(String(rawBrand||'').slice(0,35)).join(' '),
   brands=new Set(brandText?brandText.split(' '):lex.filter(w=>nv28BrandNames.has(w))),
   pins=new Set(lex.filter(w=>/^\d+(?:[./]\d+)?$/.test(w)||/(?=.*[a-z])(?=.*\d)/.test(w))),
   specs=nv28Specs(lex),
   words=[...new Set(lex.filter(w=>/^[a-z]{3,}$/.test(w)&&!nv28Stop.has(w)&&!brands.has(w)))];
  return {name,barcode,model,brands,pins,specs,words,lex};
 }
 // Treat the barcode as an extra term, not a quoted requirement on the image page.
 function nv28ExactQuery(p,includeBarcode=true){
  const name=p.name.slice(0,160);
  const model=p.model&&!nv28ContainsModel(name,p.model)?p.model.toUpperCase():'';
  const brand=[...p.brands].filter(b=>!p.lex.includes(b)).map(b=>b.toUpperCase()).join(' ');
  return [name,brand,model,includeBarcode?p.barcode:''].filter(Boolean).join(' ');
 }
 function nv28Specs(lex){
  const units=new Set(['mm','cm','ml','m','l','kg','g','pulg','v','w','hp','awg','grados']);
  const out={};
  for(let i=0;i<lex.length;i++){
   const w=lex[i];if(!/^\d+(?:[./]\d+)?$/.test(w))continue;
   let unit=units.has(lex[i+1])?lex[i+1]:w.includes('/')?'pulg':'';
   if(!unit)continue;let value=w;
   if(i>0&&w.includes('/')&&/^\d+$/.test(lex[i-1]))value=lex[i-1]+' '+w;
   if(i>1&&w.includes('/')&&lex[i-1]==='y'&&/^\d+$/.test(lex[i-2]))value=lex[i-2]+' '+w;
   (out[unit]??=new Set()).add(value);
  }
  return out;
 }
 function nv28ContainsModel(raw,model){
  if(!model)return false;
  const t=nv28Plain(raw).replace(/\.(?:jpe?g|png|webp)\b/g,' ');
  if(t.split(/[^a-z0-9./_-]+/).some(w=>w===model||w.replace(/[._/-]/g,'')===model.replace(/[._/-]/g,'')))return true;
  const parts=model.split(/[._/-]+/).filter(Boolean);if(parts.length<2)return false;
  return t.replace(/[^a-z0-9]+/g,' ').includes(' '+parts.join(' ')+' ')||(' '+t.replace(/[^a-z0-9]+/g,' ').trim()+' ').includes(' '+parts.join(' ')+' ');
 }
 function nv28Rank(p,profile){
  const labels=(Array.isArray(p.tags)?p.tags.map(x=>String(x?.name||'')):[]).slice(0,40);
  const title=String(p.title||'').slice(0,240), evidence=[title,...labels].join(' '),
   titleLex=nv28Lex(title), lex=nv28Lex(evidence), set=new Set(lex);
  const exactCode=!!profile.barcode&&(String(p.code||'')===profile.barcode||evidence.split(/\D+/).includes(profile.barcode));
  const exactModel=nv28ContainsModel(evidence,profile.model), knownBrand=profile.brands.size>0, brandMatch=knownBrand&&[...profile.brands].every(b=>set.has(b));
  if(knownBrand&&titleLex.some(b=>nv28BrandNames.has(b)&&!profile.brands.has(b)))return null;
  const specs=nv28Specs(titleLex);
  for(const [unit,needed] of Object.entries(profile.specs)){
   if(specs[unit]&&([...specs[unit]].some(v=>!needed.has(v))||[...needed].some(v=>!specs[unit].has(v))))return null;
   if(!specs[unit]&&!exactCode&&!exactModel)return null;
  }
  for(const group of nv28VariantsLex){
   const required=group.filter(t=>profile.lex.includes(t)), offered=group.filter(t=>titleLex.includes(t));
   if(required.length&&offered.some(t=>!required.includes(t)))return null;
  }
  // Explicit size/model tags can support a result, but do not override contradictions in the title.
  if(profile.model&&!exactCode&&!exactModel)return null;
  if(exactCode)return {points:300+(brandMatch?15:0),kind:'code'};
  if(knownBrand&&!brandMatch)return null;
  const core=profile.words.filter(w=>set.has(w)).length;
  const titleCore=profile.words.filter(w=>titleLex.includes(w)).length;
  if(exactModel&&brandMatch&&core>=Math.min(1,profile.words.length)){
   if([...profile.pins].some(p=>!set.has(p))&&Object.keys(profile.specs).length)return null;
   return {points:230+titleCore,kind:'model'};
  }
  if(exactModel&&!knownBrand&&titleCore>=2&&(!profile.pins.size||[...profile.pins].every(p=>set.has(p))))return {points:190+titleCore,kind:'detail'};
  if(!profile.words.length||core!==profile.words.length||titleCore<Math.min(2,profile.words.length))return null;
  if([...profile.pins].some(p=>!set.has(p)))return null;
  if(!knownBrand&&profile.words.length<2&&!profile.pins.size)return null;
  if(!profile.pins.size&&!Object.keys(profile.specs).length&&Object.keys(specs).length)return null;
  return {points:90+core*3+(brandMatch?18:0)+profile.pins.size*4,kind:'detail'};
 }
 
 // Only compare physical dimensions of real catalog photos. Leave model,
 // color, material, presentation and electrical ratings in the identity.
 const nv28SizeUnit={mm:['longitud',1],cm:['longitud',10],m:['longitud',1000],pulg:['longitud',25.4],ml:['volumen',1],l:['volumen',1000],g:['peso',1],kg:['peso',1000]};
 function nv28SizeProfile(lex){
  const base=[],sizes=[];
  const number=/^(?:\d+(?:\.\d+)?|\d+\/[1-9]\d*)$/;
  const fraction=/^\d+\/[1-9]\d*$/;
  const value=x=>{const [n,d]=x.split('/').map(Number);return d?n/d:n};
  for(let i=0;i<lex.length;i++){
   const word=lex[i];let n=number.test(word)?value(word):0, stop=i;
   if(n&&/^\d+$/.test(word)){
    if(lex[i+1]==='y'&&fraction.test(lex[i+2]||'')){n+=value(lex[i+2]);stop=i+2;}
    else if(fraction.test(lex[i+1]||'')){n+=value(lex[i+1]);stop=i+1;}
   }
   let unit=nv28SizeUnit[lex[stop+1]], hasUnit=!!unit;
   if(!unit&&n&&fraction.test(lex[stop]||'')&&!/^(?:vuelta|giro|vueltas|giros|grados?|hp|v|w|awg|amp|a|psi|calibre)$/.test(lex[stop+1]||'')&&
      !/^(?:vuelta|giro|paso|calibre|serie|modelo|rosca)$/.test(lex[i-1]||'')&&
      lex.some(w=>/^(?:llave|tubo|codo|niple|valvula|conexion|reduccion|adaptador|pija|abrazadera)$/.test(w)))unit=nv28SizeUnit.pulg;
   if(unit&&n>0&&Number.isFinite(n)){
    sizes.push({unit:unit[0],value:n*unit[1]});base.push('@'+unit[0]);i=stop+(hasUnit?1:0);continue;
   }
   if(!nv28Stop.has(word))base.push(word.replace(/^extencion$/,'extension'));
  }
  return {key:base.join(' '),sizes,core:base.filter(x=>/^[a-z]{3,}$/.test(x)).length};
 }
 function nv28FamilyRank(p,profile,target=nv28SizeProfile(profile.lex)){
  if(p.source!=='navarro'||target.core<2||!target.sizes.length||(profile.model&&!nv28ContainsModel(p.title,profile.model)))return null;
  const lex=nv28Lex(p.title);
  const other=nv28SizeProfile(lex);
  if(other.key!==target.key||other.sizes.length!==target.sizes.length||
     [...profile.brands].some(word=>!lex.includes(word)))return null;
  let distance=0;
  for(let i=0;i<target.sizes.length;i++){
   const a=target.sizes[i],b=other.sizes[i];if(a.unit!==b.unit)return null;
   distance+=Math.abs(Math.log(a.value/b.value));
  }
  return distance>.00001?{points:40+20/(1+distance),kind:'size'}:null;
 }
 const nv28PickRank=(p,profile)=>p?.kind==='size'?nv28FamilyRank(p,profile):nv28Rank(p,profile);

 const nv28Reason=p=>p.kind==='size'?'Catálogo NAVARRO · Otra medida':p.kind==='code'?'Código coincidente':p.kind==='model'?'Marca y modelo coinciden':'Nombre y detalles coinciden';
 function nv28SafeUrl(value){
  try{
   const u=new URL(String(value||''));
   if(u.protocol!=='https:'||u.username||u.password||u.port||u.hostname==='localhost'||u.hostname.endsWith('.local'))return '';
   if(/^(?:\d+\.){3}\d+$/.test(u.hostname)||u.hostname.includes(':'))return '';
   return u.href;
  }catch{return '';}
 }
 function nv28Notice(s){nv28Info.textContent=String(s||'');}
 function nv28Preview(data,source){
  nv28Data=data;nv28Source=source;
  nv28Selected.hidden=!data;
  const img=nv28Selected.querySelector('img');
  if(data){img.src=data;mask.querySelector('#nv28-selected-source').textContent=source||'Foto lista para guardar';}
  else{img.removeAttribute('src');mask.querySelector('#nv28-selected-source').textContent='';}
 }
 function nv28Reset(){
  resetPaste();++nv28Seq;photoPending=false;nv28Preview('','');nv28Results.replaceChildren();nv28Results.hidden=true;nv28LocalGrid.replaceChildren();nv28Local.hidden=true;
  nv28SearchKey='';nv28Searching=false;nv28Search.disabled=false;nv28Gallery.value='';nv28Camera.value='';
  nv28ModelField.value='';nv28BrandField.value='';nv28IdentityKey=nv28Key();nv28UpdateGoogle();
  nv28Notice('Foto opcional. Busca en Google, copia la imagen y pégala aquí.');
 }

 function nv28ChooseFile(input,source){
  const file=input.files?.[0];if(!file)return;resetPaste();return nv28PrepareBlob(file,source);
 }
 function nv28PrepareBlob(file,source){
  nv28Results.hidden=true;nv28Local.hidden=true;
  nv28Notice('Preparando fotografía...');
  const seq=++nv28Seq;photoPending=true;nv28Searching=false;
  return compress(file).then(photo=>{
   if(!photo||seq!==nv28Seq||mask.hidden)return;
   nv28Preview(photo,source);
   nv28Notice('✓ Fotografía lista. Se guardará junto con el producto.');
  }).catch(e=>{if(seq===nv28Seq)nv28Notice('No se pudo preparar la foto: '+e.message)}).finally(()=>{if(seq===nv28Seq){photoPending=false;smart.persist()}});
 }
 // Read only on a user click. A native paste target covers iOS/Safari clipboard permissions.
 function pasteAllowed(){return !mask.hidden&&!busy&&!photoPending&&smart.valid()&&(!mask.dataset.altaStep||mask.dataset.altaStep==='photo');}
 function pasteSnapshot(){return [smart.key(),nv28Key(),nv28Seq,pasteEpoch].join('|');}
 function fallbackPaste(message){if(!pasteAllowed())return;pasteBox.hidden=false;pasteField.textContent=pasteHint;pasteField.focus();try{pasteField.scrollIntoView({block:'nearest'})}catch{}nv28Notice(message);}
 async function acceptPaste(file,snapshot=pasteSnapshot()){
  if(!pasteAllowed()||snapshot!==pasteSnapshot())return;
  if(!rasterPhoto(file?.type)||!file.size){fallbackPaste('Copia la imagen, no el enlace, y vuelve a pegar.');return;}
  if(file.size>8*1024*1024){fallbackPaste('La imagen supera 8 MB. Copia una imagen de menor tamaño o usa Galería.');return;}
  resetPaste();await nv28PrepareBlob(file,'Imagen copiada · verifica que corresponda al producto');
 }
 function pastedDataImage(raw){
  // Only local clipboard bytes; never import a remote URL or insert pasted HTML.
  if(typeof raw!=='string'||raw.length>12*1024*1024)return null;
  const m=raw.match(/data:(image\/(?:png|jpeg|webp|avif|gif|bmp));base64,([A-Za-z0-9+/=]+)/i);
  if(!m||m[2].length>11200000)return null;
  try{const value=atob(m[2]);if(value.length>8*1024*1024)return null;return new Blob([Uint8Array.from(value,c=>c.charCodeAt(0))],{type:m[1]});}catch{return null;}
 }
 pasteButton.addEventListener('click',async()=>{
  if(!pasteAllowed()||pasteReading)return;
  const epoch=++pasteEpoch,snapshot=pasteSnapshot();pasteReading=true;pasteButton.disabled=true;
  try{
   if(!navigator.clipboard?.read)throw Error('Usa pegado nativo');
   const items=await navigator.clipboard.read();
   if(snapshot!==pasteSnapshot()||!pasteAllowed())return;
   for(const item of items){const type=item.types.find(rasterPhoto);if(!type)continue;const blob=await item.getType(type);await acceptPaste(blob,snapshot);return;}
   fallbackPaste('No se encontró una imagen copiada. En Google elige Copiar imagen, no Copiar enlace.');
  }catch{if(snapshot===pasteSnapshot())fallbackPaste('Mantén presionado el recuadro y toca Pegar. Permite pegar si el iPhone lo solicita.');}
  finally{if(epoch===pasteEpoch){pasteReading=false;pasteButton.disabled=false;}}
 });
 pasteField.addEventListener('paste',e=>{
  e.preventDefault();e.stopPropagation();if(!pasteAllowed())return;
  const data=e.clipboardData;
  const blob=[...data?.items||[]].find(i=>i.kind==='file'&&rasterPhoto(i.type))?.getAsFile()||[...data?.files||[]].find(i=>rasterPhoto(i.type))||pastedDataImage(data?.getData('text/html'))||pastedDataImage(data?.getData('text/plain'));
  pasteField.textContent=pasteHint;
  if(blob)void acceptPaste(blob);else fallbackPaste('No es una imagen. Mantén presionada la foto en Google y elige Copiar imagen.');
 });
 // Do not let accidental typing or pasted markup become part of the form.
 pasteField.addEventListener('input',()=>{pasteField.textContent=pasteHint;});
 mask.querySelector('#nv28-camera-button').addEventListener('click',()=>nv28Camera.click());
 mask.querySelector('#nv28-gallery-button').addEventListener('click',()=>nv28Gallery.click());
 nv28Camera.addEventListener('change',()=>nv28ChooseFile(nv28Camera,'Tomada con la cámara'));
 nv28Gallery.addEventListener('change',()=>nv28ChooseFile(nv28Gallery,'Seleccionada de la galería'));
 mask.querySelector('#nv28-clear').addEventListener('click',()=>{
  resetPaste();++nv28Seq;photoPending=false;nv28Searching=false;nv28Preview('','');nv28Gallery.value='';nv28Camera.value='';smart.persist();
  nv28Notice('Foto descartada; puedes elegir otra o continuar sin foto.');
 });
 async function nv28FromWeb(url){
  const source=nv28SafeUrl(url);if(!source)throw Error('Dirección de imagen no válida');
  const image=new Image();
  image.crossOrigin='anonymous';image.referrerPolicy='no-referrer';
  await new Promise((ok,fail)=>{
   const timer=setTimeout(()=>{image.onload=null;image.onerror=null;fail(Error('La imagen tardó demasiado'))},12000);
   image.onload=()=>{clearTimeout(timer);ok();};
   image.onerror=()=>{clearTimeout(timer);fail(Error('La imagen no permite guardarse desde esta web'))};
   image.src=source;
  });
  const w=image.naturalWidth,h=image.naturalHeight;
  if(!w||!h||w>12000||h>12000||w*h>32000000)throw Error('Imagen demasiado grande o inválida');
  const scale=Math.min(1,430/Math.max(w,h));
  const canvas=document.createElement('canvas');
  canvas.width=430;canvas.height=430;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw Error('No está disponible el editor de imágenes');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,(430-w*scale)/2,(430-h*scale)/2,w*scale,h*scale);
  for(const quality of [.78,.65,.5,.38,.28]){
   const jpeg=canvas.toDataURL('image/jpeg',quality);
   if(jpeg.length<=70000)return jpeg;
  }
  throw Error('No fue posible comprimir la imagen');
 }

 function nv28Tile(p){
  const a=window.NAVARRO_ATLAS;
  if(p.source!=='navarro'||!Number.isInteger(p.atlasIndex)||!a||!Number.isInteger(a.columns)||!Number.isInteger(a.rows)||!Number.isInteger(a.size)||
     p.atlasIndex<0||p.atlasIndex>=a.rows*a.columns||!p.atlasName||a.files?.[p.atlasName]!==p.atlasIndex)return null;
  return {a,x:p.atlasIndex%a.columns,y:Math.floor(p.atlasIndex/a.columns)};
 }
 function nv28Thumb(p,onFailure){
  const tile=nv28Tile(p);
  if(tile){
   const sprite=document.createElement('span'),px=88;
   sprite.className='product-sprite';sprite.setAttribute('role','img');sprite.setAttribute('aria-label',p.title);
   sprite.style.cssText='display:block;width:'+px+'px;height:'+px+'px;max-width:100%;margin:0 auto;background-size:'+tile.a.columns*px+'px '+tile.a.rows*px+'px;background-position:-'+tile.x*px+'px -'+tile.y*px+'px;background-repeat:no-repeat';
   return sprite;
  }
  const image=document.createElement('img');image.alt=p.title;image.loading='lazy';image.referrerPolicy='no-referrer';image.onerror=onFailure;
  image.src=nv28SafeUrl(p.thumbnail)||nv28SafeUrl(p.url);return image;
 }
 let nv28AtlasImage;
 async function nv28CutAtlas(p){
  const tile=nv28Tile(p);if(!tile)throw Error('Foto del catálogo no disponible.');
  if(!nv28AtlasImage){
   nv28AtlasImage=(async()=>{
    const probe=document.createElement('span');probe.className='product-sprite';probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none';
    document.body.append(probe);
    let url;try{url=getComputedStyle(probe).backgroundImage.match(/^url\(["']?(data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+)["']?\)$/i)?.[1];}finally{probe.remove();}
    if(!url)throw Error('No se pudo leer la foto del catálogo.');
    const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});return image;
   })().catch(error=>{nv28AtlasImage=null;throw error;});
  }
  const image=await nv28AtlasImage, size=tile.a.size, x=tile.x*size,y=tile.y*size;
  if(!size||x+size>image.naturalWidth||y+size>image.naturalHeight)throw Error('La foto no coincide con el mosaico del catálogo.');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('No se pudo preparar la foto.');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.drawImage(image,x,y,size,size,0,0,size,size);
  return canvas.toDataURL('image/jpeg',.8);
 }

 async function nv28Pick(p){
  if(busy)return;
  const remote=[p.thumbnail,p.url].map(nv28SafeUrl).filter(Boolean);
  if(!remote.length)return nv28Notice('No hay una fotografía válida. Elige cámara o galería.');
  if(p.searchKey!==nv28Key()||!nv28PickRank(p,nv28Current()))return nv28Notice('Cambiaron los datos. Vuelve a buscar la foto de este producto.');
  if(!confirm((p.kind==='size'?'Esta es una foto de otra medida. ¿Usarla como referencia para tu producto?':'¿La foto coincide con el modelo, medida y presentación del producto?')+'\n\n'+String(p.title||'').slice(0,100)))return;
  nv28Notice('Preparando la foto seleccionada...');const seq=++nv28Seq;photoPending=true;nv28Searching=false;
  for(const u of remote){
   try{
    const jpeg=p.atlasName?await nv28CutAtlas(p):await nv28FromWeb(u);if(seq!==nv28Seq||mask.hidden)return;
    if(p.searchKey!==nv28Key()){photoPending=false;return nv28Notice('Cambiaron los datos. Vuelve a buscar la foto.');}
    nv28Preview(jpeg,(p.source==='navarro'?(p.kind==='size'?'Catálogo NAVARRO · Otra medida · ':'Catálogo NAVARRO · ')+p.code:p.source==='commons'?'Wikimedia Commons':'Openverse')+' · '+String(p.title||'Imagen libre').slice(0,80)+' · '+String(p.license||'').toUpperCase());
    nv28Results.hidden=true;
    nv28Notice('✓ Fotografía recomendada seleccionada. Comprueba que coincida con tu producto antes de guardar.');photoPending=false;smart.persist();
    return;
   }catch(_){}
  }
  if(seq===nv28Seq){photoPending=false;nv28Notice('La fuente no permite importar esta imagen al iPhone. Prueba otra recomendación o usa Tomar foto / Galería.')}
 }
 function nv28RenderPhotos(list){
  nv28Results.replaceChildren();nv28Results.hidden=!list.length;
  for(const p of list){
   const card=document.createElement('button');card.type='button';card.className='nv28-option';
   const thumb=document.createElement('img');thumb.alt='Posible foto: '+String(p.title||'Producto');
   thumb.loading='lazy';thumb.referrerPolicy='no-referrer';thumb.onerror=()=>card.remove();thumb.src=nv28SafeUrl(p.thumbnail)||nv28SafeUrl(p.url);
   card.appendChild(thumb);
   const label=document.createElement('span');
   label.textContent=(nv28Reason(p)+' · ')+
    String(p.title||'Fotografía sin título').slice(0,75)+' · '+String(p.license||'').toUpperCase();
   card.appendChild(label);card.addEventListener('click',()=>nv28Pick(p));nv28Results.appendChild(card);
  }
 }


 /* Respaldo confiable con fotos publicadas anteriormente por NAVARRO.
    Solo se reutilizan si la caja confirma que representan el mismo producto. */
 const nv28Local=document.createElement('section');
 nv28Local.id='nv28-fotos-similares';nv28Local.hidden=true;
 nv28Local.style.cssText='grid-column:1/-1;margin:10px 0;padding-top:8px;border-top:1px solid #d2e1d8';
 nv28Local.innerHTML='<h4 style="font:800 13px system-ui;margin:4px 0">📦 Coincidencias en el catálogo NAVARRO</h4><p class="nv28-note">Primero las coincidencias exactas. Las fotos de otra medida van identificadas como referencia.</p><div id="nv28-local-grid" class="nv28-grid"></div>';
 nv28Results.insertAdjacentElement('afterend',nv28Local);
 const nv28LocalGrid=nv28Local.querySelector('#nv28-local-grid');

 const nv28BrandField=mask.querySelector('#nv28-brand'),nv28ModelField=mask.querySelector('#nv28-model');
 for(const field of [nv28BrandField,nv28ModelField])field.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();}
 });
 const nv28Current=()=>nv28Profile(form.elements.name.value.trim(),codeField.value,nv28ModelField.value,nv28BrandField.value);
 const nv28Key=()=>JSON.stringify([String(codeField.value||'').trim(),nv28Lex(form.elements.name.value).join(' '),nv28Model(nv28ModelField.value),nv28Lex(nv28BrandField.value).join(' ')]);
 const nv28ExternalLink=document.createElement('a');
 nv28ExternalLink.id='nv28-google';nv28ExternalLink.target='_blank';nv28ExternalLink.rel='noopener noreferrer';
 nv28ExternalLink.textContent='🔎 Buscar foto del producto en Google';
 nv28ExternalLink.style.cssText='display:block;box-sizing:border-box;flex:1 1 100%;min-height:48px;padding:13px 11px;background:#176a45;color:white;border:1px solid #176a45;border-radius:10px;font:800 15px/1.3 system-ui;text-decoration:none;text-align:center';
 mask.querySelector('.nv28-actions').prepend(nv28ExternalLink);
 const nv28NameLink=document.createElement('a');
 nv28NameLink.target='_blank';nv28NameLink.rel='noopener noreferrer';
 nv28NameLink.textContent='Buscar solo por nombre';
 nv28NameLink.style.cssText='font:750 13px system-ui;color:#14543a;text-decoration:underline;display:block;margin-top:8px';
 nv28Local.insertAdjacentElement('afterend',nv28NameLink);
 const nv28GoogleNote=document.createElement('p');nv28GoogleNote.className='nv28-note';
 nv28GoogleNote.textContent='Si tienes permiso para usar la foto exacta, mantén presionada la imagen en Google, elige Copiar imagen y vuelve aquí a Pegar imagen copiada.';
 nv28NameLink.insertAdjacentElement('afterend',nv28GoogleNote);
 function nv28UpdateGoogle(){
  const p=nv28Current();
  const ready=nv28ExactQuery(p).length>=3;
  nv28ExternalLink.hidden=false;nv28GoogleNote.hidden=!ready;
  nv28NameLink.hidden=!p.barcode||nv28ExactQuery(p,false).length<3;
  nv28ExternalLink.setAttribute('aria-disabled',String(!ready));
  if(ready)nv28ExternalLink.href=nv28GoogleUrl(p);else nv28ExternalLink.removeAttribute('href');
  nv28NameLink.href=nv28GoogleUrl(p,false);
 }
 function nv28Sort(list,p,key=nv28Key()) {
  const used=new Set();
  return list.map(x=>{const rank=nv28Rank(x,p);return rank&&{...x,score:rank.points,kind:rank.kind,searchKey:key};})
   .filter(Boolean).sort((a,b)=>b.score-a.score).filter(x=>{
    const u=nv28SafeUrl(x.url)||nv28SafeUrl(x.thumbnail);
    if(!u||used.has(u))return false;used.add(u);return true;
   });
 }

 function nv28ExistingPhotos(profile,exclude=[],key=nv28Key()){
  const db=Array.isArray(window.NAVARRO_DB)?window.NAVARRO_DB:[];
  const pics=window.NAVARRO_FOTOS_PAGINA||{};
  const featured=new Map((window.NAVARRO_DESTACADOS||[]).map(x=>[String(x.id||''),String(x.img||'')]));
  const published=window.NAVARRO_PUBLICOS_V25?.listar?.()||[];
  const out=[],skip=new Set(exclude), usedCodes=new Set();
  const add=(code,title,path,tile={})=>{
   if(!/^\d{5,30}$/.test(code)||!title||usedCodes.has(code))return;
   const url=new URL(path,location.href);
   if(url.origin!==location.origin||skip.has(url.href))return;
   usedCodes.add(code);out.push({source:'navarro',code,title,url:url.href,thumbnail:url.href,license:'fotografía del catálogo',...tile});
  };
  for(const row of published){
   if(typeof row?.photo!=='string'||!/^\.\/altas-publicas-v25\/img\/[a-f0-9-]+\.jpg$/i.test(row.photo))continue;
   add(String(row.code||row.id||''),String(row.name||''),row.photo);
  }
  for(const row of db){
   if(!Array.isArray(row))continue;
   const code=String(row[0]),name=String(row[1]||''),a=window.NAVARRO_ATLAS;
   const image=String(pics[code]||window.NAVARRO_FOTOS_PLOMERIA_V47?.[code]||a?.byCode?.[code]||featured.get(code)||'');
   if(!/^[A-Za-z0-9_.-]+\.(?:jpe?g|png|webp)$/i.test(image))continue;
   const atlasIndex=a?.files?.[image];
   add(code,name,'./assets/'+image,Number.isInteger(atlasIndex)?{atlasName:image,atlasIndex}:{});
  }
  const exact=nv28Sort(out,profile,key).slice(0,4);
  const seen=new Set(exact.map(x=>x.url));
  const target=nv28SizeProfile(profile.lex);
  const refs=out.map(p=>{const rank=nv28FamilyRank(p,profile,target);return rank&&{...p,score:rank.points,kind:rank.kind,searchKey:key}})
   .filter(Boolean).sort((a,b)=>b.score-a.score).filter(p=>!seen.has(p.url)&&!!seen.add(p.url)).slice(0,3);
  return [...exact,...refs];
 }
 function nv28ShowLocal(profile){
  const list=nv28ExistingPhotos(profile);
  nv28LocalGrid.replaceChildren();nv28Local.hidden=!list.length;
  for(const p of list){
   const card=document.createElement('button');card.type='button';card.className='nv28-option';
   const picture=nv28Thumb(p,()=>card.remove());
   const title=document.createElement('span');
   title.textContent=nv28Reason(p)+' · '+p.title.slice(0,85)+' · '+p.code;
   card.append(picture,title);card.addEventListener('click',()=>nv28Pick(p));nv28LocalGrid.appendChild(card);
  }
  return list.length;
 }
 function nv28Queries(p){
  const name=p.name.slice(0,110);
  const brand=[...p.brands].filter(b=>!p.lex.includes(b)).join(' ');
  const detailed=[p.model,brand,name].filter(Boolean).join(' ');
  return [...new Set([p.barcode,detailed].filter(q=>q.length>=3))];
 }
 nv28UpdateGoogle();
 for(const link of [nv28ExternalLink,nv28NameLink])link.addEventListener('click',event=>{
  nv28UpdateGoogle();if(link.hidden||!link.hasAttribute('href')){event.preventDefault();status('Escribe el nombre o código comercial antes de buscar la foto.');return;}
  if(!smart.persist()){event.preventDefault();nv28Notice('No se pudo conservar el borrador. Vuelve a intentar antes de abrir Google.');}
 });

 async function nv28SearchOpenverse(term){
  const query=new URL('https://api.openverse.org/v1/images/');
  query.searchParams.set('q',term);
  query.searchParams.set('license','cc0,pdm');
  query.searchParams.set('page_size','20');
  const r=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(query.href,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7200)});
  if(!r.ok)throw Error('Openverse: '+r.status);
  const json=await r.json();if(!Array.isArray(json.results))throw Error('Respuesta inválida de Openverse');
  return json.results;
 }

 /* Fuente alternativa cuando Openverse no encuentra resultados o se desconecta.
    Solo se aceptan archivos de Wikimedia Commons marcados CC0/dominio público. */
 async function nv28Commons(name){
  const u=new URL('https://commons.wikimedia.org/w/api.php');
  for(const [k,v] of Object.entries({
   action:'query',format:'json',formatversion:'2',generator:'search',
   gsrsearch:String(name).slice(0,90),gsrnamespace:'6',gsrlimit:'20',
   prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'400',origin:'*'
  }))u.searchParams.set(k,v);
  const res=await window.NAVARRO_PUENTE_TRANSPORTE_V3104.fetch(u.href,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9500)});
  if(!res.ok)throw Error('Wikimedia Commons no respondió');
  const json=await res.json(),pages=Array.isArray(json?.query?.pages)?json.query.pages:[];
  return pages.map(page=>{
   const item=page.imageinfo?.[0];if(!item)return null;
   const file=String(page.title||'').replace(/^File:/i,'');
   if(!/\.(?:jpe?g|png|webp)$/i.test(file))return null;
   const meta=item.extmetadata||{};
   const terms=String(meta.LicenseShortName?.value||meta.UsageTerms?.value||'');
   const license=/\bcc0\b/i.test(terms)?'cc0':
    /\bpublic\s+domain\b|\bPD(?:[-\s]|$)/i.test(terms)?'pdm':'';
   if(!license)return null;
   return {source:'commons',title:file,license,url:item.url,thumbnail:item.thumburl||item.url,tags:[]};
  }).filter(Boolean);
 }

 function nv28UsableWebPhoto(p){
  return p&&['cc0','pdm'].includes(String(p.license||'').toLowerCase())&&p.mature!==true&&
   (nv28SafeUrl(p.thumbnail)||nv28SafeUrl(p.url));
 }
 // The linked product card reuses the very same match and license rules as Alta.
 const nv28CardProfile=(name,code)=>nv28Profile(String(name||'').slice(0,160),String(code||''),'','');
 function nv28GoogleUrl(profile,includeBarcode=true){
  const u=new URL('https://www.google.com/search');u.searchParams.set('tbm','isch');u.searchParams.set('q',nv28ExactQuery(profile,includeBarcode));
  return u.href;
 }
 window.NAVARRO_RECOMENDAR_FOTO_V1=Object.freeze({
  google:(name,code)=>nv28GoogleUrl(nv28CardProfile(name,code)),
  googleByName:(name,code)=>nv28GoogleUrl(nv28CardProfile(name,code),false),
  thumbnail:nv28Thumb,
  async search(name,code,show,exclude=[]){
   const p=nv28CardProfile(name,code);const key='tarjeta:'+String(code)+'|'+p.name;
   const label=items=>items.map(x=>({...x,reason:nv28Reason(x)}));
   const local=nv28ExistingPhotos(p,exclude,key);
   show(label(local));
   const attempts=await Promise.allSettled(nv28Queries(p).flatMap(q=>[nv28SearchOpenverse(q),nv28Commons(q)]));
   const web=nv28Sort(attempts.filter(r=>r.status==='fulfilled').flatMap(r=>r.value)
    .filter(x=>nv28UsableWebPhoto(x)&&!exclude.includes(x.url)&&!exclude.includes(x.thumbnail)),p,key).slice(0,5);
   const seen=new Set(),refs=local.filter(x=>x.kind==='size');
   const first=[...local.filter(x=>x.kind!=='size'),...web].filter(x=>{
    const url=nv28SafeUrl(x.url)||nv28SafeUrl(x.thumbnail);return !!url&&!seen.has(url)&&!!seen.add(url);
   }).slice(0,7-refs.length);
   show(label([...first,...refs.filter(x=>!seen.has(x.url)||!first.some(p=>p.url===x.url))]));
  },
  async prepare(p,name,code){
   const current=nv28CardProfile(name,code);
   if(!p||p.searchKey!=='tarjeta:'+String(code)+'|'+current.name||!nv28PickRank(p,current))throw Error('La foto no coincide con la ficha.');
   if(p.source!=='navarro'&&!nv28UsableWebPhoto(p))throw Error('El permiso de uso no se confirmó.');
   if(p.atlasName)return nv28CutAtlas(p);
   let last;
   for(const source of [...new Set([p.url,p.thumbnail].map(nv28SafeUrl).filter(Boolean))]){
    if(p.source==='navarro'&&new URL(source).origin!==location.origin)continue;
    try{return await nv28FromWeb(source)}catch(e){last=e}
   }
   throw last||Error('No se pudo abrir la fotografía');
  }
 });
 let nv28IdentityKey=nv28Key();
 for(const input of [form.elements.name,codeField,nv28BrandField,nv28ModelField]){
  input.addEventListener('input',()=>{
   nv28UpdateGoogle();
   const k=nv28Key();if(k===nv28IdentityKey)return;
   nv28IdentityKey=k;
   if(nv28Searching){++nv28Seq;nv28Searching=false;}
   nv28SearchKey='';nv28Results.replaceChildren();nv28LocalGrid.replaceChildren();
   nv28Results.hidden=true;nv28Local.hidden=true;
   if(nv28Data&&/^(?:Catálogo NAVARRO|Wikimedia Commons|Openverse)/.test(nv28Source)){
    nv28Preview('','');nv28Notice('Cambiaron los datos. Vuelve a elegir la foto.');smart.persist();
   }
  });
 }
 async function nv28FindImages(){
  if(photoPending||busy)return;
  const profile=nv28Current(),key=nv28Key();
  if(profile.name.length<3&&!profile.barcode&&!profile.model)return nv28Notice('Escribe el nombre o la clave del producto.');
  if(nv28Searching&&key===nv28SearchKey)return;
  nv28SearchKey=key;nv28IdentityKey=key;
  const seq=++nv28Seq;nv28Searching=true;
  let localCount=0;
  try{localCount=nv28ShowLocal(profile);}catch(_){nv28Local.hidden=true;}
  nv28UpdateGoogle();
  nv28Results.hidden=true;nv28Results.replaceChildren();
  nv28Notice((localCount?'Ya hay coincidencias en NAVARRO. ':'')+'Buscando en fuentes de uso libre…');
  const queries=nv28Queries(profile);
  const attempts=await Promise.allSettled(queries.flatMap(q=>[nv28SearchOpenverse(q),nv28Commons(q)]));
  if(seq!==nv28Seq||mask.hidden)return;
  if(key!==nv28Key()){nv28Searching=false;return;}
  const rows=attempts.filter(r=>r.status==='fulfilled').flatMap(r=>r.value);
  const found=nv28Sort(rows.filter(nv28UsableWebPhoto),profile).slice(0,5);
  if(found.length)nv28RenderPhotos(found);
  if(found.length||localCount)
   nv28Notice('Revisa marca, medida, modelo y presentación antes de elegir. No se guarda nada hasta confirmar.');
  else if(attempts.length&&attempts.every(r=>r.status==='rejected'))
   nv28Notice('No pudimos consultar las fuentes. Prueba Google Imágenes, cámara o galería.');
  else nv28Notice('No encontramos una foto que coincida con los datos. No te mostramos productos parecidos. Prueba Google Imágenes, cámara o galería.');
  nv28Searching=false;
 }
 nv28Search.addEventListener('click',nv28FindImages);

 form.addEventListener('reset',()=>{
  nv28Reset();
 });

 const status=message=>{state.textContent=message||'';};
 function visible(){button.hidden=!smart.key();if(!mask.hidden&&!busy&&!smart.valid()){mask.hidden=true;resetForm();smart.closed()}}
 function close(preserve=true){if(busy)return;if(preserve!==false)smart.persist();mask.hidden=true;resetForm();smart.closed();status('');}
 async function compress(file){
  if(!file)return '';
  if(file.size>8*1024*1024)throw Error('La fotografía es demasiado grande. Usa una imagen menor a 8 MB.');
  const objectUrl=URL.createObjectURL(file);
  try{
   const img=new Image();
   await new Promise((resolve,reject)=>{let done=false;const finish=(e)=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;e?reject(e):resolve()};const timer=setTimeout(()=>finish(Error('La foto tardó demasiado. Puedes omitirla y guardar el producto.')),12000);img.onload=()=>finish();img.onerror=()=>finish(Error('No se pudo leer la fotografía. Puedes omitirla.'));img.src=objectUrl;});
   const scale=Math.min(1,430/Math.max(img.naturalWidth||1,img.naturalHeight||1));
   const canvas=document.createElement('canvas');
   canvas.width=430;canvas.height=430;
   const context=canvas.getContext('2d');
   context.fillStyle='#ffffff';context.fillRect(0,0,canvas.width,canvas.height);
   const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));context.drawImage(img,(430-w)/2,(430-h)/2,w,h);
   for(const quality of [.75,.60,.45,.32]){
    const result=canvas.toDataURL('image/jpeg',quality);
    if(result.length<=70000)return result;
   }
   throw Error('La fotografía sigue siendo demasiado grande. Prueba otra más ligera.');
  }finally{URL.revokeObjectURL(objectUrl);}
 }
 function load(){
  if(loadPromise)return loadPromise;
  if(!authorized())return Promise.resolve(false);
  const key=smart.key(),generation=mutation;lastAttempt=Date.now();loading=true;
  loadPromise=(async()=>{
   try{
    let cursor=null,rows=[],pages=0;const seen=new Set();
    do{
     if(cursor!==null&&cursor!==undefined){const k=String(cursor);if(seen.has(k))throw Error('Windows repitió una página.');seen.add(k);}
     if(generation!==mutation||key!==smart.key())return false;
     const result=await request({action:'list',cursor});
     if(key!==smart.key())throw Error('Cambió la caja.');
     if(!Array.isArray(result.rows))throw Error('Lista de productos inválida.');
     rows.push(...result.rows);cursor=result.cursor;
     if(++pages>35)throw Error('Demasiados productos.');
    }while(cursor!==null&&cursor!==undefined);
    if(generation!==mutation||key!==smart.key())return false; // No aplicar una lectura que comenzó antes de registrar un producto.
    const store=window.NAVARRO_NUEVOS_PRODUCTOS_V23;
    if(!store)throw Error('Catálogo todavía no disponible.');
    const signature=JSON.stringify(rows);
    if(signature!==lastSnapshot||key!==lastSnapshotKey||rows.some(r=>!store.get(String(r.code)))) {
     // No reconstruir catálogo/carrito mientras se escribe una ficha nueva.
     if(!mask.hidden&&(busy||smart.typing()))return false;
     store.apply(rows);lastSnapshot=signature;lastSnapshotKey=key;
    }
    lastSuccess=Date.now();failures=0;return true;
   }catch(e){failures=Math.min(failures+1,4);return false}
  })().finally(()=>{loading=false;loadPromise=null});
  return loadPromise;
 }
 function refreshIfNeeded(force=false){
  if(loadPromise)return loadPromise;
  if(!authorized())return Promise.resolve(false);
  const now=Date.now();
  if(force===true){
   if(lastForced&&now-lastForced<1200)return Promise.resolve(false);
   lastForced=now;return load();
  }
  if(busy||(!mask.hidden&&(smart.typing()||photoPending)))return Promise.resolve(false);
  const interval=mask.hidden?5000:15000;
  if(now-lastAttempt<Math.min(60000,interval*Math.pow(2,failures)))return Promise.resolve(false);
  return load();
 }
 function resetForm(){form.reset();delete form.elements.cat.dataset.categoryManual;delete form.elements.cat.dataset.categoryAuto;photoPending=false;generated='';labelSvg='';localGenerated=false;preview.hidden=true;}
 const smart=window.NAVARRO_ALTAS_V3082.mount({form,mask,state,save,button,codeField,close,resetForm,busy:()=>busy,key:altaKey,
  photo:()=>({data:nv28Data,source:nv28Source,generated,localGenerated}),restorePhoto:x=>{if(x.data)nv28Preview(x.data,x.source);if(x.generated===codeField.value&&/^29\d{11}$/.test(x.generated)){try{generated=x.generated;localGenerated=x.localGenerated===true;labelSvg=localGenerated?'':ean13Svg(generated);preview.querySelector('#nv24-barcode-image').innerHTML=labelSvg;preview.hidden=localGenerated}catch{}}},
  invalidatePhoto:()=>{resetPaste();++nv28Seq;photoPending=false;nv28Searching=false;nv28SearchKey='';nv28Results.hidden=true;nv28Local.hidden=true;if(nv28Data){nv28Preview('','');nv28Gallery.value='';nv28Camera.value='';nv28Notice('Cambió el nombre: vuelve a elegir la fotografía para verificar que corresponda.')}},
  barcode:ean13Svg});


 // Alta móvil: seis pantallas sobre el mismo formulario y persistencia oficial.
 const mobileAlta=()=>matchMedia('(max-width:760px), (pointer:coarse)').matches;
 const fields=form.elements,codeLabel=codeField.closest('label'),codeInfo=codeLabel.nextElementSibling;
 const nameLabel=fields.name.closest('label'),priceLabel=fields.price.closest('label'),stockLabel=fields.stock.closest('label');
 const normalizeName=raw=>String(raw||'').trim().replace(/\s+/g,' ').toLocaleUpperCase('es-MX');
 const uppercaseName=()=>{const f=fields.name,v=f.value,u=v.toLocaleUpperCase('es-MX');if(v===u)return;const start=f.selectionStart,end=f.selectionEnd;f.value=u;if(start!==null&&end!==null)try{f.setSelectionRange(v.slice(0,start).toLocaleUpperCase('es-MX').length,v.slice(0,end).toLocaleUpperCase('es-MX').length)}catch{}};
 fields.name.setAttribute('autocapitalize','characters');
 fields.name.addEventListener('input',e=>{if(!e.isComposing)uppercaseName()},true);
 fields.name.addEventListener('compositionend',uppercaseName);
 fields.name.addEventListener('blur',uppercaseName);

 // Consulta de posibles duplicados: solo orienta; jamás cambia un dato, registra
 // un producto ni sustituye las comprobaciones exactas de código del alta.
 // Conserva medidas/modelos en la identidad y separa otra medida de una coincidencia.
 const dupeOldMatches=nameLabel.nextElementSibling;
 dupeOldMatches.classList.add('nv3316-alta-matches-old');
 const dupeBox=document.createElement('details');dupeBox.id='nv3316-alta-coincidencias';dupeBox.className='nv23-wide';dupeBox.hidden=true;
 const dupeTitle=document.createElement('summary'),dupeRows=document.createElement('div'),dupeNote=document.createElement('p');
 dupeNote.textContent='Comprueba código, marca, medida y unidad. Si es otro artículo, puedes continuar normalmente.';
 dupeBox.append(dupeTitle,dupeRows,dupeNote);dupeOldMatches.after(dupeBox);
 const dupeStyle=document.createElement('style');dupeStyle.textContent=[
 '#nv23-mask .nv3316-alta-matches-old{display:none!important}',
 '#nv23-mask #nv3316-alta-coincidencias[hidden]{display:none!important}',
 '#nv23-mask #nv3316-alta-coincidencias{grid-column:1/-1;border:1px solid #e6d19d;background:#fffbef;color:#684b19;border-radius:12px;padding:10px 12px;overflow-wrap:anywhere}',
 '#nv23-mask[data-alta-step]:not([data-alta-step="code"]) #nv23-form>#nv3316-alta-coincidencias:not([hidden]){display:block!important;grid-column:1/-1}',
 '#nv3316-alta-coincidencias summary{font:800 14px/1.35 system-ui;cursor:pointer}',
 '#nv3316-alta-coincidencias .nv3316-match{padding:8px 0;border-top:1px solid #e6d19d;display:grid;gap:3px}',
 '#nv3316-alta-coincidencias .nv3316-match:first-child{margin-top:6px}',
 '#nv3316-alta-coincidencias small{font:12px/1.35 system-ui;color:#684b19}',
 '#nv3316-alta-coincidencias button{border:1px solid #b5cfbd;border-radius:8px;padding:8px;min-height:42px;background:white;color:#205e40;font-weight:700;text-align:left}',
 '#nv3316-alta-coincidencias p{margin:6px 0 0;font:12px/1.4 system-ui;color:#684b19}'
 ].join('');document.head.append(dupeStyle);
 const dupeStop=new Set('de del la el las los en con para por un una a al'.split(' '));
 // Do not interpret arbitrary model identifiers such as 3401-22 as fractions.
 const dupeLex=raw=>nv28Lex(String(raw||'').replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ').normalize('NFKC').replace(/⁄/g,'/')
  .replace(/(\d)\s*[x×]\s*(?=\d)/gi,'$1 x ')
  .replace(/\b(\d{1,2})\s*-\s*(2|4|8|16|32|64)\b/g,(m,a,b)=>Number(a)<Number(b)?a+'/'+b:m));
 function dupeProfile(name){
  const lex=dupeLex(name).filter(x=>!dupeStop.has(x));
  const descriptive=lex.filter(x=>/^[a-z]{3,}$/.test(x)&&!nv28BrandNames.has(x));
  if(!descriptive.length)return null;
  // Exact identity keeps all non-filler tokens, including model, colour, material,
  // sizes, electrical ratings, packaging and their order.
  const exact=lex.join(' ');
  const modelLike=lex.some(x=>/^(?:modelo|serie|clave|calibre|awg|psi|hp|v|w|amp|a)$/.test(x));
  const measuring=lex.some(x=>/^(?:pijas?|tornillos?|rondanas?|tuercas?|clavos?|taquetes?|codos?|tubos?|tuberias?|niples?|coples?|tees?|valvulas?|conexiones?|reducciones?|adaptadores?|abrazaderas?|llaves?|mangueras?|brocas?)$/.test(x));
  const dims=[],base=[];
  const number=x=>/^\d{1,3}(?:\.\d{1,4}|\/[1-9]\d?)?$/.test(x||'');
  const fraction=x=>/^\d{1,2}\/[1-9]\d?$/.test(x||'');
  const value=x=>{const [a,b]=String(x).split('/').map(Number);return b?a/b:a};
  for(let i=0;i<lex.length;i++){
   const n=lex[i];let num=number(n)?value(n):0,stop=i;
   // Mixed inches (1 1/2 or 1 y 1/2) are a single measurement, not a model.
   if(num&&/^\d+$/.test(n)&&!modelLike&&measuring){
    if(fraction(lex[i+1])){num+=value(lex[i+1]);stop=i+1;}
    else if(lex[i+1]==='y'&&fraction(lex[i+2])){num+=value(lex[i+2]);stop=i+2;}
   }
   const u=lex[stop+1],explicit=nv28SizeUnit[u]&&u!=='g'?nv28SizeUnit[u]:null;
   // Implicit simple fractions on fittings/fasteners conventionally denote
   // inches, but unqualified model numbers are never converted to dimensions.
   const implicit=!modelLike&&measuring&&fraction(lex[stop])?nv28SizeUnit.pulg:null;
   const unit=explicit||implicit;
   if(num>0&&Number.isFinite(num)&&(unit||!modelLike&&measuring&&(lex[i-1]==='x'||u==='x'))){
    dims.push({unit:unit?unit[0]:'medida',value:unit?num*unit[1]:num});base.push('@'+(unit?unit[0]:'medida'));i=stop+(explicit?1:0);continue;
   }
   base.push(n);
  }
  return {exact,first:lex[0],descriptive,base:base.join(' '),dims,lex};
 }
 // Cache only the first word of the base catalogue. Ranking uses the current
 // name returned by the existing catalogue getter, not an outdated raw label.
 let dupeDB=null,dupeDBLen=-1,dupeFirstIndex=new Map(),dupeTimer=0,dupeSignature='';
 function dupeIndex(){const db=Array.isArray(window.NAVARRO_DB)?window.NAVARRO_DB:[];
  if(db===dupeDB&&db.length===dupeDBLen)return dupeFirstIndex;
  dupeDB=db;dupeDBLen=db.length;dupeFirstIndex=new Map();
  for(const row of db){if(!Array.isArray(row)||!RE_CODE.test(String(row[0])))continue;
   // Only first token is indexed; avoid normalising the entire 18k catalogue on every keypress.
   const first=nv28Plain(String(row[1]||'').trim()).match(/^[a-z0-9]+/)?.[0];if(!first)continue;
   if(!dupeFirstIndex.has(first))dupeFirstIndex.set(first,[]);dupeFirstIndex.get(first).push(String(row[0]));
  }
  return dupeFirstIndex;
 }
 function dupeNearbyCode(a,b){
  if(a===b||a.length<8||a.length!==b.length||!RE_CODE.test(a)||!RE_CODE.test(b)||/^(?:29|777700)/.test(a)||/^(?:29|777700)/.test(b))return false;
  const diff=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);
  return diff.length===1||diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]];
 }
 function dupeCandidates(name,code){
  const profile=dupeProfile(name);if(!profile)return [];
  const lookup=window.NAVARRO_ALTAS_CONSULTA_V3082,found=new Map();
  const add=(raw,pending=false)=>{
   const id=String(raw?.id||raw?.code||'');if(!RE_CODE.test(id)||id==='00000')return;
   const current=pending?raw:lookup?.get?.(id);if(!current||!current.name)return;
   const actualId=pending?id:String(current.id||id);if(!RE_CODE.test(actualId)||window.NAVARRO_ALTAS_V3082.equivalentCodes(code).includes(actualId))return;
   if(found.has(actualId)&&!pending)return;
   const other=dupeProfile(current.name);if(!other)return;
   const same=profile.exact===other.exact;
   // Require strictly identical family labels and comparable size slots.
   // A different material, colour, manufacturer or model is not a duplicate.
   const family=!same&&profile.base===other.base&&profile.dims.length>0&&profile.dims.length===other.dims.length&&profile.dims.every((x,i)=>x.unit===other.dims[i].unit);
   if(!same&&!family)return;
   const different=family&&profile.dims.some((x,i)=>Math.abs(x.value-other.dims[i].value)>0.000001);
   const score=same?100:!different?90:30;
   const nearby=dupeNearbyCode(code,actualId);
   const reason=same?'Nombre y detalles coincidentes':different?'Otra medida de la misma familia':'Medida equivalente; verifica el artículo';
   found.set(actualId,{id:actualId,name:String(current.name),unit:String(current.unit||''),reason:reason+(nearby?' · Código parecido':''),pending,score:score+(nearby?8:0)});
  };
  // Existing smart lookup includes canonical corrections/new Windows fichas.
  const queries=new Set([name,profile.exact].map(q=>q.trim().toUpperCase()));
  for(const q of queries)if(q.length>=3){try{for(const p of lookup?.similar?.(q)||[])add(p)}catch{}}
  // Base catalogue candidates cover aliases such as 1/4 and 1-4, where the
  // old substring search misses exact matches, without changing search rules.
  for(const id of dupeIndex().get(profile.first)||[])add({id});
  // Public additions and durable local altas have their own sources. Local
  // queued records never become public or lose their pending identity.
  try{for(const p of window.NAVARRO_PUBLICOS_V25?.listar?.()||[])add(p)}catch{}
  try{const history=JSON.parse(localStorage.getItem(smart.key()+':history')||'[]');if(Array.isArray(history))for(const p of history)add(p)}catch{}
  for(const p of queuedEntries())add({id:p.code,name:p.name,unit:p.unit},true);
  return [...found.values()].sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'es')||a.id.localeCompare(b.id)).slice(0,4);
 }
 function paintDuplicateWarning(force=false){
  clearTimeout(dupeTimer);
  if(mask.hidden||!smart.valid()||busy){dupeBox.hidden=true;dupeSignature='';return}
  const name=fields.name.value.trim(),code=codeField.value.trim();
  if(name.length<3){dupeBox.hidden=true;dupeRows.replaceChildren();dupeSignature='';return}
  const key=smart.key()+'\n'+name+'\n'+code;
  if(!force&&dupeSignature===key)return;
  dupeSignature=key;dupeRows.replaceChildren();let rows=[];
  try{rows=dupeCandidates(name,code)}catch{} // Advisory reads are never a prerequisite to save.
  dupeBox.hidden=!rows.length;if(!rows.length)return;
  dupeTitle.textContent='⚠ Fichas para revisar ('+rows.length+')';
  dupeBox.open=!mobileAlta()||mask.dataset.altaStep==='name';
  for(const row of rows){
   const line=document.createElement('div');line.className='nv3316-match';const title=document.createElement('strong');title.textContent=row.name;
   const info=document.createElement('small');info.textContent=row.reason+' · '+row.id+(row.unit?' · '+row.unit:'')+(row.pending?' · Guardado local, pendiente de sincronizar':'');
   line.append(title,info);
   if(!row.pending&&typeof window.NAVARRO_MOSTRAR_ALTA_V3096==='function'){
    const go=document.createElement('button');go.type='button';go.textContent='Consultar ficha';go.addEventListener('click',()=>{if(busy||!smart.valid()||mask.hidden)return;if(!smart.persist()){status('No se pudo conservar el borrador. No se abrió otra ficha.');return}close();window.NAVARRO_MOSTRAR_ALTA_V3096(row.id)});line.append(go);
   }
   dupeRows.append(line);
  }
 }
 function scheduleDuplicateWarning(){clearTimeout(dupeTimer);if(mask.hidden||!smart.valid())return;if(dupeSignature&&dupeSignature!==smart.key()+'\n'+fields.name.value.trim()+'\n'+codeField.value.trim()){dupeBox.hidden=true;dupeRows.replaceChildren();dupeSignature='';}dupeTimer=setTimeout(()=>paintDuplicateWarning(),180)}
 for(const field of [fields.name,codeField])field.addEventListener('input',scheduleDuplicateWarning);
 fields.name.addEventListener('compositionend',scheduleDuplicateWarning);
 fields.name.addEventListener('blur',()=>paintDuplicateWarning());
 form.addEventListener('reset',()=>{clearTimeout(dupeTimer);dupeSignature='';dupeBox.hidden=true;dupeRows.replaceChildren()});
 for(const event of ['navarro:catalogo-altas-v3083','navarro:altas-publicas-v3096','navarro:altas-locales-v3310'])window.addEventListener(event,()=>{dupeSignature='';scheduleDuplicateWarning()});

 const costField=form.querySelector('details input[type="number"]'),costLabel=costField.closest('label'),privateDetails=costField.closest('details');
 const titles={code:'Introducir código',name:'Nombre del producto',cost:'Precio de compra',price:'Precio de venta',stock:'Stock o existencia',photo:'Fotografía del producto'};
 const stages=Object.keys(titles),inputs={code:codeField,name:fields.name,cost:costField,price:fields.price,stock:fields.stock};
 function tag(el,step){el.dataset.nvAltaField=step}
 tag(codeLabel,'code');tag(codeInfo,'code');tag(actions,'code');tag(preview,'code');
 tag(nameLabel,'name');tag(priceLabel,'price');tag(stockLabel,'stock');tag(privateDetails,'cost');tag(mask.querySelector('#nv28-image'),'photo');
 costLabel.dataset.nvAltaCost='1';
 const stepNav=document.createElement('div');stepNav.id='nv3119-alta-next';stepNav.className='nv23-wide';
 stepNav.innerHTML='<button type="button" id="nv3119-alta-continue">Continuar →</button><button type="submit" id="nv3132-alta-duplicate" formnovalidate>Guardar y duplicar producto</button><button type="button" id="nv3121-alta-skip" hidden>Omitir</button><button type="button" id="nv3119-alta-back">← Regresar</button><button type="button" id="nv3119-alta-cancel">Cancelar</button>';
 form.append(stepNav);
 const progress=document.createElement('div');progress.id='nv3121-alta-progress';progress.className='nv23-wide';
 progress.innerHTML='<small></small><div aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
 form.prepend(progress);
 const continueAlta=stepNav.querySelector('#nv3119-alta-continue'),skipAlta=stepNav.querySelector('#nv3121-alta-skip'),backAlta=stepNav.querySelector('#nv3119-alta-back'),title=mask.querySelector('#nv23-title');
 const duplicateAlta=stepNav.querySelector('#nv3132-alta-duplicate');duplicateAlta.type='button';
 function altaConfirmation(){let pending=null,accepted=new Set(),signature=null;return {ask(message,key){if(signature!==key){signature=key;pending=null;accepted.clear()}if(accepted.has(message))return true;pending={message,key};return false},accept(key){if(!pending||pending.key!==key)return false;accepted.add(pending.message);pending=null;return true},clear(){pending=null;signature=null;accepted.clear()},pending(){return pending?{...pending}:null}}}
 const approval=altaConfirmation();let requestedMode=false;
 const live=document.createElement('p');live.id='nv3194-alta-estado';live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.style.cssText='margin:0;padding:8px 10px;border-radius:8px;background:#fff4da;color:#654018;overflow-wrap:anywhere;white-space:normal;font:700 14px/1.35 system-ui';live.hidden=true;stepNav.prepend(live);
 const verifyAlta=document.createElement('button');verifyAlta.type='button';verifyAlta.textContent='Verificar alta';verifyAlta.hidden=true;stepNav.append(verifyAlta);
 const verifyDesktop=verifyAlta.cloneNode(true);save.after(verifyDesktop);
 const confirmAlta=document.createElement('button');confirmAlta.type='button';confirmAlta.textContent='Confirmar y guardar';confirmAlta.hidden=true;continueAlta.after(confirmAlta);
 function mirror(){const msg=state.textContent||'';live.textContent=msg;live.hidden=!msg;paintedStatus()}
 new MutationObserver(mirror).observe(state,{childList:true,characterData:true,subtree:true});
 const signature=()=>JSON.stringify([smart.key(),requestedMode,...['code','name','price','stock','cat','unit'].map(k=>fields[k].value),...Array.from(privateDetails.querySelectorAll('input,select'),x=>x.value),nv28Seq]);
 function clearApproval(){approval.clear();confirmAlta.hidden=true}
 form.addEventListener('input',clearApproval,true);form.addEventListener('reset',clearApproval);
 const styleStep=document.createElement('style');
 styleStep.textContent=[
 '#nv3119-alta-next,#nv3121-alta-progress{display:none}',
 '#nv23-mask[data-alta-step] #nv23-panel>p{display:none!important}',
 '#nv23-alta-confirmada{margin:6px;padding:10px 12px;background:#e8f6ed;color:#155c39;border-radius:9px;font:750 14px system-ui;overflow-wrap:anywhere}',
 '#nv23-mask[data-alta-step] #nv23-form>*{display:none!important}',
 '#nv23-mask[data-alta-step] #nv3121-alta-progress,#nv23-mask[data-alta-step] #nv3119-alta-next{display:flex!important;flex-direction:column;gap:9px;grid-column:1/-1}',
 ...stages.map(step=>'#nv23-mask[data-alta-step="'+step+'"] #nv23-form>[data-nv-alta-field="'+step+'"]:not([hidden]){display:revert!important;grid-column:1/-1}'),
 '#nv23-mask[data-alta-step] #nv23-form>label[data-nv-alta-field]:not([hidden]){flex-direction:column}',
 '#nv23-mask[data-alta-step] #nv23-form>label[data-nv-alta-field][data-nv-alta-field="code"],#nv23-mask[data-alta-step="name"] #nv23-form>label[data-nv-alta-field="name"],#nv23-mask[data-alta-step="price"] #nv23-form>label[data-nv-alta-field="price"],#nv23-mask[data-alta-step="stock"] #nv23-form>label[data-nv-alta-field="stock"]{display:flex!important}',
 '#nv23-mask[data-alta-step]:not([data-alta-step="code"]) #nv23-form>label[data-nv-alta-field="code"]{display:none!important}',
 '#nv23-mask[data-alta-step="code"] #nv24-barcode-controls{display:flex!important;flex-direction:column-reverse}',
 '#nv23-mask[data-alta-step="code"] #nv28-2-remark{display:block!important;grid-column:1/-1;margin:0}',
 '#nv23-mask[data-alta-step="cost"] #nv23-form>details[data-nv-alta-field="cost"]>*:not([data-nv-alta-cost]){display:none!important}',
 '#nv23-mask[data-alta-step] #nv23-panel{width:min(100%,460px)}',
 '#nv23-mask[data-alta-step] #nv23-form>label input,#nv23-mask[data-alta-step="cost"] [data-nv-alta-cost] input{font-size:22px!important;min-height:56px}',
 '#nv23-mask[data-alta-step="code"] input[name="code"]{text-align:center}',
 '#nv23-mask[data-alta-step="code"] #nv24-barcode-controls button,#nv3119-alta-next button{min-height:50px;width:100%;border:1px solid #96c2a6;border-radius:10px;background:#e8f6ed;color:#155c39;font:800 16px system-ui;padding:10px}',
 '#nv3119-alta-next #nv3119-alta-continue,#nv3119-alta-next #nv3132-alta-duplicate{background:#176a45;color:white;border:0}',
 '#nv3132-alta-duplicate{display:none!important}',
 '#nv23-mask[data-alta-step="photo"] #nv3132-alta-duplicate{display:block!important;min-height:54px!important;font-size:16px!important}',
 '#nv23-mask[data-alta-step="photo"] #nv3119-alta-next{position:sticky;bottom:0;z-index:5;background:white;padding:8px 0 max(6px,env(safe-area-inset-bottom,0px));box-shadow:0 -7px 10px #fff;box-sizing:border-box}',
 '#nv23-form input[name="name"]{text-transform:uppercase!important}',
 '#nv3119-alta-next button[hidden],#nv3194-alta-estado[hidden]{display:none!important}',
 '#nv3119-alta-next button{touch-action:manipulation;pointer-events:auto}',
 '#nv3119-alta-next button:disabled{opacity:.5}',
 '#nv3121-alta-progress small{color:#526857;font:750 12px system-ui}',
 '#nv3121-alta-progress>div{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}',
 '#nv3121-alta-progress i{height:5px;border-radius:8px;background:#d6ded9}',
 '#nv3121-alta-progress i.active{background:#176a45}'
 ].join('');document.head.appendChild(styleStep);
 function setAltaStep(step){
  if(!mobileAlta()){delete mask.dataset.altaStep;title.textContent='＋ Registro inteligente de productos';scheduleDuplicateWarning();return}
  if(!stages.includes(step))step='code';
  if(mask.dataset.altaStep!==step)clearApproval();
  mask.dataset.altaStep=step;
  if(step==='photo')nv28UpdateGoogle();
  title.textContent=titles[step];
  const i=stages.indexOf(step);
  progress.querySelector('small').textContent='PASO '+(i+1)+' DE '+stages.length;
  [...progress.querySelectorAll('i')].forEach((bar,j)=>bar.classList.toggle('active',j<=i));
  continueAlta.textContent=step==='photo'?'Guardar producto':'Continuar →';
  duplicateAlta.disabled=step!=='photo';
  if(step==='name'){uppercaseName();dupeBox.open=true;scheduleDuplicateWarning();}else if(step==='code'){dupeBox.hidden=true;dupeSignature='';}else dupeBox.open=false;
  skipAlta.hidden=step!=='cost'&&step!=='photo';
  skipAlta.textContent=step==='photo'?'Omitir foto y guardar':'Omitir';
  backAlta.hidden=i===0;
  if(step==='cost')privateDetails.open=true;
  mask.querySelector('#nv23-panel').scrollTop=0;
 }
 function checkAlta(step){
  const field=inputs[step],value=String(field?.value||'').trim();
  if(step==='code'){
   if(!RE_CODE.test(value))return 'Introduce un código de 5 a 30 dígitos.';
   if(queuedCode(value))return 'Ese producto ya está guardado en este dispositivo; espera su sincronización.';
   if(window.NAVARRO_ALTAS_V3082.equivalentCodes(value).some(x=>window.NAVARRO_ALTAS_CONSULTA_V3082?.get?.(x)||window.NAVARRO_NUEVOS_PRODUCTOS_V23?.contains?.(x)))return 'Ese código ya existe. Consulta el producto o introduce otro código.';
  }else if(step==='name'&&(value.length<3||value.length>110))return 'Escribe el nombre completo del producto (3 a 110 caracteres).';
  else if(step==='cost'&&value&&(!field.validity.valid||Number(value)<0))return 'Introduce un precio de compra válido, hasta cuatro decimales, o pulsa Omitir.';
  else if(step==='price'&&(!value||!field.validity.valid||Number(value)<=0))return 'Introduce un precio de venta válido mayor a cero.';
  else if(step==='stock'&&(!value||!field.validity.valid||Number(value)<0))return 'Introduce la existencia disponible, incluso si es 0.';
  return '';
 }

 // La duda se conserva por caja y código. Consultar no vuelve a enviar el alta.
 const pendingKey=(key,code)=>key&&RE_CODE.test(code)?key+':alta-pendiente-v3207:'+code:'';
 function readPending(code,key=smart.key()){
  const bucket=pendingKey(key,code);if(!bucket)return null;
  const raw=localStorage.getItem(bucket);if(raw===null)return null;
  const x=JSON.parse(raw);if(x?.code!==code||!Number.isFinite(x.at)||typeof x.name!=='string'||!x.privateData||x.privateData.key!==key)throw Error('El registro pendiente necesita revisión. No se enviará otra alta.');
  return x;
 }
 function savePending(x,key){
  const bucket=pendingKey(key,x.code),raw=JSON.stringify(x);
  if(!bucket||key!==smart.key())throw Error('La caja cambió. No se envió el alta.');
  localStorage.setItem(bucket,raw);
  if(localStorage.getItem(bucket)!==raw)throw Error('No se pudo conservar el seguimiento. No se envió el alta.');
 }
 // Durable queue of complete local altas, scoped to the same verified box/device.
 const localPrefix=key=>key+':alta-local-v3309:';
 const localRowKey=(key,x)=>localPrefix(key)+x.id;
 let queueSync=null,queueNotice='',queueLast=0,queueStatus=null,queuePaintSig='';
 function queuedEntries(key=smart.key()){
  if(!key)return [];
  const out=[],prefix=localPrefix(key);
  for(let j=0;j<localStorage.length;j++){
   const k=localStorage.key(j);if(!k?.startsWith(prefix))continue;
   try{const x=JSON.parse(localStorage.getItem(k));if(RE_UUID.test(x.id)&&x.privateData?.key===key&&RE_CODE.test(x.code)&&x.name&&Number.isFinite(x.price)&&Number.isFinite(x.stock))out.push(x);}catch{}
  }
  return out.sort((a,b)=>a.at-b.at);
 }
 function writeLocal(x,key){
  if(key!==smart.key())throw Error('Cambió la caja. No se guardó el alta.');
  const k=localRowKey(key,x),raw=JSON.stringify(x);
  localStorage.setItem(k,raw);if(localStorage.getItem(k)!==raw)throw Error('No se pudo conservar el alta local. Conservamos el borrador.');
 }
 function queuedCode(code,key=smart.key()){return queuedEntries(key).some(x=>window.NAVARRO_ALTAS_V3082.equivalentCodes(x.code).includes(code)||x.originalCode===code);}
 const resolvedPrefix=key=>key+':alta-resuelta-v3311:';
 function resolvedRows(key=smart.key()){
  if(!key)return [];
  const out=[],prefix=resolvedPrefix(key);
  for(let j=0;j<localStorage.length;j++){const k=localStorage.key(j);if(!k?.startsWith(prefix))continue;
   try{const x=JSON.parse(localStorage.getItem(k));if(x?.key===key&&RE_UUID.test(x.id)&&RE_CODE.test(x.originalCode)&&RE_CODE.test(x.code)&&x.name&&Number.isFinite(x.price))out.push(x)}catch{}
  }return out;
 }
 function rememberResolved(x,key,result){
  if(key!==smart.key())throw Error('Cambió la caja. No se confirmó el código.');
  const raw=JSON.stringify({key,id:x.id,originalCode:x.originalCode||x.code,code:x.code,name:x.name,price:x.price,stock:x.stock,unit:x.unit,cat:x.cat,at:new Date().toISOString()});
  const bucket=resolvedPrefix(key)+x.id;
  localStorage.setItem(bucket,raw);if(localStorage.getItem(bucket)!==raw)throw Error('No se conservó la relación del código. Se conserva el alta pendiente.');
 }
 function localDependency(code){
  const id=String(code),row=queuedEntries().find(x=>(x.originalCode||x.code)===id);
  if(row&&!row.conflict)return {id:row.id,originalCode:id,name:row.name};
  const old=resolvedRows().find(x=>x.originalCode===id&&x.code!==id);
  return old?{id:old.id,originalCode:id,name:old.name}:null;
 }
 function resolveDependency(dep){
  if(!dep||!RE_UUID.test(dep.id)||!RE_CODE.test(dep.originalCode))return null;
  const x=resolvedRows().find(x=>x.id===dep.id&&x.originalCode===dep.originalCode&&x.name===dep.name);
  return x?.code||null;
 }
  function paintQueue(){
  if(!queueStatus){queueStatus=document.createElement('details');queueStatus.id='nv3309-altas-pendientes';queueStatus.style.cssText='margin:8px;padding:12px;border:1px solid #d3b56d;border-radius:10px;background:#fff8e4;color:#73521d';button.after(queueStatus);}
  const key=smart.key(),rows=queuedEntries(key);queueStatus.hidden=!key||!rows.length&&!queueNotice;
  const sig=JSON.stringify([key,queueNotice,rows.map(x=>[x.id,x.code,x.name,x.price,x.stock,x.needsReserve,x.conflict])]);if(sig===queuePaintSig)return;queuePaintSig=sig;
  const wasOpen=queueStatus.open;queueStatus.replaceChildren();
  const summary=document.createElement('summary');summary.textContent='Altas guardadas en este dispositivo ('+rows.length+')';queueStatus.append(summary);
  const note=document.createElement('p');note.textContent=queueNotice||(rows.length?'Se enviarán automáticamente cuando Windows responda. No vuelvas a registrar esos productos.':'Todas las altas locales fueron confirmadas.');queueStatus.append(note);
  for(const x of rows){const p=document.createElement('p');p.textContent=x.name+' · '+(x.needsReserve?'Código por asignar':x.code)+' · $'+x.price.toFixed(2)+' · Existencia '+x.stock+' · '+(x.conflict?'Revisar: '+x.conflict:'Pendiente de confirmar');queueStatus.append(p);}
  queueStatus.open=wasOpen;window.dispatchEvent(new Event('navarro:altas-locales-v3310'));
 }
 function queueLocal(x,key,attempted=false){
  if(queuedCode(x.code,key))throw Error('Este código ya está guardado localmente, pendiente de sincronización.');
  const record={...x,id:crypto.randomUUID(),originalCode:x.code,needsReserve:!!x.localGenerated,photo:nv28Data||'',attempted,sentAt:attempted?Date.now():0,conflict:''};
  writeLocal(record,key);++mutation;
  try{localStorage.removeItem(pendingKey(key,x.code));}catch{}
  try{localStorage.removeItem(key+':draft');}catch{}
  queueNotice='✓ '+x.name+' quedó guardado en este dispositivo. Windows lo recibirá al reconectar.';paintQueue();
  showConfirmation(queueNotice);
  return record;
 }
 function finishLocal(x){
  const again=smart.localSaved(x,x.privateData);
  if(again&&mobileAlta()){setAltaStep('code');status('✓ Guardado aquí. Registra el siguiente producto.');}
  else{close(false);window.NAVARRO_MOSTRAR_ALTA_LOCAL_V3310?.(x.code,x.name);}
  paintQueue();
 }
 function syncLocal(){
  if(queueSync||busy||!mask.hidden||document.hidden||navigator.onLine===false||Date.now()-queueLast<(bridgeUnavailable()?15000:5000))return queueSync;
  const key=smart.key();if(!key||!queuedEntries(key).some(x=>!x.conflict))return;
  queueLast=Date.now();
  const task=async()=>{
   // The server must recognize this actual box before any queued record is sent.
   for(let x of queuedEntries(key)){
    if(key!==smart.key()||!mask.hidden||busy)break;
    if(x.conflict)continue;
    try{
     if(x.needsReserve){
      const auth=await request({action:'list',cursor:null});
      if(auth.box!==key.split(':')[1])throw Error('Windows no confirmó la caja.');
      const result=await request({action:'reserve'});
      if(!/^29\d{11}$/.test(result.code))throw Error('Código definitivo inválido.');
      x={...x,code:result.code,needsReserve:false,internal:true};writeLocal(x,key);
     }
     const found=await recoverPending(x,key);
     if(found===false){x={...x,conflict:'El código corresponde a otra ficha. No se duplicó.'};writeLocal(x,key);continue;}
     let result=found;
     if(!result){
      if(x.attempted&&Date.now()-x.sentAt<30000)continue;
      x={...x,attempted:true,sentAt:Date.now()};writeLocal(x,key);
      result=await request({action:'create',code:x.code,name:x.name,price:x.price,stock:x.stock,cat:x.cat,unit:x.unit,photo:x.photo});
     }
     if(key!==smart.key()||!result?.product||String(result.product.code)!==x.code||normalizeName(result.product.name)!==x.name||Math.round(result.product.price*100)!==Math.round(x.price*100))throw Error('Windows no confirmó la ficha exacta.');
     rememberResolved(x,key,result);++mutation;window.NAVARRO_NUEVOS_PRODUCTOS_V23?.apply([result.product]);
     const available=window.NAVARRO_CATALOGO_V3083?.get?.(x.code);
     if(!smart.backgroundSaved({...x,published:result.published,displayReady:available?.id===x.code},x.privateData))throw Error('El historial local sigue pendiente.');
     const k=localRowKey(key,x),current=JSON.parse(localStorage.getItem(k)||'null');
     if(current?.id===x.id)localStorage.removeItem(k);
     queueNotice='✓ '+x.name+' sincronizado con Windows.';paintQueue();
     if(result.published)void window.NAVARRO_PUBLICOS_V25?.recargar();
    }catch(e){
     if([400,401,403,404,409,415,422].includes(e?.http)){
      // If 409 follows uncertain create, verify on the next run instead of assuming failure.
      if(e.http!==409){try{writeLocal({...x,conflict:e.message},key);}catch{}}
     }
     queueNotice='Altas conservadas aquí. '+(e?.message||'Esperando Windows.');paintQueue();break;
    }
   }
  };
  queueSync=(navigator.locks?.request?navigator.locks.request('navarro-alta-local:'+key,{ifAvailable:true},lock=>lock?task():null):task()).catch(()=>{}).finally(()=>{queueSync=null;paintQueue()});
  return queueSync;
 }
 function paintedStatus(){
  const code=codeField.value.trim();let pending=false;
  try{pending=!!readPending(code);}catch{pending=true;}
  verifyAlta.hidden=!pending||busy;
  verifyDesktop.hidden=!pending||busy;
 }
 function readSameProduct(p,x,box){
  return p?.code===x.code&&p.box===box&&normalizeName(p.name)===x.name&&Math.round(Number(p.price)*100)===Math.round(x.price*100)&&p.cat===x.cat&&p.unit===x.unit&&Number.isFinite(Date.parse(p.at))&&Date.parse(p.at)>=x.at-120000;
 }
 async function recoverPending(x,key){
  let cursor=null,pages=0;const seen=new Set(),box=key.split(':')[1],deadline=Date.now()+14000;
  do{
   if(key!==smart.key()||Date.now()>deadline)throw Error('No se terminó la consulta; no se volvió a enviar el alta.');
   const k=String(cursor);if(seen.has(k))throw Error('Windows repitió una página.');seen.add(k);
   const res=await request({action:'list',cursor});
   if(key!==smart.key()||res.box!==box||!Array.isArray(res.rows))throw Error('Windows no confirmó la misma caja.');
   const p=res.rows.find(v=>String(v.code)===x.code);
   if(p)return readSameProduct(p,x,box)?{product:p,published:false}:false;
   cursor=res.cursor;if(++pages>35)throw Error('La consulta de Windows quedó incompleta.');
  }while(cursor!=null);
  return null;
 }
 let savedNotice=null;
 function showConfirmation(message){
  if(!savedNotice){savedNotice=document.createElement('p');savedNotice.id='nv23-alta-confirmada';savedNotice.setAttribute('role','status');button.after(savedNotice);}
  savedNotice.textContent=message;
 }
 function acceptProduct(result,x,key){
  if(key!==smart.key()||!result.product||String(result.product.code)!==x.code||normalizeName(result.product.name)!==x.name||Math.round(Number(result.product.price)*100)!==Math.round(x.price*100))throw Error('Windows no confirmó los datos exactos de esta alta.');
  // Server acknowledgement is final; the visual catalog can lag or show a formatted name.
  ++mutation;
  let returned=false;
  if(supplierReply){
   const target=supplierReply;supplierReply=null;
   try{if(!target.closed){target.postMessage({type:'navarro-proveedores-alta-confirmada',nonce:supplierLaunch[1],code:x.code,name:x.name},supplierOrigin);returned=true;}}catch{}
  }
  let displayReady=false;
  try{
   window.NAVARRO_NUEVOS_PRODUCTOS_V23?.apply([result.product]);
   const available=window.NAVARRO_CATALOGO_V3083?.get?.(x.code);
   const formatted=window.NAVARRO_FORMAT_MEDIDA?.(x.name)??x.name;
   displayReady=available?.id===x.code&&[x.name,normalizeName(formatted)].includes(normalizeName(available.name))&&available.cents===Math.round(x.price*100);
  }catch{}
  let saved,finalized=false;
  try{
   saved=smart.saved({code:x.code,name:x.name,price:x.price,stock:x.stock,cat:x.cat,unit:x.unit,published:result.published,internal:x.internal,displayReady},x.privateData);
   finalized=!!saved;
  }catch{}
  // Keep the existing verification token only if local finalization failed, so a retry never re-creates the record.
  if(finalized)try{localStorage.removeItem(pendingKey(key,x.code));}catch{}
  if(finalized&&x.privateData.duplicate&&mobileAlta()&&smart.valid()){setAltaStep('code');status('✓ Producto guardado. Introduce el código de la siguiente variante.');}
  const message=returned?'✓ Producto guardado. Vuelve a Proveedores y toca «Usar en la nota».':displayReady?'✓ Producto guardado · '+x.code:'✓ Producto guardado · '+x.code+'. La ficha todavía se está actualizando.';
  showConfirmation(message);
  if(result.published)void window.NAVARRO_PUBLICOS_V25?.recargar();
  if(!displayReady)setTimeout(()=>void refreshIfNeeded(true),500);
  return {code:x.code,show:displayReady&&!!saved?.show,dismiss:!finalized||(!displayReady&&!x.privateData.next)};
 }
 function finishConfirmed(outcome){
  if(!outcome)return;
  if(outcome.dismiss){close(false);return;}
  if(outcome.show&&smart.valid())smart.showSaved(outcome.code);
 }
 function lockAlta(active){
  busy=active;
  form.inert=active;
  continueAlta.disabled=skipAlta.disabled=active;
  duplicateAlta.disabled=active||mask.dataset.altaStep!=='photo';
  if(active)save.disabled=true;else smart.refresh();
  paintedStatus();
 }
 async function verifyOnly(automatic=false){
  const key=smart.key(),code=codeField.value.trim();if(!key||mask.hidden||busy)return;
  let x;try{x=readPending(code,key);}catch(e){status(e.message);return;}
  if(!x){status('Este código no tiene un alta pendiente de verificar.');return;}
  let show=null;lockAlta(true);status('Consultando el código en Windows. No se reenviará el alta…');
  try{
   const result=await recoverPending(x,key);
   if(result===false){status('Ese código ya está ocupado por una ficha distinta. Consulta el producto; no se duplicó.');return;}
   if(result===null){
    if(!automatic&&Date.now()-x.at>=30000){localStorage.removeItem(pendingKey(key,code));status('Windows no tiene registrado este código. El borrador sigue aquí: revisa los datos y pulsa Guardar producto para reintentar.');}
    else status('Windows todavía no muestra ese código. Se conserva el borrador. Usa Verificar alta antes de volver a guardar.');
    return;
   }
   show=acceptProduct(result,x,key);
   if(!show.dismiss&&!show.show&&!x.privateData.next)status('✓ Producto confirmado en Windows. No se creó otro.');
  }catch(e){
   if(key===smart.key()&&offlineError(e)){
    try{queueLocal(x,key,true);show={local:true,x};}
    catch(err){status(err.message+' Conservamos el borrador.');}
   }else status((e.message||'No se pudo consultar Windows')+' Conservamos el borrador.');
  }
  finally{lockAlta(false);if(!show&&!mask.hidden&&smart.valid())smart.persist();if(show?.local)finishLocal(show.x);else finishConfirmed(show);}
 }

 form.noValidate=true;
 verifyAlta.addEventListener('click',()=>void verifyOnly());
 verifyDesktop.addEventListener('click',()=>void verifyOnly());
 codeField.addEventListener('input',paintedStatus);
 fields.cat.addEventListener('change',()=>{fields.cat.dataset.categoryManual='1';delete fields.cat.dataset.categoryAuto;});
 function assignSuggestedCategory(name){
  if(fields.cat.dataset.categoryManual==='1')return;
  const previous=fields.cat.dataset.categoryAuto;
  // A restored draft or duplicate already has its captured category; don't overwrite it.
  if(fields.cat.value&&fields.cat.value!=='Todos'&&fields.cat.value!==previous)return;
  const suggested=window.NAVARRO_ALTAS_V3082.category(name)?.cat;
  fields.cat.value=CATS.includes(suggested)?suggested:'Todos';
  fields.cat.dataset.categoryAuto=fields.cat.value;
 }
 function nextAlta(skip=false,duplicate=false){
  if(busy||mask.hidden)return;if(!smart.valid()){status('Caja no reconocida. Conserva el borrador y verifica la conexión.');return}if(generateButton.disabled){status('Espera la confirmación del código interno.');return}
  const step=mask.dataset.altaStep,i=stages.indexOf(step);
  if(i<0)return;
  if(step==='code'&&readPending(codeField.value.trim())&&!bridgeUnavailable())return verifyOnly();
  if(skip&&step==='cost')costField.value='';
  if(step==='photo'){
   if(readPending(codeField.value.trim())&&!bridgeUnavailable())return verifyOnly();
   if(photoPending&&!skip){status('La foto se está preparando. Puedes pulsar Omitir foto y guardar.');return}
   for(const s of stages.slice(0,-1)){
    const error=checkAlta(s);if(error){setAltaStep(s);smart.refresh();status(error);inputs[s]?.focus();return}
   }
   if(skip){nv28Reset();photoPending=false;}
   smart.refresh();
   if(save.disabled){setAltaStep('code');status('Revisa el código antes de guardar.');return}
   uppercaseName();smart.persist();const submitter=duplicate?duplicateAlta:save;if(submitter.disabled){status('No se puede guardar todavía. Revisa el código y vuelve a intentar.');return}return guardarAlta(submitter);
  }
  if(step==='name')uppercaseName();
  const error=checkAlta(step);
  if(error){smart.refresh();status(error);inputs[step]?.focus();return}
  if(step==='name'){
   paintDuplicateWarning(true);
   assignSuggestedCategory(fields.name.value.trim());
   if(!['pieza','metro','kilo','litro'].includes(fields.unit.value))fields.unit.value='pieza';
  }
  smart.persist();status('');setAltaStep(stages[i+1]);
  inputs[stages[i+1]]?.focus();
 }
 function runAlta(skip=false,duplicate=false,confirming=false){if(mask.hidden||busy)return;requestedMode=duplicate;if(!confirming)clearApproval();status(mask.dataset.altaStep==='photo'?'Validando producto…':'Revisando datos…');mirror();try{const result=nextAlta(skip,duplicate);Promise.resolve(result).catch(e=>{status('No se pudo terminar el alta: '+(e?.message||'error inesperado')+'. Consulta el código antes de repetir.');mirror()})}catch(e){status('No se pudo avanzar: '+(e?.message||'error inesperado')+'. Se conserva el borrador.');mirror()}}
 function bindAlta(b,skip,duplicate){b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();runAlta(skip,duplicate)})}
 bindAlta(continueAlta,false,false);bindAlta(duplicateAlta,false,true);bindAlta(skipAlta,true,false);
 confirmAlta.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(busy)return;const mode=requestedMode;if(!approval.accept(signature())){clearApproval();status('Los datos cambiaron. Pulsa Guardar producto nuevamente.');return}confirmAlta.hidden=true;runAlta(false,mode,true)});
 stepNav.querySelector('#nv3119-alta-cancel').addEventListener('click',close);
 backAlta.addEventListener('click',()=>{if(!busy&&!photoPending){smart.persist();status('');setAltaStep(stages[Math.max(0,stages.indexOf(mask.dataset.altaStep)-1)])}});
 form.addEventListener('reset',()=>setAltaStep('code'));
 form.addEventListener('keydown',e=>{
  const step=mask.dataset.altaStep;
  if(step&&inputs[step]===e.target&&e.key==='Enter'&&!e.isComposing){
   e.preventDefault();e.stopImmediatePropagation();if(step==='code')continueAlta.focus();else runAlta();
  }
 },true);
 form.addEventListener('submit',e=>{
  if(mask.dataset.altaStep&&mask.dataset.altaStep!=='photo'){e.preventDefault();e.stopImmediatePropagation();runAlta()}
 },true);
 button.addEventListener('click',()=>{visible();if(button.hidden)return;resetForm();mask.hidden=false;status('');smart.open();nv28UpdateGoogle();setAltaStep('code');paintedStatus();if(bridgeUnavailable())status('Windows sin conexión. Puedes guardar aquí y continuar con otro producto.');});
 mask.querySelector('#nv23-cancel').addEventListener('click',close);
 mask.addEventListener('click',e=>{if(e.target===mask)close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mask.hidden){e.stopPropagation();close();}});
 form.addEventListener('submit',e=>{e.preventDefault();if(mask.dataset.altaStep){runAlta(false,e.submitter===duplicateAlta);return}void guardarAlta(e.submitter).catch(err=>status('No se pudo terminar el alta: '+(err?.message||'error inesperado')))});
 async function guardarAlta(submitter){
  if(busy||mask.hidden)return;if(photoPending){status('Espera a que termine la fotografía o pulsa Omitir foto y guardar.');return}if(!smart.valid()){status('Caja sin autorización.');return}
  const code=String(form.elements.code.value||'').trim();
  const previousPending=readPending(code);if(previousPending&&!bridgeUnavailable())return verifyOnly();
  if(queuedCode(code)){status('Este código ya está guardado localmente. No lo registres de nuevo.');return;}
  uppercaseName();
  const name=normalizeName(form.elements.name.value);
  form.elements.name.value=name;
  const price=Number(form.elements.price.value),stock=Number(form.elements.stock.value);
  assignSuggestedCategory(name);
  const cat=form.elements.cat.value,unit=form.elements.unit.value;
  if(!altaValues({code,name,price,stock,cat,unit,priceText:form.elements.price.value,stockText:form.elements.stock.value})){status('Revisa el código, nombre, precio, existencia, categoría y unidad.');return;}
  if(window.NAVARRO_NUEVOS_PRODUCTOS_V23?.contains(code)){status('Ya existe ese código. Usa Ajustar stock.');return;}
  let privateData;try{privateData=smart.before(name,submitter,message=>{if(!mobileAlta())return confirm(message);if(approval.ask(message,signature()))return true;status(message);confirmAlta.hidden=false;return false})}catch(e){status(e.message);return}if(!privateData){if(!approval.pending())status('Guardado cancelado. El producto todavía no se registró.');return}clearApproval();
  let showAfter=null,uncertain=false;
  const saveKey=smart.key(),x={code,name,price,stock,cat,unit,privateData,internal:generated===code,localGenerated:localGenerated&&generated===code,at:previousPending?.at||Date.now()};
  if(previousPending&&(previousPending.name!==x.name||previousPending.price!==x.price||previousPending.stock!==x.stock||previousPending.cat!==x.cat||previousPending.unit!==x.unit)){status('Hay un envío anterior de este código. Conserva sus datos originales para verificarlo sin duplicar.');return;}
  if(bridgeUnavailable()||x.localGenerated){
   try{queueLocal(x,saveKey,!!previousPending);finishLocal(x);}catch(e){status(e.message);}return;
  }
  try{savePending(x,saveKey);}catch(e){status(e.message);return;}
  lockAlta(true);status('Enviando alta a Windows…');
  const slowNotice=setTimeout(()=>{if(busy&&smart.key()===saveKey)status('Windows aún no confirma. No cierres ni vuelvas a registrar el código.')},3500);
  try{
   const result=await request({action:'create',code,name,price,stock,cat,unit,photo:nv28Data||''});
   showAfter=acceptProduct(result,x,saveKey);
   window.dispatchEvent(new CustomEvent('navarro:v29:confirmed',{detail:{type:'Alta aceptada por Windows',code,name,after:price}}));
  }catch(error){
   if([400,401,403,404,409,415,422].includes(error.http)&&saveKey===smart.key()){
    localStorage.removeItem(pendingKey(saveKey,code));status(error.message+' Se conserva el borrador.');
   }else{
    try{queueLocal(x,saveKey,true);uncertain=false;showAfter={local:true,x};}
    catch(e){uncertain=true;status('No llegó la confirmación. '+e.message+' Conservamos el borrador.');}
   }
  }finally{
   clearTimeout(slowNotice);lockAlta(false);
   if(!showAfter&&smart.valid()&&!mask.hidden)smart.persist();
   if(showAfter?.local)finishLocal(showAfter.x);else finishConfirmed(showAfter);
  }
  if(uncertain&&saveKey===smart.key())void verifyOnly(true);
 }
 function altaSyncState(){
  const key=smart.key();if(!key)return null;
  const rows=queuedEntries(key),codes=new Set(rows.map(x=>x.code));
  const pending=new Set(),privatePending=new Set();
  const review=new Set(rows.filter(x=>x.conflict).map(x=>x.code));
  let invalid=0;
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);if(!k?.startsWith(key+':'))continue;
   if(k.startsWith(localPrefix(key))){
    if(!rows.some(x=>localRowKey(key,x)===k))invalid++;
   }else if(k.startsWith(key+':alta-pendiente-v3207:')){
    const code=k.slice((key+':alta-pendiente-v3207:').length);
    try{if(!readPending(code,key))throw Error();codes.add(code);pending.add(code)}catch{invalid++}
   }else if(k.startsWith(key+':private-pending:')){
    const code=k.slice((key+':private-pending:').length);
    try{const x=JSON.parse(localStorage.getItem(k));if(!RE_CODE.test(code)||x?.code!==code)throw Error();privatePending.add(code)}catch{invalid++}
   }
  }
  return {pendientes:codes.size,locales:rows.length,sinAcuse:pending.size,revision:review.size,privados:privatePending.size,ilegibles:invalid,sincronizando:!!queueSync};
 }
 window.NAVARRO_ALTAS_LOCALES_V3310=Object.freeze({
  estadoSincronizacion:altaSyncState,
  fichas:()=>queuedEntries().map(x=>({id:x.id,code:x.code,originalCode:x.originalCode||x.code,name:x.name,price:x.price,stock:x.stock,cat:x.cat,unit:x.unit,photo:x.photo,needsReserve:!!x.needsReserve,conflict:!!x.conflict})),
  resueltas:()=>resolvedRows().map(({key,...x})=>x),
  dependencia:localDependency,resolver:resolveDependency,sincronizar:syncLocal
 });
 window.addEventListener('storage',e=>{if(e.key?.includes(':alta-local-v3309:'))paintQueue()});
 paintQueue();window.addEventListener('online',()=>{queueLast=0;void syncLocal()});window.addEventListener('pageshow',()=>{paintQueue();void syncLocal()});setInterval(()=>{if(!document.hidden){paintQueue();void syncLocal()}},5000);
 visible();window.addEventListener('pageshow',()=>{visible();void refreshIfNeeded()});window.addEventListener('navarro:stock-refresh',()=>{visible();if(!document.hidden)void refreshIfNeeded()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshIfNeeded()});window.addEventListener('online',()=>{lastAttempt=0;failures=0;void refreshIfNeeded()});
 setTimeout(()=>{visible();paintQueue();void syncLocal();void refreshIfNeeded()},1500);
 setInterval(()=>{if(!document.hidden){visible();void refreshIfNeeded()}},5000);
 window.NAVARRO_ALTAS_SYNC_V3083=Object.freeze({authorized,refreshIfNeeded,estado:()=>({lastSuccess,loading,failures})});
 // V3101: preparar una ficha nueva, nunca editar ni guardar la original.
 window.NAVARRO_DUPLICAR_V3101=Object.freeze({
 async abrir(code){
  if(!authorized()||busy||!mask.hidden)throw Error('Abre esta función desde una caja reconocida, sin otra alta abierta.');
  const p=window.NAVARRO_COTIZAR_DATOS_V3101?.get(code);
  if(!p)throw Error('Producto de origen no disponible.');
  const key=smart.key();
  if(localStorage.getItem(key+':draft'))throw Error('Hay un borrador de alta pendiente. Guárdalo o descártalo desde Agregar producto antes de duplicar.');
  button.click();
  if(mask.hidden||!smart.valid())throw Error('No se pudo abrir el registro autorizado.');
  form.elements.name.value=p.name.slice(0,110);
  form.elements.price.value=(p.officialCents/100).toFixed(2);
  form.elements.stock.value='0';
  form.elements.unit.value=p.unit;
  form.elements.cat.value=CATS.includes(p.cat)?p.cat:(window.NAVARRO_ALTAS_V3082.category(p.name)?.cat||'Todos');
  smart.refresh();smart.persist();
  status('Copia de '+p.id+'. Cambia el nombre/medida, asigna un código nuevo y revisa precio y existencia. La ficha original no cambia.');
  const note=document.createElement('button');note.type='button';note.className='nv23-wide';note.textContent='Usar foto del producto original';
  note.style.cssText='padding:10px;background:#e8f6ed;color:#155c39;border:1px solid #96c2a6;border-radius:8px';
  const previous=form.querySelector('[data-nv3101-copy]');previous?.remove();note.dataset.nv3101Copy='1';
  mask.querySelector('#nv28-image').prepend(note);
  const originalName=form.elements.name.value;
  note.onclick=async()=>{
   if(!smart.valid()||smart.key()!==key||busy||mask.hidden||photoPending)return;
   if(!confirm('¿La foto original representa correctamente la nueva medida o variante?'))return;
   const seq=++nv28Seq;photoPending=true;note.disabled=true;
   try{
    let jpeg='';
    if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo)&&p.photo.length<=70000)jpeg=p.photo;
    else if(/^\.\/altas-publicas-v25\/img\/[a-f0-9-]+\.jpg$/.test(p.photo))jpeg=await nv28FromWeb(new URL(p.photo,location.href).href);
    else if(/^[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(p.img))jpeg=await nv28FromWeb(new URL('./assets/'+p.img,location.href).href);
    else throw Error('La ficha no tiene un archivo individual de fotografía reutilizable.');
    if(seq!==nv28Seq||mask.hidden||!smart.valid()||smart.key()!==key)return;
    nv28Preview(jpeg,'Foto de NAVARRO · '+p.id);smart.persist();nv28Notice('Foto copiada. Comprueba que corresponda a la variante.');
   }catch(e){if(seq===nv28Seq)nv28Notice(e.message+' Puedes usar cámara, galería o recomendaciones.');}
   finally{if(seq===nv28Seq)photoPending=false;note.disabled=false;}
  };
  form.addEventListener('reset',()=>note.remove(),{once:true});
  form.elements.name.focus();form.elements.name.select();
  return true;
 }
 });

 // Entrada automática desde escáner: sustituye únicamente el borrador de alta de esta caja; nunca una ficha guardada.
 function validarEscaneoAlta(raw){
  const code=String(raw||'').trim().replace(/[\s-]/g,'');
  const key=smart.key();
  if(!key||busy)throw Error('Se necesita una caja autorizada y sin un guardado en curso.');
  if(!RE_CODE.test(code))throw Error('Código inválido.');
  if(window.NAVARRO_ALTAS_V3082.equivalentCodes(code).some(x=>window.NAVARRO_CATALOGO_V3083?.get?.(x)||window.NAVARRO_ALTAS_CONSULTA_V3082?.get?.(x)||window.NAVARRO_NUEVOS_PRODUCTOS_V23?.contains?.(x)))throw Error('El producto ya existe. Continúa escaneando para venderlo.');
  return {code,key};
 }
 function desdeEscaner(raw){
  const {code,key}=validarEscaneoAlta(raw);
  if(!mask.hidden)close();
  // Cerrar primero: close() puede persistir el formulario anterior. Limpiar solo el borrador de esta caja.
  try{localStorage.removeItem(key+':draft')}catch{throw Error('No se pudo descartar el borrador local. No se abrió otra alta.')}
  if(smart.key()!==key||busy)throw Error('La caja cambió o está guardando.');
  button.click();
  if(mask.hidden||!smart.valid()||smart.key()!==key)throw Error('No se pudo abrir el alta autorizada.');
  codeField.value=code;
  const error=checkAlta('code');
  if(error){setAltaStep('code');smart.refresh();status(error);return false}
  smart.refresh();smart.persist();
  if(mobileAlta())setAltaStep('name');
  status('Código capturado: '+code+'. Completa el producto para guardarlo.');
  try{fields.name.focus({preventScroll:true})}catch{fields.name.focus()}
  return true;
 }
 if(supplierReply){
  history.replaceState(history.state,'',location.pathname+location.search);
  const start=()=>{if(!supplierReply||busy||!mask.hidden||!smart.key())return false;
   button.click();
   if(mask.hidden)return false;
   const barcode=supplierLaunch[2];
   if(barcode&&!codeField.value){
    codeField.value=barcode;smart.refresh();smart.persist();
   }
   return true;
  };
  if(!start()){
   const deadline=Date.now()+9000;
   const timer=setInterval(()=>{if(start()||Date.now()>=deadline)clearInterval(timer);},300);
  }
 }
 window.NAVARRO_AGREGAR_PRODUCTOS_V25=Object.freeze({version:28,build:3232,recargar:load,validarEscaneoAlta,desdeEscaner});
})();
