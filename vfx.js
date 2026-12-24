/* Custom VFX (particles, trail, burst from your own image), wind, graphics and UI polish */
(()=>{
const $=i=>document.getElementById(i),KEY='capyVfx',safe=s=>String(s||'').trim().toLowerCase().replace(/[^a-z0-9_]+/g,'_');
let lib={};try{lib=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const tex={},texture=v=>{if(!v.img)return null;if(!tex[v.img]){tex[v.img]=new T.TextureLoader().load(v.img);tex[v.img].colorSpace=T.SRGBColorSpace}return tex[v.img]};
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const group=new T.Group();scene.add(group);
const live=()=>parts.cv||(parts.cv=[]);let mark=parts,wind=new T.Vector3();
const drop=o=>{group.remove(o);if(o.isMesh)o.geometry.dispose();o.material.dispose()};
function spawn(v,p){if(group.children.length>900)return;
  const s=new T.Sprite(new T.SpriteMaterial({map:texture(v)||dot,color:v.color,transparent:true,depthWrite:false,blending:v.glow?T.AdditiveBlending:T.NormalBlending}));
  const d=new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();
  s.position.copy(p);s.scale.setScalar(v.size);group.add(s);
  return{s,v:d.multiplyScalar(v.speed),l:v.life}}
function tick(dt){
  if(parts!==mark){mark=parts;[...group.children].forEach(drop);wind.set(0,0,0)}
  const L=live();
  for(let i=L.length-1;i>=0;i--){const e=L[i],v=e.def;
    if(e.b&&!bodies.includes(e.b))e.dead=true;
    const at=e.b?e.b.p:e.p;
    if(v.type==='trail'){
      if(!e.mesh){e.pts=[];e.mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({map:texture(v),color:v.color,transparent:true,side:T.DoubleSide,depthWrite:false,blending:v.glow?T.AdditiveBlending:T.NormalBlending}));e.mesh.frustumCulled=false;group.add(e.mesh)}
      e.pts.forEach(q=>q.age+=dt);
      if(!e.dead&&(!e.pts.length||e.pts[0].p.distanceTo(at)>.05))e.pts.unshift({p:at.clone(),age:0});
      while(e.pts.length&&e.pts[e.pts.length-1].age>v.life)e.pts.pop();
      const pos=[],uv=[],ix=[];
      e.pts.forEach((q,n)=>{const a=e.pts[Math.max(0,n-1)].p,c=e.pts[Math.min(e.pts.length-1,n+1)].p,side=a.clone().sub(c).cross(cam.position.clone().sub(q.p)).normalize().multiplyScalar(v.size/2*Math.max(0,1-q.age/v.life)),u=q.age/v.life;
        pos.push(q.p.x+side.x,q.p.y+side.y,q.p.z+side.z,q.p.x-side.x,q.p.y-side.y,q.p.z-side.z);uv.push(u,1,u,0);if(n){const k=n*2;ix.push(k-2,k-1,k,k-1,k+1,k)}});
      const g=e.mesh.geometry;g.dispose();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
      if(e.dead&&!e.pts.length){drop(e.mesh);L.splice(i,1)}
    }else{
      e.list=e.list||[];
      if(!e.dead){if(v.type==='burst'){for(let n=0;n<v.rate;n++){const q=spawn(v,at);q&&e.list.push(q)}e.dead=true}
        else{e.acc=(e.acc||0)+dt*v.rate;for(;e.acc>=1;e.acc--){const q=spawn(v,at);q&&e.list.push(q)}}}
      for(let n=e.list.length-1;n>=0;n--){const q=e.list[n];q.l-=dt;q.v.y-=v.gravity*dt;q.v.addScaledVector(wind,dt);q.s.position.addScaledVector(q.v,dt);q.s.material.opacity=Math.max(0,q.l/v.life);if(q.l<=0){drop(q.s);e.list.splice(n,1)}}
      if(e.dead&&!e.list.length)L.splice(i,1)
    }
  }
  if(wind.lengthSq())for(const b of bodies)if(!b.st)b.v.addScaledVector(wind,dt/Math.max(.2,b.mass||1));
}
const pre=preStep;preStep=dt=>{tick(dt);pre(dt)};
EXT.wind=w=>{if(parts!==mark){mark=parts;[...group.children].forEach(drop)}wind.set(val(w[1]||'0'),val(w[2]||'0'),val(w[3]||'0'))};
EXT.vfx=w=>{const n=safe(w[1]);
  if(n==='stop'){live().forEach(e=>{if(e.b&&e.b.name===w[2])e.dead=true});return}
  const def=lib[n];if(!def){log('No VFX called "'+(w[1]||'')+'". Make it with the VFX button.');return}
  if((w[2]||'').toLowerCase()==='on')B(w[3]).forEach(b=>live().push({def,b}));
  else live().push({def,p:new T.Vector3(...[3,4,5].map(i=>val(w[i]||'0')))})};
CMDS.push('vfx','wind');

/* maker panel */
const css=document.createElement('style');css.textContent=`
#modeSel{font-weight:600}
#vfxPop{position:fixed;z-index:50;right:12px;top:64px;width:min(320px,calc(100vw - 24px));max-height:calc(100dvh - 80px);overflow:auto;background:var(--pn);color:var(--tx);border:1px solid var(--bd);border-radius:0;padding:16px;box-shadow:0 20px 50px #0004}
#vfxPop[hidden]{display:none}#vfxPop label{display:flex;justify-content:space-between;gap:10px;align-items:center;margin:7px 0}
#vfxPop :is(input,select){width:165px;padding:5px;border:1px solid var(--bd);border-radius:0;background:var(--bg);color:var(--tx)}
#vfxPop button{margin:6px 6px 0 0}#view canvas{display:block}#view{box-shadow:inset 0 0 0 1px #0002}
button,select{border-radius:0}:focus-visible{outline:3px solid var(--ac);outline-offset:2px}`;document.head.append(css);
const pop=document.createElement('div');pop.id='vfxPop';pop.hidden=true;
const field=(t,id,h)=>`<label>${t}${h||`<input id="v_${id}" type="number" step="0.1">`}</label>`;
pop.innerHTML='<h3>Make a VFX</h3>'+field('Name','name','<input id="v_name" placeholder="star_trail">')+field('Image','img','<input id="v_img" type="file" accept="image/*">')+
 field('Type','type','<select id="v_type"><option value="particle">Particles</option><option value="trail">Trail</option><option value="burst">Burst</option></select>')+
 field('Color','color','<input id="v_color" type="color" value="#ffffff">')+field('Size','size')+field('Life (seconds)','life')+field('Amount','rate')+field('Speed','speed')+field('Gravity','gravity')+
 field('Glow','glow','<input id="v_glow" type="checkbox" checked>')+field('Saved','list','<select id="v_list"></select>')+
 '<button id="v_save">Save</button><button id="v_add">Add to script</button><button id="v_del">Delete</button><button id="v_close">Close</button><p id="v_msg"></p>';
document.body.append(pop);
const V=i=>$('v_'+i),NUM={size:.6,life:1,rate:30,speed:2,gravity:0};let img='';
for(const k in NUM)V(k).value=NUM[k];
const msg=t=>V('msg').textContent=t;
const fill=()=>{V('list').innerHTML='<option value="">New</option>'+Object.keys(lib).map(n=>`<option>${n}</option>`).join('')};fill();
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(lib));return true}catch(e){msg('Storage is full. Delete an effect or use a smaller image.');return false}};
V('img').onchange=()=>{const f=V('img').files[0];if(!f)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),s=Math.min(1,128/Math.max(i.width,i.height));c.width=Math.max(1,i.width*s);c.height=Math.max(1,i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);img=c.toDataURL();URL.revokeObjectURL(i.src);msg('Image ready.')};i.onerror=()=>msg('That file is not an image.');i.src=URL.createObjectURL(f)};
V('list').onchange=()=>{const v=lib[V('list').value];V('img').value='';img=v?v.img:'';if(!v)return;V('name').value=V('list').value;V('type').value=v.type;V('color').value=v.color;V('glow').checked=v.glow;for(const k in NUM)V(k).value=v[k]};
const save=()=>{const n=safe(V('name').value);if(!n||n==='stop'){msg('Type a name first.');return}
  const v={img,type:V('type').value,color:V('color').value,glow:V('glow').checked};for(const k in NUM){const x=parseFloat(V(k).value);v[k]=Number.isFinite(x)?x:NUM[k]}
  v.life=Math.min(10,Math.max(.1,v.life));v.size=Math.max(.05,v.size);v.rate=Math.min(200,Math.max(1,v.rate));
  lib[n]=v;if(!store())return;fill();V('list').value=n;msg('Saved.');return n};
