/* Settings (Sharp/Smooth UI), smooth motion, desktop keep-alive */
(()=>{const root=document.documentElement,st=document.createElement('style');
st.textContent=`header,nav,main,#ed,#tut,#previewPane.open,#modelPane.open,#conv,#fixPop,#cmdPane,#hey{animation-timing-function:cubic-bezier(.22,1,.36,1)!important;animation-duration:.55s!important}
button,select,input,a{transition:background-color .25s ease,color .25s ease,border-color .25s ease,border-radius .3s ease,transform .18s cubic-bezier(.22,1,.36,1)}button:active{transform:scale(.97)}
html.smooth :is(button,select,input,textarea,pre,.list,#previewPane,#modelPane,#cmdPane,#conv,#fixPop,#hey,.badge,.card){border-radius:12px!important}html.smooth .list>div::before{border-radius:10px}html.smooth header img{border-radius:8px}
#uiset{position:fixed;right:10px;top:60px;z-index:9000;background:#fff;color:#111;border:1px solid #bbb;padding:14px;box-shadow:0 12px 30px #0003;font:14px system-ui,sans-serif}#uiset[hidden]{display:none}html.smooth #uiset{border-radius:14px}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
document.head.append(st);
let on=false;try{on=localStorage.xui==='smooth'}catch(e){}
root.classList.toggle('smooth',on);
const gear=document.createElement('button');gear.textContent='⚙';gear.setAttribute('aria-label','Settings');gear.style.flex='none';
const box=document.createElement('div');box.id='uiset';box.hidden=true;box.innerHTML='<b>Settings</b><br><br><label><input type="checkbox" style="min-height:0"> Smooth UI</label>';
const c=box.querySelector('input');c.checked=on;c.onchange=()=>{root.classList.toggle('smooth',c.checked);try{localStorage.xui=c.checked?'smooth':'sharp'}catch(e){}};
gear.onclick=()=>box.hidden=!box.hidden;
addEventListener('storage',e=>{if(e.key==='xui'){c.checked=e.newValue==='smooth';root.classList.toggle('smooth',c.checked)}});
const h=document.querySelector('header');if(h)h.append(gear);else{gear.style.cssText='position:fixed;right:10px;top:10px;z-index:9000';document.body.append(gear)}
document.body.append(box);
if(location.hostname==='127.0.0.1')setInterval(()=>fetch('/ping').catch(()=>{}),5000)})();
/* extra motion and depth */
(()=>{const s=document.createElement('style');s.textContent=`header{box-shadow:0 3px 14px #0000001a;position:relative;z-index:3}
.list>div,.card{animation:xin .4s cubic-bezier(.22,1,.36,1) both}.list>div:nth-child(2){animation-delay:.03s}.list>div:nth-child(3){animation-delay:.06s}.list>div:nth-child(4){animation-delay:.09s}.list>div:nth-child(5){animation-delay:.12s}.list>div:nth-child(n+6){animation-delay:.15s}
button{position:relative}.list>div{transition:background-color .2s ease,translate .2s ease}
@media(hover:hover){button:not(:disabled):hover{translate:0 -1px;box-shadow:0 4px 10px #0002}.list>div:hover{background:#f1f1f3}.list button:hover{box-shadow:none}.card:hover{translate:0 -5px;box-shadow:0 14px 30px #0002}}
#uiset:not([hidden]),#acts:not([hidden]){animation:xin .3s cubic-bezier(.22,1,.36,1)}@keyframes xin{from{opacity:0;transform:translateY(12px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;document.head.append(s);
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,a.dl');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 b.animate([{filter:'brightness(1)',scale:1},{filter:'brightness(.8)',scale:.95},{filter:'brightness(1)',scale:1}],{duration:260,easing:'ease-out'})},{passive:true})})();
