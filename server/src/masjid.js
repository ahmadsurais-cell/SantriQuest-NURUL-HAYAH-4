/* Isi masjid yang bisa dipakai (permintaan Ahmad Surais, 27-12-2026): satir atau pembatas saf, sajadah gulung, road barrier kecil, satu papan tulis,
   sapu, pel, kipas, Al-Qur'an, TOA, latihan salat, dan Batas Suci yang mulai dari tepi halaman depan.
   Koordinat denah masjid: x ke kanan, z ke arah pintu depan; kiblat = -z (lihat sumber/ruangan.js). Tanpa modul Node, seperti pondok.js. */

const PI = Math.PI;

/** Batas Suci masjid: halaman berpaving di depan dan kedua sisinya. `garis` = tepi luarnya; bangunan masjidnya sendiri ikut di dalam. */
export const BATAS = {
  kotak: [[-13.5, 13.5, 11.2, 17.6], [10, 15.4, -10.8, 11.2], [-14.4, -10, -10.8, 11.2]],
  garis: [[-10, -8.8, -10, -10.8], [-10, -10.8, -14.4, -10.8], [-14.4, -10.8, -14.4, 11.2], [-14.4, 11.2, -13.5, 11.2], [-13.5, 11.2, -13.5, 17.6], [-13.5, 17.6, 13.5, 17.6],
    [13.5, 17.6, 13.5, 11.2], [13.5, 11.2, 15.4, 11.2], [15.4, 11.2, 15.4, -10.8], [15.4, -10.8, 10, -10.8], [10, -10.8, 10, -8.8]]
};
const RUMAH = [[-10, 10, -8.8, 11.2], [-2.2, 2.2, -11.2, -8.8]];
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
export const LEBAR = 1.24, SAF = [-7.73, -5.58, -4.3, ...Array.from({ length: 11 }, (_, i) => Math.round((-3.02 + i * 1.28) * 100) / 100)];
const LAJUR = [[-9.7, -5.1], [-5.1, 0.3], [0.3, 5], [5, 9.7]], TEPI = [-9.7, 9.7];
/** Menempelkan sajadah ke saf terdekat, dan merapatkannya dengan tetangga di saf yang sama. `lain` = sajadah lain yang sedang digelar: { x, z, p }. */
export function gelarSajadah(x, z, p, lain) {
  const s = SAF.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a)), ada = lain.filter(o => Math.abs(o.z - s) < LEBAR - 0.06).map(o => [o.x - o.p / 2, o.x + o.p / 2]);
  const muat = k => k >= TEPI[0] - 1e-6 && k + p <= TEPI[1] + 1e-6 && ada.every(([a, b]) => k + p <= a + 0.021 || k >= b - 0.021), calon = [];
  for (const k of [x - 0.14, x - p + 0.14]) { // digelar ke kanan dari gulungannya, atau ke kiri bila tidak muat; ujungnya ditarik rapat bila hampir menempel
    const rapat = [TEPI[0], TEPI[1] - p, ...ada.flatMap(([a, b]) => [b, a - p])].filter(q => Math.abs(q - k) < 0.9).sort((a, b) => Math.abs(a - k) - Math.abs(b - k)); calon.push(...rapat, k);
  }
  const k = calon.find(muat); return k === undefined ? null : { x: Math.round((k + p / 2) * 1000) / 1000, z: s };
}
const sajadah = SAF.slice(0, 3).flatMap((z, i) => LAJUR.map(([a, b], k) => ({ id: `sajadah-${i * 4 + k + 1}`, jenis: 'sajadah', rupa: 'sajadah', nama: 'Sajadah', area: 'masjid', guna: ['sapusajadah'], p: Math.round((b - a) * 100) / 100, x: (a + b) / 2, z, a: 0, s: 'gelar' })));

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

const benda = [
  // Satir: panjangnya mengikuti yang tampak di video. `w` dan `d` = ukuran alasnya, dipakai untuk menghalangi jalan dan memeriksa tempatnya.
  ...[[-4.6, 9.2, PI, 4.4], [4.9, 9, PI, 2.9], [8.2, 6, -PI / 2, 2.6], [8.9, -5.6, -PI / 2, 2.4]].map(([x, z, a, p], i) => ({ id: `satir-${i + 1}`, jenis: 'pindah', rupa: 'satir', nama: 'Satir', area: 'masjid', berat: 1, guna: ['lapsatir'], w: p, d: 0.84, x, z, a })),
  { id: 'papan-masjid', jenis: 'pindah', rupa: 'papan', nama: 'Papan tulis', area: 'masjid', berat: 1, guna: ['papan'], w: 1.5, d: 0.56, x: -7.5, z: 5, a: PI / 2 },
  ...[[-8.5, 7.5, '#f0602a'], [1.5, -3, '#8a62b8'], [9, 3.5, '#d98a94']].map(([x, z, warna], i) => ({ id: `barrier-${i + 1}`, jenis: 'pindah', rupa: 'barrier', nama: 'Road barrier kecil', area: 'masjid', warna, w: 0.3, d: 0.3, x, z, a: 0 })),
  ...sajadah,
  ...[-8.9, -8.6].map((x, i) => ({ id: `sapu-m${i + 1}`, jenis: 'bawa', alat: 'sapu', nama: 'Sapu dan pengki', x, z: 10.75, a: 0 })),
  ...[-8.25, -7.95].map((x, i) => ({ id: `pel-m${i + 1}`, jenis: 'bawa', alat: 'pel', nama: 'Pel', x, z: 10.75, a: 0 })),
  { id: 'tong-m', jenis: 'tong', nama: 'Tempat sampah', x: -7.5, z: 10.75, a: 0 },
  ...[0, 1, 2].map(i => ({ id: `mushaf-${i + 1}`, jenis: 'mushaf', rupa: 'mushaf', nama: "Al-Qur'an", x: -1.72 + i * 0.3, z: -9.35, a: 0, r: 0.35 })),
  { id: 'toa', jenis: 'toa', nama: 'Mikrofon TOA', x: 1.4, z: -9.3, a: 0, r: 0.4 },
  // Kipas dinding: urutannya sama dengan yang digambar sumber/ruangan.js
  ...[[-2.27, -8.35], [2.27, -8.35], ...[-9.6, 9.6].flatMap(x => [-6.55, 3.4, 9].map(z => [x, z]))].map(([x, z], i) => ({ id: `kipas-${i + 1}`, jenis: 'kipas', nama: 'Kipas dinding', x, z, a: 0, r: 0.25 }))
];

export const MASJID = {
  w: 20, d: 22.4, alas: 'lepas', batas: BATAS, simpan: 'sudut belakang masjid', masuk: 'Baca doa masuk masjid, lalu dahulukan kaki kanan.', keluar: 'Baca doa keluar masjid, lalu dahulukan kaki kiri.', benda,
  area: { masjid: { nama: 'ruang salat', kotak: [-9.5, 9.5, -8.4, 10.7], kosong: [[-1.9, 1.9, 8.8, 11.2], [7.9, 10, -0.6, 3], [-10, -7.9, -0.6, 3], [-9.4, -7, 9.9, 11.2]] } },
  ruang: { salat: { nama: 'Ruang Salat', kotak: [-10, 10, -8.8, 11.2], debu: [[-7.5, -1.5], [-3, -2], [3.4, -2], [7.2, -1], [-5.6, 2], [0, 1.5], [5.5, 2.6], [-3.5, 5], [2.5, 5.4], [-6.4, 7.6], [6.2, 7.4], [0, 8]] } }
};
