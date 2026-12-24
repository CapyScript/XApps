/* XScripts 3.1 tools + XFiles pairing */
(()=>{const $=i=>document.getElementById(i);if(!$('code'))return;const A=window.CapyAndroid,code=$('code');
const E=(t,p,x)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;p&&p.append(n);return n};
const get=(k,d)=>{try{return JSON.parse(localStorage[k])}catch(e){return d}},set=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const b64=t=>{const u=new TextEncoder().encode(t);let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s)};
const change=t=>{code.value=t;code.dispatchEvent(new Event('input',{bubbles:true}))};
const toast=t=>{const n=E('div',document.body,t);n.style.cssText='position:fixed;bottom:10px;left:10px;z-index:1001;background:#000;color:#fff;padding:8px 12px';setTimeout(()=>n.remove(),2500)};
const ext=()=>({js:'js',py:'py',lua:'lua'}[$('lang')?.value]||'xs');
const load=(n,t)=>{const l={js:'js',py:'py',lua:'lua',xs:'cs',capy:'cs'}[n.split('.').pop().toLowerCase()];if(l&&$('lang')&&$('lang').value!==l){$('lang').value=l;$('lang').onchange&&$('lang').onchange()}change(t)};
const paired=()=>!!get('xsPair',false)&&(!A||A.hasXF());
function toXF(name,text,quiet){if(A){A.xfSave(name,b64(text))}else{const o=get('xf',{});o[name]=b64(text);set('xf',o)}if(!quiet)toast('Saved '+name+' to XFiles')}
function fromXF(done){if(A){const i=E('input');i.type='file';i.onchange=async()=>{const f=i.files[0];if(f)done(f.name,await f.text())};i.click();return}
  const fr=E('iframe',document.body);fr.src='xfiles/index.html?pick';fr.style.cssText='position:fixed;inset:5%;width:90%;height:90%;z-index:999;background:#fff;border:2px solid #000';
  const x=E('button',document.body,'Close XFiles');x.style.cssText='position:fixed;top:0;right:0;z-index:1000';const end=()=>{fr.remove();x.remove();removeEventListener('message',got)};x.onclick=end;
  const got=e=>{if(e.source===fr.contentWindow&&e.data?.xfPick){const p=e.data.xfPick;done(p.name,new TextDecoder().decode(Uint8Array.from(atob(p.data),c=>c.charCodeAt(0))));end()}};addEventListener('message',got)}
const snap=()=>{const h=get('xsHist',[]);if(code.value&&h[0]?.c!==code.value){h.unshift({t:Date.now(),c:code.value});set('xsHist',h.slice(0,20))}};setInterval(snap,30000);
let last='';setInterval(()=>{if(paired()&&get('xsAuto',false)&&code.value!==last){last=code.value;toXF('autosave.'+ext(),last,true)}},60000);
let fps;const meter=()=>{if(fps){clearInterval(fps.i);fps.n.remove();fps=null;return}const n=E('div',document.body);n.style.cssText='position:fixed;right:8px;bottom:8px;z-index:50;background:#000;color:#fff;padding:4px 8px';let f=0;const tick=()=>{f++;fps&&requestAnimationFrame(tick)};
  fps={n,i:setInterval(()=>{n.textContent=f+' fps, '+bodies.length+' parts';f=0},1000)};requestAnimationFrame(tick)};
let wires=[];const showBoxes=()=>{if(wires.length){wires.forEach(w=>w.parent?.remove(w));wires=[];return}
  for(const b of bodies){if(b.sh==='sphere'&&!b.parts)continue;for(const x of XPhys.boxes(b)){const w=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(x.h.x*2,x.h.y*2,x.h.z*2)),new T.LineBasicMaterial({color:0x000000}));w.position.copy(x.c).divide(b.m.scale);w.scale.set(1/b.m.scale.x,1/b.m.scale.y,1/b.m.scale.z);w.raycast=()=>{};b.m.add(w);wires.push(w)}}toast(wires.length+' hitboxes')};
