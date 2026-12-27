// Uji terpadu (npm install, lalu npm run test:klien): peta 3D asli dari /peta (dengan semua skrip server) dijalankan di jsdom, WebGL diganti tiruan.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
const { JSDOM, VirtualConsole, CookieJar } = createRequire(import.meta.url)('jsdom');
const S = new URL('../src/', import.meta.url).href;
const { createApp } = await import(S + 'app.js'), { loadConfig } = await import(S + 'config.js'), { openDb } = await import(S + 'db.js');
const { createRealtime } = await import(S + 'realtime.js'), { hash, token } = await import(S + 'session.js');
const server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `127.0.0.1:${server.address().port}`;
const config = loadConfig({ PUBLIC_URL: `http://${base}`, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi,umi' });
const db = openDb(':memory:'), rt = createRealtime(config, db);
server.on('request', createApp(config, db, { realtime: rt })); server.on('upgrade', rt.upgrade);
const acc = (name, role, side) => { const p = db.savePerson({ id: name, name, username: name.toLowerCase(), role, side }); if (side) db.addHabits(p.id, Math.floor((Date.now() + 7 * 3600e3) / 86400e3), { ['#dunia:' + side]: 900, '#gerak': 700, masjid: 200, lap_depan: 200, gerbang: 100 }); const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8); return { cookie: `sq_sesi=${t}`, id: p.id }; };
/** Jeda yang dipotong kecil-kecil: di komputer yang sibuk, waktu yang habis untuk menggambar tidak ikut dihitung. */
const sleep = async ms => { for (let sisa = ms; sisa > 0; sisa -= 25) await new Promise(r => setTimeout(r, Math.min(25, sisa))); };
/** Menunggu sampai syaratnya terpenuhi; hasilnya tetap diperiksa check(). Komputer yang sibuk tidak membuat ujinya gagal. */
const tunggu = async (f, ms = 10000) => { for (const t = Date.now(); !f() && Date.now() - t < ms;) await sleep(50); };
let ok = 0, bad = 0; const check = (c, m) => { if (c) ok++; else { bad++; console.log('GAGAL:', m); } };

/** Permintaan langsung ke server, seolah dari perangkat lain milik akun itu. */
const api = async (method, path, who, body) => {
  const r = await fetch(`http://${base}/api${path}`, { method, headers: { cookie: who.cookie, 'x-santriquest': '1', ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) });
  return { status: r.status, body: await r.json().catch(() => null) };
};
/** Tiruan kanvas dan WebGL yang sama untuk semua halaman uji. */
function stubs(w) {
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? () => ({ width: 50 }) : /^create.*Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (k) { return k === '2d' ? ctx : null; };
  w.HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new w.Blob(['x'])); };
  class Stub { constructor() { this.shadowMap = {}; this.domElement = w.document.createElement('canvas'); this.info = {}; } setPixelRatio() {} setSize() {} render(s) { s.updateMatrixWorld(); } setClearColor() {} }
  let T;
  Object.defineProperty(w, 'THREE', { configurable: true, get: () => T, set(v) { T = v; Object.defineProperty(v, 'WebGLRenderer', { get: () => Stub, set() {}, configurable: true }); } });
  w.navigator.serviceWorker = undefined;
}
/** Hal yang dipakai uji di sebuah halaman: pencari elemen, penekan tombol menurut tulisannya, dan catatan semua toast. */
function tools(w, errors) {
  const toasts = [], t = w.document.querySelector('#toast');
  if (t) new w.MutationObserver(() => { if (t.textContent) toasts.push(t.textContent); }).observe(t, { childList: true, characterData: true, subtree: true });
  const $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
  const klik = (sel, teks) => { const b = $$(sel).find(x => x.textContent.trim().startsWith(teks)); if (!b) throw new Error(`tombol tidak ada: ${teks} (${$$(sel).map(x => x.textContent.trim()).join(' | ')})`); b.click(); };
  const storage = () => Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)]));
  return { w, errors, toasts, $, $$, klik, storage };
}

const PINTU = /^(Masuk|Keluar gedung|Lepas alas kaki|Naik ke|Turun ke)/;
/** Pilihan tertentu di tombol Aksi bersama: tombol besarnya, atau pilihan kecil di sampingnya bila yang besar dipakai benda lain. */
const tombolAksi = (X, pola) => {
  const cari = () => [X.$('#b-aksi'), ...X.$$('#aksi-lain button')].find(b => !b.hidden && !b.parentElement.hidden && pola.test(b.textContent));
  return { get hidden() { return !cari(); }, get textContent() { return cari()?.textContent || ''; }, get title() { return (cari()?.title || '').replace(' (F)', ''); }, click() { cari()?.click(); } };
};

/** Membuka /peta sebagai `who`. `opt.storage` mengisi simpanan perangkat (meniru muat ulang halaman); `opt.fetch` bisa menyela permintaan. */
async function open(who, opt = {}) {
  const errors = [], socks = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(e.message + (e.detail ? ' ' + e.detail : '')); });
  vc.on('error', e => errors.push(String(e)));
  const NodeWS = WebSocket;
  // Sesi dibawa sebagai cookie peramban, juga saat halaman /peta itu sendiri diminta (peta hanya untuk yang sudah masuk).
  const cookieJar = new CookieJar();
  if (who) cookieJar.setCookieSync(who.cookie, `http://${base}/`);
  const dom = await JSDOM.fromURL(`http://${base}/peta#masuk`, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, cookieJar,
    beforeParse(w) {
      stubs(w);
      for (const [k, v] of Object.entries(opt.storage || {})) w.localStorage.setItem(k, v);
      const real = (u, o = {}) => fetch(new URL(u, `http://${base}`), { ...o, headers: { ...(o.headers || {}), cookie: who ? who.cookie : '' } });
      w.fetch = (u, o) => (opt.fetch && opt.fetch(String(u), o, real)) || real(u, o);
      w.WebSocket = class extends NodeWS { constructor(u) { super(String(u), { headers: { cookie: who ? who.cookie : '' } }); socks.push(this); } };
    }
  });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r));
  // Menutup halaman berarti juga memutus sambungannya, seperti tab peramban yang ditutup.
  const tutup = () => { for (const k of socks) { k.onopen = k.onmessage = k.onclose = k.onerror = null; try { k.close(); } catch {} } w.close(); };
  return { ...tools(w, errors), tutup };
}

const santri = acc('Fahri', 'santri', 'L'), ospen = acc('Hani', 'ospen', 'P'), mudir = acc('Abi', 'guru', 'L');
const bima = acc('Bima', 'santri', 'L');   // pernah masuk, tetapi sedang tidak bermain: tampil sebagai karakter yang berjalan sendiri
const A = await open(santri);
await sleep(1500);
{
  const tanda = A.$$('#labels .mb-tag').filter(t => /Bima/.test(t.textContent));
  check(tanda.length === 1 && tanda[0].textContent === '◦ Bima' && tanda[0].classList.contains('mb-bot') && /sedang tidak bermain/.test(tanda[0].title), 'karakter pemain yang tidak bermain tampil dengan tanda sederhana: ' + tanda.map(t => t.textContent).join());
  check(A.w.SQ.scene.children.some(o => o.userData && o.userData.role === 'santri' && o !== A.w.SQ.charObj), 'avatarnya ada di peta sesuai perannya');
  check(/bertanda ◦ adalah karakter pemain yang sedang tidak bermain/.test(A.$('#mb-log').textContent), 'pemain diberi tahu arti tandanya');
}
check(A.w.SQ && A.w.SQ.scene && typeof A.w.SQ.nearest === 'function', 'peta asli memasang window.SQ');
check(typeof A.w.makeAvatar === 'function', 'avatar.js termuat');
check(A.$('#mb') && /Dunia Putra · 1 orang/.test(A.$('#mb-stat').textContent), 'main bareng tersambung: ' + A.$('#mb-stat')?.textContent);
check(A.w.SQ.charObj.userData.role === 'santri', 'avatar sendiri sesuai peran');
check(A.w.SQ.charObj.userData.siap && A.w.SQ.charObj.getObjectByName('wajah'), 'tokoh 3D selesai dirakit');
{ const tk = A.w.SQ.charObj.getObjectByName('tokoh').scale.y * 2.17; check(tk > 1.5 && tk < 1.66, 'tokoh setinggi santri, bukan raksasa: ' + tk.toFixed(2) + ' m'); }
check(A.$$('#mb-bar button').some(b => b.textContent === 'Misi dan Prestasi'), 'tombol Prestasi dari misi.js');
check(A.$$('#editbar button').some(b => b.textContent === 'Kirim usulan') && A.$$('#editbar button').some(b => b.textContent === 'Peta resmi'), 'tombol bangun.js di editbar');
check(!A.w.document.body.classList.contains('sq-tunggu'), 'Mode Edit dibuka setelah peta resmi termuat');

