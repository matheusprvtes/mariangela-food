/* Mariangela Food — service worker
   Guarda os arquivos do app para abrir rápido e funcionar sem internet.
   Ao publicar uma nova versão, aumente o número em CACHE. */
const CACHE = 'mf-app-v1';
const CORE = [
    './', 'index.html', 'manifest.webmanifest',
    'css/app.css',
    'js/data.js', 'js/store.js', 'js/ui.js', 'js/screens-shop.js', 'js/screens-account.js', 'js/app.js',
    'fonts/plus-jakarta-sans-latin.woff2', 'fonts/inter-latin.woff2',
    'img/food-m.png', 'img/food-pattern.svg', 'img/food-band.svg',
    'img/icons/icon-192.png'
];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
    // HTML: rede primeiro (pega versão nova), cache se offline
    if (req.mode === 'navigate') {
        e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); return r; }).catch(() => caches.match('index.html')));
        return;
    }
    // Demais arquivos: cache primeiro, atualiza em segundo plano
    e.respondWith(caches.match(req).then(hit => {
        const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => hit);
        return hit || net;
    }));
});
