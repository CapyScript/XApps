/* XFiles safety check: basic rules, not a full antivirus */
(()=>{const OWN='936cd86647408f2913f9954306bb9744e027db47d941edfe1ed03626f2b44f08',box=$('uiset');if(!box||!$('acts'))return;
const off=k=>localStorage[k]==='off';
for(const[k,t]of[['xscan','Virus and malware scanning'],['xdev','Check for unverified developers']]){const l=document.createElement('label');l.style.display='block';l.innerHTML='<input type="checkbox" style="min-height:0"> '+t;const c=l.firstChild;c.checked=!off(k);c.onchange=()=>localStorage[k]=c.checked?'on':'off';box.append(l)}
const trusted=()=>[OWN,...JSON.parse(localStorage.xtrust||'[]')];
async function signer(u){const s=new TextDecoder('latin1').decode(u),end=s.lastIndexOf('APK Sig Block 42');if(end<0)return null;const size=new DataView(u.buffer).getUint32(end-8,true);
 for(let i=Math.max(0,end+8-size);i<end;i++)if(u[i]===48&&u[i+1]===130&&u[i+4]===48&&u[i+5]===130){const h=await crypto.subtle.digest('SHA-256',u.slice(i,i+4+u[i+2]*256+u[i+3]));return[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}return null}
function threats(n,u){const out=[],t=new TextDecoder('latin1').decode(u),ext=n.split('.').pop().toLowerCase(),exe=t.startsWith('MZ')||t.startsWith('\x7fELF');
 if(t.includes('EICAR-STANDARD-ANTIVIRUS-TEST-FILE'))out.push('Antivirus test signature');
 if(exe&&!/^(exe|dll|so|sys|scr|bin)$/.test(ext))out.push('A program disguised as another file type');
 if(/\.(pdf|jpg|png|txt|docx?|mp4)\.(exe|apk|scr|bat|cmd|js|vbs)$/i.test(n))out.push('Misleading double extension');
 if(/^(bat|cmd|ps1|vbs|sh|js|html?)$/.test(ext)&&/(rm\s+-rf\s+[\/~]|format\s+[a-z]:|del\s+\/[sfq].*[a-z]:\\|-enc(odedcommand)?\s+[A-Za-z0-9+\/=]{40}|eval\(atob\(|Invoke-Expression.*DownloadString)/i.test(t))out.push('Dangerous or hidden commands');return out}
const run=$('acts').firstElementChild,go=run.onclick;
async function check(p){const s=p;if(!s||s.d){say('Pick a file first');return false}if(off('xscan')&&off('xdev'))return true;
 let u;say('Scanning…');try{u=un(await DV.read(s.p))}catch(e){return confirm('This file could not be scanned (it may be too large). Continue anyway?')}
 if(!off('xscan')){const f=threats(s.n,u);if(f.length){say('Warning: '+f.join(', '));if(!confirm('Possible threat:\n'+f.join('\n')+'\n\nContinue anyway?'))return false}else say('No known threat patterns found. This does not prove the file is safe.')}
 if(!off('xdev')&&/\.apk$/i.test(s.n)){const id=await signer(u);if(!id||!trusted().includes(id)){if(!confirm('This app is from an unverified developer. Continue?'))return false;if(id&&confirm('Always trust this developer?'))localStorage.xtrust=JSON.stringify([...JSON.parse(localStorage.xtrust||'[]'),id])}}return true}
run.onclick=async()=>{if(await check(sel))go()};
const b=document.createElement('button');b.textContent='Scan';b.onclick=()=>check(sel);run.after(b)})();
