const V='crayon-ca9346e1',F=['./','style-17f4a483.css','app-fde321de.js','pics-5f2df084.js','pixel-ec8ca0c8.js','manifest.webmanifest','baloo-600.woff2','baloo-800.woff2','voice.mp3','music.mp3','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('crayon-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>x.ok?x:Promise.reject()).catch(()=>caches.match('./')));return}
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true})).then(m=>m||fetch(r)))});
