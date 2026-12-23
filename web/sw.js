/* Service worker SantriQuest: aplikasi bisa dipasang dan peta tetap terbuka tanpa sinyal (main sendiri).
   Data pemain (/api), masuk (/masuk), dan main bareng (/ws) tidak pernah disimpan di perangkat. */
const VERSI = 'santriquest-3';
const AWAL = ['/', '/peta', '/manifest.webmanifest', '/web/lobi.css', '/web/lobi.js', '/web/kelola.js', '/web/pasang.js', '/web/avatar.js',
  '/web/main-bareng.js', '/web/misi.js', '/web/bangun.js', '/privasi', '/web/ikon/ikon-192.png', '/web/ikon/ikon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(AWAL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/^\/(api|masuk|ws)(\/|$)/.test(url.pathname)) return;
  // Utamakan jaringan supaya selalu terbaru; pakai simpanan hanya saat tidak ada sinyal.
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSI).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => {
    if (r) return r;
    // Halaman pengganti hanya untuk perpindahan halaman. Skrip atau gambar yang tidak tersimpan tidak boleh dijawab dengan HTML.
    if (e.request.mode === 'navigate') return caches.match(url.pathname === '/peta' ? '/peta' : '/').then(page => page || Response.error());
    return Response.error();
  })));
});
