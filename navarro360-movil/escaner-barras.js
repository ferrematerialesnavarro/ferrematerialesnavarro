/* NAVARRO 360: escáner V8 CONTINUO. Cámara abierta, carrito directo, próximo código listo. */
(function(){
'use strict';
if(window.NAVARRO_ESCANER_INSTALADO)return;
window.NAVARRO_ESCANER_INSTALADO=true;
var CDN='https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js';
var overlay=null,reader=null,loading=null,opening=false,busy=false,closed=true,unknown='',unknownAt=0;
var photoReader=null,photoStop=null,photoBusy=false;
var activeTrack=null,zoomCaps=null,torchOn=false,audioContext=null;
var session=0,lastCode='',lastProduct=null,sessionUnits=0,sessionCodes=new Set(),nextAllowedAt=0;
var altLoading=null,altTimer=null,altEpoch=0,altState='sin iniciar';
var altHits=0,altFrames=0,altCandidate='',altCandidateAt=0,altConfirmations=0,primaryHits=0,diagVisible=false;
const MIN_BETWEEN_PRODUCTS_MS=220;
let altCandidatePhase=null,altCandidateFrame=-1;
let unknownCandidate='',unknownCandidateAt=0,lastPrimaryKnown=0,scanRevision=0,photoPicking=false,photoReturnTimer=0,cameraStarting=null;
let quaggaBusy=false,quaggaTimedOut=false;
let lensChoice='',lensList=[],controlQueue=Promise.resolve(),zoomTimer=0,returnTimer=0,smallCode=false,snapshotCanvas=null;
const isiPhone=()=>/iPhone|iPod/i.test(navigator.userAgent);

/* V3327: piloto exclusivo del iPhone activado localmente. */
const IP_KEY='navarro-iphone-piloto-v3327',IP_OFF_KEY='navarro-iphone-clasico-v3328',IP_CODE='746219';
let ipHold=false,ipProduct=null,ipAdjusting=false,ipTaps=0,ipTapAt=0,ipNotice='';
function ipDevice(){try{return JSON.parse(localStorage.getItem('navarro-inventario-device-v22')||'null')?.deviceId||'local-iphone'}catch{return 'local-iphone'}}
function advancedLinked(){
 try{
  const read=k=>JSON.parse(localStorage.getItem(k)||'null'),device=read('navarro-inventario-device-v22'),done=read('navarro-v3070-caja-confirmada'),sales=read('navarro-ventas-equipo'),pair=read('navarro360_print_bridge_pair_v1');
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,token=v=>typeof v==='string'&&/^[a-f0-9]{64}$/i.test(v);
  const box=localStorage.getItem('navarro360_codigo_caja_v1');
  const confirmed=done&&done.box===box&&done.deviceId===device?.deviceId&&done.url===pair?.url;
  // Una caja nueva podrá recibir la mejora si el enlace local confirmado coincide.
  // Sin comprobante de vínculo, aceptar únicamente los perfiles históricos válidos.
  const linkedBox=typeof box==='string'&&/^[A-Z0-9][A-Z0-9 _-]{1,49}$/.test(box)&&!['INVITADO','VISITANTE','ADMIN','ADMINISTRADOR'].includes(box)&&(confirmed||(!done&&['COMPUTADORA','PABLO','DIANA','GOLI','CARLOS'].includes(box)));
  return !!(linkedBox&&sales?.caja===box&&uuid.test(device?.deviceId||'')&&token(device?.deviceToken)&&token(sales?.token)&&token(pair?.token)&&typeof pair?.url==='string'&&pair.url===sales.url);
 }catch{return false}
}
function ipPabloLinked(){return isiPhone()&&localStorage.getItem('navarro360_codigo_caja_v1')==='PABLO'&&advancedLinked()}
function ipEnabled(){if(!isiPhone())return false;try{const id=ipDevice();if(localStorage.getItem(IP_OFF_KEY)===id)return false;return ipPabloLinked()||localStorage.getItem(IP_KEY)===id}catch{return false}}
function ipSet(on){if(!isiPhone())return false;try{const id=ipDevice();if(on){localStorage.setItem(IP_KEY,id);localStorage.removeItem(IP_OFF_KEY)}else{localStorage.removeItem(IP_KEY);localStorage.setItem(IP_OFF_KEY,id)}return on?ipEnabled():!ipEnabled()}catch{return false}}
function ipMode(){return ipEnabled()&&!inventoryMode&&!faltantesInput}
// V3342: misma lectura flexible para cajas vinculadas; conservar la hoja exclusiva del piloto.
// No habilita privilegios, permisos de cámara ni acciones comerciales. El lector HID no cambia.
// Si una cámara no admite las capacidades avanzadas, los motores primario/alternativo siguen activos.
function advancedCamera(){
 if(inventoryMode||faltantesInput||!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)return false;
 if(ipMode())return true;
 if(isiPhone())try{if(localStorage.getItem(IP_OFF_KEY)===ipDevice())return false}catch{return false}
 return advancedLinked();
}
function phoneCamera(){return isiPhone()||advancedCamera()}
function ipLink(){if(!isiPhone())return;try{const u=new URL(location.href),v=u.searchParams.get('nvip14');if(v!==IP_CODE&&v!=='off')return;if(ipSet(v===IP_CODE))ipNotice=v==='off'?'Escáner clásico restaurado.':'Escáner iPhone activado únicamente aquí.';u.searchParams.delete('nvip14');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}catch{}}

// Localizador visual de franjas, independiente del decodificador de datos.
// Devuelve únicamente geometría: jamás un código ni una autorización de venta.
function ipLocatePixels(rgba,w,h){
 if(!rgba||w<80||h<60||rgba.length<w*h*4)return null;
 const gray=new Uint8Array(w*h);
 for(let i=0,j=0;i<gray.length;i++,j+=4)gray[i]=(rgba[j]*77+rgba[j+1]*150+rgba[j+2]*29)>>8;
 function scan(vertical){
  const W=vertical?h:w,H=vertical?w:h;
  const pix=vertical?(x,y)=>gray[x*w+y]:(x,y)=>gray[y*w+x];
  const x0=Math.max(3,Math.floor(W*.07)),x1=Math.min(W-3,Math.ceil(W*.93));
  const y0=Math.floor(H*.10),y1=Math.ceil(H*.90),step=3,gap=Math.max(5,Math.round(W*.025));
  const groups=[];let best=null;
  for(let y=y0;y<y1;y+=step){
   let sign=0,last=0,left=0,n=0,strength=0,previous=0;const segments=[];
   const finish=()=>{const span=last-left;
    if(n>=16&&span>=Math.max(38,W*.09)&&span<=W*.82&&n/span>=.15&&n/span<=.95&&strength/n>=22)segments.push({l:left,r:last,n,s:strength/n});
    sign=0;last=0;left=0;n=0;strength=0;previous=0;
   };
   for(let x=x0;x<x1;x++){
    const v=pix(x+1,y)-pix(x-1,y),mag=Math.abs(v);if(mag<18)continue;
    const sg=v>0?1:-1;
    if(n&&x-last>gap)finish();
    if(!n){left=x;last=x;n=1;sign=sg;strength=mag;previous=mag;continue}
    if(sg===sign){if(mag>previous){last=x;strength+=mag-previous;previous=mag}continue}
    n++;last=x;sign=sg;strength+=mag;previous=mag;
   }
   finish();
   for(const row of segments){
    let match=null,over=0;
    for(const g of groups){
     if(y-g.last>step*2||y===g.last)continue;
     const width=row.r-row.l,pwidth=g.pr-g.pl;const ratio=Math.min(width,pwidth)/Math.max(width,pwidth);
     const overlap=Math.max(0,Math.min(row.r,g.pr)-Math.max(row.l,g.pl))/Math.min(width,pwidth);
     if(ratio>.68&&overlap>.72&&overlap>over){match=g;over=overlap}
    }
    if(!match){match={x0:row.l,x1:row.r,y0:y,y1:y,last:y,pl:row.l,pr:row.r,rows:0,score:0};groups.push(match)}
    match.x0=Math.min(match.x0,row.l);match.x1=Math.max(match.x1,row.r);match.y1=y;match.last=y;match.pl=row.l;match.pr=row.r;match.rows++;match.score+=row.n*Math.min(2,row.s/38);
   }
  }
  for(const g of groups){
   const width=g.x1-g.x0,height=g.y1-g.y0+step,aspect=width/height;
   if(g.rows<5||height<12||aspect<1.25||aspect>11||width>W*.88)continue;
   const score=g.score*Math.min(1.25,aspect/1.8);
   if(!best||score>best.score){const pad=3;best=vertical?{x0:Math.max(0,g.y0-pad),x1:Math.min(w,g.y1+pad),y0:Math.max(0,g.x0-pad),y1:Math.min(h,g.x1+pad),score}:{x0:Math.max(0,g.x0-pad),x1:Math.min(w,g.x1+pad),y0:Math.max(0,g.y0-pad),y1:Math.min(h,g.y1+pad),score}}
  }
  return best;
 }
 const a=scan(false),b=scan(true),best=!a?b:!b?a:a.score>=b.score?a:b;
 return best?{x:best.x0/w,y:best.y0/h,w:(best.x1-best.x0)/w,h:(best.y1-best.y0)/h,score:best.score}:null;
}




/* Reconocimiento directo EAN-13/UPC-A con checksum, sin JPEG ni red.
   Solo optimización: los motores originales siguen siendo el respaldo. */
const IP_EAN_L=[[3,2,1,1],[2,2,2,1],[2,1,2,2],[1,4,1,1],[1,1,3,2],[1,2,3,1],[1,1,1,4],[1,3,1,2],[1,2,1,3],[3,1,1,2]];
const IP_EAN_G=IP_EAN_L.map(x=>x.slice().reverse());
const IP_EAN_PARITY=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
function ipEANChecksum(value){
 if(!/^\d{13}$/.test(value))return false;
 let sum=0;for(let i=0;i<12;i++)sum+=Number(value[i])*(i%2?3:1);
 return (sum+Number(value[12]))%10===0;
}
function ipEANDigit(runs,start,tables,flex=false){
 const v=runs.slice(start,start+4).map(x=>x.n),total=v.reduce((a,b)=>a+b,0);if(v.length!==4||total<=0)return null;
 const p=v.map(x=>x*7/total);let best=null,second=Infinity;
 for(const [parity,patterns] of tables)for(let digit=0;digit<10;digit++){
  const pat=patterns[digit],error=p.reduce((a,x,i)=>a+Math.abs(x-pat[i]),0);
  if(!best||error<best.error){if(best)second=best.error;best={digit,parity,error}}else if(error<second)second=error;
 }
 return best&&best.error<=(flex?1.86:1.65)&&second-best.error>=(flex?.10:.06)?best:null;
}
function ipEANLine(values,flex=false){
 let lo=255,hi=0;for(const a of values){if(a<lo)lo=a;if(a>hi)hi=a}
 if(hi-lo<42)return null;
 for(const fraction of [.50,.42,.58]){
  const threshold=lo+(hi-lo)*fraction,runs=[];
  for(const v of values){const dark=v<threshold,old=runs[runs.length-1];if(old?.dark===dark)old.n++;else runs.push({dark,n:1})}
  for(let k=0;k+59<=runs.length;k++){
   if(!runs[k].dark)continue;
   const seq=runs.slice(k,k+59),span=seq.reduce((a,r)=>a+r.n,0),module=span/95;
   if(module<.8||module>20)continue;
   const guards=[0,1,2,27,28,29,30,31,56,57,58];
   if(flex){if([[0,1,2],[27,28,29,30,31],[56,57,58]].some(group=>{const u=group.reduce((sum,i)=>sum+seq[i].n,0)/group.length;return u<module*.38||u>module*2.1||group.some(i=>Math.abs(seq[i].n-u)>Math.max(.95,u*.75))}))continue;}else if(guards.some(i=>Math.abs(seq[i].n-module)>Math.max(.9,module*.72)))continue;
   let left='',right='',parity='',err=0,ok=true;
   for(let i=0;i<6&&ok;i++){const d=ipEANDigit(seq,3+i*4,[['L',IP_EAN_L],['G',IP_EAN_G]],flex);if(!d){ok=false;break}left+=d.digit;parity+=d.parity;err+=d.error}
   if(!ok)continue;const prefix=IP_EAN_PARITY.indexOf(parity);if(prefix<0)continue;
   for(let i=0;i<6&&ok;i++){const d=ipEANDigit(seq,32+i*4,[['R',IP_EAN_L]],flex);if(!d){ok=false;break}right+=d.digit;err+=d.error}
   if(!ok||err>(flex?14:12))continue;
   const value=String(prefix)+left+right;if(ipEANChecksum(value))return value;
  }
 }
 return null;
}
function ipFastEAN(rgba,w,h,box){
 if(!rgba||!box||w<70||h<25)return null;
 const vertical=box.h*h>box.w*w*1.35;
 const x0=Math.max(0,Math.floor((box.x-box.w*.18)*w)),x1=Math.min(w,Math.ceil((box.x+box.w*1.18)*w)),y0=Math.max(0,Math.floor((box.y-box.h*.18)*h)),y1=Math.min(h,Math.ceil((box.y+box.h*1.18)*h));
 const lum=(x,y)=>{const i=(y*w+x)*4;return (rgba[i]*77+rgba[i+1]*150+rgba[i+2]*29)>>8};
 for(const f of [.5,.30,.70,.16,.84]){
  const line=[];
  if(vertical){const x=Math.max(x0,Math.min(x1-1,Math.round((box.x+f*box.w)*w)));for(let y=y0;y<y1;y++)line.push(lum(x,y))}
  else{const y=Math.max(y0,Math.min(y1-1,Math.round((box.y+f*box.h)*h)));for(let x=x0;x<x1;x++)line.push(lum(x,y))}
  if(line.length<90)continue;
  const hit=ipEANLine(line)||ipEANLine(line.reverse());if(hit)return hit;
 }
 return null;
}


function ipGradAngle(rgba,w,h,box){
 const lum=(x,y)=>{const i=(y*w+x)*4;return (rgba[i]*77+rgba[i+1]*150+rgba[i+2]*29)>>8};
 const x0=Math.max(2,Math.floor(box.x*w)),x1=Math.min(w-2,Math.ceil((box.x+box.w)*w)),y0=Math.max(2,Math.floor(box.y*h)),y1=Math.min(h-2,Math.ceil((box.y+box.h)*h));
 let xx=0,yy=0,xy=0,n=0;
 const step=Math.max(2,Math.round(Math.min(x1-x0,y1-y0)/65));
 for(let y=y0;y<y1;y+=step)for(let x=x0;x<x1;x+=step){
  const dx=lum(x+1,y)-lum(x-1,y),dy=lum(x,y+1)-lum(x,y-1);
  if(Math.abs(dx)+Math.abs(dy)<30)continue;
  xx+=dx*dx;yy+=dy*dy;xy+=dx*dy;n++;
 }
 const trace=xx+yy,quality=trace?Math.hypot(xx-yy,2*xy)/trace:0;
 return n>20&&quality>=.25?{angle:.5*Math.atan2(2*xy,xx-yy),quality}:null;
}
function ipLocalContrast(line){
 const radius=Math.max(9,Math.round(line.length/14)),out=[];
 for(let i=0;i<line.length;i++){
  let lo=255,hi=0;for(let j=Math.max(0,i-radius);j<=Math.min(line.length-1,i+radius);j++){lo=Math.min(lo,line[j]);hi=Math.max(hi,line[j])}
  out.push(hi-lo>=34?(line[i]-lo)*255/(hi-lo):line[i]);
 }
 return out;
}
function ipFlexEAN(rgba,w,h,box){
 if(!rgba||!box||w<70||h<25)return null;
 const centerX=(box.x+box.w/2)*w,centerY=(box.y+box.h/2)*h,bw=box.w*w,bh=box.h*h;
 const base=bh>bw*1.35?Math.PI/2:0,estimate=ipGradAngle(rgba,w,h,box),main=estimate?.angle??base;
 const clamp=(x,n)=>Math.max(0,Math.min(n-1,x));
 function lum(x,y){
  x=clamp(x,w);y=clamp(y,h);const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
  const pix=(px,py)=>{const at=(clamp(py,h)*w+clamp(px,w))*4;return (rgba[at]*77+rgba[at+1]*150+rgba[at+2]*29)>>8};
  return pix(ix,iy)*(1-fx)*(1-fy)+pix(ix+1,iy)*fx*(1-fy)+pix(ix,iy+1)*(1-fx)*fy+pix(ix+1,iy+1)*fx*fy;
 }
 const deg=Math.PI/180;
 const angles=[main,main+7*deg,main-7*deg,main+16*deg,main-16*deg,base+25*deg,base-25*deg];
 const unique=[];for(const v of angles){if(!unique.some(a=>Math.abs(Math.sin(a-v))<.055))unique.push(v)}
 let rays=0;
 function attempt(angle,offset,curve,normalize,expand=1.17){
  if(++rays>36)return null;
  const c=Math.cos(angle),s=Math.sin(angle);
  const length=Math.min(Math.hypot(w,h),Math.abs(c)*bw+Math.abs(s)*bh)*expand,minor=Math.abs(s)*bw+Math.abs(c)*bh;
  if(length<85)return null;
  const half=length/2,px=-s,py=c,values=[];
  // Muestreo inclinado o curvo: las barras siguen intactas, solo se cambia la trayectoria.
  const step=length<260?.75:1;
  for(let t=-half;t<=half;t+=step){
   const bow=(offset+curve*(t/half)**2)*minor;
   const x=centerX+c*t+px*bow,y=centerY+s*t+py*bow;
   if(x<0||y<0||x>w-1||y>h-1)continue;
   values.push(lum(x,y));
  }
  if(values.length<95)return null;
  const read=v=>ipEANLine(v,true)||ipEANLine(v.slice().reverse(),true);
  const hit=read(values);if(hit)return hit;
  return normalize?read(ipLocalContrast(values)):null;
 }
 for(let i=0;i<unique.length;i++){
  const angle=unique[i];
  for(const offset of i<2?[0,-.12,.12]:[0]){const result=attempt(angle,offset,0,i<2);if(result)return result;}
 }
 for(const curve of [-.15,.15,-.28,.28]){
  for(const offset of [0,-.10,.10]){const result=attempt(main,offset,curve,true);if(result)return result;}
 }
 for(const angle of [main,main+7*deg,main-7*deg])for(const off of [0,-.3,.3,-.45,.45]){const result=attempt(angle,off,0,true,1.38);if(result)return result;}
 return null;
}

let ipFastCandidate='',ipFastAt=0,ipFastFrame=NaN,ipFastReadCanvas=null,ipFastReadCtx=null;
function ipFastReset(){ipFastCandidate='';ipFastAt=0;ipFastFrame=NaN}
function ipFastRead(video,data,w,h,box){
 if(!advancedCamera()||closed||busy||opening||ipHold||photoBusy||photoPicking||!video||!Number.isFinite(video.currentTime)||video.currentTime===ipFastFrame)return;
 const now=Date.now(),frame=video.currentTime;ipFastFrame=frame;
 let code=ipFastEAN(data,w,h,box),flexFrame=null;
 if(!code&&box.score>=600){
  try{
   // El recorte usa píxeles originales, no zoom digital ni compresión JPEG.
   const vw=video.videoWidth,vh=video.videoHeight;
   const orientation=ipGradAngle(data,w,h,box),skew=orientation&&Math.abs(Math.sin(2*orientation.angle))>.31;
   const vertical=box.h*h>box.w*w*1.35,mx=skew?(vertical?.55:.28):.19,my=skew?(vertical?.28:.55):.2;
   const left=Math.max(0,(box.x-box.w*mx)*vw),top=Math.max(0,(box.y-box.h*my)*vh);
   const right=Math.min(vw,(box.x+box.w*(1+mx))*vw),bottom=Math.min(vh,(box.y+box.h*(1+my))*vh);
   const cw=right-left,ch=bottom-top,ratio=Math.min(1,840/Math.max(cw,ch));
   const rw=Math.round(cw*ratio),rh=Math.round(ch*ratio);
   if(rw>=70&&rh>=25&&Math.max(rw,rh)>Math.max(w*box.w,h*box.h)*1.3){
    if(!ipFastReadCanvas){ipFastReadCanvas=document.createElement('canvas');ipFastReadCtx=ipFastReadCanvas.getContext('2d',{willReadFrequently:true})}
    if(ipFastReadCtx){
     if(ipFastReadCanvas.width!==rw)ipFastReadCanvas.width=rw;if(ipFastReadCanvas.height!==rh)ipFastReadCanvas.height=rh;
     ipFastReadCtx.drawImage(video,left,top,cw,ch,0,0,rw,rh);
     const mapped={x:(box.x*vw-left)/cw,y:(box.y*vh-top)/ch,w:box.w*vw/cw,h:box.h*vh/ch};
     const detailed=ipFastReadCtx.getImageData(0,0,rw,rh).data;code=ipFastEAN(detailed,rw,rh,mapped);
     if(!code)flexFrame={data:detailed,w:rw,h:rh,box:mapped};
    }
   }
  }catch{}
 }
 if(!code){box.flex=true;code=ipFlexEAN(data,w,h,box);if(!code&&flexFrame)code=ipFlexEAN(flexFrame.data,flexFrame.w,flexFrame.h,flexFrame.box)}
 if(!code||!ipEANChecksum(code)){if(now-ipFastAt>650){ipFastCandidate='';ipFastAt=0}return}
 const product=productFor(code);
 if(!product||product.code===lastCode){ipFastCandidate='';ipFastAt=0;return}
 // Exigir coincidencia de dos capturas distintas y producto presente en catálogo.
 if(ipFastCandidate===product.code&&now-ipFastAt<=650){
  ipFastCandidate='';ipFastAt=0;lastPrimaryKnown=now;altCandidate='';altConfirmations=0;
  void decoded(code,'alternative');return;
 }
 ipFastCandidate=product.code;ipFastAt=now;
}

let ipTrackTimer=0,ipTrackEpoch=0,ipCanvas=null,ipCtx=null,ipCandidate=null,ipCandidateAt=0,ipVisualState='';
function ipLayer(){
 const host=overlay?.querySelector('#nav-scan-camera'),video=host?.querySelector('video');
 if(!host||!video)return null;
 let layer=host.querySelector('#nv-ip-localizer');
 if(!layer){
  layer=document.createElementNS('http://www.w3.org/2000/svg','svg');layer.id='nv-ip-localizer';layer.setAttribute('viewBox','0 0 1000 1000');layer.setAttribute('preserveAspectRatio','none');layer.setAttribute('aria-hidden','true');layer.setAttribute('focusable','false');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('fill','none');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');path.setAttribute('stroke-width','3');path.setAttribute('vector-effect','non-scaling-stroke');layer.appendChild(path);host.appendChild(layer);
 }
 const hr=host.getBoundingClientRect(),vr=video.getBoundingClientRect();if(vr.width<1||vr.height<1)return null;
 layer.style.left=(vr.left-hr.left)+'px';layer.style.top=(vr.top-hr.top)+'px';layer.style.width=vr.width+'px';layer.style.height=vr.height+'px';
 return layer;
}
function ipDraw(){
 if(!advancedCamera()||!overlay)return;
 const prior=overlay.querySelector('#nv-ip-localizer');
 if(!ipCandidate||(!ipHold&&Date.now()-ipCandidateAt>550)){if(prior)prior.style.display='none';return}
 const layer=ipLayer();if(!layer)return;
 const b=ipCandidate,x=Math.max(0,b.x*1000-9),y=Math.max(0,b.y*1000-9),r=Math.min(1000,(b.x+b.w)*1000+9),bottom=Math.min(1000,(b.y+b.h)*1000+9),dx=Math.min(70,(r-x)*.28),dy=Math.min(70,(bottom-y)*.4);
 layer.querySelector('path').setAttribute('d','M '+(x+dx)+' '+y+' H '+x+' V '+(y+dy)+' M '+(r-dx)+' '+y+' H '+r+' V '+(y+dy)+' M '+x+' '+(bottom-dy)+' V '+bottom+' H '+(x+dx)+' M '+r+' '+(bottom-dy)+' V '+bottom+' H '+(r-dx));
 layer.querySelector('path').setAttribute('stroke',ipVisualState==='confirm'?'#55ffab':'#ffde56');layer.style.display='block';
}
function ipSample(){
 const video=overlay?.querySelector('#nav-scan-camera video');if(!video||video.readyState<2||!video.videoWidth||!video.videoHeight||document.hidden)return;
 try{
  if(!ipCanvas){ipCanvas=document.createElement('canvas');ipCtx=ipCanvas.getContext('2d',{willReadFrequently:true})}
  if(!ipCtx)return;
  const ratio=Math.min(1,400/video.videoWidth,520/video.videoHeight),w=Math.max(80,Math.round(video.videoWidth*ratio)),h=Math.max(60,Math.round(video.videoHeight*ratio));
  if(ipCanvas.width!==w)ipCanvas.width=w;if(ipCanvas.height!==h)ipCanvas.height=h;
  ipCtx.drawImage(video,0,0,w,h);const pixels=ipCtx.getImageData(0,0,w,h).data,box=ipLocatePixels(pixels,w,h);
  if(box&&box.score>=450){ipCandidate=box;ipCandidateAt=Date.now();if(!ipHold&&ipVisualState==='confirm'&&Date.now()>=nextAllowedAt)ipVisualState='';}
  else if(Date.now()-ipCandidateAt>350)ipCandidate=null;
  ipDraw();
  if(box&&box.score>=450)ipFastRead(video,pixels,w,h,box);
 }catch{}
}
function ipStopTrack(){
 ipTrackEpoch++;clearTimeout(ipTrackTimer);ipTrackTimer=0;ipCandidate=null;ipCandidateAt=0;ipVisualState='';ipFastReset();
 const layer=overlay?.querySelector('#nv-ip-localizer');if(layer)layer.remove();
}
function ipStartTrack(token){
 ipStopTrack();if(!advancedCamera())return;const epoch=ipTrackEpoch;
 const frame=()=>{
  if(epoch!==ipTrackEpoch||closed||token!==session||!advancedCamera())return;
  if(!opening&&!busy&&!ipHold&&!photoBusy&&!photoPicking&&!pendingAlta&&!document.hidden)ipSample();
  const modest=!isiPhone()&&Number.isFinite(navigator.hardwareConcurrency)&&navigator.hardwareConcurrency<=4;
  ipTrackTimer=setTimeout(frame,document.hidden||ipHold?250:modest?(ipCandidate?125:170):ipCandidate?90:120);
 };
 ipTrackTimer=setTimeout(frame,90);
}
function ipSearching(on){if(!ipMode()||!overlay)return;const el=overlay.querySelector('#nv-ip-searching');if(el)el.hidden=!on}
function ipGuide(state=''){
 if(!advancedCamera()||!overlay)return;
 ipVisualState=state;ipSearching(state==='detect');
 if(!state){ipCandidate=null;ipCandidateAt=0}
 if(state==='detect'&&(!ipCandidate||Date.now()-ipCandidateAt>500))ipSample();
 ipDraw();
}
function ipCrop(w,h){
 const b=ipCandidate;if(!advancedCamera()||!b||Date.now()-ipCandidateAt>550)return null;
 const px=Math.max(.028,b.w*(b.flex?.42:.25)),py=Math.max(.035,b.h*(b.flex?.7:.45));
 const left=Math.max(0,(b.x-px)*w),top=Math.max(0,(b.y-py)*h),right=Math.min(w,(b.x+b.w+px)*w),bottom=Math.min(h,(b.y+b.h+py)*h);
 return right-left>=60&&bottom-top>=45?{x:left,y:top,w:right-left,h:bottom-top}:null;
}

function ipReset(){ipHold=false;ipProduct=null;ipAdjusting=false;ipFastReset();ipGuide();const s=overlay?.querySelector('#nv-ip-sheet');if(s)s.hidden=true}
function ipResume(){if(closed||ipAdjusting)return;ipReset();lastPrimaryKnown=0;nextAllowedAt=0;altCandidate='';altConfirmations=0;altCandidateAt=0;setStatus('Escanea el siguiente código dentro del recuadro.')}
function ipQty(p){try{return Number(window.NAVARRO_CARRITO_EN_VIVO_V66?.snapshot?.()[p.code]||0)}catch{return 0}}
function ipShow(p){
 if(!ipMode()||!overlay)return;ipHold=true;ipProduct=p;ipGuide('confirm');
 const sheet=overlay.querySelector('#nv-ip-sheet');if(!sheet)return;const q=ipQty(p);let quote=null,row=null;
 try{quote=window.NAVARRO_COTIZAR_DATOS_V3101?.get?.(p.code);row=window.NAVARRO_BORRADOR_CARRITO?.capture?.().rows?.find(r=>r.id===p.code)}catch{}
 const cost=window.NAVARRO_COST_CHECKOUT_V1?.active?.()===true;
 sheet.querySelector('#nv-ip-title').textContent=q?'✓ Agregado al carrito':'Producto retirado del carrito';sheet.querySelector('#nv-ip-name').textContent=p.name;sheet.querySelector('#nv-ip-code').textContent=p.code;sheet.querySelector('#nv-ip-qty').textContent=String(q);
 sheet.querySelector('#nv-ip-price').textContent=cost?'Costo en carrito':row&&Number.isSafeInteger(row.total)?'$'+(row.total/100).toFixed(2)+' en carrito':Number.isSafeInteger(quote?.cents)?'$'+(quote.cents/100).toFixed(2)+' por unidad':'Consulta el precio en el carrito';
 const media=sheet.querySelector('#nv-ip-photo'),ph=quote?.photo,atlas=window.NAVARRO_ATLAS,ix=atlas?.files?.[quote?.img];media.replaceChildren();
 if(typeof ph==='string'&&/^(?:data:image\/jpeg;base64,[A-Za-z0-9+/=]+|\.\/altas-publicas-v25\/img\/[a-f0-9-]+\.jpg)$/.test(ph)){const im=document.createElement('img');im.src=ph;im.alt=p.name;media.appendChild(im)}
 else if(Number.isInteger(ix)&&Number.isFinite(atlas?.size)&&Number.isFinite(atlas?.columns)){const span=document.createElement('span');span.className='product-sprite';span.style.backgroundPosition='-'+(ix%atlas.columns)*atlas.size+'px -'+Math.floor(ix/atlas.columns)*atlas.size+'px';span.style.backgroundSize=atlas.columns*atlas.size+'px '+atlas.rows*atlas.size+'px';media.appendChild(span)}
 else media.textContent='📦';
 const controls=!!row&&!row.special&&!cost&&Number.isInteger(q)&&q>0&&!ipAdjusting;
 sheet.querySelector('#nv-ip-minus').disabled=!controls;sheet.querySelector('#nv-ip-plus').disabled=!controls;sheet.querySelector('#nv-ip-continue').disabled=ipAdjusting;sheet.hidden=false;
}
async function ipAdjust(delta){
 if(!ipMode()||!ipHold||!ipProduct||closed||busy||ipAdjusting)return;
 const p=ipProduct,before=ipQty(p);let row;
 try{row=window.NAVARRO_BORRADOR_CARRITO?.capture?.().rows?.find(r=>r.id===p.code)}catch{}
 if(!row||row.special||window.NAVARRO_COST_CHECKOUT_V1?.active?.()||!Number.isInteger(before)||before<=0)return;
 ipAdjusting=true;ipShow(p);
 try{
  if(delta>0)await repeatLast();
  else{const b=document.querySelector('#cart-items [data-dec="'+p.code+'"]');if(!b)throw Error('Revisa el control del carrito.');b.click();if(ipQty(p)!==before-1)throw Error('No se confirmó la cantidad. Revisa el carrito.');sessionUnits=Math.max(0,sessionUnits-1);updateProgress()}
 }catch(e){setStatus(e.message||'Revisa la cantidad en el carrito.',true)}
 finally{ipAdjusting=false;if(!closed)ipShow(p)}
}
function ipSetup(){
 if(!isiPhone())return;
 const panel=overlay.querySelector('.nav-scan-panel'),sheet=document.createElement('section');sheet.id='nv-ip-sheet';sheet.hidden=true;sheet.setAttribute('aria-label','Producto escaneado');
 sheet.innerHTML='<div class="nv-ip-sheet-head"><strong id="nv-ip-title">✓ Agregado al carrito</strong><button type="button" id="nv-ip-cart">Ver carrito</button></div><div class="nv-ip-item"><div id="nv-ip-photo">📦</div><div><strong id="nv-ip-name"></strong><small id="nv-ip-code"></small><b id="nv-ip-price"></b><div class="nv-ip-quantity"><button type="button" id="nv-ip-minus" aria-label="Restar unidad">−</button><span id="nv-ip-qty"></span><button type="button" id="nv-ip-plus" aria-label="Sumar unidad">+</button></div></div></div><button type="button" id="nv-ip-continue">Seguir escaneando</button>';
 panel.appendChild(sheet);
 const searching=document.createElement('div');searching.id='nv-ip-searching';searching.hidden=true;searching.setAttribute('role','status');searching.innerHTML='<span aria-hidden="true"></span> Buscando artículo…';panel.appendChild(searching);
 sheet.querySelector('#nv-ip-minus').addEventListener('click',()=>void ipAdjust(-1));sheet.querySelector('#nv-ip-plus').addEventListener('click',()=>void ipAdjust(1));sheet.querySelector('#nv-ip-continue').addEventListener('click',ipResume);
 sheet.querySelector('#nv-ip-cart').addEventListener('click',async()=>{if(ipAdjusting||busy)return;await close();if(closed&&!closing&&!document.getElementById('drawer')?.classList.contains('open'))document.getElementById('cart-top')?.click()});
 overlay.querySelector('.nav-scan-head strong').addEventListener('click',()=>{
  if(Date.now()-ipTapAt>1700)ipTaps=0;ipTapAt=Date.now();if(++ipTaps<5)return;ipTaps=0;
  if(closed||busy||inventoryMode||faltantesInput)return;
  if(ipEnabled()){if(confirm('¿Volver al escáner clásico de este iPhone?')&&ipSet(false))void close();return}
  if(prompt('Activación privada · Escáner iPhone')===IP_CODE&&ipSet(true)){void close();alert('Escáner iPhone activado. Abre Escanear nuevamente.')}
 });
 const opt=document.createElement('button');opt.type='button';opt.id='nv-ip-classic';opt.textContent='Escáner clásico';opt.addEventListener('click',async()=>{if(ipAdjusting||busy||!confirm('¿Usar el lector clásico en este iPhone?'))return;if(ipSet(false)){await close();alert('Escáner clásico restaurado. Abre Escanear nuevamente.')}});panel.querySelector('.nav-scan-tools').appendChild(opt);
}
function ipQrbox(w,h){const width=Math.floor(w*.84),height=Math.floor(Math.min(width,h*.72));const host=overlay?.querySelector('#nav-scan-camera');if(host){host.style.setProperty('--ip-guide-x',((w-width)/2/w*100)+'%');host.style.setProperty('--ip-guide-y',((h-height)/2/h*100)+'%');host.style.setProperty('--ip-guide-h',(height/h*100)+'%')}return {width,height}}
function ipOptions(options){
 if(!advancedCamera())return options;
 // En equipos modestos conserva la carga del motor primario; lectura flexible sigue.
 const modest=Number.isFinite(navigator.hardwareConcurrency)&&navigator.hardwareConcurrency<=4;
 return {...options,fps:modest&&!isiPhone()?12:16,disableFlip:false,qrbox:ipQrbox};
}
ipLink();

let assistTimer=0,assistManual=false,assistDone=false,assistRead=false,tapFocusAt=0;
function rearLenses(devices){return devices.filter(d=>d.kind==='videoinput'&&d.deviceId&&/(back|rear|environment|traser|posterior|rück|arrière)/i.test(d.label||'')&&!/(front|frontal|delantera|true.?depth)/i.test(d.label||''))}
const secondaryLens=/ultra|tele|macro|dual|triple|0[.,]5/i;
function mainLens(devices){
 const rear=rearLenses(devices).filter(d=>!secondaryLens.test(d.label||''));
 return rear.find(d=>/(?:wide|angular|principal|main|^back camera$|^rear camera$|cámara (?:trasera|posterior)$)/i.test(d.label||''))||(rear.length===1?rear[0]:null);
}
function stopAutoAssist(){assistManual=true;clearTimeout(assistTimer);}
function scheduleAutoAssist(track){
 clearTimeout(assistTimer);
 if(!isiPhone()||assistManual||assistDone||assistRead||!track)return;
 const token=session, rev=scanRevision;
 assistTimer=setTimeout(async()=>{
  if(!activeSession(token)||track!==activeTrack||assistRead||assistManual||assistDone||scanRevision!==rev||busy||opening||photoBusy||photoPicking||pendingAlta||countSelection||document.hidden)return;
  assistDone=true;
  const caps=zoomCaps?.zoom,settings=track.getSettings?.()||{};
  if(!advancedCamera()&&caps&&Number.isFinite(settings.zoom)&&settings.zoom<1.45&&caps.max>=1.5&&!secondaryLens.test(track.label||'')){
   const target=zoomTarget(caps,1.55);
   try{if(target!==null&&await applyControl(track,{zoom:target},()=>!assistManual&&!assistRead&&scanRevision===rev&&!busy&&!photoPicking&&!photoBusy&&!document.hidden)){
    const range=overlay?.querySelector('#nav-scan-zoom');
    const actual=track.getSettings?.().zoom;
    if(range&&Number.isFinite(actual))range.value=String(actual);
   }}catch{}
  }
  if(activeSession(token)&&track===activeTrack&&!assistRead&&scanRevision===rev&&!busy&&!photoPicking&&!photoBusy&&!document.hidden)await refocus(false);
 },2600);
}
function zoomTarget(caps,value){if(!caps||!Number.isFinite(caps.min)||!Number.isFinite(caps.max)||caps.max<caps.min||!Number.isFinite(value))return null;const step=Number.isFinite(caps.step)&&caps.step>0?caps.step:0.01;return Math.min(caps.max,Math.max(caps.min,Math.round((caps.min+Math.round((value-caps.min)/step)*step)*1000)/1000))}
async function listLenses(token){try{const list=await navigator.mediaDevices.enumerateDevices();if(!activeSession(token))return; lensList=rearLenses(list);if(lensChoice&&!lensList.some(d=>d.deviceId===lensChoice))lensChoice='';return list}catch{return []}}
const activeSession=token=>!closed&&!closing&&token===session;
const cameraSource=s=>s==='camera'||s==='alternative';
let faltantesInput=null,faltantesLayer=null;
let inventoryMode=false,closing=false,pendingAlta='',ignoredAlta='';
let countSelection=null,countWorking=false,countLookup=0,countConfirmed=0,countDrafts=0;
const continuousMode=()=>inventoryMode==='continuous';
const countEl=id=>overlay?.querySelector('#nv3153-'+id);
const inventoryTarget=()=>inventoryMode==='receipt'?window.NAVARRO_RECEPCION:window.NAVARRO_CONTEO_FISICO;
var pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function createBarcodeReader(host,formats){
 // Safari iOS puede detectar mal las barras con BarcodeDetector nativo.
 const isiOS=/(iPhone|iPad|iPod)/i.test(navigator.userAgent) ||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 return new window.Html5Qrcode(host,{
  formatsToSupport:formats,verbose:false,useBarCodeDetectorIfSupported:!isiOS
 });
}
function setStatus(msg,error){
 var node=document.getElementById('nav-scan-status');
 if(node){node.textContent=msg;node.classList.toggle('error',!!error);}
 if(ipMode())ipSearching(!error&&/^(Encontrado:|Comprobando código|Sumando otra unidad)/.test(msg));
}
function productFor(value){
 var code=String(value||'').trim().replace(/[\s-]/g,'');
 if(inventoryMode)return inventoryTarget()?.buscar?.(code)||null;
 if(!/^[0-9]{5,30}$/.test(code)||!Array.isArray(window.NAVARRO_DB))return null;
 var candidates=[code];
 if(code.length===13&&code.charAt(0)==='0')candidates.push(code.slice(1));
 if(code.length===12)candidates.push('0'+code);
 for(var candidate of candidates){
  var live=window.NAVARRO_CATALOGO_V3083?.get?.(candidate);
  if(live)return {code:live.id,name:live.name};
  if(window.NAVARRO_CATALOGO_V3083)continue;
  var p=window.NAVARRO_DB.find(row=>String(row?.[0])===candidate);
  if(p)return {code:candidate,name:String(p[1]||'Producto')};
 }
 return null;
}
function searchInput(){
 var all=[...document.querySelectorAll('#search-mobile,#search,input[type="search"]')];
 return all.find(el=>el.getClientRects().length)||all[0]||null;
}
function searchCode(code){
 var options=[...document.querySelectorAll('#filters [data-cat], [data-category]')];
 var reset=options.find(el=>/^(todos?|todas?|general)$/i.test(String(el.dataset.cat||el.dataset.category||'').trim()));
 if(reset&&!reset.classList.contains('active'))reset.click();
 var primary=searchInput();if(!primary)return false;
 var inputs=[...new Set([document.getElementById('search'),document.getElementById('search-mobile'),primary].filter(Boolean))];
 var setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;
 for(var input of inputs){
  if(setter)setter.call(input,code);else input.value=code;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  input.dispatchEvent(new Event('change',{bubbles:true}));
 }
 return true;
}
function findCard(code){
 var cards=[...document.querySelectorAll('#products [data-card],#search-results [data-card]')];
 return cards.find(el=>el.getAttribute('data-card')===code&&el.getClientRects().length)||
  cards.find(el=>el.getAttribute('data-card')===code)||null;
}
function quantityLabel(code){
 var card=findCard(code);
 var ctl=card?.querySelector('[data-dec="'+code+'"],[data-minus="'+code+'"],[data-inc="'+code+'"],[data-plus="'+code+'"]');
 return ctl?.parentElement?.textContent?.trim()||'';
}
function cartFingerprint(){
 var arr=[];
 try{
  for(var i=0;i<localStorage.length;i++){
   var key=localStorage.key(i);
   if(/cart|carrito|pedido|order|nav360/i.test(key))arr.push([key,localStorage.getItem(key)]);
  }
 }catch(_){}
 return JSON.stringify(arr);
}
async function addFound(p,token){
 if(closed||token!==session)return {ok:false,reason:'Lectura cancelada'};
 if(inventoryMode){try{return await inventoryTarget()?.sumar?.(p.code)||{ok:false,reason:'Conteo no disponible'};}catch(e){return {ok:false,reason:e.message||'No se guardó el conteo'};}}
 // El carrito real decide y persiste la cantidad. No fingir toques ni recargar.
 if(typeof window.NAVARRO_ESCANER_AGREGAR==='function'){
  try{
   const result=window.NAVARRO_ESCANER_AGREGAR(p.code);
   return result?.ok?{ok:true}:{ok:false,reason:result?.reason||'No se pudo verificar que el carrito aumentara'};
  }catch(_){return {ok:false,reason:'No se pudo actualizar el carrito. Revisa el pedido antes de reintentar'};}
 }
 // Fallback seguro para versiones previas de la tienda.
 if(!searchCode(p.code))return {ok:false,reason:'No se encontró la barra de búsqueda'};
 for(var i=0;i<16;i++){
  await pause(i===0?180:120);
  if(closed||token!==session)return {ok:false,reason:'Lectura cancelada'};
  var card=findCard(p.code);
  if(!card)continue;
  var control=card.querySelector('[data-inc="'+p.code+'"],[data-plus="'+p.code+'"],[data-add="'+p.code+'"]');
  var element=control||card;
  var before=cartFingerprint(),previous=quantityLabel(p.code);
  if(closed||token!==session)return {ok:false,reason:'Lectura cancelada'};
  element.click();
  await pause(280);
  var changed=before!==cartFingerprint()||previous!==quantityLabel(p.code);
  return {ok:changed,reason:changed?'':'Se encontró el producto, pero no se confirmó el aumento de cantidad. Comprueba el carrito antes de volver a sumarlo'};
 }
 return {ok:false,reason:'Se encontró el código en el catálogo, pero no apareció en el buscador'};
}
function ensureOverlay(){
 if(overlay)return;
 overlay=document.createElement('div');overlay.id='nav-scan-overlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-label','Lector de código de barras');
 overlay.innerHTML='<div class="nav-scan-panel"><div class="nav-scan-head"><div><strong>📷 Escáner rápido V3151</strong><p>Centra todas las barras dentro de la guía verde, sin acercarte demasiado.</p></div><button id="nav-scan-close" type="button" aria-label="Finalizar y cerrar cámara">✕</button></div><div id="nav-scan-camera"></div><p id="nav-scan-status" role="status" aria-live="polite">Preparando cámara…</p><form id="nv3153-count" hidden><strong id="nv3153-name"></strong><p id="nv3153-reference"></p><label for="nv3153-qty">Cantidad física TOTAL</label><input id="nv3153-qty" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej. 25 o 0" maxlength="14"/><div id="nv3153-difference"></div><button type="submit" id="nv3153-confirm">Confirmar stock y seguir</button><button type="button" id="nv3153-draft">Guardar borrador y seguir</button><button type="button" id="nv3153-retry" hidden>Consultar existencia otra vez</button><button type="button" id="nv3153-cancel">Omitir producto</button><p id="nv3153-note" role="status"></p></form><div id="nav-scan-summary" class="nav-scan-summary" aria-live="polite">0 unidades añadidas · 0 productos distintos · listo para escanear</div><button id="nav-scan-repeat" type="button" hidden disabled>+1 unidad del último producto</button><button id="nv3115-scan-pay" type="button" hidden style="width:100%;min-height:48px;margin:6px 0;background:#205e40;color:white;border:0;border-radius:9px;font-weight:800">Ir a cobrar</button><div class="nav-scan-pro-tools"><button id="nav-scan-torch" type="button" hidden>🔦 Linterna</button><label id="nav-scan-zoom-wrap" hidden>Zoom <input id="nav-scan-zoom" type="range" min="1" max="3" step="0.1" value="1" aria-label="Zoom de cámara"/></label><button id="nv3151-small" type="button" aria-pressed="false" hidden>Código pequeño</button><button id="nv3151-focus" type="button" hidden>Enfocar</button><label id="nv3151-lens-wrap" hidden>Cámara <select id="nv3151-lens" aria-label="Cámara trasera"></select></label><button id="nav-scan-sound" type="button" aria-pressed="true">🔊 Sonido</button></div><div class="nav-scan-tools"><button id="nav-scan-take-photo" type="button">📸 Fotografiar código</button><button id="nav-scan-reopen" type="button">↻ Reabrir cámara</button><button id="nav-scan-diagnose" type="button">🔎 Diagnóstico</button></div><p id="nav-scan-diagnostic" hidden></p><input id="nav-scan-photo" type="file" accept="image/*" capture="environment" class="nav-scan-file-input" aria-label="Elegir o tomar foto del código"/><div id="nav-scan-photo-reader" aria-hidden="true"></div><form id="nav-scan-manual"><input id="nav-scan-manual-code" inputmode="numeric" autocomplete="off" placeholder="Escanear o escribir código" aria-label="Escanear o escribir código de barras manual" maxlength="30"/><button type="submit">Agregar y seguir</button></form><p class="nav-scan-help">Si la cámara no reconoce las barras, usa una foto o escribe el código. Cada código válido suma una unidad. La cámara permanece abierta para el siguiente producto.</p></div>';
 document.body.appendChild(overlay);
 ipSetup();
 countEl('count').addEventListener('submit',e=>{e.preventDefault();void commitCount(true)});
 countEl('draft').addEventListener('click',()=>void commitCount(false));
 countEl('cancel').addEventListener('click',()=>void skipCount());
 countEl('retry').addEventListener('click',()=>void queryCount());
 countEl('qty').addEventListener('input',()=>{if(countSelection)countSelection.persisted=false;paintCount()});
 overlay.querySelector('#nav-scan-close').addEventListener('click',()=>void close());
 overlay.querySelector('#nav-scan-repeat').addEventListener('click',()=>void repeatLast());
 overlay.querySelector('#nv3115-scan-pay').addEventListener('click',async()=>{
  if(closed||busy||opening||pendingAlta||inventoryMode||window.NAVARRO_PRINT_SILENCIOSA?.ocupado?.()||!window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()||!window.NAVARRO_COBRO_RAPIDO_V3079?.count?.())return;
  await close();if(!closed||closing||!window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.())return;
  const drawer=document.getElementById('drawer');if(!drawer?.classList.contains('open'))document.getElementById('cart-top')?.click();
  requestAnimationFrame(()=>{const p=document.getElementById('nv-ce-v2');if(p&&!p.hidden)p.scrollIntoView({block:'start',behavior:'auto'})});
 });
 overlay.querySelector('#nav-scan-torch').addEventListener('click',()=>void toggleTorch());
 overlay.querySelector('#nav-scan-zoom').addEventListener('input',e=>{stopAutoAssist();clearTimeout(zoomTimer);const value=Number(e.target.value),track=activeTrack;zoomTimer=setTimeout(()=>{if(track===activeTrack)void changeZoom(value)},110)});
 overlay.querySelector('#nv3151-lens').addEventListener('change',e=>{if(closed||busy||opening||photoBusy||photoPicking)return;const next=e.target.value;if(next&&!lensList.some(d=>d.deviceId===next))return;stopAutoAssist();lensChoice=next;void restartCamera()});
 overlay.querySelector('#nv3151-focus').addEventListener('click',()=>void refocus(true));
 overlay.querySelector('#nav-scan-camera').addEventListener('click',()=>{
  if(!isiPhone()||closed||opening||busy||photoBusy||photoPicking||countSelection||!activeTrack||Date.now()-tapFocusAt<850)return;
  tapFocusAt=Date.now();if(zoomCaps?.focus?.length)void refocus(true);
 });
 overlay.querySelector('#nv3151-small').addEventListener('click',()=>void toggleSmallCode());
 document.addEventListener('visibilitychange',()=>{clearTimeout(returnTimer);if(!document.hidden)returnTimer=setTimeout(()=>void recoverCamera(),800)});
 overlay.querySelector('#nav-scan-sound').addEventListener('click',e=>{const enabled=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',String(enabled));e.currentTarget.textContent=enabled?'🔊 Sonido':'🔇 Silencio';if(enabled)unlockAudio();});
 overlay.querySelector('#nav-scan-take-photo').addEventListener('click',()=>{if(closed||busy||opening||photoBusy||photoPicking||pendingAlta||countSelection)return;unlockAudio();photoPicking=true;setStatus('Toma una foto nítida del código.');overlay.querySelector('#nav-scan-photo').click();});
 overlay.querySelector('#nav-scan-photo').addEventListener('cancel',()=>{photoPicking=false;setStatus('Cámara lista para escanear.');});
 const resumePicker=()=>{clearTimeout(photoReturnTimer);photoReturnTimer=setTimeout(()=>{if(photoPicking&&!photoBusy&&!document.hidden){photoPicking=false;setStatus('Cámara lista para escanear.');}},650)};
 window.addEventListener('focus',resumePicker);document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumePicker()});
 overlay.querySelector('#nav-scan-photo').addEventListener('change',e=>{photoPicking=false;void scanPhoto(e.target.files&&e.target.files[0]);});
 overlay.querySelector('#nav-scan-reopen').addEventListener('click',()=>void restartCamera());
 overlay.querySelector('#nav-scan-diagnose').addEventListener('click',()=>{diagVisible=!diagVisible;showDiagnostic();});
 overlay.querySelector('#nav-scan-manual').addEventListener('submit',e=>{e.preventDefault();unlockAudio();const input=overlay.querySelector('#nav-scan-manual-code');const code=String(input.value||'').trim().replaceAll(' ','').replaceAll('-','');if(!/^[0-9]{5,30}$/.test(code)){setStatus('Escribe un código numérico de al menos 5 dígitos.',true);return;}input.value='';void decoded(code,'manual');});
 overlay.addEventListener('click',e=>{if(e.target===overlay)void close()});
}
async function stop(){
 ipStopTrack();
 altEpoch++;if(altTimer){clearTimeout(altTimer);altTimer=null;}
 clearTimeout(zoomTimer);clearTimeout(returnTimer);clearTimeout(assistTimer);activeTrack=null;zoomCaps=null;torchOn=false;controlQueue=Promise.resolve();updateCameraControls();
 var prev=reader;reader=null;if(!prev)return;
 try{await prev.stop()}catch(_){}
 try{await prev.clear()}catch(_){}
}
function clearAlta(){pendingAlta='';}
async function abrirAltaAutomatica(code){
 const api=window.NAVARRO_AGREGAR_PRODUCTOS_V25;
 if(closed||closing||inventoryMode||pendingAlta||!/^\d{5,30}$/.test(code)||!window.NAVARRO_ALTAS_SYNC_V3083?.authorized?.()||typeof api?.desdeEscaner!=='function'||typeof api?.validarEscaneoAlta!=='function')return false;
 try{
  api.validarEscaneoAlta(code);
  pendingAlta=code;updateProgress();
  await close();
  if(!closed||closing)return false;
  return api.desdeEscaner(code)===true;
 }catch(e){
  const msg=e.message||'No se pudo abrir el registro.';
  if(closed)alert(msg);else setStatus(msg,true);
  return false;
 }finally{clearAlta();if(!closed)updateProgress();}
}
async function close(){
 if(closing||countWorking)return;
 if(countSelection&&countEl('qty')?.value.trim()&&!countSelection.persisted&&!confirm('¿Cerrar sin guardar la cantidad que estás capturando? Los conteos anteriores se conservan.'))return;
 countSelection=null;countLookup++;if(countEl('count'))countEl('count').hidden=true;overlay?.classList.remove('nv3153-capturing');
 ipReset();overlay?.classList.remove('nv-ip-pilot','nv-ip-advanced','nv-ip-detect','nv-ip-confirm');
 closing=true;closed=true;session++;opening=false;busy=false;photoPicking=false;clearTimeout(photoReturnTimer);clearAlta();ignoredAlta='';
 await stop();
 if(photoReader){try{await photoReader.clear()}catch(_){}photoReader=null;}
 if(overlay)overlay.hidden=true;
 const target=faltantesInput;faltantesInput=null;
 if(faltantesLayer?.open)faltantesLayer.close();
 if(target&&overlay){document.body.appendChild(overlay);if(target.isConnected&&target.closest('#nv3172-note')?.open)target.focus({preventScroll:true});}
 document.body.classList.remove('nav-scan-open');
 inventoryMode=false;closing=false;
}
function loadScript(url,globalName,timeout=6500){
 return new Promise((resolve,reject)=>{const s=document.createElement('script');let done=false;
 const finish=(ok)=>{if(done)return;done=true;clearTimeout(timer);s.onload=s.onerror=null;if(!ok)s.remove();ok?resolve():reject(Error('Motor de lectura no disponible'))};
 const timer=setTimeout(()=>finish(false),timeout);
 s.src=url;s.async=true;s.crossOrigin='anonymous';s.onload=()=>finish(!!window[globalName]);s.onerror=()=>finish(false);document.head.append(s);
 });
}
function loadLibrary(){
 if(window.Html5Qrcode)return Promise.resolve();
 if(loading)return loading;
 loading=loadScript(CDN,'Html5Qrcode').catch(()=>loadScript('https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js','Html5Qrcode')).catch(()=>{loading=null;throw Error('Lector no disponible. Con Internet, espera que el escáner sin Internet esté preparado.')});
 return loading;
}
function toast(message){
 var el=document.getElementById('toast');
 if(el){el.textContent=message;el.classList.add('on');setTimeout(()=>el.classList.remove('on'),3800);}
 else window.alert(message);
}
function updateProgress(){
 const pay=document.getElementById('nv3115-scan-pay');if(pay){const allowed=!faltantesInput&&!inventoryMode&&window.NAVARRO_COBRO_RAPIDO_V3079?.linked?.()===true&&!!window.NAVARRO_COBRO_RAPIDO_V3079?.count?.();pay.hidden=!allowed;pay.disabled=closed||busy||opening||!!pendingAlta;}
 var node=document.getElementById('nav-scan-summary');
 if(node)node.hidden=!!faltantesInput;
 if(node)node.textContent=continuousMode()?countConfirmed+' confirmados en Windows · '+countDrafts+' guardados en borrador':sessionUnits+' '+(sessionUnits===1?'unidad añadida':'unidades añadidas')+' · '+sessionCodes.size+' '+(sessionCodes.size===1?'producto distinto':'productos distintos');
 var repeat=document.getElementById('nav-scan-repeat');
 if(repeat){
  repeat.hidden=continuousMode()||!lastProduct;
  repeat.disabled=closed||busy||!!pendingAlta||!lastProduct;
  if(lastProduct)repeat.textContent='+1 unidad: '+lastProduct.name;
 }
}
function confirmedAdd(p){
 scanRevision++;sessionUnits++;sessionCodes.add(p.code);lastProduct=p;
 updateProgress();
 setStatus('✓ +1 '+p.name+' ('+p.code+'). '+(inventoryMode==='receipt'?'✓ Entrada en borrador':inventoryMode?'✓ Conteo guardado':'✓ Carrito actualizado')+' · 📷 LISTO PARA EL SIGUIENTE CÓDIGO.');
 if(navigator.vibrate)try{navigator.vibrate(60)}catch(_){}
 playSuccessSound();
 if(ipMode())ipShow(p);
 else if(advancedCamera())ipGuide('confirm');
}
async function repeatLast(){
 if(continuousMode()||closed||busy||pendingAlta||!lastProduct)return;
 var p=lastProduct,token=session;
 busy=true;lastCode=p.code;nextAllowedAt=Date.now()+MIN_BETWEEN_PRODUCTS_MS;scanRevision++;updateProgress();setStatus('Sumando otra unidad de '+p.name+'…');
 var result;
 try{result=await addFound(p,token)}catch(e){result={ok:false,reason:'No se pudo confirmar la cantidad'};}
 if(closed||token!==session)return;
 busy=false;
 if(result.ok)confirmedAdd(p);
 else setStatus(result.reason+(inventoryMode?'. Revisa el conteo.':'. Comprueba el carrito antes de reintentar.'),true);
 updateProgress();
}
async function decoded(value,source='camera'){
 if(closed||busy||opening||pendingAlta||countSelection||photoPicking||(ipMode()&&ipHold)||(photoBusy&&source!=='photo')||(cameraSource(source)&&document.hidden))return;
 const normalized=String(value||'').trim().replace(/[\s-]/g,'');
 if(!/^\d{5,30}$/.test(normalized))return;
 if(ignoredAlta===normalized&&(source==='camera'||source==='alternative'))return;
 if(ignoredAlta!==normalized)ignoredAlta='';
 if(faltantesInput){
  if(source==='camera'){
   const now=Date.now();
   if(unknownCandidate!==normalized||now-unknownCandidateAt>2200){unknownCandidate=normalized;unknownCandidateAt=now;return;}
  }
  assistRead=true;
  const input=faltantesInput;
  await close();
  if(input.isConnected&&input.closest('#nv3172-note')?.open){
   input.value=normalized;
   input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  return;
 }
 var p=productFor(normalized);
 if(p)assistRead=true;
 if(p&&source==='camera'){lastPrimaryKnown=Date.now();unknownCandidate='';}
 if(!p){
  if(source==='camera'){const now=Date.now();if(unknownCandidate!==normalized||now-unknownCandidateAt>2200){unknownCandidate=normalized;unknownCandidateAt=now;return}}
  unknownCandidate='';
  var code=normalized,now=Date.now();
  if(unknown===code&&now-unknownAt<1800)return;
  unknown=code;unknownAt=now;
  let confirmedUnknown=false;
  const sync=window.NAVARRO_ALTAS_SYNC_V3083,transport=window.NAVARRO_PUENTE_TRANSPORTE_V3104?.estado?.();
  if(!inventoryMode&&sync?.authorized?.()&&transport?.confirmado===true){
   var lookupSession=session;busy=true;updateProgress();setStatus('Comprobando código nuevo…');
   try{const recent=sync.estado?.()?.lastSuccess;confirmedUnknown=Number.isFinite(recent)&&Date.now()-recent<10000;if(!confirmedUnknown)confirmedUnknown=await Promise.race([sync.refreshIfNeeded(true),pause(2300).then(()=>false)])===true}catch(_){}
   if(closed||lookupSession!==session)return;
   busy=false;updateProgress();p=productFor(normalized);
  }
  if(!p){setStatus('Código no encontrado: '+code+(inventoryMode?'. No se agregó al conteo.':confirmedUnknown?'. Código nuevo.':'. Sin confirmación de altas recientes. Puedes seguir escaneando.'),true);if(confirmedUnknown)await abrirAltaAutomatica(code);return;}
 }
 // Una etiqueta inmóvil nunca suma dos veces. Para repetir el mismo SKU, pulsar +1.
 if(p.code===lastCode&&(source==='camera'||source==='alternative'))return;
 if(cameraSource(source)&&Date.now()<nextAllowedAt)return;
 if(continuousMode()){lastCode=p.code;scanRevision++;nextAllowedAt=Date.now()+MIN_BETWEEN_PRODUCTS_MS;selectCount(p);return;}
 var token=session;
 busy=true;lastCode=p.code;scanRevision++;nextAllowedAt=Date.now()+MIN_BETWEEN_PRODUCTS_MS;
 if(advancedCamera())ipGuide('detect');updateProgress();setStatus('Encontrado: '+p.name+'. Añadiendo una unidad…');
 var result;
 try{result=await addFound(p,token)}catch(e){result={ok:false,reason:'No se pudo confirmar el producto'};}
 if(closed||token!==session)return;
 busy=false;
 if(result.ok){
  confirmedAdd(p);
  // El lector continúa activo: únicamente la captura manual devuelve el foco al campo.
  // No abrir teclado en Safari mientras la cámara está reconociendo códigos.
  if(source==='manual'){
   const input=overlay?.querySelector('#nav-scan-manual-code');
   if(input){input.value='';try{input.focus({preventScroll:true})}catch(_){input.focus()}}
  }
 }else{if(advancedCamera())ipGuide();setStatus(result.reason+'. Código: '+p.code+(inventoryMode?'. Revisa el conteo.':'. Comprueba el carrito.'),true);}
 updateProgress();
}
function countQuantity(raw){
 const s=String(raw??'').trim().replace(',','.');
 if(!/^\d+(?:\.\d{1,3})?$/.test(s))return null;
 const n=Number(s);return Number.isFinite(n)&&n>=0&&n<=100000000?n:null;
}
function paintCount(){
 const s=countSelection;if(!s)return;
 const qty=countQuantity(countEl('qty').value),ref=s.ref||s.context.reference;
 countEl('reference').textContent=(s.ref?.known?'Existencia confirmada en Windows: ':'Última existencia registrada (orientativa): ')+(ref?.stock??'Sin dato');
 const delta=qty!==null&&Number.isFinite(ref?.stock)?Math.round((qty-ref.stock)*1000)/1000:null;
 countEl('difference').textContent=delta===null?'Diferencia: por calcular':'Diferencia: '+(delta>0?'+':'')+delta;
 countEl('confirm').disabled=countWorking||qty===null||!s.ref||s.pending;
 countEl('draft').disabled=countWorking||qty===null||s.pending;
 countEl('retry').hidden=!!s.ref||s.pending||s.querying;
 countEl('retry').disabled=countWorking;
 countEl('cancel').disabled=countWorking;
 countEl('cancel').textContent=s.pending?'Continuar · ajuste por verificar':'Omitir producto';
 countEl('qty').disabled=countWorking||s.pending;
 countEl('note').textContent=s.note||(s.querying?'Consultando Windows…':s.pending?'El ajuste se conserva para verificarlo en el borrador.':s.ref?'Revisa el total físico antes de confirmar.':'Sin referencia confirmada. Puedes guardar el conteo en borrador.');
 const closeBtn=overlay.querySelector('#nav-scan-close');if(closeBtn)closeBtn.disabled=countWorking;
}
function selectCount(p){
 if(!continuousMode()||countSelection||closed)return;
 let ctx;
 try{ctx=inventoryTarget()?.abrirContinuo?.(p.code);if(!ctx)throw Error('Conteo no disponible.');}
 catch(e){setStatus(e.message,true);return;}
 if(ctx.done){setStatus('✓ '+p.name+' ya está confirmado en este conteo. Escanea otro producto.');return;}
 if(ctx.pending){setStatus(p.name+' tiene un ajuste por verificar. Revisa el borrador; escanea otro material.',true);return;}
 countSelection={context:ctx,ref:null,querying:false,pending:false,persisted:false,note:''};
 countEl('name').textContent=ctx.name+' · '+ctx.code;
 countEl('qty').value=ctx.qty===null?'':String(ctx.qty);
 countEl('count').hidden=false;overlay.classList.add('nv3153-capturing');
 setStatus('Producto localizado. Captura el total físico, no la diferencia.');
 paintCount();playSuccessSound();
 void queryCount();
}
async function queryCount(){
 const s=countSelection,token=session;if(!s||countWorking||s.pending||s.querying)return;const epoch=++countLookup;
 s.ref=null;s.querying=true;s.note='';paintCount();
 try{
  const ref=await inventoryTarget().consultarContinuo(s.context);
  if(!activeSession(token)||countSelection!==s||epoch!==countLookup)return;
  s.ref=ref;s.note=ref.known?'Existencia consultada. Confirma cuando termines de contar.':'Sin registro privado previo. Confirma solo el total físico que acabas de contar.';
 }catch(e){if(countSelection===s&&epoch===countLookup)s.note=(e.message||'Sin conexión')+'. Puedes guardar el borrador.'}
 finally{if(countSelection===s&&epoch===countLookup){s.querying=false;paintCount()}}
}
function finishCount(msg){
 const s=countSelection;if(!s)return;
 countSelection=null;countLookup++;countWorking=false;scanRevision++;
 countEl('qty').blur();countEl('count').hidden=true;overlay.classList.remove('nv3153-capturing');
 overlay.querySelector('#nav-scan-close').disabled=false;
 nextAllowedAt=Date.now()+MIN_BETWEEN_PRODUCTS_MS;
 updateProgress();setStatus(msg);playSuccessSound();if(isiPhone())void recoverCamera();
}
function skipCount(){
 const s=countSelection;if(!s||countWorking)return;
 if(countEl('qty').value.trim()&&!s.pending&&!s.persisted&&!confirm('¿Omitir sin guardar esta cantidad?'))return;
 finishCount(s.pending?'Ajuste pendiente conservado. Escanea el siguiente material.':'Listo. Escanea el siguiente material.');
}
async function commitCount(write){
 const s=countSelection,token=session;if(!s||countWorking||s.pending)return;
 const qty=countQuantity(countEl('qty').value);
 if(qty===null){s.note='Escribe una cantidad válida, incluso cero o tres decimales.';paintCount();return}
 if(write&&!s.ref)return;
 countWorking=true;s.note=write?'Guardando cantidad y esperando confirmación de Windows…':'Guardando borrador…';paintCount();
 try{
  const api=inventoryTarget();
  if(write){
   const result=await api.confirmarContinuo(s.context,qty,s.ref);
   if(!result?.ok)throw Error('El ajuste no se confirmó.');
   if(!activeSession(token)||countSelection!==s)return;
   countConfirmed++;finishCount('✓ '+s.context.name+' · Stock '+qty+' confirmado. Escanea el siguiente material.');
  }else{
   const result=api.guardarContinuo(s.context,qty);if(!result?.ok)throw Error('No se confirmó el borrador.');
   if(!activeSession(token)||countSelection!==s)return;
   countDrafts++;finishCount('✓ '+s.context.name+' · Conteo '+qty+' guardado en borrador. Escanea el siguiente material.');
  }
 }catch(e){
  if(!activeSession(token)||countSelection!==s)return;
  s.note=e.message||'No se confirmó el ajuste.';
  // Si Windows pudo recibirlo, no permitir un segundo envío. El borrador permite verificarlo.
  try{const current=inventoryTarget().abrirContinuo(s.context.code);s.pending=current.pending;s.persisted=current.qty===qty;if(current.done){countConfirmed++;finishCount('✓ Conteo ya confirmado. Escanea otro material.');return}}catch{}
  if(s.pending){s.note+=' · Ajuste pendiente de verificar. Continúa con otro material.';s.ref=null;}
  else if(write){s.ref=null;s.note+=' · Consulta nuevamente antes de confirmar.'}
 }finally{if(countSelection===s){countWorking=false;paintCount()}}
}
function unlockAudio(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)return;
  if(!audioContext)audioContext=new C();
  if(audioContext.state==='suspended')void audioContext.resume().catch(()=>{});
 }catch(_){}
}
function playSuccessSound(){
 if(overlay?.querySelector('#nav-scan-sound')?.getAttribute('aria-pressed')!=='true')return;
 try{
  if(!audioContext||audioContext.state!=='running')return;
  const osc=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime(880,now);
  gain.gain.setValueAtTime(0.0001,now);gain.gain.exponentialRampToValueAtTime(0.12,now+0.015);gain.gain.exponentialRampToValueAtTime(0.0001,now+0.12);
  osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+0.13);
 }catch(_){}
}
function updateCameraControls(){
 const torch=overlay?.querySelector('#nav-scan-torch');
 const zoom=overlay?.querySelector('#nav-scan-zoom-wrap');
 if(torch){torch.hidden=!activeTrack||!zoomCaps?.torch;torch.textContent=torchOn?'🔦 Apagar':'🔦 Linterna';torch.setAttribute('aria-pressed',String(torchOn));}
 if(zoom)zoom.hidden=!activeTrack||!zoomCaps?.zoom;
 const small=overlay?.querySelector('#nv3151-small'),focus=overlay?.querySelector('#nv3151-focus'),lens=overlay?.querySelector('#nv3151-lens'),wrap=overlay?.querySelector('#nv3151-lens-wrap');
 if(small){small.hidden=!isiPhone()||!activeTrack;small.setAttribute('aria-pressed',String(smallCode));small.textContent=smallCode?'Código pequeño ✓':'Código pequeño'}
 if(focus)focus.hidden=!activeTrack||!zoomCaps?.focus?.length;
 if(wrap&&lens){wrap.hidden=!activeTrack||lensList.length<2;if(!wrap.hidden){lens.replaceChildren();for(const [id,label] of [['','Automática'],...lensList.map(d=>[d.deviceId,d.label])]){const opt=document.createElement('option');opt.value=id;opt.textContent=label;lens.append(opt)}lens.value=lensChoice;}}
}
function setupCameraControls(){
 activeTrack=null;zoomCaps=null;torchOn=false;
 try{
  const video=overlay?.querySelector('#nav-scan-camera video');
  const track=video?.srcObject?.getVideoTracks?.()[0];
  if(video){video.playsInline=true;video.setAttribute('playsinline','');}
  if(track&&track.readyState==='live'){
   activeTrack=track;
   const caps=typeof track.getCapabilities==='function'?track.getCapabilities():{};
   zoomCaps={torch:!!caps.torch,zoom:caps.zoom||null,focus:Array.isArray(caps.focusMode)?caps.focusMode:[]};
   if(zoomCaps.focus.includes('continuous'))void refocus(false);
   const range=overlay?.querySelector('#nav-scan-zoom');
   if(range&&caps.zoom){
    range.min=String(caps.zoom.min);range.max=String(caps.zoom.max);
    range.step=String(caps.zoom.step||0.1);
    const settings=track.getSettings?.()||{};
    range.value=String(Math.min(caps.zoom.max,Math.max(caps.zoom.min,settings.zoom||caps.zoom.min)));
    // Solo en iPhone con zoom real expuesto; evita acercar físicamente el lente.
    if(isiPhone()&&!advancedCamera()&&!assistManual&&!assistRead&&!secondaryLens.test(track.label||'')&&Number.isFinite(settings.zoom)&&settings.zoom<=1.05&&caps.zoom.min<=1&&caps.zoom.max>=1.25){const target=zoomTarget(caps.zoom,smallCode?1.5:1.25);if(target!==null)void applyControl(track,{zoom:target},()=>!assistManual&&!assistRead&&!photoPicking&&!photoBusy&&!document.hidden).then(ok=>{const actual=track.getSettings?.().zoom;if(ok&&track===activeTrack&&Number.isFinite(actual))range.value=String(actual)}).catch(()=>{});}
   }
  }
 }catch(_){}
 updateCameraControls();scheduleAutoAssist(activeTrack);
}
function applyControl(track,values,allowed=()=>true){
 const run=async()=>{if(!allowed()||closed||track!==activeTrack||track.readyState!=='live')return false;
 const existing=track.getConstraints?.()||{},advanced=(existing.advanced||[]).map(a=>Object.fromEntries(Object.entries(a).filter(([k])=>!(k in values)))).filter(a=>Object.keys(a).length);
 await track.applyConstraints({...existing,advanced:[...advanced,values]});
 return !closed&&track===activeTrack;
 };
 const task=controlQueue.then(run,run);controlQueue=task.catch(()=>{});return task;
}
async function refocus(manual){
 const track=activeTrack,focus=zoomCaps?.focus||[];if(!track||closed)return;
 const mode=manual&&focus.includes('single-shot')?'single-shot':focus.includes('continuous')?'continuous':null;
 if(!mode)return;
 try{
  if(await applyControl(track,{focusMode:mode})&&manual){
   setStatus('Enfoque solicitado. Mantén el código quieto un instante.');
   if(mode==='single-shot'&&focus.includes('continuous')){
    await pause(650);
    if(track===activeTrack&&!closed)await applyControl(track,{focusMode:'continuous'});
   }
  }
 }catch{if(manual&&!closed&&track===activeTrack)setStatus('Aleja un poco el iPhone hasta que las barras se vean nítidas.')}
}
async function toggleSmallCode(){
 if(closed||busy||opening||!activeTrack)return;
 stopAutoAssist();smallCode=!smallCode;altCandidate='';altConfirmations=0;scanRevision++;updateCameraControls();
 const token=session,caps=zoomCaps?.zoom;
 if(caps){const target=zoomTarget(caps,smallCode?Math.max(1.5,caps.min):Math.max(1,caps.min));if(target!==null){await changeZoom(target);const input=overlay?.querySelector('#nav-scan-zoom');if(input&&activeTrack)input.value=String(activeTrack.getSettings?.().zoom??target)}}
 if(!activeSession(token))return;await refocus(false);if(!activeSession(token))return;setStatus(smallCode?'Código pequeño: alinea las barras completas, sin acercar demasiado el iPhone.':'Modo normal. Escanea el siguiente código.');
}
async function recoverCamera(){
 if(!phoneCamera()||closed||closing||busy||opening||photoBusy||photoPicking||pendingAlta||countSelection||document.hidden||cameraStarting)return;
 const token=session,video=overlay?.querySelector('#nav-scan-camera video'),track=activeTrack;
 if(!track||track.readyState!=='live'){await restartCamera();return}
 if(video?.paused)try{await video.play()}catch{}
 if(!activeSession(token)||photoPicking||photoBusy||document.hidden)return;
 if(track===activeTrack&&(track.muted||video?.paused||!video?.videoWidth))await restartCamera();
}
async function toggleTorch(){
 if(!activeTrack||!zoomCaps?.torch||closed)return;
 const track=activeTrack,next=!torchOn;
 try{
  if(!await applyControl(track,{torch:next}))return;
  torchOn=next;updateCameraControls();
 }catch(_){setStatus('Este iPhone o Safari no permite controlar la linterna desde la página.',true);}
}
async function changeZoom(value){
 const track=activeTrack,caps=zoomCaps?.zoom;
 if(!track||!caps||closed||!Number.isFinite(value))return;
 const next=zoomTarget(caps,value);if(next===null)return;
 try{await applyControl(track,{zoom:next});}
 catch(_){setStatus('Safari no permitió ajustar el zoom de esta cámara.',true);}
}

