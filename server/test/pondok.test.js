import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ASET, GUNA } from '../src/pondok-benda.js';
import { KELOMPOK } from '../src/pondok-benda.js';
import { ATURAN, PONDOK, TINGKAT, buatPondok, kePeta, keDenah, simpanMemori, tingkatDari } from '../src/pondok.js';

const layout = JSON.parse(readFileSync(new URL('../../SantriQuest - NURUL HAYAH 4 - Tata Letak.json', import.meta.url), 'utf8'));
const G = id => layout.buildings.find(b => b.id === id), SORE = Date.UTC(2026, 11, 28, 9);   // Senin, 28 Desember 2026, pukul 16.00 WIB
/** Pondok dengan jam yang bisa dimajukan dan pemain tanpa sambungan. */
function siap({ mulai = SORE, simpan = simpanMemori() } = {}) {
  let t = mulai; const orang = { L: new Map(), P: new Map() }, pesan = [];
  const P = buatPondok({ simpan, sekarang: () => t, acak: () => 0.5, kirim: (c, o) => c.kotak.push(o), siar: (w, o) => { pesan.push({ w, ...o }); for (const c of orang[w].values()) c.kotak.push(o); },
    pemain: w => orang[w].values(), bolehMain: r => r !== 'tamu', atur: r => r === 'asatidz', motor: r => (r === 'santri' || r === 'ospen' ? 'izin' : r === 'tamu' ? null : 'bebas') });
  P.pakaiPeta(() => ({ rev: 1, layout }));
  const masuk = (id, w = 'L', role = 'santri') => { const c = { me: { id, name: 'P' + id, role, can: role === 'asatidz' ? ['moderasi'] : [] }, world: w, x: 0, z: 60, l: 0, kotak: [] }; orang[w].set(id, c); P.masuk(c); return c; };
  const ke = (c, g, x, z) => { const p = kePeta(G(g), PONDOK[g], x, z); c.x = p.x; c.z = p.z; P.gerak(c, { m: 1 }, 1); };
  const a = (c, a, d = {}) => { c.kotak.length = 0; P.pesan(c, { t: 'aksi', a, ...d }); return c.kotak; };
  const maju = (detik, tiap = () => {}) => { for (let i = 0; i < detik; i++) { t += 1000; tiap(); P.detak(); } };
  const keBenda = (c, id) => { for (const [g, p] of Object.entries(PONDOK)) { const b = p.benda.find(x => x.id === id); if (b) ke(c, g, b.x, b.z); } };
  return { P, simpan, masuk, ke, keBenda, a, maju, pesan, orang, jam: v => { t = v; }, status: c => c.kotak.findLast(m => m.t === 'status') };
}
const tolakan = k => k.find(m => m.t === 'aksi-tolak')?.alasan;
/** Menyapu satu ruangan sampai sapunya kembali. */
function sapu(S, c, ruang, id = 'sapu-1') {
  S.keBenda(c, id); S.a(c, 'ambil', { b: id });
  const [x0, x1, z0, z1] = PONDOK.multimedia.ruang[ruang].kotak; S.ke(c, 'multimedia', (x0 + x1) / 2, (z0 + z1) / 2);
  const k = S.a(c, 'mulai', { ruang }), t = k.find(m => m.t === 'tugas')?.tugas; if (!t) return k;
  t.titik.forEach((p, i) => { S.maju(1); c.x = p.x; c.z = p.z; S.a(c, 'usap', { i }); });
  S.keBenda(c, 'tong-1'); S.a(c, 'buang', { b: 'tong-1' }); S.keBenda(c, id); return S.a(c, 'kembali');
}

test('letak denah dan letak peta saling membalik, juga untuk gedung yang diputar', () => {
  for (const g of ['multimedia', 'masjid', 'wudhu', 'ghozaly']) { const p = kePeta(G(g), PONDOK[g], 3, -2), q = keDenah(G(g), PONDOK[g], p.x, p.z); assert.ok(Math.hypot(q.x - 3, q.z + 2) < 1e-9, g); }
});

