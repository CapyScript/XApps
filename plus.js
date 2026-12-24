/* Studio 2.0: block mode, new commands, model workshop, shape-true collision, update button */
(()=>{
const VERSION='3.1';
const UPDATE_URL=''; /* packaged apps: put your website here, e.g. https://you.github.io/capyscript/ */
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const el=(tag,cls,parent,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;parent&&parent.append(n);return n};
const btn=(p,t,f,cls='g')=>{const b=el('button',cls,p,t);b.onclick=f;return b};
el('style','',document.head,`
#modes{display:flex;gap:4px;padding:6px 8px}#modes button.on{background:var(--ac);color:var(--bt)}
body.easy :is(#codeWrap,#pal,details){display:none!important}body:not(.easy) #blocks{display:none}
#blocks{flex:1;display:flex;flex-direction:column;min-height:240px;overflow:hidden}
#bpal{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px;max-height:35%;overflow:auto;border-bottom:1px solid var(--bd)}#bpal b{width:100%;font-size:12px}
#bpal button,.blk{border:0;color:#fff;font-weight:600;font-size:12px}
#bscript{flex:1;overflow:auto;padding:8px 8px 60px}.blk{padding:4px 6px;margin:3px 0;border-left:6px solid #0004}
.brow{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.brow input,.brow select{width:5em;font:12px ui-monospace,monospace;background:#fff;color:#111;border:0;padding:2px 4px}
.brow input.wide{width:14em;max-width:100%}.grip{cursor:grab;touch-action:none;padding:0 4px}.brow button{margin-left:auto;background:#0003;color:#fff;padding:1px 7px}
.slot{min-height:20px;margin:4px 0 2px 14px;background:#0002;padding:1px 4px}.blk.sel{outline:3px solid var(--tx)}.drop{box-shadow:0 -4px 0 var(--tx)}
.ghost{position:fixed;z-index:200;pointer-events:none;opacity:.8}
#ws{position:fixed;inset:0;z-index:60;background:var(--pn);display:flex;flex-direction:column}
#ws .bar{display:flex;flex-wrap:wrap;gap:5px;padding:6px 8px;align-items:center;border-bottom:1px solid var(--bd)}#ws button.on{background:var(--ac);color:var(--bt)}
#wsView{flex:1;min-height:0;position:relative;overflow:hidden}#wsView canvas{position:absolute;touch-action:none}#ws input[type=range]{width:90px}`);

/* ---------- blocks ---------- */
const DEFS=[
['Make','#2563a8','spawn {box|ball|cylinder|cone|pyramid|torus} {thing} at {0} {3} {0} size {2} color {red}'],
['Make','#2563a8','spawn part {ground} at {0} {-0.5} {0} size {30x1x30} anchored color {gray}'],
['Make','#2563a8','spawn model {MyModel} at {0} {3} {0}'],['Make','#2563a8','animate {MyModel} play'],
['Make','#2563a8','terrain {hills} {40} {4} {green}'],['Make','#2563a8','clone {thing} {copy} {3} {3} {0}'],
['Events','#a86412','when start then'],['Events','#a86412','when key {space} then'],['Events','#a86412','while key {up} then'],['Events','#a86412','when {player} touches {thing} then'],['Events','#a86412','every {2} seconds then'],
['Control','#8a3fb0','repeat {5} times then'],['Control','#8a3fb0','if {score > 5} then'],['Control','#8a3fb0','else'],['Control','#8a3fb0','when {score >= 10} then'],['Control','#8a3fb0','wait {1}'],
['Move','#1f7a4d','push {thing} {0} {5} {0}'],['Move','#1f7a4d','move {thing} {0} {3} {0}'],['Move','#1f7a4d','control {player} {wasd|arrows}'],['Move','#1f7a4d','camera follow {player}'],['Move','#1f7a4d','spin {thing} {0} {2} {0}'],['Move','#1f7a4d','resize {thing} {2}'],
['Looks','#b0305c','color {thing} {blue}'],['Looks','#b0305c','say {Hello!}'],['Looks','#b0305c','sound file {MySound}'],['Looks','#b0305c','sound {coin|jump|hit|win|laser}'],['Looks','#b0305c','emit {confetti|fire|smoke|sparkle|explosion} on {thing}'],['Looks','#b0305c','remove {thing}'],
['Numbers','#4b5563','set {score} {0}'],['Numbers','#4b5563','add {score} {1}'],['Numbers','#4b5563','distance {player} {thing} {far}']
].map(([cat,col,t])=>{const slots=[],re=t.split(/(\{[^}]*\})/).map((s,i,a)=>{if(s[0]!=='{')return s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  const d=s.slice(1,-1),last=i===a.length-2&&!a[i+1];const wide=!d.includes('|')&&(last||a.length===3);slots.push({d,opts:d.includes('|')?d.split('|'):null,wide});return wide?'(.+)':'(\\S+)'}).join('');
  return{cat,col,parts:t.split(/\{[^}]*\}/),slots,re:new RegExp('^'+re+'$','i')}});
const RAW={cat:'',col:'#374151',parts:['',''],slots:[{d:'',wide:true}]};
const opens=t=>(/\sthen$/i.test(t)&&!/^else\b/i.test(t))||MODELHEAD.test(t);
const fromText=src=>{const root=[],st=[root];for(const line of src.split('\n')){const t=line.trim();if(!t)continue;
  if(/^end$/i.test(t)&&st.length>1){st.pop();continue}
  let n=null;for(const d of DEFS){const m=t.match(d.re);if(m){n={d,v:m.slice(1)};break}}n=n||{d:RAW,v:[t]};
  st[st.length-1].push(n);if(opens(t)){n.body=[];st.push(n.body)}}return root};
const lineOf=n=>n.d.parts.reduce((s,p,i)=>s+p+(n.v[i]??''),'');
const toText=(list,pad='')=>list.map(n=>pad+lineOf(n)+(n.body?'\n'+(n.body.length?toText(n.body,pad+'  ')+'\n':'')+pad+'end':'')).join('\n');
const fresh=d=>{const n={d,v:d.slots.map(s=>s.opts?s.opts[0]:s.d)};if(opens(lineOf(n)))n.body=[];return n};

const ed=$('ed'),code_=$('code'),modes=el('div','',null);modes.id='modes';ed.prepend(modes);
const blocks=el('div','',null);blocks.id='blocks';$('log').before(blocks);
const pal=el('div','',blocks),view=el('div','',blocks);pal.id='bpal';view.id='bscript';
let tree=[],shown=null,sel=null;
const keep=()=>{shown=code_.value=toText(tree);try{localStorage.setItem('capy',shown)}catch(e){}};
const where=(n,list=tree)=>{for(const x of list){if(x===n)return list;if(x.body){const r=where(n,x.body);if(r)return r}}return null};
const contains=(a,list)=>a.body&&(a.body===list||a.body.some(x=>contains(x,list)));
function draw(){view.textContent='';const put=(list,box)=>{box.list=list;for(const n of list){const b=el('div','blk'+(n===sel?' sel':''),box);b.node=n;b.style.background=n.d.col;
    const row=el('div','brow',b),grip=el('span','grip',row,'⠿');grip.onpointerdown=e=>drag(e,n,b);
    n.d.parts.forEach((p,i)=>{if(p.trim())el('span','',row,p.trim());const s=n.d.slots[i];if(!s)return;
      const f=el(s.opts?'select':'input',s.wide?'wide':'',row);if(s.opts)for(const o of new Set([...s.opts,n.v[i]]))el('option','',f,o);f.value=n.v[i];f.setAttribute('aria-label',s.d||'code');
      f.oninput=f.onchange=()=>{n.v[i]=f.value;keep()}});
    btn(row,'✕',()=>{const l=where(n);l.splice(l.indexOf(n),1);keep();draw()},'');
    row.onclick=e=>{if(e.target===row||e.target.tagName==='SPAN'){sel=sel===n?null:n;draw()}};
    if(n.body)put(n.body,el('div','slot',b))}};
  put(tree,view);if(!tree.length)el('p','',view,'Tap a block above, or drag it here.')}
