/* Isi masjid dan perabot yang bisa dipindah (src/masjid.js, src/perabot.js, src/pondok.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { susun, tulis } from '../alat/perabot.mjs';
import '../../web/gulungan.js';
import '../../web/tangga.js';
import { BATAS, LAJUR, LEBAR, MEJA_QURAN, PANJANG, SAF, SALAT, diHalaman, didalamBatas, gelarSajadah, gerakanSalat, tempatQuran, tepiBatas } from '../src/masjid.js';
import DATA from '../src/perabot.js';
import { ATURAN, KEGIATAN, PONDOK, alasanLetak, bertindih, buatPondok, hariKe, kePeta, simpanMemori } from '../src/pondok.js';

const GL = globalThis.SQGulungan, TG = globalThis.SQTangga, layout = JSON.parse(readFileSync(new URL('../../SantriQuest - NURUL HAYAH 4 - Tata Letak.json', import.meta.url), 'utf8')), G = id => layout.buildings.find(b => b.id === id), SORE = Date.UTC(2026, 11, 28, 9);
function siap(simpan = simpanMemori(), bangunan = layout.buildings) {
  let t = SORE; const orang = { L: new Map(), P: new Map() }, pesan = [], toa = [];
  const P = buatPondok({ simpan, sekarang: () => t, acak: () => 0.5, kirim: (c, o) => c.kotak.push(o), siar: (w, o) => { pesan.push({ w, ...o }); for (const c of orang[w].values()) c.kotak.push(o); }, pemain: w => orang[w].values(), bolehMain: r => r !== 'tamu', atur: r => r === 'asatidz', motor: () => 'bebas', bolehToa: c => (c.bisu ? 'Kamu sedang dibisukan moderator.' : null), toa: (w, x) => toa.push(x) });
  P.pakaiPeta(() => ({ rev: 1, layout: { buildings: bangunan } }));
  const masuk = (id, role = 'santri') => { const c = { me: { id, name: 'P' + id, role, can: role === 'asatidz' ? ['moderasi'] : [] }, world: 'L', x: 0, z: 60, l: 0, kotak: [] }; orang.L.set(id, c); P.masuk(c); return c; };
  const ke = (c, g, x, z) => { const p = kePeta(G(g), PONDOK[g], x, z); c.x = p.x; c.z = p.z; P.gerak(c, { m: 1 }, 0); }, a = (c, a, d = {}) => { c.kotak.length = 0; P.pesan(c, { t: 'aksi', a, ...d }); return c.kotak; };
  return { P, simpan, pesan, toa, masuk, ke, a, maju: (s, f = () => {}) => { for (let i = 0; i < s; i++) { t += 1000; f(); P.detak(); } }, lewat: ms => { t += ms; }, taruh: (c, g, x, z, h = 0) => { const p = kePeta(G(g), PONDOK[g], x, z); return a(c, 'taruh', { x: p.x, z: p.z, h: h - (G(g).rot || 0) * Math.PI / 180 }); } };
}
const tolakan = k => k.find(m => m.t === 'aksi-tolak')?.alasan, benda = (g, id) => PONDOK[g].benda.find(b => b.id === id);

test('perabot.js sama dengan denah di sumber/ (jalankan node alat/perabot.mjs bila denahnya berubah)', () => { assert.equal(readFileSync(new URL('../src/perabot.js', import.meta.url), 'utf8'), tulis(susun())); });

test('KUNCI perabot: kursi dan meja bisa dipindah, komputer dan mejanya tidak', () => {
  const n = {}; for (const p of Object.values(PONDOK)) for (const b of p.benda) if (b.perabot) n[b.nama] = (n[b.nama] || 0) + 1; assert.ok(n.Bangku === 15 && n.Kursi >= 10 && n['Bangku panjang'] === 9 && n.Sofa === 2 && n.Meja >= 1 && n['Meja jaga'] === 1, JSON.stringify(n));
  assert.ok(!DATA.multimedia.pindah.some(b => /^meja/.test(b.rupa)), 'semua meja di Gedung Multimedia ada komputernya, jadi tetap'); for (const p of Object.values(PONDOK)) for (const b of p.benda) if (b.jenis === 'duduk') assert.ok(b.induk && p.benda.some(x => x.id === b.induk), b.id + ' menempel pada kursinya');
  for (const [g, D] of Object.entries(DATA)) for (const b of D.pindah) for (const h of D.halang) if ((b.lt || 0) === h[4]) assert.ok(!bertindih(b, { x: h[0], z: h[1], w: h[2], d: h[3], a: 0 }, -0.05), `${g}: ${b.id} sejak awal tidak menembus apa pun`);
});

test('perabot dipindah: tidak menembus dinding, perabot lain, pintu, atau pemain, dan tempat duduknya ikut', () => {
  const S = siap(), a = S.masuk(1), b = S.masuk(2), id = 'p-multimedia-bangku-3', q = benda('multimedia', id); S.ke(a, 'multimedia', q.x, q.z - 0.5); S.a(a, 'angkat', { b: id }); assert.equal(S.P.pegang.L.get(id).id, 1);
  const kursi = PONDOK.multimedia.benda.find(x => x.induk === id); S.ke(b, 'multimedia', q.x, q.z - 0.5); assert.match(tolakan(S.a(b, 'duduk', { b: kursi.id })), /sedang dipindahkan/);
  S.ke(a, 'multimedia', 6, 0); assert.match(tolakan(S.taruh(a, 'multimedia', 7, -1.25)), /Terhalang/); S.ke(b, 'multimedia', 6, 0.9); assert.match(tolakan(S.taruh(a, 'multimedia', 6, 0.9)), /Ada pemain/); S.ke(b, 'multimedia', 0, 3); assert.match(tolakan(S.taruh(a, 'multimedia', 14, 0)), /muat|jauh/);
  assert.equal(tolakan(S.taruh(a, 'multimedia', 6, 1)), undefined); const l = S.P.letak.L.get(id); assert.deepEqual([l.x, l.z], [6, 1]); const m = S.pesan.findLast(x => x.t === 'taruh'); assert.equal(m.anak[0].b, kursi.id); S.ke(b, 'multimedia', 6, 1.4); assert.equal(tolakan(S.a(b, 'duduk', { b: kursi.id })), undefined); assert.match(tolakan(S.a(a, 'angkat', { b: id })), /masih dipakai/);
  S.a(b, 'komputer'); assert.equal(S.P.nyala.L.size, 0, 'bangku yang dipindah tidak menyalakan komputernya dari jauh'); S.a(b, 'selesai'); const T = siap(S.simpan); assert.deepEqual([T.P.letak.L.get(id).x, T.P.letak.L.get(id).z], [6, 1], 'bertahan setelah server dimulai ulang');
  const u = S.masuk(9, 'asatidz'); S.a(u, 'rapikan', { g: 'multimedia' }); assert.equal(S.P.letak.L.size, 0); S.a(a, 'rapikan', { g: 'multimedia' }); assert.match(tolakan(a.kotak), /Hanya Asatidz/);
});

test('perabot di ruangan pribadi tetap di sana, dan bangku halaman tidak menembus bangunan', () => {
  const p = DATA.ghozaly.pindah.find(b => b.khusus === 'mudir'); assert.ok(p); assert.match(alasanLetak('ghozaly', { ...p, x: -4, z: 3.2, a: 0 }, [], [], null) || '', /pribadinya/);
  const S = siap(simpanMemori(), layout.buildings.concat({ id: 'b1', type: 'bangku', x: 0, z: 60, w: 1.5, d: 0.5, rot: 90 }, { id: 'g1', type: 'asrama', x: 6, z: 60, w: 6, d: 6 })), a = S.masuk(1); a.x = 0.9; a.z = 60; S.a(a, 'angkat', { b: 'p:b1' }); assert.ok(S.P.pegang.L.has('p:b1')); a.x = 2; assert.match(tolakan(S.a(a, 'taruh', { x: 3, z: 60, h: 0 })), /Terhalang/);
  assert.equal(tolakan(S.a(a, 'taruh', { x: 1, z: 61, h: 0 })), undefined); S.a(a, 'duduk', { b: 'a:b1' }); assert.ok(S.P.pegang.L.has('a:b1'));
});

test('KUNCI Batas Suci masjid: hanya di depan ketiga pintunya, dan sandalnya menunggu di sana', () => {
  for (const [x, z, v] of [[0, 13.7, 1], [0, 14.1, 0], [0, 12, 1], [0, 0, 1], [0, -10, 1], [12.4, 1, 1], [-12.4, 1, 1], [12.9, 1, 0], [6, 12, 0], [12, 8, 0], [0, 17, 0], [-12, 15, 0], [0, -13, 0]]) assert.equal(didalamBatas(x, z), !!v, `${x},${z}`);
  const t = tepiBatas(0, 15); assert.ok(Math.abs(t.z - 14.3) < 1e-9 && t.nz === 1); assert.equal(BATAS.garis.length, 3); assert.ok(diHalaman(12.5, 15) && diHalaman(0, 0) && !diHalaman(0, 22), 'TOA tetap terdengar di seluruh halaman'); assert.equal(tepiBatas(14, 1).nx, 1); assert.equal(tepiBatas(-14, 1).nx, -1);
  const S = siap(), a = S.masuk(1); S.ke(a, 'masjid', 0, 19); assert.match(tolakan(S.a(a, 'alas', { g: 'masjid' })), /Dekati pintunya/); S.ke(a, 'masjid', 0, 14.5); S.a(a, 'alas', { g: 'masjid' }); assert.match(a.pondok.alas, /^masjid@/); S.ke(a, 'masjid', 0, 8); assert.match(tolakan(S.a(a, 'alas', { g: null })), /di depan pintu/);
  S.ke(a, 'masjid', 0, 12.4); assert.match(tolakan(S.a(a, 'alas', { g: null })), /Keluar dulu/); S.ke(a, 'masjid', 0, 14.2); S.a(a, 'alas', { g: null }); assert.equal(a.pondok.alas, null);
  // sandal yang masih tercatat di tepi halaman (susunan sebelumnya) pindah ke garis terdekat saat pemainnya masuk lagi
  const p = kePeta(G('masjid'), PONDOK.masjid, 0, 18.05), s = { ...a.pondok, alas: `masjid@${p.x},${p.z}` }; S.simpan.simpanStatus(7, s); const b = S.masuk(7); assert.equal(b.pondok.alas, null, 'jauh dari masjid: sandalnya sudah terpakai');
});

test('KUNCI sajadah: 32 lembar dua saf, pas menutup seluruh lantai masjid; sisanya bertumpuk rapi', () => {
  const D = PONDOK.masjid.benda.filter(b => b.jenis === 'sajadah'), G0 = D.filter(b => b.s === 'gulung'); assert.equal(D.length, SAF.length * LAJUR.length); assert.equal(G0.length, 24); assert.equal(new Set(D.map(b => b.id)).size, 32); assert.equal(GL.L, LEBAR, 'panjang gulungan = lebar sajadahnya');
  assert.ok(Math.abs(LAJUR.length * PANJANG - 19.8) < 1e-9 && Math.abs(SAF.length * LEBAR - 19.8) < 0.02, 'menutup 19,8 x 19,8 m'); assert.ok(SAF[0] - LEBAR / 2 >= -8.72 && SAF.at(-1) + LEBAR / 2 <= 11.11, 'tidak masuk ke dinding'); assert.equal(gelarSajadah(0, 0, SAF.flatMap(z => LAJUR.map(x => ({ x, z }))), 99), null, 'lantainya penuh');
  for (const [i, p] of G0.entries()) for (const q of G0.slice(i + 1)) assert.ok(Math.abs(p.z - q.z) >= LEBAR || Math.hypot(p.x - q.x, (p.y || 0) - (q.y || 0)) > 0.279, `${p.id} tidak menembus ${q.id}`);
  for (const b of G0.filter(b => !b.y)) { for (const h of DATA.masjid.halang) assert.ok(!bertindih(GL.kotak(b), { x: h[0], z: h[1], w: h[2], d: h[3], a: 0 }), b.id + ' tidak menembus dinding'); for (const o of PONDOK.masjid.benda) if (o.w) assert.ok(!bertindih(GL.kotak(b), o), `${b.id} tidak menembus ${o.id}`); }
  const S = siap(), u = S.masuk(9, 'asatidz'), a = S.masuk(1), b0 = G0[0], atas = G0.find(b => GL.tertindih(b0, [b]) && !GL.tertindih(b, G0)) || G0.find(b => !GL.tertindih(b, G0)); S.ke(a, 'masjid', 8, b0.z); assert.match(tolakan(S.a(a, 'angkat', { b: b0.id })), /di atasnya/); assert.match(tolakan(S.a(a, 'gelar', { b: b0.id })), /di atasnya/);
  S.a(a, 'angkat', { b: atas.id }); S.ke(a, 'masjid', -3, 1.4); S.a(a, 'gelar', { b: atas.id }); assert.deepEqual([S.P.letak.L.get(atas.id).s, S.P.letak.L.get(atas.id).x], ['gelar', -2.475]); assert.equal(S.P.pegang.L.size, 0);
  S.ke(a, 'masjid', 8, b0.z); assert.match(tolakan(S.a(a, 'gelarsemua', { b: b0.id })), /Hanya Asatidz/); S.ke(u, 'masjid', 8, b0.z); S.a(u, 'gelarsemua', { b: b0.id }); const L = D.map(b => S.P.letak.L.get(b.id) || b); assert.ok(L.every(l => l.s === 'gelar')); assert.equal(new Set(L.map(l => `${l.x},${l.z}`)).size, 32, 'tidak ada yang bertumpuk'); assert.ok(L.every(l => SAF.includes(l.z) && LAJUR.includes(l.x)));
  S.a(u, 'rapikan', { area: 'masjid' }); assert.equal(S.P.letak.L.size, 0);
});

test('KUNCI gulungan sajadah fleksibel: diputar, merapat ke samping, ditumpuk, dan selalu mendapat tempat yang tidak menembus apa pun', () => {
  const S = siap(), a = S.masuk(1), D = PONDOK.masjid.benda.filter(b => b.jenis === 'sajadah'), isi = () => D.map(b => ({ a: 0, ...(S.P.letak.L.get(b.id) || b), id: b.id })).filter(b => b.s === 'gulung' && !S.P.pegang.L.has(b.id)), puncak = () => isi().find(b => !GL.tertindih(b, isi()) && !S.P.letak.L.has(b.id)), l = id => S.P.letak.L.get(id);
  const angkat = () => { const b = puncak(); S.ke(a, 'masjid', b.x - Math.sign(b.x) * 1.2, b.z); assert.equal(tolakan(S.a(a, 'angkat', { b: b.id })), undefined, b.id); S.ke(a, 'masjid', 0, 4.6); return b.id; };
  const p = angkat(); assert.equal(tolakan(S.taruh(a, 'masjid', 0, 3.5, Math.PI / 2)), undefined); assert.deepEqual([l(p).x, l(p).z, l(p).s], [0, 3.5, 'gulung']); assert.ok(Math.abs(l(p).a - Math.PI / 2) < 1e-9, 'mengikuti arah membawanya');
  const p2 = angkat(); S.taruh(a, 'masjid', 0, 3.5 + 0.281, Math.PI / 2); assert.ok(Math.abs(l(p2).z - 3.781) < 0.01 && !l(p2).y, 'rapat di sampingnya');
  const p3 = angkat(); S.taruh(a, 'masjid', 0, 3.64, Math.PI / 2); assert.ok(Math.abs(l(p3).y - GL.TINGKAT) < 1e-9, 'naik ke atas dua gulungan'); S.ke(a, 'masjid', 0, 4.6); assert.match(tolakan(S.a(a, 'angkat', { b: p })), /di atasnya/);
  const p4 = angkat(); assert.equal(tolakan(S.taruh(a, 'masjid', 0, 3.52, Math.PI / 4)), undefined, 'terhalang: pindah ke tempat kosong terdekat'); assert.ok(Math.hypot(l(p4).x, l(p4).z - 3.52) < 1.35);
  const L = isi(); for (const [i, m] of L.entries()) for (const n of L.slice(i + 1)) if (Math.abs((m.y || 0) - (n.y || 0)) < 0.05) assert.ok(!bertindih(GL.kotak(m), GL.kotak(n), -0.03), `${m.id} tidak menembus ${n.id}`); for (const m of L) for (const h of DATA.masjid.halang) assert.ok(!bertindih(GL.kotak(m), { x: h[0], z: h[1], w: h[2], d: h[3], a: 0 }, -0.03), m.id + ' tidak menembus dinding');
  const T = siap(S.simpan); assert.ok(Math.abs(T.P.letak.L.get(p3).y - GL.TINGKAT) < 1e-9, 'tumpukannya bertahan setelah server dimulai ulang'); assert.equal(T.P.letak.L.size, S.P.letak.L.size);
  // penopangnya sudah diambil saat gulungan yang dibawa dilepas: tidak melayang
  const U = siap(), c = U.masuk(1), d = U.masuk(2), tumpuk = D.filter(b => b.s === 'gulung').slice(0, 6); for (const [o, b] of [[c, tumpuk[5]], [d, tumpuk[4]]]) { U.ke(o, 'masjid', 8, b.z); assert.equal(tolakan(U.a(o, 'angkat', { b: b.id })), undefined, b.id); } U.ke(d, 'masjid', 0, 0); U.taruh(d, 'masjid', 0, 0.8, 0); U.a(c, 'letakkan'); const akhir = { a: 0, ...(U.P.letak.L.get(tumpuk[5].id) || tumpuk[5]) }; assert.ok(U.P.letak.L.has(tumpuk[5].id), 'pindah dari puncak yang penopangnya hilang'); assert.ok(GL.kosong(akhir, tumpuk.slice(0, 4).map(b => ({ a: 0, ...b })), () => true, bertindih), 'ditopang dua gulungan atau di lantai');
});

test('sajadah: digulung, diangkat, dan digelar rapat menurut saf; satir dan road barrier bisa dipindah', () => {
  const S = siap(), a = S.masuk(1), s = benda('masjid', 'sajadah-8'); S.ke(a, 'masjid', 6, s.z); assert.match(tolakan(S.a(a, 'angkat', { b: s.id })), /Gulung dulu/); S.a(a, 'gulung', { b: s.id }); assert.equal(S.P.letak.L.get(s.id).s, 'gulung'); S.ke(a, 'masjid', 5.2, s.z); S.a(a, 'angkat', { b: s.id }); S.ke(a, 'masjid', 5.4, 0); S.taruh(a, 'masjid', 5.5, 0.5); S.a(a, 'gelar', { b: s.id });
  const l = S.P.letak.L.get(s.id); assert.equal(l.s, 'gelar'); assert.ok(SAF.includes(l.z)); assert.equal(l.x, 7.425);
  const r = benda('masjid', 'satir-2'); S.ke(a, 'masjid', r.x, r.z - 0.9); S.a(a, 'angkat', { b: r.id }); assert.match(tolakan(S.taruh(a, 'masjid', 4, 10.9)), /Terhalang|Hanya|muat|kosong/); assert.match(tolakan(S.taruh(a, 'masjid', 8, 8.75)), /Terlalu dekat/, 'satir tidak menembus tumpukan gulungan'); S.ke(a, 'masjid', 3, 4); S.taruh(a, 'masjid', 3, 5); assert.deepEqual([S.P.letak.L.get(r.id).x, S.P.letak.L.get(r.id).z], [3, 5]);
  const D = PONDOK.masjid.benda.filter(b => b.rupa === 'satir'); assert.equal(PONDOK.masjid.benda.filter(b => b.rupa === 'papan').length, 1, 'papan tulis di masjid hanya satu'); assert.equal(D.length, 6); assert.equal(D.filter(b => b.w > 4).length, 3, 'tiga satir berpanel tiga');
  const hari = hariKe(SORE, ATURAN.resetJam), T = siap((() => { const m = simpanMemori(); for (const o of [{ benda: 'satir-2', x: 4.5, z: 6.5, a: 0 }, { benda: 'sajadah-3', x: 2.475, z: -5.614, a: 0, s: 'gelar' }, { benda: 'sajadah-40', x: 0, z: 0, a: 0, s: 'gulung' }, { benda: 'sajadah-20', x: 9.6, z: 8, a: 0, s: 'gulung' }]) m.simpanLetak('L', { ...o, hari }); return m; })()); assert.equal(T.P.letak.L.size, 0, 'letak lama yang menembus susunan baru kembali ke tempat resminya');
});

test("KUNCI Al-Qur'an punya tempat: di rak lemari kitab dan di meja kecil, tidak pernah di lantai", () => {
  const S = siap(), a = S.masuk(1), u = S.masuk(9, 'asatidz'), Q = PONDOK.masjid.benda.filter(b => b.jenis === 'mushaf'); assert.equal(Q.length, 8); assert.equal(new Set(Q.map(b => b.s)).size, 8, 'satu tempat untuk satu mushaf'); for (const b of Q) assert.ok(tempatQuran(b.s).y > 0.5, b.id); for (const s of ['rak:6', 'meja:4', 'lantai:0', '', null, 'rak:-1', '__proto__:0']) assert.equal(tempatQuran(s), null);
  S.ke(a, 'masjid', -1.4, -8.8); S.a(a, 'mushaf', { b: 'mushaf-1' }); S.ke(a, 'masjid', 0, 0); assert.match(tolakan(S.a(a, 'simpanquran', { ke: 'rak' })), /Dekati/); assert.match(tolakan(S.a(a, 'simpanquran', { ke: 'meja' })), /Dekati/); S.a(a, 'simpanquran', { ke: 'lantai' }); assert.equal(S.P.pegang.L.size, 1); assert.equal(tolakan(S.taruh(a, 'masjid', 0, 1)), undefined); assert.equal(S.P.pegang.L.size, 1, 'tidak bisa ditaruh di lantai');
  S.ke(a, 'masjid', 0.5, -10.2); S.a(a, 'simpanquran', { ke: 'meja' }); let m = S.pesan.findLast(m => m.t === 'taruh'); assert.deepEqual([m.b, m.meja, m.y, m.u], ['mushaf-1', MEJA_QURAN, 0.545, -0.3]); assert.equal(S.P.pegang.L.size, 0);
  // mejanya dipindah: Al-Qur'an di atasnya ikut
  S.a(a, 'angkat', { b: MEJA_QURAN }); assert.ok(S.P.pegang.L.has(MEJA_QURAN)); S.ke(u, 'masjid', 0.5, -10.2); assert.equal(S.a(u, 'mushaf', { b: 'mushaf-1' }) && S.P.pegang.L.has('mushaf-1'), false, 'tidak diambil selagi mejanya diangkat'); S.ke(a, 'masjid', 0, 0); assert.equal(tolakan(S.taruh(a, 'masjid', 0, 1)), undefined); m = S.pesan.findLast(m => m.t === 'taruh'); assert.equal(m.anak.length, 3); const p = kePeta(G('masjid'), PONDOK.masjid, -0.3, 1); assert.ok(m.anak.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 0.02));
  S.ke(a, 'masjid', 0.4, 0.2); S.a(a, 'mushaf', { b: 'mushaf-7' }); S.ke(a, 'masjid', -1.4, -8.8); S.a(a, 'simpanquran', { ke: 'rak' }); assert.equal(S.P.letak.L.get('mushaf-7').s, 'rak:0'); const T = siap(S.simpan); assert.equal(T.P.letak.L.get('mushaf-7').s, 'rak:0', 'bertahan setelah server dimulai ulang'); S.a(u, 'rapikan', { area: 'masjid' }); assert.equal(S.P.letak.L.size, 0);
});

test('KUNCI tangga: bisa dipindahkan, disandarkan ke tepi atap, dipanjat, dan tidak bisa ditarik selama ada yang di atas', () => {
  for (const [x, z] of [[0, 1.2], [0, 40], [30, 1], [-30, 30], [3.9, 13.5], [0, -30], [11, 12], [2, 2]]) { const q = TG.batasi(x, z), r = TG.batasi(q.x, q.z); assert.ok(Math.hypot(q.x - r.x, q.z - r.z) < 1e-9, `${x},${z} tetap di atas atap`); assert.ok(TG.tinggi(q.x, q.z) >= 5.9 && TG.tinggi(q.x, q.z) < 8.8); }
  for (const [x, z] of [[0, 14], [12, 1.2], [-12, 1.2], [0, -11]]) { const q = TG.sandar(x, z, 9); assert.ok(Math.hypot(q.x - x, q.z - z) > 3.5, 'tidak di depan pintu atau di belakang mihrab'); }
  const S = siap(), a = S.masuk(1), b = S.masuk(2), u = S.masuk(9, 'asatidz'), id = 'p:hm_tangga_1', T = G('hm_tangga_1'), dekat = (c, x = T.x + 1, z = T.z + 1) => { c.x = x; c.z = z; }, l = () => S.P.letak.L.get(id), kaki = () => { const q = kePeta(G('masjid'), PONDOK.masjid, ...(({ x, z }) => [x, z])(TG.tersandar(denahnya()).bawah)); return q; };
  const denahnya = () => { const M = G('masjid'), r = M.rot * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), dx = l().x - M.x, dz = l().z - M.z; return { x: dx * c + dz * n, z: -dx * n + dz * c, a: l().a + r }; };
  dekat(a); assert.match(tolakan(S.a(a, 'panjat', { b: id })), /Sandarkan dulu/); S.a(a, 'angkat', { b: id }); assert.equal(S.P.pegang.L.get(id).id, 1); a.x = 60; a.z = 61; assert.equal(tolakan(S.a(a, 'taruh', { x: 60, z: 60, h: 0 })), undefined); assert.deepEqual([l().x, l().z], [60, 60], 'bisa ditaruh di halaman');
  S.a(a, 'sandarkan', { b: id }); assert.match(tolakan(a.kotak) || '', /terlalu jauh/); S.a(u, 'rapikan', { g: 'masjid' }); S.a(a, 'angkat', { b: id }); dekat(a); S.a(a, 'letakkan'); a.x = 60; a.z = 61; S.a(a, 'angkat', { b: id }); dekat(a); assert.equal(tolakan(S.a(a, 'taruh', { x: 42.6, z: 56.2, h: 0 })), undefined);
  assert.ok(TG.tersandar(denahnya()), 'di dekat tepi atap langsung tersandar'); S.a(u, 'rapikan', { g: 'masjid' }); S.simpan.hapusLetak('L', [id]); S.P.letak.L.delete(id); dekat(a); assert.equal(tolakan(S.a(a, 'sandarkan', { b: id })), undefined); assert.ok(TG.tersandar(denahnya()), 'tersandar dengan satu tekan'); const k = kaki(); dekat(a, k.x, k.z); dekat(b, k.x, k.z);
  assert.equal(tolakan(S.a(a, 'panjat', { b: id })), undefined); assert.equal(a.atap, id); assert.ok(S.pesan.some(m => m.t === 'panjat' && m.id === 1 && m.naik === true)); assert.match(tolakan(S.a(b, 'panjat', { b: id })), /Bergantian/); S.lewat(TG.LAMA + 10); a.l = 3; assert.match(tolakan(S.a(b, 'angkat', { b: id })), /Masih ada yang di atas/);
  const at = kePeta(G('masjid'), PONDOK.masjid, 0, 8); dekat(a, at.x, at.z); assert.match(tolakan(S.a(a, 'turunatap')), /Dekati ujung/); const o = TG.tersandar(denahnya()).atas, p = kePeta(G('masjid'), PONDOK.masjid, o.x, o.z); dekat(a, p.x, p.z); S.a(a, 'turunatap'); assert.equal(a.atap, null); a.l = 0; S.lewat(TG.LAMA + 10); assert.equal(tolakan(S.a(b, 'angkat', { b: id })), undefined, 'setelah semua turun, tangganya bisa dipindahkan lagi'); S.a(b, 'letakkan');
  // tangganya kembali ke tempat resmi pukul 03.00 selagi ada yang di atas, atau sambungannya putus: tidak ada yang tertinggal di atap
  dekat(a, k.x, k.z); S.a(a, 'panjat', { b: id }); S.lewat(TG.LAMA + 10); a.l = 3; dekat(a, at.x, at.z); S.lewat(12 * 3600e3); S.P.detak(); assert.equal(a.atap, null); assert.equal(a.l, 0); assert.ok(a.kotak.some(m => m.t === 'atap-turun')); assert.ok(Math.hypot(a.x - k.x, a.z - k.z) < 0.1);
});

test('kipas satu atau semuanya, pel tanpa tempat sampah, dan TOA satu pemakai', () => {
  const S = siap(), a = S.masuk(1), b = S.masuk(2), k = benda('masjid', 'kipas-3'); S.ke(a, 'masjid', k.x, k.z); S.a(a, 'kipas', { b: k.id }); assert.deepEqual([...S.P.nyala.L], [k.id]); S.a(a, 'kipas', { b: k.id, semua: true }); assert.equal(S.P.nyala.L.size, 0); S.a(a, 'kipas', { b: k.id, semua: true }); assert.equal(S.P.nyala.L.size, 8);
  const p = benda('masjid', 'pel-m1'); S.ke(a, 'masjid', p.x, p.z); S.a(a, 'ambil', { b: p.id }); S.ke(a, 'masjid', 0, 0); const t = S.a(a, 'mulai', { ruang: 'salat' }).find(m => m.t === 'tugas').tugas; assert.equal(t.alat, 'pel'); t.titik.forEach((q, i) => { S.lewat(1000); a.x = q.x; a.z = q.z; S.a(a, 'usap', { i }); }); S.ke(a, 'masjid', p.x, p.z); assert.match(S.a(a, 'kembali').find(m => m.t === 'hadiah').nama, /sudah dipel/);
  const o = benda('masjid', 'toa'); for (const c of [a, b]) S.ke(c, 'masjid', o.x, o.z + 0.5); b.bisu = 1; assert.match(tolakan(S.a(b, 'toa', { b: 'toa' })), /dibisukan/); S.a(a, 'toa', { b: 'toa' }); assert.deepEqual(S.toa.at(-1), { id: 1, luas: 'masjid' }); b.bisu = 0; assert.match(tolakan(S.a(b, 'toa', { b: 'toa' })), /sedang dipakai/); S.ke(a, 'masjid', 0, 4); S.maju(1); assert.equal(S.toa.at(-1), null, 'menjauh: mati sendiri');
});

test("Al-Qur'an dan latihan salat: duduk dulu, XP terbatas, dan gerakannya urut", () => {
  const S = siap(), a = S.masuk(1), q = benda('masjid', 'mushaf-1'); S.ke(a, 'masjid', -1.4, -8.8); S.a(a, 'halaman', { n: 5 }); S.a(a, 'mushaf', { b: q.id }); S.ke(a, 'masjid', -1, -7.7); S.a(a, 'baca'); assert.equal(S.P.sikap.L.get(1), 'mengaji'); S.a(a, 'halaman', { n: 5 }); S.lewat(20000); S.a(a, 'halaman', { n: 6 }); assert.equal(a.pondok.xp, 0, 'terlalu cepat'); S.lewat(61000); S.a(a, 'halaman', { n: 7 }); assert.equal(a.pondok.xp, KEGIATAN.ngaji.xp);
  S.a(a, 'letakkan'); assert.equal(S.P.sikap.L.size, 0); assert.equal(S.P.pegang.L.size, 0); const xp = a.pondok.xp, s = benda('masjid', 'sajadah-6'); S.ke(a, 'masjid', s.x, s.z); assert.match(tolakan(S.a(a, 'salat', { b: s.id, k: 'subuh' })), /alas kaki/); a.pondok.alas = 'masjid@24.9,44'; S.a(a, 'salat', { b: s.id, k: 'subuh' }); let n = 1; while (a.kotak.findLast(m => m.t === 'salat')?.salat && n < 60) { S.lewat(900); S.a(a, 'salat-lanjut'); n++; }
  assert.equal(n, gerakanSalat('subuh').length + 1); assert.equal(a.pondok.xp, xp + KEGIATAN.salat.xp); assert.equal(S.P.sikap.L.get(1), 'lesehan');
  for (const [k, [, rakaat]] of Object.entries(SALAT)) { const L = gerakanSalat(k).map(x => x[1]); assert.deepEqual([L[0], L.filter(x => x === 'rukuk').length, L.filter(x => x === 'sujud').length, L.at(-2), L.at(-1), L.filter(x => x === 'qunut').length], ['takbir', rakaat, rakaat * 2, 'salamkanan', 'salamkiri', k === 'subuh' ? 1 : 0], k); }
  const tokoh = readFileSync(new URL('../../sumber/karakter.js', import.meta.url), 'utf8'); for (const k in SALAT) for (const [, pose] of gerakanSalat(k)) assert.ok(tokoh.includes(`nama === '${pose}'`), pose);
});

test("KUNCI Al-Qur'an digital: 114 surah, 6.236 ayat, 604 halaman, dan 30 juz, urut dan tidak ada yang kosong", () => {
  const baca = n => JSON.parse(readFileSync(new URL(`../../web/mushaf/${n}.json`, import.meta.url), 'utf8')), d = baca('daftar'), H = []; for (let i = 0; i < 31; i++) H.push(...baca('hal-' + i)); assert.deepEqual([d.surah.length, d.juz.length, H.length], [114, 30, 604]); let s = 1, n = 0, jumlah = 0;
  H.forEach((h, i) => { for (const [a, b, ar, tj] of h) { if (b === 1 && a !== s) { assert.equal(n, d.surah[s - 1][2]); s++; n = 0; } assert.equal(a, s); assert.equal(b, ++n); jumlah++; if (b === 1) assert.equal(d.surah[a - 1][3], i + 1); assert.match(ar, /^[\u0600-\u06ff\u0870-\u08ff\s\u200c-\u200f]+$/, `${a}:${b}`); assert.ok(tj.length > 1 && !/\d\)/.test(tj), `${a}:${b}`); } }); assert.equal(jumlah, 6236);
});