test('KUNCI Tahap 1: dua pemain tidak bisa memegang benda yang sama', () => {
  const S = siap(), a = S.masuk(1), b = S.masuk(2);
  for (const [id, aksi] of [['sapu-1', 'ambil'], ['lab-3', 'duduk'], ['kursi-1', 'angkat'], ['mandi-mm', 'mandi']]) {
    S.keBenda(a, id); S.keBenda(b, id);
    S.a(a, aksi, { b: id }); assert.match(tolakan(S.a(b, aksi, { b: id })), /sedang dipakai pemain lain/, id);
    assert.equal(S.P.pegang.L.get(id).id, 1);
    if (aksi === 'mandi') S.maju(9); else S.a(a, aksi === 'duduk' ? 'selesai' : 'letakkan'); assert.equal(S.P.pegang.L.has(id), false, id + ' dilepas');
  }
  // Dunia putra dan putri terpisah: benda yang sama bisa dipakai di masing-masing dunia.
  const p = S.masuk(3, 'P'); S.keBenda(a, 'lab-3'); S.keBenda(p, 'lab-3'); S.a(a, 'duduk', { b: 'lab-3' }); assert.equal(tolakan(S.a(p, 'duduk', { b: 'lab-3' })), undefined); assert.equal(S.P.pegang.P.get('lab-3').id, 3);
});

test('hanya satu benda di tangan, dan harus dekat', () => {
  const S = siap(), a = S.masuk(1); S.keBenda(a, 'sapu-1'); S.a(a, 'ambil', { b: 'sapu-1' });
  assert.match(tolakan(S.a(a, 'ambil', { b: 'sapu-2' })), /sudah membawa/);
  S.a(a, 'letakkan'); a.x += 30; assert.match(tolakan(S.a(a, 'ambil', { b: 'sapu-1' })), /Dekati/);
});

test('menyapu memberi XP dan Koin setelah sapu dikembalikan, sekali untuk tiap ruangan', () => {
  const S = siap(), a = S.masuk(1), k = sapu(S, a, 'lab'), h = k.find(m => m.t === 'hadiah');
  assert.deepEqual([h.xp, h.koin], [10, 5]); const s = S.status(a); assert.deepEqual([s.xp, s.koin, s.sapu], [10, 5, 1]);
  const t = a.pondok.tenaga; S.maju(1); assert.ok(a.pondok.tenaga < t && a.pondok.tenaga > t - 4, 'lelahnya terasa sedikit demi sedikit'); S.maju(4); assert.ok(Math.abs(a.pondok.tenaga - (t - 10)) < 0.6 && Math.abs(a.pondok.rapi - 90) < 0.6);
  S.keBenda(a, 'sapu-1'); S.a(a, 'ambil', { b: 'sapu-1' }); S.ke(a, 'multimedia', 6, -2); assert.match(tolakan(S.a(a, 'mulai', { ruang: 'lab' })), /sudah kamu sapu/); S.a(a, 'letakkan');
  const xp = ['aula', 'serbaguna'].map(r => sapu(S, a, r).find(m => m.t === 'hadiah').xp); assert.deepEqual(xp, [7, 5], 'ruangan berikutnya di hari yang sama memberi XP lebih sedikit'); assert.equal(S.P.status(1).koin, 15);
});

test('langkah menyapu tidak bisa dilompati, dan jumlah hadiah tidak bisa dikirim dari HP', () => {
  const S = siap(), a = S.masuk(1); S.keBenda(a, 'sapu-1'); S.a(a, 'ambil', { b: 'sapu-1' }); S.ke(a, 'multimedia', 6, -2); S.a(a, 'mulai', { ruang: 'lab' });
  S.keBenda(a, 'tong-1'); assert.match(tolakan(S.a(a, 'buang', { b: 'tong-1' })), /masih kosong/);
  S.keBenda(a, 'sapu-1'); assert.equal(S.a(a, 'kembali', { xp: 999, koin: 999 }).some(m => m.t === 'hadiah'), false); assert.equal(S.P.status(1).xp, 0);
  for (const j of ['hadiah', 'constructor', 'toString', '__proto__']) assert.equal(S.a(a, j, { xp: 5 }).length, 0);
});