// V7: motor 1D alternativo sobre imágenes de la MISMA cámara.
function showDiagnostic(){
 const el=overlay?.querySelector('#nav-scan-diagnostic');
 if(!el)return;
 el.hidden=!diagVisible;
 if(!diagVisible)return;
 const video=overlay.querySelector('#nav-scan-camera video');
 const track=video?.srcObject?.getVideoTracks?.()[0];
 const catalog=Array.isArray(window.NAVARRO_DB)?window.NAVARRO_DB.length:'no cargado';
 el.textContent='Video '+(video?.videoWidth||0)+'×'+(video?.videoHeight||0)+
  ' · Cámara '+(track?.readyState||'no disponible')+
  ' · Lente '+(track?.label||'automática')+' · Zoom '+(track?.getSettings?.()?.zoom??'no expuesto')+' · Enfoque '+(track?.getSettings?.()?.focusMode||'no expuesto')+' · Catálogo '+catalog+' · Motor 1: '+primaryHits+
  ' lecturas · Motor 2: '+altState+' ('+altHits+' lecturas)';
}
function loadAlternative(){
 if(window.Quagga)return Promise.resolve();
 if(altLoading)return altLoading;
 altState='cargando';showDiagnostic();
 const urls=['https://cdn.jsdelivr.net/npm/@ericblade/quagga2@1.12.1/dist/quagga.min.js',
             'https://unpkg.com/@ericblade/quagga2@1.12.1/dist/quagga.min.js'];
 altLoading=loadScript(urls[0],'Quagga').catch(()=>loadScript(urls[1],'Quagga')).then(()=>{altState='listo';showDiagnostic()}).catch(err=>{altLoading=null;altState='sin conexión';showDiagnostic();throw err});
 return altLoading;
}
function decodeAlternative(src,size,dense=false){
 return new Promise(resolve=>{
  if(!window.Quagga||quaggaBusy||quaggaTimedOut){resolve('');return;}
  quaggaBusy=true;let done=false;
  const timer=setTimeout(()=>{if(!done){done=true;quaggaTimedOut=true;quaggaBusy=false;resolve('');}},2800);
  try{
   window.Quagga.decodeSingle({
    src:src,numOfWorkers:0,locate:true,inputStream:{size:size||1200},
    ...(dense?{locator:{halfSample:true,patchSize:'small'}}:{}),
    decoder:{readers:['code_128_reader','ean_reader','ean_8_reader','upc_reader','upc_e_reader','code_39_reader','i2of5_reader']}
   },result=>{
    if(done)return;done=true;quaggaBusy=false;clearTimeout(timer);
    const code=String(result?.codeResult?.code||'').replaceAll(' ','').replaceAll('-','');
    resolve(/^[0-9]{5,30}$/.test(code)?code:'');
   });
  }catch(_){if(!done){done=true;quaggaBusy=false;clearTimeout(timer);resolve('');}}
 });
}
function cameraSnapshot(preferredPhase=null){
 const video=overlay?.querySelector('#nav-scan-camera video');
 if(!video||video.readyState<2||!video.videoWidth||!video.videoHeight)return '';
 const w=video.videoWidth,h=video.videoHeight,phase=preferredPhase??(++altFrames%3);
 const crop=phoneCamera()?phase!==0:phase===0;
 const tight=phoneCamera()&&phase===2;
 let cw=crop?w*(tight?(smallCode?.58:.68):(smallCode?.76:.9)):w;
 let ch=crop?h*(phoneCamera()?(tight?.38:.58):.78):h;
 let sx=(w-cw)/2,sy=(h-ch)/2;
 if(advancedCamera()&&phase!==0){const target=ipCrop(w,h);if(target){sx=target.x;sy=target.y;cw=target.w;ch=target.h}}
 const scale=Math.min(tight?1.35:1,(advancedCamera()?1200:isiPhone()?1600:1280)/cw);
 const canvas=snapshotCanvas||(snapshotCanvas=document.createElement('canvas'));
 canvas.width=Math.max(1,Math.round(cw*scale));canvas.height=Math.max(1,Math.round(ch*scale));
 const ctx=canvas.getContext('2d');if(!ctx)return '';
 ctx.save();if(tight&&'filter' in ctx)ctx.filter='grayscale(1) contrast(1.28)';
 ctx.drawImage(video,sx,sy,cw,ch,0,0,canvas.width,canvas.height);ctx.restore();
 return {src:canvas.toDataURL('image/jpeg',.94),phase,dense:tight,time:video.currentTime};
}
function scheduleAlternative(token,epoch,ms){
 if(closed||token!==session||epoch!==altEpoch)return;
 altTimer=setTimeout(()=>{void alternativeFrame(token,epoch)},ms);
}
async function alternativeFrame(token,epoch){
 if(closed||token!==session||epoch!==altEpoch)return;
 if(quaggaTimedOut){altState='en pausa por tiempo de lectura';showDiagnostic();return;}
 if(opening||busy||pendingAlta||countSelection||photoBusy||photoPicking||(ipMode()&&ipHold)||document.hidden||!reader||Date.now()-lastPrimaryKnown<1500){scheduleAlternative(token,epoch,700);return;}
 const revision=scanRevision;
 const retryPhase=phoneCamera()&&altCandidate&&altConfirmations===1&&Date.now()-altCandidateAt<1500?altCandidatePhase:null;
 let fastConfirm=false;
 try{
  const frame=cameraSnapshot(retryPhase);
  if(frame){
   if(phoneCamera()&&altCandidate&&altConfirmations===1&&frame.time===altCandidateFrame){
    if(Date.now()-altCandidateAt<1500){scheduleAlternative(token,epoch,160);return;}
    altCandidate='';altConfirmations=0;
   }
   const code=await decodeAlternative(frame.src,advancedCamera()?1200:isiPhone()?1600:1200,frame.dense);
   if(closed||token!==session||epoch!==altEpoch)return;
   if(revision!==scanRevision||countSelection||photoBusy||photoPicking||Date.now()-lastPrimaryKnown<1500){altCandidate='';altConfirmations=0;scheduleAlternative(token,epoch,700);return;}
   if(code){
    altHits++;showDiagnostic();
    const now=Date.now();
    if(code===altCandidate&&now-altCandidateAt<4000)altConfirmations++;
    else if(retryPhase===null){altCandidate=code;altConfirmations=1;altCandidatePhase=frame.phase;altCandidateFrame=frame.time;fastConfirm=phoneCamera();}
    else{altCandidate='';altConfirmations=0;}
    altCandidateAt=now;
    // Aceptar solamente 2 lecturas coincidentes para evitar falsos positivos.
    if(altConfirmations>=2){altCandidate='';altConfirmations=0;await decoded(code,'alternative');}
   }else{altCandidate='';altConfirmations=0;
   }
  }
  altState='activo';showDiagnostic();
 }catch(_){altState='error de imagen';showDiagnostic();}
 scheduleAlternative(token,epoch,fastConfirm?(advancedCamera()?100:180):advancedCamera()?220:isiPhone()?580:800);
}
async function startAlternative(token){
 const epoch=++altEpoch;
 await pause(advancedCamera()?100:isiPhone()?460:1100);
 if(closed||token!==session||epoch!==altEpoch)return;
 try{
  await loadAlternative();
  if(closed||token!==session||epoch!==altEpoch)return;
  altState='activo';showDiagnostic();scheduleAlternative(token,epoch,advancedCamera()?150:250);
 }catch(_){
  if(!closed&&token===session&&epoch===altEpoch){
   altState='no disponible (motor 1 y foto continúan)';showDiagnostic();
  }
 }
}
function readPhoto(file){
 return new Promise((resolve,reject)=>{
  const fr=new FileReader();
  fr.onload=()=>resolve(String(fr.result||''));
  fr.onerror=()=>reject(new Error('No se pudo abrir la foto'));
  fr.readAsDataURL(file);
 });
}
async function alternativePhoto(file){
 await loadAlternative();
 return await decodeAlternative(await readPhoto(file),1600);
}

