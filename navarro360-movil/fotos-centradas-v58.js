/* NAVARRO 360 V58: escala del atlas y tiras de materiales por tamaño del marco. */
(function(){
 'use strict';
 if(window.NAVARRO_FOTOS_CENTRADAS_V58)return;
 window.NAVARRO_FOTOS_CENTRADAS_V58=true;
 // V3252: frame the existing shared spray photo by its measured can, not its surrounding white space.
 // The URL revision is part of each frame: if a new photo is uploaded, display it unmodified.
 const sprayFrames=Object.freeze({
  "7501781200014":["fa7ff51abd7cb5314930768d04e80111647d340e984da9ce32d7f9b15af9c4ce",554,554,224,62,334,505],
  "7501781200021":["c3b7301c0abd792d3a4146139724f3ce457812558c926f59413ea64e0213ce1d",427,468,177,147,244,415],
  "7501781200038":["c9a0f23e9fde4414a4234df1e2d4455aeabb5747a608f35ae2247529f8037097",640,640,246,42,381,606],
  "7501781200045":["ff2292873db669112fc9305ec6e725e87818e6df978c368f03f546ca419c3598",554,554,220,48,334,506],
  "7501781200052":["9741014e0fd72bce0ec5436ba49598dd0d7579fea85e6e45a6b413b9eb26e38a",327,500,185,18,312,478],
  "7501781200069":["8dbed6e0b0e138bff590f5883aa09d52a7d2128c47d565ed1337ab016c5bda3d",554,554,219,49,335,507],
  "7501781200076":["e9613eb55c94b8ce481f0cabbdc296c95840811d08b85ff8972f5e7ec09a9d71",554,554,211,40,329,508],
  "7501781200083":["a73101832047cf71315139a58ab95e2ec45f90979a92553044495d069aa1667d",218,500,38,2,177,499],
  "7501781200106":["0243ae3f7730918bac04e3ad50be34149b1977fd422f8d013a20d6b5fa20675c",554,554,220,51,337,509],
  "7501781200113":["e198b8a19a85bf7a87a719565b30078270b889706a137dcbbfc78d6306e997b0",96,202,24,9,72,192],
  "7501781200120":["b018356a0881a2a86ab90959aa8f3d27f492b7f0cd4ddb77bc0f3d43770040b2",238,500,65,23,174,477],
  "7501781200144":["7bc82e3f03839ad24c17dc4446de0ca70e2dbf03dc18e6378740de2d8b561e05",239,500,63,25,177,475],
  "7501781200151":["6b97be7f52c91c89bbff171493fee5b674a1c8fa6f1d0cfdf8819d7bd8f637f7",640,640,252,51,387,584],
  "7501781200168":["5def5012532a30df413dfb58f3bf27693b0d6fc6461f12bc03a24f2cd805ab28",554,554,219,44,335,503],
  "7501781200175":["60092eaee8256490f9da6c7ff1f174d6223ad834b7364c60001ab805e747d75f",306,640,84,30,224,609],
  "7501781200182":["d7a7e9f88ca64781fedd8511080b9d96161e90f48f4f459574d393c81d63b3af",150,150,56,0,93,136],
  "7501781200205":["4c2d15056dd4acf920cd326685c063ce707fdeef37b7ca62af443084d1ce7829",96,202,24,9,71,193],
  "7501781200212":["ded5259716f9ac886d4685898945cae1bc6b57d9dd3e3ebd017a0903874966c6",239,500,63,24,176,475],
  "7501781200229":["046ed263e68ca5bf25a875458def89d95170bc400ea9911d1929aa4a6937ca53",554,554,222,49,336,509],
  "7501781200236":["96b378804aaa89f6f77a3c1466df107c0c0949b240a4530d50b9ad238e320a26",238,500,63,23,175,477],
  "7501781200243":["0243ae3f7730918bac04e3ad50be34149b1977fd422f8d013a20d6b5fa20675c",554,554,220,51,337,509],
  "7501781200250":["102feec2f3b3cf35281ee2032114f25bdecc1652df7d7d867f029d1574324b28",172,293,96,13,165,280],
  "7501781200328":["47de16e2a979e37d84aa72164a5eb73b212fb223245c0284b435667119d31dcd",393,508,151,59,242,445],
  "7501781213366":["76cb59f37521e14d6e1dbb03b9f34e30a15f10a961fcde6680160fa5ae1752a7",96,202,23,4,72,192],
  "7501781213373":["e9613eb55c94b8ce481f0cabbdc296c95840811d08b85ff8972f5e7ec09a9d71",554,554,211,40,329,508],
  "7501781213380":["817b1741e4bb274f513b83e616ae425244e10a0462a8e21bdddc9ec9dad623c5",239,500,63,24,176,477],
  "7501781213397":["59e90f4eab74fd6d3827d699a5328d56f68d61ee2a6fa2c9e28a097315f5eeee",95,204,24,0,72,197],
  "7501781213502":["743fd6504b8860a14a6cdce2c76fc411774c27d83482ee6941dcaccf80a3669f",224,224,84,2,141,222],
  "7501781213519":["f013aace84b195c61ba936401344948bf3be10860f257689c9c9f9a20c442c95",554,554,219,42,336,503],
  "7501781213526":["f7e5ea916a7b82ea09c0ce1057004947ba609c4bfacd81fa66e5036b55c11f6d",480,355,250,16,332,340],
  "7501781213564":["e637d55bbfd4fe569b53c3edd2c554cf31b03e7e81a6128c9c43d3ba3aa6235c",554,554,218,44,336,503],
  "7501781213571":["e6ae260a6dc1695c235cea9352bf9dad31fbfcd2bbf116ba30a5dfe7b8c5e44f",404,495,170,167,240,424],
  "7501781213618":["ab1166d9daed75948be38ac5c044741c49e965abbb18d2490d6a2d2d029cbd43",238,500,61,24,175,474],
  "7501781213632":["dc962b38bd486550b5836abb38dec8d797acadf633908551d4616d3def077d17",447,447,168,16,269,424],
  "7501781213656":["ed7db798d9b23e8e9bfa20b7fd40ae2baf5edc5173917eb8320a63120966f0fc",640,640,257,42,397,607],
  "7501781213809":["de96142e62c060f0ab48a9bd0ab3b01418b89a05063c7a0e4ac934f75ffcf474",96,202,24,8,71,192],
  "7501781214585":["ff2292873db669112fc9305ec6e725e87818e6df978c368f03f546ca419c3598",554,554,220,48,334,506],
  "7501781214592":["702fbf84d581fc93779b5b581f456d071e1a9ec4b5097956cc9ed1817b22a283",296,640,73,29,218,613],
  "7501781214660":["b018356a0881a2a86ab90959aa8f3d27f492b7f0cd4ddb77bc0f3d43770040b2",238,500,65,23,174,477],
  "7501781214677":["740716fc1c7c84230d0a886f054d48945a4d24be88b10972f9b7a9553c9e6364",323,500,192,16,309,478],
  "7501781218316":["0eb78bf0178beb83ee61301d06fc482e67adede1fd53340dac95768b5bfcd930",239,500,64,16,176,476],
  "7501781218330":["1d3619420216e6ca53f63edfa86a395b2095d227974a2649bc13d2e0671d57fa",123,500,5,16,118,477]
 });
 const sprayObserved=new Set();
 let sprayResize=null;
 const sprayMarker='nav-spray-frame-v3252';
 function fitSpray(box,width,height,mobile){
  const [,sourceW,sourceH,x1,y1,x2,y2]=box;
  const bw=x2-x1,bh=y2-y1;
  const padX=Math.ceil(bw*.055+2),padY=Math.ceil(bh*.012+2);
  const sx1=Math.max(0,x1-padX), sy1=Math.max(0,y1-padY);
  const sx2=Math.min(sourceW,x2+padX), sy2=Math.min(sourceH,y2+padY);
  const target=Math.min(mobile?156:138,height*.82);
  const scale=Math.min(target/bh,(width-16)/(sx2-sx1),(height-12)/(sy2-sy1));
  if(!(scale>0))return null;
  const px=n=>Math.round(n*100)/100+'px';
  const pct=(a,b)=>Math.round(a/b*100000)/1000+'%';
  return [px(sourceW*scale),px(sourceH*scale),px(width/2-(x1+x2)/2*scale),px(height/2-(y1+y2)/2*scale),
   'inset('+[pct(sy1,sourceH),pct(sourceW-sx2,sourceW),pct(sourceH-sy2,sourceH),pct(sx1,sourceW)].join(' ')+')'];
 }
 function sprayFrame(visual,id,current){
  const photo=visual.querySelector(':scope > img.nav-v40-photo');
  if(!photo)return;
  const config=sprayFrames[id];
  let uri;try{uri=new URL(photo.getAttribute('src'),document.baseURI);}catch{}
  const matches=config&&uri?.origin==='https://api.ferrematerialesnavarro.bid'&&uri.pathname==='/fotos-v3141'&&uri.searchParams.get('code')===id&&uri.searchParams.get('v')===config[0];
  if(!matches){photo.classList.remove(sprayMarker);return;}
  current.add(visual);
  if(!sprayObserved.has(visual)){sprayObserved.add(visual);sprayResize?.observe(visual);}
  if(!photo.complete||photo.naturalWidth!==config[1]||photo.naturalHeight!==config[2]){
   photo.classList.remove(sprayMarker);return;
  }
  const result=fitSpray(config,visual.clientWidth,visual.clientHeight,window.matchMedia('(max-width: 760px)').matches);
  if(!result){photo.classList.remove(sprayMarker);return;}
  for(const [i,key] of ['width','height','left','top','crop'].entries()){
   const name='--nv-spray-'+key;
   if(photo.style.getPropertyValue(name)!==result[i])photo.style.setProperty(name,result[i]);
  }
  photo.classList.add(sprayMarker);
 }
 let pending=false;
 function sync(){
  pending=false;
  const grid=document.getElementById('products');
  if(!grid)return;
  const visibleSprays=new Set();
  for(const visual of grid.querySelectorAll('article[data-card] > .product-visual')){
   const id=visual.parentElement.dataset.card;
   if(sprayFrames[id])sprayFrame(visual,id,visibleSprays);
   if(!visual.querySelector(':scope > .product-sprite, :scope > .nav-material-photo, :scope > .nav-material-strip'))continue;
   const width=visual.clientWidth,height=visual.clientHeight;
   if(width<=0||height<=0)continue;
   const scale=Math.min(1,Math.max(.18,Math.min((width-12)/128,(height-12)/128)));
   const val=String(Math.round(scale*1000)/1000);
   if(visual.style.getPropertyValue('--nav-photo-scale')!==val)
    visual.style.setProperty('--nav-photo-scale',val);
  }
  for(const visual of sprayObserved)if(!visibleSprays.has(visual)){sprayResize?.unobserve(visual);sprayObserved.delete(visual);}
 }
 function queue(){
  if(pending)return;
  pending=true;
  requestAnimationFrame(sync);
 }
 function start(){
  const grid=document.getElementById('products');
  if(!grid)return;
  new MutationObserver(queue).observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['src','data-card']});
  grid.addEventListener('load',queue,true);
  grid.addEventListener('error',queue,true);
  if(typeof ResizeObserver==='function'){sprayResize=new ResizeObserver(queue);sprayResize.observe(grid);}
  window.addEventListener('resize',queue,{passive:true});
  queue();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
 else start();
})();