test('benda kembali sendiri bila pemegangnya diam 30 detik, pergi jauh, atau sambungannya putus', () => {
  const S = siap(), a = S.masuk(1); S.keBenda(a, 'kursi-1'); S.a(a, 'angkat', { b: 'kursi-1' }); S.maju(29); assert.ok(S.P.pegang.L.has('kursi-1')); S.maju(3); assert.equal(S.P.pegang.L.has('kursi-1'), false);
  S.a(a, 'angkat', { b: 'kursi-1' }); a.x += 80; S.P.gerak(a, { m: 1 }, 1); S.maju(1); assert.equal(S.P.pegang.L.size, 0);
  S.keBenda(a, 'sapu-1'); S.a(a, 'ambil', { b: 'sapu-1' }); S.P.keluar(a); assert.equal(S.P.pegang.L.size, 0);
  const b = S.masuk(2); S.keBenda(b, 'lab-1'); S.a(b, 'duduk', { b: 'lab-1' }); S.maju(120); assert.ok(S.P.pegang.L.has('lab-1'), 'duduk tidak dibatasi 30 detik');
});

test('memindahkan benda: garis bantu, area, pintu, benda lain, dan pemain lain', () => {
  const S = siap(), a = S.masuk(1), b = S.masuk(2), g = G('multimedia'), M = PONDOK.multimedia;
  const taruh = (x, z, r = 0) => { S.ke(a, 'multimedia', x, z + 1); const p = kePeta(g, M, x, z); return S.a(a, 'taruh', { x: p.x, z: p.z, h: r }); };
  S.keBenda(a, 'kursi-1'); S.a(a, 'angkat', { b: 'kursi-1' });
  assert.match(tolakan(taruh(-2, 3)), /Ruang Serbaguna/); assert.match(tolakan(taruh(-6, 0.5)), /pintu/); assert.match(tolakan(taruh(-7.5, -4.6)), /benda lain/);
  S.ke(b, 'multimedia', -9, -2); assert.match(tolakan(taruh(-9.1, -2.1)), /pemain/); assert.ok(S.P.pegang.L.has('kursi-1'), 'masih dipegang');
  S.ke(b, 'multimedia', 3, 3); assert.equal(tolakan(taruh(-9.1, -2.1)), undefined); const l = S.P.letak.L.get('kursi-1'); assert.deepEqual([l.x, l.z, l.oleh], [-9, -2, 'P1']); assert.equal(S.P.pegang.L.size, 0);
  assert.equal(S.P.letak.P.size, 0, 'dunia putri tidak ikut berubah');
  assert.match(tolakan(S.a(a, 'rapikan', { area: 'serbaguna' })), /Asatidz/); const u = S.masuk(9, 'L', 'asatidz'); assert.deepEqual(u.kotak.find(m => m.t === 'pondok').oleh, [['kursi-1', 'P1']]); S.a(u, 'rapikan', { area: 'serbaguna' }); assert.equal(S.P.letak.L.size, 0);
});

test('letak benda bertahan setelah server dimulai ulang, dan kembali ke susunan resmi pukul 03.00', () => {
  const S = siap(), a = S.masuk(1), p = kePeta(G('multimedia'), PONDOK.multimedia, -9, -2); S.keBenda(a, 'kursi-1'); S.a(a, 'angkat', { b: 'kursi-1' }); S.ke(a, 'multimedia', -9, -1); S.a(a, 'taruh', { x: p.x, z: p.z, h: 0 });
  const T = siap({ simpan: S.simpan }); assert.equal(T.P.letak.L.size, 1);
  T.jam(SORE + 11 * 3600e3 + 60e3); T.P.detak(); assert.equal(T.P.letak.L.size, 0); assert.equal(siap({ simpan: S.simpan }).P.letak.L.size, 0);
});

