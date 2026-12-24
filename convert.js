/* XScript -> Roblox Luau / JavaScript / Python */
const RT={
luau:`-- LocalScript: put in StarterPlayer > StarterPlayerScripts
local UIS,Run=game:GetService("UserInputService"),game:GetService("RunService")
local S,V,P,T=4,{},{},{}
local function spawnPart(n,sh,x,y,z,a,b,c,col,fixed)
 local p=Instance.new("Part") p.Name=n p.Shape=sh=="sphere" and Enum.PartType.Ball or Enum.PartType.Block
 p.Size=Vector3.new(a,b,c)*S p.Position=Vector3.new(x,y,z)*S p.Color=col p.Anchored=fixed p.Parent=workspace P[n]=P[n] or {} table.insert(P[n],p) end
local function each(n,f) for _,p in ipairs(P[n] or {}) do f(p) end end
local function get(n,k) local p=P[n] and P[n][1] return p and p.Position[string.upper(k)]/S or 0 end
local function push(n,x,y,z) each(n,function(p) p.AssemblyLinearVelocity+=Vector3.new(x,y,z)*S end) end
local function move(n,x,y,z) each(n,function(p) p.Position=Vector3.new(x,y,z)*S end) end
local function recolor(n,c) each(n,function(p) p.Color=c end) end
local function stop(n) each(n,function(p) p.AssemblyLinearVelocity=Vector3.zero end) end
local function remove(n) each(n,function(p) p:Destroy() end) P[n]=nil end
local function gravity(g) workspace.Gravity=g*S end
local function say(t) print(t) end
local FACE={front="Back",back="Front",left="Left",right="Right",top="Top",bottom="Bottom"}
local function surface(n,face,text,col,bg,btn) each(n,function(p)
 local old=p:FindFirstChild(face) if old then old:Destroy() end
 local g=Instance.new("SurfaceGui") g.Name=face g.Face=Enum.NormalId[FACE[face]] g.Parent=p
 local l=Instance.new("TextLabel") l.Size=UDim2.fromScale(1,1) l.Text=text l.TextScaled=true l.Font=Enum.Font.GothamBlack
 l.TextColor3=col l.BackgroundTransparency=bg and 0 or 1 if bg then l.BackgroundColor3=bg end l.Parent=g
 if btn then p:SetAttribute("Button",string.lower(btn)) end end) end
local function onKey(k,f) UIS.InputBegan:Connect(function(i,gp) if not gp and i.KeyCode==Enum.KeyCode[k] then f() end end) end
local function whileKey(k,f) Run.Heartbeat:Connect(function() if UIS:IsKeyDown(Enum.KeyCode[k]) then f() end end) end
local function onClick(n,f) local m=game:GetService("Players").LocalPlayer:GetMouse()
 m.Button1Down:Connect(function() local t=m.Target if t and (n=="" or (P[n] and table.find(P[n],t)) or t:GetAttribute("Button")==n) then f() end end) end
local function every(s,f) task.spawn(function() while task.wait(s) do f() end end) end
local function after(s,f) task.delay(s,f) end
local function frame(f) Run.Heartbeat:Connect(f) end
local function touching(a,b) for _,p in ipairs(P[a] or {}) do for _,q in ipairs(P[b] or {}) do
  local d,h=p.Position-q.Position,(p.Size+q.Size)/2+Vector3.one*0.1
  if p~=q and math.abs(d.X)<=h.X and math.abs(d.Y)<=h.Y and math.abs(d.Z)<=h.Z then return true end end end return false end
local function rr(a,b) return a+math.random()*(b-a) end
local function scatter(n,sh,count,area) local a=area/2 for _=1,count do local s=rr(.5,1.5) spawnPart(n,sh,rr(-a,a),rr(1,4),rr(-a,a),s,s,s,Color3.fromHSV(math.random(),.75,.9),false) end end
local function randomcolor(n) each(n,function(p) p.Color=Color3.fromHSV(math.random(),.75,.9) end) end
local function shuffle(n,area) local a=area/2 each(n,function(p) p.Position=Vector3.new(rr(-a,a)*S,p.Position.Y,rr(-a,a)*S) p.AssemblyLinearVelocity=Vector3.zero end) end
local function dice(n,sides) local t=0 for _=1,n do t+=math.random(sides) end return t end
local function weighted(list) local sum=0 for _,e in ipairs(list) do sum+=e[1] end local r=math.random()*sum for _,e in ipairs(list) do r-=e[1] if r<0 then return e[2] end end end
`,
js:`// Run with <script type="module" src="game.js"></script>
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,300),ren=new THREE.WebGLRenderer({antialias:true});
scene.background=new THREE.Color("#d2d2d2");cam.position.set(9,8,15);cam.lookAt(0,1,0);ren.setSize(innerWidth,innerHeight);document.body.append(ren.domElement);
const sun=new THREE.DirectionalLight("white",1.5);sun.position.set(8,15,6);scene.add(sun,new THREE.AmbientLight("white",1.5));
const V={},P={},keys={},loops=[];let G=20;
function spawnPart(n,sh,x,y,z,a,b,c,col,fixed){const g=sh==="sphere"?new THREE.SphereGeometry(a/2):new THREE.BoxGeometry(a,b,c);
 const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col}));m.position.set(x,y,z);scene.add(m);P[n]={m,h:[a/2,b/2,c/2],v:new THREE.Vector3(),fixed}}
const get=(n,k)=>P[n]?P[n].m.position[k]:0;
const push=(n,x,y,z)=>P[n]&&P[n].v.add(new THREE.Vector3(x,y,z));
const move=(n,x,y,z)=>P[n]&&P[n].m.position.set(x,y,z);
const recolor=(n,c)=>P[n]&&P[n].m.material.color.set(c);
const stop=n=>P[n]&&P[n].v.set(0,0,0);
const remove=n=>{if(P[n]){scene.remove(P[n].m);delete P[n]}};
const gravity=g=>{G=g},say=t=>console.log(t);
function surface(n,face,text,col,bg,btn){const p=P[n];if(!p)return;const[w,h,d]=p.h.map(v=>v*2),i={right:0,left:1,top:2,bottom:3,front:4,back:5}[face];
 if(!Array.isArray(p.m.material))p.m.material=Array(6).fill(p.m.material);
 const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");x.fillStyle=bg||"#"+p.m.material[i].color.getHexString();x.fillRect(0,0,256,256);
 x.fillStyle=col;x.font="bold 150px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(text,128,128,230);
 p.m.material[i]=new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)});if(btn)p.button=btn.toLowerCase()}
addEventListener("keydown",e=>keys[e.code]=true);addEventListener("keyup",e=>keys[e.code]=false);
const onKey=(k,f)=>addEventListener("keydown",e=>{if(e.code===k&&!e.repeat)f()});
const whileKey=(k,f)=>loops.push(()=>keys[k]&&f());
function onClick(n,f){ren.domElement.addEventListener("click",e=>{const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
 const hit=r.intersectObjects(Object.values(P).map(p=>p.m))[0];if(!hit)return;const[k,p]=Object.entries(P).find(q=>q[1].m===hit.object);if(!n||k===n||p.button===n)f()})}
const every=(s,f)=>setInterval(f,s*1000),after=(s,f)=>setTimeout(f,s*1000),frame=f=>loops.push(f);
const touching=(a,b)=>!!(P[a]&&P[b])&&["x","y","z"].every((k,i)=>Math.abs(get(a,k)-get(b,k))<=P[a].h[i]+P[b].h[i]+.05);
let last=performance.now();
ren.setAnimationLoop(now=>{const dt=Math.min(.033,(now-last)/1000);last=now;loops.forEach(f=>f());
 for(const a of Object.values(P)){if(a.fixed)continue;a.v.y-=G*dt;a.m.position.addScaledVector(a.v,dt);a.v.x*=.98;a.v.z*=.98;
  for(const b of Object.values(P)){if(a===b||!b.fixed)continue;const o=[0,1,2].map(i=>a.h[i]+b.h[i]-Math.abs(a.m.position.getComponent(i)-b.m.position.getComponent(i)));
   if(o.every(v=>v>0)){const i=o.indexOf(Math.min(...o));a.m.position.setComponent(i,a.m.position.getComponent(i)+Math.sign(a.m.position.getComponent(i)-b.m.position.getComponent(i))*o[i]);a.v.setComponent(i,0)}}}
 ren.render(scene,cam)});
`,
python:`# pip install ursina
from ursina import *
import random
app = Ursina()
V, P, keys_down, loops = {}, {}, {}, []
G = [20]
window.color = color.hex('#d2d2d2')
camera.position, camera.rotation_x = (0, 12, -22), 25

def spawnPart(n, sh, x, y, z, a, b, c, col, fixed):
    e = Entity(model='sphere' if sh == 'sphere' else 'cube', position=(x, y, -z), scale=(a, b, c), color=color.hex(col), collider='box')
    e.v, e.fixed, e.button, e.faces = Vec3(0, 0, 0), fixed, None, {}
    P[n] = e
def get(n, k): return (-1 if k == 'z' else 1) * getattr(P[n], k) if n in P else 0
def push(n, x, y, z):
    if n in P: P[n].v += Vec3(x, y, -z)
def move(n, x, y, z):
    if n in P: P[n].position = (x, y, -z)
def recolor(n, c):
    if n in P: P[n].color = color.hex(c)
def stop(n):
    if n in P: P[n].v = Vec3(0, 0, 0)
def remove(n):
    if n in P: destroy(P.pop(n))
def gravity(g): G[0] = g
def say(t): print(t)
SIDE = {'front': (0, 0, -1, 0), 'back': (0, 0, 1, 180), 'right': (1, 0, 0, -90), 'left': (-1, 0, 0, 90), 'top': (0, 1, 0, 0), 'bottom': (0, -1, 0, 0)}
def surface(n, face, text, col, bg, btn):
    if n not in P: return
    p = P[n]
    x, y, z, ry = SIDE[face]
    if face in p.faces: destroy(p.faces[face])
    t = Text(parent=p, text=text, origin=(0, 0), color=color.hex(col), position=(x * .51, y * .51, z * .51), rotation=(90 * y, ry, 0))
    t.world_scale = 12
    p.faces[face] = t
    if btn: p.button = btn.lower()
def on_key(k, f): keys_down.setdefault(k, []).append(f)
def whileKey(k, f): loops.append(lambda: held_keys[k] and f())
def onClick(n, f):
    def check(key):
        h = mouse.hovered_entity
        if key == 'left mouse down' and h and (not n or P.get(n) is h or getattr(h, 'button', None) == n): f()
    keys_down.setdefault('*', []).append(check)
def every(s, f):
    def tick():
        f()
        invoke(tick, delay=s)
    invoke(tick, delay=s)
def after(s, f): invoke(f, delay=s)
def frame(f): loops.append(f)
def touching(a, b):
    if a not in P or b not in P: return False
    return all(abs(P[a].position[i] - P[b].position[i]) <= (P[a].scale[i] + P[b].scale[i]) / 2 + .05 for i in range(3))
def input(key):
    for f in keys_down.get(key, []): f()
    for f in keys_down.get('*', []): f(key)
def update():
    dt = min(time.dt, .033)
    for f in loops: f()
    for a in list(P.values()):
        if a.fixed: continue
        a.v.y -= G[0] * dt
        a.position += a.v * dt
        a.v.x *= .98
        a.v.z *= .98
        for b in P.values():
            if b is a or not b.fixed: continue
            o = [(a.scale[i] + b.scale[i]) / 2 - abs(a.position[i] - b.position[i]) for i in range(3)]
            if min(o) > 0:
                i = o.index(min(o))
                axis = 'xyz'[i]
                setattr(a, axis, a.position[i] + (o[i] if a.position[i] > b.position[i] else -o[i]))
                setattr(a.v, axis, 0)
`};

