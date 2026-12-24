/* device file manager: Android bridge, or a folder picked in Edge/Chrome */
let cwd='',sel=null,clip=null,rootH=null;
const DV=window.X?{home:()=>{if(!X.access())return X.ask();cwd=X.root();dir()},ls:p=>{if(!X.access()||!p)return null;const r=X.ls(p);return r?JSON.parse(r):null},top:p=>p===X.root(),
 read:p=>X.read(p),write:(p,d)=>X.write(p,d),mkdir:p=>X.mkdir(p),rm:p=>X.rm(p),cp:(a,b)=>X.cp(a,b),mv:(a,b)=>X.mv(a,b),open:p=>X.open(p),share:p=>X.share(p)}:(()=>{
 const parts=p=>p.split('/').filter(Boolean),dh=async p=>{let h=rootH;for(const n of parts(p))h=await h.getDirectoryHandle(n);return h};
 const par=async p=>{const a=parts(p),n=a.pop();return[await dh(a.join('/')),n]};
 const write=async(p,d)=>{const[h,n]=await par(p),w=await(await h.getFileHandle(n,{create:true})).createWritable();await w.write(un(d));await w.close();return true};
 const read=async p=>{const[h,n]=await par(p),f=await(await h.getFileHandle(n)).getFile();if(f.size>8e6)throw new Error('over 8 MB');return b64(new Uint8Array(await f.arrayBuffer()))};
 const cp=async(a,b)=>{const[h,n]=await par(a);let d;try{d=await h.getDirectoryHandle(n)}catch(e){return write(b,await read(a))}const[bh,bn]=await par(b);await bh.getDirectoryHandle(bn,{create:true});for await(const k of d.keys())await cp(a+'/'+k,b+'/'+k);return true};
 const rm=async p=>{const[h,n]=await par(p);await h.removeEntry(n,{recursive:true});return true};
 return{home:async()=>{if(!window.showDirectoryPicker)return say('Folder access needs Edge or Chrome');try{rootH=await showDirectoryPicker({mode:'readwrite'});cwd='/';dir()}catch(e){}},
  ls:async p=>{if(!rootH)return null;const out=[];for await(const[n,h]of(await dh(p)).entries()){const f=h.kind==='file'?await h.getFile():null;out.push([n,!f,f?f.size:0,f?f.lastModified:0])}return out},
  top:p=>!parts(p).length,read,write,cp,rm,mv:async(a,b)=>{await cp(a,b);return rm(a)},mkdir:async p=>{const[h,n]=await par(p);await h.getDirectoryHandle(n,{create:true});return true},
  open:async p=>down(p.split('/').pop(),await read(p)),share:async p=>down(p.split('/').pop(),await read(p))}})();
const at=n=>cwd.replace(/\/$/,'')+'/'+n,clean=n=>(n||'').trim().replace(/[\\\/]/g,'_').replace(/^\.\.?$/,'');
let seq=0;async function dir(){const id=++seq,box=$('dv');sel=null;$('acts').hidden=true;$('paste').hidden=!clip;let all=null;try{all=await DV.ls(cwd)}catch(e){say(e.message)}if(id!==seq)return;box.textContent='';$('path').textContent=cwd;
 if(!all){box.textContent=window.X?'Tap "Open storage" and allow file access for XFiles.':'Tap "Open storage" and pick a folder.';return}
 const q=$('dq').value.toLowerCase(),k=$('so').value;all.filter(e=>e[0].toLowerCase().includes(q)).sort((a,b)=>b[1]-a[1]||(k==='Size'?b[2]-a[2]:k==='Newest'?b[3]-a[3]:a[0].localeCompare(b[0]))).slice(0,600).forEach(([n,d,s])=>{
  const r=document.createElement('div'),x=document.createElement('button'),m=document.createElement('button');x.textContent=(d?'📁 ':'')+n;m.textContent=d?'⋯':s<1024?s+' B':s<1048576?Math.round(s/1024)+' KB':(s/1048576).toFixed(1)+' MB';
  const pick=()=>{[...box.children].forEach(c=>c.classList.remove('sel'));r.classList.add('sel');sel={n,d,p:at(n)};$('acts').hidden=false;say(n)};
  x.onclick=()=>{if(d){cwd=at(n);$('dq').value='';dir()}else pick()};m.onclick=pick;r.append(x,m);box.append(r)})}
function upDir(){if(!cwd||DV.top(cwd))return;cwd=cwd.slice(0,cwd.lastIndexOf('/'))||'/';dir()}
async function run(f){try{if(await f()===false)say('That did not work');}catch(e){say(e.message)}dir()}
const exists=async n=>(await DV.ls(cwd)).some(e=>e[0]===n);
async function mkdir(){const n=clean(prompt('Folder name'));if(n&&cwd)run(()=>DV.mkdir(at(n)))}
async function putHere(){const n=name();if(!cwd)return say('Open storage first');if(await exists(n)&&!confirm('Overwrite '+n+'?'))return;run(()=>DV.write(at(n),b64(bytes())))}
async function act(k){const s=sel;if(!s)return;if(s.d&&['edit','open','share','lib'].includes(k))return say('That is a folder');
 if(k==='copy'||k==='move'){clip={...s,k};$('paste').hidden=false;return say('Go to a folder and tap Paste here')}
 if(k==='del'){if(confirm('Delete '+s.n+(s.d?' and everything inside it?':'?')))run(()=>DV.rm(s.p));return}
 if(k==='ren'){const n=clean(prompt('New name',s.n));if(n&&n!==s.n){if(await exists(n))return say('That name is taken');run(()=>DV.mv(s.p,at(n)))}return}
 try{if(k==='edit')loaded(s.n,await DV.read(s.p));else if(k==='lib'){IO.put(s.n,await DV.read(s.p));say('Added to library')}else await DV[k](s.p)}catch(e){say(e.message)}}
async function paste(){const c=clip;if(!c)return;const to=at(c.n);if(to===c.p||to.startsWith(c.p+'/'))return say('Cannot paste a folder into itself');if(await exists(c.n))return say(c.n+' is already here');clip=null;run(()=>DV[c.k==='copy'?'cp':'mv'](c.p,to))}
