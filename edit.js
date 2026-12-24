/* Studio 2.1: sound maker, Select / Move / Rotate with undo, polish, iPhone and iPad */
(()=>{
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const el=(tag,cls,parent,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;parent&&parent.append(n);return n};
const btn=(p,t,f)=>{const b=el('button','g',p,t);b.onclick=f;return b};
el('style','',document.head,`
#tools{position:absolute;left:8px;top:8px;z-index:6;display:flex;flex-wrap:wrap;gap:4px;max-width:calc(100% - 16px)}
#tools button{background:var(--pn);box-shadow:0 2px 8px #0003}#tools button.on{background:var(--ac);color:var(--bt)}
#tools span{background:var(--pn);padding:6px 8px;font-size:12px}#tools span:empty{display:none}#hud{top:52px!important}
#run{font-size:14px;padding:8px 22px}#bscript .blk{box-shadow:0 2px 0 #0004}#modes button{flex:1}#bpal{max-height:28%}.brow input.wide{flex:1;width:8em}
#bpal button{padding:4px 8px}
#snd{position:fixed;inset:0;z-index:60;background:#0008;display:flex;align-items:center;justify-content:center;padding:12px}
#snd>div{background:var(--pn);border-top:4px solid var(--ac);width:min(460px,100%);max-height:90%;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
#snd .r{display:flex;gap:6px;align-items:center}#snd .r b{flex:1;overflow:hidden;text-overflow:ellipsis}#snd input{min-width:0;flex:1}
@media(max-width:760px){header{flex-wrap:nowrap;overflow-x:auto}header>*{flex:0 0 auto}}
@media(pointer:coarse){#code,#hl,input,select{font-size:16px!important}button{min-height:36px}}`);

/* ---------- sound maker (files are kept in IndexedDB on this device) ---------- */
let dbp;const db=()=>dbp||(dbp=new Promise((ok,no)=>{const q=indexedDB.open('capySounds',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));
const tx=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('s',mode),q=fn(t.objectStore('s'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const names=()=>tx('readonly',s=>s.getAllKeys());
const buffers={},playing=new Set();let gen=0;
const stopAll=()=>{gen++;for(const s of playing)try{s.stop()}catch(e){}playing.clear()};
async function play(name,loop,vol){const g=gen,key=name.toLowerCase(),a=AC();a.resume();
  if(!buffers[key]){const real=(await names()).find(k=>k.toLowerCase()===key);if(!real){log('You have no sound called "'+name+'"');return}
    buffers[key]=await a.decodeAudioData((await tx('readonly',s=>s.get(real))).slice(0))}
  if(g!==gen)return;const s=a.createBufferSource(),v=a.createGain();s.buffer=buffers[key];s.loop=loop;v.gain.value=vol*VOL;s.connect(v);v.connect(a.destination);s.onended=()=>playing.delete(s);playing.add(s);s.start()}
const SOUND=/^\s*(?:sound|play)\s+file\s*\(?\s*([A-Za-z_]\w*)\s*\)?(\s+loop)?(?:\s+volume\s+([\d.]+))?\s*$/i;
const exec2=exec;exec=n=>{const m=n.cmd.match(SOUND);if(m)return void play(m[1],!!m[2],m[3]?Math.min(1,+m[3]):1).catch(()=>log('Line '+n.line+': that sound file could not be played'));
  if(/^\s*(sound|music)\s+stop\s*$/i.test(n.cmd))stopAll();if(/^\s*sound\s+stop\s*$/i.test(n.cmd))return;return exec2(n)};
const run1=run;run=()=>{stopAll();run1()};
const analyze1=analyze;analyze=src=>{const L=src.split('\n');return analyze1(src).filter(x=>!SOUND.test(L[x.line-1]||''))};
addEventListener('pointerdown',()=>{if(ac&&ac.state!=='running')ac.resume()},true);
function sounds(){const o=el('div','',document.body);o.id='snd';const c=el('div','',o);['keydown','keyup'].forEach(t=>o.addEventListener(t,e=>e.stopPropagation()));
  const top=el('div','r',c);el('b','',top,'Sound maker');btn(top,'Close',()=>{stopAll();o.remove()});
  const file=el('input','',c);file.type='file';file.accept='audio/*,.mp3,.wav,.m4a,.ogg';
  const row=el('div','r',c),name=el('input','',row);name.placeholder='Sound name';const msg=el('small','',c),list=el('div','',c);let sure='';
  const fill=async()=>{list.textContent='';for(const k of await names()){const r=el('div','r',list);el('b','',r,k);btn(r,'Play',()=>{stopAll();play(k,false,1).catch(()=>msg.textContent='Could not play that.')});
    btn(r,'Delete',async e=>{if(e.target.textContent==='Delete'){e.target.textContent='Sure?';return}await tx('readwrite',s=>s.delete(k));delete buffers[k.toLowerCase()];fill()})}};
  file.onchange=()=>{if(file.files[0]&&!name.value)name.value=file.files[0].name.replace(/\.\w+$/,'').replace(/\W+/g,'_').replace(/^(?=\d)/,'s_')};
  btn(row,'Save sound',async()=>{const f=file.files[0],n=name.value.trim();try{
    if(!f)return msg.textContent='Choose a sound file first.';if(!/^[A-Za-z_]\w*$/.test(n))return msg.textContent='Name it with one word, like jump_noise.';
    if(f.size>8e6)return msg.textContent='Use a file under 8 MB.';
    const old=(await names()).find(k=>k.toLowerCase()===n.toLowerCase());if(old&&sure!==n){sure=n;return msg.textContent='That name exists. Press Save sound again to replace it.'}
    const data=await f.arrayBuffer();await AC().decodeAudioData(data.slice(0));
    if(old)await tx('readwrite',s=>s.delete(old));await tx('readwrite',s=>s.put(data,n));delete buffers[n.toLowerCase()];sure='';msg.textContent='Saved. In a script: sound file '+n;fill()}
    catch(e){msg.textContent='This browser could not read that file. Try MP3 or WAV.'}});
  fill().catch(()=>msg.textContent='Sound storage is blocked in this browser.')}
$('lesson').hidden=true;document.querySelector('header h1').after($('run'));
const sb=el('button','g',null,'Sounds');sb.onclick=sounds;$('mb').after(sb);

/* ---------- Select / Move / Rotate ---------- */
const view=$('view'),bar=el('div','',view);bar.id='tools';
let tool=null,sel=null,drag=null;const past=[];
const note=el('span');const gizmo=new T.Group();scene.add(gizmo);const outline=new T.BoxHelper(gizmo,0xffaa00);outline.visible=false;scene.add(outline);
const AXES=[V(1,0,0),V(0,1,0),V(0,0,1)],COL=[0xe5262f,0x22a447,0x2563eb];
const mat=i=>new T.MeshBasicMaterial({color:COL[i],depthTest:false,transparent:true,fog:false});
function handles(){gizmo.clear();if(!sel||tool==='select')return;AXES.forEach((a,i)=>{const g=new T.Group(),add=(geo,y)=>{const m=new T.Mesh(geo,mat(i));m.position.y=y;m.renderOrder=20;m.userData.axis=i;g.add(m);return m};
  if(tool==='move'){add(new T.CylinderGeometry(.05,.05,1,8),.5);add(new T.ConeGeometry(.17,.36,12),1.15);g.quaternion.setFromUnitVectors(V(0,1,0),a)}
  else{add(new T.TorusGeometry(1,.06,8,48),0);g.quaternion.setFromUnitVectors(V(0,0,1),a)}gizmo.add(g)})}
const pick=b=>{sel=b;handles();note.textContent=b?b.name:''};
function setTool(t){const was=tool;tool=t;for(const k in tb)tb[k].classList.toggle('on',k===t);
  if(t&&!was){go();TS=0;sel=null}if(!t&&was){TS=1;go();sel=null}pick(sel)}
const tb={select:btn(bar,'Select',()=>setTool('select')),move:btn(bar,'Move',()=>setTool('move')),rotate:btn(bar,'Rotate',()=>setTool('rotate'))};
btn(bar,'Undo',()=>undo());btn(bar,'Play',()=>setTool(null));bar.append(note);
const n3=x=>+x.toFixed(2);
/* write the new place back into the line that made the part */
function save(b){const s=b.src,L=$('code').value.split('\n'),line=s&&L[s.line-1];
  if(!line||!SPAWNLINE.test(line)||bodies.filter(x=>x.src&&x.src.line===s.line).length!==1)return false;
  const pad=line.match(/^\s*/)[0],hash=line.match(/\s#\s.*$/),r=b.m.rotation,deg=[r.x,r.y,r.z].map(v=>n3(v*180/Math.PI));
  let t=code(line).trim().replace(RELATIVE,' ').replace(/\s(?:rotated|rotate|rotation|angle)\s+-?[\d.]+(?:\s+-?[\d.]+\s+-?[\d.]+)?(?:\s+[xyz]\b)?/i,' ').replace(/\sat\s+\S+\s+\S+\s+\S+/i,' ').replace(/\s+/g,' ').trim();
  t+=' at '+[b.p.x,b.p.y,b.p.z].map(n3).join(' ')+(deg.some(v=>v)?' rotated '+deg.join(' '):'');
  L[s.line-1]=pad+t+(hash?hash[0]:'');$('code').value=L.join('\n');try{localStorage.setItem('capy',$('code').value)}catch(e){}s.p=b.p.clone();return true}
function undo(){const src=past.length?past.pop():undoStack.pop();if(src==null){note.textContent='Nothing to undo';return}
  $('code').value=src;go();if(tool){TS=0;pick(null)}}
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='z'||e.shiftKey||/^(TEXTAREA|INPUT)$/.test(e.target.tagName))return;
  const w=$('ws');if(w&&!w.hidden){[...w.querySelectorAll('button')].find(b=>b.textContent==='Undo').click()}else undo();e.preventDefault()},true);
const rc_=new T.Raycaster();
const aim=e=>{const q=ren.domElement.getBoundingClientRect();cam.updateMatrixWorld();rc_.setFromCamera(new T.Vector2((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2),cam);return q};
const screen=(p,q)=>{const s=p.clone().project(cam);return new T.Vector2(s.x*q.width/2,-s.y*q.height/2)};
view.addEventListener('pointerdown',e=>{if(!tool||e.target!==ren.domElement)return;aim(e);gizmo.updateMatrixWorld(true);
  const h=rc_.intersectObjects(gizmo.children,true)[0];let axis=h?h.object.userData.axis:null;
  if(axis===null){const hit=rc_.intersectObjects(bodies.map(b=>b.m),false)[0];if(!hit)return;const b=bodies.find(x=>x.m===hit.object);pick(b);if(tool!=='move'){e.stopPropagation();return}}
  e.stopPropagation();drag={axis,x:e.clientX,y:e.clientY,p:sel.p.clone(),r:sel.m.rotation.toArray().slice(0,3),before:$('code').value,moved:false,
    at:axis===null?rc_.ray.intersectPlane(new T.Plane(V(0,1,0),-sel.p.y),V()):null}},true);
addEventListener('pointermove',e=>{if(!drag||!sel)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,q=aim(e);if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;
  const snap=v=>Math.round(v*4)/4;
  if(tool==='rotate'){const deg=Math.round((dx+dy)/2/15)*15;sel.m.rotation.set(...drag.r);sel.m.rotation['xyz'[drag.axis]]+=deg*Math.PI/180}
  else if(drag.axis===null){const to=rc_.ray.intersectPlane(new T.Plane(V(0,1,0),-drag.p.y),V());if(to&&drag.at){sel.p.x=snap(drag.p.x+to.x-drag.at.x);sel.p.z=snap(drag.p.z+to.z-drag.at.z)}}
  else{const a=screen(drag.p,q),d=screen(drag.p.clone().add(AXES[drag.axis]),q).sub(a),L=d.lengthSq();if(L>1){sel.p.copy(drag.p);sel.p.setComponent(drag.axis,snap(drag.p.getComponent(drag.axis)+(dx*d.x+dy*d.y)/L))}}});
addEventListener('pointerup',()=>{if(drag&&drag.moved&&sel){const r=sel.m.rotation;sel.rot=[r.x,r.y,r.z].map(v=>n3(v*180/Math.PI));
  if(save(sel)){past.push(drag.before);if(past.length>60)past.shift();note.textContent=sel.name+' saved'}else note.textContent='Moved for now. Parts made by loops or models blocks are not saved.'}drag=null});
$('run').addEventListener('click',()=>{if(tool){tool=null;TS=1;for(const k in tb)tb[k].classList.remove('on');pick(null)}});

/* ---------- graphics: soft sky, wider and crisper shadows ---------- */
const skyTex=(()=>{const c=el('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#5b9be0');g.addColorStop(.65,'#cfe6f7');g.addColorStop(1,'#e9e4da');x.fillStyle=g;x.fillRect(0,0,4,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const theme0=useTheme;useTheme=(n,c)=>{theme0(n,c);scene.background=skyTex};scene.background=skyTex;
Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,far:90});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.03;sun.color.set('#fff1dc');sun.intensity=.65;
(function tick(){requestAnimationFrame(tick);if(sel&&!bodies.includes(sel))pick(null);outline.visible=!!(tool&&sel);gizmo.visible=!!tool;
  if(tool&&sel){sel.m.position.copy(sel.p);outline.setFromObject(sel.m);gizmo.position.copy(sel.p);gizmo.scale.setScalar(Math.max(1,cam.position.distanceTo(sel.p)*.11))}})();

/* ---------- web and iPhone / iPad: hide buttons that cannot work, offline copy ---------- */
if(!window.CapyAndroid&&location.protocol.startsWith('http')&&location.hostname!=='capy.local'){
  document.querySelectorAll('button').forEach(b=>{const t=b.textContent.trim();if(t==='Terminal'||b.matches('.os-icon')&&/Terminal/.test(t))fetch('terminal.html',{method:'HEAD'}).then(r=>{if(!r.ok)b.hidden=true}).catch(()=>{});
    if(t==='Fullscreen'&&!$('view').requestFullscreen)b.hidden=true});
  navigator.serviceWorker?.register('sw.js').catch(()=>{})}
})();

/* ---------- phone controls: thumbstick + jump ---------- */
(()=>{
const pad=document.getElementById('mobilePad');pad.textContent='';
const css=document.createElement('style');css.textContent=`
@media(hover:none),(pointer:coarse){#mobilePad{display:block!important;position:absolute;inset:auto 0 0 0;height:150px;pointer-events:none;background:none;border:0;padding:0}}
#stick,#jump{position:absolute;bottom:18px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border-radius:0!important}
#stick{left:22px;width:120px;height:120px;background:#0004;border:2px solid #fff9}
#knob{position:absolute;left:33px;top:33px;width:50px;height:50px;border-radius:0!important;background:#fffd;box-shadow:0 2px 8px #0006;pointer-events:none}
#mobilePad #jump{right:24px;bottom:34px;width:82px;height:82px;font-size:15px;color:#fff}`;document.head.append(css);
const make=(tag,id,parent,text)=>{const n=document.createElement(tag);n.id=id;if(text)n.textContent=text;parent.append(n);return n};
const base=make('div','stick',pad),knob=make('div','knob',base),jump=make('button','jump',pad,'Jump');base.setAttribute('aria-label','Move');
const DIRS=[['a','left',(x,y)=>x<-.4],['d','right',(x,y)=>x>.4],['w','up',(x,y)=>y>.4],['s','down',(x,y)=>y<-.4]],held=new Set();
const set=(k,on)=>{if(on&&!held.has(k)){held.add(k);pressKey(k)}else if(!on&&held.delete(k))releaseKey(k)};
let id=null;
const steer=(x,y)=>{for(const[a,b,test]of DIRS){const on=test(x,y);set(a,on);set(b,on)}};
const move=e=>{if(e.pointerId!==id)return;const r=base.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/45,y=(r.top+r.height/2-e.clientY)/45;const L=Math.hypot(x,y);if(L>1){x/=L;y/=L}
  knob.style.transform=`translate(${x*40}px,${-y*40}px)`;window.joy=L>.15?{x,y}:{x:0,y:0};steer(x,y)};
const end=e=>{if(e&&e.pointerId!==id)return;id=null;window.joy=null;knob.style.transform='';steer(0,0)};
base.onpointerdown=e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;base.setPointerCapture(id);move(e)};
base.onpointermove=move;base.onpointerup=base.onpointercancel=base.onlostpointercapture=end;
jump.onpointerdown=e=>{e.preventDefault();jump.setPointerCapture(e.pointerId);set('space',true)};
jump.onpointerup=jump.onpointercancel=jump.onlostpointercapture=()=>set('space',false);
base.oncontextmenu=jump.oncontextmenu=e=>e.preventDefault();
const reset=()=>{id=null;window.joy=null;knob.style.transform='';held.clear()};
addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);
})();
