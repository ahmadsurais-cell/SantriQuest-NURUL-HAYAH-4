/* Bagian dalam gedung SantriQuest - NURUL HAYAH 4: gedung yang punya denah di sini bisa dimasuki pemain.
   Ruangan digambar di tempat gedungnya sendiri (bukan di peta lain), jadi posisi pemain lain, misi, dan gedung yang
   dipindah Mudir tetap cocok. Menambah gedung: tambah satu isi di DENAH dengan ukuran, pintu, ruang, dinding, dan isinya.
   Koordinat denah: x ke kanan dan z ke arah pintu depan, dalam meter, titik 0 di tengah gedung.
   Ukuran dan letak disusun dari video pengelola, jadi masih perkiraan. */
(function (root) {
'use strict';
const DENAH = {
  multimedia: {
    w: 24, d: 13, tinggi: 3.3, luarTinggi: 4.2, lantai: 0.35, pintu: { x: 0, w: 1.8 },
    ruang: [
      ['Lab Komputer', 1.8, 12, -6.5, 1.4], ['Ruang Serbaguna', -12, -3.2, -6.5, 1.4], ['Ruang Alat', -3.2, 1.8, -6.5, -1.2],
      ['Kantor', -12, -7, 1.4, 6.5], ['Kamar Mandi', 9, 12, 1.4, 4], ['Gudang', 7.4, 12, 4, 6.5], ['Tempat Cuci Tangan', 7, 9, 1.4, 4],
      ['Aula Masuk', -7, 7.4, -1.2, 6.5]
    ],
    // [x0, z0, x1, z1, lubang, luar]; lubang: [dari, sampai, jenis] menurut sumbu dindingnya
    dinding: [
      [-12, -6.5, 12, -6.5, [[-11.1, -8.3, 'teralis'], [-7, -4.2, 'teralis'], [-2, 0.6, 'teralis'], [2.6, 6.4, 'jendela'], [7.2, 11, 'jendela']], 1],
      [-12, 6.5, 12, 6.5, [[-11.4, -8.8, 'jendela'], [-6.5, -4.4, 'jendela'], [-0.9, 0.9, 'utama'], [4.4, 6.5, 'jendela'], [8.8, 11.4, 'jendela']], 1],
      [-12, -6.5, -12, 6.5, [], 1],
      [12, -6.5, 12, 6.5, [[2.1, 3, 'tinggi']], 1],
      [-7, 1.4, -7, 6.5, [[1.8, 3.1, 'pintu'], [3.6, 5.5, 'jendela']]],
      [-12, 1.4, -3.2, 1.4, [[-6.6, -5.3, 'pintu']]],
      [-3.2, -6.5, -3.2, 1.4, [[-5, -3.1, 'jendela']]],
      [-3.2, -1.2, 1.8, -1.2, [[-2.9, -1.6, 'pintu']]],
      [1.8, -6.5, 1.8, 1.4, [[-5, -3.1, 'tirai']]],
      [1.8, 1.4, 12, 1.4, [[2.15, 3.45, 'pintu']]],
      [9, 1.4, 9, 4, [[1.75, 2.95, 'pintu']]],
      [7.4, 4, 12, 4, []],
      [7.4, 4, 7.4, 6.5, [[4.2, 5.35, 'pintu'], [5.6, 6.2, 'jendela']]]
    ],
    ubin: [{ x0: 9, x1: 12, z0: 1.4, z1: 4, warna: '#7c2f33', garis: '#5e2125', s: 0.3 }],
    isi(T) {
      // Lab komputer: 15 murid (3 baris, 5 komputer) menghadap pintu depan; meja guru menghadap murid, PC Server di pojoknya
      for (const z of [-4.9, -3.15, -1.4]) { for (const x of [3.4, 4.65, 7.05, 8.3, 9.55]) { T.mejaKomputer(x, z); T.bangku(x, z - 0.58, Math.PI); } T.kabel(2.85, 10.1, z + 0.4); }
      T.mejaTetap(9.3, 0.2, 1.7, 0.68, Math.PI, '#4a3426'); T.monitor(9, 0.14, 0.81, 0); T.papanTik(9, 0.42, 0.81); T.kursi(9.1, 0.86, Math.PI, '#23262b'); T.server(11.3, 0.72);
      // Kantor
      T.mejaTetap(-11.45, 3.2, 1.8, 0.75, Math.PI / 2, '#c79a63'); T.monitor(-11.58, 2.85, 0.8, Math.PI / 2); T.pencetak(-11.45, 3.75, 0.8);
      T.kursi(-10.5, 3.05, -Math.PI / 2, '#2b3038'); T.kursi(-7.85, 5.7, Math.PI, '#2b3038');
      T.rak(-10.1, 6.16, 2.5, 0.42, 0.92, '#d8b27a'); T.monitor(-10.85, 6.18, 0.94, Math.PI); T.monitor(-10.05, 6.18, 0.94, Math.PI); T.piala(-9.25, 6.16, 0.94);
      // Ruang alat
      T.mejaTetap(-0.5, -6, 1.9, 0.65, 0, '#c79a63'); T.laptop(-0.9, -5.98, 0.8, 0); T.kipas(0.1, -6.03, 0.8);
      T.kursi(-0.9, -5.25, Math.PI, '#33507f'); T.kursi(0.3, -5.2, Math.PI + 0.35, '#33507f');
      T.kotak(-2.8, -6.1, 0.6, 1.75, 0.6, '#eef0ee'); T.galon(1.4, -1.65);
      // Kamar mandi: WC jongkok di pojok belakang, bak air dengan keran dan gayung di pojok depan
      T.wc(11.3, 2.05); T.bak(11.33, 3.38);
      // Gudang
      T.tumpukKursi(11.45, 5.95); T.tumpukKursi(10.75, 6); T.kotak(11.4, 4.6, 0.8, 0.6, 0.7, '#b98a55'); T.kotak(11.35, 4.6, 0.6, 0.5, 0.55, '#c99a63', 0.6, 0.2);
      T.kotak(10.4, 4.4, 0.7, 0.5, 0.5, '#b98a55'); T.papanKayu(8.8, 6.2);
      // Tempat cuci tangan dan aula
      T.wastafel(8.15, 3.72, 1.45); T.kardus(-6, 5.9); T.teralisSandar(7.22, 5.92);
    }
  },
  /* Masjid: ruang salat persegi dengan tiga pintu kaca (depan, kanan, kiri), dan mihrab yang menonjol ke belakang (arah kiblat di peta ini = -z). */
  masjid: {
    w: 20, d: 22.4, tinggi: 4.5, luarTinggi: 4.5, lantai: 0.36, pintu: { x: 0, w: 2.6 }, pintuLain: [{ x: 10, z: 1.2, nx: 1, nz: 0 }, { x: -10, z: 1.2, nx: -1, nz: 0 }], pintuTinggi: 2.7,
    warna: '#f1e8da', kusen: '#1b1c1f', lis: '#c9c2ba', puncak: '#c7b48c', rapat: 72, daun: true, keluar: 3.1, jauh: 5,
    bentuk: [[-10, 10, -8.8, 11.2], [-2.2, 2.2, -11.2, -8.8]],
    // lantai dan teras yang lebih tinggi dari tanah: [x0, x1, z0, z1, tinggi]; dan tiang serta dinding samping ketiga teras
    alas: [[-10.15, 10.15, -8.95, 11.35, 0.36], [-2.45, 2.45, -11.35, -8.8, 0.36], [-3.1, 3.1, 11.2, 13.1, 0.36], [10, 11.9, -1.9, 4.3, 0.36], [-11.9, -10, -1.9, 4.3, 0.36]],
    halang: [-1, 1].flatMap(s => [{ x: s * 2.8, z: 12.12, w: 0.34, d: 1.84 }, { x: 10.92, z: 1.2 + s * 2.8, w: 1.84, d: 0.34 }, { x: -10.92, z: 1.2 + s * 2.8, w: 1.84, d: 0.34 }]),
    tepi: { x: 3.4, z0: 1.4, z1: 5.2 },
    ruang: [['Mihrab', -2.2, 2.2, -11.2, -8.8], ['Ruang Salat', -10, 10, -8.8, 11.2]],
    dinding: [
      [-10, -8.8, 10, -8.8, [[-1.9, 1.9, 'mihrab']], 1],
      [-10, 11.2, 10, 11.2, [[-9.3, -8.3, 'jangkung'], [-7.15, -5.65, 'besar'], [-4.85, -3.35, 'besar'], [-1.3, 1.3, 'utama'], [3.35, 4.85, 'besar'], [5.65, 7.15, 'besar'], [8.3, 9.3, 'jangkung']], 1],
      [-10, -8.8, -10, 11.2, [[-8.1, -7.1, 'jangkung'], [-5.95, -4.45, 'besar'], [-3.65, -2.15, 'besar'], [-0.1, 2.5, 'utama'], [4.55, 6.05, 'besar'], [6.85, 8.35, 'besar'], [9.5, 10.5, 'jangkung']], 1],
      [10, -8.8, 10, 11.2, [[-8.1, -7.1, 'jangkung'], [-5.95, -4.45, 'besar'], [-3.65, -2.15, 'besar'], [-0.1, 2.5, 'utama'], [4.55, 6.05, 'besar'], [6.85, 8.35, 'besar'], [9.5, 10.5, 'jangkung']], 1],
      [-2.2, -11.2, 2.2, -11.2, [], 1],
      [-2.2, -11.2, -2.2, -8.8, [[-10.7, -9.4, 'tinggi']], 1],
      [2.2, -11.2, 2.2, -8.8, [[-10.7, -9.4, 'tinggi']], 1]
    ],
    /** Lantai keramik krem besar yang mengilap dan empat saf karpet hijau bertepi bunga. */
    gambar(g, X, Z, S, petak, hidup) {
      petak(-10, -8.8, 10, 11.2, '#e9e2d5', 'rgba(150,140,124,.5)', 0.66); petak(-2.2, -11.2, 2.2, -8.8, '#e9e2d5', 'rgba(150,140,124,.5)', 0.66);
      if (!hidup) for (const z of [-8.71, -7.472, -6.234, -4.996]) { // di game bersama, sajadahnya benda yang bisa digulung (web/pondok.js)
        const x0 = -9.9, x1 = 9.9, d = 1.238, t = 0.17; g.fillStyle = '#0e5a40'; g.fillRect(X(x0), Z(z), (x1 - x0) * S, d * S);
        g.fillStyle = 'rgba(150,200,160,.5)'; for (let j = 0, v = z + 0.26; v < z + d - 0.2; v += 0.09, j++) for (let x = x0 + 0.1 + (j % 2) * 0.09; x < x1 - 0.05; x += 0.18) g.fillRect(X(x), Z(v), S * 0.022, S * 0.022);
        for (const v of [z, z + d - t]) { g.fillStyle = '#14201b'; g.fillRect(X(x0), Z(v), (x1 - x0) * S, t * S); g.fillStyle = '#d8cda8'; g.fillRect(X(x0), Z(v + 0.012), (x1 - x0) * S, S * 0.014); g.fillRect(X(x0), Z(v + t - 0.026), (x1 - x0) * S, S * 0.014);
          for (let x = x0 + 0.08, i = 0; x < x1 - 0.04; x += 0.13, i++) { const c = v + t / 2 + (i % 2 ? 0.018 : -0.018); g.beginPath(); g.ellipse(X(x), Z(c), S * 0.045, S * 0.02, i % 2 ? 0.7 : -0.7, 0, 7); g.fill(); } }
        for (const x of [-4.95, 0, 4.95]) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(X(x), Z(z), S * 0.02, d * S); }
      }
    },
    isi(T, hidup) {
      // Mihrab: lemari kitab, meja kecil, dan podium kayu
      T.lemariKitab(-1.42, -9.5, 0, hidup ? 1 : 2); T.mejaKecil(-0.35, -10.75, 0); T.alatHadroh(-1.475, -10.77); if (!hidup) for (const u of [-0.1, 0.1]) T.quranRebah(-0.35 + u, -10.75); T.podium(1.4, -9.3);
      T.rakHitam(-9.45, 9, Math.PI / 2); if (hidup) return;   // selebihnya bisa dipindah, jadi digambar web/pondok.js menurut letaknya di server
      // Enam satir (pembatas saf), satu papan tulis beroda, tiga road barrier kecil, dan tumpukan gulungan sajadah. Letaknya sama dengan server/src/masjid.js.
      T.satir(-4.6, 9.2, Math.PI, 4.4, 3); T.satir(4.9, 9, Math.PI, 2.9, 2); T.satir(8.2, 6, -Math.PI / 2, 2.6, 2); T.satir(8.9, -5.6, -Math.PI / 2, 2.4, 1); for (const s of [-1, 1]) T.satir(s * 4.4, 6.4, Math.PI, 4.4, 3); T.papanTulis(-7.5, 5, Math.PI / 2, 1.5, 1);
      T.kerucut(-8.4, 7.6, '#f0602a'); T.kerucut(1.7, -3.1, '#8a62b8'); T.kerucut(9.2, 3.6, '#d98a94');
      for (const [s, z] of [[1, 8.725], [-1, 5.625], [1, -2.425], [-1, -2.425]]) T.tumpukSajadah(s, z);
    },
    /** Hiasan yang menempel di dinding ke-i; ikut turun bersama dindingnya bila menghalangi pandangan. */
    tempel(i, P) {
      const { atas, lembar, lembarB, pola, bawah, y0, R } = P, Y = y0 + 0.95;
      if (i === 0) {
        const z = -8.71, [u0, v0, u1, v1] = R.marmer, vm = v0 + (v1 - v0) * 0.21;
        for (const s of [-1, 1]) { // pilar marmer hitam di kanan dan kiri mihrab
          bawah.kotak(s * 2.27, y0, z + 0.05, 0.74, 0.95, 0.12, '#1b1a1d', 0, '#1b1a1d', 1); atas.kotak(s * 2.27, Y, z + 0.05, 0.74, 3.55, 0.12, '#1b1a1d', 0, null, 1);
          lembarB.potret(s * 2.27, y0, z + 0.113, 0.74, 0.95, 0, [u0, v0, u1, vm]); lembar.potret(s * 2.27, Y, z + 0.113, 0.74, 3.55, 0, [u0, vm, u1, v1]);
          lembar.potret(s * 6.15, y0 + 3.52, z + 0.02, 6.6, 0.82, 0, R.kaligrafi[s > 0 ? 0 : 1]); atas.kotak(s * 6.15, y0 + 3.49, z - 0.005, 6.68, 0.88, 0.03, '#8d6b2c', 0, null, 1);
          P.kipas(s * 2.27, y0 + 3.05, z + 0.12, 0); lembar.potret(s * 2.27, y0 + 1.72, z + 0.116, 0.34, 0.5, 0, R.jadwal);
          P.pengeras(s * 9.55, y0 + 3.05, z + 0.2, -s * 0.7);
        }
        atas.kotak(0, y0 + 3.75, z + 0.05, 3.8, 0.75, 0.12, '#1b1a1d', 0, null, 1); lembar.potret(0, y0 + 3.75, z + 0.113, 3.8, 0.75, 0, [u0, v0, u1, v0 + (v1 - v0) * 0.1]);
        P.gapura(atas, pola, 0, y0, -8.78, 0, { w: 1.9, datar: 0.42, bawah: 2.45, puncak: 3.2, tebal: 0.16, dalam: 0.2, atas: 3.75, warna: '#e39a35', isi: '#ecd2a4' });
      }
      if (i === 1) { lembar.potret(-2.35, y0 + 1.7, 11.1, 0.62, 0.46, Math.PI, R.piagam); for (const s of [-1, 1]) P.pengeras(s * 9.6, y0 + 3.3, 10.95, Math.PI - s * -0.7); }
      if (i === 2 || i === 3) { const s = i === 2 ? 1 : -1; for (const z of [-6.55, 3.4, 9]) P.kipas(-s * 9.86, y0 + 3.15, z, s * Math.PI / 2); }
    },
    /** Plafon bilah kayu di antara balok abu-abu, dengan lampu gantung kristal di tengah. Hanya tampak di POV Mata. */
    plafon(K, kayu, nyala, H) {
      const zc = 1.2, x = [-10, -3.6, 3.6, 10], z = [-8.8, zc - 3.6, zc + 3.6, 11.2], rebah = (x0, x1, z0, z1, y) => kayu.segi([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], '#ffffff', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { rebah(x[i], x[i + 1], z[j], z[j + 1], H); if (i !== 1 || j !== 1) nyala.tabung((x[i] + x[i + 1]) / 2, H - 0.03, (z[j] + z[j + 1]) / 2, 0.11, 0.11, 0.028, '#fffbe8', 12); }
      rebah(-2.2, 2.2, -11.2, -8.8, H - 0.02);
      for (const s of [-1, 1]) { K.kotak(s * 3.6, H - 0.3, zc, 0.62, 0.32, 20, '#a3a9ae', 0, null, 1); K.kotak(0, H - 0.29, zc + s * 3.6, 20, 0.3, 0.62, '#9ba1a7', 0, null, 1); K.kotak(s * 9.85, H - 0.16, zc, 0.3, 0.16, 20, '#b9bec2', 0, null, 1); K.kotak(0, H - 0.155, zc + s * 9.85, 19.4, 0.155, 0.3, '#b9bec2', 0, null, 1); }
      K.kotak(0, H - 0.08, zc, 0.9, 0.08, 0.9, '#b8862f', Math.PI / 4, null, 1); K.tabung(0, H - 0.42, zc, 0.12, 0.05, 0.36, '#d9b45a', 12);
      K.tabung(0, H - 0.95, zc, 0.34, 0.12, 0.55, '#cdb98a', 20); K.tabung(0, H - 1.12, zc, 0.52, 0.5, 0.17, '#d9b45a', 24); K.tabung(0, H - 1.32, zc, 0.3, 0.5, 0.2, '#d8c79c', 24); K.tabung(0, H - 1.42, zc, 0.06, 0.28, 0.1, '#d9b45a', 16);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; nyala.tabung(Math.sin(a) * 0.46, H - 0.95, zc + Math.cos(a) * 0.46, 0.035, 0.012, 0.1, '#fff4cf', 6); }
    }
  }
};

/* Dua gedung kamar mandi dan tempat wudhu di selatan masjid. Bentuknya kembar; `s` = sisi pintu dilihat dari depan (1 = kanan, -1 = kiri),
   dan deret empat bilik WC ada di sisi seberangnya. */
function kamarMandi(s, G) {
  const balik = r => (s > 0 ? r : r.map(([a, b, ...k]) => [-b, -a, ...k])), X = x => s * x, dd = ([x0, z0, x1, z1, ...k]) => (s > 0 ? [x0, z0, x1, z1, ...k] : x0 === x1 ? [-x0, z0, -x1, z1, ...k] : [-x1, z0, -x0, z1, ...k]);
  const bilik = [-3.65, -1.95, -0.25, 1.45], lorong = G.wudhu ? 'Tempat Wudhu' : 'Lorong Kamar Mandi';
  return {
    w: 7.6, d: 9, tinggi: 3, luarTinggi: 3, lantai: 0.18, pintu: { x: X(3.8), z: 3.2, nx: s, nz: 0 }, pintuTinggi: 2.24, warna: '#f4ead6', kusen: '#17181b', lis: G.lis, puncak: '#d9cfba', keluar: 1.7, min: 0.88,
    tepi: { x: 3.8, z0: 1.4, z1: 2.2 }, alas: balik([[-3.95, 3.95, -4.65, 4.65, 0.18], [3.7, 4.85, 2.25, 4.15, 0.18]]), keramik: G.keramik,
    ruang: bilik.map((z, i) => ['Kamar Mandi ' + (i + 1), ...(s > 0 ? [-3.8, -1.9] : [1.9, 3.8]), z - 0.85, z + 0.85]).concat([[lorong, -3.8, 3.8, -4.5, 4.5]]),
    dinding: [
      [-3.8, -4.5, 3.8, -4.5, [], 1], [-3.8, 4.5, 3.8, 4.5, [], 1],
      [-3.8, -4.5, -3.8, 4.5, bilik.map(z => [z - 0.4, z + 0.4, 'roster']), 1],
      [3.8, -4.5, 3.8, 4.5, [[-3.7, -2.7, 'roster'], [-1.9, -0.9, 'roster'], [2.6, 3.8, 'utama']], 1],
      [-1.9, -4.5, -1.9, 2.3, bilik.map((z, i) => [z - 0.47, z + 0.47, 'bilik', 1.15 + (i * 7 % 4) * 0.11])],
      ...[-2.8, -1.1, 0.6, 2.3].map(z => [-3.8, z, -1.9, z, []])
    ].map(dd),
    /** Lantai keramik petak-petak kecil tiga warna; sedikit lebih gelap di bawah deretan keran karena basah. */
    gambar(g, X0, Z0, S, petak) {
      petak(-3.8, -4.5, 3.8, 4.5, G.ubin[0], 'rgba(60,54,48,.45)', 0.3); let n = 0;
      for (let i = 0; i < 26; i++) for (let j = 0; j < 30; j++) { const x = -3.8 + i * 0.3, z = -4.5 + j * 0.3; n = (i * 7 + j * 5 + ((i * j) % 3)) % 6; if (n > 3) continue; g.fillStyle = G.ubin[1 + n % 3]; g.fillRect(X0(x) + S * 0.01, Z0(z) + S * 0.01, S * 0.28, S * 0.28); }
      const b = s > 0 ? [3, 3.8] : [-3.8, -3]; g.fillStyle = 'rgba(38,48,56,.2)'; g.fillRect(X0(b[0]), Z0(-4.5), 0.8 * S, 6.7 * S);
    },
    isi(T) {
      bilik.forEach((z, i) => T.bilikWC(X(-2.85), z, s, G, i));
      if (G.wudhu) { // deretan keran wudhu di dinding pintu dan di dinding belakang, dan tong air berpenutup di pojok depan
        T.keran(X(3.71), -1.1, -s * Math.PI / 2, 6.5, 8, G); T.keran(X(0.72), -4.41, 0, 4.9, 6, G);
        T.tong(X(-3.35), 4.05, '#1f4a35', 1); T.tong(X(-2.72), 4.12, '#1f4a35', 0.86); T.sikat(X(-2.1), 4.36);
      } else { // tatakan berkeran dan sabun, tong hitam, dan ember
        T.keran(X(3.71), -1.7, -s * Math.PI / 2, 3.2, 3, G, 1); T.tong(X(3.35), 1.3, '#1c1e21', 1); T.tong(X(-3.35), 4.05, '#1c1e21', 1); T.ember(X(0.4), -4.1, '#2f7fd0'); T.ember(X(-0.15), -4.15, '#d9534f'); T.sikat(X(-2.4), 4.36);
      }
    }
  };
}
DENAH.kamarmandi = kamarMandi(1, { wudhu: 1, lis: '#8d7f6f', keramik: { h: 2.6, warna: '#f8f9f8' }, ubin: ['#a08a70', '#7d6650', '#cdbb9b', '#8493a0'], undak: '#e9ebea', pintu: '#1b1c1f' });
DENAH.kamarmandi_kiri = kamarMandi(-1, { lis: '#8d9294', keramik: { h: 1.45, warna: '#dfe3e4' }, ubin: ['#b9bfc1', '#9aa2a6', '#d3d8da', '#878f94'], undak: '#d5d9da', pintu: '#1b1c1f' });

// Marhalah Al Ghozaly: dua lantai dengan tangga yang bisa dinaiki; denahnya di sumber/ghozaly.js
DENAH.ghozaly = root.GHOZALY.BAWAH;
// Pos Security: satu ruangan jaga; denah dan perabotnya di sumber/pos.js
DENAH.pos = root.POS_SECURITY.DENAH;

/** Kursi dan meja yang bisa dipindahkan pemain di game bersama. `duduk` = tempat duduknya: geser ke samping dan ke depan, meter. Komputer dan mejanya tidak termasuk. */
const PINDAH = {
  kursi: { nama: 'Kursi', duduk: [[0, 0.02]] }, bangku: { nama: 'Bangku', duduk: [[0, 0.02]], balik: 1 }, bangkuPanjang: { nama: 'Bangku panjang', duduk: [[-0.32, 0], [0.32, 0]] }, sofa: { nama: 'Sofa', berat: 1, duduk: [[-0.36, 0.2], [0.36, 0.2]] }, tumpukKursi: { nama: 'Tumpukan kursi', berat: 1 },
  meja: { nama: 'Meja', berat: 1 }, mejaSaji: { nama: 'Meja saji', berat: 1 }, mejaTumpuk: { nama: 'Tumpukan meja', berat: 1 }, mejaLesehan: { nama: 'Meja lesehan' }, mejaKecil: { nama: 'Meja kecil' }, mejaPos: { nama: 'Meja jaga', berat: 1 }
};
root.PINDAH_RUANGAN = PINDAH;
root.buatRuangan = function (THREE, A) {
  const C = new THREE.Color(), DEG = Math.PI / 180, POTONG = 0.95, KUSEN = '#4a3026', DINDING = '#fdfcf8', R_LUAR = 0.42, R_DALAM = 0.3, R_ISI = 0.24;
  /** Semua pintu masuk dalam koordinat denah: letak di dinding dan arah keluarnya. */
  const pintuOf = D => D._pintu || (D._pintu = [D.pintu.nx != null ? D.pintu : { x: D.pintu.x, z: D.d / 2, nx: 0, nz: 1 }].concat(D.pintuLain || []));
  const bentukOf = D => D.bentuk || [[-D.w / 2, D.w / 2, -D.d / 2, D.d / 2]];
  const didalamDenah = (D, q, lega) => bentukOf(D).some(([x0, x1, z0, z1]) => q.x > x0 - lega && q.x < x1 + lega && q.z > z0 - lega && q.z < z1 + lega);
  /** Bidang rebah sesuai bentuk denah, menghadap ke atas; gambarnya membentang di seluruh ukuran denah. */
  function bidangDenah(D, y) {
    const zb = D.belakang || 0, p = [], n = [], u = [], i = []; bentukOf(D).forEach(([x0, x1, z0, z1]) => { const b = p.length / 3; for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]) { p.push(x, y, z); n.push(0, 1, 0); u.push(x / D.w + 0.5, 1 - (z + D.d / 2 + zb) / (D.d + zb)); } i.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    const g = new THREE.BufferGeometry(); [['position', p, 3], ['normal', n, 3], ['uv', u, 2]].forEach(([k, a, m]) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), m))); g.setIndex(i); return g;
  }
  /** Denah menurut jenis gedung, atau menurut jenis dan ragamnya (`kind`), misalnya kamar mandi yang pintunya di kiri. */
  const isiDenah = b => DENAH[b.type + '_' + b.kind] || DENAH[b.type], denahOf = b => { const D = b && isiDenah(b); return D && b.w > D.w * (D.min || 0.68) && b.w < D.w * 1.6 && b.d > D.d * (D.min || 0.68) && b.d < D.d * 1.6 ? D : null; };

  const Kumpul = root.buatKumpul(THREE);

  // ---------- bahan bersama ----------
  let B = null;
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const teks = (c, ulang) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  function bahan() {
    if (B) return B;
    const tl = kanvas(64, 64), g = tl.getContext('2d');       // teralis belah ketupat merah tua
    g.strokeStyle = '#5b1f22'; g.lineWidth = 7; g.beginPath(); g.moveTo(-8, 24); g.lineTo(32, 64 + 8); g.moveTo(32 - 8, -8); g.lineTo(72, 40); g.moveTo(-8, 40); g.lineTo(40, -8); g.moveTo(24, 72); g.lineTo(72, 24); g.stroke();
    const lk = kanvas(256, 144), s = lk.getContext('2d'), gr = s.createLinearGradient(0, 0, 256, 144);   // layar komputer
    gr.addColorStop(0, '#0e7a4f'); gr.addColorStop(1, '#0b3f66'); s.fillStyle = gr; s.fillRect(0, 0, 256, 144);
    s.fillStyle = 'rgba(255,255,255,.16)'; s.beginPath(); s.arc(200, 40, 70, 0, 7); s.fill();
    s.fillStyle = '#f5b301'; for (let i = 0; i < 4; i++) s.fillRect(14, 14 + i * 28, 16, 16);
    s.fillStyle = '#ffffff'; s.font = 'bold 24px system-ui,sans-serif'; s.textAlign = 'center'; s.fillText('SantriQuest', 142, 74);
    s.fillStyle = 'rgba(0,0,0,.45)'; s.fillRect(0, 130, 256, 14);
    const pp = kanvas(256, 64), t = pp.getContext('2d'); t.fillStyle = '#0e7a4f'; t.fillRect(0, 0, 256, 64); t.strokeStyle = '#f5b301'; t.lineWidth = 5; t.strokeRect(3, 3, 250, 58);
    t.fillStyle = '#ffffff'; t.font = 'bold 34px system-ui,sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText('PC SERVER', 128, 34);
    B = {
      papan: new THREE.MeshBasicMaterial({ map: teks(pp) }),
      padat: new THREE.MeshLambertMaterial({ vertexColors: true }),
      kaca: new THREE.MeshLambertMaterial({ color: '#cfe8f2', transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false }),
      tirai: new THREE.MeshLambertMaterial({ color: '#a3282f', side: THREE.DoubleSide }),
      teralis: new THREE.MeshLambertMaterial({ map: teks(tl, true), alphaTest: 0.4, side: THREE.DoubleSide }),
      layar: new THREE.MeshBasicMaterial({ map: teks(lk) }),
      cermin: new THREE.MeshLambertMaterial({ color: '#dff0f5', emissive: '#6f8a94' }),
      lampu: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      plafon: new THREE.MeshLambertMaterial({ color: '#f1efe7', emissive: '#6d6b64' }),
      penanda: new THREE.MeshBasicMaterial({ color: '#F5B301', transparent: true, opacity: 0.85, depthWrite: false })
    };
    return B;
  }

  /** Lantai keramik putih dengan nat, bayangan lembut di kaki dinding dan perabot, dan pantulan cahaya jendela. */
  function gambarLantai(D, benda) {
    const S = Math.min(A.ringan ? 56 : 96, D.rapat || 96), zb = D.belakang || 0, c = kanvas(D.w * S, (D.d + zb) * S), g = c.getContext('2d'), X = x => (x + D.w / 2) * S, Z = z => (z + D.d / 2 + zb) * S;
    const petak = (x0, z0, x1, z1, dasar, garis, s) => {
      g.save(); g.beginPath(); g.rect(X(x0), Z(z0), (x1 - x0) * S, (z1 - z0) * S); g.clip(); g.fillStyle = dasar; g.fillRect(X(x0), Z(z0), (x1 - x0) * S, (z1 - z0) * S);
      for (let i = 0, x = x0; x < x1; x += s, i++) for (let j = 0, z = z0; z < z1; z += s, j++) { g.fillStyle = `rgba(${(i * 7 + j * 13) % 5 < 2 ? '255,255,255' : '90,110,120'},${(0.03 + ((i * 5 + j * 11) % 4) * 0.012) * (D.gambar ? 0.45 : 1)})`; g.fillRect(X(x), Z(z), s * S, s * S); }
      g.strokeStyle = garis; g.lineWidth = Math.max(1, S * 0.014); g.beginPath();
      for (let x = x0; x <= x1; x += s) { g.moveTo(X(x), Z(z0)); g.lineTo(X(x), Z(z1)); }
      for (let z = z0; z <= z1; z += s) { g.moveTo(X(x0), Z(z)); g.lineTo(X(x1), Z(z)); }
      g.stroke(); g.restore();
    };
    if (D.gambar) D.gambar(g, X, Z, S, petak, hidup); else petak(-D.w / 2, -D.d / 2, D.w / 2, D.d / 2, '#eceeec', 'rgba(120,130,132,.42)', 0.45);
    (D.ubin || []).forEach(u => petak(u.x0, u.z0, u.x1, u.z1, u.warna, u.garis, u.s));
    // pantulan jendela luar di keramik
    D.dinding.forEach(([x0, z0, x1, z1, lb, luar]) => { if (luar && z0 === z1) lb.filter(l => l[2] !== 'mihrab').forEach(([a, b]) => {
      const arah = z0 < 0 ? 1 : -1, gr = g.createLinearGradient(0, Z(z0), 0, Z(z0 + arah * 2.4)); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(X(a), Z(z0)); g.lineTo(X(b), Z(z0)); g.lineTo(X(b + 0.25), Z(z0 + arah * 2.4)); g.lineTo(X(a - 0.25), Z(z0 + arah * 2.4)); g.fill();
    }); else if (luar && D.gambar && Math.abs(x0) > 5) lb.forEach(([a, b]) => {
      const arah = x0 < 0 ? 1 : -1, gr = g.createLinearGradient(X(x0), 0, X(x0 + arah * 2.4), 0); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(X(x0), Z(a)); g.lineTo(X(x0), Z(b)); g.lineTo(X(x0 + arah * 2.4), Z(b + 0.25)); g.lineTo(X(x0 + arah * 2.4), Z(a - 0.25)); g.fill();
    }); });
    g.save(); g.shadowColor = 'rgba(40,46,54,.55)'; g.fillStyle = 'rgba(40,46,54,.5)';
    g.shadowBlur = S * 0.42;
    pecahan(D).forEach(p => g.fillRect(X(p.x - p.w / 2), Z(p.z - p.d / 2), p.w * S, p.d * S));
    g.shadowBlur = S * 0.26; g.shadowColor = 'rgba(40,46,54,.42)'; g.fillStyle = 'rgba(40,46,54,.3)';
    benda.forEach(p => g.fillRect(X(p.x - p.w / 2), Z(p.z - p.d / 2), p.w * S, p.d * S));
    g.restore();
    return teks(c);
  }

  /** Dinding dipotong di pintu-pintunya: bagian yang benar-benar menghalangi jalan. */
  function pecahan(D) {
    const out = [];
    D.dinding.forEach(([x0, z0, x1, z1, lb, luar], di) => {
      const mendatar = z0 === z1, t = luar ? 0.18 : 0.13, a0 = mendatar ? x0 : z0, a1 = mendatar ? x1 : z1, k = mendatar ? z0 : x0;
      let a = a0; const tambah = (p, q) => { if (q - p > 0.01) out.push({ di, luar, x: mendatar ? (p + q) / 2 : k, z: mendatar ? k : (p + q) / 2, w: mendatar ? q - p : t, d: mendatar ? t : q - p }); };
      lb.filter(l => l[2] === 'pintu' || l[2] === 'utama' || l[2] === 'mihrab' || l[2] === 'bilik' || l[2] === 'khusus' || l[2] === 'triplek').sort((p, q) => p[0] - q[0]).forEach(l => { tambah(a, l[0]); if (l[2] === 'khusus') { tambah(l[0], l[1]); out[out.length - 1].khusus = l[3]; } a = l[1]; });
      tambah(a, a1);
    });
    return out;
  }

  // ---------- perabot ----------
  /** Warna yang sama dibuat lebih gelap (k < 1) atau lebih terang (k > 1). */
  const campurkan = (c, k) => { C.set(c); C.r = Math.min(1, C.r * k); C.g = Math.min(1, C.g * k); C.b = Math.min(1, C.b * k); return '#' + C.getHexString(); };
  function perabot(K, layar, teralis, cermin, papan, y0, lembar) {
    const benda = [], halang = (x, z, w, d) => benda.push({ x, z, w, d }), putar = (x, z, a, dx, dz) => [x + dx * Math.cos(a) + dz * Math.sin(a), z - dx * Math.sin(a) + dz * Math.cos(a)];
    // Ukuran perabot 1,1 kali ukuran asli, sebanding dengan tinggi tokoh.
    const T = {
      kotak(x, z, w, h, d, warna, y, a) { K.kotak(x, y0 + (y || 0), z, w, h, d, warna, a); if (!y) halang(x, z, w, d); },
      meja(x, z, w, d, a, warna) {
        K.kotak(x, y0 + 0.76, z, w, 0.05, d, warna, a);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [px, pz] = putar(x, z, a, sx * (w / 2 - 0.06), sz * (d / 2 - 0.06)); K.kotak(px, y0, pz, 0.05, 0.76, 0.05, '#5a5f66', a); }
        const [px, pz] = putar(x, z, a, 0, d / 2 - 0.05); K.kotak(px, y0 + 0.34, pz, w - 0.12, 0.42, 0.03, warna, a);
        const m = Math.abs(Math.sin(a)) > 0.7; halang(x, z, m ? d : w, m ? w : d);
      },
      /** Meja yang ada komputernya: tidak bisa dipindahkan. */ mejaTetap(...a) { T.meja(...a); },
      monitor(x, z, y, a) {
        K.kotak(x, y0 + y, z, 0.24, 0.025, 0.18, '#22252a', a); K.kotak(x, y0 + y, z, 0.05, 0.16, 0.05, '#22252a', a);
        K.kotak(x, y0 + y + 0.12, z, 0.58, 0.37, 0.045, '#1b1e23', a, null, 1);
        const [px, pz] = putar(x, z, a, 0, 0.026); layar.bidang(px, y0 + y + 0.145, pz, 0.53, 0.32, a);
      },
      mejaKomputer(x, z) {
        K.kotak(x, y0 + 0.76, z, 1.06, 0.045, 0.6, '#cfa169'); K.kotak(x, y0 + 0.3, z + 0.24, 0.98, 0.46, 0.03, '#a3a9ae');
        for (const sx of [-0.49, 0.49]) { K.kotak(x + sx, y0, z, 0.045, 0.76, 0.05, '#7d848b'); K.kotak(x + sx, y0, z, 0.05, 0.04, 0.56, '#7d848b'); }
        T.monitor(x + 0.06, z + 0.13, 0.805, Math.PI);
        K.kotak(x + 0.02, y0 + 0.805, z - 0.16, 0.44, 0.022, 0.15, '#2a2e34'); K.kotak(x + 0.02, y0 + 0.822, z - 0.16, 0.41, 0.012, 0.12, '#474d55'); K.kotak(x - 0.34, y0 + 0.805, z - 0.15, 0.065, 0.03, 0.1, '#2a2e34');
        K.kotak(x + 0.33, y0 + 0.07, z - 0.02, 0.26, 0.04, 0.46, '#b98a55'); K.kotak(x + 0.33, y0 + 0.11, z - 0.02, 0.19, 0.42, 0.42, '#24272c'); K.kotak(x + 0.33, y0 + 0.44, z - 0.235, 0.05, 0.03, 0.01, '#4fd08a');
        halang(x, z, 1.06, 0.6);
      },
      /** WC jongkok keramik putih di atas undakan, menghadap pintu (-x). */
      wc(x, z) {
        K.kotak(x, y0, z, 1.1, 0.16, 0.98, '#8f3a3f', 0, '#a4484d'); const y = y0 + 0.16;
        K.kotak(x, y, z, 0.86, 0.05, 0.5, '#f7f9fa', 0, null, 1); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) K.kotak(x - 0.16 + i * 0.11, y + 0.05, z + s * 0.19, 0.05, 0.012, 0.11, '#dfe5e8', 0, null, 1);
        K.kotak(x + 0.02, y + 0.05, z, 0.6, 0.006, 0.2, '#c3ced4', 0, null, 1); K.tabung(x - 0.2, y + 0.052, z, 0.09, 0.09, 0.008, '#4d5a62', 16); K.kotak(x + 0.36, y + 0.05, z, 0.12, 0.16, 0.26, '#f7f9fa');
        halang(x, z, 1.1, 0.98);
      },
      /** Bak air berkeramik dengan air, keran di dinding, gayung merah muda di tepinya, dan ember. */
      bak(x, z) {
        const w = 1.14, d = 1.04, h = 0.82, t = 0.12, c = '#e9eef0', a = '#ffffff';
        K.kotak(x, y0, z, w, 0.5, d, c); for (const s of [-1, 1]) { K.kotak(x, y0 + 0.5, z + s * (d - t) / 2, w, h - 0.5, t, c, 0, a, 0.95); K.kotak(x + s * (w - t) / 2, y0 + 0.5, z, t, h - 0.5, d - t * 2, c, 0, a, 0.95); }
        for (let i = 1; i < 4; i++) { K.kotak(x - w / 2 - 0.002, y0, z - d / 2 + i * d / 4, 0.004, h, 0.012, '#b9c4c9'); K.kotak(x - w / 2 + i * w / 4, y0, z - d / 2 - 0.002, 0.012, h, 0.004, '#b9c4c9'); } for (const y of [0.27, 0.54]) { K.kotak(x - w / 2 - 0.002, y0 + y, z, 0.004, 0.012, d, '#b9c4c9'); K.kotak(x, y0 + y, z - d / 2 - 0.002, w, 0.012, 0.004, '#b9c4c9'); }
        K.kotak(x, y0 + 0.68, z, w - t * 2, 0.02, d - t * 2, '#4fa9cf', 0, '#6cc3e3', 1);
        K.kotak(x + w / 2 - 0.06, y0 + 1.12, z, 0.2, 0.045, 0.045, '#9aa4ab'); K.kotak(x + w / 2 - 0.15, y0 + 1.03, z, 0.04, 0.1, 0.04, '#9aa4ab'); K.kotak(x + w / 2 - 0.08, y0 + 1.16, z, 0.03, 0.05, 0.12, '#c23b3b');
        // gayung: mangkuk bulat bergagang panjang
        const gx = x - w / 2 + 0.1, gz = z - 0.2, gy = y0 + h + 0.002; K.tabung(gx, gy, gz, 0.1, 0.125, 0.14, '#ee4f7f', 18); K.tabung(gx, gy + 0.141, gz, 0.105, 0.105, 0.003, '#b52f59', 18); K.kotak(gx, gy + 0.1, gz + 0.26, 0.045, 0.03, 0.32, '#ee4f7f');
        K.tabung(x - 0.86, y0, z + 0.3, 0.15, 0.2, 0.32, '#2f7fd0', 18); K.tabung(x - 0.86, y0 + 0.321, z + 0.3, 0.175, 0.175, 0.003, '#8fd0ea', 18);
        halang(x, z, w, d); halang(x - 0.86, z + 0.3, 0.36, 0.36);
      },
      papanTik(x, z, y) { K.kotak(x, y0 + y, z, 0.44, 0.022, 0.15, '#2a2e34'); K.kotak(x, y0 + y + 0.017, z, 0.41, 0.012, 0.12, '#474d55'); K.kotak(x + 0.34, y0 + y, z, 0.065, 0.03, 0.1, '#2a2e34'); },
      /** Kursi murid: dudukan dan sandaran plastik biru berkaki besi. */
      bangku(x, z, a) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [px, pz] = putar(x, z, a, sx * 0.17, sz * 0.17); K.kotak(px, y0, pz, 0.03, 0.46, 0.03, '#8b9299', a); }
        K.kotak(x, y0 + 0.46, z, 0.42, 0.04, 0.4, '#2f62b5', a); const [px, pz] = putar(x, z, a, 0, 0.2); K.kotak(px, y0 + 0.62, pz, 0.4, 0.34, 0.035, '#2f62b5', a); for (const s of [-0.17, 0.17]) { const [qx, qz] = putar(x, z, a, s, 0.2); K.kotak(qx, y0 + 0.46, qz, 0.03, 0.4, 0.025, '#8b9299', a); }
        halang(x, z, 0.4, 0.36);
      },
      /** Lemari PC Server: kabinet hitam, beberapa unit dengan lampu menyala, dan papan nama. Muka lemari ke arah murid (-z). */
      server(x, z) {
        const w = 0.8, h = 1.5, d = 0.8, f = z - d / 2;
        K.kotak(x, y0 + 0.05, z, w, h, d, '#1b1e23', 0, '#2b3037'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.kotak(x + sx * (w / 2 - 0.08), y0, z + sz * (d / 2 - 0.08), 0.08, 0.05, 0.08, '#555b63');
        for (let i = 0; i < 6; i++) { const y = y0 + 0.14 + i * 0.19; K.kotak(x, y, f - 0.012, w - 0.12, 0.16, 0.024, i % 2 ? '#3a4049' : '#444b55'); K.kotak(x - 0.05, y + 0.05, f - 0.028, 0.36, 0.05, 0.008, '#15181c'); K.kotak(x + 0.25, y + 0.06, f - 0.028, 0.035, 0.035, 0.008, '#35e08a', 0, null, 1); K.kotak(x + 0.31, y + 0.06, f - 0.028, 0.035, 0.035, 0.008, i % 3 ? '#3aa0ff' : '#ffb52e', 0, null, 1); }
        papan.bidang(x, y0 + 1.31, f - 0.015, w - 0.14, 0.17, Math.PI); papan.datar(x, y0 + h + 0.056, z, w - 0.1, 0.19);
        halang(x, z, w, d);
      },
      kabel(x0, x1, z) { K.kotak((x0 + x1) / 2, y0 + 0.004, z, x1 - x0, 0.022, 0.035, '#2b2b2b'); },
      kursi(x, z, a, warna) {
        for (let i = 0; i < 5; i++) K.kotak(x, y0 + 0.03, z, 0.56, 0.035, 0.05, '#30343a', i * Math.PI / 5);
        K.tabung(x, y0 + 0.05, z, 0.035, 0.03, 0.42, '#555b63', 8);
        K.kotak(x, y0 + 0.46, z, 0.5, 0.08, 0.48, warna, a); const [px, pz] = putar(x, z, a, 0, -0.24); K.kotak(px, y0 + 0.62, pz, 0.46, 0.5, 0.06, warna, a); K.kotak(px, y0 + 0.5, pz, 0.06, 0.2, 0.04, '#30343a', a);
        halang(x, z, 0.44, 0.44);
      },
      tumpukKursi(x, z) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.kotak(x + sx * 0.2, y0, z + sz * 0.2, 0.035, 0.46, 0.035, '#8b9299');
        for (let i = 0; i < 5; i++) { K.kotak(x, y0 + 0.44 + i * 0.13, z, 0.46, 0.05, 0.46, i % 2 ? '#2f5fae' : '#2a559c'); K.kotak(x, y0 + 0.6 + i * 0.13, z + 0.2 + i * 0.012, 0.44, 0.38, 0.03, i % 2 ? '#2f5fae' : '#2a559c'); }
        halang(x, z, 0.5, 0.5);
      },
      laptop(x, z, y, a) { K.kotak(x, y0 + y, z, 0.4, 0.025, 0.28, '#9aa1a8', a); const [px, pz] = putar(x, z, a, 0, -0.15); K.kotak(px, y0 + y, pz, 0.4, 0.28, 0.02, '#8b9299', a); const [qx, qz] = putar(x, z, a, 0, -0.138); layar.bidang(qx, y0 + y + 0.03, qz, 0.37, 0.23, a); },
      pencetak(x, z, y) { K.kotak(x, y0 + y, z, 0.42, 0.2, 0.46, '#2c3036'); K.kotak(x + 0.06, y0 + y + 0.2, z, 0.28, 0.02, 0.34, '#e9ebee'); },
      kipas(x, z, y) {
        K.tabung(x, y0 + y, z, 0.13, 0.11, 0.04, '#e6e9ec'); K.tabung(x, y0 + y + 0.04, z, 0.02, 0.02, 0.2, '#cfd4d9', 8);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; K.kotak(x + Math.cos(a) * 0.17, y0 + y + 0.4 + Math.sin(a) * 0.17, z + 0.02, 0.09, 0.02, 0.05, '#cfd4d9'); }
        for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; K.kotak(x + Math.cos(a) * 0.07, y0 + y + 0.37 + Math.sin(a) * 0.07, z + 0.02, 0.1, 0.07, 0.012, '#4f8fd0'); }
      },
      rak(x, z, w, d, h, warna) {
        K.kotak(x, y0, z + d / 2 - 0.015, w, h, 0.03, warna); for (const y of [0.04, h / 2, h - 0.035]) K.kotak(x, y0 + y, z, w, 0.035, d, warna);
        for (let i = 0; i <= 3; i++) K.kotak(x - w / 2 + i * w / 3, y0, z, 0.035, h, d, warna);
        const wb = ['#0e7a4f', '#b0362a', '#2f5fae', '#f0b429', '#7a4c8c', '#e9e4d6'];
        for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { if ((i * 7 + r * 5) % 9 > 6) continue; const hb = 0.22 + ((i * 13 + r * 3) % 5) * 0.025; K.kotak(x - w / 2 + 0.08 + i * (w - 0.16) / 25, y0 + (r ? h / 2 + 0.035 : 0.075), z - 0.04, 0.05, hb, 0.24, wb[(i * 5 + r) % 6]); }
        halang(x, z, w, d);
      },
      piala(x, z, y) { K.kotak(x, y0 + y, z, 0.16, 0.08, 0.16, '#3a2a20'); K.tabung(x, y0 + y + 0.08, z, 0.025, 0.025, 0.12, '#f5b301', 8); K.tabung(x, y0 + y + 0.2, z, 0.04, 0.11, 0.18, '#f5b301', 12); for (const s of [-1, 1]) K.kotak(x + s * 0.13, y0 + y + 0.26, z, 0.05, 0.09, 0.02, '#e0a000'); },
      galon(x, z) { K.kotak(x, y0, z, 0.36, 0.78, 0.36, '#eef1f3'); K.kotak(x, y0 + 0.5, z - 0.185, 0.2, 0.1, 0.02, '#8f979e'); K.tabung(x, y0 + 0.78, z, 0.09, 0.15, 0.08, '#6fb4dd'); K.tabung(x, y0 + 0.86, z, 0.16, 0.16, 0.34, '#7fc1e6'); halang(x, z, 0.38, 0.38); },
      papanKayu(x, z) { for (let i = 0; i < 5; i++) K.kotak(x, y0 + i * 0.05, z - (i % 2) * 0.03, 1.3 - (i % 3) * 0.1, 0.045, 0.26, i % 2 ? '#b07f4a' : '#c2935c', 0); halang(x, z, 1.3, 0.3); },
      kardus(x, z) { for (let i = 0; i < 9; i++) K.kotak(x + ((i * 7) % 5 - 2) * 0.02, y0 + i * 0.055, z + ((i * 3) % 4 - 1.5) * 0.02, 1.15 - (i % 3) * 0.05, 0.05, 0.72, i % 2 ? '#c69a66' : '#b98b56', ((i * 5) % 3 - 1) * 0.03); halang(x, z, 1.15, 0.72); },
      teralisSandar(x, z) { teralis.bidang(x, y0 + 0.02, z, 0.96, 1.9, -Math.PI / 2, 2, 3.8); for (const s of [-0.48, 0.48]) K.kotak(x, y0, z + s, 0.04, 1.92, 0.04, '#5b1f22'); for (const y of [0, 1.88]) K.kotak(x, y0 + y, z, 0.04, 0.04, 0.96, '#5b1f22'); halang(x, z, 0.12, 0.96); },
      wastafel(x, z, w) {
        K.kotak(x, y0, z, w, 0.82, 0.46, '#eef1f2'); K.kotak(x, y0 + 0.82, z, w + 0.04, 0.05, 0.5, '#ffffff');
        for (let i = 1; i < 5; i++) K.kotak(x - w / 2 + i * w / 5, y0 + 0.02, z - 0.232, 0.012, 0.8, 0.004, '#c4cacd');
        for (const s of [-0.4, 0.4]) { K.tabung(x + s, y0 + 0.862, z - 0.02, 0.19, 0.2, 0.02, '#c9d6dc', 18); K.tabung(x + s, y0 + 0.874, z - 0.02, 0.13, 0.15, 0.012, '#8ea3ad', 18); K.kotak(x + s, y0 + 0.87, z + 0.17, 0.035, 0.2, 0.035, '#9aa4ab'); K.kotak(x + s, y0 + 1.05, z + 0.1, 0.03, 0.03, 0.16, '#9aa4ab'); }
        K.kotak(x, y0 + 1.25, z + 0.24, 1.3, 0.85, 0.03, '#5a3a2c'); cermin.bidang(x, y0 + 1.29, z + 0.222, 1.22, 0.77, Math.PI);
        halang(x, z, w, 0.5);
      }
    };
    Object.assign(T, {
      /** Lemari kitab kayu merah tua berpintu kaca. */
      /** `quran`: rak tengahnya untuk Al-Qur'an. 1 = dikosongkan, Al-Qur'annya digambar web/pondok.js karena bisa diambil; 2 = digambar di sini. */
      lemariKitab(x, z, a, quran) {
        const w = 1.3, d = 0.56, k = '#6f3420', t = '#57281a', P = (px, pz) => putar(x, z, a, px, pz), kt = (px, y, pz, kw, kh, kd, c) => { const [qx, qz] = P(px, pz); K.kotak(qx, y0 + y, qz, kw, kh, kd, c, a); };
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) kt(sx * (w / 2 - 0.05), 0, sz * (d / 2 - 0.05), 0.09, 0.14, 0.09, t);
        kt(0, 0.14, 0, w, 0.62, d, k); kt(0, 0.76, 0, w + 0.05, 0.05, d + 0.04, t); kt(0, 0.81, -d / 2 + 0.02, w - 0.06, 1.42, 0.04, '#3d1d13'); for (const s of [-1, 1]) kt(s * (w / 2 - 0.045), 0.81, 0, 0.07, 1.42, d - 0.06, k);
        kt(0, 2.23, 0, w + 0.03, 0.06, d, k); kt(0, 2.29, 0, w + 0.12, 0.08, d + 0.08, t); kt(0, 2.37, 0, w + 0.18, 0.05, d + 0.12, k);
        const wb = ['#e6dcc2', '#2f5fae', '#b0362a', '#0e7a4f', '#d9a441', '#efe9da'];
        for (let r = 0; r < 3; r++) { kt(0, 0.82 + r * 0.46, 0, w - 0.1, 0.03, d - 0.08, t); if (quran && r === 1) { if (quran > 1) for (let i = 0; i < 6; i++) { const u = -0.475 + i * 0.19; kt(u, 1.31, 0.14, 0.17, 0.235, 0.045, '#0b5a3b'); kt(u, 1.335, 0.1635, 0.13, 0.185, 0.003, '#d9b45a'); kt(u, 1.342, 0.165, 0.116, 0.171, 0.003, '#0b5a3b'); kt(u, 1.407, 0.1665, 0.045, 0.045, 0.003, '#d9b45a'); } continue; } for (let i = 0; i < 22; i++) if ((i * 5 + r * 3) % 11 < 9) kt(-w / 2 + 0.11 + i * (w - 0.22) / 21, 0.85 + r * 0.46, 0.03, 0.045, 0.26 + ((i * 7 + r) % 4) * 0.025, 0.3, wb[(i * i + r * 2) % 6]); }
        for (const s of [-1, 1]) { for (const q of [-0.275, 0.275]) kt(s * 0.31 + q, 0.81, d / 2 - 0.02, 0.055, 1.42, 0.04, k); kt(s * 0.31, 2.13, d / 2 - 0.02, 0.6, 0.1, 0.04, k); kt(s * 0.31, 0.81, d / 2 - 0.02, 0.6, 0.07, 0.04, k); kt(s * 0.31, 0.24, d / 2 + 0.008, 0.5, 0.42, 0.02, t); kt(s * 0.05, 1.4, d / 2 + 0.01, 0.025, 0.06, 0.03, '#d8b45c'); kt(s * 0.05, 0.5, d / 2 + 0.03, 0.03, 0.04, 0.03, '#d8b45c'); }
        const m = Math.abs(Math.sin(a)) > 0.7; halang(x, z, m ? d : w, m ? w : d);
      },
      mejaKecil(x, z, a) {
        const k = '#7a3d26'; K.kotak(x, y0 + 0.46, z, 0.86, 0.05, 0.46, k, a); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [px, pz] = putar(x, z, a, sx * 0.38, sz * 0.18); K.kotak(px, y0, pz, 0.05, 0.46, 0.05, k, a); }
        K.kotak(x, y0 + 0.51, z, 0.8, 0.012, 0.36, '#0e7a4f', a); for (const v of [-1, 1]) { const [px, pz] = putar(x, z, a, 0, v * 0.165); K.kotak(px, y0 + 0.518, pz, 0.8, 0.006, 0.015, '#d9b45a', a); } halang(x, z, 0.86, 0.46);   // taplak hijau, tempat menaruh Al-Qur'an
      },
      /** Al-Qur'an yang rebah di atas meja kecil; di game bersama digambar web/pondok.js karena bisa diambil. */
      quranRebah(x, z) { K.kotak(x, y0 + 0.522, z, 0.17, 0.045, 0.235, '#0b5a3b'); K.kotak(x, y0 + 0.567, z, 0.13, 0.002, 0.185, '#d9b45a'); K.kotak(x, y0 + 0.569, z, 0.116, 0.002, 0.171, '#0b5a3b'); K.kotak(x, y0 + 0.571, z, 0.045, 0.002, 0.045, '#d9b45a', Math.PI / 4); },
      /** Alat marawis dan hadroh di atas panggung kayu rendah: satu hajir, empat marawis, satu dumbuk, dan empat rebana. */
      alatHadroh(x, z) {
        const y = y0 + 0.12, kayu = '#7a3524', kulit = '#f1e4c6', emas = '#d8b45c'; K.kotak(x, y0, z, 1.15, 0.12, 0.66, '#5a3524', 0, '#7b4a30');
        const hx = x - 0.32, hz = z - 0.06; K.tabung(hx, y, hz, 0.19, 0.235, 0.26, kayu, 24); K.tabung(hx, y + 0.26, hz, 0.235, 0.2, 0.26, kayu, 24); K.tabung(hx, y + 0.52, hz, 0.205, 0.2, 0.02, kulit, 24); for (const v of [0.02, 0.25, 0.48]) K.tabung(hx, y + v, hz, v === 0.25 ? 0.242 : 0.212, v === 0.25 ? 0.242 : 0.212, 0.022, emas, 24);
        for (const [dx, dz, t] of [[0.04, -0.19, 0], [0.26, -0.19, 0], [0.04, -0.19, 1], [0.26, -0.19, 1]]) { const mx = x + dx, mz = z + dz, my = y + t * 0.2; K.tabung(mx, my, mz, 0.1, 0.088, 0.095, '#8a5230', 18); K.tabung(mx, my + 0.095, mz, 0.088, 0.1, 0.095, '#8a5230', 18); K.tabung(mx, my + 0.19, mz, 0.098, 0.094, 0.01, kulit, 18); for (const v of [0.012, 0.168]) K.tabung(mx, my + v, mz, 0.103, 0.103, 0.012, emas, 18); }
        const dx = x + 0.46, dz = z - 0.15; K.tabung(dx, y, dz, 0.1, 0.05, 0.2, '#c9ccd0', 20); K.tabung(dx, y + 0.2, dz, 0.05, 0.12, 0.16, '#c9ccd0', 20); K.tabung(dx, y + 0.36, dz, 0.124, 0.12, 0.05, '#c9ccd0', 20); K.tabung(dx, y + 0.41, dz, 0.112, 0.11, 0.008, kulit, 20);
        const rebana = (rx, rz, r, c) => { const p = (u, v, n) => [rx + u, y + r + v * 0.94 + n * 0.34, rz + n * 0.94 - v * 0.34], ruas = (n0, n1, q, w, g = 22) => K.batang(p(0, 0, n0), p(0, 0, n1), q, q, w, g); ruas(-0.03, 0.03, r, c); ruas(0.028, 0.034, r * 0.94, kulit); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; K.batang(p(Math.cos(a) * r, Math.sin(a) * r, -0.008), p(Math.cos(a) * r, Math.sin(a) * r, 0.008), 0.022, 0.022, emas, 8); } };
        rebana(x - 0.02, z + 0.17, 0.14, kayu); rebana(x + 0.27, z + 0.17, 0.14, '#8a5230'); K.tabung(hx, y + 0.54, hz, 0.15, 0.15, 0.055, '#8a5230', 22); K.tabung(hx, y + 0.595, hz, 0.142, 0.142, 0.004, kulit, 22); K.tabung(hx, y + 0.6, hz, 0.14, 0.14, 0.055, kayu, 22); K.tabung(hx, y + 0.655, hz, 0.132, 0.132, 0.004, kulit, 22);
        halang(x, z, 1.15, 0.66);
      },
      /** Podium kayu terang dengan kitab dan pengeras suara di atasnya. */
      podium(x, z) {
        const k = '#c98f4e'; K.kotak(x, y0, z, 0.72, 0.08, 0.56, '#a8733a'); K.kotak(x, y0 + 0.08, z, 0.64, 1.02, 0.48, k, 0, null, 0.9); K.kotak(x, y0 + 1.1, z, 0.76, 0.05, 0.6, '#b57c40', 0, '#d3a063'); K.kotak(x, y0 + 0.62, z + 0.243, 0.6, 0.012, 0.01, '#8f5f2c'); K.kotak(x + 0.16, y0 + 0.76, z + 0.245, 0.12, 0.12, 0.012, '#e9ebee');
        [['#e8dfc8', -0.2, 0.1, 0.3], ['#2f5fae', 0.14, -0.05, -0.2], ['#b0362a', 0.02, 0.12, 0.5], ['#26282d', -0.12, -0.12, 0.1]].forEach(([c, dx, dz, b], i) => K.kotak(x + dx, y0 + 1.15 + i * 0.012, z + dz, 0.22, 0.035, 0.16, c, b));
        K.tabung(x + 0.26, y0 + 1.15, z - 0.14, 0.06, 0.05, 0.03, '#26282d', 12); K.batang([x + 0.26, y0 + 1.18, z - 0.14], [x + 0.16, y0 + 1.46, z - 0.02], 0.01, 0.01, '#26282d', 6); K.gumpal(x + 0.155, y0 + 1.48, z - 0.01, 0.035, 0.045, 0.035, '#3a3d44', 8, 6);
        halang(x, z, 0.72, 0.56);
      },
      /** Tumpukan enam gulungan sajadah di dekat dinding: tiga di bawah, dua di tengah, satu di atas. */
      tumpukSajadah(s, z) {
        const rebah = (x, y, z0, z1, r, c) => K.batang([x, y, z0], [x, y, z1], r, r, c, 14);
        for (let t = 0; t < 3; t++) for (let i = 0; i < 3 - t; i++) { const x = s * (9.74 - 0.14 * t - 0.28 * i), y = y0 + 0.14 + 0.2425 * t; rebah(x, y, z - 1.238, z + 1.238, 0.138, '#0e5a40'); for (const v of [-1.159, 1.159]) rebah(x, y, z + v - 0.08, z + v + 0.08, 0.14, '#14201b'); for (const v of [-1, 1]) [[0.11, '#e6dcc0'], [0.07, '#0e5a40'], [0.028, '#e6dcc0']].forEach(([r, c], k) => rebah(x, y, z + v * 1.238, z + v * (1.244 + k * 0.006), r, c)); }
        halang(s * 9.46, z, 0.84, 2.476);
      },
      papanTulis(x, z, a, w, n) { T.satir(x, z, a, w, n, 1); },
      /** Satir atau pembatas saf: panel putih beroda berbingkai hitam, n panel. Dengan `tulis` menjadi papan tulis: ada penghapusnya. */
      satir(x, z, a, w, n, tulis) {
        const h = 1.36, y = 0.72, f = '#17181b', kt = (px, yy, pz, kw, kh, kd, c, at) => { const [qx, qz] = putar(x, z, a, px, pz); K.kotak(qx, y0 + yy, qz, kw, kh, kd, c, a, at, 1); };
        kt(0, y + 0.32, 0, w - 0.06, h - 0.32, 0.035, '#f2f3f2'); kt(0, y - 0.02, 0, w - 0.06, 0.3, 0.03, '#d9dbdb');
        for (const yy of [y - 0.05, y + 0.29, y + h]) kt(0, yy, 0, w, 0.045, 0.055, f); for (let i = 0; i <= n; i++) kt(-w / 2 + i * w / n, y - 0.05, 0, 0.045, h + 0.09, 0.055, f);
        for (const s of [-1, 1]) { const px = s * (w / 2 - 0.02); kt(px, 0.14, 0, 0.045, y - 0.18, 0.045, f); kt(px, 0.11, 0, 0.045, 0.045, 0.86, f); for (const t of [-1, 1]) { const [ax, az] = putar(x, z, a, px, t * 0.4), [bx, bz] = putar(x, z, a, px, 0); K.batang([ax, y0 + 0.14, az], [bx, y0 + y + 0.05, bz], 0.018, 0.018, f, 6); K.tabung(ax, y0, az, 0.045, 0.045, 0.1, '#33363b', 10); } }
        const [sx, sz] = putar(x, z, a, -w * 0.28, 0.03); if (tulis) K.kotak(sx, y0 + y + 0.345, sz, 0.16, 0.04, 0.05, '#2f5fae', a);
        const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); halang(x, z, w * c + 0.84 * s, w * s + 0.84 * c);
      },
      /** Rak buku hitam dengan buku yang bertumpuk miring. */
      rakHitam(x, z, a) {
        const w = 1.1, d = 0.36, h = 1.55, c = '#1f1d1f', kt = (px, y, pz, kw, kh, kd, wr, m) => { const [qx, qz] = putar(x, z, a, px, pz); K.kotak(qx, y0 + y, qz, kw, kh, kd, wr, a + (m || 0)); };
        for (const s of [-1, 1]) kt(s * (w / 2 - 0.02), 0, 0, 0.04, h, d, c); kt(0, 0, -d / 2 + 0.012, w, h, 0.024, '#151416'); for (const y of [0.05, 0.42, 0.79, 1.16, h - 0.04]) kt(0, y, 0, w, 0.035, d, c);
        const wb = ['#d9cfc0', '#b9a7a0', '#8f3a3f', '#e9e4d6', '#5b6b8f', '#c9a27a']; for (let r = 1; r < 4; r++) for (let i = 0; i < 17; i++) if ((i * 5 + r * 7) % 8 < 6) kt(-w / 2 + 0.09 + i * 0.056, 0.09 + r * 0.37, 0.02, 0.04, 0.2 + ((i * 3 + r) % 4) * 0.022, 0.24, wb[(i + r * 2) % 6]);
        for (let i = 0; i < 6; i++) kt(-0.25 + i * 0.03, h + i * 0.03, 0, 0.32, 0.03, 0.24, wb[i], (i % 3 - 1) * 0.2); for (let i = 0; i < 4; i++) kt(0.1, 0.09 + i * 0.035, 0.02, 0.6, 0.033, 0.26, wb[(i + 3) % 6], (i % 2 - 0.5) * 0.12);
        const m = Math.abs(Math.sin(a)) > 0.7; halang(x, z, m ? d : w, m ? w : d);
      },
      /** Bilik WC: undakan keramik, WC jongkok, keran, dan ember bergayung. `s` = arah pintu biliknya (+x atau -x). */
      bilikWC(x, z, s, G, i) {
        const u = x - s * 0.42, y = y0 + 0.17, p = '#fbfcfc'; K.kotak(u, y0, z, 1.02, 0.17, 1.56, campurkan(G.undak, 0.86), 0, G.undak); K.kotak(u + s * 0.512, y0 + 0.15, z, 0.02, 0.022, 1.56, '#a9afb1');
        K.gumpal(u, y + 0.015, z, 0.36, 0.05, 0.19, p, 20, 6); K.kotak(u, y + 0.03, z, 0.5, 0.034, 0.27, p, 0, null, 1); K.gumpal(u + s * 0.02, y + 0.062, z, 0.235, 0.008, 0.095, '#b4c0c7', 16, 4); K.tabung(u - s * 0.16, y + 0.064, z, 0.055, 0.055, 0.007, '#3f4a51', 14); K.gumpal(u + s * 0.27, y + 0.07, z, 0.075, 0.075, 0.12, p, 12, 6);
        for (const t of [-1, 1]) for (let k = 0; k < 4; k++) K.kotak(u - 0.12 + k * 0.08, y + 0.062, z + t * 0.165, 0.045, 0.012, 0.075, '#dfe5e8', 0, null, 1);
        const w = x - s * 0.88, t = i % 2 ? -1 : 1; K.batang([w, y0 + 0.78, z + t * 0.5], [w + s * 0.16, y0 + 0.78, z + t * 0.5], 0.017, 0.017, '#aeb6bc', 8); K.batang([w + s * 0.15, y0 + 0.78, z + t * 0.5], [w + s * 0.15, y0 + 0.69, z + t * 0.5], 0.015, 0.015, '#aeb6bc', 8); K.kotak(w + s * 0.09, y0 + 0.8, z + t * 0.5, 0.03, 0.03, 0.09, '#c23b3b');
        const ex = w + s * 0.2, ez = z + t * 0.52, c = ['#2f7fd0', '#3a8f5a', '#c9483f', '#5a4fa0'][i % 4]; K.tabung(ex, y, ez, 0.13, 0.17, 0.3, c, 18); K.tabung(ex, y + 0.262, ez, 0.158, 0.158, 0.041, '#8fd0ea', 18); K.tabung(ex + 0.03, y + 0.27, ez, 0.065, 0.085, 0.1, '#ee4f7f', 14); K.batang([ex + 0.03, y + 0.36, ez], [ex + s * 0.3, y + 0.37, ez - t * 0.05], 0.013, 0.013, '#ee4f7f', 6);
        halang(u, z, 1.02, 1.56);
      },
      /** Tatakan cokelat setinggi pinggang dengan deretan keran di bawahnya, dan pembatas rendah tempat air mengalir. a = arah ke dalam ruangan. */
      keran(x, z, a, p, n, G, sabun) {
        const kt = (u, y, d, w, h, t, c, r) => { const [px, pz] = putar(x, z, a, u, d); K.kotak(px, y0 + y, pz, w, h, t, c, a, null, r); }, P = (u, y, d) => { const [px, pz] = putar(x, z, a, u, d); return [px, y0 + y, pz]; }, baja = '#b7bfc5';
        kt(0, 1.02, 0.17, p, 0.07, 0.34, '#8a5a3c', 1); kt(0, 0.985, 0.33, p, 0.04, 0.03, '#6f452c', 1); K.batang(P(-p / 2 + 0.05, 0.8, 0.03), P(p / 2 - 0.05, 0.8, 0.03), 0.018, 0.018, '#dfe3e5', 7);
        for (let i = 0; i < n; i++) { const u = -p / 2 + (i + 0.5) * p / n; K.batang(P(u, 0.8, 0.02), P(u, 0.8, 0.17), 0.017, 0.017, baja, 8); K.batang(P(u, 0.805, 0.165), P(u, 0.7, 0.18), 0.015, 0.013, baja, 8); K.batang(P(u, 0.8, 0.1), P(u, 0.86, 0.1), 0.012, 0.012, baja, 6); kt(u, 0.855, 0.1, 0.085, 0.018, 0.024, i % 3 === 1 ? '#c23b3b' : '#e6ebee', 1); }
        kt(0, 0, 0.78, p, 0.09, 0.09, G.lis, 1); for (let i = 0; i < Math.round(p / 1.6); i++) { const q = P(-p / 2 + 0.8 + i * 1.6, 0.003, 0.5); K.tabung(q[0], q[1], q[2], 0.06, 0.06, 0.006, '#4a5257', 12); }
        if (sabun) [['#e9b23a', -0.9], ['#5fb0d8', -0.62], ['#e87fa5', 0.35], ['#f4f4f0', 1.05]].forEach(([c, u], i) => { const q = P(u, 1.09, 0.15); if (i % 2) { K.tabung(q[0], q[1], q[2], 0.035, 0.035, 0.16, c, 10); K.tabung(q[0], q[1] + 0.16, q[2], 0.014, 0.014, 0.05, '#f2f4f5', 8); } else K.kotak(q[0], q[1], q[2], 0.1, 0.035, 0.065, c, a + 0.3, null, 1); });
        const [px, pz] = putar(x, z, a, 0, 0.17), m = Math.abs(Math.sin(a)) > 0.7; halang(px, pz, m ? 0.34 : p, m ? p : 0.34);
      },
      /** Tong air berpenutup. */
      tong(x, z, warna, k) { const r = 0.29 * k, h = 0.82 * k; K.tabung(x, y0, z, r * 0.86, r, h * 0.55, warna, 22); K.tabung(x, y0 + h * 0.55, z, r, r * 0.9, h * 0.38, warna, 22); for (const t of [0.12, 0.52, 0.86]) K.tabung(x, y0 + h * t, z, r * 1.02, r * 1.02, 0.03, campurkan(warna, 0.7), 22); K.tabung(x, y0 + h * 0.93, z, r * 0.98, r * 0.94, 0.06, campurkan(warna, 1.35), 22); K.kotak(x, y0 + h * 0.93 + 0.06, z, 0.13, 0.03, 0.035, campurkan(warna, 0.8)); halang(x, z, r * 2, r * 2); },
      ember(x, z, warna) { K.tabung(x, y0, z, 0.13, 0.17, 0.29, warna, 18); K.tabung(x, y0 + 0.291, z, 0.155, 0.155, 0.003, '#8fd0ea', 18); halang(x, z, 0.32, 0.32); },
      /** Sikat dan serok lantai yang bersandar. */
      sikat(x, z) { K.batang([x, y0 + 0.05, z - 0.2], [x + 0.05, y0 + 1.35, z + 0.08], 0.013, 0.013, '#c8a85c', 6); K.kotak(x, y0, z - 0.2, 0.32, 0.06, 0.07, '#2f7fd0'); K.batang([x + 0.35, y0 + 0.05, z - 0.18], [x + 0.32, y0 + 1.3, z + 0.08], 0.013, 0.013, '#d9dde0', 6); K.kotak(x + 0.35, y0, z - 0.18, 0.38, 0.05, 0.04, '#26282d'); },
      kerucut(x, z, warna) { K.kotak(x, y0, z, 0.22, 0.02, 0.22, warna); K.tabung(x, y0 + 0.02, z, 0.09, 0.015, 0.26, warna, 14); halang(x, z, 0.2, 0.2); }
    });
    if (lembar) Object.assign(T, root.GHOZALY.perabot({ K, layar, lembar, cermin, y0, halang, putar, campur: campurkan }));
    Object.assign(T, root.POS_SECURITY.perabot({ K, y0, halang }));
    return { T, benda };
  }

  /** Alat gambar tanpa kursi dan meja yang bisa dipindah: di game bersama semuanya digambar web/pondok.js menurut letaknya di server. */
  const tetap = T => { const t = Object.create(T); for (const n in PINDAH) t[n] = () => {}; return t; }, isiD = (D, T) => D.isi(hidup ? tetap(T) : T, hidup);
  const rupaG = new Map();
  /** Satu kursi atau meja, digambar di titik 0 menghadap +z; `arg` = sisa argumennya. Mengembalikan bentuknya dan ukuran alasnya. */
  function rupa(nama, arg) {
    const k = nama + JSON.stringify(arg); if (!rupaG.has(k)) {
      const K = new Kumpul(), { T } = perabot(K, K, K, K, K, 0, K); T[nama](0, 0, ...arg); let w = 0, d = 0, h = 0; for (let i = 0; i < K.p.length; i += 3) { w = Math.max(w, Math.abs(K.p[i])); h = Math.max(h, K.p[i + 1]); d = Math.max(d, Math.abs(K.p[i + 2])); }
      rupaG.set(k, { K, w: Math.round(w * 200) / 100, d: Math.round(d * 200) / 100, h, m: null });
    }
    return rupaG.get(k);
  }
  // ---------- merakit satu gedung ----------
  function rakit(D) {
    const M = bahan(), y0 = D.lantai + 0.02, H = D.tinggi, G = new THREE.Group(); G.name = 'dalam';
    const bawah = new Kumpul(), kacaB = new Kumpul(), layar = new Kumpul(), teralis = new Kumpul(), cermin = new Kumpul(), papan = new Kumpul(), GZ = D.lt == null ? null : root.GHOZALY.gambar(THREE), lembarP = new Kumpul(), daun = [];
    const { T, benda } = perabot(bawah, layar, teralis, cermin, papan, y0, GZ && lembarP); isiD(D, T);
    const naik = [], bilah = [], DD = D.warna || DINDING, KS = D.kusen || KUSEN, LS = D.lis || '#d8cbb0', PC = D.puncak || '#d9c9a8', gb = D.tempel || D.keramik || GZ ? root.gambarBersama(THREE) : null, lembarB = new Kumpul(), kerB = new Kumpul();
    /** Batas bawah dan atas tiap jenis lubang dinding. */
    const LUBANG = { pintu: [0, 2.5], utama: [0, D.pintuTinggi || 2.5], mihrab: [0, 3.75], bilik: [0, 2.1], tinggi: [2.1, 2.65], besar: [POTONG, 3.1], jangkung: [POTONG, 4.2], kecil: [1.35, 2.5], khusus: [0, 2.05], tutup: [0, 2.5], ...root.POS_SECURITY.LUBANG };
    D.dinding.forEach(([x0, z0, x1, z1, lb, luar, krm, tgi], di) => {
      const H = tgi || D.tinggi, KR = krm === undefined ? D.keramik : krm, mendatar = z0 === z1, t = luar ? 0.18 : 0.13, k = mendatar ? z0 : x0, a0 = (mendatar ? x0 : z0) - t / 2, a1 = (mendatar ? x1 : z1) + t / 2, g = new THREE.Group(); g.position.y = y0 + POTONG; G.add(g);
      const atas = new Kumpul(y0 + POTONG), kaca = new Kumpul(y0 + POTONG), ter = new Kumpul(y0 + POTONG), tir = new Kumpul(y0 + POTONG), ker = new Kumpul(y0 + POTONG), ros = new Kumpul(y0 + POTONG);
      /** Potongan dinding dari p sampai q, tinggi ya sampai yb; dipisah di garis potong supaya bagian atasnya bisa turun. */
      const isi = (p, q, ya, yb, warna, tb, geser, tutup) => {
        const e = warna === DD ? 0.03 : 0; // sedikit bertumpuk supaya cahaya tidak bocor di sambungan
        const pasang = (Q, y, h, w2) => mendatar ? Q.kotak((p + q) / 2, y0 + y, k + (geser || 0), q - p + e, h, tb || t, warna, 0, w2, y < 0.01 ? 0.84 : 1) : Q.kotak(k + (geser || 0), y0 + y, (p + q) / 2, tb || t, h, q - p + e, warna, 0, w2, y < 0.01 ? 0.84 : 1);
        if (ya < POTONG) pasang(bawah, ya, Math.min(yb, POTONG) - ya, yb > POTONG || tutup ? PC : null);
        if (yb > POTONG) pasang(atas, Math.max(ya, POTONG), yb - Math.max(ya, POTONG), yb >= H - 0.01 ? PC : null);
        if (KR && warna === DD) for (const m of [1, -1]) { // keramik dinding; sisi luar gedung tetap bercat
          if ((luar && m * k > 0) || (KR.sisi && KR.sisi !== m)) continue; for (const [Q, y1, y2] of [[kerB, ya, Math.min(yb, POTONG, KR.h)], [ker, Math.max(ya, POTONG), Math.min(yb, KR.h)]]) {
            if (y2 - y1 < 0.01) continue; const o = k + m * (t / 2 + 0.008), q4 = [[p, y1], [q, y1], [q, y2], [p, y2]], uv = q4.map(([c, y]) => [c / 1.2, y / 1.2]), v = q4.map(([c, y]) => (mendatar ? [c, y0 + y, o] : [o, y0 + y, c])), b = mendatar ? m < 0 : m > 0;
            Q.segi(b ? [v[1], v[0], v[3], v[2]] : v, KR.warna, b ? [uv[1], uv[0], uv[3], uv[2]] : uv);
          }
        }
      };
      const bid = (Q, p, q, ya, yb, ru, rv) => { const w = q - p; mendatar ? Q.bidang((p + q) / 2, y0 + ya, k, w, yb - ya, 0, ru, rv) : Q.bidang(k, y0 + ya, (p + q) / 2, w, yb - ya, Math.PI / 2, ru, rv); };
      let a = a0;
      lb.slice().sort((p, q) => p[0] - q[0]).concat([[a1, a1, 'akhir']]).forEach(([p, q, jenis, buka]) => {
        if (p - a > 0.005) { isi(a, p, 0, H, DD); isi(a, p, 0, 0.16, LS, t + (mendatar ? 0.03 : 0.036)); }
        a = q; if (jenis === 'akhir') return;
        if (jenis === 'roster') { // lubang angin roster di atas; dindingnya utuh, polanya tampak dari kedua sisi
          isi(p, q, 0, H, DD); isi(p, q, 0, 0.16, LS, t + (mendatar ? 0.03 : 0.036));
          for (const m of [1, -1]) mendatar ? ros.bidang((p + q) / 2, y0 + 2.03, k + m * (t / 2 + 0.014), q - p, 0.5, m > 0 ? 0 : Math.PI, (q - p) * 4, 2) : ros.bidang(k + m * (t / 2 + 0.014), y0 + 2.03, (p + q) / 2, q - p, 0.5, m * Math.PI / 2, (q - p) * 4, 2); return;
        }
        const [ya, yb] = LUBANG[jenis] || [POTONG, 2.65], pintu = ya === 0, tb = t + 0.05, f = 0.08;
        if (ya > 0) { isi(p, q, 0, ya, DD); isi(p, q, 0, 0.16, LS, t + (mendatar ? 0.03 : 0.036)); isi(p - 0.03, q + 0.03, ya - 0.05, ya, KS, tb + 0.05, 0, true); }
        isi(p, q, yb, H, DD); if (jenis === 'mihrab') return;
        isi(p, q, yb - f, yb, KS, tb); isi(p, p + f, ya, yb, KS, tb); isi(q - f, q, ya, yb, KS, tb);
        if (pintu) {
          if (jenis === 'utama' && D.daun) { // dua daun pintu kaca berbingkai hitam, terbuka ke dalam
            const L = (q - p) / 2 - 0.1, arah = mendatar ? (z0 < 0 ? 1 : -1) : (x0 < 0 ? 1 : -1), tg = yb - 0.1;
            for (const s of [p + 0.11, q - 0.11]) {
              const c = k + arah * (L / 2 + 0.06), kt = (off, w, y1, y2, tb2, wr) => { for (const [Q, a1, a2] of [[bawah, y1, Math.min(y2, POTONG)], [atas, Math.max(y1, POTONG), y2]]) if (a2 > a1) mendatar ? Q.kotak(s, y0 + a1, c + off * arah, tb2, a2 - a1, w, wr) : Q.kotak(c + off * arah, y0 + a1, s, w, a2 - a1, tb2, wr); };
              kt(-L / 2 + 0.05, 0.1, 0.02, tg, 0.05, KS); kt(L / 2 - 0.05, 0.1, 0.02, tg, 0.05, KS); kt(0, L, 0.02, 0.2, 0.05, KS); kt(0, L, 0.92, 1.04, 0.05, KS); kt(0, L, tg - 0.12, tg, 0.05, KS); kt(L / 2 - 0.12, 0.035, 1.05, 1.6, 0.13, '#c9ced2');
              for (const [Q, y1, y2] of [[kacaB, 0.2, 0.92], [kaca, 1.04, tg - 0.12]]) mendatar ? Q.bidang(s, y0 + y1, c, L - 0.2, y2 - y1, Math.PI / 2) : Q.bidang(c, y0 + y1, s, L - 0.2, y2 - y1, 0);
            }
          }
          if (jenis === 'bilik') { // daun pintu hitam berkisi, terbuka ke dalam bilik
            const L = q - p - 0.18, arah = Math.sign(k) || 1, m = buka || 1.2, hz = p + 0.1, bl = (r, w, ya2, yb2, tb2, wr) => { for (const [Q, y1, y2] of [[bawah, ya2, Math.min(yb2, POTONG)], [atas, Math.max(ya2, POTONG), yb2]]) if (y2 > y1) Q.kotak(k + arah * (0.06 + Math.sin(m) * r), y0 + y1, hz + Math.cos(m) * r, tb2, y2 - y1, w, wr, arah * m, null, 1); };
            bl(L / 2, L, 0.05, yb - 0.1, 0.03, '#1d1e21'); for (const r of [0.04, L - 0.04]) bl(r, 0.08, 0.05, yb - 0.1, 0.045, '#121315'); for (let y = 0.16; y < yb - 0.24; y += 0.1) bl(L / 2, L - 0.18, y, y + 0.05, 0.046, '#34363b'); bl(L - 0.1, 0.05, 0.98, 1.1, 0.09, '#c9ced2');
          }
          if (jenis === 'tutup') { // pintu kaca hitam yang selalu tertutup
            const w = q - p - f * 2, m = (p + q) / 2, bl = (u, lb2, ya2, yb2, tb2, wr) => { for (const [Q, y1, y2] of [[bawah, ya2, Math.min(yb2, POTONG)], [atas, Math.max(ya2, POTONG), yb2]]) if (y2 > y1) mendatar ? Q.kotak(m + u, y0 + y1, k, lb2, y2 - y1, tb2, wr, 0, null, 1) : Q.kotak(k, y0 + y1, m + u, tb2, y2 - y1, lb2, wr, 0, null, 1); };
            bl(0, w, 0.02, yb - f, 0.05, '#202226'); for (const [a, b] of [[0.2, 0.95], [1.05, 1.55], [1.65, yb - 0.22]]) bl(0, w - 0.22, a, b, 0.056, '#39424a'); bl(w / 2 - 0.12, 0.05, 1, 1.14, 0.12, '#c9ced2');
          }
          if (jenis === 'khusus') { // pintu ruangan pribadi: daunnya hanya terbuka untuk peran yang boleh masuk
            const L = q - p - 0.18, dn = new THREE.Group(), K = new Kumpul(), tl = new Kumpul(), k2 = '#5b3420'; K.kotak(L / 2, 0.02, 0, L, yb - 0.12, 0.045, '#7a4a2c', 0, null, 0.95); for (const [a, b] of [[0.14, 0.86], [1, yb - 0.24]]) { K.kotak(L / 2, a, 0, L - 0.2, b - a, 0.056, k2, 0, null, 1); K.kotak(L / 2, a + 0.05, 0, L - 0.3, b - a - 0.1, 0.066, '#8a5836', 0, null, 1); }
            for (const s of [-1, 1]) { K.kotak(L - 0.08, 0.93, s * 0.045, 0.05, 0.14, 0.03, '#d8b45c'); K.kotak(L - 0.12, 0.98, s * 0.07, 0.13, 0.025, 0.02, '#d8b45c'); } tl.potret(L / 2, 1.5, 0.04, 0.56, 0.17, 0, GZ[buka]); K.jadi(M.padat, dn, true); tl.jadi(GZ.mat, dn); const [px, pz] = mendatar ? [p + 0.09, k] : [k, p + 0.09], c = (p + q) / 2, dasar = mendatar ? 0 : -Math.PI / 2; dn.position.set(px, y0, pz); dn.rotation.y = dasar; G.add(dn); daun.push({ g: dn, s: 0, jenis: buka, x: mendatar ? c : k, z: mendatar ? k : c, arah: 1.45, dasar });
          }
          if (jenis === 'pintu') { // daun pintu kaca berbingkai cokelat, terbuka menempel ke arah dalam ruangan
            const L = q - p - 0.16, arah = mendatar ? -1 : (x0 < 0 ? -1 : 1), hx = mendatar ? p + 0.1 : k + arah * (L / 2 + 0.05), hz = mendatar ? k + arah * (L / 2 + 0.05) : p + 0.1;
            const balok = (off, w, ys, ye) => { for (const [Q, y1, y2] of [[bawah, ys, Math.min(ye, POTONG)], [atas, Math.max(ys, POTONG), ye]]) if (y2 > y1) mendatar ? Q.kotak(hx, y0 + y1, hz + off, 0.05, y2 - y1, w, KS) : Q.kotak(hx + off, y0 + y1, hz, w, y2 - y1, 0.05, KS); };
            balok(-L / 2 + 0.05, 0.1, 0.02, yb - 0.1); balok(L / 2 - 0.05, 0.1, 0.02, yb - 0.1); balok(0, L, 0.02, 0.22); balok(0, L, yb - 0.2, yb - 0.1);
            for (const [Q, y1, y2] of [[kacaB, 0.22, POTONG], [kaca, POTONG, yb - 0.2]]) Q.bidang(hx, y0 + y1, hz, L - 0.2, y2 - y1, mendatar ? Math.PI / 2 : 0);
          }
          return;
        }
        const n = Math.max(1, Math.round((q - p) / 0.72)); for (let i = 1; i < n; i++) { const m = p + i * (q - p) / n; isi(m - 0.03, m + 0.03, ya, yb, KS, tb - 0.02); }
        for (const y of jenis === 'besar' ? [2.45] : jenis === 'jangkung' ? [1.55, 2.2, 2.85, 3.5] : []) isi(p, q, y - 0.035, y + 0.035, KS, tb - 0.03);
        bid(kaca, p, q, ya, yb); if (jenis === 'teralis') bid(ter, p, q, ya, yb, (q - p) * 2.4, (yb - ya) * 2.4); if (jenis === 'tirai') { const s = t / 2 + 0.03; tir.bidang(k + s, y0 + ya - 0.0, (p + q) / 2, q - p, yb - ya, Math.PI / 2); }
      });
      if (D.tempelan) { const Q = new Kumpul(y0 + POTONG); D.tempelan.forEach(([i, x, y, z, w, h, a, n]) => { if (i === di) Q.potret(x, y0 + y, z, w, h, a, GZ[n]); }); Q.jadi(GZ.mat, g); }
      if (D.tempel) {
        const lembar = new Kumpul(y0 + POTONG), pola = new Kumpul(y0 + POTONG);
        D.tempel(di, { atas, bawah, lembar, lembarB, pola, y0, R: gb, gapura: root.gapuraRuncing,
          /** Kipas dinding putih menghadap arah a. */
          kipas(x, y, z, a) {
            const s = Math.sin(a), c = Math.cos(a), P = (u, n) => [x + u * c + n * s, z - u * s + n * c]; let [px, pz] = P(0, 0.03); atas.kotak(px, y, pz, 0.12, 0.3, 0.06, '#eceeef', a); [px, pz] = P(0, 0.16); atas.kotak(px, y + 0.14, pz, 0.07, 0.07, 0.24, '#dfe3e6', a);
            [px, pz] = P(0, 0.36); atas.gumpal(px, y + 0.17, pz, 0.075, 0.075, 0.075, '#f4f5f6', 10, 6); for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, u = i / 20 * Math.PI * 2 + 0.31, r = 0.27, [ax, az] = P(Math.cos(t) * r, 0.33), [bx, bz] = P(Math.cos(u) * r, 0.33); atas.batang([ax, y + 0.17 + Math.sin(t) * r, az], [bx, y + 0.17 + Math.sin(u) * r, bz], 0.011, 0.011, '#f2f4f5', 5); if (i % 2) atas.batang([px, y + 0.17, pz], [ax, y + 0.17 + Math.sin(t) * r, az], 0.004, 0.004, '#cfd5d9', 4); }
            // baling-balingnya terpisah supaya bisa berputar; ikut turun bersama dindingnya
            const K = new Kumpul(), rumah = new THREE.Group(), bl = new THREE.Group(); for (let i = 0; i < 3; i++) { const t = i * 2.094 + 0.4; K.gumpal(Math.cos(t) * 0.13, Math.sin(t) * 0.13, 0, 0.1, 0.1, 0.02, i ? '#8fb3cf' : '#7ba4c4', 10, 5); }
            const [qx, qz] = P(0, 0.3); K.jadi(M.padat, bl); rumah.add(bl); rumah.position.set(qx, y + 0.17 - y0 - POTONG, qz); rumah.rotation.y = a; g.add(rumah); bilah.push(bl);
          },
          pengeras(x, y, z, a) { atas.kotak(x, y, z, 0.3, 0.44, 0.24, '#26262a', a); const s = Math.sin(a), c = Math.cos(a); atas.kotak(x + s * 0.122, y + 0.03, z + c * 0.122, 0.25, 0.38, 0.01, '#3b3c42', a); } });
        lembar.jadi(D.bahanLembar ? D.bahanLembar(THREE) : gb.lembar, g); pola.jadi(gb.pola, g);
      }
      atas.jadi(M.padat, g, true); kaca.jadi(M.kaca, g); ter.jadi(M.teralis, g); tir.jadi(M.tirai, g); if (gb) { ker.jadi(gb.keramik, g); ros.jadi(gb.roster, g); }
      naik.push({ g, mendatar, k, s: 1 });
    });
    bawah.jadi(M.padat, G, true); kacaB.jadi(M.kaca, G); layar.jadi(M.layar, G); teralis.jadi(M.teralis, G); cermin.jadi(M.cermin, G); papan.jadi(M.papan, G); if (GZ) lembarP.jadi(GZ.mat, G); if (gb) { lembarB.jadi(gb.lembar, G); kerB.jadi(gb.keramik, G); }
    const lantai = new THREE.Mesh(bidangDenah(D, y0), new THREE.MeshLambertMaterial({ map: gambarLantai(D, benda) })); lantai.receiveShadow = true; G.add(lantai);
    // plafon dan lampu, hanya untuk POV Mata
    const pl = new THREE.Group(); pl.visible = false; G.add(pl);
    const lampu = new Kumpul();
    if (D.plafon) { const K = new Kumpul(), kayu = new Kumpul(); D.plafon(K, kayu, lampu, y0 + H); K.jadi(M.padat, pl); kayu.jadi(gb.kayu, pl); }
    else if (D.langit) { const K = new Kumpul(), y = y0 + H; D.langit.forEach(([x0, x1, z0, z1]) => K.segi([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], '#ffffff')); K.jadi(M.plafon, pl); }
    else { const p = new THREE.Mesh(new THREE.PlaneGeometry(D.w, D.d), M.plafon); p.rotation.x = Math.PI / 2; p.position.y = y0 + H; pl.add(p); }
    if (!D.plafon) D.ruang.forEach(([nr, x0, x1, z0, z1]) => { if (D.lt != null && /^(Tangga|Teras|Balkon|Bawah)/.test(nr)) return; const n = Math.max(1, Math.round((x1 - x0) / 4)); for (let i = 0; i < n; i++) lampu.kotak(x0 + (i + 0.5) * (x1 - x0) / n, y0 + H - 0.07, (z0 + z1) / 2, 1.1, 0.06, 0.16, '#ffffff'); }); lampu.jadi(M.lampu, pl);
    const lis = new Kumpul(), hl = (D.luarTinggi || H) - H; if (hl > 0) { for (const s of [-1, 1]) { lis.kotak(0, y0 + H, s * D.d / 2, D.w + 0.18, hl, 0.18, '#f4ecd4', 0, null, 1); lis.kotak(s * D.w / 2, y0 + H, 0, 0.18, hl, D.d, '#f4ecd4', 0, null, 1); } lis.jadi(M.padat, pl); }
    // tanda keluar di depan setiap pintu
    const tanda = (D.lt ? [] : pintuOf(D)).filter(p => !p.polos).map(p => { const t = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28), M.penanda); t.rotation.x = -Math.PI / 2; t.position.set(p.x - p.nx * 0.75, y0 + 0.015, p.z - p.nz * 0.75); G.add(t); return t; });
    if (D.sekat) { const K = new Kumpul(), dn = new THREE.Group(), q = D.sekat; q.isi(perabot(K, K, K, K, K, 0, K).T); K.jadi(M.padat, dn, true); dn.position.set(q.x, y0, q.z); G.add(dn); daun.push({ g: dn, s: 0, jenis: q.jenis, x: q.x - 0.85, z: q.z, arah: -1.5 }); }
    // isi ruangan pribadi tidak diperlihatkan kepada pemain lain: ruangnya tampak sebagai kotak tertutup
    let tutup = null; if (D.rahasia) { const K = new Kumpul(), [x0, x1, z0, z1, h] = D.rahasia.kotak; K.kotak((x0 + x1) / 2, y0 + 0.02, (z0 + z1) / 2 - 0.04, x1 - x0 - 0.16, h, z1 - z0 - 0.12, '#d8ccb4', 0, '#cdbfa5'); tutup = K.jadi(M.padat, G, false); tutup.userData.jenis = D.rahasia.jenis; }
    G.userData = { naik, pl, lantai, tanda, daun, tutup, bilah };
    return G;
  }

  // ---------- keadaan ----------
  let di = null, ruang = null, hidup = false, waktu = 0, terbuka = 0, lt = 0, diingatkan = false, ditahan = false;   // lt = tingkat pemain: 0 lantai bawah, 1 lantai atas, 2 di tangga
  /** Kelompok bagian luar menurut tandanya: dinding bawah, balok dan balkon, dinding atas, atap, lalu tiga bagian tangga. */
  const NAUNG = { muka: 0, tengah: 1, muka2: 2, atap: 3, tangga: 4, dindingtangga: 5, naiktangga: 6 }, bertingkat = () => A.L().buildings.find(b => { const D = denahOf(b); if (!D || !D.atas || terlarang(b)) return false; const q = lokal(b, A.player.x, A.player.z); return Math.abs(q.x) < D.w / 2 + 0.2 && Math.abs(q.z) < D.d / 2 + 0.12; });
  /** Boleh tidaknya peran pemain membuka ruangan pribadi itu ('mudir' atau 'ustadz'). */
  const izin = jenis => !!(A.boleh && A.boleh(jenis));
  /** Pintu gedung yang bisa dilewati pemain ini; pintu belakang apartemen hanya dihitung untuk Mudir. */
  const pintuBoleh = D => pintuOf(D).filter(k => !k.khusus || izin(k.khusus));
  const lokal = (b, x, z) => { const D = denahOf(b), r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), dx = x - b.x, dz = z - b.z; return { x: (dx * c + dz * s) * D.w / b.w, z: (-dx * s + dz * c) * D.d / b.d }; };
  const dunia = (b, x, z) => { const D = denahOf(b), r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), lx = x * b.w / D.w, lz = z * b.d / D.d; return { x: b.x + lx * c - lz * s, z: b.z + lx * s + lz * c }; };
  /** Marhalah putra hanya bisa dimasuki pemain putra di dunia putra, dan marhalah putri hanya pemain putri di dunia putri. */
  const terlarang = b => !!(b && b.group && A.marhalah && !A.marhalah(b.group));
  const berdenah = () => A.L().buildings.filter(denahOf), bisa = () => berdenah().filter(b => !terlarang(b));

  const API = {
    /** Di game bersama, benda yang bisa dipindah digambar menurut letaknya di server, jadi bagian dalam gedungnya dibuat ulang tanpa benda itu. */
    /** Kursi atau meja berpindah: jalan kaki di dalam gedung itu dihitung ulang. */ segarJalur(id) { const D = denahOf(A.L().buildings.find(b => b.id === id)); if (D) for (const k of Object.keys(D)) if (k.startsWith('_H')) delete D[k]; },
    hidupkan(v) { if (hidup === v) return; hidup = v; for (const b of berdenah()) { const D = denahOf(b), g = A.grup(b.id), U = g && g.userData; for (const k of Object.keys(D)) if (k.startsWith('_H')) delete D[k]; if (U && U.dalam) { U.dalam.children.forEach(c => { const m = c.userData.lantai.material; m.map.dispose(); m.dispose(); c.traverse(o => o.geometry && o.geometry.dispose()); }); U.dalam.removeFromParent(); U.dalam = null; } } },
    /** Bentuk satu kursi atau meja yang bisa dipindah, dan ukuran alasnya (sumber server/alat/perabot.mjs juga). */ rupa(nama, arg) { const r = rupa(nama, arg), g = new THREE.Group(); if (!r.m) r.m = r.K.jadi(bahan().padat, g, true); else { const m = r.m.clone(); g.add(m); } return g; }, ukuran(nama, arg) { const { w, d, h } = rupa(nama, arg); return { w, d, h }; },
    /** Baling-baling kipas dinding gedung itu, berurutan seperti di denahnya. */ kipas(id) { const g = A.grup(id), d = g && g.userData.dalam; return d ? d.children[0].userData.bilah : []; },
    /** Semua panggilan perabot satu lantai, menurut urutannya: [nama, x, z, ...argumen]. Untuk alat/perabot.mjs dan pemeriksaan bagian yang tembus. */
    rekam(D) { const d = []; D.isi(new Proxy({}, { get: (_, n) => (...a) => { d.push([n, ...a]); } }), false); return d; },
    /** Bentuk dan penghalang satu panggilan perabot, untuk memeriksa bagian yang tembus. */
    periksa(D, n, a) { const K = new Kumpul(), { T, benda } = perabot(K, K, K, K, K, 0, K); T[n](...a); return { p: K.p, benda }; }, pecahan,
    DENAH, /** Gedung yang ruangannya memuat titik itu, atau null. */ dalamDi(x, z) { const b = bisa().find(q => Math.abs(q.x - x) + Math.abs(q.z - z) < q.w + q.d && didalamDenah(denahOf(q), lokal(q, x, z), -0.05)); return b ? b.id : null; },
    get di() { return di; }, get ruang() { return ruang; }, /** Seberapa terbuka gedung di dekat pemain: 0 = tampak luar, 1 = ruangannya tampak penuh. */ get buka() { return terbuka; }, bisa: b => !!denahOf(b) && !terlarang(b),
    /** Gedung yang tertutup bagi pemain ini menjadi padat sesuai bentuk denahnya, terasnya juga. */
    padat(b) { const D = terlarang(b) && denahOf(b); return D ? bentukOf(D).map(([x0, x1, z0, z1]) => ({ dx: (x0 + x1) / 2 * b.w / D.w, dz: (z0 + z1) / 2 * b.d / D.d, w: (x1 - x0) * b.w / D.w, d: (z1 - z0) * b.d / D.d })) : null; },
    /** Dipanggil setiap gedung selesai dibangun. Tampilan luar memakai bahan sendiri supaya bisa memudar pelan saat pemain mendekati pintu:
        `muka` = dinding depan dan sekelilingnya, `atap` = pelat atap, kanopi, dan tiang. Alas dan teras (`tetap`) selalu tampak. */
    pisah(b, g) {
      if (!denahOf(b)) { // gedung tanpa denah tetapi berteras luas: lantai atas atau atapnya memudar saat pemain ada di bawahnya
        if (!A.kompleks || !A.kompleks.teduh(b)) return;
        const N = { bahan: [[], []], benda: [[], []], pudar: [1, 1] }, salin = new Map();
        g.children.forEach(o => { const k = o.userData.naung === 'muka' ? 0 : o.userData.naung === 'atap' ? 1 : -1; if (k < 0) return; const q = k + o.material.uuid; let c = salin.get(q); if (!c) { c = o.material.clone(); c.transparent = true; salin.set(q, c); N.bahan[k].push(c); } o.material = c; N.benda[k].push(o); });
        g.userData.naungan = N; return;
      }
      const luar = new THREE.Group(), bahanLuar = [0, 1, 2, 3, 4, 5, 6].map(() => []), salin = bahanLuar.map(() => new Map()); luar.name = 'luar';
      const ganti = (m, k) => { let c = salin[k].get(m); if (!c) { c = m.clone(); c.transparent = true; salin[k].set(m, c); bahanLuar[k].push(c); } return c; };
      g.children.slice(1).forEach(o => {
        if (o.userData.tetap) return;
        const k = o.userData.naung ? NAUNG[o.userData.naung] : o.userData.muka ? 0 : 3; o.userData.kel = k; o.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(m => ganti(m, k)) : ganti(x.material, k); }); luar.add(o);
      });
      g.add(luar); Object.assign(g.userData, { luar, bahanLuar, dalam: null, buka: 0, pudar: [1, 1, 1, 1, 1, 1, 1] });
    },
    /** Penghalang jalan di dalam gedung, dalam koordinat gedung; r = jarak badan pemain dari benda itu. */
    halangan(b) {
      const D0 = denahOf(b), sx = b.w / D0.w, sz = b.d / D0.d, ke = (p, r, l) => ({ dx: p.x * sx, dz: p.z * sz, w: p.w * sx, d: p.d * sz, r, ...(l == null ? {} : { lt: l }), ...(p.khusus ? { khusus: p.khusus } : {}) });
      const satu = D => { const K = new Kumpul(), { T, benda } = perabot(K, K, K, K, K, 0, D.lt == null ? null : K); isiD(D, T); return pecahan(D).concat((D.halang || []).map(p => ({ ...p, luar: 1 }))).map(p => ke(p, p.r || (p.luar ? R_LUAR : R_DALAM), D.lt)).concat(benda.map(p => ke(p, R_ISI, D.lt))); };
      return D0.atas ? satu(D0).concat(satu(D0.atas), D0.halangTangga.map(p => ke(p, p.r, 2))) : satu(D0);
    },
    /** Tingkat pemain sekarang: 0 lantai bawah (atau di luar), 1 lantai atas, 2 di tangga. */ get tingkat() { return API.atap ? 3 : lt; },
    /** Pemain sedang di atas atap masjid, setelah memanjat tangga (web/pondok.js). */ atap: false,
    /** Dipanggil setiap langkah: pindah tingkat mengikuti tempat pemain di tangga, tanpa jeda. */
    langkah() { const b = bertingkat(); if (!b) { lt = 0; return; } const q = lokal(b, A.player.x, A.player.z); lt = denahOf(b).pindahTingkat(lt, q.x, q.z); },
    /** Naik atau turun tangga dari tempat pemain, atau null bila tangganya jauh. */
    tangga() { const b = bertingkat(); if (!b) return null; const D = denahOf(b), q = lokal(b, A.player.x, A.player.z), t = lt === 1 ? D.dekatTurun : D.dekatNaik; return lt === 2 || Math.hypot(q.x - t.x, q.z - t.z) < 3.3 ? { b, naik: lt === 0 || (lt === 2 && q.x < D.tangga.xm) } : null; },
    lewatTangga(t) { const D = denahOf(t.b); return t.naik ? API.jalur(t.b, D.dekatTurun.x, D.dekatTurun.z + 0.2, 1) : API.jalur(t.b, D.dekatNaik.x, D.dekatNaik.z + 0.5, 0); },
    /** Tinggi lantai di titik itu: teras dan ruangan gedung yang bisa dimasuki sedikit lebih tinggi dari tanah. `l` = tingkat (lantai atas atau tangga). */
    tinggi(x, z, l) {
      if (l === 3) { const b = A.L().buildings.find(q => q.id === 'masjid'); if (!b || !root.SQTangga) return 0; const q = lokal(b, x, z); return root.SQTangga.tinggi(q.x, q.z) * (b.h || 5.2) / 5.2; }
      if (l) for (const b of A.L().buildings) { const D = denahOf(b); if (!D || !D.atas) continue; const q = lokal(b, x, z); if (Math.abs(q.x) < D.w / 2 + 0.3 && Math.abs(q.z) < D.d / 2 + 0.3) return D.tinggiTingkat(q.x, q.z, l); }
      for (const b of A.L().buildings) {
        if (!isiDenah(b) && !(A.kompleks && A.kompleks.alas(b))) continue; const D = denahOf(b), teras = D ? null : A.kompleks && A.kompleks.alas(b); if ((!D && !teras) || Math.abs(b.x - x) > b.w + b.d || Math.abs(b.z - z) > b.w + b.d) continue;
        const r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), dx = x - b.x, dz = z - b.z, lx = dx * c + dz * s, lz = -dx * s + dz * c, sx = D ? b.w / D.w : 1, sz = D ? b.d / D.d : 1;
        const alas = teras || (D.alas ? D.alas.map(a => [a[0] * sx, a[1] * sx, a[2] * sz, a[3] * sz, a[4]]) : [[-b.w / 2 - 1.5, b.w / 2 + 1.5, -b.d / 2 - 1.2, b.d / 2 + 3.4, D.lantai]]); let y = 0;
        for (const [x0, x1, z0, z1, t] of alas) { const j = Math.min(lx - x0, x1 - lx, lz - z0, z1 - lz); if (j > -0.45) y = Math.max(y, t * Math.min(1, (j + 0.45) / 0.45)); } if (y > 0) return y;
      }
      return 0;
    },
    /** Pintu yang bisa ditekan dari posisi pemain: { b, masuk } atau null. */
    pintu() {
      const p = A.player; if (di) { const b = A.L().buildings.find(x => x.id === di); return b ? { b, masuk: false } : null; }
      let hasil = null, jd = 6; for (const b of bisa()) for (const k of pintuBoleh(denahOf(b))) { const q = dunia(b, k.x + k.nx * 0.6, k.z + k.nz * 0.6), j = Math.hypot(p.x - q.x, p.z - q.z); if (j < jd) { jd = j; hasil = { b, masuk: true }; } } return hasil;
    },
    /** Semua pintu masuk sebuah gedung di peta, pintu depan lebih dulu: titik, arah keluar, dan lebarnya. */
    pintuSemua(id) { const b = A.L().buildings.find(q => q.id === id), D = denahOf(b); if (!D) return []; return pintuOf(D).filter(k => !k.khusus).map(k => { const p = dunia(b, k.x, k.z), q = dunia(b, k.x + k.nx, k.z + k.nz), l = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { x: p.x, z: p.z, nx: (q.x - p.x) / l, nz: (q.z - p.z) / l, w: k.w || 1.8 }; }); },
    /** Titik-titik jalan kaki dari pemain ke satu titik (koordinat denah) lewat pintu-pintu, atau null bila tidak ada jalan.
        Pemain harus berada di dalam gedung atau di dekatnya. */
    jalur(b, x, z, tuju) {
      const D = denahOf(b); if (!D) return null;
      const s = 0.2, tp = D.tepi || { x: 1.4, z0: 1.2, z1: 5.2 }, X0 = -D.w / 2 - tp.x, Z0 = -D.d / 2 - tp.z0, nx = Math.round((D.w + tp.x * 2) / s), nz = Math.round((D.d + tp.z0 + tp.z1) / s), N = nx * nz, q = lokal(b, A.player.x, A.player.z), nl = D.atas ? 3 : 1, l0 = D.atas ? lt : 0, l1 = D.atas ? tuju || 0 : 0;
      const kunci = '_H' + ['mudir', 'ustadz'].filter(izin).join(), S = D[kunci] || (D[kunci] = { H: (h => (h = h.concat(((A.pindah && A.pindah(b.id)) || []).map(p => ({ dx: p.x, dz: p.z, w: p.w, d: p.d, r: R_ISI, lt: p.lt }))), Array.from({ length: nl }, (_, l) => h.filter(p => (p.lt || 0) === l && !(p.khusus && izin(p.khusus))))))(API.halangan({ ...b, w: D.w, d: D.d })), sel: new Int8Array(N * nl) });
      const kosong = (u, v, l) => (!D.atas || D.sah(l, u, v)) && S.H[l].every(h => Math.abs(u - h.dx) >= h.w / 2 + h.r + 0.03 || Math.abs(v - h.dz) >= h.d / 2 + h.r + 0.03), sel = S.sel, X = i => X0 + (i % N % nx) * s, Z = i => Z0 + Math.floor(i % N / nx) * s, L = i => Math.floor(i / N);
      const bebas = i => { if (!sel[i]) sel[i] = kosong(X(i), Z(i), L(i)) ? 1 : 2; return sel[i] === 1; };
      const petak = (u, v, l) => { // petak kosong terdekat dari titik itu
        const a = Math.max(0, Math.min(nx - 1, Math.round((u - X0) / s))), c = Math.max(0, Math.min(nz - 1, Math.round((v - Z0) / s)));
        let best = -1, jd = 1e9; for (let i = Math.max(0, a - 6); i <= Math.min(nx - 1, a + 6); i++) for (let j = Math.max(0, c - 6); j <= Math.min(nz - 1, c + 6); j++) { const k = l * N + j * nx + i, d = Math.hypot(X(k) - u, Z(k) - v); if (d < jd && bebas(k)) { jd = d; best = k; } } return best;
      };
      const awal = petak(q.x, q.z, l0), akhir = petak(x, z, l1); if (awal < 0 || akhir < 0) return null;
      const dari = new Int32Array(N * nl).fill(-1), antre = [akhir]; dari[akhir] = akhir; // dicari dari tujuan, jadi rantainya langsung urut dari pemain
      for (let h = 0; h < antre.length && dari[awal] < 0; h++) {
        const k = antre[h], l = L(k), o = l * N, i = (k - o) % nx, j = (k - o - i) / nx;
        for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = i + a, n = j + c, e = o + n * nx + m; if (m < 0 || n < 0 || m >= nx || n >= nz || dari[e] >= 0 || !bebas(e) || (a && c && !(bebas(o + j * nx + m) && bebas(o + n * nx + i)))) continue; dari[e] = k; antre.push(e); }
        if (nl > 1) for (let m = 0; m < nl; m++) { const e = m * N + k - o; if (m !== l && dari[e] < 0 && D.sambung(l, m, X(k), Z(k)) && bebas(e)) { dari[e] = k; antre.push(e); } }
      }
      if (dari[awal] < 0) return null;
      const titik = [[q.x, q.z, l0]]; for (let k = awal; ; k = dari[k]) { titik.push([X(k), Z(k), L(k)]); if (k === akhir) break; }
      if (kosong(x, z, l1)) titik.push([x, z, l1]);
      const lurus = (p, t) => { if (p[2] !== t[2]) return false; const n = Math.ceil(Math.hypot(t[0] - p[0], t[1] - p[1]) / 0.1); for (let i = 1; i < n; i++) if (!kosong(p[0] + (t[0] - p[0]) * i / n, p[1] + (t[1] - p[1]) * i / n, p[2])) return false; return true; };
      const hasil = []; let i = 0; while (i < titik.length - 1) { let j = titik.length - 1; while (j > i + 1 && !lurus(titik[i], titik[j])) j--; hasil.push(dunia(b, titik[j][0], titik[j][1])); i = j; }
      return hasil;
    },
    /** Rute untuk ketukan di peta: lewat pintu bila tujuan atau pemain ada di dalam gedung; null berarti berjalan lurus seperti biasa. */
    rute(x, z) {
      const p = A.player;
      for (const b of bisa()) {
        const D = denahOf(b), q = lokal(b, p.x, p.z), t = lokal(b, x, z), dalam = v => didalamDenah(D, v, 0);
        if ((!dalam(q) && !dalam(t)) || Math.abs(q.x) > D.w / 2 + 8 || q.z > D.d / 2 + 10 || q.z < -D.d / 2 - 6) continue; if (dalam(t)) return API.jalur(b, t.x, t.z, !D.atas ? 0 : lt === 1 ? (D.sah(1, t.x, t.z) ? 1 : 2) : D.sah(0, t.x, t.z) ? 0 : 2);
        if (dalam(q)) { // lewat pintu yang membuat jalannya paling pendek
          const jarak = k => Math.hypot(k.x - q.x, k.z - q.z) + Math.hypot(k.x + k.nx * 2 - t.x, k.z + k.nz * 2 - t.z), k = pintuBoleh(D).reduce((a, c) => jarak(c) < jarak(a) ? c : a), l = D.keluar || 1.3, r = API.jalur(b, k.x + k.nx * l, k.z + k.nz * l); return r && r.concat([{ x, z }]);
        }
      }
      return null;
    },
    /** Berjalan masuk atau keluar lewat pintu yang terdekat. */
    lewat(b, masuk) {
      const D = denahOf(b); if (!D) return null;
      const q = lokal(b, A.player.x, A.player.z), k = pintuBoleh(D).reduce((a, c) => Math.hypot(c.x - q.x, c.z - q.z) < Math.hypot(a.x - q.x, a.z - q.z) ? c : a), l = masuk ? -1.9 : k.nz ? D.jauh || 4.2 : 3.1;
      return API.jalur(b, k.x + k.nx * l, k.z + k.nz * l);
    },
    /** Dipanggil setiap bingkai. `boleh`: pemain sedang berjalan (bukan Peta Atas atau Mode Edit).
        Peralihan luar dan dalam mengikuti jarak pemain ke pintu, jadi berlangsung selama ia melangkah: tidak ada layar gelap atau lompatan. */
    bingkai(dt, boleh, mata, kamera) {
      waktu += dt; const p = A.player, dulu = di; let kini = null, tertahan = null; terbuka = 0;
      for (const b of berdenah()) {
        const g = A.grup(b.id), U = g && g.userData; if (!U || !U.luar) continue;
        const D = denahOf(b), q = lokal(b, p.x, p.z), dekat = Math.abs(b.x - p.x) + Math.abs(b.z - p.z) < b.w * 2 + 24;
        if (dekat && !U.dalam) {
          const dl = U.dalam = new THREE.Group(); [D].concat(D.atas || []).forEach(d => dl.add(rakit(d))); dl.scale.set(b.w / D.w, 1, b.d / D.d); g.add(dl);
          if (A.hangatkan) A.hangatkan(g); // gambar dan shader dikirim ke layar lebih dulu, supaya tidak tersendat di pintu
          dl.visible = false;
        }
        const lega = dulu === b.id ? 0.12 : -0.05, tutupan = terlarang(b), masuk = boleh && !tutupan && didalamDenah(D, q, lega); if (masuk) kini = b; if (boleh && tutupan && didalamDenah(D, q, 1.1)) tertahan = b;
        let mau = !boleh ? 0 : masuk ? 1 : 0; // di luar: menurut jarak ke pintu yang terdekat
        if (boleh && !masuk && !tutupan) for (const k of pintuBoleh(D)) { const dx = q.x - k.x, dz = q.z - k.z, n = dx * k.nx + dz * k.nz, m = Math.max(0, Math.abs(dx * k.nz - dz * k.nx) - 0.5), s = Math.min(1, Math.max(0, (3.9 - Math.hypot(m, n)) / 3.1)); if (n > -0.2) mau = Math.max(mau, s * s * (3 - 2 * s)); }
        U.buka += (mau - U.buka) * (1 - Math.exp(-dt * 10)); if (Math.abs(mau - U.buka) < 0.004) U.buka = mau;
        terbuka = Math.max(terbuka, U.buka);
        // dinding luar memudar; atap ikut memudar kecuali di POV Mata, supaya dari dalam tetap beratap.
        // Di lantai atas, lantai bawah kembali tampak dari luar dan yang memudar hanya dinding atas dan atapnya.
        const atas = !!D.atas && masuk && (lt === 1 || (lt === 2 && D.tinggiTingkat(q.x, q.z, 2) > D.tangga.y + 0.35)), o = 1 - U.buka, k = lokal(b, kamera.x, kamera.z), sela = !!D.atas && masuk && !mata, kolong = sela && lt === 0 && D.dibawahTangga(q);
        const mauP = [atas ? 1 : o, atas || mata ? 1 : o, atas || !mata ? o : 1, mata ? 1 : o, kolong ? 0.05 : 1, kolong || (sela && (k.z < D.tangga.z2 || k.x < D.tangga.x0)) ? 0.05 : 1, kolong && (q.z < D.tangga.z1 || q.x < D.tangga.xm) ? 0.05 : 1];
        if (A.menyunting && A.kompleks && A.kompleks.teduh(b)) for (const i of [1, 2, 3]) mauP[i] = Math.min(mauP[i], 0.3);
        mauP.forEach((v, k) => {
          const t = k || D.atas ? U.pudar[k] + (v - U.pudar[k]) * (1 - Math.exp(-dt * 12)) : v, n = Math.abs(t - v) < 0.004 ? v : t; if (n === U.pudar[k] && U.siap) return;
          U.pudar[k] = n; U.bahanLuar[k].forEach(m => { m.opacity = n; m.depthWrite = n > 0.5; });
          U.luar.children.forEach(o => { if (o.userData.kel !== k) return; o.visible = n > 0.004; o.traverse(x => { if (x.isMesh) { if (x.userData.bayang == null) x.userData.bayang = x.castShadow; x.castShadow = x.userData.bayang && n > 0.6; } }); });
        }); U.siap = true;
        const dl = U.dalam; if (!dl) continue; dl.visible = U.buka > 0.002; if (!dl.visible) continue;
        dl.children[0].visible = !atas || U.pudar[0] < 0.9; if (dl.children[1]) dl.children[1].visible = atas;
        const V = dl.children[atas ? 1 : 0].userData, h = 1 - Math.exp(-dt * 8), px = Math.max(-D.w / 2 + 0.4, Math.min(D.w / 2 - 0.4, q.x)), pz = Math.max(-D.d / 2 + 0.4 - (didalamDenah(D, q, 0) ? D.belakang || 0 : 0), Math.min(D.d / 2 - 0.4, q.z)), vx = k.x - px, vz = k.z - pz, l = Math.hypot(vx, vz) || 1;
        for (const w of V.naik) {
          const turun = !mata && Math.abs(w.mendatar ? vz : vx) / l > 0.3 && ((w.mendatar ? k.z : k.x) - w.k) * ((w.mendatar ? pz : px) - w.k) < 0;
          w.s += ((turun ? 0.001 : 1) - w.s) * h; w.g.scale.y = Math.max(0.001, w.s); w.g.visible = w.s > 0.02;
        }
        dl.children.forEach(c => { const t = c.userData.tutup; if (t) t.visible = !izin(t.userData.jenis); });
        if (D.khusus) { // pintu ruangan pribadi terbuka sendiri bila pemain yang boleh masuk mendekat; pemain lain mendapat pesan
          dl.children.forEach((c, i) => c.userData.daun.forEach(p => { const j = lt === i && boleh ? Math.hypot(q.x - p.x, q.z - p.z) : 99; p.s += ((j < 2.2 && izin(p.jenis) ? p.arah : 0) - p.s) * (1 - Math.exp(-dt * 6)); p.g.rotation.y = (p.dasar || 0) + p.s; }));
          const k = masuk && D.khusus.filter(p => p.lt === lt && !izin(p.jenis) && (p.barat ? q.x < p.x : q.z > p.z)).map(p => [Math.hypot(q.x - p.x, q.z - p.z), p]).sort((a, c) => a[0] - c[0])[0]; if (k && k[0] < 1.15) { if (!diingatkan && A.pesan) A.pesan(D.pesanKhusus[k[1].jenis]); diingatkan = true; } else if (!k || k[0] > 2) diingatkan = false;
        }
        dl.children.forEach((c, i) => { c.userData.pl.visible = mata && i === (atas ? 1 : 0); }); V.tanda.forEach(t => t.scale.setScalar(1 + Math.sin(waktu * 4) * 0.06));
      }
      if (A.kompleks) for (const b of A.L().buildings) {
        const t = A.kompleks.teduh(b), g = t && A.grup(b.id), N = g && g.userData.naungan; if (!N) continue;
        const r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), L = (x, z) => [(x - b.x) * c + (z - b.z) * s, -(x - b.x) * s + (z - b.z) * c], [px, pz] = L(p.x, p.z), kz = L(kamera.x, kamera.z)[1];
        const di2 = boleh && !mata && px > t[0] && px < t[1] && pz > t[2] && pz < t[3];
        [di2 && kz < pz ? 0.06 : 1, di2 ? 0 : A.menyunting ? 0.3 : 1].forEach((v, k) => { let n = N.pudar[k] + (v - N.pudar[k]) * (1 - Math.exp(-dt * 7)); if (Math.abs(v - n) < 0.004) n = v; if (n === N.pudar[k]) return; N.pudar[k] = n; N.bahan[k].forEach(m => { m.opacity = n; m.depthWrite = n > 0.5; }); N.benda[k].forEach(o => { o.visible = n > 0.004; if (o.userData.bayang == null) o.userData.bayang = o.castShadow; o.castShadow = o.userData.bayang && n > 0.6; }); });
      }
      if (tertahan && !ditahan && A.pesan) A.pesan(`Marhalah ${tertahan.group} hanya bisa dimasuki pemain ${tertahan.group}.`); ditahan = !!tertahan;
      di = kini ? kini.id : null; ruang = null;
      if (kini) { const D0 = denahOf(kini), D = lt === 1 && D0.atas ? D0.atas : D0, q = lokal(kini, p.x, p.z), r = lt === 2 ? D.ruang.find(([n]) => n.startsWith('Tangga')) : D.ruang.find(([, x0, x1, z0, z1]) => q.x >= x0 && q.x < x1 && q.z >= z0 && q.z < z1); ruang = r ? r[0] : D.ruang[D.ruang.length - 1][0]; }
      return di !== dulu;
    },
    /** Geometri dan gambar lantai milik satu gedung dibuang bersama gedungnya saat dibangun ulang. */
    buang(g) { const d = g.userData.dalam; if (d) d.children.forEach(c => { const m = c.userData.lantai.material; m.map.dispose(); m.dispose(); }); (g.userData.bahanLuar || []).concat(g.userData.naungan ? g.userData.naungan.bahan : []).flat().forEach(m => m.dispose()); }
  };
  return API;
};
})(typeof window !== 'undefined' ? window : globalThis);
