/* XScripts + XFiles pairing extras */
(()=>{const $=i=>document.getElementById(i),code=$('code');if(!code)return;
const lib=()=>{try{return JSON.parse(localStorage.xf||'{}')}catch(e){return{}}};
const enc=t=>{let s='';for(const b of new TextEncoder().encode(t))s+=String.fromCharCode(b);return btoa(s)};
const dec=d=>new TextDecoder().decode(Uint8Array.from(atob(d),c=>c.charCodeAt(0)));
const save=(n,t)=>{const o=lib();if(o[n]&&!confirm('Overwrite '+n+'?'))return;o[n]=enc(t);try{localStorage.xf=JSON.stringify(o);alert('Saved '+n+' to XFiles')}catch(e){alert('XFiles storage is full')}};
const pick=()=>{const all=Object.keys(lib()).sort();if(!all.length){alert('The XFiles library is empty.');return}const n=prompt('Type a file name:\n'+all.join('\n'),all[0]);return n&&lib()[n]?n:null};
const load=t=>{code.value=t;if(typeof go==='function')go()};
const acts={
 'Run an XFiles script':()=>{const n=pick();if(n)load(dec(lib()[n]))},
 'Combine with an XFiles script':()=>{const n=pick();if(n)code.value+='\n'+dec(lib()[n])},
 'Save selection to XFiles':()=>{const t=code.value.slice(code.selectionStart,code.selectionEnd);if(!t)return alert('Select some code first.');const n=prompt('Name','snippet.xs');if(n)save(n,t)},
 'Save output log to XFiles':()=>save('log.txt',$('log')?$('log').innerText:''),
 'Compare with an XFiles file':()=>{const n=pick();if(!n)return;const a=code.value.split('\n'),b=dec(lib()[n]).split('\n'),d=[];for(let i=0;i<Math.max(a.length,b.length);i++)if(a[i]!==b[i])d.push(i+1);alert(d.length?'Different lines: '+d.slice(0,40).join(', '):'They match.')}};
const btn=document.createElement('button'),menu=document.createElement('div');btn.textContent='XF+';
btn.style.cssText='position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:50;background:#0e0e0e;color:#fff;border:2px solid #fff;padding:8px 12px';
menu.style.cssText='position:fixed;left:8px;bottom:56px;z-index:50;background:#fff;border:2px solid #0e0e0e;display:none;flex-direction:column';
for(const[t,f]of Object.entries(acts)){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{menu.style.display='none';f()};menu.append(b)}
btn.onclick=()=>menu.style.display=menu.style.display==='none'?'flex':'none';document.body.append(menu,btn);
function inbox(){let m;try{m=JSON.parse(localStorage.xfToXS)}catch(e){return}if(!m)return;localStorage.removeItem('xfToXS');if(confirm('Open '+m.name+' from XFiles? This replaces your code.'))load(m.text)}
addEventListener('storage',e=>{if(e.key==='xfToXS')inbox()});addEventListener('focus',inbox);setTimeout(inbox,6000)})();