test('hadiah berhenti pada jam sekolah dan istirahat malam; hari Ahad pagi tetap buka', () => {
  const S = siap(), jam = (h, j) => S.P.tutup(Date.UTC(2026, 11, h, j - 7));
  assert.equal(jam(28, 8), 'sekolah'); assert.equal(jam(28, 12.5), null); assert.equal(jam(28, 14), 'sekolah'); assert.equal(jam(28, 16), null); assert.equal(jam(28, 22), 'malam'); assert.equal(jam(29, 3), 'malam'); assert.equal(jam(27, 9), null);
  const T = siap({ mulai: Date.UTC(2026, 11, 28, 1) }), a = T.masuk(1), h = sapu(T, a, 'lab').find(m => m.t === 'hadiah'); assert.deepEqual([h.xp, h.koin], [0, 0]); assert.match(h.catatan, /jam sekolah/);
  T.jam(SORE); assert.ok(sapu(T, a, 'lab').find(m => m.t === 'hadiah').xp === 10, 'ruangan yang disapu saat hadiah tutup tidak menghabiskan jatah');
});

test('batas harian XP 100 dan Koin 60, dan XP belajar hanya sekali untuk tiap misi', () => {
  const S = siap(), a = S.masuk(1); assert.equal(S.P.belajar(1, 7, 20, a), 20); assert.equal(S.P.belajar(1, 7, 20, a), 0); assert.equal(S.P.belajar(1, 8, 50, a), 50); assert.equal(S.P.belajar(1, 9, 100, a), 30); assert.equal(S.P.status(1).xpHari, ATURAN.xpHari); assert.equal(S.P.status(1).koin, 0);
  a.pondok.koinHari = 58; a.pondok.xpHari = 0; const h = sapu(S, a, 'lab').find(m => m.t === 'hadiah'); assert.equal(h.koin, 2);
  S.jam(SORE + 86400e3); assert.equal(S.P.belajar(1, 10, 15, a), 15, 'hari berikutnya batasnya dimulai lagi');
});

test('status: lari, duduk, makan, mandi, dan hari baru', () => {
  const S = siap(), a = S.masuk(1); S.maju(120, () => S.P.gerak(a, { m: 1, r: 1 }, 1)); assert.ok(Math.abs(a.pondok.tenaga - 90) < 0.2, 'lari -5 per menit'); assert.ok(Math.abs(a.pondok.kenyang - 97) < 0.1, 'lari membuat lebih cepat lapar');
  S.P.gerak(a, { m: 0 }, 0); S.keBenda(a, 'lab-1'); S.P.gerak(a, { m: 0 }, 0); S.a(a, 'duduk', { b: 'lab-1' }); a.pondok.tenaga = 40; S.maju(60); assert.ok(Math.abs(a.pondok.tenaga - 50) < 0.2, 'duduk +10 per menit'); a.pondok.kenyang = 10; S.maju(60); assert.ok(Math.abs(a.pondok.tenaga - 55) < 0.3, 'lapar: pulih separuh'); S.a(a, 'selesai');
  const k = G('kedai'), p = kePeta(k, {}, 0, k.d / 2 + 1); for (let i = 0; i < 3; i++) { a.x = p.x; a.z = p.z; S.a(a, 'makan', { b: 'makan-gratis' }); assert.equal(a.sibuk.nama, 'makan'); const k0 = a.pondok.kenyang = 30; S.maju(3); assert.ok(a.pondok.kenyang > k0 + 8 && a.pondok.kenyang < k0 + 25, 'kenyang naik pelan-pelan'); S.maju(7); assert.ok(Math.abs(a.pondok.kenyang - 70) < 0.6); } assert.match(tolakan(S.a(a, 'makan', { b: 'makan-gratis' })), /tiga kali/);
  a.pondok.rapi = 10; S.keBenda(a, 'mandi-w2'); S.a(a, 'mandi', { b: 'mandi-w2' }); S.maju(9); assert.ok(Math.abs(a.pondok.rapi - 70) < 0.6); assert.equal(S.P.pegang.L.size, 0);
  a.pondok.tenaga = 5; S.keBenda(a, 'sapu-1'); S.a(a, 'ambil', { b: 'sapu-1' }); S.ke(a, 'multimedia', 6, -2); assert.match(tolakan(S.a(a, 'mulai', { ruang: 'lab' })), /Tenaga/); S.a(a, 'letakkan');
  S.jam(SORE + 86400e3); S.P.detak(); assert.ok(a.pondok.tenaga >= 80 && a.pondok.rapi >= 80);
});

