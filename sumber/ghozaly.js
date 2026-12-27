/* Marhalah Al Ghozaly SantriQuest - NURUL HAYAH 4: letak ruang, isi kedua lantai, tangga, dan perabot asrama.
   Disusun dari video dan foto pengelola (26 Des 2026) dan urutan ruang yang ditulis Ahmad. Tidak ada orang, wajah, atau nama santri di sini.
   Lantai bawah dari barat: kamar mandi, ruang makan, tangga dengan apartemen Mudir di sebelah kanannya, Asrama Al-Ghozaly 1.
   Lantai atas dari barat: kamar mandi, Asrama Al-Ghozaly 3, Ruang Ustadz, tangga, lalu Asrama Al-Ghozaly 2.
   Bentuk luarnya digambar sumber/kompleks.js, ruangannya dirakit sumber/ruangan.js. Isi apartemen Mudir (yang menjorok ke belakang gedung) dan Ruang Ustadz hanya perkiraan. */
(function (root) {
'use strict';
const X = i => -14.79 + i * 3.6975, F = 2.6, YG = 0.45, Y2 = 3.95;   // letak sembilan tiang, dinding depan, tinggi lantai bawah dan lantai atas
/** Tangga: jalur naik di kiri (12 anak tangga), bordes, lalu jalur balik di kanan (6 anak tangga). Bawahnya berongga dan khusus Mudir: ceruk di bawah jalur balik menuju pintu apartemen, tersambung ke kolong jalur naik. */
const T = { x0: 3.65, x1: 7.4, xm: 5.58, z0: 2.5, z1: -1.1, z2: -2.6, z3: 0.7, n: 12, m: 6, dy: (Y2 - YG) / 18 }; T.y = YG + T.n * T.dy;
/** Kamar mandi: KM = dinding timurnya, FR = tepi ruang depannya di teras, BLK = dinding pintu bilik. Empat bilik sama besar. */
const KM = -9.4, FR = -11.1, BLK = -12.6, BILIK = [1.5875, -0.4375, -2.4625, -4.4875], KERAMIK = { h: 1.62, warna: '#e3e8ea' }, UBIN = { undak: '#e6eaeb', lis: '#6d7478', pintu: '#1b1c1f' }, UBM = { ...KERAMIK, sisi: -1 };

const UX = -2.2, UK = 1.3, MB = 5, BL = -8.6;   // batas Asrama 3 dan Ruang Ustadz, kamar mandi Ustadz, kamar mandi Mudir, dan dinding belakang bagian tambahan apartemen Mudir

/** Tinggi lantai menurut tingkat pemain: 0 = lantai bawah, 1 = lantai atas, 2 = di tangga. */
function tinggi(x, z, lt) {
  if (lt === 1) return Y2;
  if (lt === 2) {
    if (x < T.xm && z > T.z1) return Math.max(YG, Math.min(T.y, YG + (T.z0 - z) / (T.z0 - T.z1) * T.n * T.dy));
    if (z > T.z1) return Math.min(Y2, T.y + (z - T.z1) / (T.z3 - T.z1) * T.m * T.dy);
    return T.y;
  }
  return null;
}
/** Bagian bawah jalur naik berongga: di utara batas ini pemain berdiri di bawah tangga, bukan di atasnya. */
const BT = 0.3;
/** Tingkat berikutnya setelah pemain melangkah ke titik ini. */
function tingkat(lt, x, z) {
  if (lt === 0) return x > T.x0 && x < T.xm - 0.05 && z < T.z0 - 0.05 && z > BT ? 2 : 0;
  if (lt === 1) return x > T.xm && x < T.x1 && z < T.z3 - 0.05 && z > T.z2 ? 2 : 1;
  if (x < T.xm && z > T.z0 + 0.02) return 0;
  return x >= T.xm && z > T.z3 + 0.05 ? 1 : 2;
}

const kamarMandi = atas => {
  const w = [[-15, F, BLK, F, [], 0, KERAMIK], [BLK, -5.5, BLK, F, BILIK.map(z => [z - 0.47, z + 0.47, 'bilik', 1.3]), 0, KERAMIK]];
  for (const z of [0.575, -1.45, -3.475]) w.push([-15, z, BLK, z, [], 0, KERAMIK]);
  w.push([-15, -5.5, KM, -5.5, [[-10.8, -9.8, 'kecil']], 1, KERAMIK]); w.push([-15, 5.32, FR, 5.32, atas ? [[-14.2, -13.5, 'roster'], [-12.6, -11.9, 'roster']] : [], 1, KERAMIK]);
  w.push([FR, F, KM, F, [], 0, UBM]); return w;   // tembok penuh, tanpa jendela (foto Ahmad, 27-12-2026)
};
const VENTILASI = [[2.9, 3.6, 'roster'], [4.2, 4.9, 'roster'], ...BILIK.map(z => [z - 0.35, z + 0.35, 'tinggi'])];
/** Isi kamar mandi disusun di pinggir: pintu masuk, lorong, dan depan tiap bilik selalu kosong. */
const isiKamarMandi = (P, atas) => {
  BILIK.forEach((z, i) => { P.bilikWC(-14.05, z, 1, UBIN, i + (atas ? 2 : 0)); P.gantunganBilik(-13.3, z - 0.93, i + (atas ? 4 : 0)); });
  P.wudhu(KM - 0.07, -1.5, -Math.PI / 2, 7, 8); P.wastafelRapi(-11.75, -5.2, 0, 1.4, 2); P.keset(-11.85, 2.95, 1.1, 0.6);
  if (atas) { P.rakBesi(-13.75, 2.88, 0, 1.5, 0.36, 0.95, '#1d1e21'); P.tong(-14.5, 4.8, '#3a4744', 0.95); P.baskom(-13.75, 4.92, '#8f2f33'); P.ember(-13.15, 5.0, '#4a5550'); P.pompa(KM - 0.1, 2.3); P.galonPutih(-14.6, 3.95); }
  else { P.rakBesi(-13.75, 2.95, 0, 1.6, 0.46, 1.55, '#e9ecec', 1); P.torenKecil(-14.4, 4.7); P.tong(-13.6, 4.87, '#5b6266', 1); P.tong(-12.95, 4.95, '#1c1e21', 0.85); }
};
/** Lantai kamar mandi ubin kelabu terang yang rapi dengan pita mosaik di depan keran; ruangan lain berkeramik krem besar yang mengilap. */
const gambarLantai = D => (g, X0, Z0, S, petak) => {
  petak(-15, -5.5, 15, 5.5, D.lt ? '#d9cdbd' : '#ddd3c5', 'rgba(140,128,112,.55)', 0.6);
  petak(-15, -5.5, KM, F, D.lt ? '#b4bcbf' : '#aab3b7', 'rgba(70,78,82,.5)', 0.4); petak(-15, F, FR, 5.4, '#c3cacc', 'rgba(90,98,102,.45)', 0.4);
  const w = ['#6f7a80', '#8e989d', '#5d676d', '#a3acb0']; for (let i = 0; i < 9; i++) for (let j = 0; j < 72; j++) { g.fillStyle = w[(i * 7 + j * 5 + (i * j) % 3) % 4]; g.fillRect(X0(KM - 0.95 + i * 0.1) + 0.5, Z0(-5.1 + j * 0.1) + 0.5, S * 0.1 - 1, S * 0.1 - 1); }
  if (D.lt) petak(UK, -5.5, 3.65, -3.2, '#b9c4c4', 'rgba(70,86,86,.5)', 0.3); else { petak(MB, BL, 7.4, -5.5, '#b9c4c4', 'rgba(70,86,86,.5)', 0.3); petak(0, BL, MB, -5.5, '#cfc6b6', 'rgba(110,98,80,.5)', 0.3); }
};
const penyangga = (x, z) => ({ x, z, w: 0.36, d: 0.36 }), KOLOM = [[X(2), -1.45], [X(7), -1.45]];
const tiangTeras = Array.from({ length: 9 }, (_, i) => ({ x: X(i), z: 5.25, w: 0.4, d: 0.4 }));

/** Lantai bawah. */
const BAWAH = {
  lt: 0, w: 30, d: 11, tinggi: 3.2, luarTinggi: 3.2, lantai: YG, rapat: 60, min: 0.8, warna: '#f7efdc', kusen: '#191a1d', lis: '#b9b1a4', puncak: '#dccfb4', keluar: 1.9, jauh: 2.4, bertingkat: true,
  pintu: { x: 5.55, z: 5.5, nx: 0, nz: 1 }, pintuLain: [{ x: 1.85, z: 5.5, nx: 0, nz: 1, polos: 1 }, { x: 9.24, z: 5.5, nx: 0, nz: 1, polos: 1 }, { x: 0.85, z: BL, nx: 0, nz: -1, polos: 1, khusus: 'mudir' }],   // yang terakhir: pintu belakang dari dapur Mudir
  belakang: -5.5 - BL,   // panjang bagian tambahan di belakang ukuran gedung
  bentuk: [[-15, 15, -5.5, 5.5], [0, 7.4, BL, -5.5]], alas: [[-15.1, 15.1, -5.6, 5.6, YG], [-0.1, 7.5, BL - 0.1, -5.5, YG], [0, 11.09, 5.5, 5.94, YG * 2 / 3], [0, 11.09, 5.9, 6.28, YG / 3], [0.15, 1.55, BL - 0.8, BL - 0.1, YG / 2]], tepi: { x: 1.4, z0: 6.1, z1: 4.2 },
  langit: [[-15, 3.65, -5.5, 2.6], [7.4, 15, -5.5, 2.6], [3.65, 7.4, -5.5, -2.6], [0, 7.4, BL, -5.5]],
  ruang: [['Kamar Mandi Mudir', MB, 7.4, BL, -5.5], ['Dapur Mudir', 0, MB, BL, -5.5], ['Kamar Tidur Mudir', 0, 3.65, -5.5, -1.1], ['Ruang Tamu Mudir', 3.65, 7.4, -5.5, -1.1], ['Bawah Tangga Mudir', T.xm, 7.4, -1.1, 2.35], ['Bawah Tangga Mudir', T.x0, T.xm, -1.1, 0.3], ['Kamar Mandi Al-Ghozaly Bawah', -15, KM, -5.5, F], ['Kamar Mandi Al-Ghozaly Bawah', -15, FR, F, 5.5], ['Ruang Makan', KM, 3.65, -5.5, F], ['Tangga Al-Ghozaly', 3.65, 7.4, -1.1, F], ['Asrama Al-Ghozaly 1', 7.4, 15, -5.5, F], ['Teras Al-Ghozaly', -15, 15, F, 5.6]],
  halang: tiangTeras.concat([{ x: -5.55, z: 5.25, w: 11.1, d: 0.18 }, { x: 13, z: 5.25, w: 3.6, d: 0.18 }, { x: 14.95, z: 4, w: 0.18, d: 2.8 }], KOLOM.map(k => penyangga(...k)), [{ x: T.xm - 0.02, z: 1.425, w: 0.1, d: 2.25 }, { x: 4.6, z: 0.38, w: 1.9, d: 0.16 }, { x: 6.48, z: 2.35, w: 1.72, d: 0.08, khusus: 'mudir' }]).map(p => ({ ...p, r: 0.3 })),
  dinding: [
    [7.4, -5.5, 15, -5.5, [[8.5, 9.9, 'kecil'], [12, 13.4, 'kecil']], 1],
    [-15, -5.5, -15, 5.4, VENTILASI, 1, KERAMIK],
    [15, -5.5, 15, F, [[-3.4, -2.1, 'kecil'], [0, 1.3, 'kecil']], 1],
    [KM, F, 3.65, F, [[-9.2, -8.1, 'pintu'], [-6.6, -4.5, 'jendela'], [-2.9, -0.8, 'jendela'], [0.35, 1.5, 'jendela'], [2.35, 3.45, 'pintu']]],
    [7.4, F, 15, F, [[7.62, 8.82, 'pintu'], [9.35, 10.75, 'jendela'], [11.6, 13.2, 'jendela']]],
    [KM, -5.5, KM, F, [], 0, UBM], [3.65, -1.1, 3.65, F, []], [7.4, -5.5, 7.4, F, []],
    [3.65, -1.1, 7.4, -1.1, [[5.85, 6.85, 'khusus', 'mudir']], 0, null, 2.16],
    // apartemen Mudir: kamar tidur, ruang tamu, lalu bagian tambahan di belakang gedung berisi dapur dan kamar mandi
    [KM, -5.5, 0, -5.5, [[-9.0, -7.8, 'kecil'], [-5.6, -4.4, 'kecil'], [-3.1, -1.9, 'kecil']], 1], [0, -5.5, 3.75, -5.5, []], [4.9, -5.5, 7.4, -5.5, [], 0, UBM], [0, -5.5, 0, -1.1, []], [0, -1.1, 3.65, -1.1, []], [3.65, -5.5, 3.65, -1.1, [[-5.1, -4.15, 'bilik', -1.25]]],
    [0, BL, MB, BL, [[0.35, 1.35, 'khusus', 'mudir'], [2.3, 3.5, 'tinggi']], 1], [MB, BL, 7.4, BL, [[6.4, 7.05, 'kecil']], 1, KERAMIK], [0, BL, 0, -5.5, [[-7.5, -6.5, 'kecil']], 1], [7.4, BL, 7.4, -5.5, [], 1, KERAMIK], [MB, BL, MB, -5.5, [[-6.75, -5.8, 'bilik', 1.25]], 0, { ...KERAMIK, sisi: 1 }],
    ...kamarMandi(0)
  ],
  isi(P) {
    isiKamarMandi(P, 0); KOLOM.forEach(([x, z]) => P.kolom(x, z, 3.2));
    // Ruang makan: bangku panjang, meja yang ditumpuk di dekat pintu barat, meja saji, rangka ranjang, dan TV di dinding depan
    for (const [x, z, a] of [[-4.6, 1.1, -0.15], [-2.4, 0.9, 0.1], [-5.8, -0.5, 0.05], [-3.7, -0.7, 0.1], [-1.7, -1.1, 1.45], [-7.6, -3.7, 0.05], [-5.5, -3.9, 0], [-3.4, -3.1, 0.12], [-5.4, -2.2, 0.1]]) P.bangkuPanjang(x, z, a);
    P.mejaTumpuk(-6.6, 2.05, 0); P.mejaTumpuk(-9.08, -1.3, Math.PI / 2); P.mejaSaji(1.75, -0.6, 0, 2.5); P.mejaSaji(-0.52, -3.1, -Math.PI / 2, 1.9); P.rangkaRanjang(-2.0, -4.9); P.tv(-1.85, 2.5, Math.PI); P.baskom(-4.4, -5.0, '#5a4fa0'); P.tirai(1.55, 2.47, 0.3, '#4a2f45'); P.tirai(-7.75, 2.47, 0.3, '#4a2f45'); P.kabel(-3.2, -0.9, 2.44);
    // Ruang di bawah tangga, bagian dari apartemen Mudir: jemuran, payung, dan rak sepatu. Sekat lipat di depannya menjadi pintunya.
    P.jemuranKayu(7.06, -0.35, Math.PI / 2); P.payung(5.98, 0.78); P.sepatu(5.95, 1.95, '#1d1e21'); P.sapuIjuk(3.95, 3.05);
    P.rakSepatu(3.88, -0.5, Math.PI / 2, 0.8, 44); P.galonPutih(4.05, 0.75); P.ember(4.6, 0.8, '#2f7fd0'); P.ember(5.1, 0.85, '#4a5550');
    // Apartemen Mudir (perkiraan). Bagian tambahan di belakang gedung: dapur dengan pintu keluar di kirinya, dan kamar mandi di kanan dengan WC duduk
    P.dapur(2.5, BL + 0.32, 0, 1.9, 0); P.dapur(4.14, BL + 0.32, 0, 1.3, 1); P.kulkas(0.42, -5.88, Math.PI); P.galon(1.06, -5.8); P.keset(0.85, BL + 0.42, 0.8, 0.45);
    P.meja(2.45, -6.5, 1.15, 0.7, 0, '#8a5a34'); P.kursi(1.5, -6.5, Math.PI / 2, '#2b3038'); P.kursi(3.4, -6.5, -Math.PI / 2, '#2b3038');
    P.klosetDuduk(6.85, BL + 0.46, 0); P.wastafelRapi(5.85, BL + 0.26, 0, 0.8, 1); P.pancuran(6.85, -6.08, Math.PI);
    // kamar tidur di kiri, ruang tamu di kanan
    P.ranjangBesar(1.55, -4.4, 0); P.nakas(0.4, -5.2); P.ac(1.55, -5.38, 2.55); P.lemariKayu(0.33, -2.6, Math.PI / 2, 1.2); P.mejaKerja(2.35, -1.44, Math.PI); P.kursi(2.35, -2.1, 0, '#2b3038'); P.sejadah(1.5, -2.6, 0);
    P.sofa(4.08, -2.55, Math.PI / 2, 1.6); P.karpet(5.35, -2.65, 1.9, 2, '#7a2f33'); P.mejaLesehan(5.35, -2.65); P.lemariKitab(6.35, -5.15, 0);
    // Asrama Al-Ghozaly 1
    P.ranjang(8.6, -4.98, 1, 3); P.lemariKayu(10.35, -5.2, 0, 0.95, 1); P.ranjang(12.05, -4.98, 1, 5); P.ranjang(14.42, -4.4, 0, 8); P.kasurTumpuk(14.38, -2.35, 8); P.loker(14.72, -0.95, -Math.PI / 2, 2, 1); P.rakBuku(14.78, -0.15, -Math.PI / 2, 0.7); P.loker(14.72, 0.65, -Math.PI / 2, 2, 2); P.loker(14.72, 1.75, -Math.PI / 2, 2, 3);
    P.loker(7.68, -2.9, Math.PI / 2, 2, 4); P.gantungan(7.66, -1.55, Math.PI / 2, 1.5, 11); P.loker(7.68, -0.3, Math.PI / 2, 2, 5); P.kontainer(14.35, 2.15, 1, 2); P.kasur(11, 0.65, 0.05); P.kasur(9.75, -2.45, 1.52); P.kasur(12.6, -2.1, 0.02); P.tirai(10.05, 2.47, 0.75, '#17181b'); P.sepatu(9.2, 2.2, '#4a4a4c'); P.ember(7.8, 1.2, '#3f7fb5');
  }
};
/** Lantai atas. */
const ATAS = {
  lt: 1, w: 30, d: 11, tinggi: 3.2, luarTinggi: 3.2, lantai: Y2, rapat: 60, warna: '#f7efdc', kusen: '#191a1d', lis: '#b9b1a4', puncak: '#dccfb4', pintu: BAWAH.pintu, pintuLain: BAWAH.pintuLain,
  bentuk: [[-15, 3.65, -5.5, 5.5], [7.4, 15, -5.5, 5.5], [3.65, 7.4, T.z3, 5.5]], langit: [[-15, 15, -5.5, 2.6]],
  ruang: [['Kamar Mandi Al-Ghozaly Atas', -15, KM, -5.5, F], ['Kamar Mandi Al-Ghozaly Atas', -15, FR, F, 5.5], ['Kamar Mandi Ustadz', UK, 3.65, -5.5, -3.2], ['Ruang Ustadz', UX, 3.65, -5.5, F], ['Asrama Al-Ghozaly 3', KM, UX, -5.5, F], ['Asrama Al-Ghozaly 2', 7.4, 15, -5.5, F], ['Tangga Al-Ghozaly', 3.65, 7.4, -5.5, F], ['Balkon Al-Ghozaly', -15, 15, F, 5.6]],
  halang: tiangTeras.concat([{ x: 0, z: 5.28, w: 30, d: 0.18 }, { x: -14.95, z: 4, w: 0.18, d: 2.8 }, { x: 14.95, z: 4, w: 0.18, d: 2.8 }, { x: 4.6, z: T.z3, w: 1.96, d: 0.1 }]).map(p => ({ ...p, r: 0.3 })),
  dinding: [
    [KM, -5.5, UX, -5.5, [[-9.1, -7.8, 'kecil'], [-5.9, -4.5, 'kecil']], 1], [7.4, -5.5, 15, -5.5, [[8.5, 9.9, 'kecil'], [12, 13.4, 'kecil']], 1],
    [-15, -5.5, -15, 5.4, VENTILASI, 1, KERAMIK], [15, -5.5, 15, F, [[-3.4, -2.1, 'kecil'], [0, 1.3, 'kecil']], 1],
    [KM, F, 3.65, F, [[-9.1, -7.7, 'jendela'], [-6.9, -5.5, 'jendela'], [-5, -4, 'jendela'], [-3.5, -2.4, 'pintu']]],   // dinding depan Ruang Ustadz tembok penuh (foto Ahmad, 27-12-2026)
    [7.4, F, 15, F, [[7.75, 8.95, 'pintu'], [9.6, 10.7, 'jendela'], [11.8, 12.9, 'jendela']]],
    [KM, -5.5, KM, F, [], 0, UBM], [UX, -5.5, UX, F, [[-1.9, -0.95, 'khusus', 'ustadz']]], [3.65, -3.2, 3.65, F, []], [7.4, T.z2, 7.4, F, []], [7.4, -5.5, 7.4, T.z2, []], [3.65, -5.5, 7.4, -5.5, [], 1],
    // kamar mandi di dalam Ruang Ustadz, di kanan belakang
    [UX, -5.5, UK, -5.5, [[-1.6, -0.4, 'kecil']], 1], [UK, -5.5, 3.65, -5.5, [[2.75, 3.4, 'kecil']], 1, KERAMIK], [UK, -5.5, UK, -3.2, [[-4.4, -3.45, 'bilik', 1.25]], 0, { ...KERAMIK, sisi: 1 }], [UK, -3.2, 3.65, -3.2, [], 0, UBM], [3.65, -5.5, 3.65, -3.2, [], 0, UBM],
    ...kamarMandi(1)
  ],
  isi(P) {
    isiKamarMandi(P, 1);
    // Asrama Al-Ghozaly 2 di kanan tangga: lemari kayu berjejer dan hiasan di dinding tangga, loker dan gantungan di dinding seberangnya
    for (const [z, k] of [[0.8, 0], [-0.15, 1], [-1.1, 2]]) P.lemariKayu(7.69, z, Math.PI / 2, 0.94, k); P.rakPiala(7.63, -3.9, Math.PI / 2);
    P.ranjang(9.15, -4.98, 1, 13); P.ranjang(11.3, -4.98, 1, 14); P.papanTangan(10.2, -4.4); P.lemariKayu(12.9, -5.2, 0, 0.95, 5); P.kontainer(14.2, -4.95, 2, 1); P.tasGantung(14.0, -5.34, 0, 1.5);
    P.loker(14.72, 1.95, -Math.PI / 2, 2, 6); P.gantungan(14.72, 0.8, -Math.PI / 2, 1.35, 21); P.loker(14.72, -0.3, -Math.PI / 2, 2, 7); P.rakBuku(14.8, -1.1, -Math.PI / 2, 0.75); P.loker(14.72, -1.9, -Math.PI / 2, 2, 8); P.gantungan(11.6, 1.2, 0, 2.1, 22, 1); P.ember(13.9, 2.25, '#eef0ef'); P.kasur(10.4, -1.5, 0.03); P.kasur(11.6, -1.45, -0.04); P.kasur(13.1, -2.4, 1.55); P.sepatu(9.4, 2.2, '#26262a');
    // Asrama Al-Ghozaly 3
    P.ranjang(-8.87, -4.4, 0, 17); P.ranjang(-7.1, -4.98, 1, 18); P.lemariKayu(-5.45, -5.2, 0, 0.95, 6); P.termos(-5.35, -5.12, 1.95); P.ranjang(-3.4, -4.98, 1, 19); P.lemariKayu(-2.49, -3.45, -Math.PI / 2, 0.94, 7); P.lemariKayu(-2.49, -2.5, -Math.PI / 2, 0.94, 8); P.lemariKayu(-2.49, -0.35, -Math.PI / 2, 0.94, 9); P.gantungan(-2.56, 0.68, -Math.PI / 2, 0.95, 31); P.tasGantung(-2.29, 1.93, -Math.PI / 2, 0.95);
    P.loker(-9.12, -2.3, Math.PI / 2, 2, 9); P.gantungan(-9.12, -1.05, Math.PI / 2, 1.4, 32); P.loker(-9.12, 0.1, Math.PI / 2, 2, 10); P.ranjangRak(-8.2, 2.05, 1); P.kasur(-7.0, -1.9, 0.04); P.kasur(-5.9, -1.85, -0.03); P.kasur(-4.8, -1.75, 0.02); P.sepatu(-4.3, 2.15, '#33507f');
    // Ruang Ustadz (perkiraan): pintunya di tengah dinding Asrama 3, kamar mandi di kanan belakang, tempat tidur, meja kerja, lemari kitab, dan karpet untuk menerima santri
    P.klosetDuduk(3.15, -5.04, 0); P.wastafelRapi(2.1, -5.24, 0, 0.7, 1); P.pancuran(3.15, -3.72, Math.PI);
    P.ranjangBesar(-1.0, -4.5, 0); P.nakas(0.15, -5.2); P.ac(-1.0, -5.38, 2.6); P.lemariKayu(-1.91, -2.75, Math.PI / 2, 1.0); P.lemariKitab(2.55, -2.86, 0); P.lemariKitab(-1.86, 0.3, Math.PI / 2); P.mejaKerja(3.3, -1.3, -Math.PI / 2); P.kursi(2.55, -1.3, Math.PI / 2, '#2b3038');
    P.karpet(0.45, 0.85, 2.6, 2.1, '#0e5a40'); P.mejaLesehan(0.45, 0.75); P.sofa(3.27, 1.5, -Math.PI / 2, 1.5); P.galon(3.4, 0.1); P.sejadah(0.45, -2.6, 0);
    // Balkon: rak sepatu hitam dan galon
    P.rakSepatu(-4.5, 2.95, 0, 1.0, 41); P.rakSepatu(9.35, 2.95, 0, 0.7, 42); P.rakSepatu(-1.75, 2.95, 0, 0.6, 43); P.ember(14.4, 4.7, '#2f7fd0');
  }
};
ATAS.rahasia = { jenis: 'ustadz', kotak: [UX, 3.65, -5.5, F, 2.5] };
for (const D of [BAWAH, ATAS]) D.gambar = gambarLantai(D);
/** Kedua lantai dan tangganya dalam satu gedung: penghalang di tangga, batas tiap tingkat untuk mencari jalan, dan tempat pindah tingkat. */
Object.assign(BAWAH, {
  atas: ATAS, tangga: T, tinggiTingkat: tinggi, pindahTingkat: tingkat, 
  /** Tempat yang hanya terbuka untuk peran tertentu: pemain lain mendapat pesan di depan pintunya (barat: pintunya di dinding tegak, dimasuki dari barat). Ruang Ustadz dimasuki dari dalam Asrama 3. */
  khusus: [{ lt: 0, jenis: 'mudir', x: 6.48, z: 2.35 }, { lt: 0, jenis: 'mudir', x: 6.35, z: -1.1 }, { lt: 1, jenis: 'ustadz', x: UX, z: -1.425, barat: 1 }], pesanKhusus: { mudir: "Apartemen Mudir dan bagian bawah tangga hanya untuk Mudir 'Aam.", ustadz: 'Ruang Ustadz hanya untuk Ustadz.' },
  /** Sekat lipat di depan ruang bawah tangga: engselnya di dinding timur, terlipat ke dalam saat Mudir mendekat. */
  sekat: { x: 7.32, z: 2.35, jenis: 'mudir', isi: P => P.sekat(-0.85, 0, 0) }, rahasia: { jenis: 'mudir', kotak: [0, 7.4, BL, -1.1, 2.16] },
  halangTangga: [{ x: 3.65, z: 0, w: 0.14, d: 5.3 }, { x: 7.4, z: -0.95, w: 0.14, d: 3.4 }, { x: 5.52, z: T.z2, w: 3.9, d: 0.14 }, { x: T.xm - 0.02, z: 0.72, w: 0.1, d: 3.66 }].map(p => ({ ...p, r: 0.3 })),
  sah: (l, x, z) => (l === 2 ? x > T.x0 && x < T.x1 && z > T.z2 && z < (x < T.xm ? T.z0 + 0.15 : T.z3 + 0.2) : l === 1 ? !(x > T.x0 && x < T.x1 && z < T.z3 - 0.15) : !(x > T.x0 && x < T.xm && z < T.z0 - 0.15 && z > BT - 0.2)),
  sambung: (l, m, x, z) => (l + m === 2 && l !== m ? x > T.x0 && x < T.xm && z > T.z0 - 0.25 && z < T.z0 + 0.15 : l + m === 3 ? x > T.xm && x < T.x1 && z > T.z3 - 0.2 && z < T.z3 + 0.2 : false),
  /** Bila pemain ada di ceruk atau di apartemen, tangga di atasnya disembunyikan. */
  dibawahTangga: q => (q.x > T.x0 && q.x < T.xm && q.z < BT) || (q.x > T.xm && q.x < T.x1 && q.z < F) || (q.x > 0 && q.x < T.x1 && q.z < T.z1), dekatNaik: { x: 4.6, z: 2.9 }, dekatTurun: { x: 6.5, z: 1.5 }
});

// ---------- gambar tempelan: spanduk, mading, tulisan pintu, poster ----------
let GB = null; const GB0 = { tangan: [0, 0, 1, 1] };
function gambar(THREE) {
  if (GB) return GB;
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), r = root.acakTetap('ghozaly'), R = (x, y, w, h) => [x / 1024, 1 - (y + h) / 1024, (x + w) / 1024, 1 - y / 1024], tulis = (t, x, y, f, w, al, mx) => { g.font = f; g.fillStyle = w; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(t, x, y, mx); }, S = 'system-ui,"Segoe UI",sans-serif';
  g.fillStyle = '#f7efdc'; g.fillRect(0, 0, 1024, 1024);
  // spanduk di dinding bordes
  g.fillStyle = '#f1f1ee'; g.fillRect(0, 0, 1024, 232); g.fillStyle = '#17181b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(96, 0); g.lineTo(0, 84); g.fill(); g.beginPath(); g.moveTo(1024, 60); g.lineTo(1024, 150); g.lineTo(975, 232); g.lineTo(915, 232); g.fill(); g.fillStyle = '#2f3f8f'; g.beginPath(); g.moveTo(1024, 150); g.lineTo(1024, 168); g.lineTo(987, 232); g.lineTo(975, 232); g.fill();
  g.beginPath(); g.arc(122, 34, 8, 0, 7); g.fillStyle = '#17181b'; g.fill(); tulis('NUHA 4 IS THE BEST', 138, 35, `600 17px ${S}`, '#26282d'); tulis('APA TUJUANMU MONDOK?', 104, 92, `900 62px Impact,"Arial Black",${S}`, '#17181b', 'left', 470); tulis('Karena masa depan tidak dibangun oleh kenyamanan,', 104, 154, `italic 600 23px Georgia,serif`, '#26282d', 'left', 470); tulis('tetapi oleh perjuangan.', 104, 186, `italic 600 23px Georgia,serif`, '#26282d');
  for (const [x, y, a, b] of [[660, 170, '#7fb2d8', '#4f8a57'], [716, 98, '#8a5a3a', '#c9a37a'], [716, 44, '#3a3f45', '#8f8a80'], [772, 160, '#6b7f8f', '#d8c9ae'], [768, 62, '#a8443a', '#26282d']]) { g.save(); g.beginPath(); g.moveTo(x, y - 50); g.lineTo(x + 52, y); g.lineTo(x, y + 50); g.lineTo(x - 52, y); g.closePath(); g.clip(); g.fillStyle = a; g.fillRect(x - 52, y - 50, 104, 60); g.fillStyle = b; g.fillRect(x - 52, y + 10, 104, 44); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '20,22,26'},.35)`; g.fillRect(x - 50 + r() * 90, y - 30 + r() * 60, 6 + r() * 16, 5 + r() * 12); } g.restore(); }
  g.fillStyle = '#17181b'; g.beginPath(); g.roundRect(850, 40, 116, 38, 8); g.fill(); tulis('Contact us', 908, 60, `700 20px ${S}`, '#ffffff', 'center'); ['@nuhatv', 'www.nurulhayah.com'].forEach((t, i) => tulis('• ' + t, 838, 104 + i * 26, `600 15px ${S}`, '#26282d'));
  // mading biru dan kuning hijau berbingkai kayu
  g.fillStyle = '#cdb48b'; g.fillRect(0, 240, 420, 220); g.fillStyle = '#2f86c4'; g.fillRect(14, 254, 230, 192); g.fillStyle = '#cfe11f'; g.beginPath(); g.moveTo(244, 254); g.lineTo(406, 254); g.lineTo(406, 446); g.lineTo(200, 446); g.closePath(); g.fill(); for (let i = 0; i < 9; i++) { g.save(); g.translate(50 + (i % 5) * 76 + r() * 14, 296 + Math.floor(i / 5) * 92); g.rotate((r() - 0.5) * 0.2); g.fillStyle = ['#ffffff', '#fdf3c9', '#f7d6d6', '#e1f0ff'][i % 4]; g.fillRect(-27, -34, 54, 68); g.fillStyle = 'rgba(60,64,70,.6)'; for (let k = 0; k < 7; k++) g.fillRect(-20, -25 + k * 8, 24 + r() * 16, 2.5); g.restore(); } tulis('NOTICE BOARD', 210, 270, `900 24px ${S}`, '#5a341b', 'center');
  // tulisan kaca pintu Asrama 1
  g.fillStyle = '#2b3338'; g.fillRect(430, 240, 300, 190); tulis('WELCOME', 580, 306, `900 52px ${S}`, '#f4f4f1', 'center'); tulis('AL-GHOZALY 01', 580, 366, `700 30px ${S}`, '#f4f4f1', 'center');
  // tanda titik kumpul di pintu Asrama 2
  g.fillStyle = '#eef0ec'; g.fillRect(740, 240, 130, 220); g.fillStyle = '#3f7a35'; g.fillRect(750, 250, 110, 200); tulis('TITIK KUMPUL', 805, 270, `800 14px ${S}`, '#ffffff', 'center'); g.fillStyle = '#ffffff'; for (const [x, y, k] of [[805, 340, 1.2], [778, 348, 1], [832, 348, 1]]) { g.beginPath(); g.arc(x, y - 18 * k, 8 * k, 0, 7); g.fill(); g.fillRect(x - 9 * k, y - 8 * k, 18 * k, 34 * k); } for (const [x, y, a] of [[765, 300, 0.8], [845, 300, 2.35], [765, 405, -0.8], [845, 405, -2.35]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-10, -3, 16, 6); g.beginPath(); g.moveTo(6, -8); g.lineTo(15, 0); g.lineTo(6, 8); g.fill(); g.restore(); }
  // piagam kayu, kartu kosakata, dan poster kegiatan
  g.fillStyle = '#5a341b'; g.fillRect(880, 240, 140, 96); g.strokeStyle = '#c99a5b'; g.lineWidth = 3; g.strokeRect(886, 246, 128, 84); tulis('MARHALAH', 950, 274, `700 18px Georgia,serif`, '#f1dcae', 'center'); tulis('AL GHOZALY', 950, 300, `700 18px Georgia,serif`, '#f1dcae', 'center');
  g.fillStyle = '#b98a5c'; g.fillRect(0, 470, 230, 240); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(80,46,20,.12)'; g.fillRect(0, 470 + i * 9.5, 230, 2); } tulis('Bangun Tidur', 12, 506, `italic 700 21px "Comic Sans MS",cursive`, '#1f1a17'); tulis('Wake up', 12, 534, `italic 20px "Comic Sans MS",cursive`, '#1f1a17'); tulis('اِسْتَيْقَظَ', 218, 518, `26px "Noto Naskh Arabic","Traditional Arabic",serif`, '#1f1a17', 'right'); tulis('Tidur', 12, 584, `italic 700 21px "Comic Sans MS",cursive`, '#1f1a17'); tulis('Sleep', 12, 612, `italic 20px "Comic Sans MS",cursive`, '#1f1a17'); tulis('نَامَ - يَنَامُ', 218, 598, `26px "Noto Naskh Arabic","Traditional Arabic",serif`, '#1f1a17', 'right'); g.fillStyle = '#1f1a17'; g.fillRect(10, 638, 206, 2); tulis('Praktekkan, ya!', 14, 668, `italic 700 20px "Comic Sans MS",cursive`, '#1f1a17');
  const poster = (x, w1, w2, t, u) => { g.fillStyle = '#f7f5ec'; g.fillRect(x, 470, 150, 200); g.fillStyle = w1; g.fillRect(x + 6, 476, 138, 62); g.fillStyle = w2; g.beginPath(); g.arc(x + 75, 560, 34, 0, 7); g.fill(); tulis(t, x + 75, 500, `800 17px ${S}`, '#ffffff', 'center', 128); tulis(u, x + 75, 522, `600 12px ${S}`, '#ffffff', 'center', 128); g.fillStyle = '#8b8b88'; for (let i = 0; i < 5; i++) g.fillRect(x + 22, 606 + i * 11, 106 - (i % 3) * 16, 4); };
  poster(240, '#8a6d1f', '#d8c06a', 'ADAB DI ASRAMA', 'NURUL HAYAH 4'); poster(400, '#0e7a4f', '#8fc9a0', 'JADWAL PIKET', 'Marhalah Al Ghozaly'); poster(560, '#7a4a2a', '#c99a6a', 'فِي الْمَطْعَم', 'Di ruang makan'); g.fillStyle = '#eceaf6'; g.fillRect(720, 470, 220, 140); g.strokeStyle = '#7f73b8'; g.lineWidth = 6; g.strokeRect(723, 473, 214, 134); tulis('PENGUMUMAN', 830, 496, `800 18px ${S}`, '#4a3f8a', 'center'); g.fillStyle = '#7d7a92'; for (let i = 0; i < 6; i++) g.fillRect(742, 516 + i * 13, 170 - (i % 3) * 26, 4);
  // jadwal apartemen Mudir dan tulisan pintunya
  g.fillStyle = '#17181b'; g.fillRect(0, 720, 300, 90); g.strokeStyle = '#d8b45c'; g.lineWidth = 4; g.strokeRect(6, 726, 288, 78); tulis("MUDIR 'AAM", 150, 752, `800 30px Georgia,serif`, '#f1dcae', 'center'); tulis('Khusus Mudir', 150, 784, `600 18px ${S}`, '#e6dcc6', 'center');
  g.fillStyle = '#0e4a35'; g.fillRect(0, 820, 300, 90); g.strokeStyle = '#d8b45c'; g.strokeRect(6, 826, 288, 78); tulis('RUANG USTADZ', 150, 852, `800 30px Georgia,serif`, '#f1dcae', 'center'); tulis('Khusus Ustadz', 150, 884, `600 18px ${S}`, '#e6dcc6', 'center');
  // tiga cetakan tangan di papan biru
  g.fillStyle = '#4b9fd0'; g.fillRect(320, 720, 420, 220); for (let i = 0; i < 11; i++) { const x = 352 + (i % 6) * 70 + r() * 10, y = 780 + Math.floor(i / 6) * 100 + r() * 14, q = 0.9 + r() * 0.25; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5); g.scale(q, q); g.fillStyle = '#20242b'; g.beginPath(); g.ellipse(0, 10, 13, 16, 0, 0, 7); g.fill(); [[-13, -4, -0.5], [-6, -14, -0.15], [2, -17, 0], [10, -13, 0.2], [18, 4, 0.9]].forEach(([u, v, a]) => { g.save(); g.translate(u, v); g.rotate(a); g.fillRect(-2.8, -14, 5.6, 22); g.restore(); }); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (GB = { mat: new THREE.MeshLambertMaterial({ map: t, vertexColors: true, emissive: '#2a2723' }), spanduk: R(0, 0, 1024, 232), mading: R(0, 240, 420, 220), welcome: R(430, 240, 300, 190), titik: R(740, 240, 130, 220), piagam: R(880, 240, 140, 96), kartu: R(0, 470, 230, 240), adab: R(240, 470, 150, 200), piket: R(400, 470, 150, 200), makan: R(560, 470, 150, 200), umum: R(720, 470, 220, 140), mudir: R(0, 720, 300, 90), ustadz: R(0, 820, 300, 90), tangan: R(320, 720, 420, 220) });
}
/** Tempelan di dinding tiap lantai: [nomor dinding, x, tinggi, z, lebar, tinggi, arah, gambar]. Dipasang di kedua sisi pintu dan tiang seperti di video. */
const S0 = F + 0.075, D0 = F - 0.075;
BAWAH.tempelan = [[3, 1.95, 1.62, S0, 0.52, 0.36, 0, 'piagam'], [3, -7.8, 1.45, S0, 0.3, 0.4, 0, 'makan'], [4, 9.08, 1.5, S0, 0.34, 0.45, 0, 'piket'], [4, 11.15, 1.6, D0, 0.66, 0.42, Math.PI, 'umum'], [4, 7.755, 1.5, 2.03, 0.84, 0.5, Math.PI / 2, 'welcome']];
ATAS.tempelan = [[4, -3.7, 1.62, S0, 0.3, 0.4, 0, 'piket'], [4, -2.05, 1.45, S0, 0.44, 0.46, 0, 'kartu'], [4, -2.05, 1.98, S0, 0.34, 0.45, 0, 'adab'], [5, 9.27, 1.5, S0, 0.42, 0.44, 0, 'kartu'], [5, 7.885, 1.3, 2.03, 0.34, 0.56, Math.PI / 2, 'titik']];

// ---------- perabot ----------
/** Perabot asrama, ruang makan, kamar mandi, dan apartemen. `a` = alat gambar dari ruangan.js. */
function perabot({ K, layar, lembar, cermin, y0, halang, putar, campur }) {
  const seng = (x, z, a) => (px, y, pz, w, h, d, c, m, atas, redup) => { const [qx, qz] = putar(x, z, a, px, pz); K.kotak(qx, y0 + y, qz, w, h, d, c, a + (m || 0), atas, redup); };
  const batangan = (x, z, a) => (p, q, r, c, n) => { const [ax, az] = putar(x, z, a, p[0], p[2]), [bx, bz] = putar(x, z, a, q[0], q[2]); K.batang([ax, y0 + p[1], az], [bx, y0 + q[1], bz], r, r, c, n || 6); };
  const tapak = (x, z, a, w, d) => { const m = Math.abs(Math.sin(a)) > 0.7; halang(x, z, m ? d : w, m ? w : d); };
  const KAIN = ['#f1f0ec', '#26282d', '#e4d6bd', '#3f4a5c', '#f1f0ec', '#7a2f33', '#c9b28c', '#33507f', '#1d2a26', '#d8d8d6', '#b5503f', '#5b6b4a', '#f1f0ec', '#8fa7b8'], PUTIH = '#eceeee', MERAH = '#7d3423', TUA = '#5e2519', KREM = '#ece4cd', LOKER = '#8f8470';
  const acak = n => root.acakTetap('perabot' + n);
  /** Pakaian di gantungan: bahu, badan, dan dua lengan. */
  const baju = (kt, u, y, n, p, c, r) => { kt(u, y - 0.045, n, 0.012, 0.05, 0.03, '#8f979d'); kt(u, y - 0.1, n, 0.05, 0.055, 0.36, c, 0, null, 1); kt(u, y - 0.1 - p, n, 0.045, p, 0.44, c, (r - 0.5) * 0.12, null, 0.8); if (r > 0.35) for (const s of [-1, 1]) kt(u + 0.004, y - 0.12 - p * 0.72, n + s * 0.235, 0.04, p * 0.7, 0.07, campur(c, 0.9), 0, null, 0.85); };
  const P = {
    kolom(x, z, h) { K.kotak(x, y0, z, 0.36, h, 0.36, '#f0e6cf', 0, null, 0.9); K.kotak(x, y0, z, 0.4, 0.14, 0.4, '#cfc8bb'); },
    /** Ranjang besi putih tiga tingkat dengan kasur kelabu berlabel krem. mendatar = 1: memanjang ke arah x. */
    ranjang(x, z, mendatar, n) {
      const a = mendatar ? Math.PI / 2 : 0, kt = seng(x, z, a), bt = batangan(x, z, a), r = acak(n), w = 0.96, d = 2.02, h = 2.52, c = PUTIH;
      for (const s of [-1, 1]) for (const t of [-1, 1]) kt(s * (w / 2 - 0.02), 0, t * (d / 2 - 0.02), 0.042, h, 0.042, c);
      for (const [i, y] of [[0, 0.24], [1, 1.05], [2, 1.9]]) {
        for (const s of [-1, 1]) { kt(s * (w / 2 - 0.02), y, 0, 0.04, 0.055, d, c); kt(0, y, s * (d / 2 - 0.02), w, 0.055, 0.04, c); kt(0, y + 0.36, s * (d / 2 - 0.02), w, 0.032, 0.03, c); for (const u of [-0.24, 0, 0.24]) kt(u, y + 0.05, s * (d / 2 - 0.02), 0.02, 0.32, 0.02, c); }
        for (let k = 0; k < 6; k++) kt(0, y + 0.01, -d / 2 + 0.25 + k * 0.3, w - 0.06, 0.02, 0.06, '#cfd4d5');
        if (i) { kt(w / 2 - 0.02, y + 0.34, -0.3, 0.03, 0.032, 1.3, c); for (const v of [-0.9, -0.5, -0.1, 0.33]) kt(w / 2 - 0.02, y + 0.05, v, 0.022, 0.31, 0.022, c); }
        const m = r() < 0.86; if (m) { kt(0, y + 0.055, 0, w - 0.09, 0.17, d - 0.09, '#7d8285', 0, '#8f9496', 0.8); for (const s of [-1, 1]) { kt(0, y + 0.085, s * (d / 2 - 0.043), 0.46, 0.11, 0.006, '#d9ceb4', 0, null, 1); kt(-0.3, y + 0.1, s * (d / 2 - 0.042), 0.09, 0.075, 0.007, '#f4f4f1', 0, null, 1); } kt(w / 2 - 0.044, y + 0.085, 0.2, 0.006, 0.11, 0.62, '#d9ceb4', 0, null, 1); }
        const ya = y + (m ? 0.225 : 0.03); if (r() < 0.75) K.gumpal(...(([q, v]) => [q, y0 + ya + 0.05, v])(putar(x, z, a, 0, -d / 2 + 0.28)), 0.3, 0.075, 0.17, ['#e9e4d6', '#8fa7b8', '#d9a4a0', '#c9d3c0'][Math.floor(r() * 4)], 12, 6);
        if (r() < 0.6) kt((r() - 0.5) * 0.2, ya, 0.45 + r() * 0.2, 0.62, 0.09, 0.5, ['#4f6f5a', '#6b4a5a', '#3f5a7a', '#a8443a', '#c9b28c'][Math.floor(r() * 5)], (r() - 0.5) * 0.5, null, 0.9); if (r() < 0.4) kt(-0.2, ya, 0.1, 0.36, 0.2, 0.28, ['#2b2f34', '#5b3f2a', '#2f5fae'][Math.floor(r() * 3)], r());
      }
      for (const u of [0.1, 0.4]) bt([w / 2 + 0.03, 0, d / 2 - u - 0.02], [w / 2 + 0.015, 2.2, d / 2 - u - 0.02], 0.014, c); for (let k = 0; k < 7; k++) bt([w / 2 + 0.028, 0.28 + k * 0.3, d / 2 - 0.42], [w / 2 + 0.028, 0.28 + k * 0.3, d / 2 - 0.12], 0.011, c, 5);
      tapak(x, z, a, w + 0.04, d);
    },
    /** Ranjang tingkat yang dipakai sebagai rak ember, sabun, dan pakaian. */
    ranjangRak(x, z, n) {
      const kt = seng(x, z, Math.PI / 2), w = 0.62, d = 1.9, c = PUTIH, r = acak('rak' + n), wr = ['#3a9a4f', '#e84f9a', '#2f7fd0', '#e9e4d6', '#3a4744', '#e9b23a'];
      for (const s of [-1, 1]) for (const t of [-1, 1]) kt(s * (w / 2 - 0.02), 0, t * (d / 2 - 0.02), 0.042, 1.95, 0.042, c);
      for (const y of [0.14, 0.95, 1.75]) { for (const s of [-1, 1]) { kt(s * (w / 2 - 0.02), y, 0, 0.04, 0.05, d, c); kt(0, y, s * (d / 2 - 0.02), w, 0.05, 0.04, c); } for (let k = 0; k < 9; k++) kt(0, y + 0.01, -d / 2 + 0.16 + k * 0.2, w - 0.06, 0.02, 0.05, '#cfd4d5');
        for (let v = -0.78; v < 0.8; v += 0.26) if (r() < 0.85) { const [px, pz] = putar(x, z, Math.PI / 2, (r() - 0.5) * 0.2, v), q = wr[Math.floor(r() * 6)]; if (r() < 0.55) K.tabung(px, y0 + y + 0.05, pz, 0.09, 0.12, 0.2, q, 14); else { K.tabung(px, y0 + y + 0.05, pz, 0.035, 0.035, 0.18, q, 9); K.tabung(px + 0.09, y0 + y + 0.05, pz, 0.03, 0.03, 0.13, wr[Math.floor(r() * 6)], 9); } } }
      tapak(x, z, Math.PI / 2, w, d);
    },
    kasur(x, z, a) { const kt = seng(x, z, a); kt(0, 0, 0, 0.92, 0.19, 1.94, '#777c7f', 0, '#9a9fa0', 0.8); for (const y of [0.012, 0.165]) kt(0, y, 0, 0.94, 0.014, 1.96, '#3f4346', 0, null, 1); for (const s of [-1, 1]) { kt(0, 0.04, s * 0.972, 0.46, 0.11, 0.006, '#d9ceb4', 0, null, 1); kt(s * 0.462, 0.04, 0.15, 0.006, 0.11, 0.6, '#d9ceb4', 0, null, 1); } for (let i = 0; i < 5; i++) for (const s of [-1, 1]) kt(s * 0.2, 0.189, -0.76 + i * 0.38, 0.3, 0.004, 0.02, '#83888a', s * (i % 2 ? 0.6 : -0.6), null, 1); tapak(x, z, a, 0.92, 1.94); },
    kasurTumpuk(x, z, n) { for (let i = 0; i < n; i++) { const kt = seng(x + ((i * 5) % 3 - 1) * 0.02, z + ((i * 7) % 5 - 2) * 0.02, 0); kt(0, i * 0.2, 0, 0.92, 0.185, 1.7, i % 2 ? '#6f7477' : '#7d8285', 0, '#92979a', 0.78); kt(-0.462, i * 0.2 + 0.04, 0.1, 0.006, 0.1, 0.6, '#cfc4aa', 0, null, 1); } halang(x, z, 0.94, 1.72); },
    /** Loker besi: badan cokelat kelabu, pintu krem atas bawah yang berstiker, sebagian terbuka. */
    loker(x, z, a, n, k) {
      const kt = seng(x, z, a), r = acak('loker' + k), w = 0.46 * n, d = 0.46, h = 1.88; kt(0, 0, -0.01, w, h, d - 0.02, LOKER, 0, '#a49a86'); kt(0, h, 0, w + 0.02, 0.025, d, '#7b715f');
      for (let i = 0; i < n; i++) for (const [y, t] of [[0.04, 0.88], [0.95, 0.9]]) {
        const u = -w / 2 + (i + 0.5) * 0.46, buka = r() < 0.22; if (buka) { kt(u, y + 0.02, d / 2 - 0.018, 0.4, t - 0.04, 0.012, '#2b2823', 0, null, 1); kt(u, y + t * 0.42, d / 2 - 0.01, 0.4, 0.02, 0.02, '#a49a86'); for (let q = 0; q < 3; q++) kt(u - 0.1 + q * 0.1, y + 0.04 + (q % 2) * t * 0.42, d / 2 - 0.008, 0.12, 0.13, 0.02, KAIN[Math.floor(r() * 14)], 0, null, 1); kt(u - 0.22, y, d / 2 + 0.08, 0.018, t, 0.18, KREM, 0, null, 0.94); continue; }
        kt(u, y, d / 2, 0.435, t, 0.022, KREM, 0, null, 0.95); kt(u + 0.15, y + t * 0.52, d / 2 + 0.016, 0.03, 0.09, 0.018, '#6a6e70', 0, null, 1); for (let q = 0; q < 4; q++) kt(u, y + t - 0.1 - q * 0.022, d / 2 + 0.013, 0.16, 0.007, 0.004, '#9a927e', 0, null, 1);
        for (let q = 0; q < Math.floor(r() * 6); q++) kt(u - 0.13 + r() * 0.24, y + 0.12 + r() * (t - 0.4), d / 2 + 0.013, 0.04 + r() * 0.05, 0.03 + r() * 0.06, 0.004, ['#26282d', '#2f5fae', '#b0362a', '#e9b23a', '#3f7a35', '#8f8a80'][Math.floor(r() * 6)], 0, null, 1);
      }
      if (r() < 0.6) kt((r() - 0.5) * 0.3, h + 0.025, 0, 0.34, 0.16, 0.28, ['#4f7a5a', '#3a3f45', '#8a6a4a'][Math.floor(r() * 3)], 0.1); tapak(x, z, a, w, d);
    },
    /** Lemari kayu merah tua berpintu panel; kadang pintunya bergantung pakaian. */
    lemariKayu(x, z, a, w, k) {
      const kt = seng(x, z, a), r = acak('lemari' + (k == null ? 'm' : k)), d = 0.54, h = 1.92, c = k === 5 ? '#9a5a2c' : MERAH, g = k === 5 ? '#7d4520' : TUA; kt(0, 0.06, 0, w, h - 0.06, d, c, 0, null, 0.85); kt(0, 0, 0.01, w - 0.06, 0.06, d - 0.06, g); kt(0, h, 0, w + 0.05, 0.05, d + 0.04, g);
      const buka = k === 5 || k === 6; if (buka) { kt(-w / 4, 0.98, d / 2 - 0.004, w / 2 - 0.08, 0.86, 0.02, '#2a130c', 0, null, 1); for (const y of [0.98, 1.27, 1.56]) { kt(-w / 4, y, d / 2 + 0.004, w / 2 - 0.08, 0.02, 0.02, g); for (let i = 0; i < 4; i++) kt(-w / 4 - 0.12 + i * 0.075, y + 0.02, d / 2 + 0.002, 0.07, 0.1 + r() * 0.1, 0.02, KAIN[Math.floor(r() * 14)], 0, null, 1); } }
      for (const s of buka ? [1] : [-1, 1]) { kt(s * w / 4, 0.98, d / 2 + 0.008, w / 2 - 0.05, 0.88, 0.022, campur(c, 1.1), 0, null, 0.95); kt(s * w / 4, 1.05, d / 2 + 0.018, w / 2 - 0.17, 0.74, 0.012, g, 0, null, 1); kt(s * w / 4, 1.08, d / 2 + 0.022, w / 2 - 0.23, 0.68, 0.012, c, 0, null, 1); kt(s * 0.05, 1.36, d / 2 + 0.026, 0.02, 0.08, 0.03, '#c9ced2'); }
      for (const s of [-1, 1]) { kt(s * w / 4, 0.12, d / 2 + 0.008, w / 2 - 0.05, 0.78, 0.022, campur(c, 1.06), 0, null, 0.95); kt(s * w / 4, 0.19, d / 2 + 0.018, w / 2 - 0.17, 0.64, 0.012, g, 0, null, 1); kt(s * w / 4, 0.22, d / 2 + 0.022, w / 2 - 0.23, 0.58, 0.012, c, 0, null, 1); }
      if (k != null) for (let i = 0; i < 6; i++) kt((r() - 0.5) * (w - 0.24), 0.3 + r() * 1.4, d / 2 + 0.032, 0.05, 0.035 + r() * 0.03, 0.004, ['#f4f4f1', '#e9b23a', '#8fc3e0', '#d9a4a0'][Math.floor(r() * 4)], 0, null, 1);
      if (k === 1 || k === 2 || k === 8) { kt((r() - 0.5) * 0.3, 0.86, d / 2 + 0.06, 0.24, 0.98, 0.05, ['#a83a34', '#4a3f6a', '#3f7a5a'][k % 3], 0, null, 0.85); } if (k === 0) { kt(-0.1, h + 0.05, 0, 0.13, 0.1, 0.27, '#26282d', 0.2); kt(0.1, h + 0.05, 0.02, 0.13, 0.1, 0.27, '#26282d', 0.1); } if (k === 1) K.gumpal(...(([q, v]) => [q, y0 + h + 0.12, v])(putar(x, z, a, 0, 0)), 0.24, 0.11, 0.18, '#e9b81f', 10, 6); if (k === 7) kt(0, h + 0.05, 0, 0.55, 0.2, 0.3, '#1d1e21', 0.1);
      tapak(x, z, a, w, d);
    },
    /** Rel gantungan baju sepanjang p; berdiri = 1: rel berkaki di tengah ruangan. */
    gantungan(x, z, a, p, n, berdiri) {
      const kt = seng(x, z, a), bt = batangan(x, z, a), r = acak('baju' + n), y = berdiri ? 1.78 : 1.86; bt([-p / 2, y, 0], [p / 2, y, 0], 0.018, berdiri ? PUTIH : '#8f2f2a', 8);
      if (berdiri) { for (const s of [-1, 1]) { bt([s * p / 2, 0, 0], [s * p / 2, y, 0], 0.02, PUTIH, 8); bt([s * p / 2, 0.03, -0.3], [s * p / 2, 0.03, 0.3], 0.02, PUTIH, 8); } }
      for (let u = -p / 2 + 0.07; u < p / 2 - 0.04; u += 0.075 + r() * 0.035) baju(kt, u, y, 0, 0.55 + r() * 0.42, KAIN[Math.floor(r() * 14)], r()); if (berdiri) { kt(-p * 0.2, 0, 0.02, 0.5, 0.2, 0.36, '#3f7fb5'); kt(p * 0.22, 0, 0, 0.42, 0.22, 0.32, '#5b6266'); }
      tapak(x, z, a, p, 0.5);
    },
    tasGantung(x, z, a, p) { const kt = seng(x, z, a), bt = batangan(x, z, a), r = acak('tas' + x); bt([-p / 2, 1.95, 0.03], [p / 2, 1.95, 0.03], 0.016, '#c9ced2'); for (let u = -p / 2 + 0.16; u < p / 2; u += 0.3) { const c = ['#1d1e21', '#26282d', '#2b3038', '#5b4a3a'][Math.floor(r() * 4)], [q, v] = putar(x, z, a, u, 0.15); K.gumpal(q, y0 + 1.6, v, 0.15, 0.27, 0.12, c, 10, 7); kt(u, 1.42, 0.25, 0.18, 0.16, 0.04, campur(c, 1.5)); for (const s of [-1, 1]) { bt([u + s * 0.07, 1.95, 0.05], [u + s * 0.09, 1.7, 0.1], 0.012, c, 5); bt([u + s * 0.08, 1.4, 0.12], [u + s * 0.1, 1.12, 0.1], 0.008, r() < 0.3 ? '#e0782a' : c, 5); } } },
    /** Kotak penyimpan plastik bening bertutup warna, bertumpuk n kolom. */
    kontainer(x, z, n, k) { const r = acak('kotak' + k), T2 = ['#e8743a', '#e8843a', '#2f9fd0', '#e8c23a', '#c9ced2']; for (let i = 0; i < n; i++) { let y = 0; const u = x + (i - (n - 1) / 2) * 0.66; for (let j = 0; j < 2 + Math.floor(r() * 2); j++) { const h = 0.3 + r() * 0.1, kt = seng(u + (r() - 0.5) * 0.04, z, (r() - 0.5) * 0.08), w = 0.58 - j * 0.07; kt(0, y, 0, w, h, 0.42, ['#b9b4d0', '#c4ccd6', '#4a6a6a', '#c9c2d8'][Math.floor(r() * 4)], 0, null, 0.9); kt(0, y + h, 0, w + 0.03, 0.045, 0.45, T2[Math.floor(r() * 5)]); for (const s of [-1, 1]) kt(s * (w / 2 + 0.01), y + h - 0.1, 0, 0.02, 0.12, 0.13, '#e9b23a'); kt(0, y + h * 0.35, 0.212, 0.12, 0.13, 0.004, '#e9e4d6', 0, null, 1); y += h + 0.045; } } halang(x, z, n * 0.66, 0.46); },
    rakBuku(x, z, a, w) { const kt = seng(x, z, a), r = acak('buku' + x), d = 0.32, h = 1.5, c = '#7b715f'; for (const s of [-1, 1]) kt(s * (w / 2 - 0.015), 0, 0, 0.03, h, d, c); for (const y of [0.06, 0.52, 0.98, h - 0.03]) kt(0, y, 0, w, 0.03, d, c); for (const y of [0.09, 0.55, 1.01]) for (let u = -w / 2 + 0.06; u < w / 2 - 0.05; u += 0.045 + r() * 0.02) if (r() < 0.86) kt(u, y, 0.02, 0.036, 0.2 + r() * 0.13, 0.22, ['#d9cfc0', '#7a2f33', '#3f7a5a', '#33507f', '#e9e4d6', '#c9a27a'][Math.floor(r() * 6)], 0, null, 0.95); for (let i = 0; i < 5; i++) kt(0, h + i * 0.03, 0, 0.3, 0.028, 0.22, ['#e9e4d6', '#c9ced2'][i % 2], (r() - 0.5) * 0.5); tapak(x, z, a, w, d); },
    /** Hiasan dinding Asrama 2: rak gantung berisi tanaman kayu, papan hitam bersayap kertas, dan meja berisi piala. */
    rakPiala(x, z, a) {
      const kt = seng(x, z, a), bt = batangan(x, z, a); for (const s of [-1, 1]) bt([-1.55 + s * 0.22, 0.95, 0], [-1.55 + s * 0.2, 2.35, -0.1], 0.006, '#5b3f2a', 4); for (const y of [0.95, 1.5, 2.05]) kt(-1.55, y, -0.02, 0.5, 0.02, 0.16, '#c98f4e'); kt(-1.55, 0.97, 0, 0.12, 0.18, 0.1, '#2f7a45'); kt(-1.58, 1.52, 0, 0.2, 0.16, 0.12, '#c9a06a'); for (let i = 0; i < 8; i++) { const [q, v] = putar(x, z, a, -1.55 + Math.sin(i * 2.2) * 0.12, 0.02); K.gumpal(q, y0 + (i % 2 ? 1.78 : 1.25) + (i % 3) * 0.05, v, 0.05, 0.045, 0.045, i % 3 ? '#3f8a4a' : '#e9c33a', 7, 5); }
      kt(-0.35, 1.62, -0.11, 1.05, 0.44, 0.02, '#17181b', 0, null, 1); kt(-0.05, 1.12, -0.11, 0.45, 0.5, 0.02, '#17181b', 0, null, 1); kt(-0.58, 1.12, -0.112, 0.52, 0.48, 0.01, '#f4efe2', 0, null, 1); for (const s of [-1, 1]) { kt(-0.35 + s * 0.65, 1.1, -0.11, 0.2, 0.85, 0.014, '#e3e6ee', s * 0.02, null, 1); for (const q of [-0.055, 0.055]) kt(-0.35 + s * 0.65 + q, 1.66, -0.1, 0.075, 0.075, 0.01, '#17181b', 0, null, 1); } for (let i = 0; i < 6; i++) { const t = (i - 2.5) * 0.17, [q, v] = putar(x, z, a, -0.35 + t, -0.09); K.gumpal(q, y0 + 2.28 - t * t * 0.5, v, 0.07, 0.07, 0.02, '#c4cad0', 12, 6); }
      kt(0.95, 0, 0, 0.8, 0.72, 0.34, '#8a5a34', 0, '#a8733f'); for (const u of [-0.2, 0.05, 0.28]) { const [q, v] = putar(x, z, a, 0.95 + u, 0); K.kotak(q, y0 + 0.72, v, 0.12, 0.09, 0.12, '#1d1e21'); K.tabung(q, y0 + 0.81, v, 0.02, 0.02, 0.1, '#e0b030', 8); K.tabung(q, y0 + 0.9, v, 0.03, 0.08, 0.15 + (u > 0 ? 0.05 : 0), '#e8bd3c', 12); } for (const u of [0.7, 0.95, 1.2]) kt(u, 1.75 + (u - 0.95) * 0.3, -0.11, 0.17, 0.3, 0.008, '#4a4038', 0, null, 1); const [q, v] = putar(x, z, a, 0.95, 0); tapak(q, v, a, 0.8, 0.34);
    },
    papanTangan(x, z) { lembar.potret(x, y0 + 0.05, z, 1.9, 0.86, 0, (gambar.r || GB0).tangan); K.kotak(x, y0 + 0.04, z - 0.02, 1.92, 0.88, 0.02, '#3f8fbf'); },
    termos(x, z, y) { K.tabung(x + 0.25, y0 + y, z, 0.07, 0.065, 0.26, '#e0662a', 14); K.tabung(x + 0.25, y0 + y + 0.26, z, 0.05, 0.03, 0.05, '#b84a1a', 12); K.gumpal(x - 0.15, y0 + y + 0.1, z, 0.2, 0.1, 0.16, '#e6e8ea', 10, 6); },
    sepatu(x, z, c) { for (const s of [-1, 1]) { K.gumpal(x + s * 0.08, y0 + 0.05, z + 0.05, 0.045, 0.045, 0.11, c, 8, 5); K.gumpal(x + s * 0.08, y0 + 0.08, z - 0.06, 0.042, 0.06, 0.06, c, 8, 5); } },
    rakSepatu(x, z, a, w, n) { const kt = seng(x, z, a), r = acak('sepatu' + n), h = 1.05, d = 0.34; for (const s of [-1, 1]) for (const t of [-1, 1]) kt(s * (w / 2 - 0.015), 0, t * (d / 2 - 0.015), 0.028, h, 0.028, '#1d1e21'); for (const y of [0.12, 0.42, 0.72, 1.02]) { kt(0, y, 0, w, 0.022, d, '#26282d'); for (let u = -w / 2 + 0.13; u < w / 2 - 0.08; u += 0.25) if (r() < 0.8) { const [q, v] = putar(x, z, a, u, 0), c = ['#1d1e21', '#4a4a4c', '#e9e4d6', '#7a2f33', '#33507f', '#8a6a4a'][Math.floor(r() * 6)]; for (const s of [-1, 1]) { K.gumpal(q + s * 0.05, y0 + y + 0.055, v + 0.04, 0.042, 0.035, 0.09, c, 7, 4); K.gumpal(q + s * 0.05, y0 + y + 0.075, v - 0.06, 0.038, 0.05, 0.05, c, 7, 4); } } } tapak(x, z, a, w, d); },
    // ruang makan
    bangkuPanjang(x, z, a) { const kt = seng(x, z, a); kt(0, 0.42, 0, 1.32, 0.045, 0.34, '#8f4a2f', 0, '#a65a3a'); kt(0, 0.36, 0, 1.24, 0.06, 0.28, '#1b1c1f'); for (const s of [-1, 1]) { for (const t of [-1, 1]) kt(s * 0.58, 0, t * 0.12, 0.05, 0.38, 0.05, '#1b1c1f'); kt(s * 0.58, 0, 0, 0.05, 0.045, 0.28, '#1b1c1f'); } tapak(x, z, a, 1.3, 0.34); },
    mejaTumpuk(x, z, a) { const kt = seng(x, z, a), k = '#1b1c1f'; for (const u of [-0.62, 0.62]) { for (const s of [-1, 1]) for (const t of [-1, 1]) { kt(u + s * 0.52, 0, t * 0.22, 0.05, 0.7, 0.05, k); kt(u + s * 0.5, 0.79, t * 0.2, 0.05, 0.66, 0.05, k); } for (const t of [-1, 1]) { kt(u, 0.16, t * 0.22, 1.02, 0.04, 0.04, k); kt(u, 0.62, t * 0.22, 1.04, 0.08, 0.04, k); kt(u, 0.82, t * 0.2, 1, 0.1, 0.04, k); kt(u, 1.24, t * 0.2, 1, 0.04, 0.04, k); } kt(u, 0.7, 0, 1.16, 0.045, 0.52, '#8f4a2f'); kt(u, 0.745, 0, 1.14, 0.04, 0.5, '#c79a63', 0, '#c79a63'); } tapak(x, z, a, 2.42, 0.56); },
    /** Meja saji: meja lebar berlapis keramik di atas bangku berpanel jingga. */
    mejaSaji(x, z, a, w) { const kt = seng(x, z, a); kt(0, 0.62, 0, w, 0.2, 0.86, '#dcdcd6', 0, '#8d8379'); for (let i = 0; i < Math.round(w / 0.24); i++) kt(-w / 2 + 0.12 + i * 0.24, 0.63, 0.432, 0.12, 0.18, 0.004, i % 2 ? '#ebebe6' : '#cfd0cb', 0, null, 1); for (const s of [-1, 1]) { kt(s * (w / 2 - 0.1), 0, 0, 0.14, 0.62, 0.8, '#d5803a'); kt(s * (w / 2 - 0.1), 0, 0.402, 0.03, 0.62, 0.01, '#f0c08a', 0, null, 1); } kt(0, 0.2, -0.3, w - 0.3, 0.42, 0.04, '#e6ded0'); const [q, v] = putar(x, z, a, -w * 0.22, 0.05); K.tabung(q, y0 + 0.82, v, 0.13, 0.17, 0.11, '#e8a0b4', 16); K.tabung(q + 0.3, y0 + 0.82, v + 0.12, 0.05, 0.06, 0.09, '#c9483f', 10); kt(w * 0.2, 0.82, -0.05, 0.4, 0.03, 0.24, '#b0362a', 0.4); kt(w * 0.27, 0.835, 0.06, 0.3, 0.035, 0.2, '#e9e4d6', -0.3); tapak(x, z, a, w, 0.86); },
    rangkaRanjang(x, z) { for (let i = 0; i < 7; i++) { const kt = seng(x + ((i * 3) % 4 - 1.5) * 0.05, z + ((i * 5) % 3 - 1) * 0.05, ((i * 7) % 5 - 2) * 0.03), y = 0.02 + i * 0.15; for (const s of [-1, 1]) { kt(0, y, s * 0.44, 2, 0.05, 0.04, '#e3e4e0'); kt(s * 0.98, y, 0, 0.04, 0.05, 0.9, '#e3e4e0'); } for (let k = 0; k < 8; k++) kt(-0.8 + k * 0.23, y + 0.01, 0, 0.05, 0.025, 0.86, k % 2 ? '#cfd1cc' : '#dadbd6'); if (i % 2) for (const s of [-1, 1]) kt(s * 0.7, y + 0.05, 0.42, 0.04, 0.1, 0.04, '#e3e4e0'); } halang(x, z, 2.05, 0.95); },
    tv(x, z, a) { const kt = seng(x, z, a), y = 1.72; kt(0, y + 0.18, -0.02, 0.2, 0.2, 0.08, '#33363b'); kt(0, y, 0.05, 1.12, 0.66, 0.06, '#121316', 0, null, 1); const [q, v] = putar(x, z, a, 0, 0.084); layar.bidang(q, y0 + y + 0.03, v, 1.06, 0.6, a); for (const [u, b] of [[-0.12, 0.5], [0.05, 0.62], [0.16, 0.44]]) kt(u, y - b, 0.01, 0.012, b, 0.012, '#17181b'); },
    tirai(x, z, w, c) { const kt = seng(x, z, 0); kt(0, 2.62, 0, w + 0.5, 0.03, 0.03, '#b7bfc5'); for (let i = 0; i < Math.max(3, Math.round(w / 0.09)); i++) { const n = Math.max(3, Math.round(w / 0.09)); kt(-w / 2 + (i + 0.5) * w / n, 0.25, (i % 2 ? 0.02 : -0.012), w / n + 0.01, 2.38, 0.04, i % 2 ? c : campur(c, 0.78), 0, null, 0.9); } },
    // ceruk di bawah tangga
    sekat(x, z, arah) { for (const [u, v, a] of [[-0.5, 0, 0.24], [0, 0, -0.24], [0.5, 0, 0.24]]) { const kt = seng(...putar(x, z, arah, u, v), arah + a); kt(0, 0.06, 0, 0.5, 1.5, 0.02, '#eef0ee', 0, null, 0.95); for (const s of [-1, 1]) { kt(s * 0.24, 0, 0, 0.025, 1.6, 0.03, '#d5d9da'); } for (const y of [0.05, 0.55, 1.05, 1.55]) kt(0, y, 0, 0.5, 0.025, 0.03, '#d5d9da'); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) kt(-0.19 + i * 0.076, 0.14 + j * 0.155, 0.011, 0.034, 0.06, 0.003, '#b9c0c2', 0, null, 1); } tapak(x, z, arah, 1.46, 0.16); },
    jemuranKayu(x, z, a) { const bt = batangan(x, z, a), kt = seng(x, z, a), c = '#d5803a'; for (const u of [-0.5, 0.5]) { bt([u, 0, -0.26], [u, 1.12, 0.2], 0.018, c); bt([u, 0, 0.26], [u, 1.12, -0.2], 0.018, c); } for (const [y, v] of [[1.12, 0.2], [1.12, -0.2], [0.8, 0.08], [0.8, -0.08], [0.45, 0.18], [0.45, -0.18]]) bt([-0.5, y, v], [0.5, y, v], 0.014, c); kt(-0.2, 0.55, 0.2, 0.4, 0.57, 0.03, '#2b3038', 0, null, 0.9); kt(0.25, 0.62, 0.2, 0.3, 0.5, 0.03, '#7a2f33', 0, null, 0.9); kt(0.05, 0.6, -0.2, 0.5, 0.52, 0.03, '#c9b28c', 0, null, 0.9); tapak(x, z, a, 1, 0.5); },
    /** Payung biru bermotif yang terbuka, rebah di lantai. */
    payung(x, z) { const y = y0 + 0.34, n = 8, P2 = i => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * 0.4, y + Math.sin(a) * 0.32, z + 0.16]; }; for (let i = 0; i < n; i++) { const p = P2(i), q = P2(i + 1), t = [x, y + 0.02, z - 0.14]; K.segi([t, p, q, q], i % 2 ? '#2f4f8f' : '#3f6fb5'); K.segi([t, q, p, p], '#2a3f6a'); } K.batang([x, y, z - 0.12], [x + 0.03, y - 0.02, z + 0.55], 0.01, 0.01, '#c9ced2', 5); halang(x - 0.12, z, 0.3, 0.36); },
    sapuIjuk(x, z) { K.batang([x + 0.35, y0 + 0.03, z + 0.18], [x - 0.6, y0 + 0.05, z - 0.02], 0.012, 0.012, '#b9b2a4', 6); K.gumpal(x + 0.5, y0 + 0.05, z + 0.22, 0.24, 0.045, 0.1, '#9a7a4a', 9, 5); },
    // kamar mandi
    /** Tembok wudhu: rak keramik setinggi pinggang dengan deretan keran, dan tanggul mosaik di depannya. */
    wudhu(x, z, a, p, n) { const kt = seng(x, z, a), bt = batangan(x, z, a); kt(0, 0, 0.07, p, 0.92, 0.14, '#cfd6d8', 0, '#e9eceb', 0.9); kt(0, 0.9, 0.075, p, 0.03, 0.17, '#e6eaea'); for (let i = 1; i < p / 0.4; i++) kt(-p / 2 + i * 0.4, 0, 0.142, 0.008, 0.9, 0.004, '#a9b2b5', 0, null, 1); kt(0, 0.45, 0.143, p, 0.008, 0.004, '#a9b2b5', 0, null, 1); for (let i = 0; i < n; i++) { const u = -p / 2 + (i + 0.5) * p / n, c = ['#aeb6bc', '#e9ebec', '#aeb6bc', '#3a3f45'][i % 4]; bt([u, 0.76, 0.14], [u, 0.76, 0.27], 0.017, c, 8); bt([u, 0.765, 0.26], [u, 0.68, 0.28], 0.015, c, 8); kt(u, 0.79, 0.21, 0.09, 0.018, 0.022, c, 0, null, 1); } for (const [u, c] of [[p * 0.2, '#2f9fd0'], [p * 0.17, '#f2f4f5'], [-p * 0.3, '#e9b23a']]) { const [q, v] = putar(x, z, a, u, 0.09); K.tabung(q, y0 + 0.93, v, 0.035, 0.03, 0.17, c, 10); } kt(0, 0, 0.86, p, 0.2, 0.15, '#565d60', 0, '#7b8285'); const [q, v] = putar(x, z, a, 0, 0.07), [q2, v2] = putar(x, z, a, 0, 0.86); tapak(q, v, a, p, 0.14); tapak(q2, v2, a, p, 0.1); },
    rakBesi(x, z, a, w, d, h, c, kain) { const kt = seng(x, z, a), n = h > 1.2 ? 4 : 3; for (const s of [-1, 1]) for (const t of [-1, 1]) kt(s * (w / 2 - 0.02), 0, t * (d / 2 - 0.02), 0.04, h, 0.04, c); for (let i = 0; i < n; i++) { const y = 0.12 + i * (h - 0.16) / (n - 1); for (const t of [-1, 1]) kt(0, y, t * (d / 2 - 0.02), w, 0.035, 0.035, c); if (!kain || i < 3) for (let k = 0; k < 5; k++) kt(-w / 2 + (k + 0.5) * w / 5, y + 0.01, 0, 0.05, 0.016, d - 0.04, c); } if (kain) { kt(-w * 0.18, h - 0.42, d / 2 + 0.012, 0.3, 0.44, 0.03, '#7a6a4a', 0, null, 0.9); kt(w * 0.16, h - 0.86, d / 2 + 0.014, 0.17, 0.88, 0.03, '#4a4f58', 0, null, 0.9); K.tabung(x - w * 0.36, y0 + h - 0.5, z, 0.1, 0.13, 0.2, '#3fa9d8', 14); } else { K.tabung(x - 0.05, y0 + h - 0.03, z, 0.12, 0.14, 0.13, '#b5cf4a', 14); K.tabung(x + 0.3, y0 + h * 0.52, z, 0.12, 0.14, 0.14, '#2f9fc0', 14); } tapak(x, z, a, w, d); },
    baskom(x, z, c) { K.tabung(x, y0, z, 0.23, 0.31, 0.27, c, 22); K.tabung(x, y0 + 0.27, z, 0.32, 0.32, 0.02, campur(c, 1.3), 22); K.tabung(x, y0 + 0.291, z, 0.28, 0.28, 0.003, campur(c, 0.6), 22); halang(x, z, 0.6, 0.6); },
    torenKecil(x, z) { const c = '#e2502a'; K.tabung(x, y0, z, 0.37, 0.39, 0.86, c, 24); for (const y of [0.18, 0.4, 0.62]) K.tabung(x, y0 + y, z, 0.4, 0.4, 0.025, campur(c, 1.12), 24); K.tabung(x, y0 + 0.86, z, 0.39, 0.25, 0.1, c, 24); K.tabung(x, y0 + 0.96, z, 0.24, 0.24, 0.05, campur(c, 0.85), 20); K.tabung(x + 0.03, y0 + 1.0, z, 0.29, 0.24, 0.06, campur(c, 1.08), 20); K.tabung(x + 0.03, y0 + 1.06, z, 0.2, 0.08, 0.05, c, 18); K.batang([x + 0.3, y0 + 0.1, z + 0.24], [x + 0.37, y0 + 0.09, z + 0.3], 0.018, 0.018, '#dfe3e5', 7); halang(x, z, 0.8, 0.8); },
    selang(x, z, r, c) { for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { const q = r * (1 - k * 0.18), a = i / 14 * Math.PI * 1.8 + k, b = (i + 1) / 14 * Math.PI * 1.8 + k; K.batang([x + Math.cos(a) * q, y0 + 0.02, z + Math.sin(a) * q * 0.6], [x + Math.cos(b) * q, y0 + 0.02, z + Math.sin(b) * q * 0.6], 0.012, 0.012, c, 5); } },
    keset(x, z, w, d) { K.kotak(x, y0, z, w, 0.014, d, '#6f7478', 0, '#7d8286', 1); },
    pompa(x, z) { K.kotak(x, y0 + 1.15, z, 0.1, 1.05, 0.42, '#4a4f52'); K.gumpal(x - 0.12, y0 + 1.75, z, 0.1, 0.13, 0.16, '#5b6266', 10, 6); K.batang([x - 0.1, y0 + 1.5, z], [x - 0.14, y0 + 0.4, z + 0.1], 0.01, 0.01, '#c9ced2', 5); halang(x - 0.06, z, 0.26, 0.42); },
    galonPutih(x, z) { K.tabung(x, y0, z, 0.15, 0.16, 0.2, '#eef0ef', 16); K.tabung(x, y0 + 0.2, z, 0.17, 0.17, 0.025, '#d9dddd', 16); K.tabung(x, y0 + 0.225, z, 0.16, 0.13, 0.17, '#eef0ef', 16); K.tabung(x, y0 + 0.395, z, 0.05, 0.05, 0.05, '#d9dddd', 10); halang(x, z, 0.32, 0.32); },
    // apartemen Mudir (perkiraan)
    ranjangBesar(x, z, a) { const kt = seng(x, z, a), k = '#6b3a22'; kt(0, 0.08, 0, 1.6, 0.24, 1.94, k); kt(0, 0, 0, 1.5, 0.08, 1.84, '#4a2614'); kt(0, 0.32, 0.01, 1.52, 0.22, 1.86, '#f2efe7', 0, '#faf8f2'); kt(0, 0.1, -0.95, 1.66, 1.02, 0.07, k); kt(0, 0.3, -0.905, 1.4, 0.7, 0.02, '#8a4f30', 0, null, 1); kt(0, 0.535, 0.42, 1.56, 0.05, 1.08, '#0e7a4f', 0, '#12895a'); kt(0, 0.56, -0.07, 1.56, 0.035, 0.18, '#d8b45c', 0, '#e6c878'); for (const s of [-1, 1]) { const [q, v] = putar(x, z, a, s * 0.38, -0.66), k2 = Math.abs(Math.sin(a || 0)); K.gumpal(q, y0 + 0.62, v, 0.32 - 0.12 * k2, 0.1, 0.2 + 0.12 * k2, '#ffffff', 14, 7); } tapak(x, z, a, 1.62, 1.96); },
    mejaKerja(x, z, a) { const kt = seng(x, z, a), k = '#7a4a2a'; kt(0, 0.74, 0, 1.25, 0.045, 0.58, k, 0, '#8f5a36'); for (const s of [-1, 1]) kt(s * 0.58, 0, 0, 0.05, 0.74, 0.54, '#5f3820'); kt(0.36, 0.42, 0.02, 0.4, 0.3, 0.5, '#5f3820'); kt(0.36, 0.55, 0.275, 0.1, 0.02, 0.02, '#d8b45c'); kt(-0.12, 0.785, -0.02, 0.36, 0.018, 0.25, '#9aa1a8'); kt(-0.12, 0.8, -0.16, 0.36, 0.24, 0.016, '#2b2f34'); const [q, v] = putar(x, z, a, -0.12, -0.15); layar.bidang(q, y0 + 0.815, v, 0.33, 0.2, a); for (let i = 0; i < 4; i++) kt(0.4, 0.785 + i * 0.035, 0, 0.26, 0.033, 0.19, ['#7a2f33', '#0e7a4f', '#33507f', '#c9a27a'][i], (i % 2 - 0.5) * 0.3); const [lx, lz] = putar(x, z, a, -0.5, -0.15); K.tabung(lx, y0 + 0.785, lz, 0.07, 0.06, 0.02, '#26282d', 12); K.batang([lx, y0 + 0.8, lz], [lx, y0 + 1.12, lz], 0.01, 0.01, '#26282d', 6); K.tabung(lx, y0 + 1.1, lz, 0.1, 0.05, 0.11, '#e6c878', 14); tapak(x, z, a, 1.25, 0.58); },
    karpet(x, z, w, d, c) { K.kotak(x, y0, z, w, 0.018, d, c, 0, c, 1); K.kotak(x, y0 + 0.018, z, w - 0.16, 0.003, d - 0.16, '#d8b45c', 0, '#d8b45c', 1); K.kotak(x, y0 + 0.02, z, w - 0.24, 0.003, d - 0.24, campur(c, 1.12), 0, null, 1); for (const [u, v] of [[0, 0], [-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) K.kotak(x + u, y0 + 0.022, z + v, 0.22, 0.003, 0.22, '#e6c878', Math.PI / 4, null, 1); },
    sejadah(x, z, a) { const kt = seng(x, z, a); kt(0, 0.002, 0, 0.62, 0.014, 1.1, '#0e5a40', 0, '#0e5a40', 1); kt(0, 0.017, 0, 0.5, 0.003, 0.96, '#c9a850', 0, null, 1); kt(0, 0.019, 0, 0.45, 0.003, 0.9, '#12694b', 0, null, 1); },
    dapurKecil(x, z) { const kt = seng(x, z, Math.PI); kt(0, 0, 0, 1.2, 0.8, 0.52, '#e9e4d6'); kt(0, 0.8, 0, 1.24, 0.04, 0.56, '#4a4f52'); for (const s of [-1, 1]) { kt(s * 0.29, 0.08, 0.264, 0.52, 0.64, 0.012, '#c98f4e', 0, null, 1); kt(s * 0.08, 0.42, 0.275, 0.02, 0.1, 0.02, '#c9ced2'); } kt(-0.28, 0.84, 0, 0.5, 0.07, 0.34, '#26282d'); for (const s of [-1, 1]) { const [q, v] = putar(x, z, Math.PI, -0.28 + s * 0.12, 0); K.tabung(q, y0 + 0.91, v, 0.07, 0.07, 0.015, '#8f979d', 12); } const [q, v] = putar(x, z, Math.PI, 0.35, 0); K.tabung(q, y0 + 0.84, v, 0.12, 0.13, 0.2, '#e9ebec', 16); K.tabung(q, y0 + 1.04, v, 0.13, 0.05, 0.05, '#c9ced2', 16); halang(x, z, 1.2, 0.54); },
    /** Kloset duduk putih; tangkinya menempel di belakang. */
    klosetDuduk(x, z, a) { const kt = seng(x, z, a), p = '#fbfcfc', [q, v] = putar(x, z, a, 0, 0.12); kt(0, 0, 0.02, 0.24, 0.3, 0.42, '#eef1f2'); K.tabung(q, y0 + 0.28, v, 0.16, 0.21, 0.12, p, 22); K.tabung(q, y0 + 0.4, v, 0.215, 0.215, 0.03, '#f4f6f6', 22); K.tabung(q, y0 + 0.431, v, 0.15, 0.15, 0.002, '#b4c0c7', 20); kt(0, 0.36, -0.24, 0.42, 0.42, 0.18, p); kt(0, 0.78, -0.24, 0.45, 0.04, 0.21, '#ffffff'); kt(0.1, 0.82, -0.24, 0.05, 0.015, 0.05, '#aeb6bc'); kt(0, 0.44, -0.13, 0.36, 0.36, 0.035, '#f7f9f9'); kt(0.36, 0.5, -0.3, 0.02, 0.02, 0.1, '#aeb6bc'); tapak(x, z, a, 0.5, 0.86); },
    /** Wastafel berlemari putih dengan cermin; n = banyaknya bak cuci. */
    wastafelRapi(x, z, a, w, n) { const kt = seng(x, z, a); kt(0, 0.12, 0, w, 0.66, 0.42, '#e9e4d6'); kt(0, 0, -0.03, w - 0.08, 0.12, 0.34, '#6d7478'); for (let i = 0; i < n * 2; i++) { const u = -w / 2 + (i + 0.5) * w / (n * 2); kt(u, 0.16, 0.214, w / (n * 2) - 0.03, 0.56, 0.012, '#f6f3ea', 0, null, 1); kt(u + (i % 2 ? -1 : 1) * (w / (n * 4) - 0.05), 0.42, 0.226, 0.018, 0.1, 0.018, '#aeb6bc'); } kt(0, 0.78, 0, w + 0.04, 0.05, 0.46, '#ffffff'); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * w / n, [q, v] = putar(x, z, a, u, 0.02); K.tabung(q, y0 + 0.822, v, 0.16, 0.17, 0.014, '#dfe6e9', 20); K.tabung(q, y0 + 0.837, v, 0.12, 0.13, 0.004, '#9fb0b8', 20); kt(u, 0.83, -0.16, 0.03, 0.17, 0.03, '#aeb6bc'); kt(u, 0.98, -0.1, 0.026, 0.024, 0.14, '#aeb6bc'); kt(u + 0.24, 0.83, -0.12, 0.05, 0.14, 0.05, i ? '#e87fa5' : '#5fb0d8'); } kt(0, 1.18, -0.19, w * 0.92, 0.82, 0.03, '#8a5f38'); const [q, v] = putar(x, z, a, 0, -0.172); if (cermin) cermin.bidang(q, y0 + 1.22, v, w * 0.92 - 0.08, 0.74, a); tapak(x, z, a, w, 0.46); },
    /** Pancuran dengan alas ubin, dua keran, ember bergayung, dan handuk. a = arah menjauhi dinding. */
    pancuran(x, z, a) { const kt = seng(x, z, a), bt = batangan(x, z, a), c = '#aeb6bc'; kt(0, 0, 0, 0.86, 0.05, 0.8, '#8e999d', 0, '#a9b4b8'); kt(0, 0.05, 0.05, 0.1, 0.004, 0.1, '#4a5257', 0, null, 1); bt([0, 0.95, -0.37], [0, 2.1, -0.37], 0.012, c, 7); bt([0, 2.1, -0.37], [0, 2.14, -0.12], 0.012, c, 7); const [q, v] = putar(x, z, a, 0, -0.1); K.tabung(q, y0 + 2.08, v, 0.1, 0.03, 0.05, c, 16); for (const s of [-1, 1]) kt(s * 0.1, 1.0, -0.36, 0.05, 0.05, 0.07, s > 0 ? '#c23b3b' : '#2f7fd0'); bt([-0.4, 1.5, -0.37], [-0.12, 1.5, -0.37], 0.01, c, 6); kt(-0.26, 0.92, -0.35, 0.24, 0.58, 0.025, '#3f7a8a', 0, null, 0.9); const [e, f] = putar(x, z, a, 0.28, -0.2); K.tabung(e, y0 + 0.05, f, 0.12, 0.155, 0.27, '#2f7fd0', 16); K.tabung(e, y0 + 0.3, f, 0.14, 0.14, 0.02, '#8fd0ea', 16); K.tabung(e + 0.02, y0 + 0.31, f, 0.055, 0.07, 0.09, '#ee4f7f', 12); const [m, n] = putar(x, z, a, 0.1, -0.24); tapak(m, n, a, 0.66, 0.32); },
    gantunganBilik(x, z, n) { K.kotak(x, y0 + 1.72, z, 0.6, 0.05, 0.03, '#8a5f38'); for (let i = 0; i < 4; i++) K.kotak(x - 0.24 + i * 0.16, y0 + 1.68, z + 0.035, 0.018, 0.05, 0.045, '#aeb6bc'); if (n % 3 !== 1) K.kotak(x + (n % 2 ? 0.14 : -0.1), y0 + 1.12, z + 0.045, 0.26, 0.56, 0.03, ['#3f7a8a', '#d9a441', '#7a4c8c', '#e9e4d6'][n % 4], 0, null, 0.9); },
    /** Meja dapur berlemari kayu. jenis 0: bak cuci dan rak piring; 1: kompor dan penanak nasi. */
    dapur(x, z, a, w, jenis) { const kt = seng(x, z, a), n = Math.max(2, Math.round(w / 0.48)); kt(0, 0.08, 0, w, 0.74, 0.54, '#e9e4d6'); kt(0, 0, -0.03, w - 0.04, 0.08, 0.46, '#4a4f52'); kt(0, 0.82, 0, w + 0.02, 0.045, 0.58, '#3b4044', 0, '#4a5055'); for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * w / n; kt(u, 0.13, 0.274, w / n - 0.03, 0.64, 0.014, '#c98f4e', 0, null, 1); kt(u + (i % 2 ? -1 : 1) * (w / n / 2 - 0.06), 0.56, 0.288, 0.018, 0.12, 0.02, '#c9ced2'); } for (let i = 0; i < Math.round(w / 0.2); i++) for (let j = 0; j < 2; j++) kt(-w / 2 + (i + 0.5) * w / Math.round(w / 0.2), 0.88 + j * 0.2, -0.262, 0.19, 0.19, 0.01, (i + j) % 2 ? '#eef1ee' : '#d5e2de', 0, null, 1); kt(0, 1.62, -0.13, w, 0.55, 0.28, '#c98f4e', 0, null, 0.95); for (let i = 1; i < n; i++) kt(-w / 2 + i * w / n, 1.63, 0.012, 0.012, 0.53, 0.004, '#8f5f2c', 0, null, 1);
      const T1 = (u, d, r0, r1, h, y, c) => { const [q, v] = putar(x, z, a, u, d); K.tabung(q, y0 + y, v, r0, r1, h, c, 16); }; if (jenis) { kt(-w * 0.2, 0.865, 0.02, 0.56, 0.07, 0.36, '#26282d'); for (const s of [-1, 1]) T1(-w * 0.2 + s * 0.14, 0.02, 0.075, 0.075, 0.015, 0.935, '#8f979d'); T1(-w * 0.2 - 0.14, 0.02, 0.1, 0.11, 0.13, 0.95, '#c9ced2'); T1(w * 0.3, 0, 0.12, 0.13, 0.2, 0.865, '#f2f3f2'); T1(w * 0.3, 0, 0.13, 0.05, 0.05, 1.065, '#c4161c'); } else { kt(-w * 0.2, 0.868, 0.02, 0.5, 0.006, 0.36, '#aeb6bc'); kt(-w * 0.2, 0.875, 0.02, 0.42, 0.003, 0.28, '#6d7880', 0, null, 1); kt(-w * 0.2, 0.87, -0.2, 0.03, 0.24, 0.03, '#c9ced2'); kt(-w * 0.2, 1.09, -0.12, 0.028, 0.025, 0.18, '#c9ced2'); for (let i = 0; i < 5; i++) kt(w * 0.2 + i * 0.05, 0.9, 0, 0.012, 0.2, 0.2, '#f4f6f6'); kt(w * 0.2 + 0.1, 0.865, 0, 0.36, 0.03, 0.3, '#8f979d'); T1(w * 0.44, 0.1, 0.035, 0.03, 0.17, 0.865, '#3a9a4f'); } tapak(x, z, a, w, 0.56); },
    kulkas(x, z, a) { const kt = seng(x, z, a); kt(0, 0.04, 0, 0.58, 1.56, 0.56, '#c3cad0', 0, '#d5dadf'); kt(0, 0, 0, 0.52, 0.04, 0.5, '#26282d'); kt(0, 1.06, 0.284, 0.57, 0.53, 0.02, '#d3d9de', 0, null, 1); kt(0, 0.07, 0.284, 0.57, 0.97, 0.02, '#d3d9de', 0, null, 1); for (const [y, h] of [[1.12, 0.28], [0.62, 0.36]]) kt(-0.23, y, 0.305, 0.025, h, 0.03, '#7b858d'); tapak(x, z, a, 0.6, 0.6); },
    nakas(x, z) { const kt = seng(x, z, 0); kt(0, 0, 0, 0.42, 0.5, 0.38, '#6b3a22', 0, '#7d4a2e'); for (const y of [0.06, 0.28]) { kt(0, y, 0.194, 0.36, 0.18, 0.012, '#8a4f30', 0, null, 1); kt(0, y + 0.08, 0.205, 0.08, 0.02, 0.015, '#d8b45c'); } K.tabung(x, y0 + 0.5, z, 0.07, 0.05, 0.03, '#d8b45c', 12); K.batang([x, y0 + 0.52, z], [x, y0 + 0.76, z], 0.01, 0.01, '#d8b45c', 6); K.tabung(x, y0 + 0.74, z, 0.13, 0.08, 0.16, '#f7ecd0', 16); halang(x, z, 0.42, 0.38); },
    sofa(x, z, a, w) { const kt = seng(x, z, a), c = '#3f5a5a'; kt(0, 0.08, 0.02, w, 0.26, 0.64, campur(c, 0.85)); for (const s of [-1, 1]) { kt(s * w / 4 * 0.86, 0.34, 0.06, w / 2 - 0.14, 0.13, 0.54, c, 0, campur(c, 1.12)); kt(s * (w / 2 - 0.05), 0.08, 0.02, 0.12, 0.5, 0.66, campur(c, 0.92)); kt(s * w * 0.32, 0, 0.24, 0.05, 0.08, 0.05, '#26282d'); kt(s * w * 0.27, 0.48, -0.08, 0.32, 0.28, 0.11, s > 0 ? '#d8b45c' : '#e9e4d6', s * 0.12); } kt(0, 0.3, -0.27, w - 0.1, 0.5, 0.14, c, 0, campur(c, 1.12)); tapak(x, z, a, w, 0.68); },
    /** Meja lesehan rendah berisi kitab dan cangkir, dengan bantal duduk di sekelilingnya. */
    mejaLesehan(x, z) { const kt = seng(x, z, 0), k = '#7a4a2a'; kt(0, 0.27, 0, 1.2, 0.045, 0.66, k, 0, '#8f5a36'); for (const s of [-1, 1]) for (const t of [-1, 1]) kt(s * 0.52, 0.02, t * 0.26, 0.06, 0.25, 0.06, '#5f3820'); for (const [u, v, c, r] of [[-0.3, 0, '#7a2f33', 0.15], [-0.28, 0.02, '#0e7a4f', -0.1], [0.12, -0.08, '#e9e4d6', 0.05]]) kt(u, 0.315 + (c === '#0e7a4f' ? 0.04 : 0), v, 0.28, 0.038, 0.2, c, r); for (const [u, v] of [[0.38, 0.14], [0.44, -0.14]]) K.tabung(x + u, y0 + 0.315, z + v, 0.03, 0.04, 0.07, '#f4f6f6', 12); for (const [u, v, c] of [[-0.75, 0.15, '#c9a850'], [0.85, 0, '#c9a850'], [-0.3, 0.72, '#7a2f33'], [0.35, 0.74, '#7a2f33'], [0, -0.72, '#33507f']]) K.gumpal(x + u, y0 + 0.06, z + v, 0.24, 0.06, 0.24, c, 14, 6); halang(x, z, 1.2, 0.66); },
    ac(x, z, y) { K.kotak(x, y0 + y, z, 0.85, 0.28, 0.2, '#f4f5f4', 0, null, 0.95); K.kotak(x, y0 + y + 0.03, z + 0.102, 0.76, 0.05, 0.006, '#8f979d', 0, null, 1); }
  };
  return P;
}
const gambarR = THREE => (gambar.r = gambar(THREE));
root.GHOZALY = { X, F, YG, Y2, T, KM, FR, BL, MB, tinggi, tingkat, BAWAH, ATAS, perabot, gambar: gambarR, KOLOM };
})(typeof window !== 'undefined' ? window : globalThis);
