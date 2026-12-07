const CACHE='amr-20261207r';
const SHELL=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./icons/7-icon-192.png','./icons/8-icon-512.png','./icons/10-apple-touch-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
const nocache=r.url.indexOf('platforms.json')>-1;
e.respondWith(fetch(r,{cache:nocache?'no-store':'reload'}).then(res=>{if(!nocache){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c)).catch(()=>{})}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