test('Tas muat 12 benda, dan alas kaki tercatat menurut gedungnya', () => {
  const S = siap(), a = S.masuk(1); S.keBenda(a, 'galon-1'); for (let i = 0; i < 12; i++) S.a(a, 'isi', { b: 'galon-1' }); assert.match(tolakan(S.a(a, 'isi', { b: 'galon-1' })), /penuh/); assert.equal(a.pondok.tas.length, 12);
  a.pondok.kenyang = 50; S.a(a, 'tas', { i: 0 }); assert.equal(a.pondok.tas.length, 11); S.maju(4); assert.ok(Math.abs(a.pondok.kenyang - 55) < 0.2); S.a(a, 'tas', { i: 99 }); S.a(a, 'tas', { i: -1 }); assert.equal(a.pondok.tas.length, 11);
  S.ke(a, 'multimedia', 0, 8); S.a(a, 'alas', { g: 'multimedia' }); assert.equal(a.pondok.alas, 'multimedia'); assert.ok(S.pesan.some(m => m.t === 'alas' && m.g === 'multimedia' && m.id === 1)); a.x += 90; assert.match(tolakan(S.a(a, 'alas', { g: 'ghozaly' })), /Dekati/);
  assert.match(tolakan(S.a(a, 'alas', { g: null })), /Sandalmu ada di depan Gedung Multimedia/, 'sandal tidak terpakai sendiri dari jauh'); assert.equal(a.pondok.alas, 'multimedia'); S.ke(a, 'ghozaly', 0, 6); S.a(a, 'alas', { g: 'ghozaly' }); assert.equal(a.pondok.alas, 'multimedia', 'sandalnya tetap di tempat semula walau masuk gedung lain');
  S.maju(30); assert.equal(a.pondok.alas, 'multimedia', 'menunggu lama pun tidak terpakai sendiri'); S.ke(a, 'multimedia', 0, 8); S.a(a, 'alas', { g: null }); assert.equal(a.pondok.alas, null); S.a(a, 'alas', { g: 'multimedia', p: 2 }); assert.equal(a.pondok.alas, 'multimedia#2', 'sandal ditaruh di pintu yang dilewati'); S.a(a, 'alas', { g: null }); assert.equal(a.pondok.alas, null);
  assert.equal(S.a(a, 'alas', { g: 'constructor' }).length, 0); assert.equal(S.a(a, 'alas', { g: 'kedai' }).length, 0);
});

test('Tamu bisa duduk dan melepas alas kaki, tetapi tidak memakai benda lain', () => {
  const S = siap(), t = S.masuk(1, 'L', 'tamu'); S.keBenda(t, 'sapu-1'); assert.match(tolakan(S.a(t, 'ambil', { b: 'sapu-1' })), /Tamu/); S.keBenda(t, 'lab-1'); assert.equal(tolakan(S.a(t, 'duduk', { b: 'lab-1' })), undefined); assert.ok(S.P.pegang.L.has('lab-1'));
});

