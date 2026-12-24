/* Studio 2.3: better movement physics, reflections and glow, rounder UI */
(()=>{
const $=i=>document.getElementById(i);
const css=document.createElement('style');css.textContent=`
html body :is(header button,header select,#bar button,#bar select,#modes button,#tools button,#tools span,#ws button,#ws input,#ws select,#snd button,#snd input,#bpal button,.blk,#pal button,.brow input,.brow select,#snd>div,#previewPane,#cmdPane){border-radius:0!important}
header{box-shadow:0 2px 10px #0000001a;position:relative;z-index:2}#run::before{content:"▶ "}
#bar{background:var(--bg)}#tools{background:color-mix(in srgb,var(--pn),transparent 25%);padding:4px;border-radius:0!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#tools button{box-shadow:none}@media(min-width:761px){header{column-gap:4px}html body header button{padding:7px 4px}html body header select{max-width:120px}}#code{tab-size:2}`;document.head.append(css);

/* physics: moving platforms carry riders; jumps forgive a slightly early or late press */
let pressed=-9;
const pre0=preStep;preStep=dt=>{const before=new Map();for(const b of bodies)if(b.st&&(b.an.length||b.tw))before.set(b,b.p.clone());
  for(const b of bodies)if(b.ctl&&!b.st){if(b.gr){b.ground=animT;if(b.v.y<=.5)b.jumped=false}
    if(animT-pressed<.12&&animT-(b.ground??-9)<.1&&!b.jumped&&b.v.y<=.5){b.v.y=b.ctl.j??9;b.jumped=true;b.gr=false;pressed=-9}}
  pre0(dt);
  for(const[b,p]of before){b.v.subVectors(b.p,p).divideScalar(dt);if(b.v.length()>40)b.v.set(0,0,0);b.carry=true}
  for(const b of bodies)if(b.carry&&!before.has(b)){b.v.set(0,0,0);b.carry=false}};
const press0=pressKey;pressKey=k=>{const fresh=!keys[k];if(fresh&&k==='space'){pressed=animT;for(const b of bodies)if(b.ctl&&b.gr&&!b.st){b.jumped=true;pressed=-9}}press0(k)};

/* graphics: shiny things reflect the sky, glowing things get a halo */
const env=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);
  g.addColorStop(0,'#7fb2ee');g.addColorStop(.5,'#f4f8ff');g.addColorStop(.55,'#9a938a');g.addColorStop(1,'#4a4642');x.fillStyle=g;x.fillRect(0,0,256,128);x.fillStyle='#fff';x.beginPath();x.arc(70,30,12,0,7);x.fill();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;return t})();
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
ren.setPixelRatio(Math.min(devicePixelRatio||1,2.5));
(function tick(){requestAnimationFrame(tick);for(const b of bodies){const m=b.m.material;if(!m||!m.isMeshStandardMaterial)continue;
  if(!m.envMap){m.envMap=env;m.needsUpdate=true}m.envMapIntensity=m.metalness>.3?1:.2;
  const glows=m.emissiveIntensity>0&&(m.emissive.r+m.emissive.g+m.emissive.b)>.05;
  if(glows&&!b.halo){b.halo=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));b.halo.raycast=()=>{};b.m.add(b.halo)}
  if(b.halo){b.halo.visible=glows;if(glows){b.halo.material.color.copy(m.emissive);b.halo.scale.setScalar(Math.min(14,Math.max(b.h.x,b.h.y,b.h.z)*4))}}}})();
/* picking a template while editing returns to play mode */
$('tpl').addEventListener('change',()=>{if(TS===0)document.querySelector('#tools button:nth-child(5)').click()});
})();