const M = await open(mudir);
await sleep(1500);
check(/Dunia Putra · 2 orang/.test(M.$('#mb-stat').textContent), 'Mudir masuk: ' + M.$('#mb-stat').textContent);
await sleep(300);
check(/Dunia Putra · 2 orang/.test(A.$('#mb-stat').textContent), 'santri melihat 2 orang');
check(A.w.SQ.scene.children.some(o => o.userData && o.userData.role === 'mudir'), 'avatar Mudir tampil di layar santri');
check(M.$$('#editbar button').some(b => b.textContent === 'Terbitkan') && M.$$('#mb-bar button').some(b => /^Usulan/.test(b.textContent)), 'tombol Mudir');
// Santri berjalan ke masjid: tombol misi muncul.
const P = A.w.SQ.player; P.x = 38; P.z = 44 + 8 + 1;
await sleep(900);
const here = tombolAksi(A, /^Misi/);
check(!here.hidden, 'pilihan Misi muncul di tombol Aksi dekat masjid: ' + here.textContent);
here?.click(); await sleep(100);
check(!A.$('#modal').hidden && /Misi di Masjid/.test(A.$('#m-title').textContent), 'modal misi peta asli terbuka');
// Obrolan
A.$('#mb-open').click();
A.$('#mb-form input').value = 'Assalamu\'alaikum';
A.$('#mb-form').dispatchEvent(new A.w.Event('submit', { cancelable: true }));
await sleep(400);
check(/Fahri:Assalamu'alaikum/.test(M.$('#mb-log').textContent), 'obrolan sampai ke Mudir');
// Mudir menerbitkan: santri menerima peta baru
M.$$('#editbar button').find(b => b.textContent === 'Terbitkan').click();
check(/Perubahan: 0 aset baru\.$/.test(M.$('#m-body p').textContent), 'tanpa perubahan, jendela Terbitkan tidak menyebut ada yang diubah: ' + M.$('#m-body p').textContent);
M.$('#m-close').click();
M.w.SQ.L.buildings.push({ id: 'kosong_tes', type: 'kosong', name: 'Ruang Kosong Tes', x: 70, z: 40, w: 16, d: 12, rot: 0, style: { text: 'RUANG KOSONG' } });
M.$$('#editbar button').find(b => b.textContent === 'Terbitkan').click();
M.$$('#m-body button').find(b => b.textContent === 'Terbitkan ke semua pemain').click();
await sleep(800); await tunggu(() => A.w.SQ.L.buildings.some(b => b.id === 'kosong_tes'));
check(A.w.SQ.L.buildings.some(b => b.id === 'kosong_tes'), 'peta santri diperbarui setelah Mudir menerbitkan');
// Putri tidak melihat dunia putra
const O = await open(ospen);
await sleep(1500);
check(/Dunia Putri · 1 orang/.test(O.$('#mb-stat').textContent) && O.w.SQ.charObj.userData.role === 'ospen', 'OSPEN putri di dunianya sendiri');
check(O.w.SQ.L.buildings.some(b => b.id === 'kosong_tes'), 'OSPEN memuat peta resmi terbaru');
// Tanpa masuk: peta mengarahkan ke halaman masuk (satu pintu)
const G = await open(null);
await sleep(600);
check(G.w.location.pathname === '/' && !!G.$('#lobi') && !G.w.SQ, 'tanpa masuk: diarahkan ke halaman masuk, bukan ke peta: ' + G.w.location.pathname);
check(A.$('#mb-lobi')?.getAttribute('href') === '/lobi', 'di peta ada jalan ke lobi');
// ===== Uji perbaikan: obrolan, kuis, draf, usulan, penerbitan bentrok, peran berubah, sambung ulang, gambar garis, gerbang =====
const umi = acc('Umi', 'guru', 'L'), nadin = acc('Nadin', 'santri', 'P');
const punya = (X, id) => X.w.SQ.L.buildings.some(b => b.id === id);

// Riwayat obrolan saat baru masuk tampil di daftar, tetapi tidak dimunculkan lagi sebagai gelembung di atas kepala.
const U = await open(umi);
await sleep(1500);
check(/Fahri:Assalamu'alaikum/.test(U.$('#mb-log').textContent) && U.$$('.mb-say').length === 0, 'riwayat obrolan tanpa gelembung lama');
const tombol = (X, nama) => X.$$('#mb-log p').filter(p => p.textContent.startsWith(nama + ':')).flatMap(p => [...p.querySelectorAll('button.mod')].map(b => b.textContent));
M.$('#mb-open').click(); M.$('#mb-form input').value = 'Wa\'alaikumussalam'; M.$('#mb-form').dispatchEvent(new M.w.Event('submit', { cancelable: true }));
await sleep(400);
check(tombol(U, 'Fahri').join() === 'hapus,bisukan 10 menit', 'Mudir bisa menindak pesan santri: ' + tombol(U, 'Fahri').join());
check(tombol(U, 'Abi').join() === 'lapor', 'Mudir tidak ditawari menindak Mudir lain, hanya melapor: ' + tombol(U, 'Abi').join());
check(tombol(A, 'Abi').join() === 'lapor' && tombol(A, 'Fahri').length === 0, 'santri hanya bisa melapor pesan orang lain: ' + tombol(A, 'Abi').join());
U.tutup(); await sleep(200);

// Kuis: jawaban yang salah ditandai, kuncinya tidak dibuka.
here.click(); await sleep(150);
A.klik('#m-body .mq-item button', 'Mulai'); await sleep(100);
{ // Soal dan pilihannya diacak: dua soal dijawab benar, dua dijawab salah, menurut tulisannya.
  const jawab = [['kaki mana yang didahulukan', 'Kaki kiri'], ['Shalat sunnah dua rakaat', 'Shalat Tahiyatul Masjid'], ['Sikap yang benar', 'Berlari-lari']];
  for (let n = 0; n < 4; n++) { const [, pilih] = jawab.find(([q]) => A.$('#m-body').textContent.includes(q)); A.klik('#m-body button.mq-opt', pilih); }
}
A.klik('#m-body button', 'Kirim'); await sleep(700);
check(/2 dari 4 benar/.test(A.$('#m-body').textContent), 'kuis dinilai: ' + A.$('#m-body').textContent.slice(0, 40));
check(A.$$('#m-body .mq-opt.ok').length === 2 && A.$$('#m-body .mq-opt.no').length === 2, 'kunci soal yang salah tidak dibuka');
check(A.$$('#m-body button').some(b => b.textContent === 'Coba lagi'), 'ada tombol Coba lagi');
A.$('#m-close').click();

// Draf santri: tersimpan, tidak tertimpa peta resmi baru, dan pulih setelah halaman dimuat ulang.
A.w.SQ.setMode('overview'); A.$('#b-edit').click(); await sleep(100);
A.w.SQ.focusOn(70, 40);
A.$('#b-add').click(); await sleep(50); A.klik('#m-body .grid button', 'Pos Jaga'); await sleep(100);
const pos = A.w.SQ.L.buildings.at(-1); pos.style.text = 'POS SANTRI'; pos.style.wall = '#abcdef';
A.toasts.length = 0; A.$('#b-done').click(); await sleep(700);
check(A.toasts.some(t => /belum dikirim/.test(t)), 'santri diingatkan bahwa bangunannya belum dikirim: ' + A.toasts.at(-1));
let cur = (await api('GET', '/peta', umi)).body;
const petaUmi = structuredClone(cur.layout);
petaUmi.buildings.push({ id: 'gudang_umi', type: 'gudang', name: 'Gudang Umi', x: -70, z: -40, w: 5, d: 4, h: 2.6, rot: 0, style: {} });
A.toasts.length = 0;
check((await api('POST', '/peta/terbitkan', umi, { base: cur.rev, layout: petaUmi, note: 'Umi menambah gudang' })).status === 200, 'Mudir lain menerbitkan');
await sleep(900); await tunggu(() => A.toasts.some(t => /tetap ada/.test(t)) && M.toasts.some(t => /Umi/.test(t)));
check(punya(A, pos.id) && !punya(A, 'gudang_umi') && A.toasts.some(t => /tetap ada/.test(t)), 'draf santri tidak tertimpa peta resmi baru: ' + A.toasts.at(-1));
check(punya(M, 'gudang_umi'), 'pemain tanpa draf langsung menerima peta baru');
const simpanan = A.storage(); A.tutup(); await sleep(300);
const A2 = await open(santri, { storage: simpanan });
await sleep(1900);
check(A2.w.SQ.L.buildings.some(b => b.id === pos.id && b.style.text === 'POS SANTRI'), 'draf pulih setelah halaman dimuat ulang');
check(A2.toasts.some(t => /belum dikirim/.test(t)), 'pemain diberi tahu bahwa ia melihat drafnya: ' + A2.toasts.at(-1));

// Usulan terkirim lengkap dengan tampilannya, lalu draf dilepas.
A2.w.SQ.setMode('overview'); A2.$('#b-edit').click(); await sleep(100);
A2.klik('#editbar button', 'Kirim usulan'); await sleep(100);
check(/Pos Jaga/.test(A2.$('#m-body').textContent), 'jendela usulan menyebut bangunan baru');
A2.klik('#m-body button', 'Kirim ke Mudir'); await sleep(1000);
const usulan = (await api('GET', '/peta/usulan', mudir)).body.proposals;
check(usulan.length === 1 && usulan[0].additions[0].style?.text === 'POS SANTRI' && usulan[0].additions[0].style?.wall === '#abcdef', 'usulan membawa warna dan tulisan bangunan');
check(!punya(A2, pos.id) && punya(A2, 'gudang_umi') && A2.toasts.some(t => /Usulan terkirim/.test(t)), 'setelah terkirim, draf dilepas dan peta resmi terbaru dimuat');
A2.$('#b-done').click(); await sleep(100);

// Mudir: pratinjau usulan tidak menghapus perubahannya sendiri yang belum diterbitkan.
M.w.SQ.L.buildings.push({ id: 'pos_abi', type: 'pos', name: 'Pos Abi', x: -60, z: 0, w: 5, d: 4.5, h: 3.2, rot: 0, style: {} });
M.klik('#mb-bar button', 'Usulan'); await sleep(500);
M.klik('#m-body button', 'Lihat di peta'); await sleep(200);
check(punya(M, pos.id) && !punya(M, 'pos_abi'), 'pratinjau menampilkan peta resmi ditambah usulan');
M.klik('#sq-preview button', 'Selesai melihat'); await sleep(200);
check(punya(M, 'pos_abi') && !punya(M, pos.id), 'perubahan Mudir yang belum diterbitkan kembali setelah pratinjau');
M.klik('#mb-bar button', 'Usulan'); await sleep(500);
M.toasts.length = 0;
M.klik('#m-body button', 'Setujui'); await sleep(1100);
cur = (await api('GET', '/peta', mudir)).body;
check(cur.layout.buildings.some(b => b.id === pos.id && b.style.text === 'POS SANTRI'), 'usulan yang disetujui masuk peta resmi dengan tampilannya');
check(punya(M, 'pos_abi') && M.toasts.some(t => /tetap ada/.test(t)) && !M.toasts.some(t => /diperbarui oleh/.test(t)), 'perubahan Mudir tidak tertimpa, dan ia tidak diberi tahu tentang terbitannya sendiri: ' + M.toasts.join(' / '));
check(punya(A2, pos.id), 'santri melihat bangunannya setelah disetujui');

// Mudir yang ketinggalan versi diperingatkan sebelum menimpa; "Peta resmi" memuat versi terbaru.
M.klik('#editbar button', 'Terbitkan'); await sleep(100);
check(/sudah berganti ke versi/.test(M.$('#m-body').textContent) && /^Timpa versi/.test(M.$$('#m-body button')[0].textContent), 'peringatan sebelum menimpa versi yang lebih baru');
const disebut = +/Timpa versi (\d+)/.exec(M.$$('#m-body button')[0].textContent)[1];
M.$$('#m-body button')[0].click();   // tekan pertama: minta diyakinkan
cur = (await api('GET', '/peta', umi)).body;
const petaUmi2 = structuredClone(cur.layout);
petaUmi2.buildings.push({ id: 'gudang_umi2', type: 'gudang', name: 'Gudang Umi 2', x: -75, z: -45, w: 5, d: 4, h: 2.6, rot: 0, style: {} });
check(cur.rev === disebut && (await api('POST', '/peta/terbitkan', umi, { base: cur.rev, layout: petaUmi2 })).status === 200, 'Mudir lain menerbitkan lagi di antara dua tekanan');
await sleep(700);
M.$$('#m-body button')[0].click(); await sleep(900);   // tekan kedua: versi yang disebut sudah bukan yang terbaru
cur = (await api('GET', '/peta', umi)).body;
check(cur.rev === disebut + 1 && cur.layout.buildings.some(b => b.id === 'gudang_umi2') && !cur.layout.buildings.some(b => b.id === 'pos_abi'), 'versi yang tidak disebut di peringatan tidak ikut tertimpa');
check(new RegExp(`^Timpa versi ${disebut + 1} `).test(M.$$('#m-body button')[0]?.textContent || ''), 'peringatan tampil lagi dengan versi terbaru: ' + M.$$('#m-body button')[0]?.textContent);
M.$('#m-close').click();
M.klik('#editbar button', 'Peta resmi'); M.klik('#editbar button', 'Tekan lagi'); await sleep(200);
check(!punya(M, 'pos_abi') && punya(M, pos.id) && punya(M, 'gudang_umi2'), 'tombol Peta resmi memuat versi terbaru');
M.w.SQ.L.buildings.push({ id: 'bangku_abi', type: 'bangku', name: 'Bangku', x: -60, z: 10, w: 2.2, d: 0.7, h: 0.9, rot: 0, label: false, style: {} });
M.toasts.length = 0;
M.klik('#editbar button', 'Terbitkan'); await sleep(100);
check(!/sudah berganti/.test(M.$('#m-body').textContent), 'tanpa bentrok, tidak ada peringatan');
M.klik('#m-body button', 'Terbitkan ke semua pemain'); await sleep(1100);
check(M.toasts.some(t => /diterbitkan/.test(t)) && !M.toasts.some(t => /diperbarui oleh/.test(t)), 'penerbit tidak melihat pemberitahuan tentang dirinya sendiri: ' + M.toasts.join(' / '));
check(punya(A2, 'bangku_abi'), 'terbitan Mudir sampai ke santri');

// Peran yang diubah Mudir berlaku tanpa memuat ulang halaman.
check((await api('POST', `/admin/pemain/${santri.id}`, mudir, { role: 'ospen' })).body?.role === 'ospen', 'Mudir mengubah peran');
await sleep(2300);
check(A2.w.SQ.charObj.userData.role === 'ospen' && /Dunia Putra/.test(A2.$('#mb-stat').textContent), 'peran baru langsung berlaku: ' + A2.$('#mb-stat').textContent);
check(M.w.SQ.scene.children.some(o => o.userData && o.userData.role === 'ospen'), 'pemain lain melihat avatar peran baru');
// Diturunkan menjadi tamu: tombol misi, usulan, dan obrolan mengikuti izin yang baru, tanpa memuat ulang halaman.
await api('POST', `/admin/pemain/${santri.id}`, mudir, { role: 'tamu' });
await sleep(2300);
check(A2.w.SQ.charObj.userData.role === 'tamu' && A2.$('#mb-form input').disabled, 'tamu tidak bisa mengobrol: ' + A2.$('#mb-stat').textContent);
check(A2.$$('#mb-bar button').filter(b => /Prestasi$/.test(b.textContent)).every(b => b.hidden) && tombolAksi(A2, /^Misi/).hidden, 'tombol misi disembunyikan untuk tamu');
check(!A2.$$('#editbar button').some(b => b.textContent === 'Kirim usulan') && !A2.$$('#mb-bar button').some(b => b.textContent === 'Usulanku') && A2.$$('#editbar button').some(b => b.textContent === 'Peta resmi'), 'tombol usulan dicabut untuk tamu');
await api('POST', `/admin/pemain/${santri.id}`, mudir, { role: null });
await sleep(2300);
check(A2.w.SQ.charObj.userData.role === 'santri' && !A2.$('#mb-form input').disabled && A2.$$('#editbar button').filter(b => b.textContent === 'Kirim usulan').length === 1
  && A2.$$('#mb-bar button').some(b => /Prestasi$/.test(b.textContent) && !b.hidden), 'kembali menjadi santri: tombol kembali, tidak dobel');

// Sambung ulang tetap berjalan walau server sempat menjawab 502 (misalnya proxy saat server dimulai ulang).
const gagal = { n: 0 };
const N = await open(nadin, { fetch: u => (gagal.n > 0 && u.endsWith('/api/saya') ? (gagal.n--, Promise.resolve(new Response('<html>502 Bad Gateway</html>', { status: 502 }))) : null) });
await sleep(1500);
check(/Dunia Putri/.test(N.$('#mb-stat').textContent), 'santri putri tersambung');
gagal.n = 2;
await api('POST', `/admin/pemain/${nadin.id}`, mudir, { side: 'P' });   // memutus sambungan dan memicu sambung ulang
await sleep(900);
check(/Server tidak bisa dihubungi/.test(N.$('#mb-stat').textContent), 'jawaban 502 diperlakukan sebagai putus sementara: ' + N.$('#mb-stat').textContent);
cur = (await api('GET', '/peta', umi)).body;
const petaUmi3 = structuredClone(cur.layout);
petaUmi3.buildings.push({ id: 'bangku_umi', type: 'bangku', name: 'Bangku', x: -62, z: 12, w: 2.2, d: 0.7, h: 0.9, rot: 0, label: false, style: {} });
await api('POST', '/peta/terbitkan', umi, { base: cur.rev, layout: petaUmi3 });   // terbit selagi sambungan santri putri masih putus
check(!punya(N, 'bangku_umi'), 'selama putus, pesan peta berganti memang tidak sampai');
await sleep(4200);
check(gagal.n === 0 && /Dunia Putri/.test(N.$('#mb-stat').textContent), 'tersambung lagi setelah server pulih: ' + N.$('#mb-stat').textContent);
await sleep(600);
check(punya(N, 'bangku_umi'), 'peta yang terbit selama sambungan putus tetap dimuat setelah tersambung lagi');

// Draf terikat pada akunnya: akun lain di perangkat yang sama tidak membuangnya, dan sesi yang habis tidak menghapusnya.
{
  const rafi = acc('Rafi', 'santri', 'L'), zaki = acc('Zaki', 'santri', 'L');
  const R1 = await open(rafi); await sleep(1500);
  R1.w.SQ.setMode('overview'); R1.$('#b-edit').click(); await sleep(100);
  R1.$('#b-add').click(); await sleep(50); R1.klik('#m-body .grid button', 'Gazebo'); await sleep(100);
  const draf = R1.w.SQ.L.buildings.at(-1).id;
  R1.$('#b-done').click(); await sleep(300);
  const s1 = R1.storage(); R1.tutup(); await sleep(200);
  const Z = await open(zaki, { storage: s1 }); await sleep(1700);
  check(!punya(Z, draf) && punya(Z, 'bangku_umi'), 'akun lain melihat peta resmi, bukan draf orang lain');
  const s2 = Z.storage(); Z.tutup(); await sleep(200);
  const R2 = await open(rafi, { storage: s2 }); await sleep(1900); await tunggu(() => punya(R2, draf) && R2.toasts.some(t => /belum dikirim/.test(t)));
  check(punya(R2, draf) && R2.toasts.some(t => /belum dikirim/.test(t)), 'draf pemiliknya dipasang lagi saat ia masuk kembali: ' + R2.toasts.at(-1));
  const s3 = R2.storage(); R2.tutup(); await sleep(200);
  // Sesi habis: peta mengarahkan ke halaman masuk tanpa menyentuh simpanan di perangkat; setelah masuk lagi drafnya masih ada.
  const X = await open(null, { storage: s3 }); await sleep(600);
  check(X.w.location.pathname === '/' && X.storage()[Object.keys(s3).find(k => k.startsWith('sq_bangun'))] === s3[Object.keys(s3).find(k => k.startsWith('sq_bangun'))], 'sesi yang habis tidak menghapus draf');
  const R3 = await open(rafi, { storage: s3 }); await sleep(1700);
  check(punya(R3, draf), 'draf masih ada setelah masuk lagi');
  for (const x of [Z, R2, X, R3]) check(!x.errors.length, 'tanpa galat skrip (draf per akun): ' + x.errors.slice(0, 3).join(' | '));
  X.tutup(); R3.tutup();
}

// Batalkan saat menggambar jalan mencabut titik terakhir; garisnya tidak hilang.
{
  const w = M.w, c = M.$('#c'), L = w.SQ.L, awal = L.roads.length;
  c.setPointerCapture = () => {};
  const ketuk = (x, y) => { w.SQ.camera.updateMatrixWorld(); for (const type of ['pointerdown', 'pointerup']) c.dispatchEvent(Object.assign(new w.Event(type, { bubbles: true }), { pointerId: 1, clientX: x, clientY: y, button: 0, pointerType: 'mouse' })); };
  const tekan = (key, extra = {}) => w.document.body.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }));
  w.SQ.setMode('overview'); M.$('#b-edit').click(); await sleep(400);
  M.$('#editbar [data-tool="jalan"]').click();
  ketuk(300, 300); ketuk(520, 300); ketuk(700, 420); await sleep(100);
  check(L.roads.length === awal + 1 && L.roads.at(-1).pts.length === 3, 'tiga titik jalan terpasang: ' + L.roads.at(-1).pts.length);
  check(!M.$('#b-undo').disabled, 'tombol Batalkan aktif selama menggambar');
  tekan('z', { ctrlKey: true }); await sleep(50);
  check(L.roads.length === awal + 1 && L.roads.at(-1).pts.length === 2, 'Batalkan mencabut titik terakhir saja');
  tekan('Enter'); await sleep(100);
  check(L.roads.length === awal + 1 && L.roads.at(-1).pts.length === 2, 'jalan yang selesai digambar tetap ada di peta');
  M.$('#b-undo').click(); await sleep(50);
  check(L.roads.length === awal, 'Batalkan sesudahnya menghapus jalan itu');
  M.$('#b-redo').click(); await sleep(50);
  check(L.roads.length === awal + 1 && L.roads.at(-1).pts.length === 2, 'Ulangi mengembalikannya utuh');
  M.klik('#editbar button', 'Peta resmi'); M.klik('#editbar button', 'Tekan lagi'); await sleep(100);
  M.$('#b-done').click();
}