test('Tingkat mengikuti tabel aturan', () => {
  assert.equal(TINGKAT.length, 10); assert.deepEqual([0, 149, 150, 6200, 9999].map(x => tingkatDari(x).no), [1, 1, 2, 10, 10]); assert.equal(tingkatDari(6200).naik, null);
  const selisih = TINGKAT.slice(1).map((t, i) => t[0] - TINGKAT[i][0]); assert.ok(selisih.every((d, i) => !i || d > selisih[i - 1]), 'tiap Tingkat lebih lama dari sebelumnya'); assert.ok(TINGKAT[9][0] / ATURAN.xpHari >= 60, 'Tingkat 10 paling cepat dua bulan');
  const id = Object.values(PONDOK).flatMap(p => p.benda.map(b => b.id)); assert.equal(new Set(id).size, id.length, 'id benda tidak kembar');
});

test('benda kecil: setiap kegiatan yang dipasang ada aturannya, dan ruangan pribadi tetap terjaga', () => {
  for (const b of [...Object.values(PONDOK).flatMap(p => p.benda), ...Object.values(ASET)]) for (const k of b.guna || []) assert.ok(GUNA[k]?.aksi && GUNA[k].lama >= 1000 && GUNA[k].selesai, k);
  const S = siap(), a = S.masuk(1), w = PONDOK.multimedia.benda.find(b => b.nama === 'Wastafel'); S.keBenda(a, w.id); a.pondok.rapi = 40;
  assert.equal(S.a(a, 'guna', { b: w.id, k: 'siram' }).length, 0, 'wastafel tidak bisa menyiram tanaman'); S.a(a, 'guna', { b: w.id, k: 'cuci' }); assert.ok(S.pesan.some(m => m.t === 'laku' && m.id === 1 && m.pose === 'kerja'));
  const b = S.masuk(2); S.keBenda(b, w.id); assert.match(tolakan(S.a(b, 'guna', { b: w.id, k: 'cuci' })), /sedang dipakai/); S.maju(5); assert.ok(Math.abs(a.pondok.rapi - 45) < 0.3); assert.equal(a.pondok.xp, 1); assert.equal(S.P.pegang.L.size, 0);
  const pribadi = PONDOK.ghozaly.benda.find(x => x.khusus === 'mudir' && x.jenis === 'duduk'); S.keBenda(a, pribadi.id); assert.equal(S.a(a, 'duduk', { b: pribadi.id }).length, 0); assert.equal(S.P.pegang.L.size, 0);
});

test('XP dari benda kecil terbatas: dua kali sehari tiap jenis, paling banyak 20', () => {
  const S = siap(), a = S.masuk(1), pakai = (id, k) => { S.keBenda(a, id); S.a(a, 'guna', { b: id, k }); a.pondok.tenaga = 90; S.maju(GUNA[k].lama / 1000 + 1); }, B = PONDOK.multimedia.benda, w = B.find(b => b.nama === 'Wastafel').id;
  for (let i = 0; i < 5; i++) pakai(w, 'cuci'); assert.equal(a.pondok.xp, 2);
  for (const p of Object.values(PONDOK)) for (const b of p.benda) if (b.jenis === 'guna' && !b.khusus && !b.lt) for (const k of b.guna) pakai(b.id, k); assert.equal(a.pondok.xp, ATURAN.xpKecil);
});

test('aset di peta langsung bisa dipakai, dan ikut berubah saat peta berganti', () => {
  const S = siap(), a = S.masuk(1), t = layout.buildings.find(b => b.type === 'tanaman'); a.x = t.x; a.z = t.z + 1.5; S.a(a, 'guna', { b: 'a:' + t.id, k: 'siram' }); assert.equal(a.sibuk?.nama, 'guna'); S.maju(6); assert.equal(a.pondok.xp, 2);
  S.P.pakaiPeta(() => ({ rev: 2, layout: { buildings: layout.buildings.filter(b => b.id !== t.id).concat({ id: 'b1', type: 'bangku', x: 0, z: 60, w: 1.5, d: 0.5, rot: 90 }) } })); a.x = 0; a.z = 61; S.a(a, 'duduk', { b: 'a:b1' }); assert.ok(S.P.pegang.L.has('a:b1')); assert.equal(S.P.benda('a:' + t.id), undefined);
});

