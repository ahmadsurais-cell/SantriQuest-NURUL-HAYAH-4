/* Service worker SantriQuest: aplikasi bisa dipasang, dan peta yang sedang dimainkan tetap terbuka tanpa sinyal (tanpa main bareng).
   Membuka game selalu dimulai dari layar Masuk dengan Carios, juga tanpa sinyal (lihat CLAUDE.md).
   Data pemain (/api), masuk (/masuk), dan main bareng (/ws) tidak pernah disimpan di perangkat. */
const VERSI = 'santriquest-20';
const AWAL = ['/', '/lobi', '/peta', '/manifest.webmanifest', '/web/lobi.css', '/web/lobi.js', '/web/kelola.js', '/web/pasang.js', '/web/kembali.js', '/web/kembali.html', '/web/avatar.js',
  '/web/main-bareng.js', '/web/misi.js', '/web/bangun.js', '/web/gulungan.js', '/web/tangga.js', '/web/pondok.js', '/web/kegiatan.js', '/web/suara.js', '/web/mushaf.js', '/privasi', '/web/ikon/ikon-192.png', '/web/ikon/ikon-512.png'];
/** Yang boleh disimpan: jawaban berhasil dari alamat itu sendiri. Jawaban hasil pengalihan (misalnya /peta ke halaman
    masuk) tidak disimpan, karena peramban menolak memakainya lagi untuk membuka halaman. */
const layak = res => res.ok && res.type === 'basic' && !res.redirected;

self.addEventListener('install', e => {
  // Tiap berkas diambil sendiri-sendiri: satu yang gagal atau dialihkan tidak membatalkan pemasangan.
  e.waitUntil(caches.open(VERSI)
    .then(c => Promise.all(AWAL.map(u => fetch(u, { credentials: 'same-origin' }).then(res => (layak(res) ? c.put(u, res) : null)).catch(() => null))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/** Simpanan pertama yang ada dari beberapa alamat, berurutan. */
const pertama = list => list.reduce((p, u) => p.then(r => r || caches.match(u)), Promise.resolve(undefined));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/^\/(api|masuk|ws)(\/|$)/.test(url.pathname)) return;
  // Utamakan jaringan supaya selalu terbaru; pakai simpanan hanya saat tidak ada sinyal.
  e.respondWith(fetch(e.request).then(res => {
    if (layak(res)) { const copy = res.clone(); caches.open(VERSI).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => {
    // Tanpa sinyal. Skrip atau gambar yang tidak tersimpan tidak boleh dijawab dengan HTML; halaman pengganti hanya untuk perpindahan halaman.
    if (e.request.mode !== 'navigate') return caches.match(e.request).then(r => r || Response.error());
    // PATEN: penggantinya layar masuk, tidak pernah peta. Peta hanya untuk yang memang membuka /peta, dan peta itu memeriksa sendiri.
    return pertama([e.request.url, '/', '/lobi']).then(r => r || Response.error());
  }));
});