function convertCapy(src,lang){
  const L=lang==='luau',Y=lang==='python',out=[],skipped=[],fns={};let id=0;
  const q=s=>JSON.stringify(String(s)),nm2=s=>q(String(s).toLowerCase());
  const hex=c=>{const x=new THREE.Color(c).getHexString();return L?`Color3.fromHex("${x}")`:`"#${x}"`};
  const ex=s=>String(s).replace(/([A-Za-z_]\w*)\.(\w+)|[A-Za-z_]\w*|!=/g,(m,n,k)=>n?`get(${nm2(n)},${q(k==='height'?'y':k)})`:m==='!='?(L?'~=':'!='):m==='and'||m==='or'?m:m==='random'?(L?'math.random()':Y?'random.random()':'Math.random()'):`V[${q(m)}]`);
  const cnd=s=>{const ch=L&&String(s).match(/^chance\s+(\S+?)%?$/i);if(ch)return 'math.random()*100 < '+ex(ch[1]);let c=ex(normCond(s));return L||Y?c:c.replace(/\band\b/g,'&&').replace(/\bor\b/g,'||')};
  const key=k=>{k=k.toLowerCase();if(L)return q({space:'Space',left:'Left',right:'Right',up:'Up',down:'Down'}[k]||k.toUpperCase());
    if(Y)return q({left:'left arrow',right:'right arrow',up:'up arrow',down:'down arrow'}[k]||k);
    return q({space:'Space',left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'}[k]||'Key'+k.toUpperCase())};
  const line=(d,s)=>out.push((Y?'    ':'  ').repeat(d)+s);
  const open=(d,head)=>line(d,head+(L?' then':Y?':':' {'));
  const close=(d,t='end')=>{if(!Y)line(d,L?t:'}')};
  /* emit a named function and return its name */
  const fn=(d,body,name)=>{name=name||'r'+(++id);line(d,Y?`def ${name}():`:L?`local function ${name}()`:`function ${name}() {`);block(d+1,body);close(d);return name};
  const skip=(d,text,n)=>{skipped.push('line '+n+': '+text);line(d,(L?'-- ':Y?'# ':'// ')+'not converted: '+text)};
  function block(d,nodes){const start=out.length;
    for(let i=0;i<nodes.length;i++){const n=nodes[i];
      if(n.cmd){command(d,n);continue}
      const h=n.h,next=nodes[i+1],els=next&&next.h==='else'?next:null;let m;if(els)i++;
      if(m=h.match(/^if (.+)$/i)){open(d,'if '+(L||Y?cnd(m[1]):'('+cnd(m[1])+')'));block(d+1,n.body);if(els){line(d,L?'else':Y?'else:':'} else {');block(d+1,els.body)}close(d)}
      else if(h==='when start')line(d,fn(d,n.body)+'()');
      else if(m=h.match(/^(when|while) key (\S+)$/))line(d,`${m[1]==='while'?'whileKey':Y?'on_key':'onKey'}(${key(m[2])}, ${fn(d,n.body)})`);
      else if(m=h.match(/^when (?:click|press)(?: (\S+))?$/))line(d,`onClick(${nm2(m[1]||'')}, ${fn(d,n.body)})`);
      else if(m=h.match(/^(every|after) (\S+?)s?(?: seconds?)?$/))line(d,`${m[1]}(${+m[2]||1}, ${fn(d,n.body)})`);
      else if(h==='forever')line(d,`frame(${fn(d,n.body)})`);
      else if(m=h.match(/^repeat (\S+)(?: times)?$/)){line(d,L?`for _=1,${ex(m[1])} do`:Y?`for _ in range(int(${ex(m[1])})):`:`for (let i${d}=0;i${d}<${ex(m[1])};i${d}++) {`);block(d+1,n.body);close(d)}
      else if(m=h.match(/^define (\S+)$/)){fns[m[1]]='f_'+m[1];fn(d,n.body,'f_'+m[1])}
      else if(m=h.match(/^when (.+)$/)){const t=m[1].match(/^(\S+) touches (\S+)$/),c=t?`touching(${nm2(t[1])},${nm2(t[2])})`:cnd(m[1]),a=fn(d,n.body),b=els?fn(d,els.body):null,was='was'+(++id);
        /* fires once each time the condition becomes true */
        line(d,L?`local ${was}=false`:Y?`${was} = [False]`:`let ${was}=false`);const w=Y?was+'[0]':was,name='c'+id;
        line(d,Y?`def ${name}():`:L?`frame(function()`:`frame(()=>{`);line(d+1,(L?'local now=':Y?'now = ':'const now=')+c);
        open(d+1,L?`if now and not ${w}`:Y?`if now and not ${w}`:`if (now && !${w})`);line(d+2,a+'()');
        if(b){line(d+1,L?`elseif not now and ${w}`:Y?`elif not now and ${w}:`:`} else if (!now && ${w}) {`);if(L)out[out.length-1]+=' then';line(d+2,b+'()')}
        close(d+1);line(d+1,w+(Y?' = ':'=')+'now');line(d,L?'end)':Y?`frame(${name})`:'})')}
      else skip(d,h+' … end',n.line)}
    if(Y&&!out.slice(start).some(s=>!s.trim().startsWith('#')))line(d,'pass')}
  function command(d,n){const c=n.cmd.trim(),w=c.split(/[\s,]+/),k=w[0].toLowerCase(),a=()=>w.slice(2,5).map(ex).join(', ');let m;
    if(/^(spawn|make|create|put)$/.test(k)&&!/^(text|button|label|bar|textbutton)$/i.test(w[1]||'')){
      const o=parseSpawn(['spawn',...w.slice(1)],t=>t);if(!['box','sphere'].includes(o.shape))return skip(d,c,n.line);
      const z=o.size||[],D=o.shape==='sphere'?[1,1,1]:[4,1,2],s=!z.length?D:z.length>=3?z:z.length===2?[z[0],z[1],z[0]]:[z[0],z[0],z[0]];
      line(d,`spawnPart(${nm2(o.name||'part'+(++id))}, ${q(o.shape)}, ${o.p.map(ex).join(', ')}, ${s.slice(0,3).join(', ')}, ${hex(o.col)}, ${o.st?(Y?'True':'true'):(Y?'False':'false')})`)}
    else if(k==='surface'){const t=w.slice(1),btn=t[0]?.toLowerCase()==='button';if(btn)t.shift();const name=t.shift();let col='white',bg=btn?'#0e0e0e':null,face='front',wrap=0,s=t.join(' ');
      while(m=s.match(/\s+(color\s+(\S+)|bg\s+(\S+)|wrap\s+all|wrap|front|right|back|left|top|bottom)$/i)){const o=m[1].toLowerCase();if(m[2])col=m[2];else if(m[3])bg=m[3];else if(o.startsWith('wrap'))wrap=o==='wrap'?2:4;else face=o;s=s.slice(0,m.index)}
      s=s.replace(/^["']|["']$/g,'');let bits=[s],faces=[face];
      if(wrap){let u=s.split(' '),j=' ';if(u.length<wrap){u=[...s];j=''}const N=Math.min(wrap,u.length);bits=Array.from({length:N},(_,i)=>u.slice(Math.round(i*u.length/N),Math.round((i+1)*u.length/N)).join(j));faces=['front','right','back','left'].slice(0,N)}
      const none=L?'nil':Y?'None':'null';bits.forEach((b,i)=>line(d,`surface(${nm2(name)}, ${q(faces[i])}, ${q(b)}, ${hex(col)}, ${bg?hex(bg):none}, ${btn?q(s):none})`))}
    else if((k==='push'||k==='move')&&w.length===5)line(d,`${k}(${nm2(w[1])}, ${a()})`);
    else if(k==='color'&&w.length===3)line(d,`recolor(${nm2(w[1])}, ${hex(w[2])})`);
    else if((k==='stop'||k==='remove')&&w[1])line(d,`${k}(${nm2(w[1])})`);
    else if(k==='gravity'&&w.length===2)line(d,`gravity(${ex(w[1])})`);
    else if(m=c.match(/^set\s+(\w+)\s*=?\s*(.+)$/i))line(d,`V[${q(m[1])}] = ${ex(m[2])}`);
    else if(m=c.match(/^add\s+(\w+)\s+(.+)$/i))line(d,`V[${q(m[1])}] ${Y||!L?'+=':'+='} ${ex(m[2])}`);
    else if(m=c.match(/^(?:say|print)\s+(.+)$/i)){const parts=m[1].split(/\{(\w+)\}/).map((p,i)=>i%2?`${L?'tostring':Y?'str':'String'}(V[${q(p)}])`:q(p));line(d,`say(${parts.join(L?' .. ':' + ')})`)}
    else if(L&&k==='scatter'&&w[2]&&/^(box|part|ball|sphere)$/i.test(w[1]))line(d,`scatter(${nm2(w[2])}, ${q(/ball|sphere/i.test(w[1])?'sphere':'box')}, ${ex(w[3]||'20')}, ${ex(w[4]||'30')})`);
    else if(L&&k==='randomcolor'&&w[1])line(d,`randomcolor(${nm2(w[1])})`);
    else if(L&&k==='shuffle'&&w[1])line(d,`shuffle(${nm2(w[1])}, ${ex(w[2]||'20')})`);
    else if(L&&k==='dice'&&w[1])line(d,`V[${q(w[1])}] = dice(${ex(w[2]||'1')}, ${ex(w[3]||'6')})`);
    else if(L&&k==='weighted'&&w[2])line(d,`V[${q(w[1])}] = weighted({${w.slice(2).map(x=>'{'+x.split(':').map(ex).join(', ')+'}').join(', ')}})`);
    else if(L&&k==='choose'&&w[2])line(d,`V[${q(w[1])}] = ({${w.slice(2).map(ex).join(', ')}})[math.random(${w.length-2})]`);
    else if(L&&k==='rfloat'&&w[1])line(d,`V[${q(w[1])}] = rr(${ex(w[2]||'0')}, ${ex(w[3]||'1')})`);
    else if(L&&k==='random'&&w[1])line(d,`V[${q(w[1])}] = math.random(${ex(w[2]||'1')}, ${ex(w[3]||'10')})`);
    else if(L&&k==='seed')line(d,`math.randomseed(${ex(w[1]||'1')})`);
    else if(k==='call'&&w[1])line(d,`${fns[w[1]]||'f_'+w[1]}()`);
    else skip(d,c,n.line)}
  block(0,parse(src));
  return{code:RT[lang]+(Y?'\n':'\n-- your script\n'.replace('--',L?'--':'//'))+out.join('\n')+(Y?'\n\napp.run()\n':'\n'),skipped};
}

(()=>{const $=i=>document.getElementById(i),b=document.createElement('button');b.className='g';b.textContent='Convert';b.id='cvBtn';$('sv').before(b);
  const p=document.createElement('div');p.id='conv';p.hidden=true;
  p.innerHTML='<div><b>Convert script</b><select id="cvL"><option value="luau">Roblox Luau</option><option value="js">JavaScript</option><option value="python">Python</option></select><button id="cvC">Copy</button><button id="cvD" class="g">Download</button><button id="cvX" class="g">Close</button></div><p id="cvN"></p><textarea id="cvO" readonly spellcheck="false"></textarea>';
  document.body.append(p);
  const go=()=>{try{const r=convertCapy($('code').value,$('cvL').value),s=r.skipped;$('cvO').value=r.code;$('cvC').textContent='Copy';
    $('cvN').textContent=s.length?s.length+' not converted (marked in the code): '+s.join('; '):'Every line was converted. Test it, because physics differs between engines.'}catch(e){$('cvO').value='';$('cvN').textContent='Fix this first: '+e.message}};
  b.onclick=()=>{p.hidden=false;go()};$('cvL').onchange=go;$('cvX').onclick=()=>p.hidden=true;
  $('cvC').onclick=()=>{$('cvO').select();document.execCommand('copy');$('cvC').textContent='Copied'};
  $('cvD').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('cvO').value]));a.download={luau:'game.client.luau',js:'game.js',python:'game.py'}[$('cvL').value];a.click()}})();