test('jajan memakai Koin dan masuk ke Tas', () => {
  const S = siap(), a = S.masuk(1), g = layout.buildings.find(b => b.type === 'gerobak'); a.x = g.x; a.z = g.z + 1.5; assert.match(tolakan(S.a(a, 'beli', { b: 'a:' + g.id })), /belum cukup/); a.pondok.koin = 7; S.a(a, 'beli', { b: 'a:' + g.id }); assert.deepEqual([a.pondok.koin, a.pondok.tas], [2, ['gorengan']]);
});

const MOTOR = layout.buildings.filter(b => b.type === 'motor').map(b => 'a:' + b.id), keMotor = (S, c, id = MOTOR[0]) => { const b = S.P.letak[c.world].get(id) || layout.buildings.find(x => 'a:' + x.id === id); c.x = b.x; c.z = b.z + 1; S.P.gerak(c, { m: 1 }, 1); };
test('KUNCI motor: santri dan OSPEN wajib izin guru, dan izinnya hanya bisa diberikan Asatidz atau Mudir', () => {
  const S = siap(), a = S.masuk(1), o = S.masuk(2, 'L', 'ospen'), u = S.masuk(9, 'P', 'asatidz');
  for (const c of [a, o]) { keMotor(S, c); assert.match(tolakan(S.a(c, 'naik', { b: MOTOR[0] })), /wajib minta izin guru/); }
  S.a(a, 'izin', { k: 0 }); assert.match(tolakan(S.a(a, 'naik', { b: MOTOR[0] })), /menunggu/); assert.match(tolakan(S.a(a, 'izin', { k: 1 })), /menunggu/);
  const d = u.kotak.findLast(m => m.t === 'izin-daftar').daftar; assert.deepEqual([d.length, d[0].nama, d[0].alasan, d[0].dunia], [1, 'P1', 'Membeli keperluan pondok', 'L'], 'guru di dunia lain juga menerimanya');
  for (const c of [a, o]) { assert.match(tolakan(S.a(c, 'izin-jawab', { no: d[0].no, setuju: true })), /Hanya Asatidz/); } assert.equal(S.P.daftarIzin()[0].status, 'menunggu');
  S.a(u, 'izin-jawab', { no: d[0].no, setuju: true, menit: 9999 }); assert.equal(S.status(a).izin.status, 'setuju'); S.a(a, 'naik', { b: MOTOR[0] }); assert.equal(S.P.pegang.L.get(MOTOR[0]).id, 1);
  assert.match(tolakan(S.a(o, 'naik', { b: MOTOR[0] })), /sedang dipakai/); S.maju(14 * 60 + 5, () => S.P.gerak(a, { m: 1 }, 1)); assert.ok(a.kotak.some(m => /tinggal 1 menit/.test(m.teks || ''))); assert.ok(S.P.pegang.L.has(MOTOR[0]));
  a.x = 5; a.z = 40; S.maju(60, () => S.P.gerak(a, { m: 1 }, 1)); assert.equal(S.P.pegang.L.has(MOTOR[0]), false, 'izin habis: motor terparkir sendiri'); assert.deepEqual([S.P.letak.L.get(MOTOR[0]).x, S.P.letak.L.get(MOTOR[0]).z], [5, 40]); assert.match(tolakan(S.a(a, 'naik', { b: MOTOR[0] })), /wajib/);
});

