/* Isi masjid yang bisa dipakai (permintaan Ahmad Surais, 27-12-2026): satir atau pembatas saf, sajadah gulung, road barrier kecil, satu papan tulis,
   sapu, pel, kipas, Al-Qur'an, TOA, latihan salat, dan Batas Suci di depan ketiga pintunya.
   Koordinat denah masjid: x ke kanan, z ke arah pintu depan; kiblat = -z (lihat sumber/ruangan.js). Tanpa modul Node, seperti pondok.js. */

const PI = Math.PI;

/** Batas Suci masjid: hanya teras di depan ketiga pintunya (permintaan Ahmad, 27-12-2026). `garis` = garis di kaki anak tangganya; bangunan masjidnya sendiri ikut di dalam. */
export const BATAS = {
  kotak: [[-3.1, 3.1, 11.2, 13.85], [10, 12.65, -1.9, 4.3], [-12.65, -10, -1.9, 4.3]],
  garis: [[-3.1, 13.85, 3.1, 13.85], [12.65, -1.9, 12.65, 4.3], [-12.65, -1.9, -12.65, 4.3]]
};
const RUMAH = [[-10, 10, -8.8, 11.2], [-2.2, 2.2, -11.2, -8.8]];
/** Masjid dan halaman pavingnya, tempat TOA terdengar. `lega` memperluas daerahnya. */
export const diHalaman = (x, z, lega = 0) => [[-14.4, 15.4, -10.8, 11.2], [-13.5, 13.5, 11.2, 17.6], ...RUMAH].some(([x0, x1, z0, z1]) => x > x0 - lega && x < x1 + lega && z > z0 - lega && z < z1 + lega);
/** Titik denah itu ada di dalam Batas Suci. `lega` memperluas (positif) atau menyempitkan (negatif) daerahnya. */
export const didalamBatas = (x, z, lega = 0) => [...BATAS.kotak, ...RUMAH].some(([x0, x1, z0, z1]) => x > x0 - (x0 === -10 || x0 === 10 ? 0 : lega) && x < x1 + (x1 === -10 || x1 === 10 ? 0 : lega) && z > z0 - lega && z < z1 + (z1 === 11.2 ? 0 : lega));
/** Titik terdekat di tepi luar Batas Suci, digeser `keluar` meter ke luar: { x, z, j: jarak ke tepi, nx, nz: arah keluar }. */
export function tepiBatas(x, z, keluar = 0.45) {
  let h = null;
  for (const [x0, z0, x1, z1] of BATAS.garis) {
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), t = Math.min(1, Math.max(0, ((x - x0) * dx + (z - z0) * dz) / (l * l))), px = x0 + dx * t, pz = z0 + dz * t, j = Math.hypot(x - px, z - pz); if (h && h.j <= j) continue;
    let nx = dz / l, nz = -dx / l; if (didalamBatas(px + nx * 0.05, pz + nz * 0.05)) { nx = -nx; nz = -nz; } h = { x: px + nx * keluar, z: pz + nz * keluar, j, nx, nz };
  }
  return h;
}

// ---------- sajadah ----------
/* Seluruh lantai ruang salat (19,8 x 19,8 m) tertutup 32 sajadah yang ukurannya sama: delapan baris, masing-masing empat sajadah. Satu sajadah memuat dua saf,
   jadi gulungannya sepanjang 2,48 m (permintaan Ahmad, 27-12-2026: gulungannya lebih panjang). */
