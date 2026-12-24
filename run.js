/* Run / Install the selected file */
(()=>{const b=document.createElement('button');b.textContent='Run / Install';$('acts').prepend(b);
function frame(html){const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:9500;background:#fff;display:flex;flex-direction:column';
const x=document.createElement('button');x.textContent='Close';x.onclick=()=>w.remove();const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.style.cssText='flex:1;border:0';f.srcdoc=html;w.append(x,f);document.body.append(w)}
b.onclick=async()=>{const s=sel;if(!s||s.d)return say('Pick a file first');const ext=s.n.split('.').pop().toLowerCase();
try{if(window.X){if(ext==='apk')say('Android may ask you to allow installs from XFiles');return await DV.open(s.p)}
 if(['html','htm','js','xs'].includes(ext)){const t=new TextDecoder().decode(un(await DV.read(s.p)));
  if(ext==='xs'){localStorage.xfToXS=JSON.stringify({name:s.n,text:t});return say('Sent to XScripts. Open XScripts to run it.')}
  return frame(ext==='js'?'<pre id="o"></pre><script>console.log=(...a)=>o.textContent+=a.join(" ")+"\\n";onerror=m=>console.log(m)<\/script><script>'+t.replace(/<\/script/gi,'<\\/script')+'<\/script>':t)}
 say('Download it, then open it to run or install');await DV.open(s.p)}catch(e){say(e.message)}}})();
