/* XScripts 3.1: box hitboxes (max 6 per model, 3 contacts) and face-where-you-move */
(()=>{if(typeof collide!=='function')return;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),AX=['x','y','z'];
const tilted=b=>AX.some(k=>Math.abs(Math.sin(2*b.m.rotation[k]))>.02)||(b.ctl&&b.sh!=='sphere');
const complex=b=>!b.field&&(!!b.parts||!!b.cap||/^(cylinder|cone|pyramid|torus|disc)$/.test(b.sh)||(b.sh==='box'&&tilted(b)));
function split(items){ /* items: [min,max] pairs; greedy split, at most 6 boxes */
  const bound=l=>{const x=new T.Box3();for(const[a,c]of l){x.expandByPoint(a);x.expandByPoint(c)}return x};
  const vol=x=>{const s=x.getSize(V());return Math.max(s.x,.05)*Math.max(s.y,.05)*Math.max(s.z,.05)};
  const out=[{l:items,v:vol(bound(items))}],total=out[0].v;
  while(out.length<6){let best=null;
    out.forEach((g,i)=>{if(g.l.length<2)return;const bb=bound(g.l);for(const k of AX)for(const f of[.25,.5,.75]){const cut=bb.min[k]+(bb.max[k]-bb.min[k])*f,L=[],R=[];
      for(const it of g.l)((it[0][k]+it[1][k])/2<cut?L:R).push(it);if(!L.length||!R.length)continue;
      const lv=vol(bound(L)),rv=vol(bound(R)),gain=g.v-lv-rv;if(!best||gain>best.gain)best={i,gain,L:{l:L,v:lv},R:{l:R,v:rv}}}});
    if(!best)break;out.splice(best.i,1,best.L,best.R)}
  const sum=out.reduce((t,g)=>t+vol(bound(g.l)),0);if(sum>total*.95)return[{c:bound(items).getCenter(V()),h:bound(items).getSize(V()).multiplyScalar(.5)}];
  return out.map(g=>{const x=bound(g.l);return{c:x.getCenter(V()),h:x.getSize(V()).multiplyScalar(.5)}})}
function local(b){const s=b.m.scale,key=[s.x,s.y,s.z,b.parts?b.parts.length:0].join();if(b.hbk===key)return b.hb;b.hbk=key;const items=[];
  if(b.parts)for(const p of b.parts){const c=p.off.clone().multiply(s),h=p.h.clone().multiply(s);items.push([c.clone().sub(h),c.clone().add(h)])}
  else if(b.sh==='box'&&!b.cap){const g=b.m.geometry;g.computeBoundingBox();const h=g.boundingBox.getSize(V()).multiply(s).multiplyScalar(.5);return b.hb=[{c:V(),h}]}
  else{const add=(pos,idx)=>{const n=idx?idx.length:pos.length/3;for(let i=0;i+2<n;i+=3){const x=new T.Box3();for(let j=0;j<3;j++){const k=(idx?idx[i+j]:i+j)*3;x.expandByPoint(V(pos[k],pos[k+1],pos[k+2]).multiply(s))}items.push([x.min,x.max])}};
    if(b.cap)b.cap.forEach(p=>add(p.p,p.i));else{const g=b.m.geometry;add(g.attributes.position.array,g.index&&g.index.array)}}
  return b.hb=split(items)}
function boxes(b){
  if(b.sh==='sphere'&&!b.parts&&!b.cap)return[{c:b.p,r:b.h.x}];
  const q=complex(b)?b.m.quaternion:new T.Quaternion(),ax=[V(1,0,0),V(0,1,0),V(0,0,1)].map(v=>v.applyQuaternion(q));
  if(!complex(b))return[{c:b.p,h:b.h,ax}];
  return local(b).map(x=>({c:x.c.clone().applyQuaternion(q).add(b.p),h:x.h,ax}))}
function touch(A,B){
  if(A.r!=null&&B.r!=null){const n=A.c.clone().sub(B.c),d=n.length();return{pen:A.r+B.r-d,n:d?n.divideScalar(d):V(0,1,0)}}
  if(A.r!=null||B.r!=null){const S=A.r!=null?A:B,X=S===A?B:A,d=S.c.clone().sub(X.c),l=X.ax.map(a=>d.dot(a)),h=[X.h.x,X.h.y,X.h.z],cl=l.map((v,i)=>Math.max(-h[i],Math.min(h[i],v))),n=V();
    l.forEach((v,i)=>n.addScaledVector(X.ax[i],v-cl[i]));let dist=n.length(),pen;
    if(dist>1e-6){pen=S.r-dist;n.divideScalar(dist)}else{const g=l.map((v,i)=>h[i]-Math.abs(v)),i=g.indexOf(Math.min(...g));n.copy(X.ax[i]).multiplyScalar(Math.sign(l[i])||1);pen=S.r+g[i]}
    return{pen,n:S===A?n:n.negate()}}
  const d=A.c.clone().sub(B.c),axes=[...A.ax,...B.ax];for(const a of A.ax)for(const c of B.ax){const x=a.clone().cross(c);if(x.lengthSq()>1e-4)axes.push(x.normalize())}
  const ext=(X,a)=>X.h.x*Math.abs(X.ax[0].dot(a))+X.h.y*Math.abs(X.ax[1].dot(a))+X.h.z*Math.abs(X.ax[2].dot(a));let pen=1e9,n;
  for(const a of axes){const o=ext(A,a)+ext(B,a)-Math.abs(d.dot(a));if(o<-.02)return null;if(o<pen){pen=o;n=d.dot(a)<0?a.clone().negate():a.clone()}}
  return{pen,n}}
const old=collide;
collide=(a,b)=>{if(a.field||b.field||(!complex(a)&&!complex(b)))return old(a,b);
  const found=[];for(const A of boxes(a))for(const B of boxes(b)){const c=touch(A,B);if(c&&c.pen>-.02)found.push(c)}
  if(!found.length)return false;if((a.st&&b.st)||a.g||b.g)return true;
  found.sort((x,y)=>y.pen-x.pen);const used=[];
  for(const c of found){if(c.pen<=0||used.length>=3)break;if(used.some(n=>n.dot(c.n)>.9))continue;used.push(c.n);resN(a,b,c.n,c.pen)}return true};
/* right mouse or two fingers = face the camera, otherwise face the way you move */
let rmb=false,two=false,on=true;const view=$('view');
view.addEventListener('pointerdown',e=>{if(e.button===2)rmb=true});addEventListener('pointerup',e=>{if(e.button===2)rmb=false});addEventListener('blur',()=>{rmb=two=false});
view.addEventListener('contextmenu',e=>e.preventDefault());
for(const t of['touchstart','touchend','touchcancel'])view.addEventListener(t,e=>two=e.targetTouches.length>1,{passive:true});
const step0=preStep,up=V(0,1,0),q=new T.Quaternion();
preStep=dt=>{step0(dt);for(const b of bodies){
  if(on&&!b.st&&(b.ctl||b.fl)){const aim=b.ctl&&(rmb||two),sp=Math.hypot(b.v.x,b.v.z);
    if(aim||sp>.6){const to=aim?az+Math.PI:Math.atan2(b.v.x,b.v.z);if(b.yaw==null)b.yaw=new T.Euler().setFromQuaternion(b.m.quaternion,'YXZ').y;
      b.yaw+=Math.atan2(Math.sin(to-b.yaw),Math.cos(to-b.yaw))*Math.min(1,14*dt)}
    if(b.yaw!=null)b.m.quaternion.setFromAxisAngle(up,b.yaw)}
  if(complex(b)&&!b.field){const e=new T.Matrix4().makeRotationFromQuaternion(b.m.quaternion).elements,h=V();
    for(const x of local(b)){const c=x.c.clone().applyQuaternion(b.m.quaternion);
      AX.forEach((k,r)=>h[k]=Math.max(h[k],Math.abs(c[k])+Math.abs(e[r])*x.h.x+Math.abs(e[4+r])*x.h.y+Math.abs(e[8+r])*x.h.z))}b.h.copy(h)}}};
window.XPhys={boxes:local,toggleFace:()=>on=!on};
})();
