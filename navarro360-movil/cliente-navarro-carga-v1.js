/* Carga diferida: no consulta la base ni descarga la interfaz al abrir la tienda. */
(()=>{'use strict';
const c=window.NAVARRO_CLIENTE_CONFIG||{};
if(!/^https:\/\/[a-z0-9.-]+\/?$/i.test(c.url||'')||
   !/^[A-Za-z0-9_.-]{20,}$/.test(c.publishableKey||'')||
   String(c.publishableKey).startsWith('sb_secret_')||!/^https:\/\/[^\s]+$/i.test(c.privacyUrl||''))return;
try{const p=c.publishableKey.split('.')[1];if(p&&JSON.parse(atob(p.replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role')return}catch{}
const moduleUrl=new URL('./cliente-navarro-v1.js?v=1',document.currentScript?.src||location.href).href;
let loading;
function load(){
 if(window.NAVARRO_CLIENTE_ABRIR_V1)return Promise.resolve(window.NAVARRO_CLIENTE_ABRIR_V1);
 if(!loading)loading=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=moduleUrl;
  s.onload=()=>window.NAVARRO_CLIENTE_ABRIR_V1?resolve(window.NAVARRO_CLIENTE_ABRIR_V1):reject(Error('No se abrió la cuenta.'));
  s.onerror=()=>{s.remove();reject(Error('No se pudo cargar la cuenta. El carrito y WhatsApp siguen disponibles.'))};
  document.head.append(s);
 }).catch(e=>{loading=null;throw e});
 return loading;
}
async function open(kind,b){
 const label=b?.textContent;if(b){b.disabled=true;b.textContent='Cargando…'}
 try{const api=await load();api[kind]()}
 catch(e){alert(e.message||'La cuenta no está disponible. Puedes pedir por WhatsApp.')}
 finally{if(b){b.disabled=false;b.textContent=label}}
}
function add(target,label,kind,first){
 if(!target)return;
 const b=document.createElement('button');b.type='button';b.className='cn-launch';b.textContent=label;
 b.onclick=()=>open(kind,b);first?target.prepend(b):target.append(b);
}
function init(){
 const style=document.createElement('style');style.textContent='.cn-launch{border:1px solid #a8c4b4;background:#f1f7f2;color:#174b32;border-radius:10px;padding:8px 10px;margin:3px;font:600 14px system-ui;cursor:pointer}';document.head.append(style);
 add(document.querySelector('.header-actions'),'Mi cuenta','cuenta',true);
 add(document.querySelector('.drawer-bottom'),'Pedir con mi cuenta / cupón','pedido',false);
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.has('access_token')&&h.has('refresh_token'))load().catch(()=>alert('No se pudo abrir la cuenta. Vuelve a iniciar sesión.'));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
