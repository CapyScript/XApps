const $=i=>document.getElementById(i),enc=new TextEncoder(),PICK=/pick/.test(location.search);
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const lib=()=>{try{return JSON.parse(localStorage.xf||'{}')}catch(e){return{}}},store=o=>{try{localStorage.xf=JSON.stringify(o);return true}catch(e){say('Storage is full')}};
const down=(n,d)=>{const l=document.createElement('a');l.href='data:application/octet-stream;base64,'+d;l.download=n;document.body.append(l);l.click();l.remove()};
const IO=window.X?{list:()=>JSON.parse(X.list()),get:n=>X.get(n),put:(n,d)=>X.put(n,d),del:n=>X.del(n),exp:(n,d)=>X.export(n,d),imp:()=>X.imp(),pick:n=>X.pick(n),picking:()=>X.picking()}:
{list:()=>Object.keys(lib()),get:n=>lib()[n],put:(n,d)=>{const o=lib();o[n]=d;return store(o)},del:n=>{const o=lib();delete o[n];store(o)},exp:down,
 imp:()=>{const i=document.createElement('input');i.type='file';i.onchange=async()=>{const f=i.files[0];if(f)loaded(f.name,b64(new Uint8Array(await f.arrayBuffer())))};i.click()},
 pick:n=>parent.postMessage({xfPick:{name:n,data:lib()[n]}},'*'),picking:()=>PICK};
