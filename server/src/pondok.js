/* Tahap 1 (Pondasi) dari aturan game: status, XP, Koin, Tas, kunci benda, dan alas kaki.
   Aturannya ada di "aturan/Aturan dan Konsep SantriQuest.md". Semua hitungan dilakukan di sini, di server: HP pemain hanya mengirim
   tindakannya ("menyapu titik ke-2"), tidak pernah jumlah hadiahnya. Satu benda hanya punya satu pemegang.
   Berkas ini tidak memakai modul Node, supaya aturan yang sama bisa dijalankan di file contoh tanpa server. */

import { ASET, GUNA, KELOMPOK, KEPERLUAN, PERABOT } from './pondok-benda.js';
import DATA from './perabot.js';
import '../../web/gulungan.js';
import '../../web/tangga.js';
import { LEBAR, MASJID, MEJA_QURAN, SALAT, TEMPAT_QURAN, diHalaman, didalamBatas, gelarSajadah, gerakanSalat, tempatQuran, tepiBatas } from './masjid.js';

const GL = globalThis.SQGulungan, TG = globalThis.SQTangga;

const WIB = 7 * 3600e3, HARI = 86400e3;
export const hariKe = (ms, mulai = 0) => Math.floor((ms + WIB - mulai * 3600e3) / HARI);
const jamKe = ms => ((ms + WIB) % HARI) / 3600e3;

export const ATURAN = {
  xpHari: 100, koinHari: 60,      // paling banyak dalam sehari
  xpKecil: 20, kaliKecil: 2,      // XP dari benda kecil: paling banyak sehari, dan berapa kali sehari untuk satu jenis
  tasMuat: 12, awalHari: 80, rendah: 20,
  jarak: 1.5, toleransi: 1.7,     // tombol muncul pada 1,5 m; server memberi kelonggaran karena posisi tiba sedikit terlambat
  diam: 30_000,                   // benda di tangan kembali sendiri bila pemegangnya diam selama ini
  jauh: 45,                       // meter dari tempat asalnya sebelum alat kembali sendiri
  garis: 0.5, rapat: 0.7,         // garis bantu saat menaruh, dan jarak antarbenda
  usap: 500, makan: 9000, mandi: 8000, jajan: 5, izin: [15, 30, 60],   // izin motor dalam menit
  parkir: 300_000,                // motor yang ditinggal diam selama ini terparkir sendiri
  resetJam: 3                     // letak benda kembali ke susunan resmi pukul 03.00 WIB
};
/** XP terkumpul untuk tiap Tingkat. */
export const TINGKAT = [[0, 'Santri Baru'], [150, 'Santri Betah'], [400, 'Santri Tertib'], [800, 'Santri Terampil'], [1350, 'Santri Amanah'],
  [2050, 'Santri Mandiri'], [2900, 'Santri Penggerak'], [3900, 'Santri Teladan'], [5000, 'Santri Pembimbing'], [6200, 'Santri Khidmah']];
export const tingkatDari = xp => { let i = 0; while (i + 1 < TINGKAT.length && xp >= TINGKAT[i + 1][0]) i++; return { no: i + 1, gelar: TINGKAT[i][1], dari: TINGKAT[i][0], naik: TINGKAT[i + 1]?.[0] ?? null }; };
/** Hadiah dan biaya kegiatan yang sudah ada di Tahap 1. XP menyapu berkurang untuk ruangan kedua dan ketiga di hari yang sama. */
export const KEGIATAN = {
  sapu: { nama: 'menyapu', xp: [10, 7, 5], koin: 5, tenaga: -10, rapi: -10, batas: 3 },      // batasnya dipakai bersama dengan mengepel
  salat: { xp: 5, batas: 5, jeda: 700 },                                                     // latihan salat; jeda paling singkat antargerakan (ms)
  ngaji: { xp: 2, batas: 10, lama: 60_000 }                                                  // tiap halaman yang terbuka paling sedikit selama itu
};
export const BARANG = { botol: { nama: 'Botol air', pakai: 'Minum', kenyang: 5 }, gorengan: { nama: 'Gorengan', pakai: 'Makan', kenyang: 10 } };

/* Isi pondok yang bisa dipakai, dalam koordinat denah gedungnya (lihat sumber/ruangan.js): x ke kanan, z ke arah pintu depan, meter.
   `w` dan `d` = ukuran denah; gedung yang diperbesar atau dipindah Mudir ikut dihitung. */
const lab = []; let nomor = 0;
for (const z of [-4.9, -3.15, -1.4]) for (const x of [3.4, 4.65, 7.05, 8.3, 9.55]) lab.push({ id: `lab-${++nomor}`, jenis: 'duduk', nama: `Bangku komputer ${nomor}`, x, z: z - 0.58, a: 0 });
const bangkuMakan = [[-4.6, 1.1, -0.15], [-2.4, 0.9, 0.1], [-5.8, -0.5, 0.05], [-3.7, -0.7, 0.1], [-7.6, -3.7, 0.05], [-5.5, -3.9, 0], [-3.4, -3.1, 0.12], [-5.4, -2.2, 0.1]]
  .flatMap(([x, z, a], i) => [-0.32, 0.32].map((u, k) => ({ id: `makan-${i + 1}${k ? 'b' : 'a'}`, jenis: 'duduk', nama: 'Bangku ruang makan', x: x + Math.cos(a) * u, z: z - Math.sin(a) * u, a })));
const bilikMandi = s => [-3.65, -1.95, -0.25, 1.45].map((z, i) => ({ jenis: 'mandi', nama: `Kamar mandi ${i + 1}`, guna: ['gayung'], x: s * -2.35, z, a: 0 }));
export const PONDOK = {
  multimedia: {
    w: 24, d: 13, alas: 'lepas', simpan: 'Gudang',
    benda: [
      ...lab, { id: 'guru-1', jenis: 'duduk', nama: 'Kursi guru', x: 9.1, z: 0.86, a: Math.PI },
      ...[7.95, 8.3, 8.65].map((x, i) => ({ id: `sapu-${i + 1}`, jenis: 'bawa', alat: 'sapu', nama: 'Sapu dan pengki', x, z: 4.17, a: 0 })),
      { id: 'tong-1', jenis: 'tong', nama: 'Tempat sampah', x: 9.35, z: 4.3, a: 0 },
      { id: 'galon-1', jenis: 'air', nama: 'Air minum RO', x: 1.4, z: -1.65, a: 0 },
      { id: 'mandi-mm', jenis: 'mandi', nama: 'Kamar mandi', guna: ['gayung', 'sikat'], x: 10.3, z: 2.9, a: 0 },
      ...[[-10.5, -5], [-9, -5], [-7.5, -5], [-6, -5]].map(([x, z], i) => ({ id: `kursi-${i + 1}`, jenis: 'pindah', rupa: 'kursi', nama: 'Kursi', area: 'serbaguna', x, z, a: 0 })),
      { id: 'papan-1', jenis: 'pindah', rupa: 'papan', nama: 'Papan tulis beroda', area: 'serbaguna', berat: 1, x: -8, z: -1.5, a: Math.PI },
      ...[[-11.5, 0.5], [-11, 0.5]].map(([x, z], i) => ({ id: `kerucut-${i + 1}`, jenis: 'pindah', rupa: 'kerucut', nama: 'Kerucut', area: 'serbaguna', x, z, a: 0 }))
    ],
    // tempat sah benda yang bisa dipindahkan, dan bagian yang harus tetap kosong (di depan pintu)
    area: { serbaguna: { nama: 'Ruang Serbaguna', kotak: [-11.5, -3.75, -6, 0.9], kosong: [[-7.3, -4.6, -0.3, 1.4]] } },
    ruang: {
      lab: { nama: 'Lab Komputer', kotak: [1.8, 12, -6.5, 1.4], debu: [[5.85, -5.6], [5.85, -3.9], [5.85, -2.2], [2.7, 0.4], [4.4, 0.5], [6.2, 0.2], [10.9, -4.4], [10.9, -2.4]] },
      serbaguna: { nama: 'Ruang Serbaguna', kotak: [-12, -3.2, -6.5, 1.4], debu: [[-10.8, -3.6], [-9.4, -3], [-7.4, -3.4], [-4.8, -3.6], [-10.4, -0.8], [-6, -1.6], [-4.4, 0], [-8.4, 0.4]] },
      aula: { nama: 'Aula Masuk', kotak: [-7, 7.4, 1.4, 6.5], debu: [[-5.4, 3], [-3.6, 4.8], [-1.6, 3], [0.6, 4.6], [2.4, 2.8], [4.6, 4.8], [5.6, 2.8], [-5, 4.6]] }
    }
  },
  masjid: MASJID,
  ghozaly: { w: 30, d: 11, alas: 'lepas', benda: bangkuMakan },
  wudhu: { w: 7.6, d: 9, alas: 'sandal', benda: bilikMandi(1).map((b, i) => ({ ...b, id: `mandi-w${i + 1}` })) },
  km_masjid: { w: 7.6, d: 9, alas: 'sandal', benda: bilikMandi(-1).map((b, i) => ({ ...b, id: `mandi-m${i + 1}` })) },
  kedai: { benda: [{ id: 'makan-gratis', jenis: 'makan', nama: 'Nasi, lauk, dan air putih', depan: 1, a: Math.PI }] },
  pos: { w: 5, d: 4.5, benda: [] }
};
for (const [g, isi] of Object.entries(PERABOT)) PONDOK[g].benda.push(...isi.map((b, i) => ({ id: `${g}-${b.jenis}-${i + 1}`, ...b })));
/** Tempat sesuatu yang menempel pada perabotnya, misalnya tempat duduk di kursi: mengikuti ke mana pun kursinya dipindah. */
const menempel = (b, q) => ({ x: q.x + b.u * Math.cos(q.a) + b.v * Math.sin(q.a), z: q.z - b.u * Math.sin(q.a) + b.v * Math.cos(q.a), a: q.a + (b.balik ? Math.PI : 0) });
/* Kursi dan meja yang bisa dipindah (perabot.js, disusun dari denahnya). Tempat duduk dan kegiatan yang sudah ada di atas menempel pada perabotnya. */
for (const [g, D] of Object.entries(DATA)) {
  const P = PONDOK[g], dekat = (p, j, f) => P.benda.filter(b => (b.lt || 0) === (p.lt || 0) && !b.induk && f(b)).map(b => [Math.hypot(b.x - p.x, b.z - p.z), b]).filter(([n]) => n < j).sort((a, b) => a[0] - b[0])[0]?.[1];
  for (const { duduk, balik, ...p } of D.pindah) {
    const meja = /meja/i.test(p.rupa) && dekat(p, 1, b => b.jenis === 'guna' && b.guna.includes('lap')), o = { jenis: 'pindah', perabot: 1, ...p, ...(meja && { guna: meja.guna }) }; if (meja) P.benda.splice(P.benda.indexOf(meja), 1); P.benda.push(o);
    (duduk || []).forEach(([u, v], i) => { const t = { induk: p.id, u, v, ...(balik && { balik: 1 }) }, q = menempel(t, p), ada = dekat({ ...q, lt: p.lt }, 0.5, b => b.jenis === 'duduk'); if (ada) Object.assign(ada, t, q); else P.benda.push({ id: `${p.id}-d${i + 1}`, jenis: 'duduk', nama: p.nama, ...t, ...q, ...(p.lt && { lt: p.lt }), ...(p.khusus && { khusus: p.khusus }) }); });
  }
}

/** Aset halaman yang bisa dipindah pemain, dan jenis aset yang rata dengan tanah. */
const PINDAH_LUAR = { kursi: 'Kursi', bangku: 'Bangku', mejaair: 'Meja air minum', tangga: 'Tangga' }, DATAR = new Set(['lapangan', 'area', 'pavingblok', 'jalanbatu', 'taman', 'kosong', 'parkir', 'sandal']);
const DEG = Math.PI / 180, bulat = v => Math.round(v * 100) / 100, jepit = (v, a, b) => Math.min(b, Math.max(a, v));
/** Titik denah ke titik peta, dan sebaliknya; sama dengan yang dipakai peta di sumber/ruangan.js. */
export function kePeta(b, P, x, z) { const r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), lx = x * b.w / (P.w || b.w), lz = z * b.d / (P.d || b.d); return { x: b.x + lx * c - lz * s, z: b.z + lx * s + lz * c }; }
export function keDenah(b, P, x, z) { const r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), dx = x - b.x, dz = z - b.z; return { x: (dx * c + dz * s) * (P.w || b.w) / b.w, z: (-dx * s + dz * c) * (P.d || b.d) / b.d }; }
const dalam = ([x0, x1, z0, z1], x, z, l = 0) => x >= x0 - l && x <= x1 + l && z >= z0 - l && z <= z1 + l;