V('save').onclick=save;
V('add').onclick=()=>{const n=save();if(!n)return;const c=$('code'),t=(bodies.find(b=>!b.st)||bodies[0]);c.value=c.value.replace(/\s*$/,'')+'\nvfx '+n+(t?' on '+t.name:' at 0 2 0')+'\n';c.dispatchEvent(new Event('input',{bubbles:true}));msg('Added to your script. Press Run.')};
V('del').onclick=()=>{delete lib[V('list').value];store();fill();msg('Deleted.')};
V('close').onclick=()=>pop.hidden=true;
const open=document.createElement('button');open.className='g';open.textContent='VFX';open.onclick=()=>pop.hidden=!pop.hidden;($('modeSel')||$('osBtn')||$('help')).after(open);

/* graphics */
ren.toneMappingExposure=1.1;
const big=ren.capabilities.maxTextureSize>=8192;sun.shadow.mapSize.set(big?4096:2048,big?4096:2048);sun.shadow.radius=3;
if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
})();

/* "NAME face camera" turns a part or model (upright) toward the camera; "NAME stop facing" ends it */
(()=>{
const FACE=/^\s*(\S+)\s+(face\s+(?:the\s+)?camera|stop\s+facing)\s*$/i;
const exec0=exec;exec=n=>{const m=n.cmd.match(FACE);if(!m)return exec0(n);curLine=n.line;const t=B(m[1]);
  if(!t.length)return log('Line '+n.line+': nothing is called "'+m[1]+'"');t.forEach(b=>b.face=/^face/i.test(m[2]));turn()};
const turn=()=>{for(const b of bodies)if(b.face)b.m.rotation.set(0,Math.atan2(cam.position.x-b.p.x,cam.position.z-b.p.z),0)};
const pre=preStep;preStep=dt=>{pre(dt);turn()};
const check=analyze;analyze=src=>{const L=src.split('\n');return check(src).filter(x=>!FACE.test(L[x.line-1]||''))};

/* sharp corners everywhere, including iPhone and iPad native controls */
const s=document.createElement('style');s.textContent=`*,*::before,*::after,::-webkit-color-swatch,::-webkit-slider-thumb,::-webkit-slider-runnable-track,::-webkit-scrollbar-thumb{border-radius:0!important}
button,select,textarea,input:not([type=checkbox],[type=radio],[type=range],[type=color]){-webkit-appearance:none;appearance:none}
select{padding-right:22px!important;background-image:linear-gradient(45deg,transparent 50%,#888 50%),linear-gradient(135deg,#888 50%,transparent 50%);background-position:right 11px center,right 6px center;background-size:5px 5px;background-repeat:no-repeat}
input[type=range]{-webkit-appearance:none;appearance:none;background:transparent}input[type=range]::-webkit-slider-runnable-track{height:4px;background:var(--bd)}input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:18px;margin-top:-7px;background:var(--ac)}`;
document.head.append(s);
})();

