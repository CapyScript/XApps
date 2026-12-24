/* Reviews. With SHARED_URL empty, reviews are saved only on the visitor's own device.
   To share them, set a URL that returns a JSON list on GET and accepts one review on POST.
   That server must run isBad() too: a browser-only filter can be bypassed. */
const SHARED_URL='';
const BAD=['fuck\\w*','shit\\w*','bitch\\w*','asshole','ass','dick','dickhead','cunt\\w*','pussy','porn\\w*','sex','sexy','nude\\w*','penis','vagina','boobs?','whore','slut','bastard','retard\\w*','kys','kill (yo)?urself','i hate you','stfu','wtf'];
/* each letter may repeat (fuuuck), but doubled letters stay required (so "as" is not "ass") */
const BADRE=new RegExp('\\b('+BAD.map(w=>w.replace(/\\\w|[a-z](?![?*])/g,m=>m[0]==='\\'?m:m+'+')).join('|')+')\\b');
function isBad(text){
  let t=text.toLowerCase().replace(/[@4]/g,'a').replace(/[$5]/g,'s').replace(/0/g,'o').replace(/[1!](?=[a-z])/g,'i').replace(/3/g,'e').replace(/7/g,'t').replace(/[^a-z]+/g,' ');
  t=t.replace(/\b(?:[a-z] ){2,}[a-z]\b/g,m=>m.replace(/ /g,''));
  return BADRE.test(t)||/https?:|www\.|\S+@\S+\.\w|\d{3}\D?\d{3}\D?\d{4}/i.test(text)}
if(typeof document!=='undefined'){
  const $=i=>document.getElementById(i),stars=(el,n)=>{el.style.setProperty('--f',n*10+'%');el.setAttribute('aria-label',n/2+' out of 5 stars')};
  let list=[];try{list=JSON.parse(localStorage.getItem('capyReviews'))||[]}catch(e){}
  const draw=()=>{$('rvList').textContent='';for(const r of list.slice(0,50)){if(isBad(r.name+' '+r.text))continue;
    const d=document.createElement('article'),s=document.createElement('span'),b=document.createElement('b'),p=document.createElement('p');
    s.className='stars';stars(s,Math.max(0,Math.min(10,+r.score||0)));b.textContent=' '+r.name;p.textContent=r.text;d.append(s,b,p);$('rvList').append(d)}
    if(!$('rvList').children.length)$('rvList').textContent='No reviews yet. Write the first one.'};
  const pick=()=>{const n=+$('rvScore').value;stars($('rvStars'),n);$('rvNum').textContent=n/2+' / 5'};
  $('rvScore').oninput=pick;pick();draw();
  if(SHARED_URL)fetch(SHARED_URL).then(r=>r.json()).then(j=>{list=j;draw()}).catch(()=>$('rvMsg').textContent="Couldn't load reviews. Refresh to try again.");
  else $('rvWhere').textContent='Reviews are saved on this device only.';
  $('rvPost').onclick=async()=>{const r={name:$('rvName').value.trim()||'Anonymous',text:$('rvText').value.trim(),score:+$('rvScore').value},say=t=>$('rvMsg').textContent=t;
    if(!r.text)return say('Write something first.');
    if(isBad(r.name+' '+r.text))return say('Not posted: this looks inappropriate. Remove any rude words, links, emails or phone numbers and try again.');
    try{if(SHARED_URL){const res=await fetch(SHARED_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(r)});if(!res.ok)throw 0}
      list.unshift(r);if(!SHARED_URL)localStorage.setItem('capyReviews',JSON.stringify(list.slice(0,50)))}catch(e){return say("Couldn't save your review. Try again.")}
    $('rvText').value='';say('Review posted.');draw()};
}
if(typeof module!=='undefined')module.exports=isBad;