/** Boleh tidaknya sebuah benda ditaruh di titik denah itu: null bila boleh, atau alasannya. `lain` = benda lain di area yang sama. */
export function alasanTaruh(area, x, z, lain, pemain) {
  if (!dalam(area.kotak, x, z)) return `Hanya bisa ditaruh di ${area.nama}.`;
  if (area.kosong.some(k => dalam(k, x, z))) return 'Jalan ke pintu harus tetap kosong.';
  if (lain.some(b => Math.hypot(b.x - x, b.z - z) < ATURAN.rapat)) return 'Terlalu dekat dengan benda lain.';
  if (pemain.some(p => Math.hypot(p.x - x, p.z - z) < 0.45)) return 'Ada pemain di situ.';
  return null;
}
/** Dua kotak yang boleh berputar saling menindih: { x, z, a, w, d }, a seperti rotasi di layar. `sela` = jarak yang masih dianggap menindih. */
export function bertindih(p, q, sela = 0) {
  const s = o => [[Math.cos(o.a || 0), -Math.sin(o.a || 0)], [Math.sin(o.a || 0), Math.cos(o.a || 0)]], P = s(p), Q = s(q), dx = q.x - p.x, dz = q.z - p.z;
  for (const [ux, uz] of [...P, ...Q]) { const r = (o, S) => Math.abs(S[0][0] * ux + S[0][1] * uz) * o.w / 2 + Math.abs(S[1][0] * ux + S[1][1] * uz) * o.d / 2; if (Math.abs(dx * ux + dz * uz) >= r(p, P) + r(q, Q) + sela) return false; }
  return true;
}
/** Kursi, meja, dan benda lain yang punya ukuran: tidak boleh menembus dinding, perabot tetap, benda lain, atau menutup pintu. `b` = { x, z, a, w, d, lt, khusus }. */
export function alasanLetak(g, b, lain, orang, area) {
  const D = DATA[g], lt = b.lt || 0, c = Math.cos(b.a), s = Math.sin(b.a), sudut = [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]].map(([u, v]) => [b.x + u * b.w / 2 * c + v * b.d / 2 * s, b.z - u * b.w / 2 * s + v * b.d / 2 * c]), kotak = ([x0, x1, z0, z1]) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, a: 0 });
  if (!sudut.every(([x, z]) => D.bentuk.some(k => dalam(k, x, z)))) return 'Tidak muat di situ.';
  if (area && !dalam(area.kotak, b.x, b.z)) return `Hanya bisa ditaruh di ${area.nama}.`;
  const K = D.khusus.filter(r => r[4] === lt), di = K.find(r => dalam(r, b.x, b.z)); if ((di?.[5] || null) !== (b.khusus || null)) return b.khusus ? 'Perabot ini tetap di ruangan pribadinya.' : 'Itu ruangan pribadi.';
  if (D.kosong.some(k => k[4] === lt && bertindih(b, kotak(k))) || area?.kosong.some(k => bertindih(b, kotak(k)))) return 'Jalan ke pintu harus tetap kosong.';
  if (D.halang.some(h => h[4] === lt && bertindih(b, { x: h[0], z: h[1], w: h[2], d: h[3], a: 0 }))) return 'Terhalang dinding atau perabot.';
  if (lain.some(o => bertindih(b, o))) return 'Terlalu dekat dengan benda lain.';
  if (orang.some(o => bertindih(b, { ...o, a: 0, w: 0.4, d: 0.4 }))) return 'Ada pemain di situ.';
  return null;
}

/** Letak itu tepat di salah satu tempat sajadah di saf. */
const tepatSaf = l => { const t = gelarSajadah(l.x, l.z, []); return !!t && Math.hypot(t.x - l.x, t.z - l.z) < 0.02; };
/** Penyimpanan di memori, untuk uji dan file contoh. Server memakai SQLite (pondok-simpan.js) dengan bentuk yang sama. */
export function simpanMemori() {
  const st = new Map(), hr = new Map(), lt = new Map(), iz = [];
  return {
    status: id => (st.has(id) ? { ...st.get(id) } : null), simpanStatus(id, s) { st.set(id, { ...s }); },
    hitung: (id, hari, k) => hr.get(`${id}|${hari}|${k}`) || 0, tambah(id, hari, k) { const n = `${id}|${hari}|${k}`; hr.set(n, (hr.get(n) || 0) + 1); },
    letak: w => [...(lt.get(w) || new Map()).values()], simpanLetak(w, l) { if (!lt.has(w)) lt.set(w, new Map()); lt.get(w).set(l.benda, { ...l }); }, hapusLetak(w, ids) { for (const i of ids || [...(lt.get(w)?.keys() || [])]) lt.get(w)?.delete(i); },
    izinBaru(i) { iz.push({ ...i, no: iz.length + 1 }); return iz.length; }, izinUbah(no, u) { Object.assign(iz[no - 1], u); }, izinHari: hari => iz.filter(i => i.hari === hari).map(i => ({ ...i }))
  };
}