test('izin motor: ditolak, dicabut saat berjalan, tersimpan saat guru belum masuk, dan guru tidak perlu izin', () => {
  const S = siap(), a = S.masuk(1); S.a(a, 'izin', { k: 99 }); assert.equal(S.P.daftarIzin().length, 0); assert.match(S.a(a, 'izin', { k: 1 }).find(m => m.t === 'aksi-info').teks, /Belum ada guru/);
  const u = S.masuk(9, 'L', 'asatidz'), no = u.kotak.find(m => m.t === 'izin-daftar').daftar[0].no; S.a(u, 'izin-jawab', { no, setuju: false }); assert.equal(S.status(a).izin.status, 'tolak'); assert.match(tolakan(S.a(a, 'izin', { k: 1 })), /Tunggu sebentar/);
  S.maju(61); S.a(a, 'izin', { k: 1 }); const no2 = S.P.daftarIzin()[0].no; S.a(u, 'izin-jawab', { no: no2, setuju: true, menit: 30 }); keMotor(S, a); S.a(a, 'naik', { b: MOTOR[0] }); assert.ok(S.P.pegang.L.has(MOTOR[0])); S.a(u, 'izin-cabut', { no: no2 }); assert.equal(S.P.pegang.L.size, 0); assert.match(tolakan(S.a(a, 'naik', { b: MOTOR[0] })), /wajib/);
  keMotor(S, u, MOTOR[1]); S.a(u, 'naik', { b: MOTOR[1] }); assert.equal(S.P.pegang.L.get(MOTOR[1]).id, 9); u.x = 10; u.z = 50; S.P.keluar(u); assert.deepEqual([S.P.letak.L.get(MOTOR[1]).x, S.P.pegang.L.size], [10, 0], 'sambungan putus: motor terparkir di tempat terakhir');
  const T = siap({ simpan: S.simpan }); T.masuk(1); assert.equal(T.P.letak.L.get(MOTOR[1]).x, 10, 'letak motor bertahan setelah server dimulai ulang'); T.jam(SORE + 12 * 3600e3); T.P.detak(); assert.equal(T.P.letak.L.size, 0, 'pukul 03.00 kembali ke parkiran');
});

test('komputer lab menyala saat dipakai dan mati saat pemainnya berdiri', () => {
  const S = siap(), a = S.masuk(1); S.keBenda(a, 'lab-2'); S.a(a, 'komputer'); assert.equal(S.P.nyala.L.size, 0); S.a(a, 'duduk', { b: 'lab-2' }); S.a(a, 'komputer'); assert.ok(S.P.nyala.L.has('lab-2')); S.a(a, 'selesai'); assert.equal(S.P.nyala.L.size, 0);
});

test('daftar Kegiatan: semua kegiatan kecil ada kelompoknya, dan status menyebut yang hadiahnya sudah diambil', () => {
  assert.deepEqual(Object.values(KELOMPOK).flat().sort(), Object.keys(GUNA).sort());
  const S = siap(), a = S.masuk(1), w = PONDOK.multimedia.benda.find(b => b.nama === 'Wastafel').id, K = a.kotak.find(m => m.t === 'pondok').aturan, status = () => a.kotak.filter(m => m.t === 'status').at(-1);
  assert.equal(K.kegiatan.length, Object.keys(GUNA).length); assert.deepEqual(K.kegiatan.find(x => x.k === 'cuci'), { k: 'cuci', grup: 'diri', lama: 3500, xp: 1, koin: 0, kali: 2 }); assert.deepEqual(status().guna, {});
  S.keBenda(a, w); S.a(a, 'guna', { b: w, k: 'sikatgigi' }); assert.deepEqual((({ k, pose }) => [k, pose])(S.pesan.filter(m => m.t === 'laku').at(-1)), ['sikatgigi', 'gigi'], 'pemain lain tahu kegiatannya, supaya alatnya tampak');
  S.maju(6); assert.deepEqual(status().guna, { sikatgigi: 1 }); assert.equal(status().xpKecil, 1);
});

test('setiap kegiatan punya alat di web/kegiatan.js dan gerakan di karakter.js', async () => {
  const { readFileSync } = await import('node:fs'), klien = readFileSync(new URL('../../web/kegiatan.js', import.meta.url), 'utf8'), tokoh = readFileSync(new URL('../../sumber/karakter.js', import.meta.url), 'utf8');
  for (const [k, v] of Object.entries(GUNA)) { assert.match(klien, new RegExp(`[ {]${k}: \\{`), k); assert.ok(tokoh.includes(`nama === '${v.pose || 'kerja'}'`), v.pose); }
});