function drag(e,node,source){e.preventDefault();const x0=e.clientX,y0=e.clientY;let ghost=null,target=null,mark=null;
  const move=ev=>{if(!ghost){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<6)return;ghost=el('div','blk ghost',document.body,lineOf(node));ghost.style.background=node.d.col}
    ghost.style.left=ev.clientX+8+'px';ghost.style.top=ev.clientY+8+'px';mark&&mark.classList.remove('drop');target=mark=null;
    const h=document.elementFromPoint(ev.clientX,ev.clientY);if(!h||!view.contains(h))return;
    const slot=h.closest('.slot'),blk=h.closest('.blk');
    if(slot&&(!blk||blk.contains(slot)))target={list:slot.list,before:null},mark=slot;
    else if(blk){const list=blk.parentNode.list,r=blk.getBoundingClientRect(),after=ev.clientY>r.top+r.height/2;target={list,before:after?list[list.indexOf(blk.node)+1]||null:blk.node};mark=after?blk.nextElementSibling:blk}
    else target={list:tree,before:null};
    mark&&mark.classList.add('drop')};
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    if(!ghost){if(!source){const into=sel&&sel.body?sel.body:tree;into.push(node);keep();draw()}return}
    ghost.remove();const t=target;if(t&&t.before!==node&&node!==t.list&&!contains(node,t.list)){
      const old=where(node);if(old)old.splice(old.indexOf(node),1);const i=t.before?t.list.indexOf(t.before):-1;t.list.splice(i<0?t.list.length:i,0,node);keep()}draw()};
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
let cat='';for(const d of DEFS){if(d.cat!==cat)el('b','',pal,cat=d.cat);const b=el('button','',pal,d.parts.join(' … ').replace(/( … )$/,' …').trim());b.style.background=d.col;b.style.touchAction='none';b.onpointerdown=e=>drag(e,fresh(d),null)}
const sync=()=>{if(code_.value!==shown){shown=code_.value;tree=fromText(shown);sel=null;draw()}};
function mode(easy){const L=$('lang');if(easy&&L&&L.value!=='cs'){L.value='cs';L.onchange()}
  document.body.classList.toggle('easy',easy);ms.value=easy?'easy':'normal';shown=null;if(easy)sync();else paint(true);}
const ms=document.createElement('select');ms.id='modeSel';ms.setAttribute('aria-label','Coding mode');ms.innerHTML='<option value="normal">Normal (type)</option><option value="easy">Easy (blocks)</option>';ms.onchange=()=>mode(ms.value==='easy');($('osBtn')||$('help')).after(ms);modes.style.display='none';
setInterval(()=>{if(document.body.classList.contains('easy')){if($('lang')?.value!=='cs')mode(false);else sync()}},300);

/* ---------- shape-true collision ---------- */
function bvh(tris){const box=new T.Box3();for(const t of tris)box.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
  if(tris.length<=8)return{box,tris};const s=box.getSize(V()),k=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';
  tris.sort((p,q)=>p.a[k]+p.b[k]+p.c[k]-q.a[k]-q.b[k]-q.c[k]);const h=tris.length>>1;return{box,kids:[bvh(tris.slice(0,h)),bvh(tris.slice(h))]}}
const tmp=V();
function closest(n,p,best){if(n.box.distanceToPoint(p)>=best.d)return best;
  if(n.tris){for(const t of n.tris){t.closestPointToPoint(p,tmp);const d=tmp.distanceTo(p);if(d<best.d){best.d=d;best.p.copy(tmp);best.t=t}}}
  else for(const c of n.kids)closest(c,p,best);return best}
function cast(n,ray,fn){if(!ray.intersectsBox(n.box))return;if(n.tris){for(const t of n.tris)if(ray.intersectTriangle(t.a,t.b,t.c,false,tmp))fn(t,tmp)}else for(const c of n.kids)cast(c,ray,fn)}
const PROBE=new T.Ray(V(),V(.5377,.6189,.5720).normalize());
function meshShape(pos,index,scale){const P=[],tris=[],edges=new Map();for(let i=0;i<pos.length;i+=3)P.push(V(pos[i]*scale.x,pos[i+1]*scale.y,pos[i+2]*scale.z));
  for(let i=0;i<index.length;i+=3){const[a,b,c]=[index[i],index[i+1],index[i+2]];tris.push(new T.Triangle(P[a],P[b],P[c]));for(const[x,y]of[[a,b],[b,c],[c,a]])edges.set(x<y?x+'_'+y:y+'_'+x,[P[x],P[y]])}
  const extra=tris.map(t=>t.getMidpoint(V())),all=[...P,...extra,...[...edges.values()].map(([a,b])=>a.clone().lerp(b,.5))],step=Math.max(1,all.length/260),pts=[];
  for(let i=0;i<all.length;i+=step)pts.push(all[i|0]);
  const E=[...edges.values()],es=Math.max(1,Math.ceil(E.length/240)),root=bvh(tris),bound=root.box.clone().expandByScalar(.03);
  return{pts,edges:E.filter((e,i)=>i%es===0),tree:root,probe(p,max=.02){if(bound.distanceToPoint(p)>max)return null;
    const best=closest(root,p,{d:1e9,p:V(),t:null});PROBE.origin.copy(p);let hits=0;cast(root,PROBE,()=>hits++);const inside=hits%2===1;
    if(!inside&&best.d>max)return null;const n=inside?best.p.clone().sub(p):p.clone().sub(best.p);
    if(n.lengthSq()<1e-10)best.t.getNormal(n);return{d:inside?best.d:-best.d,n:n.normalize()}}}}
function boxShape(h){const pts=[],N=4;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)for(let k=0;k<=N;k++)if([i,j,k].some(v=>v===0||v===N))pts.push(V((i/N*2-1)*h.x,(j/N*2-1)*h.y,(k/N*2-1)*h.z));
  const c=[];for(let i=0;i<8;i++)c.push(V(i&1?h.x:-h.x,i&2?h.y:-h.y,i&4?h.z:-h.z));const edges=[];for(let i=0;i<8;i++)for(const bit of[1,2,4])if(!(i&bit))edges.push([c[i],c[i|bit]]);
  return{pts,edges,probe(p,max=.02){const q=[h.x-Math.abs(p.x),h.y-Math.abs(p.y),h.z-Math.abs(p.z)],m=Math.min(...q);
    if(m>=0){const k='xyz'[q.indexOf(m)],n=V();n[k]=Math.sign(p[k])||1;return{d:m,n}}
    const cl=p.clone().clamp(h.clone().negate(),h),n=p.clone().sub(cl),d=n.length();return d>max?null:{d:-d,n:n.normalize()}}}}
function fieldShape(f,half){const at=(x,z)=>{const u=Math.max(0,Math.min(f.n-1e-4,(x+f.size/2)/f.size*f.n)),w=Math.max(0,Math.min(f.n-1e-4,(z+f.size/2)/f.size*f.n)),i=u|0,j=w|0,a=u-i,b=w-j,H=(i,j)=>f.h[j*(f.n+1)+i];
    return(H(i,j)*(1-a)+H(i+1,j)*a)*(1-b)+(H(i,j+1)*(1-a)+H(i+1,j+1)*a)*b-half};
  return{pts:[],edges:[],probe(p,max=.02){if(Math.abs(p.x)>f.size/2||Math.abs(p.z)>f.size/2||p.y<-half-1.5)return null;const y=at(p.x,p.z),d=y-p.y;if(d<-max)return null;
    const e=f.size/f.n/2,n=V(at(p.x-e,p.z)-at(p.x+e,p.z),2*e,at(p.x,p.z-e)-at(p.x,p.z+e)).normalize();return{d:d*n.y,n}}}}
const odd=b=>['x','y','z'].some(k=>Math.abs(b.m.rotation[k]/(Math.PI/2)-Math.round(b.m.rotation[k]/(Math.PI/2)))>.01);
const exact=b=>!b.parts&&(b.cap||b.field||/^(cylinder|cone|pyramid|torus|disc)$/.test(b.sh)||(b.sh==='box'&&(b.ex||odd(b))&&(b.ex=true)));
function shapes(b){const s=b.m.scale,key=[s.x,s.y,s.z].map(v=>v.toFixed(2)).join();if(b.ck===key)return b.cs;b.ck=key;const g=b.m.geometry;
  if(!g.boundingBox)g.computeBoundingBox();const half=g.boundingBox.getSize(V()).multiply(s).multiplyScalar(.5);
  if(b.field)return b.cs=[fieldShape(b.field,half.y)];
  if(b.cap)return b.cs=b.cap.map(p=>meshShape(p.p,p.i,s));
  if(b.sh==='box')return b.cs=[boxShape(half)];
  const w=weld(g);return b.cs=[meshShape(w.p,w.i,s)]}
