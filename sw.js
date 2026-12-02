const CACHE = 'bridge-mc-shell-v1.1';
const SHELL = ['./index.html','./app.js','./styles.css','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(url => new Request(url, {cache: "reload"})))) .then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('bridge-mc-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
 const u = new URL(e.request.url);
 if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.endsWith('/bridge.json')) return;
 if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('./index.html'))); return; }
 if (SHELL.some(p => new URL(p,self.location.href).href === u.href)) e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