export const LEBAR = 2.476, PANJANG = 4.95, SAF = Array.from({ length: 8 }, (_, i) => Math.round((-7.471 + i * LEBAR) * 1000) / 1000), LAJUR = [-7.425, -2.475, 2.475, 7.425];
/** Tempat kosong terdekat untuk menggelar sajadah: { x, z }, atau null bila tidak ada dalam jangkauan. `lain` = sajadah lain yang sedang digelar. */
export function gelarSajadah(x, z, lain, jangkau = 3) {
  let h = null, jd = jangkau;
  for (const sz of SAF) for (const sx of LAJUR) {
    if (lain.some(o => Math.abs(o.z - sz) < LEBAR - 0.06 && Math.abs(o.x - sx) < PANJANG - 0.06)) continue;
    const j = Math.hypot(Math.max(0, Math.abs(x - sx) - PANJANG / 2), Math.max(0, Math.abs(z - sz) - LEBAR / 2)) + Math.hypot(x - sx, z - sz) * 1e-3; if (j < jd) { jd = j; h = { x: sx, z: sz }; }
  }
  return h;
}
const sajadah = [0, 1].flatMap(i => LAJUR.map(x => [x, SAF[i]])).map(([x, z], i) => ({ id: `sajadah-${i + 1}`, x, z, s: 'gelar' }));
/* Sisanya digulung dan ditumpuk rapi di dekat dinding: empat tumpukan, masing-masing enam gulungan (3 + 2 + 1).
   `y` = tinggi gulungan dari lantai: yang di bawah baru bisa diambil setelah yang di atasnya diambil (web/gulungan.js). */
export const TUMPUKAN = [[1, 8.725], [-1, 5.625], [1, -2.425], [-1, -2.425]];
for (const [s, z] of TUMPUKAN) for (let t = 0; t < 3; t++) for (let i = 0; i < 3 - t; i++) sajadah.push({ id: `sajadah-${sajadah.length + 1}`, x: Math.round(s * (9.74 - 0.14 * t - 0.28 * i) * 1000) / 1000, z, s: 'gulung', ...(t && { y: Math.round(0.2425 * t * 1e4) / 1e4 }) });

// ---------- latihan salat ----------
/** Macam salat dan jumlah rakaatnya. Urutannya menurut madzhab Syafi'i; bacaan lengkapnya menunggu diperiksa Asatidz. */
export const SALAT = { subuh: ['Subuh', 2], zuhur: ['Zuhur', 4], asar: ['Asar', 4], magrib: ['Magrib', 3], isya: ['Isya', 4], sunnah: ['Sunnah 2 rakaat', 2] };
/** Urutan gerakan: [nama, pose, rakaat]. */
export function gerakanSalat(jenis) {
  const [, n] = SALAT[jenis], L = [['Takbiratul ihram', 'takbir', 1]];
  for (let r = 1; r <= n; r++) {
    L.push([r === 1 ? 'Berdiri, bersedekap' : 'Berdiri rakaat ' + r, 'sedekap', r], ['Rukuk', 'rukuk', r], ["I'tidal", 'itidal', r]); if (jenis === 'subuh' && r === 2) L.push(['Qunut', 'qunut', r]);
    L.push(['Sujud', 'sujud', r], ['Duduk di antara dua sujud', 'iftirasy', r], ['Sujud kedua', 'sujud', r]); if (r === n) L.push(['Tasyahud akhir', 'tawarruk', r]); else if (r === 2) L.push(['Tasyahud awal', 'iftirasy', r]);
  }
  L.push(['Salam ke kanan', 'salamkanan', n], ['Salam ke kiri', 'salamkiri', n]); return L;
}

// ---------- Al-Qur'an ----------
/* Al-Qur'an punya tempat sendiri dan tidak pernah berada di lantai (permintaan Ahmad, 27-12-2026): rak tengah lemari kitab (6 tempat, berdiri, sampulnya ke depan)
   dan meja kecil di belakangnya (4 tempat, rebah). Tempat ditulis 'rak:0' sampai 'rak:5' dan 'meja:0' sampai 'meja:3'. Mejanya bisa dipindah; Al-Qur'an di atasnya ikut. */
export const MEJA_QURAN = 'p-masjid-mejaKecil-1', TEMPAT_QURAN = { rak: 6, meja: 4 };
export const tempatQuran = s => { const [j, i] = String(s).split(':'), n = +i; if (!Object.hasOwn(TEMPAT_QURAN, j) || !(Number.isInteger(n) && n >= 0 && n < TEMPAT_QURAN[j])) return null; return j === 'rak' ? { x: Math.round((-1.895 + n * 0.19) * 1000) / 1000, z: -9.36, a: 0, y: 1.43 } : { induk: MEJA_QURAN, u: Math.round((-0.3 + n * 0.2) * 10) / 10, v: 0, y: 0.545 }; };
const MUSHAF = ['rak:0', 'rak:1', 'rak:2', 'rak:3', 'rak:4', 'rak:5', 'meja:1', 'meja:2'];