function say(t){$('s').textContent=t}
const name=()=>$('n').value.trim().replace(/[\\\/:*?"<>|]/g,'_').replace(/^\.+/,'')||'untitled.txt';
function count(){const t=$('a').value;say(t.length+' chars, '+t.split('\n').length+' lines, '+(t.trim()?t.trim().split(/\s+/).length:0)+' words');try{localStorage.xfd=JSON.stringify([$('n').value,t,$('hx').className])}catch(e){}}
function bytes(){const t=$('a').value;if(!$('hx').classList.contains('on'))return enc.encode(t);const h=t.replace(/\s/g,'');if(h.length%2||/[^0-9a-f]/i.test(h)){alert('Hex needs pairs of 0-9 and A-F.');throw 0}return Uint8Array.from(h.match(/../g)||[],p=>parseInt(p,16))}
function loaded(n,d){const u=un(d);let t,hex=false;try{t=new TextDecoder('utf-8',{fatal:true}).decode(u);if(t.includes('\0'))throw 0}catch(e){hex=true;t=Array.from(u,b=>b.toString(16).padStart(2,'0')).join(' ')}
 $('n').value=n;$('a').value=t;$('hx').classList.toggle('on',hex);show(false);count()}
function keep(){if(IO.put(name(),b64(bytes()))!==false)say('Saved '+name()+' to library')}
function out(){IO.exp(name(),b64(bytes()))}
function neu(){if($('a').value&&!confirm('Clear the editor?'))return;$('a').value='';$('n').value='untitled.txt';$('hx').className='';count()}
const T={'page.html':'<h1>Hello</h1>\n<p>My page</p>','game.xs':'spawn part ground at 0 -0.5 0 size 40x1x40 anchored white\nscatter box crate 25 30','script.lua':'print("Hello")','run.bat':'@echo off\necho Hello\npause','data.json':'{\n  "name": "value"\n}'};
function tpl(v){$('tp').value='';if(!v||($('a').value&&!confirm('Replace the text with the template?')))return;$('a').value=T[v];$('n').value=v;$('hx').className='';count()}
function find(){const a=$('a'),f=$('f').value;if(!f)return;let i=a.value.indexOf(f,a.selectionEnd);if(i<0)i=a.value.indexOf(f);if(i<0)return say('Not found');a.focus();a.setSelectionRange(i,i+f.length)}
function repl(){const f=$('f').value;if(!f)return;const p=$('a').value.split(f);$('a').value=p.join($('rp').value);say('Replaced '+(p.length-1))}
function size(d){const s=Math.max(10,Math.min(30,(+localStorage.xfs||14)+d));localStorage.xfs=s;document.body.style.setProperty('--fs',s+'px')}
function tab(i){[0,1,2].forEach(k=>{$("m"+k).hidden=k!==i;$("t"+k).classList.toggle("on",k===i)});if(i===1)list();if(i===2)dir()}
const show=l=>tab(l?1:0);
function fmt(){try{$("a").value=JSON.stringify(JSON.parse($("a").value),null,2);count()}catch(e){say("Not valid JSON")}}
function list(){const box=$('lib'),q=$('q').value.toLowerCase();box.textContent='';
 const all=IO.list().filter(n=>n.toLowerCase().includes(q)).sort();if(!all.length)box.textContent='No files yet. Save one from the editor.';
 for(const n of all){const r=document.createElement('div');box.append(r);const btn=(t,f)=>{const x=document.createElement('button');x.textContent=t;x.onclick=f;r.append(x)};
  btn(n,()=>IO.picking()?IO.pick(n):loaded(n,IO.get(n)));
  if(IO.picking())continue;
  btn('Rename',()=>{const m=(prompt('New name',n)||'').replace(/[\\\/]/g,'_');if(m&&m!==n&&(!IO.list().includes(m)||confirm('Overwrite '+m+'?'))){IO.put(m,IO.get(n));IO.del(n);list()}});
  btn('Copy',()=>{IO.put('copy of '+n,IO.get(n));list()});
  btn('Export',()=>IO.exp(n,IO.get(n)));
  btn('✕',()=>{if(confirm('Delete '+n+'?')){IO.del(n);list()}})}}
const C=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc=u=>{let c=-1;for(const b of u)c=C[(c^b)&255]^(c>>>8);return(c^-1)>>>0};
const join=a=>{const r=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let o=0;for(const x of a){r.set(x,o);o+=x.length}return r};
const le=(...p)=>{const r=[];for(const[v,n]of p)for(let i=0;i<n;i++)r.push(v>>>(8*i)&255);return Uint8Array.from(r)};
function zip(files){const body=[],dir=[];let off=0;for(const[n,d]of Object.entries(files)){const nm=enc.encode(n),c=crc(d),head=[[20,2],[0,2],[0,2],[0,2],[33,2],[c,4],[d.length,4],[d.length,4],[nm.length,2],[0,2]];
  const l=join([le([0x04034b50,4],...head),nm,d]);body.push(l);dir.push(join([le([0x02014b50,4],[20,2],...head,[0,2],[0,2],[0,2],[0,4],[off,4]),nm]));off+=l.length}
 const cd=join(dir);return join([...body,cd,le([0x06054b50,4],[0,4],[dir.length,2],[dir.length,2],[cd.length,4],[off,4],[0,2])])}
const sha=async u=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',u)));
function patch(d,from,to){const w=s=>Uint8Array.from([...s].flatMap(c=>[c.charCodeAt(0)&255,c.charCodeAt(0)>>8])),f=w(from),t=w(to);
 for(let i=0;i<=d.length-f.length;i++)if(f.every((b,j)=>d[i+j]===b))d.set(t,i)}
async function apk(title,html){const files={};for(const[n,d]of Object.entries(TPL.files))files[n]=un(d);
 const h=un(await sha(enc.encode(title))),id=Array.from(h.slice(0,10),b=>String.fromCharCode(97+b%26)).join('');
 patch(files['AndroidManifest.xml'],'com.xfiles.made.aaaaaaaaaa','com.xfiles.made.'+id);patch(files['AndroidManifest.xml'],'AppNameAppNameAppNameApp',title.slice(0,24).padEnd(24));
 files['assets/index.html']=enc.encode(html);let mf='Manifest-Version: 1.0\r\n\r\n',ent='';
 for(const n in files){const s=`Name: ${n}\r\nSHA-256-Digest: ${await sha(files[n])}\r\n\r\n`;mf+=s;ent+=`Name: ${n}\r\nSHA-256-Digest: ${await sha(enc.encode(s))}\r\n\r\n`}
 const sf=enc.encode(`Signature-Version: 1.0\r\nSHA-256-Digest-Manifest: ${await sha(enc.encode(mf))}\r\n\r\n${ent}`);
 const key=await crypto.subtle.importKey('pkcs8',un(TPL.key),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const sig=new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,sf)),block=un(TPL.block);block.set(sig,block.length-sig.length);
 Object.assign(files,{'META-INF/MANIFEST.MF':enc.encode(mf),'META-INF/CERT.SF':sf,'META-INF/CERT.RSA':block});return zip(files)}
function exe(title,text){const p=enc.encode(title+'\0'+text.replace(/\r/g,'').replace(/\n/g,'\r\n'));return join([un(TPL.stub),p,le([p.length,4]),enc.encode('XFEX')])}
async function make(k){try{const base=name().replace(/\.[^.]*$/,''),t=$('a').value;let d;
 if(k==='exe')d=exe(base,t);else{const h=/<\w+[^>]*>/.test(t)?t:'<pre style="white-space:pre-wrap">'+t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre>';d=await apk(base,'<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+h)}
 IO.exp(base+'.'+k,b64(d))}catch(e){say('Could not make '+k.toUpperCase()+': '+e.message)}}
try{const d=JSON.parse(localStorage.xfd);$('n').value=d[0];$('a').value=d[1];$('hx').className=d[2]}catch(e){}
$('a').oninput=$('n').oninput=count;count();size(0);if(IO.picking())show(true);
