/* Android app only: file saving, and hide the PC-only terminal. */
if(window.CapyAndroid){
  const send=async a=>{const blob=await(await fetch(a.href)).blob(),r=new FileReader();
    r.onload=()=>CapyAndroid.save(a.download||'capyscript.txt',String(r.result).split(',')[1]||'');r.readAsDataURL(blob)};
  const click=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){this.hasAttribute('download')?send(this):click.call(this)};
  document.querySelectorAll('button').forEach(b=>{if(b.textContent==='Terminal'||b.textContent==='Fullscreen')b.hidden=true});
  document.querySelectorAll('.os-icon').forEach(b=>{if(b.textContent.trim()==='Terminal')b.hidden=true});
}