async function scanPhoto(file){
 if(!file||closed||photoBusy||busy||opening)return;
 const token=session;photoBusy=true;
 try{
  if(photoStop)await photoStop;
  await stop();
  if(closed||token!==session)return;
  if(!String(file.type||'').startsWith('image/'))throw new Error('Selecciona una fotografía');
  await loadLibrary();
  setStatus('Analizando la fotografía…');
  const F=window.Html5QrcodeSupportedFormats||{};
  const formats=[F.CODE_128,F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E,F.CODE_39,F.ITF].filter(Number.isInteger);
  photoReader=createBarcodeReader('nav-scan-photo-reader',formats);
  let code='';
  try{code=await photoReader.scanFile(file,false);}
  catch(_){
   setStatus('Probando motor alternativo en la fotografía…');
   code=await alternativePhoto(file);
  }
  if(closed||token!==session)return;
  if(!code)throw new Error('Ningún motor identificó las barras');
  await decoded(code,'photo');
 }catch(e){
  if(!closed&&token===session)setStatus('No se pudo leer la foto. Intenta con más luz, el código completo y sin reflejos. '+String(e?.message||''),true);
 }finally{
  if(photoReader){try{await photoReader.clear()}catch(_){}photoReader=null}
  photoBusy=false;photoStop=null;photoPicking=false;
  const input=overlay?.querySelector('#nav-scan-photo');if(input)input.value='';
  if(activeSession(token)&&!reader)void restartCamera(true);
 }
}
async function open(mode=false,target=null){
 if(opening||busy||closing||cameraStarting||!closed)return;
 if(mode&&!(mode==='receipt'?window.NAVARRO_RECEPCION:window.NAVARRO_CONTEO_FISICO)?.activo?.())return;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
  window.alert('Abre la tienda con HTTPS y permite el acceso a la cámara en Safari o Chrome.');
  return;
 }
 ensureOverlay();
 if(target){
  if(!target.isConnected||!target.closest('#nv3172-note')?.open)return;
  if(!faltantesLayer){
   faltantesLayer=document.createElement('dialog');
   faltantesLayer.id='nv3218-scan-layer';
   faltantesLayer.setAttribute('aria-label','Escáner de Faltantes');
   faltantesLayer.addEventListener('cancel',e=>{e.preventDefault();void close();});
   document.body.appendChild(faltantesLayer);
  }
  faltantesLayer.appendChild(overlay);
  try{faltantesLayer.showModal()}catch{document.body.appendChild(overlay);return;}
  faltantesInput=target;
 }
 inventoryMode=mode==='receipt'?'receipt':mode==='continuous'?'continuous':mode===true;
 ipReset();overlay.classList.toggle('nv-ip-pilot',ipMode());overlay.classList.toggle('nv-ip-advanced',advancedCamera());
 countSelection=null;countWorking=false;countLookup++;countConfirmed=0;countDrafts=0;countEl('count').hidden=true;overlay.classList.remove('nv3153-capturing');
 overlay.style.zIndex=inventoryMode?'2147483646':'';
 overlay.querySelector('.nav-scan-head strong').textContent=faltantesInput?'📷 Escanear para Faltantes':continuousMode()?'📷 INVENTARIO CONTINUO':inventoryMode==='receipt'?'📷 Recibir mercancía · Solo borrador':inventoryMode?'📷 Inventario físico · Solo conteo':ipMode()?'📷 Escáner iPhone · Avanzado':advancedCamera()?'📷 Escáner avanzado':'📷 Escáner rápido V3151';
 overlay.querySelector('#nav-scan-manual button').textContent=faltantesInput||continuousMode()?'Buscar código':'Agregar y seguir';
 overlay.querySelector('.nav-scan-help').textContent=faltantesInput?'Escanea o escribe un código para buscar en Faltantes. No se agrega al carrito.':continuousMode()?'Escanea, captura el total físico, confirma en Windows o guarda borrador. Continúa sin cerrar la cámara.':inventoryMode==='receipt'?'Escanea para sumar unidades recibidas. Pulsa +1 para repetir el mismo código. No se actualiza el stock hasta confirmar.':inventoryMode?'Cada código distinto suma una unidad al borrador. Para repetir el mismo producto, pulsa +1. No se modifica el carrito ni las existencias.':'Si la cámara no reconoce las barras, usa una foto o escribe el código. Cada código válido suma una unidad. La cámara permanece abierta para el siguiente producto.';
 var token=++session;
 assistManual=false;assistDone=false;assistRead=false;tapFocusAt=0;
 opening=true;closed=false;lastCode='';lastProduct=null;sessionUnits=0;sessionCodes=new Set();
 primaryHits=0;altHits=0;altFrames=0;altCandidate='';altConfirmations=0;altState='esperando';diagVisible=false;
 unknownCandidate='';unknownCandidateAt=0;lastPrimaryKnown=0;scanRevision++;photoPicking=false;quaggaTimedOut=false;smallCode=false;lensList=[];lensChoice='';
 nextAllowedAt=0;unknown='';unknownAt=0;ignoredAlta='';clearAlta();overlay.hidden=false;
 if(faltantesInput)overlay.querySelector('#nav-scan-close').focus({preventScroll:true});
 document.body.classList.add('nav-scan-open');setStatus('Preparando cámara…');updateProgress();
 await startCamera(token);
}
async function disposeReader(instance){if(!instance)return;try{await instance.stop()}catch{}try{await instance.clear()}catch{}}
async function restartCamera(fromPhoto=false){
 if(closed||closing||busy||opening||photoBusy||pendingAlta||countWorking||cameraStarting)return;
 const token=session;opening=true;updateProgress();if(!fromPhoto)setStatus('Reiniciando cámara sin perder el carrito…');
 await stop();if(activeSession(token))await startCamera(token,fromPhoto);
}
async function startCamera(token,preserveStatus=false){
 if(cameraStarting)return;
 let instance=null;
 const task=(async()=>{
 try{
  await loadLibrary();if(!activeSession(token))return;
  const F=window.Html5QrcodeSupportedFormats||{};
  const supported=[F.CODE_128,F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E,F.CODE_39,F.ITF].filter(Number.isInteger);
  const onFound=code=>{if(!activeSession(token)||reader!==instance)return;primaryHits++;showDiagnostic();void decoded(code)};
  if(isiPhone()){const devices=await listLenses(token);if(!activeSession(token))return;if(!lensChoice)lensChoice=mainLens(devices||[])?.deviceId||'';}
  const camera=lensChoice?{deviceId:{exact:lensChoice}}:{facingMode:{ideal:'environment'}};
  instance=createBarcodeReader('nav-scan-camera',supported);reader=instance;
  try{
   await instance.start(camera,ipOptions({fps:isiPhone()?12:14,disableFlip:true,videoConstraints:{...camera,width:{ideal:isiPhone()?1920:1280},height:{ideal:isiPhone()?1080:720},frameRate:{ideal:24,max:30}}}),onFound,()=>{});
  }catch(e){
   await disposeReader(instance);
   if(!activeSession(token))return;
   if(/denied|NotAllowed|Permission/i.test(String(e?.message||e)))throw e;
   lensChoice='';instance=createBarcodeReader('nav-scan-camera',supported);reader=instance;
   await instance.start({facingMode:'environment'},ipOptions({fps:10,disableFlip:true}),onFound,()=>{});
  }
  if(!activeSession(token)){await disposeReader(instance);return}
  if(isiPhone()){
   const devices=await listLenses(token);if(!activeSession(token)){await disposeReader(instance);return}
   const track=overlay?.querySelector('#nav-scan-camera video')?.srcObject?.getVideoTracks?.()[0],preferred=mainLens(devices||[]);
   if(!lensChoice&&preferred&&track&&secondaryLens.test(track.label||'')&&track.getSettings?.()?.deviceId!==preferred.deviceId){
    await disposeReader(instance);if(!activeSession(token))return;
    instance=createBarcodeReader('nav-scan-camera',supported);reader=instance;
    try{await instance.start({deviceId:{exact:preferred.deviceId}},ipOptions({fps:12,disableFlip:true,videoConstraints:{deviceId:{exact:preferred.deviceId},width:{ideal:1920},height:{ideal:1080}}}),onFound,()=>{});lensChoice=preferred.deviceId;}
    catch(e){await disposeReader(instance);if(!activeSession(token))return;instance=createBarcodeReader('nav-scan-camera',supported);reader=instance;await instance.start({facingMode:'environment'},ipOptions({fps:10,disableFlip:true}),onFound,()=>{});}
   }
  }
  if(!activeSession(token)){await disposeReader(instance);return}
  setupCameraControls();showDiagnostic();ipStartTrack(token);void startAlternative(token);
  if(!preserveStatus&&!countSelection)setStatus(advancedCamera()?'Centra las barras. El recuadro amarillo seguirá el código.':continuousMode()?'Escanea un producto para capturar su existencia física.':inventoryMode==='receipt'?'Recepción activa. Solo borrador.':inventoryMode?'Conteo activo. Solo borrador.':isiPhone()?'Centra todas las barras a unos 15–25 cm. Si se ven borrosas, aléjate un poco.':'Escáner listo. Centra el código completo. +1 para repetir el mismo producto.');
 }catch(err){
  if(!activeSession(token)){await disposeReader(instance);return}
  const msg=String(err?.message||err||'');
  setStatus(/denied|NotAllowed|Permission/i.test(msg)?'Permite el acceso a la cámara en los ajustes del navegador.':'No se pudo abrir la cámara: '+msg,true);
  await stop();
 }finally{if(token===session){opening=false;updateProgress()}}
 })();
 cameraStarting=task;try{await task}finally{if(cameraStarting===task)cameraStarting=null}
}
function attach(){
 var inputs=[...new Set([...document.querySelectorAll('#search,#search-mobile,input[type="search"]')])];
 for(var input of inputs){
  if(input.dataset.navarroScanAttached||input.dataset.noCartScanner==='1')continue;
  let host=input.parentElement;if(!host)continue;
  const faltantes=['nv3184-truper-query','nv3223-urrea-query'].includes(input.id)&&!!input.closest('#nv3172-note');
  if(faltantes){
   const field=document.createElement('div');host.insertBefore(field,input);field.appendChild(input);host=field;
  }
  input.dataset.navarroScanAttached='1';
  host.style.position='relative';
  var padding=parseFloat(getComputedStyle(input).paddingRight)||0;
  input.style.paddingRight=Math.max(padding,58)+'px';
  var btn=document.createElement('button');
  btn.type='button';btn.className='nav-scan-launch';btn.dataset.navarroScanLaunch='1';
  btn.textContent='📷';btn.title='Escanear código de barras';
  btn.setAttribute('aria-label',faltantes?'Abrir escáner de Faltantes':'Abrir escáner de código de barras');
  if(faltantes){btn.classList.add('nav-scan-faltantes');btn.title='Escanear para Faltantes';}
  btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();unlockAudio();if(faltantes)void open(false,input);else void open()});
  host.appendChild(btn);
 }
}
function install(){
 var style=document.createElement('style');
 style.textContent='.nav-scan-launch{position:absolute;right:5px;top:50%;transform:translateY(-50%);width:44px;height:44px;z-index:8;border:0;border-radius:12px;background:#102b54;color:white;font-size:22px;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;box-shadow:0 2px 9px #071a3933}#nav-scan-overlay[hidden]{display:none!important}#nav-scan-overlay{position:fixed;inset:0;background:#071a39df;z-index:2147483000;display:flex;align-items:end;justify-content:center;box-sizing:border-box;padding:10px 8px max(14px,env(safe-area-inset-bottom))} .nav-scan-panel{max-width:570px;max-height:calc(100dvh - 24px);overflow-y:auto;width:100%;background:white;border-radius:22px;padding:16px;box-sizing:border-box;box-shadow:0 12px 50px #0005}.nav-scan-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;color:#102b54;margin-bottom:10px}.nav-scan-head strong{font-size:18px}.nav-scan-head p{color:#66748a;font-size:12px;line-height:1.4;margin:5px 0}#nav-scan-close{width:44px;height:44px;border:0;border-radius:11px;background:#edf1f8;color:#102b54;font-size:20px;flex-shrink:0}#nav-scan-camera{background:#071a39;border-radius:12px;overflow:hidden;min-height:180px}#nav-scan-camera video{max-width:100%}#nav-scan-status{margin:14px 0 7px;text-align:center;font-size:14px;font-weight:700;color:#163859;overflow-wrap:anywhere}#nav-scan-status.error{color:#a52e2e}.nav-scan-help{color:#68788a;font-size:12px;text-align:center;line-height:1.4;margin:0}body.nav-scan-open{overflow:hidden}.nav-scan-pro-tools{display:flex;align-items:center;gap:8px;margin:7px 0;flex-wrap:wrap}.nav-scan-pro-tools button{border:0;border-radius:9px;background:#eaf0fa;color:#173453;padding:9px 10px;min-height:40px;font-weight:750}.nav-scan-pro-tools button[hidden],.nav-scan-pro-tools label[hidden]{display:none!important}.nav-scan-pro-tools label{display:flex;align-items:center;gap:5px;font-size:12px;color:#173453;font-weight:700;flex:1;min-width:140px}.nav-scan-pro-tools input{min-width:70px;width:100%;accent-color:#102b54}.nav-scan-tools{display:flex;gap:8px;margin:9px 0}.nav-scan-tools button{flex:1;background:#102b54;color:#fff;border:0;border-radius:10px;min-height:44px;font-weight:750;font-size:12px}.nav-scan-file-input{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}#nav-scan-photo-reader{position:absolute;left:-10000px;top:0;width:320px;height:240px;opacity:0;pointer-events:none}#nav-scan-manual{display:flex;gap:7px;margin:7px 0 10px}#nav-scan-manual input{min-width:0;flex:1;min-height:43px;border:1px solid #ccd6e6;border-radius:10px;font-size:16px;padding:0 10px}#nav-scan-manual button{border:0;border-radius:10px;background:#e7b549;color:#142842;min-height:43px;padding:0 10px;font-size:12px;font-weight:800}#nav-scan-camera video{min-height:210px;object-fit:contain}#nav-scan-diagnostic{font-size:11px;line-height:1.5;background:#eff4f9;border:1px solid #c9d8e9;border-radius:9px;color:#30485f;padding:8px;margin:4px 0 8px;overflow-wrap:anywhere}#nav-scan-diagnostic[hidden]{display:none!important}.nav-scan-summary{background:#edf4fd;border:1px solid #d3e4f7;color:#122f52;border-radius:11px;padding:11px;font-weight:800;font-size:13px;text-align:center;margin:8px 0}#nav-scan-repeat{border:0;border-radius:12px;background:#e7b549;color:#142842;font-size:13px;font-weight:850;min-height:44px;padding:10px 12px;width:100%;margin-bottom:9px;white-space:normal;overflow-wrap:anywhere}#nav-scan-repeat[hidden]{display:none!important}#nav-scan-repeat:disabled{opacity:.6}';
 style.textContent+=' #nv3151-lens-wrap[hidden],#nv3151-focus[hidden],#nv3151-small[hidden]{display:none!important}#nv3151-lens{min-width:0;max-width:100%;font:inherit;padding:8px;border:1px solid #ccd6e6;border-radius:8px;background:white}#nv3151-small[aria-pressed=true]{background:#205e40;color:white}#nav-scan-camera{position:relative}#nav-scan-camera:after{content:"";position:absolute;left:7%;right:7%;top:34%;height:32%;border:2px solid #70e9a2;border-radius:10px;pointer-events:none;box-sizing:border-box;z-index:1}';
 style.textContent+=' #nv3153-count[hidden]{display:none!important}#nv3153-count{padding:12px;background:#f4faf6;border:1px solid #b7d9c8;border-radius:12px;color:#173c29;margin:8px 0}#nv3153-count strong{display:block;font-size:18px;overflow-wrap:anywhere}#nv3153-count p{font-size:14px;margin:8px 0}#nv3153-qty{display:block;box-sizing:border-box;width:100%;min-height:54px;font-size:26px;border:1px solid #a8cdb7;border-radius:9px;padding:8px 12px;margin:6px 0}#nv3153-count button{display:block;width:100%;min-height:46px;font:700 15px system-ui;border:1px solid #b7d9c8;border-radius:9px;margin:7px 0;background:white;color:#205e40}#nv3153-count button[hidden]{display:none!important}#nv3153-count button:disabled{opacity:.55}#nv3153-count #nv3153-confirm{background:#205e40;color:white;border:0}#nv3153-difference{font-weight:800;margin:7px 0}.nv3153-capturing #nav-scan-camera{max-height:96px;min-height:0}.nv3153-capturing #nav-scan-camera video{min-height:0;max-height:96px}.nv3153-capturing .nav-scan-pro-tools,.nv3153-capturing .nav-scan-tools,.nv3153-capturing #nav-scan-manual,.nv3153-capturing .nav-scan-help{display:none!important}';
 style.textContent+=' #nv3218-scan-layer{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden}#nv3218-scan-layer::backdrop{background:transparent}';
 if(isiPhone())style.textContent+="#nv-ip-sheet[hidden],#nv-ip-classic{display:none!important}\n#nav-scan-overlay.nv-ip-pilot{padding:0;align-items:stretch;background:#102b36}\n.nv-ip-pilot .nav-scan-panel{width:100%;max-width:none;max-height:none;height:100dvh;position:relative;display:flex;flex-direction:column;background:#102b36;color:white;border-radius:0;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));overflow-y:auto;gap:4px}\n.nv-ip-pilot .nav-scan-head{color:white;margin:0;min-height:54px}.nv-ip-pilot .nav-scan-head strong{font-size:20px}.nv-ip-pilot .nav-scan-head p,.nv-ip-pilot .nav-scan-help{color:#dcece6}\n.nv-ip-pilot #nav-scan-camera{width:100%;flex:0 0 auto;border-radius:0;overflow:hidden;margin:auto 0;min-height:180px;background:#071d25}\n.nv-ip-pilot #nav-scan-camera video{width:100%;height:auto;min-height:0;display:block;object-fit:contain}\n.nv-ip-pilot #nav-scan-camera:after{left:8%;right:8%;top:22.5%;height:55%;border:3px solid white;border-radius:10px;z-index:5;box-shadow:0 0 0 2px #0003}\n.nv-ip-pilot.nv-ip-detect #nav-scan-camera:after{border-color:#ffd866}.nv-ip-pilot.nv-ip-confirm #nav-scan-camera:after{border-color:#66e2a1}\n.nv-ip-pilot #nav-scan-status{color:#fff;font-size:16px;margin:8px 0}.nv-ip-pilot #nav-scan-status.error{color:#ffd0cd}.nv-ip-pilot #nav-scan-summary{background:#1e5946;border:0;color:white;margin:2px 0;padding:8px}\n.nv-ip-pilot #nav-scan-repeat{display:none!important}.nv-ip-pilot #nv-ip-classic{display:block!important;background:#edf3f0;color:#12352d}.nv-ip-pilot .nav-scan-tools{flex-wrap:wrap;margin:3px 0}.nv-ip-pilot .nav-scan-pro-tools{margin:3px 0}.nv-ip-pilot .nav-scan-pro-tools label{color:white}\n#nv-ip-sheet{position:fixed;left:0;right:0;bottom:0;background:white;color:#153d34;border-radius:24px 24px 0 0;padding:16px 16px max(18px,env(safe-area-inset-bottom));z-index:12;box-shadow:0 -12px 40px #0007}\n.nv-ip-sheet-head{display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:17px}\n#nv-ip-cart{border:0;background:#eef5f3;color:#175b43;padding:11px;border-radius:10px;font-weight:800}\n.nv-ip-item{display:grid;grid-template-columns:90px minmax(0,1fr);gap:12px;align-items:center;margin:14px 0}\n#nv-ip-photo{width:90px;height:90px;display:grid;place-items:center;overflow:hidden;border-radius:9px;background:#f1f5f2;font-size:35px}\n#nv-ip-photo img{width:100%;height:100%;object-fit:contain}#nv-ip-photo .product-sprite{transform:scale(.68);transform-origin:center}\n#nv-ip-name,#nv-ip-price,#nv-ip-code{display:block;overflow-wrap:anywhere}#nv-ip-name{font-size:19px}#nv-ip-code{font-size:12px;color:#668179;margin:4px 0}#nv-ip-price{font-size:18px}\n.nv-ip-quantity{display:flex;align-items:center;gap:14px;margin-top:7px;font-weight:800}.nv-ip-quantity button{width:43px;height:43px;border:1px solid #bdd4c6;background:#edf4ef;border-radius:10px;font-size:25px;color:#154639}.nv-ip-quantity button:disabled{opacity:.4}\n#nv-ip-continue{width:100%;min-height:54px;border:0;border-radius:14px;background:#176442;color:white;font-weight:850;font-size:17px}\n";
 style.textContent+="\n.nv-ip-advanced #nav-scan-camera:after{left:var(--ip-guide-x,8%);right:var(--ip-guide-x,8%);top:var(--ip-guide-y,22.5%);height:var(--ip-guide-h,55%);border:2px solid #fff;box-shadow:none;border-radius:9px}\n#nv-ip-localizer{position:absolute;display:none;z-index:8;pointer-events:none;overflow:visible}\n#nv-ip-localizer path{filter:drop-shadow(0 1px 2px #000c)}\n#nv-ip-searching[hidden]{display:none!important}\n#nv-ip-searching{position:fixed;z-index:10;left:50%;top:45%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:12px;white-space:nowrap;background:#fff;color:#123e34;font-weight:800;font-size:16px;border-radius:16px;padding:14px 18px;box-shadow:0 3px 24px #0008}\n#nv-ip-searching span{width:22px;height:22px;border:3px solid #bbd5c8;border-top-color:#176442;border-radius:50%;animation:nvIpWait .8s linear infinite}\n@keyframes nvIpWait{to{transform:rotate(360deg)}}\n";
 document.head.appendChild(style);attach();
 if(ipEnabled()||advancedCamera()){if(ipNotice)toast(ipNotice);setTimeout(()=>{void loadLibrary().catch(()=>{});void loadAlternative().catch(()=>{})},700)}
 // Solo buscar barras nuevas: las mutaciones de fichas, totales y avisos no son entradas de escaneo.
 const selector='#search,#search-mobile,input[type="search"]';
 let attachPending=false;
 new MutationObserver(records=>{
  if(attachPending)return;
  const hasInput=records.some(record=>Array.from(record.addedNodes).some(node=>node.nodeType===1&&(node.matches?.(selector)||node.querySelector?.(selector))));
  if(!hasInput)return;
  attachPending=true;
  queueMicrotask(()=>{attachPending=false;attach();});
 }).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.NAVARRO_ESCANER_VENTA_V3080=()=>{unlockAudio();return open()};
window.NAVARRO_ESCANER_CONTEO=()=>{unlockAudio();return open(true)};
window.NAVARRO_ESCANER_CONTEO_CONTINUO=()=>{unlockAudio();return open('continuous')};
window.NAVARRO_ESCANER_RECEPCION=()=>{unlockAudio();return open('receipt')};
window.NAVARRO_ESCANER_PROBAR_CODIGO=decoded;
})();