/** @param {{ simpan, kirim:(c,obj)=>void, siar:(w,obj)=>void, pemain:(w)=>Iterable, bolehMain:(role)=>boolean, atur?:(role)=>boolean, motor?:(role)=>'bebas'|'izin'|null, semua?:()=>Iterable, hariSekolah?:number[], sekarang?:()=>number, acak?:()=>number }} A */
export function buatPondok(A) {
  const sekarang = A.sekarang || Date.now, acak = A.acak || Math.random, hariSekolah = new Set(A.hariSekolah || [1, 2, 3, 4, 5, 6]), W = ['L', 'P'];
  let peta = { rev: undefined, gedung: new Map() }, sumber = null;
  const PINDAH = new Set(['pindah', 'sajadah']), sikap = { L: new Map(), P: new Map() };   // sikap: id pemain -> pose yang ditahan (bersila, mengaji, salat)
  const pegang = { L: new Map(), P: new Map() };        // id benda -> { id pemain, sejak }
  const letak = { L: new Map(), P: new Map() };         // id benda -> { x, z, a, oleh } menurut denah, hanya yang sudah dipindahkan
  const benda = new Map(), KALI = id => benda.get(id), nyala = { L: new Set(), P: new Set() };   // nyala: komputer yang sedang dipakai
  for (const [g, P] of Object.entries(PONDOK)) for (const b of P.benda) benda.set(b.id, { ...b, g });
  let hariLetak = hariKe(sekarang(), ATURAN.resetJam);
  for (const w of W) for (const l of A.simpan.letak(w)) { if (l.hari === hariLetak && (PINDAH.has(KALI(l.benda)?.jenis) || /^[ap]:/.test(l.benda) || (KALI(l.benda)?.jenis === 'mushaf' && tempatQuran(l.s)))) letak[w].set(l.benda, { x: l.x, z: l.z, a: l.a, oleh: l.oleh, ...(l.s && { s: l.s }), ...(l.y && { y: l.y }) }); }
  // Susunan resmi bisa berubah saat server diperbarui: letak lama yang kini bertumpuk dengan benda yang baru ditambahkan kembali ke tempat resminya.
  for (const w of W) for (const [id, l] of [...letak[w]]) { const b = KALI(id); if (b?.jenis === 'sajadah' ? l.s === 'gelar' && !tepatSaf(l) : b?.w && b.g && [...benda.values()].some(o => o !== b && o.g === b.g && o.jenis === 'pindah' && o.w && (o.lt || 0) === (b.lt || 0) && !letak[w].has(o.id) && bertindih({ ...l, w: b.w, d: b.d }, o))) { letak[w].delete(id); A.simpan.hapusLetak(w, [id]); } }

  const gedung = g => {
    const L = sumber && sumber(); if (L && L.rev !== peta.rev) { peta = { rev: L.rev, gedung: new Map((L.layout?.buildings || []).map(b => [b.id, b])) }; muatAset(); }
    return peta.gedung.get(g) || null;
  };
  /** Aset di peta resmi yang bisa dipakai; dihitung ulang setiap peta berganti. */
  function muatAset() {
    const ada = new Set();
    for (const b of peta.gedung.values()) {
      const j = typeof b.type === 'string' && Object.hasOwn(ASET, b.type) && ASET[b.type]; if ((!j && !Object.hasOwn(PINDAH_LUAR, b.type)) || ![b.x, b.z, b.w, b.d].every(Number.isFinite)) continue; const id = 'a:' + b.id; if (j) ada.add(id);
      if (j) benda.set(id, { id, ...j, aset: b.id, x: b.x, z: b.z, a: j.jenis === 'motor' || j.jenis === 'duduk' ? -(b.rot || 0) * DEG : 0, kotak: [b.w / 2, b.d / 2, (b.rot || 0) * DEG] });
      // bangku, kursi, dan meja di halaman juga bisa dipindah; tempat duduknya menempel pada bendanya
      if (PINDAH_LUAR[b.type]) { const p = 'p:' + b.id, a = -(b.rot || 0) * DEG; ada.add(p); benda.set(p, { id: p, jenis: 'pindah', perabot: 1, aset: b.id, nama: PINDAH_LUAR[b.type], x: b.x, z: b.z, a, w: b.w, d: b.d, ...(b.type !== 'kursi' && { berat: 1 }), ...(b.type === 'tangga' && { tangga: 1 }) }); if (j) Object.assign(benda.get(id), { induk: p, u: 0, v: 0, a, da: benda.get(id).a - a }); }
    }
    for (const id of [...benda.keys()]) if (/^[ap]:/.test(id) && !ada.has(id)) { benda.delete(id); for (const w of W) { pegang[w].delete(id); letak[w].delete(id); } }
  }
  /** Letak benda sekarang di dunia itu, menurut denah. */
  const quranDi = (w, b) => letak[w].get(b.id)?.s || b.s;
  const di = (w, b) => { if (b.jenis === 'mushaf') { const t = tempatQuran(quranDi(w, b)); return t.induk ? { ...menempel(t, di(w, KALI(t.induk))), y: t.y } : t; } if (b.induk) return menempel(b, di(w, KALI(b.induk))); if (b.aset) return letak[w].get(b.id) || b; if (b.depan != null) { const G = gedung(b.g); return { x: 0, z: (G ? G.d / 2 : 0) + b.depan, a: b.a }; } return letak[w].get(b.id) || b; };
  const tempatDiPeta = s => { const { y, induk, u, v } = tempatQuran(s); return { y, ...(induk && { meja: induk, u, v }) }; };
  const diPeta = (w, b) => { if (b.aset) { const q = di(w, b); return { x: bulat(q.x), z: bulat(q.z), a: bulat(q.a) }; } const G = gedung(b.g); if (!G) return null; const q = di(w, b), p = kePeta(G, PONDOK[b.g], q.x, q.z); return { x: bulat(p.x), z: bulat(p.z), a: bulat(q.a - (G.rot || 0) * DEG), ...(b.jenis === 'mushaf' && tempatDiPeta(quranDi(w, b))), ...(b.jenis === 'sajadah' && { s: q.s || 'gelar', ...(q.y && { y: q.y }) }) }; };
  /** Semua gulungan sajadah yang tidak sedang dibawa, menurut denah. */
  const gulungan = (w, g, kecuali) => PONDOK[g].benda.filter(o => o.jenis === 'sajadah' && o.id !== kecuali && !pegang[w].has(o.id)).map(o => di(w, o)).filter(q => q.s === 'gulung').map(q => ({ x: q.x, z: q.z, a: q.a || 0, y: q.y || 0 }));
  /** Yang tergeletak di lantai, sebagai kotak yang menghalangi perabot. */
  const kotakGulungan = (w, g) => gulungan(w, g).filter(q => !q.y).map(GL.kotak);
  const tertindih = (w, b) => { const q = di(w, b); return q.s === 'gulung' && GL.tertindih(q, gulungan(w, b.g, b.id)); };
  /** Dinding, perabot, dan pemain di sekitar tempat gulungan akan ditaruh. */
  const bebasGulungan = (w, b, orang = []) => { const P = PONDOK[b.g], A = P.area[b.area], area = { ...A, kotak: A.kotak.map((v, i) => v + (i % 2 ? 0.4 : -0.4)) }, lain = P.benda.filter(o => o.w && o.jenis === 'pindah' && !pegang[w].has(o.id)).map(o => ({ ...di(w, o), w: o.w, d: o.d })); return k => !alasanLetak(b.g, k, lain, orang, area); };
  const cariTempat = (w, b, q, orang, rekat, jauh) => GL.tempat(q, gulungan(w, b.g, b.id), bebasGulungan(w, b, orang), bertindih, rekat, jauh);
  const tempatSah = (w, b) => { const q = di(w, b); return q.s !== 'gulung' || GL.kosong(q, gulungan(w, b.g, b.id), bebasGulungan(w, b), bertindih); };
  // Gulungan yang tersimpan tetapi kini menembus sesuatu (susunan resminya berubah) kembali ke tempat resminya.
  for (const w of W) for (let ulang = 1; ulang;) { ulang = 0; for (const id of [...letak[w].keys()]) { const b = KALI(id); if (b?.jenis === 'sajadah' && !tempatSah(w, b)) { letak[w].delete(id); A.simpan.hapusLetak(w, [id]); ulang = 1; } } }
  const jarak = (c, p) => Math.hypot(c.x - p.x, c.z - p.z);
  /** Jarak pemain ke tepi benda: aset berbentuk kotak yang bisa diputar, perabot lain lingkaran berjari-jari `r`. */
  const jarakBenda = (c, b, p) => { if (b.jenis === 'motor') { const dx = c.x - p.x, dz = c.z - p.z, s = Math.sin(p.a), k = Math.cos(p.a), u = jepit(dx * s + dz * k, -0.7, 0.7); return Math.max(0, Math.hypot(dx - s * u, dz - k * u) - 0.25); } const kt = b.jenis === 'sajadah' ? [p.s === 'gelar' ? b.p / 2 : GL.R, LEBAR / 2, -p.a] : b.w ? [b.w / 2, b.d / 2, -p.a] : b.induk && b.kotak ? [b.kotak[0], b.kotak[1], -p.a] : b.kotak; if (!kt) return Math.max(0, jarak(c, p) - (b.r || 0)); const [w, d, r] = kt, dx = c.x - p.x, dz = c.z - p.z, co = Math.cos(r), s = Math.sin(r); return Math.hypot(Math.max(0, Math.abs(dx * co + dz * s) - w), Math.max(0, Math.abs(-dx * s + dz * co) - d)); };

  // ---------- status pemain ----------
  const kosong = () => ({ xp: 0, koin: 0, hari: hariKe(sekarang()), xpHari: 0, koinHari: 0, tenaga: 100, kenyang: 100, rapi: 100, tas: [], alas: null });
  function muat(id) { const s = Object.assign(kosong(), A.simpan.status(id)); s.tas = Array.isArray(s.tas) ? s.tas.slice(0, ATURAN.tasMuat) : []; gantiHari(s); return s; }
  /** Hari baru: batas harian dimulai lagi, dan ketiga status paling rendah 80. */
  function gantiHari(s) { const h = hariKe(sekarang()); if (s.hari === h) return false; Object.assign(s, { hari: h, xpHari: 0, koinHari: 0 }); for (const k of ['tenaga', 'kenyang', 'rapi']) s[k] = Math.max(s[k], ATURAN.awalHari); return true; }
  const catat = c => { if (c.pondok) { A.simpan.simpanStatus(c.me.id, c.pondok); c.pondokKotor = false; c.pondokAt = sekarang(); } };
  const ubah = (s, k, n) => { s[k] = jepit(s[k] + n, 0, 100); };
  /** Perubahan status berlangsung sedikit demi sedikit selama `lama` milidetik, bukan melompat. */
  const alir = (c, efek, lama) => { for (const [k, n] of Object.entries(efek || {})) if (n) (c.alir ??= []).push({ k, sisa: n, laju: n / Math.max(1, lama / 1000) }); };
  const alirkan = (c, dt) => { if (!c.alir?.length) return; for (const e of c.alir) { const n = Math.abs(e.laju * dt) >= Math.abs(e.sisa) ? e.sisa : e.laju * dt; ubah(c.pondok, e.k, n); e.sisa -= n; } c.alir = c.alir.filter(e => Math.abs(e.sisa) > 1e-6); };
  const hitung = (c, k) => A.simpan.hitung(c.me.id, hariKe(sekarang()), k);
  /** Kegiatan kecil yang hadiahnya sudah diambil hari ini, untuk daftar Kegiatan. Disimpan di ingatan supaya basis data tidak dibaca setiap status berubah. */
  const gunaHari = c => { const h = hariKe(sekarang()); if (c.gunaHari?.h !== h) { const n = {}; for (const k in GUNA) { const v = GUNA[k].xp ? hitung(c, 'guna:' + k) : 0; if (v) n[k] = v; } c.gunaHari = { h, n, xp: hitung(c, 'xp:kecil') }; } return c.gunaHari; };
  /** Tempat sandal: 'masjid' (pintu depan) atau 'masjid#2' (pintu lain). */
  const gedungAlas = a => (a ? String(a).split(/[#@]/)[0] : null);
  /** Batas Suci masjid ada di depan ketiga pintunya: sandalnya dicatat sebagai 'masjid@x,z' (titik di peta, tepat di luar garisnya). */
  const titikAlas = a => { const n = /@(-?[\d.]+),(-?[\d.]+)$/.exec(a || ''); return n ? { x: +n[1], z: +n[2] } : null; };
  const tepiPeta = (G, P, c) => { const q = keDenah(G, P, c.x, c.z), t = tepiBatas(q.x, q.z), p = kePeta(G, P, t.x, t.z); return { ...t, x: bulat(p.x), z: bulat(p.z), dalam: didalamBatas(q.x, q.z), jauhDalam: didalamBatas(q.x, q.z) && t.j > 1.2 }; };
  const statusOf = c => {
    const s = c.pondok, t = tingkatDari(s.xp);
    return { t: 'status', tenaga: Math.round(s.tenaga), kenyang: Math.round(s.kenyang), rapi: Math.round(s.rapi), xp: s.xp, koin: s.koin, xpHari: s.xpHari, koinHari: s.koinHari,
      tingkat: t, tas: s.tas.map(b => ({ b, ...BARANG[b] })), alas: s.alas, sapu: hitung(c, 'sapu'), salat: hitung(c, 'salat'), ngaji: hitung(c, 'ngaji'), makan: hitung(c, 'makan'), guna: gunaHari(c).n, xpKecil: gunaHari(c).xp, tutup: tutup(), izin: izinku(c) };
  };
  const kabari = c => A.kirim(c, statusOf(c));
  const tolak = (c, alasan) => A.kirim(c, { t: 'aksi-tolak', alasan });

  /** Kapan hadiah berhenti: jam sekolah dan istirahat malam. Belajar dan Poin tidak pernah ikut tertutup. */
  function tutup(ms = sekarang()) {
    const j = jamKe(ms), hari = new Date(ms + WIB).getUTCDay();
    if (j >= 21.5 || j < 4) return 'malam';
    return hariSekolah.has(hari) && ((j >= 7 && j < 12) || (j >= 13 && j < 15)) ? 'sekolah' : null;
  }
  const TUTUP = { malam: 'Sekarang waktu istirahat malam. Hadiah dibuka lagi pukul 04.00.', sekolah: 'Sekarang jam sekolah. Hadiah kerja pondok dibuka lagi sesudahnya.' };
  /** Memberi hadiah menurut batas harian. Mengembalikan yang benar-benar didapat. */
  function hadiah(s, xp, koin) {
    if (tutup()) return { xp: 0, koin: 0 };
    const naik = tingkatDari(s.xp).no, x = Math.max(0, Math.min(xp, ATURAN.xpHari - s.xpHari)), k = Math.max(0, Math.min(koin, ATURAN.koinHari - s.koinHari));
    s.xp += x; s.xpHari += x; s.koin += k; s.koinHari += k;
    const t = tingkatDari(s.xp); return { xp: x, koin: k, ...(t.no > naik && { naik: t }) };
  }

  // ---------- kunci benda ----------
  const dipegang = c => { for (const [b, p] of pegang[c.world]) if (p.id === c.me.id) return { b: KALI(b), p }; return null; };
  function kunci(c, b, data = {}) { pegang[c.world].set(b.id, { id: c.me.id, sejak: sekarang(), ...data }); c.aksiAt = sekarang(); A.siar(c.world, { t: 'pegang', b: b.id, id: c.me.id }); }
  function lepas(w, b) { if (b.jenis === 'toa' && A.toa) A.toa(w, null); if (!pegang[w].delete(b.id)) return; A.siar(w, { t: 'pegang', b: b.id, id: null });
    // tempat asal gulungan bisa sudah terisi, atau penopangnya sudah diambil: ditaruh di tempat kosong terdekat
    if (b.jenis === 'sajadah' && !tempatSah(w, b)) { const q = cariTempat(w, b, di(w, b), [], 0.3, 6); if (q) letakSajadah(null, b, { ...q, s: 'gulung' }, w); } }
  function selesai(c, alasan) { const h = dipegang(c); if (!h) return; c.tugas = null; lepas(c.world, h.b); if (alasan) A.kirim(c, { t: 'aksi-info', teks: alasan }); if (h.b.alat) A.kirim(c, { t: 'tugas', tugas: null }); }
  // ---------- sikap yang ditahan: bersila, mengaji, dan salat ----------
  function bersikap(c, pose) { if (pose) sikap[c.world].set(c.me.id, pose); else if (!sikap[c.world].delete(c.me.id)) return; A.siar(c.world, { t: 'sikap', id: c.me.id, pose: pose || null }); }
  function berdiri(c) { c.salat = null; c.baca = null; c.sila = null; bersikap(c, null); }
  const denahKu = (c, g) => { const G = gedung(g); return G ? keDenah(G, PONDOK[g], c.x, c.z) : null; }, diMasjid = c => { const q = denahKu(c, 'masjid'); return !!q && !(c.l || 0) && ((Math.abs(q.x) < 10.1 && q.z > -8.9 && q.z < 11.3) || (Math.abs(q.x) < 2.3 && q.z > -11.3 && q.z <= -8.8)); };
  /** Yang lama tidak disentuh dibiarkan; yang belum tersimpan rapi (halaman Al-Qur'an) dihitung dulu. */
  const kabarSalat = c => A.kirim(c, { t: 'salat', salat: c.salat ? { nama: SALAT[c.salat.jenis][0], i: c.salat.i, n: c.salat.L.length, gerak: c.salat.L[c.salat.i][0], pose: c.salat.L[c.salat.i][1], rakaat: c.salat.L[c.salat.i][2], dari: SALAT[c.salat.jenis][1] } : null });
  // ---------- izin memakai motor ----------
  // Santri dan OSPEN wajib mendapat izin Asatidz atau Mudir. Permintaan berlaku untuk hari itu, dan izinnya berakhir sesuai menit yang diberikan.
  const caraMotor = role => (A.motor ? A.motor(role) : A.bolehMain(role) ? 'bebas' : null), guru = c => !!(A.atur && A.atur(c.me.role));
  const semua = () => (A.semua ? A.semua() : [...A.pemain('L'), ...A.pemain('P')]);
  const izinHari = () => A.simpan.izinHari(hariKe(sekarang())), izinTerakhir = id => izinHari().filter(i => i.pemain === id).at(-1) || null;
  const izinSah = id => { const i = izinTerakhir(id); return i && i.status === 'setuju' && i.sampai > sekarang() ? i : null; };
  function izinku(c) { if (caraMotor(c.me.role) !== 'izin') return null; const i = izinTerakhir(c.me.id); if (!i) return { status: 'belum' }; return { status: i.status === 'setuju' && i.sampai <= sekarang() ? 'habis' : i.status, no: i.no, sampai: i.sampai || null, oleh: i.oleh || null }; }
  const daftarIzin = () => izinHari().filter(i => i.status === 'menunggu' || (i.status === 'setuju' && i.sampai > sekarang())).map(i => ({ no: i.no, nama: i.nama, dunia: i.dunia, alasan: i.alasan, at: i.at, status: i.status, sampai: i.sampai || null, oleh: i.oleh || null }));
  function kabariGuru() { const d = daftarIzin(); let n = 0; for (const c of semua()) if (c.pondok && guru(c)) { A.kirim(c, { t: 'izin-daftar', daftar: d }); n++; } return n; }
  const orangnya = id => { for (const c of semua()) if (c.me.id === id && c.pondok) return c; return null; };

  const lantaiCocok = (c, b) => (c.l || 0) === (b.lt || 0);
  function dekat(c, b, lebih = 0) { const p = diPeta(c.world, b); return p && lantaiCocok(c, b) && jarakBenda(c, b, p) <= ATURAN.jarak + ATURAN.toleransi + lebih; }
  const bolehKhusus = (c, b) => !b.khusus || c.me.role === 'mudir' || (b.khusus === 'ustadz' && c.me.role === 'asatidz');

  const aksi = {
    /** Duduk di satu tempat. Terbuka untuk semua peran, termasuk Tamu. */
    duduk(c, m, b) { if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); kunci(c, b); },
    selesai(c) { const h = dipegang(c); if (h && h.b.jenis === 'duduk') { matikan(c.world, h.b); selesai(c); } },
    ambil(c, m, b) {
      if (dipegang(c)) return tolak(c, 'Tanganmu sudah membawa sesuatu.');
      const r = Object.values(PONDOK[b.g].ruang).map(x => x.nama), n = r.length > 1 ? `${r.slice(0, -1).join(', ')}, atau ${r.at(-1)}` : r[0], pel = b.alat === 'pel';
      kunci(c, b); c.tugas = null; A.kirim(c, { t: 'aksi-info', teks: `${pel ? 'Pel' : 'Sapu'} diambil. ${r.length > 1 ? 'Pergi ke' : 'Pakai di'} ${n} untuk ${pel ? 'mengepel' : 'menyapu'}.` });
    },
    mulai(c, m) {
      const h = dipegang(c), P = h && h.b.alat && PONDOK[h.b.g], r = P && Object.hasOwn(P.ruang, m.ruang) && P.ruang[m.ruang], G = P && gedung(h.b.g);
      if (!r || !G) return; const alat = h.b.alat, kata = alat === 'pel' ? 'pel' : 'sapu';
      if (c.tugas) return tolak(c, `Selesaikan dulu ruangan yang sedang kamu ${kata}.`);
      const q = keDenah(G, P, c.x, c.z); if (!dalam(r.kotak, q.x, q.z, 1)) return tolak(c, `Masuk dulu ke ${r.nama}.`);
      const s = c.pondok; if (s.tenaga < ATURAN.rendah) return tolak(c, 'Tenagamu hampir habis. Duduk atau makan dulu.');
      if (hitung(c, 'sapu') >= KEGIATAN.sapu.batas) return tolak(c, `Hari ini kamu sudah membersihkan ${KEGIATAN.sapu.batas} ruangan. Terima kasih! Lanjut lagi besok.`);
      if (hitung(c, `${alat}:${m.ruang}`)) return tolak(c, `${r.nama} sudah kamu ${kata} hari ini.`);
      const titik = r.debu.map(p => [acak(), p]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, [x, z]]) => { const p = kePeta(G, P, x, z); return { x: bulat(p.x), z: bulat(p.z), ok: 0 }; });
      c.tugas = { ruang: m.ruang, nama: r.nama, titik, langkah: 'sapu', simpan: P.simpan, ...(alat === 'pel' && { alat }) }; c.usapAt = 0; kabarTugas(c);
      const t = tutup(); if (t) A.kirim(c, { t: 'aksi-info', teks: TUTUP[t] });
    },
    usap(c, m) {
      const t = c.tugas, p = t && t.langkah === 'sapu' && Number.isInteger(m.i) ? t.titik[m.i] : null; if (!p || p.ok) return;
      if (jarak(c, p) > ATURAN.jarak + ATURAN.toleransi) return tolak(c, t.alat ? 'Dekati nodanya dulu.' : 'Dekati debunya dulu.');
      if (sekarang() - (c.usapAt || 0) < ATURAN.usap) return; c.usapAt = sekarang();
      p.ok = 1; if (t.titik.every(x => x.ok)) t.langkah = t.alat ? 'kembali' : 'buang'; kabarTugas(c);   // pel tidak perlu ke tempat sampah
    },
    buang(c, m, b) { const t = c.tugas; if (!t || t.langkah !== 'buang') return tolak(c, 'Pengkinya masih kosong. Sapu dulu satu ruangan.'); t.langkah = 'kembali'; kabarTugas(c); },
    kembali(c) {
      const h = dipegang(c); if (!h || !h.b.alat) return;
      if (!dekat(c, h.b, 0.6)) return tolak(c, `Kembalikan ${h.b.nama.toLowerCase()} ke tempatnya di ${PONDOK[h.b.g].simpan}.`);
      const t = c.tugas, beres = t && t.langkah === 'kembali'; selesai(c); if (!beres) return;
      const K = KEGIATAN.sapu, s = c.pondok, hari = hariKe(sekarang()), kapan = tutup();
      alir(c, { tenaga: K.tenaga, rapi: K.rapi }, 4000);
      if (!kapan) { A.simpan.tambah(c.me.id, hari, 'sapu'); A.simpan.tambah(c.me.id, hari, `${t.alat || 'sapu'}:${t.ruang}`); }
      const d = hadiah(s, K.xp[jepit(hitung(c, 'sapu') - (kapan ? 0 : 1), 0, K.xp.length - 1)], K.koin); catat(c); A.kirim(c, { t: 'hadiah', nama: `${t.nama} ${t.alat ? 'sudah dipel' : 'bersih'}`, ...d, ...(kapan && { catatan: TUTUP[kapan] }) }); kabari(c);
    },
    /** Alat dikembalikan dari mana saja tanpa hadiah. */
    letakkan(c) { const h = dipegang(c); if (!h || h.b.jenis === 'duduk') return; if (h.b.jenis === 'mushaf') tutupHalaman(c); berdiri(c); selesai(c, h.b.alat ? `${h.b.nama} dikembalikan ke ${PONDOK[h.b.g].simpan}.` : h.b.jenis === 'mushaf' ? "Al-Qur'an kembali ke tempatnya." : h.b.jenis === 'toa' ? 'TOA dimatikan.' : `${h.b.nama} kembali ke tempatnya.`); },
    angkat(c, m, b) { if (dipegang(c)) return tolak(c, 'Tanganmu sudah membawa sesuatu.'); if (b.jenis === 'sajadah' && di(c.world, b).s !== 'gulung') return tolak(c, 'Gulung dulu sajadahnya.'); if (tertindih(c.world, b)) return tolak(c, 'Ambil dulu gulungan yang di atasnya.'); if (anak(b).some(o => pegang[c.world].has(o.id))) return tolak(c, `${b.nama} masih dipakai pemain lain.`); if (b.tangga && pemanjat(c.world, b).length) return tolak(c, 'Masih ada yang di atas atap. Tunggu sampai turun.'); berdiri(c); kunci(c, b); },
    /** Tangga disandarkan sendiri ke tepi atap masjid yang terdekat dan kosong. */
    sandarkan(c, m, b) {
      const w = c.world, G = gedung('masjid'); if (!b.tangga || !G) return; if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); const P = PONDOK.masjid, q = di(w, b), d = keDenah(G, P, q.x, q.z), { lain, orang } = sekitar(c, b, G, P);
      for (let k = 0; k <= 20; k++) { const s = TG.sandar(d.x, d.z, 9, (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5); if (!s) continue; const p = tanggaDiPeta(G, s); if (!alasanLuar({ ...p, w: b.w, d: b.d }, b, lain, orang)) return pasangPerabot(c, b, p); }
      tolak(c, 'Tangganya terlalu jauh dari masjid. Pindahkan dulu lebih dekat.');
    },
    /** Memanjat tangga yang tersandar sampai ke atap, dan turun lagi lewat tangga itu. Selama ada yang di atas, tangganya tidak bisa dipindahkan. */
    panjat(c, m, b) {
      const t = b.tangga && tersandar(c.world, b); if (!t) return tolak(c, 'Sandarkan dulu tangganya ke tepi atap masjid.'); if (dipegang(c)) return tolak(c, 'Kedua tangan harus kosong untuk memanjat.'); if (c.atap || sekarang() < (c.turunSampai || 0)) return;
      if (pemanjat(c.world, b).some(o => sekarang() < Math.max(o.turunSampai || 0, o.naikSampai || 0))) return tolak(c, 'Bergantian, masih ada yang memanjat.');
      berdiri(c); c.atap = b.id; c.naikSampai = sekarang() + TG.LAMA; memanjat(c, b, true); A.kirim(c, { t: 'aksi-info', teks: 'Hati-hati. Minta satu teman memegangi tangganya.' });
    },
    turunatap(c) {
      if (!c.atap || sekarang() < (c.naikSampai || 0)) return; const G = gedung('masjid'), d = keDenah(G, PONDOK.masjid, c.x, c.z), b = [...benda.values()].filter(o => o.tangga && !pegang[c.world].has(o.id)).find(o => { const t = tersandar(c.world, o); return t && Math.hypot(t.atas.x - d.x, t.atas.z - d.z) < ATURAN.jarak + ATURAN.toleransi; });
      if (!b) return tolak(c, 'Dekati ujung tangganya dulu.'); if (pemanjat(c.world, b).some(o => o !== c && sekarang() < Math.max(o.turunSampai || 0, o.naikSampai || 0))) return tolak(c, 'Bergantian, masih ada yang memanjat.');
      c.atap = null; c.turunDari = b.id; c.turunSampai = sekarang() + TG.LAMA; memanjat(c, b, false);
    },
    /** Sajadah digulung ke ujung kirinya. Tidak bisa selama masih ada yang duduk atau salat di atasnya. */
    gulung(c, m, b) {
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); const q = di(c.world, b); if (q.s === 'gulung') return;
      for (const o of A.pemain(c.world)) if (o !== c && sikap[c.world].has(o.me.id) && jarakBenda(o, b, diPeta(c.world, b)) < 0.1) return tolak(c, 'Sajadahnya masih dipakai.');
      const t = cariTempat(c.world, b, { x: q.x - b.p / 2 + GL.R, z: q.z, a: 0 }, [], 0.02, 3); if (!t) return tolak(c, 'Tidak ada tempat untuk gulungannya. Pindahkan dulu barang di dekatnya.');
      berdiri(c); pasangSajadah(c, b, { ...t, s: 'gulung' });
    },
    /** Sajadah digelar dari gulungannya, atau langsung dari tangan yang membawanya: otomatis lurus dengan saf, menghadap kiblat, dan pas di tempat kosong terdekat. */
    gelar(c, m, b) {
      const h = dipegang(c); if (h && h.b !== b) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); const G = gedung(b.g), q = h ? keDenah(G, PONDOK[b.g], c.x, c.z) : di(c.world, b); if (!h && q.s !== 'gulung') return;
      if (tertindih(c.world, b)) return tolak(c, 'Ambil dulu gulungan yang di atasnya.');
      const t = gelarSajadah(q.x, q.z, tergelar(c.world, b)); if (!t) return tolak(c, 'Lantai di dekat sini sudah tertutup sajadah. Bawa gulungannya ke tempat yang kosong.'); pegang[c.world].delete(b.id); pasangSajadah(c, b, { ...t, s: 'gelar' });
    },
    /** Asatidz dan Mudir menggelar semua gulungan sekaligus: 32 sajadah, pas menutup seluruh lantai. Rapikan ruangan mengembalikannya. */
    gelarsemua(c, m, b) {
      if (!(A.atur && A.atur(c.me.role))) return tolak(c, 'Hanya Asatidz dan Mudir yang bisa menggelar semuanya sekaligus.'); const w = c.world;
      for (const { id } of PONDOK[b.g].benda) { const o = KALI(id); if (o.jenis !== 'sajadah' || pegang[w].has(id)) continue; const q = di(w, o), t = q.s === 'gulung' && gelarSajadah(q.x, q.z, tergelar(w, o), 99); if (t) letakSajadah(c, o, { ...t, s: 'gelar' }); }
      A.siar(w, { t: 'aksi-info', teks: `Sajadah digelar menutup lantai masjid oleh ${c.me.name}.` });
    },
    taruh(c, m) {
      const h = dipegang(c), b = h && PINDAH.has(h.b.jenis) ? h.b : null, G = b && (b.aset ? {} : gedung(b.g)); if (!G || ![m.x, m.z, m.h].every(Number.isFinite)) return; if (b.w) return taruhPerabot(c, b, m, G); if (b.jenis === 'sajadah') return taruhGulungan(c, b, m, G);
      const P = PONDOK[b.g], q = keDenah(G, P, m.x, m.z), x = Math.round(q.x / ATURAN.garis) * ATURAN.garis, z = Math.round(q.z / ATURAN.garis) * ATURAN.garis, p = kePeta(G, P, x, z);
      if (jarak(c, p) > ATURAN.jarak + ATURAN.toleransi + 0.8) return tolak(c, 'Terlalu jauh.');
      const a0 = Math.round((m.h + (G.rot || 0) * DEG) / (Math.PI / 4)) * (Math.PI / 4), a = Math.atan2(Math.sin(a0), Math.cos(a0));
      const orang = [...A.pemain(c.world)].filter(o => o !== c && !(o.l || 0)).map(o => keDenah(G, P, o.x, o.z)), lain = P.benda.filter(o => o.jenis === b.jenis && o.area === b.area && o.id !== b.id && !pegang[c.world].has(o.id)).map(o => di(c.world, o));
      const salah = alasanTaruh(P.area[b.area], x, z, lain, orang);
      if (salah) return tolak(c, salah);
      const l = { x, z, a, oleh: c.me.name };
      letak[c.world].set(b.id, l); A.simpan.simpanLetak(c.world, { benda: b.id, ...l, pemain: c.me.id, hari: hariLetak, at: sekarang() });
      pegang[c.world].delete(b.id); A.siar(c.world, { t: 'taruh', b: b.id, ...diPeta(c.world, b) }); tahuPengurus(c.world, b);
    },
    minum(c, m, b) { alir(c, { kenyang: 5 }, 3000); c.pondokKotor = true; A.kirim(c, { t: 'aksi-info', teks: 'Bismillah. Segar kembali.' }); kabari(c); },
    isi(c, m, b) { const s = c.pondok; if (s.tas.length >= ATURAN.tasMuat) return tolak(c, `Tas sudah penuh, isinya ${ATURAN.tasMuat} benda.`); s.tas.push('botol'); catat(c); A.kirim(c, { t: 'aksi-info', teks: 'Botol air masuk ke Tas.' }); kabari(c); },
    /** Memakai atau mengeluarkan satu isi Tas. */
    tas(c, m) {
      const s = c.pondok, b = Number.isInteger(m.i) ? s.tas[m.i] : null; if (!b) return;
      s.tas.splice(m.i, 1); if (!m.buang) alir(c, { kenyang: BARANG[b].kenyang || 0 }, 4000); catat(c); kabari(c);
      A.kirim(c, { t: 'aksi-info', teks: m.buang ? `${BARANG[b].nama} dikeluarkan dari Tas.` : b === 'botol' ? 'Bismillah. Segar kembali.' : 'Bismillah. Alhamdulillah, enak.' });
    },
    makan(c, m, b) {
      if (tutup() === 'sekolah') return tolak(c, 'Kedai Santri tutup selama jam sekolah.');
      if (hitung(c, 'makan') >= 3) return tolak(c, 'Makan gratis sudah tiga kali hari ini. Dibuka lagi besok.');
      A.simpan.tambah(c.me.id, hariKe(sekarang()), 'makan'); alir(c, { kenyang: 40, tenaga: 10 }, ATURAN.makan);
      sibuk(c, 'makan', ATURAN.makan, () => { catat(c); A.kirim(c, { t: 'aksi-info', teks: 'Alhamdulillah, kenyang. Piring sudah dikembalikan.' }); kabari(c); });
    },
    mandi(c, m, b) {
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.');
      kunci(c, b); alir(c, { rapi: 60 }, ATURAN.mandi); sibuk(c, 'mandi', ATURAN.mandi, () => { lepas(c.world, b); catat(c); A.kirim(c, { t: 'aksi-info', teks: 'Badan bersih dan rapi kembali.' }); kabari(c); }, () => lepas(c.world, b));
    },
    alas(c, m) {
      const s = c.pondok;
      if (m.g == null) { // memakai lagi sandalnya sendiri, di tempat ia melepasnya
        if (!s.alas) return; const tk = titikAlas(s.alas);
        if (tk) { const G1 = gedung('masjid'), t = G1 && tepiPeta(G1, PONDOK.masjid, c); if (jarak(c, tk) > 4) return tolak(c, 'Sandalmu ada di depan pintu Masjid. Ambil dulu ke sana.'); if (t?.jauhDalam) return tolak(c, 'Keluar dulu dari Batas Suci, baru pakai sandalmu.'); }
        const a = tk ? null : gedungAlas(s.alas), P0 = PONDOK[a], G0 = P0 && gedung(a); if (G0 && jauhDari(G0, P0, c) > 4) return tolak(c, `Sandalmu ada di depan ${G0.name?.split(' & ')[0] || 'pintu'}. Ambil dulu ke sana.`);
        s.alas = null; catat(c); A.siar(c.world, { t: 'laku', id: c.me.id, pose: 'jongkok', lama: 900 }); A.siar(c.world, { t: 'alas', id: c.me.id, g: null }); kabari(c); A.kirim(c, { t: 'aksi-info', teks: 'Sandalmu sudah terpakai lagi.' }); return;
      }
      const P = typeof m.g === 'string' && Object.hasOwn(PONDOK, m.g) ? PONDOK[m.g] : null, G = P && P.alas && gedung(m.g); if (!G) return;
      if (P.batas) {
        const t = tepiPeta(G, P, c); if (!t.dalam && t.j > 4) return tolak(c, 'Dekati pintunya dulu.'); if (s.alas) return; s.alas = `${m.g}@${t.x},${t.z}`; catat(c);
        A.siar(c.world, { t: 'laku', id: c.me.id, pose: 'jongkok', lama: 900 }); A.siar(c.world, { t: 'alas', id: c.me.id, g: s.alas }); kabari(c); A.kirim(c, { t: 'aksi-info', teks: 'Batas Suci. Sandalmu menunggu di depan pintu.' }); return;
      }
      if (jauhDari(G, P, c) > 4) return tolak(c, 'Dekati pintunya dulu.'); if (s.alas) return;   // sudah tanpa alas kaki; sandalnya masih di tempat ia melepasnya
      s.alas = Number.isInteger(m.p) && m.p > 0 && m.p < 9 ? `${m.g}#${m.p}` : m.g; catat(c); A.siar(c.world, { t: 'alas', id: c.me.id, g: s.alas }); kabari(c); if (P.masuk) A.kirim(c, { t: 'aksi-info', teks: P.masuk });
    },
    /** Kegiatan singkat dengan benda kecil: cuci tangan, lap meja, siram tanaman, dan seterusnya. */
    guna(c, m, b) {
      const K = b.guna?.includes(m.k) && Object.hasOwn(GUNA, m.k) ? GUNA[m.k] : null; if (!K) return;
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.');
      if ((K.efek?.tenaga || 0) < 0 && c.pondok.tenaga < ATURAN.rendah) return tolak(c, 'Tenagamu hampir habis. Duduk atau makan dulu.');
      kunci(c, b); alir(c, K.efek, K.lama); A.siar(c.world, { t: 'laku', id: c.me.id, pose: K.pose || 'kerja', k: m.k, lama: K.lama });
      sibuk(c, 'guna', K.lama, () => {
        lepas(c.world, b); const s = c.pondok, hari = hariKe(sekarang()), n = hitung(c, 'guna:' + m.k), sisa = ATURAN.xpKecil - hitung(c, 'xp:kecil'), dapat = !tutup() && n < (K.kali || ATURAN.kaliKecil) && sisa > 0 && (K.xp || 0) > 0;
        const d = dapat ? hadiah(s, Math.min(K.xp, sisa), K.koin || 0) : null; if (dapat) { A.simpan.tambah(c.me.id, hari, 'guna:' + m.k); for (let i = 0; i < d.xp; i++) A.simpan.tambah(c.me.id, hari, 'xp:kecil'); c.gunaHari = null; }
        catat(c); A.kirim(c, d && (d.xp || d.koin) ? { t: 'hadiah', nama: K.selesai.replace(/\.$/, ''), ...d } : { t: 'aksi-info', teks: K.selesai }); kabari(c);
      }, () => { lepas(c.world, b); c.alir = null; }, K.kata);
    },
    /** Komputer di depan bangku yang sedang diduduki. Mati sendiri saat pemainnya berdiri. */
    komputer(c) { const h = dipegang(c); if (!h || h.b.jenis !== 'duduk' || !/^(lab|guru)-/.test(h.b.id)) return; const q = di(c.world, h.b); if (Math.hypot(q.x - h.b.x, q.z - h.b.z) > 0.6) return tolak(c, 'Kembalikan dulu kursinya ke depan komputer.'); const N = nyala[c.world], v = !N.has(h.b.id); if (v) N.add(h.b.id); else N.delete(h.b.id); A.siar(c.world, { t: 'nyala', b: h.b.id, v }); },
    beli(c, m, b) {
      const s = c.pondok; if (tutup() === 'sekolah') return tolak(c, 'Jajanan tutup selama jam sekolah.'); if (s.koin < ATURAN.jajan) return tolak(c, `Koinmu belum cukup. Harganya ${ATURAN.jajan} Koin.`); if (s.tas.length >= ATURAN.tasMuat) return tolak(c, `Tas sudah penuh, isinya ${ATURAN.tasMuat} benda.`);
      s.koin -= ATURAN.jajan; s.tas.push('gorengan'); catat(c); A.kirim(c, { t: 'aksi-info', teks: `Gorengan masuk ke Tas. Koinmu tinggal ${s.koin}.` }); kabari(c);
    },
    naik(c, m, b) {
      const cara = caraMotor(c.me.role); if (!cara) return tolak(c, 'Peranmu belum bisa memakai motor.');
      if (cara === 'izin' && !izinSah(c.me.id)) return tolak(c, izinTerakhir(c.me.id)?.status === 'menunggu' ? 'Izinmu masih menunggu jawaban guru.' : 'Santri wajib minta izin guru dulu sebelum memakai motor.');
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); if (c.pondok.alas) return tolak(c, `Pakai dulu sandalmu di depan ${gedung(gedungAlas(c.pondok.alas))?.name?.split(' & ')[0] || 'pintu'}.`);
      kunci(c, b); c.izinIngat = 0; A.kirim(c, { t: 'aksi-info', teks: 'Bismillah. Helm terpasang. Jalan pelan di dekat orang.' });
    },
    turun(c, m) { const h = dipegang(c); if (h && h.b.jenis === 'motor') parkir(c, h.b, Number.isFinite(m.h) ? m.h : c.d || 0); },
    izin(c, m) {
      const cara = caraMotor(c.me.role); if (cara !== 'izin') return tolak(c, cara ? 'Peranmu tidak perlu izin untuk memakai motor.' : 'Peranmu belum bisa memakai motor.');
      const i = izinTerakhir(c.me.id); if (i?.status === 'menunggu') return tolak(c, 'Izinmu masih menunggu jawaban guru.'); if (izinSah(c.me.id)) return tolak(c, 'Izinmu masih berlaku.');
      if (i?.status === 'tolak' && sekarang() - i.jawabAt < 60_000) return tolak(c, 'Izinmu baru saja tidak diberikan. Tunggu sebentar sebelum meminta lagi.');
      const alasan = Number.isInteger(m.k) && KEPERLUAN[m.k]; if (!alasan) return;
      A.simpan.izinBaru({ pemain: c.me.id, nama: c.me.name, dunia: c.world, alasan, hari: hariKe(sekarang()), at: sekarang(), status: 'menunggu', sampai: null, oleh: null, olehId: null, jawabAt: null });
      const n = kabariGuru(); A.kirim(c, { t: 'aksi-info', teks: n ? 'Permintaan izin terkirim ke guru. Tunggu jawabannya.' : 'Permintaan izin tersimpan. Belum ada guru yang sedang masuk.' }); kabari(c);
    },
    'izin-batal'(c) { const i = izinTerakhir(c.me.id); if (i?.status !== 'menunggu') return; A.simpan.izinUbah(i.no, { status: 'batal', jawabAt: sekarang() }); kabariGuru(); kabari(c); },
    /** Jawaban Asatidz atau Mudir. `menit` hanya boleh salah satu pilihan yang tersedia. */
    'izin-jawab'(c, m) {
      if (!guru(c)) return tolak(c, 'Hanya Asatidz dan Mudir yang bisa memberi izin.');
      const i = izinHari().find(x => x.no === m.no); if (!i || i.pemain === c.me.id) return; if (i.status !== 'menunggu') { kabariGuru(); return tolak(c, 'Permintaan ini sudah dijawab.'); }
      const menit = ATURAN.izin.includes(m.menit) ? m.menit : ATURAN.izin[0], sampai = m.setuju ? sekarang() + menit * 60_000 : null;
      A.simpan.izinUbah(i.no, { status: m.setuju ? 'setuju' : 'tolak', sampai, oleh: c.me.name, olehId: c.me.id, jawabAt: sekarang() });
      const o = orangnya(i.pemain); if (o) { A.kirim(o, { t: 'aksi-info', teks: m.setuju ? `${c.me.name} mengizinkanmu memakai motor selama ${menit} menit.` : `${c.me.name} belum mengizinkanmu memakai motor.` }); kabari(o); } kabariGuru();
    },
    'izin-cabut'(c, m) {
      if (!guru(c)) return tolak(c, 'Hanya Asatidz dan Mudir yang bisa mencabut izin.'); const i = izinHari().find(x => x.no === m.no); if (!i || i.status !== 'setuju') return;
      A.simpan.izinUbah(i.no, { status: 'cabut', sampai: sekarang(), oleh: c.me.name, olehId: c.me.id, jawabAt: sekarang() }); const o = orangnya(i.pemain); if (o) { turunkan(o, `Izin motormu dicabut oleh ${c.me.name}. Motornya diparkir di sini.`); kabari(o); } kabariGuru();
    },
    // ---------- masjid ----------
    /** Kipas dinding: satu, atau semuanya sekaligus. */
    kipas(c, m, b) { const N = nyala[c.world], v = !N.has(b.id); for (const o of PONDOK[b.g].benda) if (o.jenis === 'kipas' && (m.semua ? N.has(o.id) !== v : o.id === b.id)) { if (v) N.add(o.id); else N.delete(o.id); A.siar(c.world, { t: 'nyala', b: o.id, v }); } },
    /** Al-Qur'an diambil dari lemari kitab atau meja kecil, dibawa duduk, dibaca, lalu disimpan lagi. Tidak bisa ditaruh di lantai. */
    mushaf(c, m, b) { if (dipegang(c)) return tolak(c, 'Tanganmu sudah membawa sesuatu.'); berdiri(c); kunci(c, b); A.kirim(c, { t: 'aksi-info', teks: "Al-Qur'an sudah kamu pegang. Cari tempat duduk, lalu buka." }); },
    /** Al-Qur'an yang dipegang disimpan di lemari kitab atau di meja kecil, di tempat kosong yang pertama. */
    simpanquran(c, m) {
      const h = dipegang(c), w = c.world; if (!h || h.b.jenis !== 'mushaf' || !Object.hasOwn(TEMPAT_QURAN, m.ke)) return; const meja = m.ke === 'meja', T = meja ? KALI(MEJA_QURAN) : benda.get('mushaf-3'), G = gedung(h.b.g), t = tempatQuran('rak:3'), p = meja ? diPeta(w, T) : G && kePeta(G, PONDOK[h.b.g], t.x, t.z);
      if (!p || (c.l || 0) || jarak(c, p) > ATURAN.jarak + ATURAN.toleransi) return tolak(c, meja ? 'Dekati dulu mejanya.' : 'Dekati dulu lemari kitabnya.'); if (meja && pegang[w].has(MEJA_QURAN)) return tolak(c, 'Mejanya sedang dipindahkan.');
      const isi = new Set(PONDOK[h.b.g].benda.filter(o => o.jenis === 'mushaf' && o !== h.b).map(o => quranDi(w, o))), s = Array.from({ length: TEMPAT_QURAN[m.ke] }, (_, i) => `${m.ke}:${i}`).find(x => !isi.has(x)); if (!s) return tolak(c, meja ? 'Mejanya sudah penuh. Simpan di lemari kitab.' : 'Raknya sudah penuh. Taruh di meja kecil.');
      tutupHalaman(c); berdiri(c); pegang[w].delete(h.b.id); const l = { x: 0, z: 0, a: 0, s, oleh: c.me.name }; letak[w].set(h.b.id, l); A.simpan.simpanLetak(w, { benda: h.b.id, ...l, pemain: c.me.id, hari: hariLetak, at: sekarang() });
      A.siar(w, { t: 'taruh', b: h.b.id, ...diPeta(w, h.b) }); A.kirim(c, { t: 'aksi-info', teks: meja ? "Al-Qur'an ditaruh di meja kecil." : "Al-Qur'an disimpan di lemari kitab." });
    },
    baca(c) {
      const h = dipegang(c); if (!h || h.b.jenis !== 'mushaf') return; if (!diMasjid(c)) return tolak(c, "Duduklah di dalam masjid untuk membaca."); if (!c.baca) { c.salat = c.sila = null; c.baca = { n: null, at: sekarang() }; bersikap(c, 'mengaji'); }
    },
    /** Halaman yang sedang terbuka. XP dihitung untuk halaman yang ditinggalkan, bila terbukanya cukup lama. */
    halaman(c, m) { if (!c.baca) return; tutupHalaman(c); c.baca.n = Number.isInteger(m.n) && m.n >= 1 && m.n <= 604 ? m.n : null; c.baca.at = sekarang(); },
    /** Duduk bersila di atas sajadah. */
    sila(c, m, b) { if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); if (di(c.world, b).s !== 'gelar') return; c.salat = null; c.sila = 1; bersikap(c, 'lesehan'); },
    berdiri(c) { if (c.baca) tutupHalaman(c); const s = !!c.salat; berdiri(c); if (s) kabarSalat(c); },
    /** Latihan salat di atas sajadah yang digelar: gerakannya berurutan, dan tiap gerakan diumumkan ke pemain lain. */
    salat(c, m, b) {
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); if (typeof m.k !== 'string' || !Object.hasOwn(SALAT, m.k)) return; if (di(c.world, b).s !== 'gelar') return tolak(c, 'Gelar dulu sajadahnya.');
      if (!c.pondok.alas) return tolak(c, 'Lepas dulu alas kakimu.'); c.baca = c.sila = null; c.salat = { jenis: m.k, L: gerakanSalat(m.k), i: 0, at: sekarang() }; bersikap(c, c.salat.L[0][1]); kabarSalat(c);
    },
    'salat-lanjut'(c) {
      const t = c.salat; if (!t || sekarang() - t.at < KEGIATAN.salat.jeda) return; t.at = sekarang(); t.i++;
      if (t.i < t.L.length) { bersikap(c, t.L[t.i][1]); return kabarSalat(c); }
      const s = c.pondok, kapan = tutup(), boleh = !kapan && hitung(c, 'salat') < KEGIATAN.salat.batas, d = boleh ? hadiah(s, KEGIATAN.salat.xp, 0) : null; if (boleh) A.simpan.tambah(c.me.id, hariKe(sekarang()), 'salat');
      const nama = `Latihan salat ${SALAT[t.jenis][0]} selesai`; c.salat = null; c.sila = 1; bersikap(c, 'lesehan'); kabarSalat(c); catat(c); A.kirim(c, d?.xp ? { t: 'hadiah', nama, ...d } : { t: 'aksi-info', teks: nama + '.' }); kabari(c);
    },
    /** Mikrofon TOA: satu pemakai. Suara guru dan pengurus terdengar di seluruh pondok, suara santri di masjid dan halamannya. */
    toa(c, m, b) {
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); const alasan = A.bolehToa ? A.bolehToa(c) : 'TOA belum bisa dipakai.'; if (alasan) return tolak(c, alasan);
      berdiri(c); kunci(c, b, { sampai: sekarang() + 300_000 }); const luas = pengurus(c) ? 'pondok' : 'masjid'; A.toa(c.world, { id: c.me.id, luas }); A.kirim(c, { t: 'aksi-info', teks: `TOA menyala. Suaramu terdengar di ${luas === 'pondok' ? 'seluruh pondok' : 'masjid dan halamannya'}.` });
    },
    /** Asatidz dan Mudir mengembalikan satu ruangan ke susunan resmi. */
    rapikan(c, m) {
      if (!(A.atur && A.atur(c.me.role))) return tolak(c, 'Hanya Asatidz dan Mudir yang bisa merapikan ruangan.');
      const ids = [...benda.values()].filter(b => PINDAH.has(b.jenis) && (m.area ? b.area === m.area || (m.area === 'masjid' && b.id === MEJA_QURAN) : b.perabot && typeof m.g === 'string' && b.g === m.g)).map(b => b.id); if (!ids.length) return; if (m.area === 'masjid') for (const b of PONDOK.masjid.benda) if (b.jenis === 'mushaf' && !pegang[c.world].has(b.id)) ids.push(b.id);
      kembalikan(c.world, ids); A.siar(c.world, { t: 'aksi-info', teks: `Ruangan dikembalikan ke susunan resmi oleh ${c.me.name}.` });
    }
  };
  /** Tindakan yang memerlukan benda tertentu, dan jenis bendanya. */
  const PERLU = { sandarkan: 'pindah', panjat: 'pindah', duduk: 'duduk', ambil: 'bawa', angkat: ['pindah', 'sajadah'], gulung: 'sajadah', gelar: 'sajadah', gelarsemua: 'sajadah', sila: 'sajadah', salat: 'sajadah', kipas: 'kipas', mushaf: 'mushaf', toa: 'toa', minum: 'air', isi: 'air', makan: 'makan', mandi: 'mandi', buang: 'tong', naik: 'motor', beli: 'jajan', guna: ['guna', 'mandi', 'pindah', 'sajadah'] };
  /** Yang boleh dilakukan Tamu: menjelajah dan duduk. */
  const TAMU = new Set(['duduk', 'selesai', 'alas']);
  const matikan = (w, b) => { if (nyala[w].delete(b.id)) A.siar(w, { t: 'nyala', b: b.id, v: false }); };
  /** Halaman Al-Qur'an yang ditutup: 2 XP bila terbuka cukup lama, paling banyak 10 halaman sehari. */
  function tutupHalaman(c) {
    const t = c.baca, K = KEGIATAN.ngaji; if (!t || !t.n || sekarang() - t.at < K.lama || tutup() || hitung(c, 'ngaji') >= K.batas) return; const d = hadiah(c.pondok, K.xp, 0); t.n = null; if (!d.xp) return;
    A.simpan.tambah(c.me.id, hariKe(sekarang()), 'ngaji'); catat(c); A.kirim(c, { t: 'hadiah', nama: 'Mengaji satu halaman', ...d }); kabari(c);
  }
  /** Sajadah lain yang sedang tergelar. */
  function tergelar(w, b) { return PONDOK[b.g].benda.filter(o => o.jenis === 'sajadah' && o.id !== b.id && !pegang[w].has(o.id)).map(o => di(w, o)).filter(q => q.s === 'gelar'); }
  function letakSajadah(c, b, l, w = c.world) { const per = v => Math.round(v * 1e3) / 1e3 || 0, q = { x: per(l.x), z: per(l.z), a: l.a || 0, s: l.s, ...(l.y && { y: l.y }), oleh: c?.me.name || null }; letak[w].set(b.id, q); A.simpan.simpanLetak(w, { benda: b.id, ...q, pemain: c?.me.id ?? null, hari: hariLetak, at: sekarang() }); A.siar(w, { t: 'taruh', b: b.id, ...diPeta(w, b) }); }
  /** Gulungan ditaruh searah cara membawanya: di lantai, merapat di samping gulungan lain, atau di atasnya. Tempatnya dihitung web/gulungan.js, sama dengan bayangan di layar. */
  function taruhGulungan(c, b, m, G) {
    const w = c.world, P = PONDOK[b.g], orang = [...A.pemain(w)].filter(o => o !== c && !(o.l || 0)).map(o => keDenah(G, P, o.x, o.z)), t = cariTempat(w, b, { ...keDenah(G, P, m.x, m.z), a: m.h + (G.rot || 0) * DEG }, orang, 0.03);
    if (!t) return tolak(c, 'Tidak ada tempat kosong untuk gulungan di sini.'); if (jarak(c, kePeta(G, P, t.x, t.z)) > ATURAN.jarak + ATURAN.toleransi + 0.8) return tolak(c, 'Terlalu jauh.');
    pegang[w].delete(b.id); letakSajadah(c, b, { ...t, s: 'gulung' }); tahuPengurus(w, b);
  }
  function pasangSajadah(c, b, l) { A.siar(c.world, { t: 'laku', id: c.me.id, pose: 'jongkok', lama: 1500 }); letakSajadah(c, b, l); tahuPengurus(c.world, b); }
  const anak = b => (b.perabot ? [...benda.values()].filter(o => o.induk === b.id) : []), quranDiMeja = (w, b) => (b.id === MEJA_QURAN ? PONDOK.masjid.benda.filter(o => o.jenis === 'mushaf' && tempatQuran(quranDi(w, o)).induk).map(o => KALI(o.id)) : []);
  /** Letak benda beserta yang menempel padanya, misalnya tempat duduk di kursi. */
  const kabarTaruh = (w, b) => A.siar(w, { t: 'taruh', b: b.id, ...diPeta(w, b), ...(b.perabot && { anak: [...anak(b), ...quranDiMeja(w, b)].map(o => ({ b: o.id, ...diPeta(w, o) })) }) });
  // ---------- tangga dan atap masjid ----------
  const tanggaDiPeta = (G, s) => { const p = kePeta(G, PONDOK.masjid, s.x, s.z), a = s.a - (G.rot || 0) * DEG; return { x: p.x, z: p.z, a: Math.atan2(Math.sin(a), Math.cos(a)) }; };
  const tersandar = (w, b) => { const G = gedung('masjid'); if (!G || pegang[w].has(b.id)) return null; const q = di(w, b), d = keDenah(G, PONDOK.masjid, q.x, q.z); return TG.tersandar({ ...d, a: q.a + (G.rot || 0) * DEG }); };
  /** Yang sedang di atas atap lewat tangga itu, atau masih di tengah tangganya. */
  const pemanjat = (w, b) => [...A.pemain(w)].filter(o => o.atap === b.id || (o.turunDari === b.id && sekarang() < (o.turunSampai || 0)));
  const memanjat = (c, b, naik) => { A.siar(c.world, { t: 'laku', id: c.me.id, pose: 'panjat', lama: TG.LAMA }); A.siar(c.world, { t: 'panjat', id: c.me.id, b: b.id, naik, lama: TG.LAMA }); };
  /** Tangganya ditarik kembali selagi ada orang di atas: orangnya diturunkan ke kaki tangga. */
  function turunkanAtap(c, b, teks) { const G = gedung('masjid'), t = b && tersandar(c.world, b), p = t && G ? kePeta(G, PONDOK.masjid, t.bawah.x, t.bawah.z) : { x: G.x, z: G.z + 16 }; c.atap = null; c.naikSampai = c.turunSampai = 0; c.l = 0; c.x = bulat(p.x); c.z = bulat(p.z); if (teks) { A.kirim(c, { t: 'atap-turun', x: c.x, z: c.z }); A.kirim(c, { t: 'aksi-info', teks }); } }
  /** Benda lain dan pemain lain yang bisa menghalangi sebuah perabot. */
  const sekitar = (c, b, G, P) => { const w = c.world; return { lain: [...benda.values()].filter(o => o.w && o.jenis === 'pindah' && o.id !== b.id && o.g === b.g && !!o.aset === !!b.aset && (o.lt || 0) === (b.lt || 0) && !pegang[w].has(o.id)).map(o => ({ ...di(w, o), w: o.w, d: o.d })).concat(b.aset ? [] : kotakGulungan(w, b.g)), orang: [...A.pemain(w)].filter(o => o !== c && (o.l || 0) === (b.lt || 0)).map(o => (b.aset ? { x: o.x, z: o.z } : keDenah(G, P, o.x, o.z))) }; };
  function pasangPerabot(c, b, q) { const w = c.world, l = { x: q.x, z: q.z, a: q.a, oleh: c.me.name }; letak[w].set(b.id, l); A.simpan.simpanLetak(w, { benda: b.id, ...l, pemain: c.me.id, hari: hariLetak, at: sekarang() }); pegang[w].delete(b.id); kabarTaruh(w, b); tahuPengurus(w, b); }
  /** Kursi, meja, satir, dan benda lain yang punya ukuran: ditaruh per 25 cm dan 45 derajat, tidak menembus apa pun. */
  function taruhPerabot(c, b, m, G) {
    const w = c.world, P = b.aset ? null : PONDOK[b.g], per = v => Math.round(v * 4) / 4, putar = b.aset ? 0 : (G.rot || 0) * DEG, q0 = b.aset ? { x: m.x, z: m.z } : keDenah(G, P, m.x, m.z), a0 = Math.round((m.h + putar) / (Math.PI / 4)) * (Math.PI / 4), q = { x: per(q0.x), z: per(q0.z), a: Math.atan2(Math.sin(a0), Math.cos(a0)), w: b.w, d: b.d, lt: b.lt, khusus: b.khusus }, M = b.tangga && gedung('masjid'), s = M && TG.sandar(...Object.values(keDenah(M, PONDOK.masjid, m.x, m.z)), 0.3); if (s) Object.assign(q, tanggaDiPeta(M, s));   // tangga di dekat tepi atap langsung tersandar rapi
    if (jarak(c, b.aset ? q : kePeta(G, P, q.x, q.z)) > ATURAN.jarak + ATURAN.toleransi + 1 + Math.max(b.w, b.d) / 2) return tolak(c, 'Terlalu jauh.'); if ((c.l || 0) !== (b.lt || 0)) return tolak(c, 'Bawa kembali ke lantainya dulu.');
    const { lain, orang } = sekitar(c, b, G, P);
    const salah = b.aset ? alasanLuar(q, b, lain, orang) : alasanLetak(b.g, q, lain, orang, b.area && P.area[b.area]); if (salah) return tolak(c, salah); pasangPerabot(c, b, q);
  }
  /** Perabot halaman: tidak menembus gedung, aset lain, atau benda lain yang dipindah. */
  function alasanLuar(q, b, lain, orang) {
    for (const o of peta.gedung.values()) if (o.id !== b.aset && o.solid !== false && !DATAR.has(o.type) && [o.x, o.z, o.w, o.d].every(Number.isFinite) && !benda.has('p:' + o.id) && o.type !== 'motor' && bertindih(q, { x: o.x, z: o.z, w: o.w, d: o.d, a: -(o.rot || 0) * DEG })) return 'Terhalang bangunan atau benda lain.';
    return lain.some(o => bertindih(q, o)) ? 'Terlalu dekat dengan benda lain.' : orang.some(o => bertindih(q, { ...o, a: 0, w: 0.4, d: 0.4 })) ? 'Ada pemain di situ.' : null;
  }
  /** Motor berhenti dan terparkir di tempat pemainnya berada. */
  function parkir(c, b, a = c.d || 0) {
    const l = { x: bulat(c.x), z: bulat(c.z), a: Math.atan2(Math.sin(a), Math.cos(a)), oleh: c.me.name }; letak[c.world].set(b.id, l);
    if (!c.gone) A.simpan.simpanLetak(c.world, { benda: b.id, ...l, pemain: c.me.id, hari: hariLetak, at: sekarang() }); pegang[c.world].delete(b.id); A.siar(c.world, { t: 'taruh', b: b.id, ...diPeta(c.world, b) });
  }
  function turunkan(c, teks) { const h = dipegang(c); if (!h || h.b.jenis !== 'motor') return; parkir(c, h.b); if (teks) A.kirim(c, { t: 'aksi-info', teks }); }

  const jauhDari = (G, P, c) => { const q = keDenah(G, P, c.x, c.z), kx = G.w / (P.w || G.w), kz = G.d / (P.d || G.d); return Math.hypot(Math.max(0, Math.abs(q.x) - (P.w || G.w) / 2) * kx, Math.max(0, Math.abs(q.z) - (P.d || G.d) / 2) * kz); };
  const kabarTugas = c => A.kirim(c, { t: 'tugas', tugas: c.tugas });
  /** Kegiatan yang berlangsung beberapa detik. Batal bila pemain keluar. */
  function sibuk(c, nama, lama, beres, batal, kata) { c.sibuk = { nama, sampai: sekarang() + lama, beres, batal }; A.kirim(c, { t: 'sibuk', nama, lama, ...(kata && { kata }) }); }
  function kembalikan(w, ids) {   // motor yang sedang dikendarai tidak ditarik; letaknya diatur lagi saat diparkir
    ids = ids.filter(id => KALI(id) && !(KALI(id).jenis === 'motor' && pegang[w].has(id)));
    for (const id of ids) { const b = KALI(id); if (b.tangga && letak[w].has(id)) for (const o of pemanjat(w, b)) turunkanAtap(o, b, 'Tangganya dikembalikan, jadi kamu sudah diturunkan.'); if (pegang[w].has(id)) lepas(w, b); if (letak[w].delete(id)) kabarTaruh(w, b); }
    A.simpan.hapusLetak(w, ids);
  }
  /** OSPEN, Asatidz, dan Mudir bisa melihat siapa yang terakhir memindahkan benda. */
  const pengurus = c => c.me.can?.includes('moderasi');
  function tahuPengurus(w, b) { const l = letak[w].get(b.id); for (const c of A.pemain(w)) if (pengurus(c)) A.kirim(c, { t: 'oleh', b: b.id, nama: l?.oleh || null }); }

  const NAMA_GUNA = Object.fromEntries(Object.entries(GUNA).map(([k, v]) => [k, v.aksi]));
  /** Isi daftar Kegiatan: kelompok, lama, dan hadiah tiap kegiatan kecil. */
  const KEGIATAN_KECIL = Object.entries(KELOMPOK).flatMap(([grup, d]) => d.map(k => ({ k, grup, lama: GUNA[k].lama, xp: GUNA[k].xp || 0, koin: GUNA[k].koin || 0, kali: GUNA[k].kali || ATURAN.kaliKecil })));
  /** Semua yang perlu digambar pemain yang baru masuk, dengan letak di peta. */
  function isi(c) {
    gedung(''); const w = c.world, d = [], G = [];
    for (const b of benda.values()) { const p = diPeta(w, b); if (p) d.push({ id: b.id, jenis: b.jenis, nama: b.nama, g: b.g, ...p, ...(b.lt && { lt: b.lt }), ...(b.rupa && { rupa: b.rupa }), ...(b.area && { area: b.area }), ...(b.berat && { berat: 1 }), ...(/^(lab|guru)-/.test(b.id) && { asal: [b.x, b.z] }), ...(b.p && { p: b.p }), ...(b.w && { w: b.w, d: b.d }), ...(b.perabot && { perabot: 1, arg: b.arg }), ...(b.tangga && { tangga: 1 }), ...(b.induk && { induk: b.induk }), ...(b.warna && { warna: b.warna }), ...(b.alat && { alat: b.alat }), ...(b.guna && { guna: b.guna }), ...(b.r && { r: b.r }), ...(b.kotak && { kotak: b.kotak.map(bulat) }), ...(b.aset && { aset: b.aset }), ...(b.khusus && { khusus: b.khusus }) }); }
    for (const [g, P] of Object.entries(PONDOK)) if (gedung(g)) G.push({ g, ...(P.alas && { alas: P.alas }), ...(P.keluar && { keluar: P.keluar }), ...(P.batas && { batas: P.batas, masuk: P.masuk }), ...(P.simpan && { simpan: P.simpan }), w: P.w, d: P.d, ...(P.area && { area: P.area }), ...(DATA[g] && { denah: { bentuk: DATA[g].bentuk, halang: DATA[g].halang, kosong: DATA[g].kosong, khusus: DATA[g].khusus } }), ...(P.ruang && { ruang: Object.fromEntries(Object.entries(P.ruang).map(([k, r]) => [k, { nama: r.nama, kotak: r.kotak }])) }) });
    const alas = [...A.pemain(w)].filter(o => o.pondok?.alas).map(o => [o.me.id, o.pondok.alas]);
    return { t: 'pondok', aturan: { jarak: ATURAN.jarak, garis: ATURAN.garis, rapat: ATURAN.rapat, tas: ATURAN.tasMuat, sapu: KEGIATAN.sapu.batas, rendah: ATURAN.rendah, xpHari: ATURAN.xpHari, koinHari: ATURAN.koinHari, salat: Object.entries(SALAT).map(([k, [n]]) => [k, n]), salatKali: KEGIATAN.salat.batas, ngajiKali: KEGIATAN.ngaji.batas, jajan: ATURAN.jajan, izin: ATURAN.izin, keperluan: KEPERLUAN, guna: NAMA_GUNA, kegiatan: KEGIATAN_KECIL, xpKecil: ATURAN.xpKecil }, motor: caraMotor(c.me.role), nyala: [...nyala[w]], sikap: [...sikap[w]], benda: d, gedung: G,
      pegang: [...pegang[w]].map(([b, p]) => [b, p.id]), alas, ...(pengurus(c) && { oleh: [...letak[w]].map(([b, l]) => [b, l.oleh]) }), rapikan: !!(A.atur && A.atur(c.me.role)) };
  }

  return {
    pakaiPeta(ambil) { sumber = ambil; peta = { rev: undefined, gedung: new Map() }; },
    masuk(c) {
      gedung(''); c.pondok = muat(c.me.id); c.alir = null; c.pondokAt = c.pondokTik = sekarang(); c.aksiAt = sekarang(); c.tugas = null; c.sibuk = null; c.gunaHari = null; c.salat = c.baca = c.sila = c.atap = c.turunDari = null; c.naikSampai = c.turunSampai = 0;
      const s = c.pondok; if (s.alas && gedungAlas(s.alas) === 'masjid') { // sandal dari sebelum Batas Suci berpindah ikut dipindahkan ke garis yang terdekat
        const G = gedung('masjid'), t = G && tepiPeta(G, PONDOK.masjid, c), k = titikAlas(s.alas), u = k && G && tepiPeta(G, PONDOK.masjid, k); s.alas = !t || (!t.dalam && t.j > 6) ? null : `masjid@${(u || t).x},${(u || t).z}`;
      } else if (s.alas) { const G = gedung(gedungAlas(s.alas)), P = PONDOK[gedungAlas(s.alas)]; if (!G || !P || jauhDari(G, P, c) > 6) s.alas = null; }
      A.kirim(c, isi(c)); kabari(c); if (guru(c)) A.kirim(c, { t: 'izin-daftar', daftar: daftarIzin() }); if (s.alas) A.siar(c.world, { t: 'alas', id: c.me.id, g: s.alas });
    },
    keluar(c) { if (!c.pondok) return; if (c.atap) turunkanAtap(c, KALI(c.atap)); if (c.baca) tutupHalaman(c); berdiri(c); if (c.sibuk?.batal) c.sibuk.batal(); c.sibuk = null; alirkan(c, 1e6); for (const [b, p] of [...pegang[c.world]]) if (p.id === c.me.id) { const o = KALI(b); if (o.jenis === 'motor') parkir(c, o); else { matikan(c.world, o); lepas(c.world, o); } } c.tugas = null; if (!c.gone) catat(c); c.pondok = null; },
    /** Pesan { t: 'aksi', a, ... } dari pemain. Yang tidak dikenal atau tidak masuk akal diabaikan. */
    pesan(c, m) {
      if (!c.pondok || typeof m.a !== 'string' || !Object.hasOwn(aksi, m.a)) return;
      if (!A.bolehMain(c.me.role) && !TAMU.has(m.a)) return tolak(c, 'Tamu bisa menjelajah dan duduk. Benda lain dipakai warga pondok.');
      if (c.sibuk) return;
      gedung(''); let b = null; const perlu = Object.hasOwn(PERLU, m.a) && PERLU[m.a];
      if (perlu) {
        b = typeof m.b === 'string' ? KALI(m.b) : null; if (!b || ![].concat(perlu).includes(b.jenis) || !bolehKhusus(c, b)) return;
        const bawaan = m.a === 'gelar' && pegang[c.world].get(b.id)?.id === c.me.id; if (!bawaan && !dekat(c, b)) return tolak(c, `Dekati ${b.nama.toLowerCase()} dulu.`);
        if (pegang[c.world].has(b.induk || (b.jenis === 'mushaf' && tempatQuran(quranDi(c.world, b)).induk))) return tolak(c, `${b.nama} sedang dipindahkan.`); const p = pegang[c.world].get(b.id); if (p && !bawaan) return p.id === c.me.id ? undefined : tolak(c, `${b.nama} sedang dipakai pemain lain.`);
      }
      c.aksiAt = sekarang(); aksi[m.a](c, m, b);
    },
    /** Dipanggil pada setiap pesan gerak: benda di tangan dianggap masih dipakai selama pemegangnya bergerak. */
    gerak(c, m, jauhnya) { if (jauhnya > 0.02) c.aksiAt = sekarang(); if (jauhnya > 0.4 && (c.salat || c.baca || c.sila)) { const s = !!c.salat; if (c.baca) tutupHalaman(c); berdiri(c); if (s) kabarSalat(c); } c.lari = m.r === 1 && m.m ? 1 : 0; },
    /** Sekali sedetik: status berubah menurut waktu, kegiatan selesai, dan benda yang ditinggal diam kembali ke tempatnya. */
    detak() {
      const t = sekarang();
      if (hariKe(t, ATURAN.resetJam) !== hariLetak) { hariLetak = hariKe(t, ATURAN.resetJam); for (const w of W) { kembalikan(w, [...letak[w].keys()]); for (const id of [...nyala[w]]) if (KALI(id)?.jenis === 'kipas') matikan(w, KALI(id)); } }
      for (const w of W) for (const c of A.pemain(w)) {
        const s = c.pondok; if (!s) continue;
        const dt = Math.min(5, Math.max(0, (t - (c.pondokTik ?? t)) / 1000)) / 60, h = dipegang(c), dulu = [s.tenaga, s.kenyang, s.rapi].map(Math.round).join(); c.pondokTik = t;
        if (gantiHari(s)) { catat(c); kabari(c); }
        // Berjalan memakai sedikit tenaga, lari lebih banyak, dan diam memulihkan pelan-pelan; duduk paling cepat. Lapar membuat pulihnya separuh.
        const gerak = t - c.aksiAt < 1500, duduk = (h && h.b.jenis === 'duduk') || !!(c.sila || c.baca), naikMotor = h && h.b.jenis === 'motor', pulih = s.kenyang < ATURAN.rendah ? 0.5 : 1;
        alirkan(c, dt * 60); ubah(s, 'kenyang', (c.lari ? -1.5 : -1) * dt);
        if (duduk) ubah(s, 'tenaga', 10 * pulih * dt); else if (c.lari) ubah(s, 'tenaga', -5 * dt); else if (gerak) ubah(s, 'tenaga', (naikMotor ? -1 : -0.5) * dt); else if (!c.sibuk) ubah(s, 'tenaga', 2 * pulih * dt);
        if (gerak && !duduk) ubah(s, 'rapi', (c.lari || naikMotor ? -1 : -0.3) * dt);
        if (naikMotor) {
          const i = caraMotor(c.me.role) === 'izin' ? izinTerakhir(c.me.id) : null, sisa = i ? (i.status === 'setuju' ? i.sampai - t : 0) : Infinity;
          if (sisa <= 0) { turunkan(c, 'Waktu izin motor sudah habis. Motornya diparkir di sini.'); kabari(c); } else if (sisa < 60_000 && !c.izinIngat) { c.izinIngat = 1; A.kirim(c, { t: 'aksi-info', teks: 'Izin motormu tinggal 1 menit. Kembalikan motornya, ya.' }); } else if (t - c.aksiAt > ATURAN.parkir) turunkan(c, 'Motornya diparkir karena kamu diam lama.');
        }
        if (c.sibuk && t >= c.sibuk.sampai) { const k = c.sibuk; c.sibuk = null; k.beres(); }
        if (h && h.b.jenis === 'mushaf' && !diMasjid(c)) { berdiri(c); selesai(c, "Al-Qur'an kembali ke tempatnya karena kamu keluar masjid."); }
        else if (h && h.b.jenis === 'toa' && (t > h.p.sampai || !dekat(c, h.b))) selesai(c, t > h.p.sampai ? 'TOA mati sendiri setelah 5 menit.' : 'TOA dimatikan karena kamu menjauh.');
        else if (h && ['bawa', 'pindah', 'sajadah', 'mushaf'].includes(h.b.jenis) && !c.baca) { const p = diPeta(w, h.b); if (t - c.aksiAt > ATURAN.diam) selesai(c, `${h.b.nama} kembali ke tempatnya karena kamu diam ${ATURAN.diam / 1000} detik.`); else if (!p || jarak(c, p) > ATURAN.jauh) selesai(c, `${h.b.nama} tidak bisa dibawa sejauh ini, jadi kembali ke tempatnya.`); }
        if ([s.tenaga, s.kenyang, s.rapi].map(Math.round).join() !== dulu) { c.pondokKotor = true; kabari(c); }
        if (c.pondokKotor && t - c.pondokAt > 30_000) catat(c);
      }
    },
    /** XP dari misi yang lulus: sama dengan Poinnya, sekali untuk tiap misi. Poinnya sendiri dihitung di missions.js. */
    belajar(id, misi, poin, c) {
      if (A.simpan.hitung(id, 0, 'misi:' + misi) || !(poin > 0) || tutup()) return 0;
      const s = c?.pondok || muat(id), d = hadiah(s, poin, 0); if (!d.xp) return 0;
      A.simpan.tambah(id, 0, 'misi:' + misi); A.simpan.simpanStatus(id, s); if (c?.pondok) { A.kirim(c, { t: 'hadiah', nama: 'Belajar', ...d }); kabari(c); } return d.xp;
    },
    /** Peta resmi berganti: letak benda di peta dikirim ulang ke semua pemain. */
    petaBerganti() { for (const w of W) for (const c of A.pemain(w)) if (c.pondok) A.kirim(c, isi(c)); },
    tutup, pegang, letak, nyala, sikap, /** Pemain ada di masjid atau halamannya, tempat TOA terdengar. */ diHalamanMasjid(c) { const G = gedung('masjid'); if (!G) return false; const q = keDenah(G, PONDOK.masjid, c.x, c.z); return diHalaman(q.x, q.z, 2); }, /** Dipanggil saat suara dimatikan atau pemakainya dibisukan. */ lepasToa(w) { const p = pegang[w].get('toa'); if (!p) return; const c = [...A.pemain(w)].find(x => x.me.id === p.id); if (c) selesai(c, 'TOA dimatikan.'); else lepas(w, KALI('toa')); }, daftarIzin, benda: id => KALI(id), status: id => muat(id)
  };
}
