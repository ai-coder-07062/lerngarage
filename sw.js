// Bei jeder Änderung am Spiel die Version erhöhen, sonst bleibt der alte Stand auf dem Gerät.
const V='zahlenstrasse-2.11.0';
const D=['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'kern/kern.css', 'faecher/deutsch.css', 'faecher/englisch.css', 'faecher/mathe.css', 'ton/liste.js', 'kern/kern.js', 'kern/garage.js', 'kern/duell.js', 'faecher/mathe.js', 'faecher/deutsch.js', 'faecher/englisch.js'];
// Aufnahmen: der Name enthält eine Prüfsumme, unveränderte Dateien kommen aus dem alten Speicher statt aus dem Netz
const T=['ton/de-67ffaf54.bin', 'ton/en-2ac08186.bin'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(D.map(d=>new Request(d,{cache:'reload'})));for(const t of T){const r=await caches.match(t)||await fetch(t);if(!r.ok)throw Error(t);await c.put(t,r)}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zahlenstrasse-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin||e.request.url.startsWith(self.registration.scope+'woerter/'))return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