/* red mouse cursor: arrow, hand over clickable things, text bar in typing areas */
(()=>{
const cur=(path,x,y,fallback)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="${path}" fill="#e00012" stroke="#fff" stroke-width="1.5"/></svg>`)}") ${x} ${y},${fallback}`;
const s=document.createElement('style');s.textContent=`*{cursor:${cur('M3 2v17l4.5-4 3 7 3.5-1.5-3-6.5h6z',3,2,'auto')}!important}
button,button *,select,summary,a,label,[role=button],input[type=range],input[type=color],input[type=checkbox],input[type=file],.os-icon{cursor:${cur('M8 2h3v8l9 2-1 10H9l-6-8 2-2 3 3z',9,2,'pointer')}!important}
textarea,input:not([type]),input[type=text],input[type=number]{cursor:${cur('M7 2h10v3h-3.5v14H17v3H7v-3h3.5V5H7z',12,12,'text')}!important}`;
document.head.append(s);
})();

/* "camera face NAME": camera follows and swings behind NAME's direction; hold right click to look around yourself. "camera stop facing" ends it */
(()=>{
const CF=/^\s*camera\s+(?:face\s+(\S+)|stop\s+facing)\s*$/i;
const exec0=exec;exec=n=>{const m=n.cmd.match(CF);if(!m)return exec0(n);curLine=n.line;
  if(m[1]&&!B(m[1]).length)return log('Line '+n.line+': nothing is called "'+m[1]+'"');parts.follow=m[1]?{name:m[1],last:null}:null};
const check=analyze;analyze=src=>{const L=src.split('\n');return check(src).filter(x=>!CF.test(L[x.line-1]||''))};
let held=false;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(e.button===2||e.pointerType==='touch'){held=true;cv.setPointerCapture(e.pointerId)}});
['pointerup','pointercancel','blur'].forEach(t=>addEventListener(t,()=>held=false));
const near=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;
const pre=preStep;preStep=dt=>{pre(dt);const f=parts.follow;if(!f||!dt)return;const b=B(f.name)[0];if(!b)return;
  camT.lerp(b.p,Math.min(1,6*dt));
  if(f.last){const dx=b.p.x-f.last.x,dz=b.p.z-f.last.z;
    if(Math.hypot(dx,dz)/dt>1){const way=Math.atan2(dx,dz);b.m.rotation.set(0,near(b.m.rotation.y,way,Math.min(1,10*dt)),0);
      const behind=way+Math.PI,off=Math.abs(Math.atan2(Math.sin(behind-az),Math.cos(behind-az)));
      /* walking toward the camera does not spin it around */
      if(!held&&off<2.4)az=near(az,behind,Math.min(1,1.8*dt))}}
  f.last=b.p.clone();placeCam()};
})();
