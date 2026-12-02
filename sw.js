
const CACHE='my-compass-shell-v10';
const BASE=new URL('./',self.location.href);
const paths=['./','./index.html','./compass-plus.css?v=10','./compass-plus.js?v=10','./manifest.webmanifest?v=3','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const urls=paths.map(p=>new URL(p,BASE).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-compass-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match(new URL('./index.html',BASE).href).then(v=>v||Response.error())));return}if(urls.includes(u.href))e.respondWith(fetch(r).catch(()=>caches.match(r).then(v=>v||Response.error())))});