const benda = [
  // Satir: panjangnya mengikuti yang tampak di video. `w` dan `d` = ukuran alasnya, dipakai untuk menghalangi jalan dan memeriksa tempatnya.
  ...[[-4.6, 9.2, PI, 4.4], [4.9, 9, PI, 2.9], [8.2, 6, -PI / 2, 2.6], [8.9, -5.6, -PI / 2, 2.4], [-4.4, 6.4, PI, 4.4], [4.4, 6.4, PI, 4.4]].map(([x, z, a, p], i) => ({ id: `satir-${i + 1}`, jenis: 'pindah', rupa: 'satir', nama: 'Satir', area: 'masjid', berat: 1, guna: ['lapsatir'], w: p, d: 0.84, x, z, a })),
  { id: 'papan-masjid', jenis: 'pindah', rupa: 'papan', nama: 'Papan tulis', area: 'masjid', berat: 1, guna: ['papan'], w: 1.5, d: 0.56, x: -7.5, z: 5, a: PI / 2 },
  ...[[-8.5, 7.5, '#f0602a'], [1.5, -3, '#8a62b8'], [9, 3.5, '#d98a94']].map(([x, z, warna], i) => ({ id: `barrier-${i + 1}`, jenis: 'pindah', rupa: 'barrier', nama: 'Road barrier kecil', area: 'masjid', warna, w: 0.3, d: 0.3, x, z, a: 0 })),
  ...sajadah.map(b => ({ ...b, jenis: 'sajadah', rupa: 'sajadah', nama: 'Sajadah', area: 'masjid', guna: ['sapusajadah'], p: PANJANG, a: 0 })),
  ...[-8.9, -8.6].map((x, i) => ({ id: `sapu-m${i + 1}`, jenis: 'bawa', alat: 'sapu', nama: 'Sapu dan pengki', x, z: 10.75, a: 0 })),
  ...[-8.25, -7.95].map((x, i) => ({ id: `pel-m${i + 1}`, jenis: 'bawa', alat: 'pel', nama: 'Pel', x, z: 10.75, a: 0 })),
  { id: 'tong-m', jenis: 'tong', nama: 'Tempat sampah', x: -7.5, z: 10.75, a: 0 },
  ...MUSHAF.map((s, i) => ({ id: `mushaf-${i + 1}`, jenis: 'mushaf', rupa: 'mushaf', nama: "Al-Qur'an", s, r: 0.3 })),
  { id: 'toa', jenis: 'toa', nama: 'Mikrofon TOA', x: 1.4, z: -9.3, a: 0, r: 0.4 },
  // Kipas dinding: urutannya sama dengan yang digambar sumber/ruangan.js
  ...[[-2.27, -8.35], [2.27, -8.35], ...[-9.6, 9.6].flatMap(x => [-6.55, 3.4, 9].map(z => [x, z]))].map(([x, z], i) => ({ id: `kipas-${i + 1}`, jenis: 'kipas', nama: 'Kipas dinding', x, z, a: 0, r: 0.25 }))
];

export const MASJID = {
  w: 20, d: 22.4, alas: 'lepas', batas: BATAS, simpan: 'sudut belakang masjid', masuk: 'Baca doa masuk masjid, lalu dahulukan kaki kanan.', keluar: 'Baca doa keluar masjid, lalu dahulukan kaki kiri.', benda,
  area: { masjid: { nama: 'ruang salat', kotak: [-9.5, 9.5, -8.4, 10.7], kosong: [[-1.9, 1.9, 8.8, 11.2], [7.9, 10, -0.6, 3], [-10, -7.9, -0.6, 3], [-9.4, -7, 9.9, 11.2]] } },
  ruang: { salat: { nama: 'Ruang Salat', kotak: [-10, 10, -8.8, 11.2], debu: [[-7.5, -1.5], [-3, -2], [3.4, -2], [7.2, -1], [-5.6, 2], [0, 1.5], [5.5, 2.6], [-3.5, 5], [2.5, 5.4], [-6.4, 7.6], [6.2, 7.4], [0, 8]] } }
};
