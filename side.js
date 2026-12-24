/* XFiles sidebar and categories */
const KINDS={Images:/\.(png|jpe?g|gif|webp|bmp|svg|heic)$/i,Videos:/\.(mp4|mkv|webm|mov|avi|3gp)$/i,Audio:/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i,Documents:/\.(pdf|docx?|xlsx?|pptx?|txt|md|csv)$/i,Large:/./,Recent:/./};
const nav=document.createElement('nav');document.querySelector('header').after(nav);
let job=0,cat=null,timer;
const mark=t=>[...nav.children].forEach(b=>b.classList.toggle('on',b.textContent===t));
['Files','Downloads','Images','Videos','Audio','Documents','Large','Recent'].forEach(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>go(t);nav.append(b)});
const plainDir=dir;dir=function(){job++;cat=null;return plainDir()};
async function go(t){tab(2);seq++;mark(t);const id=++job;cat=null;
 const root=window.X?X.root():'/';let top=null;try{top=await DV.ls(root)}catch(e){}
 if(!top){await DV.home();return}
 if(t==='Files'){cwd=root;return dir()}
 if(t==='Downloads'){const d=top.find(e=>e[1]&&/^downloads?$/i.test(e[0]));cwd=d?root.replace(/\/$/,'')+'/'+d[0]:root;if(!d)say('No Download folder here');return dir()}
 cat=t;const box=$('dv');box.textContent='Scanning…';$('acts').hidden=true;sel=null;$('path').textContent=t;
 const found=[],queue=[root];let n=0;
 while(queue.length&&n<2000){const p=queue.shift();n++;let l=null;try{l=await DV.ls(p)}catch(e){}if(id!==job)return;
  for(const[name,isDir,size,time]of l||[]){if(name[0]==='.'||name==='node_modules')continue;const full=p.replace(/\/$/,'')+'/'+name;
   if(isDir){if(name!=='Android')queue.push(full)}else if(KINDS[t].test(name))found.push({n:name,p:full,dir:p,size,time})}}
 found.sort((a,b)=>t==='Large'?b.size-a.size:b.time-a.time);const q=$('dq').value.toLowerCase();box.textContent='';
 const show=found.filter(f=>f.n.toLowerCase().includes(q)).slice(0,t==='Recent'||t==='Large'?100:600);
 if(!show.length)box.textContent='Nothing found.';
 for(const f of show){const r=document.createElement('div'),x=document.createElement('button');x.textContent=f.n+'  ('+(f.size/1048576).toFixed(1)+' MB)';x.onclick=()=>{[...box.children].forEach(c=>c.classList.remove('sel'));r.classList.add('sel');cwd=f.dir;sel={n:f.n,d:false,p:f.p};$('acts').hidden=false;say(f.p)};r.append(x);box.append(r)}
 say(show.length+' shown'+(queue.length?' (scan limit reached)':''))}

$('dq').oninput=$('so').onchange=()=>{if(!cat)return dir();clearTimeout(timer);const c=cat;timer=setTimeout(()=>go(c),250)};
['t0','t1','t2'].forEach(i=>$(i).addEventListener('click',()=>{cat=null;mark(i==='t2'?'Files':'')}));

/* file type badges */
const badge=box=>new MutationObserver(()=>{for(const r of box.children){const b=r.firstElementChild;if(!b||r.dataset.k)continue;let n=b.textContent;const d=n.startsWith('📁 ');if(d)b.textContent=n=n.slice(3);const m=n.replace(/  \([\d.]+ MB\)$/,'').match(/\.([a-z0-9]{1,4})$/i);r.dataset.k=d?'DIR':m?m[1].toUpperCase():'FILE'}}).observe(box,{childList:true});
badge($('dv'));badge($('lib'));