// Website resmi (GitHub Pages) hanya pintu: mengantar ke server game, tanpa gerbang masuk dan tanpa menyalakan peta sendiri.
{
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const SERVER = 'https://semesta.nurulhayah.com';
  const situs = async (url, jawab, siap) => {
    const errs = [], diminta = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); });
    const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
      beforeParse(w) { stubs(w); if (siap) siap(w); w.fetch = u => { diminta.push(String(u)); return jawab(diminta.length); }; } });
    await sleep(900);
    const w = dom.window, d = w.document;
    return { w, d, errs, diminta, pesan: () => d.querySelector('#sq-pintu p')?.textContent || '', lagi: () => d.querySelector('#sq-pintu button.lagi'), buka: () => d.querySelector('#sq-pintu a.buka') };
  };
  const ya = () => Promise.resolve(new Response('{"satuPintu":true}', { status: 200, headers: { 'content-type': 'application/json' } }));
  const RESMI = 'https://ahmadsurais-cell.github.io/SantriQuest-NURUL-HAYAH-4/';

  const hidup = await situs(RESMI, ya, w => { w.localStorage.setItem('sq_carios_profile', '{"name":"lama"}'); w.localStorage.setItem('sq_pkce_wait', 'x'); w.sessionStorage.setItem('sq_pkce', 'y'); });
  check(hidup.diminta[0] === SERVER + '/api/config' && hidup.w.SantriQuestTujuan === SERVER + '/', 'server hidup: website mengantar ke server game: ' + hidup.w.SantriQuestTujuan);
  check(hidup.w.SQ === undefined, 'peta tidak dinyalakan di website resmi');
  check(!hidup.d.querySelector('#carios-gate, #carios, #carios-pre') && !/Masuk dengan Carios/.test(hidup.d.body.textContent), 'gerbang masuk lama tidak ada lagi');
  check(hidup.w.localStorage.getItem('sq_carios_profile') === null && hidup.w.localStorage.getItem('sq_pkce_wait') === null && hidup.w.sessionStorage.getItem('sq_pkce') === null, 'sisa cara masuk lama di perangkat dibuang');

  const kecil = await situs(RESMI.toLowerCase(), () => new Promise(() => {}));
  check(!!kecil.d.querySelector('#sq-pintu') && kecil.w.SQ === undefined, 'pintu terpasang walau alamat diketik huruf kecil');
  check(kecil.buka()?.href === SERVER + '/' && kecil.d.activeElement === kecil.buka(), 'tautan Buka SantriQuest menuju server dan mendapat fokus');
  const tab = new kecil.w.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
  kecil.d.body.dispatchEvent(tab);
  check(!tab.defaultPrevented, 'Tab tidak dibatalkan, jadi tombol terjangkau dari keyboard');
  check(/Menghubungi server game/.test(kecil.pesan()) && kecil.lagi().hidden, 'selama menunggu jawaban server: pesan menghubungi, tanpa tombol Coba lagi');

  let nyala = false;
  const mati = await situs(RESMI, () => nyala ? ya() : Promise.resolve(new Response('error code: 502', { status: 502 })));
  check(mati.w.SantriQuestTujuan === undefined && /tidak bisa dihubungi/.test(mati.pesan()) && !mati.lagi().hidden, 'server mati (502): tetap di tempat dengan pesan dan tombol Coba lagi');
  nyala = true; mati.lagi().click(); await sleep(200);
  check(mati.diminta.length === 2 && mati.w.SantriQuestTujuan === SERVER + '/', 'Coba lagi setelah server hidup: diantar ke server');

  const putus = await situs(RESMI, () => Promise.reject(new TypeError('gagal tersambung')));
  check(putus.w.SantriQuestTujuan === undefined && !putus.lagi().hidden && putus.w.SQ === undefined, 'tanpa sambungan: pesan dan tombol Coba lagi, bukan peta sendiri');
  const bukanPintu = await situs(RESMI, () => Promise.resolve(new Response('{"devLogin":false}', { status: 200 })));
  check(bukanPintu.w.SantriQuestTujuan === undefined && !bukanPintu.lagi().hidden, 'jawaban yang bukan dari server satu pintu tidak diikuti');
  const rusak = await situs(RESMI, () => Promise.resolve(new Response('<html>bukan json</html>', { status: 200 })));
  check(rusak.w.SantriQuestTujuan === undefined && !rusak.lagi().hidden, 'jawaban yang bukan JSON tidak diikuti');
  const sisa = await situs(RESMI + '?code=abc&state=x', ya);
  check(sisa.w.SantriQuestTujuan === SERVER + '/', 'alamat dengan sisa kode masuk lama tetap diantar ke server');

  const lain = await situs('https://contoh.example/peta/', ya);
  check(lain.diminta.length === 0 && lain.w.SantriQuestTujuan === undefined && !lain.d.querySelector('#sq-pintu') && !!lain.w.SQ, 'file peta di alamat lain: tanpa pintu, peta dimuat seperti biasa');
  // Pagi, siang, sore, malam: cahaya peta mengikuti jam pondok (WIB), dan Mode Edit selalu siang.
  {
    const Q = lain.w.SQ, jam = t => Date.parse('2026-12-24T' + t + ':00+07:00'), ket = () => lain.d.getElementById('waktu').textContent;
    const nama = ['05:30', '07:00', '12:00', '16:45', '21:46', '02:00'].map(t => Q.aturWaktu(jam(t)).nama);
    check(JSON.stringify(nama) === JSON.stringify(['Pagi', 'Pagi', 'Siang', 'Sore', 'Malam', 'Malam']), 'bagian hari mengikuti jam pondok: ' + nama.join(', '));
    const malam = Q.aturWaktu(jam('21:46')), ketMalam = ket(), sore = Q.aturWaktu(jam('16:45')), pagi = Q.aturWaktu(jam('07:00')), siang = Q.aturWaktu(jam('12:00'));
    check(malam.lampu === 1 && siang.lampu === 0 && pagi.lampu === 0 && malam.kuat < siang.kuat / 3, 'malam gelap dengan lampu taman menyala, siang terang tanpa lampu');
    check(new Set([malam.langit, sore.langit, pagi.langit, siang.langit]).size === 4 && siang.langit === '#bfe3f2', 'langit keempat waktu berbeda, dan siang sama seperti sebelumnya');
    check(ketMalam === 'Malam 21.46' && ket() === 'Siang 12.00', 'keterangan waktu tampil di pojok: ' + ketMalam + ', ' + ket());
    const dunia = Q.scene.children.find(o => o.isDirectionalLight);
    Q.aturWaktu(jam('07:00')); const timur = dunia.color.getHexString(); Q.aturWaktu(jam('21:46'));
    check(dunia.intensity === 0.55 && dunia.color.getHexString() !== timur && Q.scene.fog.near === 120, 'cahaya, warna, dan kabut di peta ikut berubah');
    const tombol = [...lain.d.querySelectorAll('button')].find(b => /Mode Edit/.test(b.textContent));
    Q.setMode('overview'); tombol.click();
    check(Q.editing && Q.waktu.kuat === 2.4 && Q.waktu.lampu === 0 && Q.waktu.nama === 'Malam', 'Mode Edit pada malam hari memakai cahaya siang');
    Q.endEdit();
    check(!Q.editing && Q.waktu.kuat === 0.55 && Q.waktu.lampu === 1, 'setelah Mode Edit ditutup, kembali malam');
    const kini = Q.aturWaktu(null);
    check(['Pagi', 'Siang', 'Sore', 'Malam'].includes(kini.nama) && /^(Pagi|Siang|Sore|Malam) \d\d\.\d\d$/.test(ket()), 'tanpa paksaan, memakai jam sekarang: ' + ket());
  }
  for (const x of [hidup, kecil, mati, putus, bukanPintu, rusak, sisa, lain]) { check(!x.errs.length, 'tanpa galat skrip (website): ' + x.errs.slice(0, 3).join(' | ')); x.w.close(); }
}