const SN={'Player':'spawn ball hero at 0 2 0 size 1 white\ncontrol hero wasd\ncamera follow hero\n','Floor':'spawn part ground at 0 -0.5 0 size 40x1x40 anchored white\n','Crates':'scatter box crate 25 30\n','Coin rule':'when hero touches coin then\n  add score 1\n  remove coin\nend\n'};
let pane;function panel(){if(pane){pane.remove();pane=null;return}
  pane=E('div',document.body);pane.style.cssText='position:fixed;top:56px;right:8px;width:min(340px,94vw);max-height:80vh;overflow:auto;z-index:900;background:#fff;color:#000;border:1px solid #000;border-top:3px solid #000;padding:8px;display:flex;flex-direction:column;gap:5px';
  pane.addEventListener('keydown',e=>e.stopPropagation());
  const b=(t,f,off)=>{const x=E('button',pane,t);x.className='g';x.disabled=off;x.onclick=f};E('b',pane,'XScripts tools');
  b('Find and replace',()=>{const f=prompt('Find');if(!f)return;const r=prompt('Replace with');if(r===null)return;snap();const p=code.value.split(f);change(p.join(r));toast('Replaced '+(p.length-1))});
  b('History (restore a snapshot)',()=>{snap();const h=get('xsHist',[]);const n=prompt(h.map((x,i)=>(i+1)+'. '+new Date(x.t).toLocaleTimeString()+'  '+x.c.split('\n')[0].slice(0,30)).join('\n')+'\nNumber to restore:');if(h[n-1])change(h[n-1].c)});
  b('Insert snippet',()=>{const k=Object.keys(SN),n=prompt(k.map((x,i)=>(i+1)+'. '+x).join('\n'));if(k[n-1]){snap();code.setRangeText(SN[k[n-1]],code.selectionStart,code.selectionEnd,'end');change(code.value)}});
  b('Comment / uncomment lines',()=>{const t=code.value,s=t.lastIndexOf('\n',code.selectionStart-1)+1;let e=t.indexOf('\n',code.selectionEnd);if(e<0)e=t.length;const m={js:'//',lua:'--'}[ext()]||'#',L=t.slice(s,e).split('\n'),all=L.every(l=>l.startsWith(m));change(t.slice(0,s)+L.map(l=>all?l.slice(m.length).replace(/^ /,''):m+' '+l).join('\n')+t.slice(e))});
  b('Show hitboxes',showBoxes);b('FPS counter',meter);b('Face movement on/off',()=>toast('Face movement '+(XPhys.toggleFace()?'on':'off')));
  const on=paired();E('b',pane,on?'XFiles paired':'XFiles not paired');
  b(on?'Unpair XFiles':'Pair XFiles',()=>{if(!on&&A&&!A.hasXF())return toast('Install XFiles 3.0 first');set('xsPair',!on);panel();panel()});
  b('Upload script from XFiles',()=>fromXF(load));b('Save script to XFiles',()=>{const n=prompt('File name','script.'+ext());if(n)toXF(n.trim(),code.value)},!on);
  b('Auto-save every minute: '+(get('xsAuto',false)?'on':'off'),()=>{set('xsAuto',!get('xsAuto',false));panel();panel()},!on);
  b('Back up everything',()=>{snap();const o={};for(const k of['capy','capy_js','capy_py','capy_lua','xsHist','os_mine','os_notes'])if(localStorage[k]!=null)o[k]=localStorage[k];toXF('xscripts-backup.json',JSON.stringify(o))},!on);
  b('Restore a backup',()=>fromXF((n,t)=>{try{const o=JSON.parse(t);if(!('capy'in o||'xsHist'in o))throw 0;if(!confirm('Replace your scripts with this backup?'))return;for(const k in o)if(/^(capy|capy_js|capy_py|capy_lua|xsHist|os_mine|os_notes)$/.test(k))localStorage[k]=o[k];load('x.xs',o.capy||'')}catch(e){toast('Not an XScripts backup')}}),!on);
  b('Insert an XFiles file here',()=>fromXF((n,t)=>{snap();code.setRangeText(t+'\n',code.selectionStart,code.selectionEnd,'end');change(code.value)}),!on);
  b('Screenshot to XFiles',()=>{ren.render(scene,cam);const d=ren.domElement.toDataURL('image/png').split(',')[1],n='shot-'+Date.now()+'.png';if(A)A.save(n,d);else{const o=get('xf',{});o[n]=d;set('xf',o);toast('Saved '+n+' to XFiles')}},!on);
  b('Close',panel)}
const btn=E('button',null,'XS Tools');btn.className='g';btn.onclick=panel;$('help').before(btn);
})();
