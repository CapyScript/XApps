/* XFiles: send to XScripts (only where the two share storage) */
if(!window.X){const row=document.createElement('div');row.className='r';
const add=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;row.append(b)};
const send=(n,text)=>{try{localStorage.xfToXS=JSON.stringify({name:n,text});say('Sent '+n+' to XScripts')}catch(e){say('Storage is full')}};
add('Send to XScripts',()=>send(name(),$('a').value));
add('Edit XScripts code',()=>{const t=localStorage.getItem('capy');if(t==null)return say('No XScripts code saved yet');if($('a').value&&!confirm('Replace the editor text?'))return;$('n').value='project.xs';$('a').value=t;$('hx').className='';count()});
$('m0').prepend(row)}