// File peta biasa (tanpa server): hasil edit lama tidak menimpa peta yang sudah diperbarui, dan unduhan berjalan di aplikasi Android.
{
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const buka = async isi => {
    const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); });
    const dom = new JSDOM(html, { url: 'https://contoh.example/peta/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { stubs(w); isi && isi(w); } });
    await sleep(900);
    return tools(dom.window, errs);
  };
  // Kunjungan pertama: mengedit, lalu tersimpan bersama sidik peta bawaan.
  const F = await buka();
  F.w.SQ.setMode('overview'); F.$('#b-edit').click(); await sleep(50);
  F.$('#b-add').click(); await sleep(50); F.klik('#m-body .grid button', 'Gazebo'); await sleep(100);
  const idEdit = F.w.SQ.L.buildings.at(-1).id;
  F.$('#b-done').click(); await sleep(100);
  const store = F.storage(), kunci = Object.keys(store).find(k => !k.includes('_sidik') && !k.includes('_lama'));
  check(!!kunci && !!store[kunci + '_sidik'] && F.w.SQ.hasSaved === true, 'hasil edit tersimpan bersama sidik petanya');
  F.w.close();
  // Peta bawaan yang sama: hasil edit dimuat seperti biasa.
  const F2 = await buka(w => { for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v); });
  check(F2.w.SQ.L.buildings.some(b => b.id === idEdit), 'hasil edit dimuat lagi pada peta yang sama');
  F2.w.close();
  // Peta bawaan sudah berganti (sidik berbeda): peta baru yang tampil, hasil edit lama disisihkan dan bisa dipulihkan.
  const F3 = await buka(w => { for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, k.endsWith('_sidik') ? 'sidik-peta-lama' : v); });
  await sleep(1000); await tunggu(() => F3.toasts.some(t => /sudah diperbarui/.test(t)));
  check(!F3.w.SQ.L.buildings.some(b => b.id === idEdit) && F3.toasts.some(t => /sudah diperbarui/.test(t)), 'peta baru tampil, pemain diberi tahu: ' + F3.toasts.at(-1));
  check(F3.w.localStorage.getItem(kunci + '_lama') === store[kunci] && F3.w.localStorage.getItem(kunci) === null, 'hasil edit lama disisihkan, tidak dibuang');
  F3.$('#b-file').click(); await sleep(50);
  F3.klik('#m-body button', 'Pulihkan Hasil Edit Lama'); await sleep(100);
  check(F3.w.SQ.L.buildings.some(b => b.id === idEdit), 'hasil edit lama bisa dipulihkan dari menu Berkas');
  // Simpanan yang rusak tidak membuat peta gagal tampil.
  const F4 = await buka(w => { w.localStorage.setItem(kunci, '{"buildings":[null,{"id":5}],"trees":"x"}'); });
  check(F4.w.SQ && F4.w.SQ.L.buildings.length > 20 && !F4.errors.length, 'simpanan rusak diabaikan: ' + F4.errors.slice(0, 2).join(' | '));
  // Buka File dengan isi yang ganjil ditolak dengan pesan, peta tetap utuh.
  const jumlah = F4.w.SQ.L.buildings.length;
  const pilih = F4.$('#fileIn');
  Object.defineProperty(pilih, 'files', { configurable: true, value: [new F4.w.File(['{"buildings":[{"type":"gedung"},null]}'], 'rusak.json', { type: 'application/json' })] });
  Object.defineProperty(pilih, 'value', { configurable: true, writable: true, value: '' });
  pilih.onchange(); await sleep(300);
  check(F4.toasts.some(t => /tidak bisa dibaca/.test(t)) && F4.w.SQ.L.buildings.length === jumlah, 'file tata letak yang rusak ditolak: ' + F4.toasts.at(-1));
  for (const x of [F3, F4]) { check(!x.errors.length, 'tanpa galat skrip (file peta): ' + x.errors.slice(0, 3).join(' | ')); x.w.close(); }
  // Aplikasi Android: unduhan diserahkan ke aplikasi, dan pesannya mengikuti hasil simpan yang sebenarnya.
  const kiriman = [];
  const D = await buka(w => { w.SantriQuestAndroid = { save: (name, mime, b64) => kiriman.push({ name, mime, b64 }) }; });
  D.$('#b-file').click(); await sleep(50);
  D.klik('#m-body button', 'Simpan Tata Letak (JSON)'); await sleep(400);
  const isi = kiriman[0] ? JSON.parse(Buffer.from(kiriman[0].b64, 'base64').toString('utf8')) : null;
  check(kiriman.length === 1 && /\.json$/.test(kiriman[0].name) && kiriman[0].mime === 'application/json' && Array.isArray(isi?.buildings), 'isi file dikirim utuh ke aplikasi Android');
  check(!D.toasts.some(t => /disimpan/.test(t)), 'belum ada pesan berhasil sebelum aplikasi selesai menyimpan');
  D.w.onAndroidSave(false); await sleep(30);
  check(/tidak jadi disimpan/.test(D.toasts.at(-1) || ''), 'batal menyimpan dilaporkan apa adanya');
  D.w.onAndroidSave(true); await sleep(30);
  check(/File JSON disimpan/.test(D.toasts.at(-1) || ''), 'berhasil menyimpan dilaporkan setelah benar-benar tersimpan');
  check(!D.errors.length, 'tanpa galat skrip (aplikasi Android): ' + D.errors.slice(0, 3).join(' | '));
  D.w.close();
}
// Usulan misi dari OSPEN di lobi: diusulkan, ditolak dengan alasan, diperbaiki, disetujui, lalu tampil di peta tanpa poin untuk pembuatnya.
{
  const { readFileSync } = await import('node:fs');
  const sumber = readFileSync(new URL('../../web/kelola.js', import.meta.url), 'utf8');
  const ridwan = acc('Ridwan', 'ospen', 'L'), ade = acc('UstadzAde', 'guru', 'L');
  /** Bagian "Kelola misi" di lobi, dijalankan dengan skrip aslinya. */
  const lobi = async who => {
    const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); });
    const dom = new JSDOM('<!doctype html><section id="kelola" hidden></section>', { url: `http://${base}/lobi`, runScripts: 'outside-only', virtualConsole: vc });
    const w = dom.window;
    w.fetch = (u, o = {}) => fetch(new URL(u, `http://${base}`), { ...o, headers: { ...(o.headers || {}), cookie: who.cookie } });
    w.Element.prototype.scrollIntoView = () => {};
    w.eval(sumber);
    await sleep(500);
    const $ = q => w.document.querySelector(q), $$ = q => [...w.document.querySelectorAll(q)];
    const isi = (el, v) => { el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
    return { w, errs, $, $$, isi, teks: () => $('#kelola').textContent.replace(/\s+/g, ' ') };
  };
  // OSPEN mengusulkan.
  let Os = await lobi(ridwan);
  check(!Os.$('#kelola').hidden && /Usulkan misi dan kuis/.test(Os.teks()) && /diperiksa Asatidz atau Mudir/.test(Os.teks()), 'lobi OSPEN: bagian usulan misi tampil');
  Os.$('[data-baru]').click();
  const dunia = Os.$('[data-f="world"]');
  check(dunia.disabled && dunia.options.length === 1 && dunia.value === 'L' && Os.$('[data-f="points"]').max === '10', 'formulir OSPEN: hanya dunianya sendiri, poin paling banyak 10');
  Os.isi(Os.$('[data-f="title"]'), 'Adab Makan');
  Os.isi(Os.$('[data-q]'), 'Sebelum makan kita membaca…');
  Os.isi(Os.$('[data-o="0"]'), 'Hamdalah'); Os.isi(Os.$('[data-o="1"]'), 'Basmalah');
  const kunci = Os.$('[data-k="1"]'); kunci.checked = true; kunci.onchange();
  Os.$('[data-simpan]').click(); await sleep(500);
  check(/Adab Makan/.test(Os.teks()) && /Menunggu diperiksa/.test(Os.teks()), 'usulan tercatat dan menunggu diperiksa: ' + Os.teks().slice(-80));
  const terbuka = async who => (await api('GET', '/misi', who)).body.missions.some(m => m.title === 'Adab Makan');
  check(!(await terbuka(santri)), 'usulan belum tampil ke santri');
  // Ustadz memeriksa: soal dan kuncinya terlihat, lalu menolak dengan alasan.
  let Us = await lobi(ade);
  check(/Usulan dari OSPEN \(1\)/.test(Us.teks()) && /oleh Ridwan/.test(Us.teks()) && Us.$('.usulan .kunci .benar')?.textContent === 'Basmalah (kunci)', 'lobi ustadz: usulan tampil dengan kuncinya');
  const alasan = Us.$('.usulan [data-alasan]');
  Us.$('.usulan [data-tolak]').click();
  check(!alasan.hidden && Us.$('.usulan [data-tolak]').textContent === 'Kirim penolakan', 'menolak butuh dua langkah dan menawarkan kolom alasan');
  Us.isi(alasan, 'Tambahkan satu pilihan lagi');
  Us.$('.usulan [data-tolak]').click(); await sleep(500);
  check(!/Usulan dari OSPEN/.test(Us.teks()), 'usulan yang ditolak hilang dari antrean ustadz');
  // OSPEN melihat alasannya, memperbaiki, dan usulan kembali menunggu.
  Os = await lobi(ridwan);
  check(/Belum disetujui: Tambahkan satu pilihan lagi/.test(Os.teks()), 'OSPEN melihat alasan penolakan: ' + Os.teks().slice(-90));
  Os.$('.misi [data-ubah]').click();
  check(/Ubah usulan/.test(Os.teks()) && /diperiksa lagi/.test(Os.teks()), 'formulir perbaikan usulan');
  Os.$('[data-tambah-o]').click();
  Os.isi(Os.$('[data-o="2"]'), 'Takbir');
  Os.$('[data-simpan]').click(); await sleep(500);
  check(/Menunggu diperiksa/.test(Os.teks()) && !/Belum disetujui/.test(Os.teks()), 'usulan yang diperbaiki kembali menunggu');
  // Ustadz menyetujui: misi tampil ke santri, dan terkunci bagi pengusulnya.
  Us = await lobi(ade);
  check(Us.$$('.usulan .kunci li').length === 3, 'ustadz melihat usulan yang sudah diperbaiki');
  Us.$('.usulan [data-setujui]').click(); await sleep(500);
  check(!/Usulan dari OSPEN/.test(Us.teks()) && Us.$$('.misi[data-id] b').some(b => b.textContent === 'Adab Makan'), 'setelah disetujui, usulan masuk daftar misi');
  check(await terbuka(santri), 'misi yang disetujui tampil ke santri');
  Os = await lobi(ridwan);
  check(/Disetujui, sudah tampil di peta/.test(Os.teks()) && !Os.$('.misi [data-ubah]') && !Os.$('.misi [data-hapus]'), 'usulan yang disetujui terkunci bagi pengusulnya');
  for (const x of [Os, Us]) check(!x.errs.length, 'tanpa galat skrip (lobi): ' + x.errs.slice(0, 3).join(' | '));
  // Di peta, pembuatnya hanya bisa melihat soal, tanpa poin.
  const Rp = await open(ridwan); await sleep(1500);
  const gerbang = Rp.w.SQ.L.buildings.find(b => b.id === 'gerbang');   // formulir memilih tempat pertama, yaitu Gerbang Utama
  Object.assign(Rp.w.SQ.player, { x: gerbang.x + 1, z: gerbang.z - 2 }); await sleep(900);
  tombolAksi(Rp, /^Misi/).click(); await sleep(150);
  const baris = Rp.$$('#m-body .mq-item').find(i => /Adab Makan/.test(i.textContent));
  check(!!baris && /Misi buatanmu/.test(baris.textContent) && baris.querySelector('button')?.textContent === 'Lihat soal', 'di peta, misi buatan sendiri hanya bisa dilihat: ' + baris?.textContent.slice(0, 90));
  check((await api('POST', `/misi/${(await api('GET', '/misi', ridwan)).body.missions.find(m => m.title === 'Adab Makan').id}/jawab`, ridwan, { answers: [1] })).body?.error === 'misi_sendiri', 'server menolak jawaban pembuat misi');
  check(!Rp.errors.length, 'tanpa galat skrip (OSPEN di peta): ' + Rp.errors.slice(0, 3).join(' | '));
  Rp.tutup(); Os.w.close(); Us.w.close();
}
// Bagian dalam gedung (sumber/ruangan.js): masuk dan keluar lewat pintu, setiap ruangan tercapai, dan pemain lain berdiri di lantainya.
{
  const w = A2.w, Q = w.SQ; let b = Q.L.buildings.find(x => x.id === 'multimedia'); const tombol = tombolAksi(A2, PINTU), grup = () => Q.scene.children.find(o => o.userData.id === 'multimedia');
  const R = w.buatRuangan(w.THREE, { L: () => Q.L, player: Q.player, grup: () => null }), D = R.DENAH.multimedia;
  const ke = (x, z) => { const r = (b.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); Object.assign(Q.player, { x: b.x + x * c - z * s, z: b.z + x * s + z * c, target: null }); };
  Q.endEdit(); Q.setMode('follow'); ke(0, b.d / 2 + 2); await sleep(400);
  { // Tahap 1: katalog benda di server memakai ukuran denah yang sama, dan alas kaki dilepas di Batas Suci (lengkapnya di test-peramban/pondok.mjs)
    const { PONDOK } = await import(S + 'pondok.js'); for (const [id, d] of [['multimedia', 'multimedia'], ['masjid', 'masjid'], ['ghozaly', 'ghozaly'], ['wudhu', 'kamarmandi'], ['km_masjid', 'kamarmandi_kiri']]) check(PONDOK[id].w === R.DENAH[d].w && PONDOK[id].d === R.DENAH[d].d, 'ukuran denah di katalog benda cocok: ' + id);
    check(!A2.$('#b-tas').hidden && A2.$('#menu #b-tas') && A2.$$('#pk-bar i').length === 3, 'Tas dan Status ada di Menu, tiga batang status di layar');
    check(tombol.textContent === 'Lepas alas kaki' && Q.kait.tahan(Q.player, 1e3, 1e3) === false, 'tombol pintu mengingatkan alas kaki: ' + tombol.textContent); ke(0, 0); const tahan = Q.kait.tahan(Q.player, 1e3, 1e3); ke(0, b.d / 2 + 2); check(tahan === true, 'pemain bersandal tertahan di Batas Suci');
    // Daftar Kegiatan: setiap baris ada tempatnya, asrama yang tertutup bagi pemain ini tidak ditawarkan, dan Mulai menyalakan panah.
    A2.$('#b-kegiatan').click(); const brs = A2.$$('#m-body .kg-baris'), asrama = brs.some(r => /Al-Ghozaly(,|$| ·)/.test(r.textContent) && !/dekat/.test(r.textContent)); check(brs.length >= 25 && brs.every(r => /\d+ m/.test(r.textContent) && r.querySelector('button').textContent === 'Mulai'), 'daftar Kegiatan terisi: ' + brs.length); check(Q.bolehKe('ghozaly') || !asrama, 'asrama putra tidak ditawarkan kepada pemain yang tidak boleh masuk');
    A2.$('#m-body [data-k=cetak]').click(); await sleep(700); check(A2.$('#modal').hidden && /^Periksa kertas pencetak: Pencetak, \d+ m$/.test(A2.$('#pk-tugas').textContent) && !!Q.kait.titik(), 'Mulai menutup daftar dan menyalakan panah: ' + A2.$('#pk-tugas').textContent); { const t = Q.kait.titik(); check(Math.hypot(t.x - Q.player.x, t.z - Q.player.z) < 4, 'dari luar, panah menunjuk ke pintu gedungnya dulu'); }
    A2.$('#pk-tugas').click(); await sleep(300); check(!Q.kait.titik() && A2.$('#pk-tugas').hidden, 'kegiatan bisa dibatalkan dari keterangannya');
    // Uji bentuk gedung di bawah ini berjalan tanpa Batas Suci.
    for (const k of ['labelMasuk', 'sebelumMasuk', 'tahan', 'benturan']) Object.defineProperty(Q.kait, k, { get: () => null, set() {}, configurable: true }); await sleep(200); }
  check(!tombol.hidden && tombol.textContent === 'Masuk' && tombol.title === 'Masuk Gedung Multimedia' && !Q.didalam, 'tombol masuk muncul di depan pintu: ' + tombol.textContent);
  // Menekan tombol membuat tokoh berjalan melewati pintu: posisinya menyambung, tidak pernah melompat, dan tidak ada layar penutup.
  const luarTampak = () => grup().userData.luar.children.filter(o => o.visible).length;
  const lewat = async () => { let lompat = 0, x = Q.player.x, z = Q.player.z; let diam = 0; tombol.click(); for (let i = 0; i < 2500; i++) { await sleep(16); lompat = Math.max(lompat, Math.hypot(Q.player.x - x, Q.player.z - z)); x = Q.player.x; z = Q.player.z; diam = Q.player.target ? 0 : diam + 1; if (i > 20 && diam > 12) break; } await sleep(300); return lompat; };   // di antara dua titik jalan, tujuannya kosong sekejap
  const j1 = await lewat(); check(j1 > 0.01 && j1 < 1.2, 'masuk dengan berjalan, tanpa melompat: ' + j1.toFixed(2));
  { const nama = () => A2.$$('#labels .lbl').filter(e => !e.classList.contains('mb-tag')).length, menu = () => w.document.body.classList.contains('menu-buka'); // layar bermain bersih: tanpa nama tempat, menunya terlipat
    check(!nama() && A2.$('#info').hidden, 'keterangan nama tempat tidak tampil saat bermain: ' + nama()); check(!menu() && A2.$('#menu #b-view') && A2.$('#menu #b-list') && A2.$('#menu #b-pov'), 'tombol peta terlipat di dalam Menu');
    A2.$('#b-menu').click(); check(menu(), 'tombol Menu membuka pilihannya'); A2.$('#b-menu').click(); check(!menu(), 'tombol Menu menutupnya lagi'); }
  check(Q.didalam === 'multimedia' && Q.ruang === 'Aula Masuk' && A2.$('#info-name').textContent === 'Aula Masuk', 'tombol membawa pemain ke aula: ' + Q.ruang);
  check(luarTampak() === 0 && grup().userData.dalam.visible && tombol.textContent === 'Keluar gedung', 'di dalam, ruangan yang tampil, bukan dinding luar');
  check(Q.nearest()?.id === 'multimedia', 'misi gedung tetap bisa dibuka dari dalam');
  ke(5.85, -2.2); await sleep(400);
  check(Q.ruang === 'Lab Komputer' && Math.abs(Q.charObj.position.y - 0.35) < 0.05, 'pemain berdiri di lantai lab: ' + [Q.ruang, Q.charObj.position.y]);
  await sleep(300); const j2 = await lewat(); check(j2 > 0.01 && j2 < 1.2, 'keluar dari lab dengan berjalan lewat pintu-pintunya: ' + j2.toFixed(2)); await sleep(700);
  check(!Q.didalam && luarTampak() === grup().userData.luar.children.length && !grup().userData.dalam.visible, 'tombol keluar membawa pemain ke depan gedung');
  // Semua ruangan tercapai dari teras dengan berjalan kaki, juga bila gedungnya diperkecil atau diperbesar Mudir.
  {
    const n = {}; D.isi(new Proxy({}, { get: (t, k) => () => { n[k] = (n[k] || 0) + 1; } }));
    check(n.mejaKomputer === 15 && n.bangku === 15 && n.server === 1 && n.wc === 1 && n.bak === 1, 'lab: 15 komputer dengan kursinya dan satu PC Server; kamar mandi: WC dan bak');
  }
  for (const k of [0.75, 1, 1.25]) {
    const g = { ...b, w: D.w * k, d: D.d * k }, H = R.halangan(g), s = 0.1, bebas = (x, z) => H.every(h => Math.abs(x - h.dx) >= h.w / 2 + h.r || Math.abs(z - h.dz) >= h.d / 2 + h.r);
    const awal = [0, Math.round((g.d / 2 + 1) / s)], lihat = new Set([awal.join()]), antre = [awal], sampai = new Set();
    while (antre.length) {
      const [i, j] = antre.pop();
      for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = [i + a, j + c], x = n[0] * s, z = n[1] * s; if (Math.abs(x) > g.w / 2 || z > g.d / 2 + 1.5 || z < -g.d / 2 || lihat.has(n.join()) || !bebas(x, z)) continue;
        lihat.add(n.join()); antre.push(n); const r = D.ruang.find(([, x0, x1, z0, z1]) => x / k >= x0 && x / k < x1 && z / k >= z0 && z / k < z1); if (r) sampai.add(r[0]);
      }
    }
    check(D.ruang.every(r => sampai.has(r[0])), `semua ruangan tercapai (ukuran ${k}): ` + D.ruang.filter(r => !sampai.has(r[0])).map(r => r[0]).join());
  }
  // Gedung yang dipindah Mudir: ruangannya ikut pindah.
  const asal = Q.snapshot(); b.x += 12; b.rot = 90; Q.rebuildEverything(); ke(0, 3); await sleep(400);
  check(Q.didalam === 'multimedia', 'gedung yang dipindah dan diputar tetap bisa dimasuki');
  Q.applySnapshot(asal); Q.rebuildEverything(); b = Q.L.buildings.find(x => x.id === 'multimedia'); ke(0, 12); await sleep(300); check(!Q.didalam, 'di luar gedung setelah peta dikembalikan');
}
// Masjid: tiga pintu, ruang salat dan mihrab tercapai, dan aset halamannya bisa diubah di Mode Edit.
{
  const w = A2.w, Q = w.SQ, b = Q.L.buildings.find(x => x.id === 'masjid'), tombol = tombolAksi(A2, PINTU), R = w.buatRuangan(w.THREE, { L: () => Q.L, player: Q.player, grup: () => null }), D = R.DENAH.masjid;
  const ke = (x, z) => { const r = (b.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); Object.assign(Q.player, { x: b.x + x * c - z * s, z: b.z + x * s + z * c, target: null }); };
  Q.setMode('follow');
  const lewat = async () => { let lompat = 0, x = Q.player.x, z = Q.player.z; let diam = 0; tombol.click(); for (let i = 0; i < 2500; i++) { await sleep(16); lompat = Math.max(lompat, Math.hypot(Q.player.x - x, Q.player.z - z)); x = Q.player.x; z = Q.player.z; diam = Q.player.target ? 0 : diam + 1; if (i > 20 && diam > 12) break; } await sleep(300); return lompat; };   // di antara dua titik jalan, tujuannya kosong sekejap
  // Batas Suci masjid ada di depan pintunya: di teras, alas kaki harus sudah dilepas.
  ke(0, 14.6); await tunggu(() => tombol.textContent === 'Lepas alas kaki'); check(tombol.textContent === 'Lepas alas kaki', 'alas kaki diingatkan di depan pintu masjid: ' + tombol.textContent); tombol.click(); await tunggu(() => tombol.textContent !== 'Lepas alas kaki'); await sleep(400);
  for (const [nama, x, z] of [['depan', 0, 12.2], ['kanan', 11, 1.2], ['kiri', -11, 1.2]]) {
    ke(x, z); await sleep(400); check(!tombol.hidden && tombol.title === 'Masuk Masjid NURUL HAYAH 4' && !Q.didalam, `tombol masuk muncul di pintu ${nama}: ` + [tombol.textContent, tombol.title, tombol.hidden, Q.didalam]);
    const j = await lewat(); check(Q.didalam === 'masjid' && Q.ruang === 'Ruang Salat' && j < 1.2, `masuk masjid lewat pintu ${nama}: ` + [Q.didalam, Q.ruang, j.toFixed(2)]);
    await lewat(); await sleep(500); check(!Q.didalam, `keluar masjid lewat pintu ${nama}`);
  }
  ke(0.4, -9.9); await sleep(400); check(Q.didalam === 'masjid' && Q.ruang === 'Mihrab' && Math.abs(Q.charObj.position.y - 0.36) < 0.05, 'pemain berdiri di mihrab: ' + [Q.ruang, Q.charObj.position.y]);
  ke(5, -10.4); await sleep(500); check(!Q.didalam, 'halaman belakang di samping mihrab bukan bagian dalam masjid');
  for (const k of [0.75, 1, 1.25]) {
    const g = { ...b, w: D.w * k, d: D.d * k }, H = R.halangan(g), s = 0.12, bebas = (x, z) => H.every(h => Math.abs(x - h.dx) >= h.w / 2 + h.r || Math.abs(z - h.dz) >= h.d / 2 + h.r), awal = [0, Math.round((g.d / 2 + 1) / s)], lihat = new Set([awal.join()]), antre = [awal], sampai = new Set(), pintu = new Set();
    while (antre.length) for (const [i, j] of [antre.pop()]) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = [i + a, j + c], x = n[0] * s, z = n[1] * s; if (Math.abs(x) > g.w / 2 + 1 || z > g.d / 2 + 1.2 || z < -g.d / 2 || (z < -8.7 * k && Math.abs(x) > 2.2 * k) || lihat.has(n.join()) || !bebas(x, z)) continue;
      lihat.add(n.join()); antre.push(n); const r = D.ruang.find(([, x0, x1, z0, z1]) => x / k >= x0 && x / k < x1 && z / k >= z0 && z / k < z1); if (r) sampai.add(r[0]); if (Math.abs(x) > g.w / 2 + 0.5) pintu.add(Math.sign(x));
    }
    check(sampai.size === 2 && pintu.size === 2, `ruang salat, mihrab, dan ketiga pintu tercapai (ukuran ${k})`);
  }
  const taman = Q.L.buildings.filter(x => x.id.startsWith('hm_')); check(taman.length > 50 && taman.every(x => Q.TYPES[x.type] && Q.scene.children.some(o => o.userData.id === x.id && o.children.length)), 'semua aset halaman masjid tergambar sendiri-sendiri: ' + taman.length);
  const asal = Q.snapshot(), semak = taman.find(x => x.type === 'tanaman'), i = Q.L.buildings.indexOf(semak); semak.x += 3; semak.kind = 'yucca'; semak.style = { wall: '#aa3344' }; Q.L.buildings.splice(Q.L.buildings.findIndex(x => x.type === 'bak'), 1); Q.rebuildEverything();
  check(Q.scene.children.find(o => o.userData.id === semak.id)?.position.x === semak.x && i >= 0, 'tanaman bisa dipindah dan diganti jenisnya'); Q.applySnapshot(asal); Q.rebuildEverything(); ke(0, 20); await sleep(300);
}
// Kamar mandi dan tempat wudhu: dua gedung kembar berpintu samping, empat bilik tercapai. Al-Ghozaly: dua lantai dengan tangga. Gazebo: panggungnya bisa dijelajahi.
{
  const w = A2.w, Q = w.SQ, tombol = tombolAksi(A2, PINTU), R = w.buatRuangan(w.THREE, { L: () => Q.L, player: Q.player, grup: () => null }), cari = id => Q.L.buildings.find(x => x.id === id), grup = id => Q.scene.children.find(o => o.userData.id === id);
  const ke = (b, x, z) => { const r = (b.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); Object.assign(Q.player, { x: b.x + x * c - z * s, z: b.z + x * s + z * c, target: null }); };
  Q.setMode('follow');
  const lewat = async () => { let lompat = 0, x = Q.player.x, z = Q.player.z; let diam = 0; tombol.click(); for (let i = 0; i < 2500; i++) { await sleep(16); lompat = Math.max(lompat, Math.hypot(Q.player.x - x, Q.player.z - z)); x = Q.player.x; z = Q.player.z; diam = Q.player.target ? 0 : diam + 1; if (i > 20 && diam > 12) break; } await sleep(300); return lompat; };   // di antara dua titik jalan, tujuannya kosong sekejap
  for (const [id, s, lorong] of [['wudhu', 1, 'Tempat Wudhu'], ['km_masjid', -1, 'Lorong Kamar Mandi']]) {
    const b = cari(id), D = R.DENAH[s > 0 ? 'kamarmandi' : 'kamarmandi_kiri']; ke(b, s * 5.4, 3.2); await sleep(400);
    check(!tombol.hidden && tombol.title.startsWith('Masuk ') && !Q.didalam, `tombol masuk muncul di pintu samping ${id}: ` + tombol.textContent);
    const j = await lewat(); check(Q.didalam === id && Q.ruang === lorong && j < 1.2, `masuk ${id} lewat pintu samping: ` + [Q.didalam, Q.ruang, j.toFixed(2)]);
    ke(b, -s * 2.15, -1.95); await sleep(400); check(Q.ruang === 'Kamar Mandi 2' && Math.abs(Q.charObj.position.y - 0.18) < 0.05, `pemain berdiri di bilik ${id}: ` + [Q.ruang, Q.charObj.position.y]);
    await lewat(); await sleep(500); check(!Q.didalam, 'keluar ' + id);
    const n = {}; D.isi(new Proxy({}, { get: (t, k) => () => { n[k] = (n[k] || 0) + 1; } })); check(n.bilikWC === 4 && n.keran >= 1, `${id}: empat bilik WC dan keran`);
    for (const k of [0.9, 1, 1.25]) {
      const g = { ...b, w: D.w * k, d: D.d * k }, H = R.halangan(g), q = 0.05, bebas = (x, z) => H.every(h => Math.abs(x - h.dx) >= h.w / 2 + h.r || Math.abs(z - h.dz) >= h.d / 2 + h.r), awal = [Math.round(s * (g.w / 2 + 0.9) / q), Math.round(3.2 * k / q)], lihat = new Set([awal.join()]), antre = [awal], sampai = new Set();
      while (antre.length) for (const [i, l] of [antre.pop()]) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = [i + a, l + c], x = t[0] * q, z = t[1] * q; if (Math.abs(x) > g.w / 2 + 1 || Math.abs(z) > g.d / 2 - 0.1 || x * s < -g.w / 2 || lihat.has(t.join()) || !bebas(x, z)) continue; lihat.add(t.join()); antre.push(t); const r = D.ruang.find(([, x0, x1, z0, z1]) => x / k >= x0 && x / k < x1 && z / k >= z0 && z / k < z1); if (r) sampai.add(r[0]); }
      check(sampai.size === 5, `${id}: lorong dan empat bilik tercapai (ukuran ${k}): ` + [...sampai].join());
    }
  }
  // Marhalah Al Ghozaly: dua lantai yang tersambung tangga; apartemen Mudir hanya untuk Mudir.
  const gh = cari('ghozaly'), gz = cari('gazebo'), atap = id => grup(id).userData.naungan.benda[1], DG = R.DENAH.ghozaly, y = () => Q.charObj.position.y, tampak = k => grup('ghozaly').userData.luar.children.some(o => o.userData.kel === k && o.visible);
  ke(gh, 1, 4.2); await sleep(1500); check(Q.didalam === 'ghozaly' && Q.ruang === 'Teras Al-Ghozaly' && Math.abs(y() - 0.45) < 0.05 && ![0, 1, 2, 3].some(tampak), 'pemain berdiri di teras Al-Ghozaly; dinding depan, lantai dua, dan atapnya terbuka: ' + [Q.ruang, y()]);
  for (const [nama, x, z] of [['Ruang Makan', -6.4, -0.1], ['Asrama Al-Ghozaly 1', 10.8, -1.2], ['Kamar Mandi Al-Ghozaly Bawah', -11.2, 0], ['Kamar Mandi Al-Ghozaly Bawah', -13.4, -2.4]]) { ke(gh, x, z); await sleep(250); check(Q.ruang === nama && !Q.tingkat, 'ruang lantai bawah: ' + [nama, Q.ruang]); }
  ke(gh, 4.6, 3.4); await sleep(500); check(tombol.textContent === 'Naik ke lantai 2', 'tombol naik muncul di depan tangga: ' + tombol.textContent);
  const naik = await lewat(); await sleep(500); check(Q.tingkat === 1 && Math.abs(y() - 3.95) < 0.05 && naik < 1.2, 'naik ke lantai atas dengan berjalan di tangga: ' + [Q.tingkat, y(), naik.toFixed(2)]);
  check(tampak(0) && tampak(1) && !tampak(2) && !tampak(3), 'di lantai atas, lantai bawah tampak dari luar dan atapnya terbuka');
  for (const [nama, x, z] of [['Asrama Al-Ghozaly 2', 10, -0.2], ['Asrama Al-Ghozaly 3', -6, 0.4], ['Kamar Mandi Al-Ghozaly Atas', -11.2, 0.5], ['Kamar Mandi Al-Ghozaly Atas', -13.4, -2.4], ['Balkon Al-Ghozaly', -4, 4]]) { ke(gh, x, z); await sleep(250); check(Q.ruang === nama && Q.tingkat === 1 && Math.abs(y() - 3.95) < 0.05, 'ruang lantai atas: ' + [nama, Q.ruang, y()]); }
  // Ruangan pribadi: pintunya hanya terbuka untuk peran yang boleh masuk.
  const cobaMasuk = async (x, z0, z1, x1 = x) => { ke(gh, x, z0); await sleep(300); Q.player.target = { x: gh.x + x1, z: gh.z + z1 }; for (let i = 0; i < 160 && Q.player.target; i++) await sleep(16); await sleep(200); return Q.ruang; }, posisiZ = () => Q.player.z - gh.z;
  for (const [p, boleh] of [['santri', false], ['ospen', false], ['asatidz', true], ['mudir', true]]) { Q.aturPeran(p); const r = await cobaMasuk(-3.6, -1.42, -1.42, -1); check(r === (boleh ? 'Ruang Ustadz' : 'Asrama Al-Ghozaly 3'), `pintu Ruang Ustadz di dalam Asrama 3 ${boleh ? 'terbuka' : 'tertutup'} untuk ${p}: ` + r); }
  Q.aturPeran('santri');
  ke(gh, 6.4, 1.9); await sleep(500); check(tombol.textContent === 'Turun ke lantai 1', 'tombol turun muncul di dekat tangga: ' + tombol.textContent);
  const turun = await lewat(); await sleep(500); check(Q.tingkat === 0 && Math.abs(y() - 0.45) < 0.05 && turun < 1.2, 'turun lagi lewat tangga: ' + [Q.tingkat, y(), turun.toFixed(2)]);
  for (const [p, boleh] of [['santri', false], ['asatidz', false], ['mudir', true]]) { Q.aturPeran(p); const r = await cobaMasuk(6.45, 3.4, 0.3); check((r === 'Bawah Tangga Mudir') === boleh && posisiZ() > 2.35 !== boleh, `ruang di bawah tangga ${boleh ? 'terbuka' : 'tertutup'} untuk ${p}: ` + [r, posisiZ().toFixed(2)]); }
  const khusus = await cobaMasuk(6.35, -0.3, -2); check(khusus === 'Ruang Tamu Mudir', "Mudir 'Aam bisa masuk apartemennya: " + khusus);
  const kolong = await cobaMasuk(6.5, -0.45, -0.45, 4.4); check(kolong === 'Bawah Tangga Mudir' && !Q.tingkat && Math.abs(y() - 0.45) < 0.05 && Q.player.x - gh.x < 4.9, 'Mudir bisa masuk ke rongga di bawah tangga: ' + [kolong, Q.tingkat, (Q.player.x - gh.x).toFixed(2)]);
  const dapur = await cobaMasuk(0.85, -7.6, -10.6); check(!Q.didalam && posisiZ() < -10, 'Mudir keluar lewat pintu belakang di kiri dapur: ' + [dapur, posisiZ().toFixed(2)]);
  const balik = await cobaMasuk(0.85, -10.6, -7.4); check(balik === 'Dapur Mudir', 'Mudir masuk lagi lewat pintu belakang: ' + balik);
  Q.aturPeran('santri'); await cobaMasuk(0.85, -10.6, -7.4); check(!Q.didalam && posisiZ() < -8.7 && (tombol.hidden || !/Ghozaly/.test(tombol.textContent)), 'pintu belakang tertutup untuk pemain biasa: ' + posisiZ().toFixed(2));
  const biasa = await cobaMasuk(6.35, -0.3, -2); check(biasa !== 'Ruang Tamu Mudir' && posisiZ() > -0.95, 'pemain biasa tertahan di pintu apartemen Mudir: ' + [biasa, posisiZ().toFixed(2)]);
  // Dunia putra dan putri terpisah: marhalah putra tertutup bagi pemain putri atau di dunia putri.
  for (const [sisi, dunia, boleh] of [['P', 'P', false], ['P', 'L', false], ['L', 'P', false], ['L', 'L', true]]) {
    Q.aturPeran('asatidz', sisi, dunia); ke(gh, 1, 9); await sleep(400); Q.player.target = { x: gh.x + 1, z: gh.z + 3.6 }; for (let i = 0; i < 160 && Q.player.target; i++) await sleep(16); await sleep(200);
    check((Q.didalam === 'ghozaly') === boleh && posisiZ() > 5.5 !== boleh, `Marhalah Al-Ghozaly ${boleh ? 'terbuka' : 'tertutup'} untuk pemain ${sisi} di dunia ${dunia}: ` + [Q.didalam, posisiZ().toFixed(2)]);
  }
  Q.aturPeran('santri', 'L', 'L');
  // Dua pemain: Mudir naik ke lantai atas, pemain di lantai bawah tidak melihatnya melayang; perannya dari server membuka apartemen.
  {
    const W = M.w.SQ, bm = W.L.buildings.find(x => x.id === 'ghozaly'), kini = () => Q.scene.children.find(o => o.userData && o.userData.role === 'mudir'), taruh = async (x, z) => { Object.assign(W.player, { x: bm.x + x, z: bm.z + z, target: null }); await sleep(700); };
    W.endEdit(); W.setMode('follow'); ke(gh, -3, 4); await taruh(4.6, 3.2); check(kini()?.visible && Math.abs(kini().position.y - 0.45) < 0.1, 'Mudir di teras terlihat oleh pemain lain: ' + kini()?.position.y);
    await taruh(4.6, 1); await taruh(6.5, 0.95); await taruh(0, 4); check(W.tingkat === 1 && kini() && !kini().visible, 'Mudir di lantai atas tidak tampak dari lantai bawah yang sedang dibuka: ' + W.tingkat);
    ke(gh, 20, 9); await sleep(900); check(kini()?.visible && Math.abs(kini().position.y - 3.95) < 0.1, 'dari luar, Mudir terlihat berdiri di balkon: ' + kini()?.position.y);
    await taruh(6.5, 0.4); await taruh(4.6, 2.9); await taruh(6.35, -0.3); W.player.target = { x: bm.x + 6.35, z: bm.z - 2.6 }; for (let i = 0; i < 120 && W.player.target; i++) await sleep(16); await sleep(200); check(W.ruang === 'Ruang Tamu Mudir', 'peran Mudir dari server membuka pintu apartemennya: ' + [W.ruang, W.tingkat]); await taruh(20, 9);
  }
  for (const k of [0.9, 1, 1.25]) for (const boleh of [[], ['ustadz'], ['mudir', 'ustadz']]) { // semua ruangan di kedua lantai tercapai dari teras dengan berjalan kaki
    const g = { ...gh, w: DG.w * k, d: DG.d * k }, q = 0.1, H = [0, 1, 2].map(l => R.halangan(g).filter(h => (h.lt || 0) === l && !boleh.includes(h.khusus))), bebas = (l, x, z) => H[l].every(h => Math.abs(x - h.dx) >= h.w / 2 + h.r || Math.abs(z - h.dz) >= h.d / 2 + h.r), awal = [Math.round(5.5 * k / q), Math.round(4 * k / q), 0], lihat = new Set([awal.join()]), antre = [awal], sampai = new Set(), bilik = new Set(); let bocor = false;
    while (antre.length) { const [i, j, l] = antre.pop(); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + a) * q, z = (j + c) * q; if (Math.abs(x) > g.w / 2 + 0.6 || z > g.d / 2 + 0.6 || z < -g.d / 2 - 3.7 * k || !bebas(l, x, z)) continue; if (l && (Math.abs(x) > g.w / 2 || Math.abs(z) > g.d / 2)) bocor = true; const m = DG.pindahTingkat(l, x / k, z / k), n = [i + a, j + c, m]; if (lihat.has(n.join())) continue; lihat.add(n.join()); antre.push(n); const r = m !== 2 && (m === 1 ? DG.atas : DG).ruang.find(([, x0, x1, z0, z1]) => x / k >= x0 && x / k < x1 && z / k >= z0 && z / k < z1); if (r) sampai.add(r[0]); if (m !== 2 && x / k < -12.9 && z / k < 2.4 && z / k > -5.3) bilik.add(m + ':' + Math.floor((z / k + 5.5) / 2.025)); } }
    const semua = [...DG.ruang, ...DG.atas.ruang].map(r => r[0]), tertutup = n => (/Mudir/.test(n) && !boleh.includes('mudir')) || (/Ustadz/.test(n) && !boleh.includes('ustadz')), kurang = semua.filter(n => !tertutup(n) && !sampai.has(n)), tembus = semua.filter(n => tertutup(n) && sampai.has(n));
    check(!kurang.length && !tembus.length && !bocor && bilik.size === 8, `kedua lantai Al-Ghozaly tercapai (ukuran ${k}, boleh masuk: ${boleh.join(' dan ') || 'tidak ada'}): ` + [kurang.join(), tembus.join(), bocor, bilik.size]);
  }
  // Pos Security: satu ruangan jaga berpintu samping.
  { const ps = cari('pos'), DP = R.DENAH.pos; ke(ps, -4.2, -1.05); await sleep(500); check(tombol.title === 'Masuk Pos Security', 'tombol masuk muncul di pintu Pos Security: ' + tombol.textContent); const j = await lewat(); check(Q.didalam === 'pos' && Math.abs(y() - 0.16) < 0.05 && j < 1.2, 'masuk Pos Security: ' + [Q.didalam, y(), j.toFixed(2)]); await lewat(); await sleep(400); check(!Q.didalam, 'keluar Pos Security');
    const H = R.halangan({ ...ps, w: DP.w, d: DP.d }); check([[0.4, 0], [-1.2, -0.6], [0.9, 0.9]].every(([x, z]) => H.every(h => Math.abs(x - h.dx) >= h.w / 2 + h.r || Math.abs(z - h.dz) >= h.d / 2 + h.r)), 'lantai Pos Security cukup lega untuk berjalan'); }
  ke(gz, 3, 0); await sleep(1500); check(Math.abs(y() - 0.42) < 0.05 && atap('gazebo').every(o => !o.visible) && [0, 1, 2, 3].every(tampak), 'pemain berdiri di panggung gazebo dan atapnya memudar: ' + y());
  const motor = Q.L.buildings.filter(x => x.type === 'motor'), sekitar = Q.L.buildings.filter(x => x.id.startsWith('gz_')); check(motor.length === 4 && motor.map(m => m.kind).join() === 'matic,matic,bebek,bebek' && motor.every(m => Math.abs(grup(m.id).position.y - 0.1) < 0.02), 'dua motor matic dan dua motor bebek berdiri di lantai semen gazebo');
  check(sekitar.length > 35 && sekitar.every(x => Q.TYPES[x.type] && grup(x.id)?.children.length), 'semua aset di sekitarnya tergambar sendiri-sendiri: ' + sekitar.length);
  const asal = Q.snapshot(); motor[0].x += 1; motor[0].style = { wall: '#2f62b5' }; cari('wudhu').kind = 'kiri'; Q.L.buildings.splice(Q.L.buildings.findIndex(x => x.type === 'gerobak'), 1); Q.rebuildEverything();
  check(grup(motor[0].id).position.x === motor[0].x && !Q.L.buildings.some(x => x.type === 'gerobak'), 'aset gazebo bisa digeser, diwarnai, dan dihapus'); Q.applySnapshot(asal); Q.rebuildEverything(); ke(cari('masjid'), 0, 20); await sleep(300);
}
for (const [n, x] of [['santri', A], ['santri setelah muat ulang', A2], ['mudir', M], ['mudir kedua', U], ['ospen', O], ['santri putri', N], ['tamu', G]]) check(!x.errors.length, `tanpa galat skrip (${n}): ${x.errors.slice(0, 3).join(' | ')}`);
console.log(`lolos ${ok}, gagal ${bad}`);
for (const x of [A2, M, O, N, G]) x.tutup();
rt.close(); server.close(); db.close(); process.exit(bad ? 1 : 0);
