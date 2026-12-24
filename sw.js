/* network first, so updates arrive; saved copy when offline */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  e.respondWith(caches.open('capy-40').then(c=>fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>c.match(e.request,{ignoreSearch:true}))))});
self.addEventListener('install',e=>e.waitUntil(caches.open('capy-40').then(c=>c.addAll(['index.html','skin.css','splash.js','three.min.js','convert.js','vendor/fengari-web.js','vendor/skulpt.min.js','vendor/skulpt-stdlib.js','extras.js','plus.js','edit.js','up.js','android.js','vfx.js','icon.png']))));

/* v3.1 */