const simple=b=>b.parts?pieces(b).map(x=>({off:x.off,sh:x.sh,shape:x.sh==='sphere'?null:boxShape(x.h),r:x.h.x})):[{off:null,sh:b.sh,shape:b.sh==='sphere'?null:boxShape(b.h),r:b.h.x}];
function side(b){const ex=exact(b),list=ex?shapes(b).map(s=>({shape:s})):simple(b);
  for(const x of list){x.q=ex||(!b.parts&&b.sh==='box')?b.m.quaternion:new T.Quaternion();x.c=x.off?b.p.clone().add(x.off):b.p}return list}
const local=(x,w)=>w.sub(x.c).applyQuaternion(x.q.clone().invert()),world=(x,p)=>p.clone().applyQuaternion(x.q).add(x.c);
function contact(a,b){let best=null;const see=(pen,n)=>{if(pen>-.02&&(!best||pen>best.pen))best={pen,n}};
  for(const A of side(a))for(const B_ of side(b)){const B1=B_;
    if(!A.shape&&!B1.shape){const n=A.c.clone().sub(B1.c),d=n.length();see(A.r+B1.r-d,d?n.divideScalar(d):V(0,1,0));continue}
    if(!A.shape||!B1.shape){const S=A.shape?B1:A,X=A.shape?A:B1,hr=X.shape.probe(local(X,S.c.clone()),S.r+.02);
      if(hr){const n=hr.n.applyQuaternion(X.q);if(A.shape)n.negate();see(S.r+hr.d,n)}continue}
    let found=false;
    for(const p of A.shape.pts){const r=B1.shape.probe(local(B1,world(A,p)));if(r){found=true;see(r.d,r.n.applyQuaternion(B1.q))}}
    for(const p of B1.shape.pts){const r=A.shape.probe(local(A,world(B1,p)));if(r){found=true;see(r.d,r.n.applyQuaternion(A.q).negate())}}
    if(!found)for(const[X,Y,sign]of[[A,B1,1],[B1,A,-1]]){if(!Y.shape.tree)continue;for(const[u,v]of X.shape.edges){
      const s=local(Y,world(X,u)),e=local(Y,world(X,v)),dir=e.sub(s),len=dir.length();if(!len)continue;const ray=new T.Ray(s,dir.divideScalar(len));
      cast(Y.shape.tree,ray,(t,h)=>{if(h.distanceTo(s)<=len){const n=t.getNormal(V()).applyQuaternion(Y.q).multiplyScalar(sign);if(n.dot(a.p.clone().sub(b.p))<0)n.negate();see(.01,n)}})}}}
  return best}
const collide0=collide;
collide=(a,b)=>{if(!exact(a)&&!exact(b))return collide0(a,b);
  const c=contact(a,b);if(!c)return false;if(c.pen>0&&!((a.st&&b.st)||a.g||b.g))resN(a,b,c.n,c.pen);return true};
const preStep0=preStep;
preStep=dt=>{preStep0(dt);for(const b of bodies)if(exact(b)){const g=b.m.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const h=g.boundingBox.getSize(V()).multiply(b.m.scale).multiplyScalar(.5),e=new T.Matrix4().makeRotationFromQuaternion(b.m.quaternion).elements;
  b.h.set(...[0,1,2].map(r=>Math.abs(e[r])*h.x+Math.abs(e[4+r])*h.y+Math.abs(e[8+r])*h.z))}};

/* ---------- models and new commands ---------- */
function weld(g){const P=g.attributes.position,I=g.index?g.index.array:[...Array(P.count).keys()],map=new Map(),p=[],to=[],i=[];
  for(let k=0;k<P.count;k++){const v=[P.getX(k),P.getY(k),P.getZ(k)],key=v.map(x=>Math.round(x*1000)).join();let n=map.get(key);if(n==null){n=p.length/3;map.set(key,n);p.push(...v)}to[k]=n}
  for(let k=0;k<I.length;k+=3){const[a,b,c]=[to[I[k]],to[I[k+1]],to[I[k+2]]];if(a!==b&&b!==c&&a!==c)i.push(a,b,c)}return{p,i}}
