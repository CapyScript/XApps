/* languages (CS default), toolbar and terminal button. Not used by XScript Lite. */
(()=>{
const $=i=>document.getElementById(i);let lang='cs';
const START={js:`cs("spawn part ground at 0 -0.5 0 size 20x1x20 anchored white")\ncs("spawn box crate at 0 3 0 size 2 red")\nonKey("space", () => cs("push crate 0 8 0"))\nprint("Press space")`,
python:`cs("spawn part ground at 0 -0.5 0 size 20x1x20 anchored white")\ncs("spawn box crate at 0 3 0 size 2 red")\n\ndef jump():\n    cs("push crate 0 8 0")\n\non_key("space", jump)\nprint("Press space")`,
lua:`cs("spawn part ground at 0 -0.5 0 size 20x1x20 anchored white")\ncs("spawn box crate at 0 3 0 size 2 red")\non_key("space", function() cs("push crate 0 8 0") end)\nprint("Press space")`};
const load=l=>{try{return localStorage.getItem(l==='cs'?'capy':'capy_'+l)}catch(e){}},save=()=>{try{localStorage.setItem(lang==='cs'?'capy':'capy_'+lang,$('code').value)}catch(e){}};
const fail=e=>log('Error: '+(e&&e.message||e));
const safe=f=>()=>{try{window.Sk&&(Sk.execStart=Date.now());f()}catch(e){fail(e)}};
const api=window.capy={cs:c=>runN([{cmd:String(c),line:0}]),
  get:(n,k)=>{const b=B(String(n))[0];return b?b.p[k]:0},print:t=>log(String(t)),
  onKey:(k,f)=>rules.push({k:'key',key:String(k).toLowerCase(),n:{body:[{fn:safe(()=>f())}]}}),
  every:(s,f)=>rules.push({k:'every',s:String(s),t:0,n:{body:[{fn:safe(()=>f())}]}}),
  onClick:(n,f)=>rules.push({k:'click',a:String(n),n:{body:[{fn:safe(()=>f())}]}})};
const parse0=parse;parse=s=>lang==='cs'?parse0(s):[];
const run0=run;
run=()=>{run0();if(lang==='cs')return;const src=$('code').value;save();
 try{
  if(lang==='js')new Function('cs','get','onKey','every','onClick','print',src)(api.cs,api.get,api.onKey,api.every,api.onClick,api.print);
  else if(lang==='lua')fengari.load(`local c=require("js").global.capy
function cs(s) c:cs(s) end
function get(n,k) return c:get(n,k) end
function on_key(k,f) c:onKey(k,f) end
function every(s,f) c:every(s,f) end
function on_click(n,f) c:onClick(n,f) end
function print(...) local t={} for i=1,select("#",...) do t[i]=tostring((select(i,...))) end c:print(table.concat(t," ")) end
`+src)();
  else{const js=v=>Sk.ffi.remapToJs(v),def=(n,f)=>Sk.builtins[n]=new Sk.builtin.func(f),cb=f=>()=>Sk.misceval.callsimArray(f,[]);
   Sk.configure({__future__:Sk.python3,execLimit:15000,output:t=>{if(t.trim())log(t.trim())},read:f=>{if(!Sk.builtinFiles.files[f])throw'File not found: '+f;return Sk.builtinFiles.files[f]}});
   def('cs',s=>{api.cs(js(s))});def('get',(n,k)=>Sk.ffi.remapToPy(api.get(js(n),js(k))));
   def('on_key',(k,f)=>{api.onKey(js(k),cb(f))});def('every',(s,f)=>{api.every(js(s),cb(f))});def('on_click',(n,f)=>{api.onClick(js(n),cb(f))});
   Sk.importMainWithBody('<stdin>',false,src,false)}
 }catch(e){fail(e.toString())}};

const bar=document.createElement('div');bar.id='bar';
bar.innerHTML='<label>Language <select id="lang"><option value="cs">XScript</option><option value="js">JavaScript</option><option value="python">Python</option><option value="lua">Lua</option></select></label><span id="help"></span>';
document.querySelector('header').after(bar);
const btn=(t,tip,f)=>{const b=document.createElement('button');b.className='g';b.textContent=t;b.title=tip;b.onclick=f;bar.append(b);return b};
btn('New','Start a blank script',e=>{const b=e.target;if(b.textContent==='New'){b.textContent='Clear script?';setTimeout(()=>b.textContent='New',2500);return}$('code').value='';save();b.textContent='New'});
btn('Pause','Pause or resume the game',e=>{const p=TS!==0;TS=p?0:1;e.target.textContent=p?'Resume':'Pause'});
btn('Screenshot','Save a picture of the 3D view',()=>{ren.render(scene,cam);const a=document.createElement('a');a.href=cv.toDataURL();a.download='capyscript.png';a.click()});
btn('Fullscreen','Show the game full screen (Esc to leave)',()=>$('view').requestFullscreen());
let size=13;const zoom=d=>{size=Math.max(10,Math.min(48,size+d));$('code').style.fontSize=$('hl').style.fontSize=size+'px'};
btn('A−','Smaller code',()=>zoom(-1));btn('A+','Bigger code',()=>zoom(1));
btn('Terminal','Work with files on your PC',()=>window.open('terminal.html'));
$('lang').onchange=()=>{save();lang=$('lang').value;document.body.classList.toggle('notcs',lang!=='cs');
  $('code').value=load(lang)??START[lang]??'';$('help').textContent=lang==='cs'?'':lang==='js'?'cs(), get(), onKey(), every(), onClick(), print()':'cs(), get(), on_key(), every(), on_click(), print()'};
$('run').onclick=()=>{run();splitHitboxes();save()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('sv').click()}
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&lang!=='cs'){e.preventDefault();e.stopImmediatePropagation();$('run').click()}},true);
})();
