// Bei jeder Änderung am Spiel die Version erhöhen, sonst bleibt der alte Stand auf dem Gerät.
const V='zahlenstrasse-2.5.0';
const D=['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'kern/kern.css', 'faecher/deutsch.css', 'faecher/englisch.css', 'kern/kern.js', 'kern/garage.js', 'kern/duell.js', 'faecher/mathe.js', 'faecher/deutsch.js', 'faecher/englisch.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(D.map(d=>new Request(d,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zahlenstrasse-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin||e.request.url.startsWith(self.registration.scope+'woerter/'))return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