function geoOf(parts){const pos=[],nor=[],col=[];for(const m of parts){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setAttribute('color',new T.Float32BufferAttribute(m.c,3));g.setIndex(m.i);
    if(!m.f)g.computeVertexNormals();const n=g.toNonIndexed();if(m.f)n.computeVertexNormals();
    for(const v of n.attributes.position.array)pos.push(v);for(const v of n.attributes.normal.array)nor.push(v);for(const v of n.attributes.color.array)col.push(v);g.dispose();n.dispose()}
  const g=new T.BufferGeometry();for(const[k,a]of[['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g}
const lib=()=>{try{return JSON.parse(localStorage.getItem('capyModels'))||{}}catch(e){return{}}};
const store=m=>localStorage.setItem('capyModels',JSON.stringify(m));
const findModel=n=>{const L=lib(),k=Object.keys(L).find(k=>k.toLowerCase()===String(n).toLowerCase());return k&&{name:k,...L[k]}};
function body(name,shape,geo,pos,col,anchored){spawn({shape:'box',name,p:pos,size:[1,1,1],col,e:.2,st:anchored});const b=bodies[bodies.length-1];
  b.m.userData.noEdges=true;b.m.geometry=geo;b.sh=shape;geo.computeBoundingBox();b.h.copy(geo.boundingBox.getSize(V()).multiplyScalar(.5));b.baseH=b.h.clone();return b}
const MODEL=/^\s*(?:spawn|make|create|put)\s+model\s*\(?\s*([A-Za-z_]\w*)\s*\)?(.*)$/i;
function spawnModel(m,line){const found=findModel(m[1]);if(!found){log('Line '+line+': you have no published model called "'+m[1]+'"');return}
  const r=m[2],at=r.match(/\bat\s+(\S+)\s+(\S+)\s+(\S+)/i),sz=r.match(/\bsize\s+(\S+)/i),as=r.match(/\bas\s+([A-Za-z_]\w*)/i),s=sz?Math.max(.05,Math.min(50,val(sz[1])||1)):1;
  const parts=found.parts.map(p=>({...p,p:p.p.map(v=>v*s)})),g=geoOf(parts);g.computeBoundingBox();const c=g.boundingBox.getCenter(V());g.translate(-c.x,-c.y,-c.z);
  for(const p of parts)p.p=p.p.map((v,i)=>v-c.getComponent(i%3));
  const b=body(as?as[1]:found.name,'model',g,at?at.slice(1,4).map(val):[0,3,0],'white',/\b(anchored|static)\b/i.test(r));
  b.m.material.vertexColors=true;b.cap=parts;b.anim=found.anim;b.unit=s;b.g=/\bghost\b/i.test(r);
  const rot=r.match(/\brotated\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)/i);if(rot)rot.slice(1).forEach((v,i)=>setRot(b,i,+v));
  b.src={line,p:b.p.clone()}}
const exec1=exec;exec=n=>{const m=n.cmd.match(MODEL);if(!m)return exec1(n);curLine=n.line;try{spawnModel(m,n.line)}catch(e){log('Line '+n.line+': '+e.message)}};
EXT.terrain=w=>{const[,name='hills',size='40',height='4',col='green']=w,s=Math.max(4,Math.min(400,val(size))),H=val(height),n=40,g=new T.PlaneGeometry(s,s,n,n);g.rotateX(-Math.PI/2);
  const P=g.attributes.position,f=[R()*9,R()*9],h=[];for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),y=H*(.5+.25*Math.sin(x*.21+f[0])*Math.cos(z*.17+f[1])+.25*Math.sin((x+z)*.11+f[0]));P.setY(i,y);h.push(y)}
  g.computeBoundingBox();const mid=(g.boundingBox.min.y+g.boundingBox.max.y)/2;g.translate(0,-mid,0);g.computeVertexNormals();
  body(name,'terrain',g,[0,mid,0],col,true).field={n,size:s,h:h.map(y=>y-mid+(g.boundingBox.max.y-g.boundingBox.min.y)/2)}};
EXT.clone=w=>{const o=B(w[1])[0];if(!o||!w[2]){log('Use: clone NAME NEWNAME x y z');return}const m=o.m.clone(false);m.material=o.m.material.clone();scene.add(m);
  bodies.push({...o,id:++uid,name:w[2],aka:[],m,p:w.length>5?V(val(w[3]),val(w[4]),val(w[5])):o.p.clone().add(V(2,0,0)),v:V(),w:V(),h:o.h.clone(),sp:o.sp.clone(),an:[],tw:null,ctl:null,ck:null,cs:null,wg:0,play:null})};
EXT.resize=w=>EXT.scale(['scale',w[1],w[2]]);
EXT.distance=w=>{const a=B(w[1])[0],b=B(w[2])[0];if(a&&b)setV(w[3]||'distance',+a.p.distanceTo(b.p).toFixed(2))};
CMDS.push('terrain','clone','resize','distance');
const known0=knownThings;knownThings=L=>{const k=known0(L);for(const t of L){const m=t.match(MODEL),n=t.match(/^\s*(?:terrain|clone\s+\w+)\s+(\w+)/i);
  if(m)k.names.add((m[2].match(/\bas\s+(\w+)/i)?.[1]||m[1]).toLowerCase());if(n)k.names.add(n[1].toLowerCase())}return k};
const analyze0=analyze;analyze=src=>{const L=src.split('\n');return analyze0(src).filter(x=>!MODEL.test(L[x.line-1]||''))};

/* plain words: "make a big red ball", "make rain" */
const WORDS=/^\s*(?:make|spawn|add)\s+(?:a\s+|an\s+)?(?:(big|small|huge|tiny)\s+)?(?:(red|blue|green|yellow|orange|purple|pink|white|black|brown|gray|gold|cyan)\s+)?(box|cube|ball|sphere)(?:\s+(?:called|named)\s+(\w+))?\s*$/i;
const WEATHER=/^\s*make\s+(rain|snow|fire|smoke|confetti|sparkle|bubbles|leaves)\s*$/i;
const exec2=exec;exec=n=>{const w=n.cmd.match(WEATHER);if(w)return exec2({...n,cmd:'emit '+w[1].toLowerCase()+' at 0 '+(/rain|snow|leaves/i.test(w[1])?0:1)+' 0'});
  const m=n.cmd.match(WORDS);if(!m)return exec2(n);
  const[,size,col,shape,name]=m,s={tiny:.4,small:.7,big:2.5,huge:4}[(size||'').toLowerCase()]||1.2,kind=/ball|sphere/i.test(shape)?'sphere':'box';
  return exec2({...n,cmd:`spawn ${kind} ${name||shape.toLowerCase()} at ${(R()*8-4).toFixed(1)} 5 ${(R()*8-4).toFixed(1)} size ${s} color ${(col||'orange').toLowerCase()}`})};
const known1=knownThings;knownThings=L=>{const k=known1(L);for(const t of L){const m=t.match(WORDS);if(m)k.names.add((m[4]||m[3]).toLowerCase())}return k};
const check0=analyze;analyze=src=>{const L=src.split('\n');return check0(src).filter(x=>!WORDS.test(L[x.line-1]||'')&&!WEATHER.test(L[x.line-1]||''))};

/* ---------- keyframe animations ---------- */
const copyPose=q=>({p:[...q.p],r:[...q.r],s:[...q.s]});
/* the pose at time t; a looping animation eases back to its first key after the last one */
function poseAt(a,t){const k=a.keys;if(!k.length)return{p:[0,0,0],r:[0,0,0],s:[1,1,1]};
  let from=k[0],to=k[0],u=0,wrap=false;const last=k[k.length-1];
  if(t>=last.t){from=to=last;if(a.loop&&a.len>last.t){to=k[0];u=(t-last.t)/(a.len-last.t+k[0].t);wrap=true}}
  else if(t>k[0].t){const i=k.findIndex(q=>q.t>t);from=k[i-1];to=k[i];u=(t-from.t)/(to.t-from.t)}
  else if(a.loop&&k.length>1&&t<k[0].t){from=last;to=k[0];u=(a.len-last.t+t)/(a.len-last.t+k[0].t);wrap=true}
  const mix=(x,y)=>x+(y-x)*u,turn=(x,y)=>x+(wrap?((y-x)%360+540)%360-180:y-x)*u;
  return{p:from.p.map((v,j)=>mix(v,to.p[j])),r:from.r.map((v,j)=>turn(v,to.r[j])),s:from.s.map((v,j)=>mix(v,to.s[j]))}}

/* "animate NAME play" (add "once" to stop at the end); "stopanim NAME" ends it */
const PLAY=/^\s*animate\s+(\S+)\s+play(\s+once)?\s*$/i;
const release=b=>{const q=b.play;if(!q)return;b.play=null;b.st=q.st;b.m.rotation.copy(q.rot);b.m.scale.copy(q.scale)};
const exec3=exec;exec=n=>{const m=n.cmd.match(PLAY),stopping=n.cmd.match(/^\s*stopanim\s+(\S+)/i);
  if(stopping){exec3(n);B(stopping[1]).forEach(release);return}
  if(!m)return exec3(n);curLine=n.line;const list=B(m[1]);if(!list.length)return log('Line '+n.line+': nothing is called "'+m[1]+'"');
  for(const b of list){if(!b.anim||!b.anim.keys.length){log('Line '+n.line+': '+b.name+' has no animation. Make one with Animate in the model workshop.');continue}
    release(b);b.play={t:0,once:!!m[2],st:b.st,p:b.p.clone(),rot:b.m.rotation.clone(),scale:b.m.scale.clone()};
    if(!b.ctl){b.st=true;b.v.set(0,0,0)}}};
const preStep1=preStep;preStep=dt=>{for(const b of bodies){const q=b.play;if(!q)continue;const a=b.anim;q.t+=dt;
    const done=(q.once||!a.loop)&&q.t>=a.len;const k=poseAt(q.once?{...a,loop:false}:a,done?a.len:a.loop&&!q.once?q.t%a.len:q.t);
    /* a player you control keeps its own movement and only turns and scales */
    if(!b.ctl){b.p.set(q.p.x+k.p[0]*b.unit,q.p.y+k.p[1]*b.unit,q.p.z+k.p[2]*b.unit);b.v.set(0,0,0)}
    b.m.rotation.set(q.rot.x+k.r[0]*Math.PI/180,q.rot.y+k.r[1]*Math.PI/180,q.rot.z+k.r[2]*Math.PI/180);
    b.m.scale.set(q.scale.x*k.s[0],q.scale.y*k.s[1],q.scale.z*k.s[2]);
    if(done)b.play=null}
  preStep1(dt)};
const check1=analyze;analyze=src=>{const L=src.split('\n');return check1(src).filter(x=>!PLAY.test(L[x.line-1]||''))};

/* ---------- model workshop ---------- */
let ws=null;
function workshop(){if(ws){ws.hidden=false;return}
  const css=el('style','',document.head,`#ws{display:grid!important;grid-template:auto 1fr auto/250px 1fr;position:fixed;inset:0;z-index:55;background:var(--bg);color:var(--tx)}#ws[hidden]{display:none!important}
  #ws .top,#ws .bot{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;padding:8px;align-items:center}#ws .side{overflow:auto;padding:8px}#ws .side div{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}#ws .side b{width:100%}
  #ws button.on{background:var(--ac);color:var(--bt)}#ws label{display:flex;width:100%;justify-content:space-between;gap:6px}#wsView{min-width:0;min-height:0;overflow:hidden;touch-action:none}
  @media(max-width:700px){#ws{grid-template:auto 1fr 38vh auto/1fr}#ws .side{grid-row:3}}`);
  ws=el('div','',document.body);ws.id='ws';ws.tabIndex=-1;
  const top=el('div','top',ws),side=el('div','side',ws),box=el('div','',ws),bot=el('div','bot',ws);box.id='wsView';
  const r=new T.WebGLRenderer({antialias:true}),sc=new T.Scene(),cm=new T.PerspectiveCamera(50,1,.1,500),ray=new T.Raycaster();r.setPixelRatio(Math.min(devicePixelRatio||1,2));box.append(r.domElement);
  sc.background=new T.Color('#3b3d42');sc.add(new T.HemisphereLight(0xffffff,0x555560,1.6),new T.GridHelper(20,20,'#888','#666'));
  const sun_=new T.DirectionalLight(0xffffff,1.2);sun_.position.set(4,8,6);sc.add(sun_);
  const ring=document.createElement('canvas');ring.width=ring.height=64;{const x=ring.getContext('2d');x.fillStyle='#fff';x.strokeStyle='#222';x.lineWidth=8;x.beginPath();x.arc(32,32,27,0,7);x.fill();x.stroke()}
  const dots=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:12*Math.min(devicePixelRatio||1,2),sizeAttenuation:false,vertexColors:true,map:new T.CanvasTexture(ring),alphaTest:.5}));sc.add(dots);let showDots=true;
  const plane=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(6,6).rotateY(Math.PI/2).translate(0,2,0)),new T.LineBasicMaterial({color:'#ff5a5a'}));plane.visible=false;sc.add(plane);
  let parts=[],cur=null,tool='orbit',yaw=.7,pitch=.5,far=9,undo=[],redo=[],mirror=false,wire=false,axis=-1,sel=new Set(),down=null;
  const say=t=>msg.textContent=t;
  const info=()=>{stat.textContent=cur?`Points ${cur.p.length/3} | Faces ${cur.i.length/3} | Divided ${cur.lv||0}x | Selected ${sel.size}`:'No part'};
  const marks=()=>{dots.visible=!an&&!!cur&&showDots&&tool!=='paint'&&tool!=='erase';plane.visible=!an&&mirror;if(!an)info();if(!cur||!dots.visible)return;const g=dots.geometry,c=[];for(let v=0;v<cur.p.length/3;v++)c.push(...(sel.has(v)?[1,1,1]:[1,.22,0]));g.dispose();dots.geometry=new T.BufferGeometry();dots.geometry.setAttribute('position',new T.Float32BufferAttribute(cur.p,3));dots.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))};
  const render=()=>{if(ws.hidden)return;const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h);cm.aspect=w/h;cm.updateProjectionMatrix();
    cm.position.set(far*Math.sin(yaw)*Math.cos(pitch),far*Math.sin(pitch)+1,far*Math.cos(yaw)*Math.cos(pitch));cm.lookAt(0,1,0);marks();r.render(sc,cm)};
  new ResizeObserver(render).observe(box);
  const refresh=m=>{m.mesh.geometry.dispose();m.mesh.geometry=geoOf([m])};
  const addPart=d=>{const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.7,wireframe:wire,polygonOffset:true,polygonOffsetFactor:1}));sc.add(mesh);const m={...d,mesh};refresh(m);parts.push(m);return m};
  const data=()=>parts.map(m=>({p:m.p.map(v=>+v.toFixed(3)),i:[...m.i],c:m.c.map(v=>+v.toFixed(3)),f:m.f,lv:m.lv||0}));
  const load=(list,at)=>{parts.forEach(m=>sc.remove(m.mesh));parts=[];sel.clear();list.forEach(d=>addPart(JSON.parse(JSON.stringify(d))));cur=parts[at]||parts[parts.length-1]||null;render()};
  const state=()=>({d:data(),at:parts.indexOf(cur)});
  const snap=()=>{undo.push(state());if(undo.length>40)undo.shift();redo=[]};
  const back=(from,to)=>{if(!from.length)return;to.push(state());const s=from.pop();load(s.d,s.at)};
  const add=geo=>{snap();const w=weld(geo);for(let i=1;i<w.p.length;i+=3)w.p[i]+=1;sel.clear();cur=addPart({p:w.p,i:w.i,c:Array(w.p.length).fill(.75),f:1,lv:0});render()};
  const group=t=>{const d=el('div','',side);el('b','',d,t);return d};
  const slider=(g,t,min,max,v,step=.05)=>{const l=el('label','',g,t),i=el('input','',l);i.type='range';i.min=min;i.max=max;i.step=step;i.value=v;return i};

  btn(top,'Undo',()=>an?ahistory(an.undo,an.redo):back(undo,redo));btn(top,'Redo',()=>an?ahistory(an.redo,an.undo):back(redo,undo));
  const wb=btn(top,'Wireframe',()=>{wire=!wire;wb.classList.toggle('on',wire);parts.forEach(m=>m.mesh.material.wireframe=wire);render()});
  const mb_=btn(top,'Mirror',()=>{mirror=!mirror;mb_.classList.toggle('on',mirror);render()});
  const pb=btn(top,'Points',()=>{showDots=!showDots;pb.classList.toggle('on',showDots);render()});pb.classList.add('on');
  /* for each edited point, the matching point on the other side of the red frame */
  const pairs=ids=>{if(!mirror)return[];const at=new Map(),key=(x,y,z)=>[x,y,z].map(v=>Math.round(v*50)).join(),out=[],own=new Set(ids);
    for(let v=0;v<cur.p.length/3;v++)at.set(key(cur.p[v*3],cur.p[v*3+1],cur.p[v*3+2]),v);
    for(const v of own){const o=at.get(key(-cur.p[v*3],cur.p[v*3+1],cur.p[v*3+2]));if(o!=null&&(o===v||!own.has(o)))out.push([v,o])}return out};
  const reflect=list=>{for(const[v,o]of list){if(v===o)cur.p[v*3]=0;else{cur.p[o*3]=-cur.p[v*3];cur.p[o*3+1]=cur.p[v*3+1];cur.p[o*3+2]=cur.p[v*3+2]}}};
  const twin=f=>{const mid=t=>[0,1,2].map(j=>(cur.p[cur.i[t*3]*3+j]+cur.p[cur.i[t*3+1]*3+j]+cur.p[cur.i[t*3+2]*3+j])/3),[x,y,z]=mid(f);
    for(let t=0;t<cur.i.length/3;t++){const q=mid(t);if(t!==f&&Math.hypot(q[0]+x,q[1]-y,q[2]-z)<.02)return t}return -1};
  const ab=btn(top,'Axis: free',()=>{axis=axis>1?-1:axis+1;ab.textContent='Axis: '+(['X','Y','Z'][axis]||'free')});
  btn(top,'Close',()=>{ws.hidden=true});const stat=el('b','',top),msg=el('span','',top);

  let g=group('Add shape');
  for(const[t,f]of[['Cube',()=>new T.BoxGeometry(2,2,2)],['Sphere',()=>new T.SphereGeometry(1,16,10)],['Cylinder',()=>new T.CylinderGeometry(1,1,2,16)],['Cone',()=>new T.ConeGeometry(1,2,16)],['Donut',()=>new T.TorusGeometry(1,.35,10,24)],['Plane',()=>new T.PlaneGeometry(3,3).rotateX(-Math.PI/2)]])btn(g,t,()=>add(f()));
  g=group('Tool');const tools={},pick=id=>{tool=id;for(const k in tools)tools[k].classList.toggle('on',k===id);render()};
  for(const[id,t]of[['orbit','Look'],['move','Move part'],['points','Edit points'],['extrude','Extrude face'],['grab','Grab'],['pull','Pull'],['push','Push'],['smooth','Smooth'],['paint','Spray'],['erase','Erase paint'],['drop','Pick color']])tools[id]=btn(g,t,()=>pick(id));
  g=group('Mesh');const cuts=slider(g,'Times to divide',1,4,1,1),cutText=el('span','',g,'1x');cuts.oninput=()=>cutText.textContent=cuts.value+'x';
  const divide=()=>{const mid=new Map(),i=[];const half=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;let n=mid.get(k);if(n==null){n=cur.p.length/3;for(const s of[cur.p,cur.c])for(let j=0;j<3;j++)s.push((s[a*3+j]+s[b*3+j])/2);mid.set(k,n)}return n};
    for(let t=0;t<cur.i.length;t+=3){const[a,b,c]=cur.i.slice(t,t+3),d=half(a,b),e=half(b,c),f=half(c,a);i.push(a,d,f,d,b,e,f,e,c,d,e,f)}cur.i=i;cur.lv=(cur.lv||0)+1};
  btn(g,'Divide',()=>{if(!cur)return;snap();let n=0;while(n<+cuts.value&&cur.i.length*4<=240000){divide();n++}refresh(cur);render();say(n<+cuts.value?'Stopped at the detail limit.':'Divided '+n+'x')});
  btn(g,'Flat / smooth',()=>{if(cur){snap();cur.f=cur.f?0:1;refresh(cur);render()}});
  btn(g,'Duplicate',()=>{if(!cur)return;snap();const d=data()[parts.indexOf(cur)];d.p=d.p.map((v,i)=>i%3?v:v+1);sel.clear();cur=addPart(d);render()});
  btn(g,'Mirror copy',()=>{if(!cur)return;snap();const d=data()[parts.indexOf(cur)];d.p=d.p.map((v,i)=>i%3?v:-v);for(let t=0;t<d.i.length;t+=3)[d.i[t+1],d.i[t+2]]=[d.i[t+2],d.i[t+1]];sel.clear();cur=addPart(d);render()});
  btn(g,'Delete part',()=>{if(cur){snap();load(data().filter((d,i)=>parts[i]!==cur))}});
  const each=fn=>{if(!cur)return;snap();const ids=sel.size?[...sel]:[...Array(cur.p.length/3).keys()],c=[0,0,0];for(const v of ids)for(let j=0;j<3;j++)c[j]+=cur.p[v*3+j]/ids.length;
    const pr=pairs(ids);for(const v of ids){const q=[0,1,2].map(j=>cur.p[v*3+j]-c[j]),o=fn(q);for(let j=0;j<3;j++)cur.p[v*3+j]=c[j]+o[j]}reflect(pr);refresh(cur);render()};
  g=group('Shape (selected points, or whole part)');
  for(const[t,s]of[['Bigger',[1.1,1.1,1.1]],['Smaller',[.9,.9,.9]],['Wider',[1.15,1,1]],['Taller',[1,1.15,1]],['Deeper',[1,1,1.15]]])btn(g,t,()=>each(q=>q.map((v,j)=>v*s[j])));
  btn(g,'Turn 15°',()=>each(([x,y,z])=>[x*.966+z*.259,y,z*.966-x*.259]));
  g=group('Brush and spray');const color=el('input','',g);color.type='color';color.value='#0e0e0e';
  for(const c of['#000000','#ffffff','#0e0e0e','#ff8c00','#ffd400','#2fbf4a','#1f7bff','#8b3dff','#8a5a2b']){const b=btn(g,' ',()=>color.value=c);b.style.background=c;b.style.width='26px';b.title=c}
  const size=slider(g,'Size',.05,2,.5),power=slider(g,'Strength',.05,1,.5),soft=slider(g,'Splatter',0,1,0);
  btn(g,'Fill part',()=>{if(!cur)return;snap();const c=new T.Color(color.value);for(let i=0;i<cur.c.length;i+=3)c.toArray(cur.c,i);refresh(cur);render()});

  const name=el('input','',bot);name.placeholder='Model name';name.maxLength=30;let sure='',imported;
  btn(bot,'Publish',()=>{const n=name.value.trim();if(!/^[A-Za-z_]\w*$/.test(n))return say('Use one word: letters, numbers or _.');if(!parts.length)return say('Add a shape first.');
    const old=findModel(n),L=lib();if(old&&sure!==n){sure=n;return say('Press Publish again to replace '+old.name+'.')}if(old)delete L[old.name];L[n]={parts:data(),anim:old?old.anim:imported};
    try{store(L)}catch(e){return say('Model storage is full. Delete a model or divide less.')}sure='';imported=undefined;fill();mine.value=n;ready();say('Published. In a script: spawn model '+n)});
  const mine=el('select','',bot),fill=()=>{mine.textContent='';el('option','',mine,'My models').value='';for(const k in lib())el('option','',mine,k)};fill();
  mine.onchange=()=>{const m=findModel(mine.value);if(m){snap();name.value=m.name;imported=undefined;load(m.parts)}ready()};
  btn(bot,'Delete model',()=>{const L=lib(),n=mine.value;if(!n)return say('Pick a model first.');if(sure!=='del'+n){sure='del'+n;return say('Press again to delete '+n+'.')}delete L[n];store(L);fill();ready();say('Deleted '+n)});
  const file=el('input','',bot);file.type='file';file.accept='.capymodel,.json';file.hidden=true;
  btn(bot,'Export',()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({parts:data(),anim:findModel(name.value.trim())?.anim})]));a.download=(name.value||'model')+'.capymodel';a.click()});
  btn(bot,'Import',()=>file.click());file.onchange=()=>file.files[0]?.text().then(t=>{try{const d=JSON.parse(t);snap();load(d.parts);imported=d.anim;mine.value='';ready();say('Imported. Press Publish to use it.')}catch(e){say('That file is not a XScript model.')}file.value=''});

  const rect=()=>r.domElement.getBoundingClientRect();
  const cast_=e=>{const q=rect();ray.setFromCamera(new T.Vector2((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2),cm);return ray.intersectObjects(parts.map(m=>m.mesh))[0]};
  const pointAt=e=>{const q=rect();let best=-1,depth=1e9;for(let v=0;v<cur.p.length/3;v++){const w=V(cur.p[v*3],cur.p[v*3+1],cur.p[v*3+2]),d=w.distanceTo(cm.position),s=w.project(cm);
    if(Math.hypot((s.x+1)/2*q.width+q.left-e.clientX,(1-s.y)/2*q.height+q.top-e.clientY)<(e.pointerType==='touch'?22:12)&&d<depth){best=v;depth=d}}return{v:best,depth}};
  const near=(c,R_)=>{const out=[];for(const flip of mirror?[1,-1]:[1])for(let i=0;i<cur.p.length;i+=3){const d=Math.hypot(cur.p[i]-c.x*flip,cur.p[i+1]-c.y,cur.p[i+2]-c.z);if(d<R_)out.push({i,flip,w:(1-(d/R_)**2)**2})}return out};
  function extrude(hit){const I=cur.i,at=v=>V(cur.p[v*3],cur.p[v*3+1],cur.p[v*3+2]),nor=t=>at(I[t+1]).sub(at(I[t])).cross(at(I[t+2]).sub(at(I[t]))).normalize();
    const edges=t=>[[I[t],I[t+1]],[I[t+1],I[t+2]],[I[t+2],I[t]]],key=(a,b)=>a<b?a+'_'+b:b+'_'+a,by=new Map();
    for(let t=0;t<I.length;t+=3)for(const[a,b]of edges(t)){const k=key(a,b);by.has(k)?by.get(k).push(t):by.set(k,[t])}
    const first=hit.faceIndex*3,n=nor(first),face=new Set([first]);for(const t of face)for(const[a,b]of edges(t))for(const o of by.get(key(a,b)))if(nor(o).dot(n)>.99)face.add(o);
    const copy=new Map(),up=v=>{if(!copy.has(v)){copy.set(v,cur.p.length/3);for(const s of[cur.p,cur.c])s.push(s[v*3],s[v*3+1],s[v*3+2])}return copy.get(v)},walls=[];
    for(const t of face)for(const[a,b]of edges(t))if(by.get(key(a,b)).filter(o=>face.has(o)).length===1)walls.push(a,b,up(b),a,up(b),up(a));
    for(const t of face)for(let j=0;j<3;j++)I[t+j]=up(I[t+j]);for(const v of walls)I.push(v);
    const ids=[...copy.values()];for(const v of ids)for(let j=0;j<3;j++)cur.p[v*3+j]+=n.getComponent(j)*.3;refresh(cur);return{ids,n,faces:face}}
  /* paint lives on points, so a part gets finer the first time you draw on it */
  const painting=()=>tool==='paint'||tool==='erase';
  const fine=()=>{const long=()=>{for(let t=0;t<cur.i.length;t+=3)for(let j=0;j<3;j++){const a=cur.i[t+j]*3,b=cur.i[t+(j+1)%3]*3;if(Math.hypot(cur.p[a]-cur.p[b],cur.p[a+1]-cur.p[b+1],cur.p[a+2]-cur.p[b+2])>.1)return true}return false};
    while(cur.i.length*4<=180000&&long())divide()};
  function dab(hit,later){const R_=+size.value*(painting()?.4:1),s=+power.value,list=near(hit.point,R_);
    if(tool==='paint'||tool==='erase'){const c=new T.Color(tool==='erase'?'#e1e1e1':color.value),sp=+soft.value;for(const{i,w}of list)if(Math.random()>sp*(1-w)){const k=sp?Math.min(1,s*(w+.2)):1;cur.c[i]+=(c.r-cur.c[i])*k;cur.c[i+1]+=(c.g-cur.c[i+1])*k;cur.c[i+2]+=(c.b-cur.c[i+2])*k}}
    else if(tool==='smooth'){const adj=new Map(list.map(x=>[x.i/3,[0,0,0,0]]));for(let t=0;t<cur.i.length;t+=3)for(let j=0;j<3;j++){const a=adj.get(cur.i[t+j]);if(a)for(const o of[1,2]){const v=cur.i[t+(j+o)%3]*3;for(let q=0;q<3;q++)a[q]+=cur.p[v+q];a[3]++}}
      for(const{i,w}of list){const a=adj.get(i/3);if(a[3])for(let j=0;j<3;j++)cur.p[i+j]+=(a[j]/a[3]-cur.p[i+j])*w*s}}
    else{const n=hit.face.normal,k=(tool==='pull'?1:-1)*s*R_*.15;for(const{i,flip,w}of list){cur.p[i]+=n.x*k*w*flip;cur.p[i+1]+=n.y*k*w;cur.p[i+2]+=n.z*k*w}}
    if(!later)refresh(cur)}
  r.domElement.onpointerdown=e=>{ws.focus();r.domElement.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY,mode:'orbit'};if(e.button)return;
    if(an){if(atool!=='look'){stop();down.mode='pose'}return}
    if(tool==='points'&&cur){const q=pointAt(e);if(q.v>=0){if(e.shiftKey)sel.has(q.v)?sel.delete(q.v):sel.add(q.v);else if(!sel.has(q.v))sel=new Set([q.v]);snap();down.mode='drag';down.pr=pairs([...sel]);down.depth=q.depth;render();return}}
    const hit=cast_(e);if(!hit){if(sel.size){sel.clear();render()}return}
    const m=parts.find(m=>m.mesh===hit.object);if(m!==cur){cur=m;sel.clear()}if(tool==='orbit'||tool==='points'){render();return}
    if(tool==='drop'){const c=new T.Color().fromArray(cur.c,hit.face?cur.i[hit.faceIndex*3]*3:0);color.value='#'+c.getHexString();pick('paint');return}
    snap();down.mode=tool;down.depth=hit.distance;if(tool==='grab')down.list=near(hit.point,+size.value);else if(tool==='extrude'){const o=mirror?twin(hit.faceIndex):-1;down.ex=[extrude(hit)];if(o>=0&&!down.ex[0].faces.has(o*3))down.ex.push(extrude({faceIndex:o}))}else if(tool!=='move'){if(painting())fine();dab(hit)}render()};
  r.domElement.onpointermove=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,px=down.x,py=down.y;down.x=e.clientX;down.y=e.clientY;
    if(down.mode==='orbit'){yaw-=dx*.008;pitch=Math.max(-1.4,Math.min(1.4,pitch+dy*.008))}
    else if(down.mode==='pose')return adrag(dx,dy);
    else{const k=2*down.depth*Math.tan(25*Math.PI/180)/box.clientHeight,d=V().setFromMatrixColumn(cm.matrixWorld,0).multiplyScalar(dx*k).addScaledVector(V().setFromMatrixColumn(cm.matrixWorld,1),-dy*k);
      if(axis>=0)for(let j=0;j<3;j++)if(j!==axis)d.setComponent(j,0);
      const shift=(i,w,flip=1)=>{cur.p[i]+=d.x*w*flip;cur.p[i+1]+=d.y*w;cur.p[i+2]+=d.z*w};
      if(down.mode==='move'){for(let i=0;i<cur.p.length;i+=3)shift(i,1);refresh(cur)}
      else if(down.mode==='grab'){for(const{i,w,flip}of down.list)shift(i,w,flip);refresh(cur)}
      else if(down.mode==='drag'){for(const v of sel)shift(v*3,1);reflect(down.pr);refresh(cur)}
      else if(down.mode==='extrude'){const a=-dy*k;for(const x of down.ex)for(const v of x.ids)for(let j=0;j<3;j++)cur.p[v*3+j]+=x.n.getComponent(j)*a;refresh(cur)}
      else if(painting()){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));for(let s=1;s<=n;s++){const hit=cast_({clientX:px+dx*s/n,clientY:py+dy*s/n});if(hit&&hit.object===cur.mesh)dab(hit,true)}refresh(cur)}
      else{const hit=cast_(e);if(hit&&hit.object===cur.mesh)dab(hit)}}
    render()};
  r.domElement.onpointerup=r.domElement.onpointercancel=()=>down=null;
  r.domElement.addEventListener('wheel',e=>{e.preventDefault();far=Math.max(3,Math.min(40,far+e.deltaY*.01));render()},{passive:false});
  let pinch=0;r.domElement.addEventListener('gesturestart',e=>{e.preventDefault();pinch=far});r.domElement.addEventListener('gesturechange',e=>{e.preventDefault();far=Math.max(3,Math.min(40,pinch/e.scale));render()});
  ws.addEventListener('keyup',e=>e.stopPropagation());
  ws.addEventListener('keydown',e=>{e.stopPropagation();if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();const again=e.shiftKey||k==='y';an?ahistory(again?an.redo:an.undo,again?an.undo:an.redo):again?back(redo,undo):back(undo,redo)}else if(an){if(k===' '){e.preventDefault();an.playing?stop():start()}else if(k==='k')make.onclick();else if('xyz'.includes(k)){axis='xyz'.indexOf(k);ab.textContent='Axis: '+k.toUpperCase()}}else if(k==='g')pick('points');else if(k==='e')pick('extrude');else if('xyz'.includes(k)){axis='xyz'.indexOf(k);ab.textContent='Axis: '+k.toUpperCase()}});
  /* ---------- animate: move, turn and scale a finished (published) model with keyframes ---------- */
  let an=null;
  el('style','',document.head,`#ws [hidden]{display:none!important}#ws button:disabled{opacity:.45}#ws .side input[type=number]{flex:1;width:0;min-width:0}#ws .bot input.time{flex:1;width:auto;min-width:160px}#ws .keys{display:flex;flex-wrap:wrap;gap:4px;width:100%;align-items:center}`);
  const aside=el('div','side',null),abot=el('div','bot',null);ws.insertBefore(aside,box);ws.append(abot);aside.hidden=abot.hidden=true;
  const rig=new T.Group();sc.add(rig);
  const animBtn=btn(top,'Animate',()=>an?leave():enter());top.insertBefore(animBtn,stat);
  /* only a published model with no unpublished changes can be animated */
  const chosen=()=>mine.value?findModel(mine.value):null;
  const ready=()=>{animBtn.disabled=!an&&!chosen();animBtn.title=animBtn.disabled?'Finish your model, press Publish, then select it in My models':'Animate the selected model'};
  const group2=t=>{const d=el('div','',aside);el('b','',d,t);return d};
  let ag=group2('Animate tool');const atools={};let atool='look';
  const apick=id=>{atool=id;for(const k in atools)atools[k].classList.toggle('on',k===id)};
  for(const[id,t]of[['look','Look'],['p','Move'],['r','Rotate'],['s','Scale']])atools[id]=btn(ag,t,()=>apick(id));
  const fields={};
  for(const[k,t,step]of[['p','Position X Y Z',.1],['r','Rotation X Y Z (degrees)',5],['s','Scale X Y Z',.1]]){const d=group2(t);fields[k]=[0,1,2].map(j=>{const i=el('input','',d);i.type='number';i.step=step;i.setAttribute('aria-label',t.split(' ')[0]+' '+'XYZ'[j]);
    i.oninput=()=>{const v=parseFloat(i.value);if(!an||!Number.isFinite(v))return;stop();an.pose[k][j]=k==='s'?Math.max(.05,v):v;dirty(i)};return i})}
  ag=group2('Keyframes');
  const make=btn(ag,'Make keyframe',()=>{stop();akeep();const t=an.t,key={t,...copyPose(an.pose)},i=an.a.keys.findIndex(q=>Math.abs(q.t-t)<.005);
    if(i<0)an.a.keys.push(key);else an.a.keys[i]=key;an.a.keys.sort((a,b)=>a.t-b.t);if(asave())say('Keyframe saved at '+t.toFixed(2)+'s.');show()});
  btn(ag,'Delete keyframe',()=>{stop();const i=an.a.keys.findIndex(q=>Math.abs(q.t-an.t)<.005);if(i<0)return say('Pick a keyframe first.');akeep();an.a.keys.splice(i,1);if(asave())say('Keyframe deleted.');seek(an.t)});
  const llen=el('label','',ag,'Length (seconds)'),len=el('input','',llen);len.type='number';len.min=.5;len.max=60;len.step=.5;
  len.onchange=()=>{stop();akeep();const last=an.a.keys.length?an.a.keys[an.a.keys.length-1].t:0;an.a.len=Math.max(.5,last,Math.min(60,parseFloat(len.value)||2));asave();seek(Math.min(an.t,an.a.len))};
  const lloop=el('label','',ag,'Loop'),loopBox=el('input','',lloop);loopBox.type='checkbox';loopBox.onchange=()=>{stop();akeep();an.a.loop=loopBox.checked;asave();seek(an.t)};

  const play=btn(abot,'Play',()=>an.playing?stop():start());
  btn(abot,'◀ Key',()=>jump(-1));btn(abot,'Key ▶',()=>jump(1));
  const time=el('input','time',abot);time.type='range';time.min=0;time.step=.05;time.setAttribute('aria-label','Time');time.oninput=()=>{stop();seek(+time.value)};
  const clock=el('b','',abot),keys_=el('div','keys',abot);

  const apply=()=>{const{p,r:rot,s}=an.pose;rig.position.set(an.c.x+p[0],an.c.y+p[1],an.c.z+p[2]);rig.rotation.set(...rot.map(v=>v*Math.PI/180));rig.scale.set(...s)};
  const readout=skip=>{for(const k in fields)fields[k].forEach((i,j)=>{if(i!==skip)i.value=+an.pose[k][j].toFixed(2)})};
  const dirty=skip=>{apply();readout(skip);say('Press Make keyframe to keep this pose.');render()};
  const show=()=>{apply();readout();len.value=an.a.len;loopBox.checked=an.a.loop;time.max=an.a.len;time.value=an.t;clock.textContent=an.t.toFixed(2)+'s / '+an.a.len+'s';
    keys_.textContent='';el('b','',keys_,'Keyframes:');if(!an.a.keys.length)el('span','',keys_,'none yet');
    for(const q of an.a.keys){const b=btn(keys_,q.t.toFixed(2)+'s',()=>{stop();seek(q.t)});b.classList.toggle('on',Math.abs(q.t-an.t)<.005)}render()};
  const seek=t=>{an.t=+t.toFixed(3);an.pose=poseAt(an.a,an.t);show()};
  const jump=dir=>{stop();const list=an.a.keys.map(q=>q.t),t=dir>0?list.find(x=>x>an.t+.005):[...list].reverse().find(x=>x<an.t-.005);if(t!=null)seek(t)};
  const stop=()=>{if(!an||!an.playing)return;cancelAnimationFrame(an.playing);an.playing=0;play.textContent='Play';an.t=Math.round(an.t*20)/20;seek(Math.min(an.t,an.a.len))};
  const start=()=>{if(!an.a.keys.length)return say('Make a keyframe first.');if(an.t>=an.a.len-.01)an.t=0;play.textContent='Pause';let last=performance.now();
    const tick=now=>{if(!an||!an.playing)return;an.t+=Math.min(.1,(now-last)/1000);last=now;const end=an.t>=an.a.len;if(end)an.t=an.a.loop?an.t%an.a.len:an.a.len;
      if(ws.hidden||(end&&!an.a.loop))return stop();an.pose=poseAt(an.a,an.t);show();an.playing=requestAnimationFrame(tick)};an.playing=requestAnimationFrame(tick)};
  const akeep=()=>{an.undo.push(JSON.stringify(an.a));if(an.undo.length>60)an.undo.shift();an.redo=[]};
  const asave=()=>{const L=lib();if(!L[an.name])return false;L[an.name].anim=an.a;try{store(L);return true}catch(e){say('Model storage is full. The animation was not saved.');return false}};
  const ahistory=(from,to)=>{stop();if(!from.length)return;to.push(JSON.stringify(an.a));an.a=JSON.parse(from.pop());asave();seek(Math.min(an.t,an.a.len))};

  function enter(){const m=chosen();if(!m)return say('Finish your model, press Publish, then select it in My models.');
    if(JSON.stringify(data())!==JSON.stringify(m.parts.map(p=>({p:p.p,i:p.i,c:p.c,f:p.f,lv:p.lv||0}))))return say('You changed this model. Press Publish first.');
    const b=new T.Box3();for(const q of parts)b.expandByObject(q.mesh);const c=b.getCenter(V());
    for(const q of parts){rig.add(q.mesh);q.mesh.position.copy(c).negate()}
    an={name:m.name,c,t:0,playing:0,undo:[],redo:[],a:{len:2,loop:true,keys:[],...JSON.parse(JSON.stringify(m.anim||{}))}};
    side.hidden=bot.hidden=true;aside.hidden=abot.hidden=false;for(const x of[wb,mb_,pb])x.hidden=true;plane.visible=false;sel.clear();down=null;
    animBtn.textContent='Back to modeling';animBtn.classList.add('on');stat.textContent='Animating '+m.name;apick('look');ready();seek(0);say('Pick a time, pose your model, then press Make keyframe.')}
  function leave(){stop();for(const q of parts){sc.add(q.mesh);q.mesh.position.set(0,0,0)}
    an=null;down=null;side.hidden=bot.hidden=false;aside.hidden=abot.hidden=true;for(const x of[wb,mb_,pb])x.hidden=false;
    animBtn.textContent='Animate';animBtn.classList.remove('on');ready();say('');render()}
  function adrag(dx,dy){const p=an.pose;
    if(atool==='p'){const q=2*far*Math.tan(25*Math.PI/180)/box.clientHeight,d=V().setFromMatrixColumn(cm.matrixWorld,0).multiplyScalar(dx*q).addScaledVector(V().setFromMatrixColumn(cm.matrixWorld,1),-dy*q);
      for(let j=0;j<3;j++)if(axis<0||axis===j)p.p[j]+=d.getComponent(j)}
    else if(atool==='r'){if(axis<0){p.r[1]+=dx*.6;p.r[0]+=dy*.6}else p.r[axis]+=(dx-dy)*.6}
    else{const f=Math.exp((dx-dy)*.006);for(let j=0;j<3;j++)if(axis<0||axis===j)p.s[j]=Math.max(.05,Math.min(20,p.s[j]*f))}
    dirty()}

  add(new T.BoxGeometry(2,2,2));undo=[];pick('orbit');ready()}
$('mb').onclick=workshop;

/* ---------- update button ---------- */
const newer=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})>0;
const up=btn(null,'Update',null,'');up.hidden=true;$('run').before(up);
const check=()=>{const base=UPDATE_URL?UPDATE_URL.replace(/\/?$/,'/'):'../';
  fetch(base+'version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(j=>{if(!newer(j.version,VERSION))return;up.hidden=false;up.textContent='Update to '+j.version;
    up.onclick=()=>{if(UPDATE_URL){const win=window.chrome&&chrome.webview,url=base+'downloads/'+(window.CapyAndroid?'XScript-Studio.apk':'XScript-Studio-Windows.zip');
      if(window.CapyAndroid)CapyAndroid.browse(url);else if(win&&window.capyBrowse)capyBrowse(url);else window.open(url,'_blank')}else{const u=new URL(location.href);u.searchParams.set('v',j.version);location.replace(u)}}}).catch(()=>{})};
check();setInterval(check,600000);

mode(false);
})();
