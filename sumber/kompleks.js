/* Gazebo besar, Marhalah Al Ghozaly, dan dua gedung kamar mandi + tempat wudhu SantriQuest - NURUL HAYAH 4,
   dibuat dari video pengelola (26 Des 2026). Tiap gedung digambar pada ukuran dasarnya lalu diregangkan ke ukuran di peta.
   Bagian dalam Al Ghozaly (dua lantai) ada di sumber/ghozaly.js dan sumber/ruangan.js. */
(function (root) {
'use strict';
root.buatKompleks = function (THREE, ringan) {
  const Kumpul = root.buatKumpul(THREE), R = root.gambarBersama(THREE), acak = root.acakTetap, C1 = new THREE.Color(), C2 = new THREE.Color();
  const campur = (a, b, t) => '#' + C1.set(a).lerp(C2.set(b), t).getHexString(), H = '#17181b', PUTAR = Math.PI * 2;
  const atapSeng = R.seng.clone(); atapSeng.side = THREE.DoubleSide;
  // bidang yang menghadap ke bawah diberi cahaya sendiri, supaya tidak berwarna hijau karena pantulan rumput
  const plafonMat = new THREE.MeshLambertMaterial({ color: '#6f6a62', emissive: '#a39b8e' });
  const langit = (K, x0, x1, z0, z1, y) => K.segi([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], '#ffffff');

  /** Ukuran dasar tiap gedung: [lebar, panjang, tinggi]. */
  const DASAR = { ghozaly: [30, 11, 7.4], gazebo: [13, 11, 3.4], kamarmandi: [7.6, 9, 3] };
  const skala = (b, k) => { const [w, d, h] = DASAR[k]; return [b.w / w, (b.h || h) / h, b.d / d]; };
  /** Memasang kumpulan bentuk sebagai benda. `tanda`: 'muka' dan 'atap' ikut memudar saat pemain berada di dalam atau di bawahnya. */
  const pemasang = (b, g, k) => { const [sx, sy, sz] = skala(b, k); return (K, m, tanda, bayang, tetapY) => { const o = K.jadi(m, g, bayang !== false); if (!o) return; o.scale.set(sx, tetapY ? 1 : sy, sz); if (tanda === 'muka') o.userData.muka = true; if (tanda === 'tetap') o.userData.tetap = true; else if (tanda) o.userData.naung = tanda; }; };
  /** Bidang tegak bergambar yang ulangannya mengikuti ukuran nyata (u meter per ulangan). */
  const ubin = (K, x, y, z, w, h, a, u, warna) => { const s = Math.sin(a), c = Math.cos(a), P = (p, q) => [x + p * c, y + q, z - p * s]; K.segi([P(-w / 2, 0), P(w / 2, 0), P(w / 2, h), P(-w / 2, h)], warna || '#ffffff', [[0, 0], [w / u, 0], [w / u, h / u], [0, h / u]]); };
  const rebah = (K, x0, x1, z0, z1, y, u, warna) => K.segi([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], warna || '#ffffff', [[x0 / u, z1 / u], [x1 / u, z1 / u], [x1 / u, z0 / u], [x0 / u, z0 / u]]);
  /** Alat gambar di satu sisi dinding: u = ke kanan dilihat dari luar, n = menjauhi dinding. */
  const sisi = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a), P = (u, n) => [x + u * c + n * s, z - u * s + n * c]; return { a, P, kt: (K, u, y, n, w, h, d, wr, r, m) => { const [px, pz] = P(u, n); K.kotak(px, y, pz, w, h, d, wr, a + (m || 0), null, r); }, ub: (K, u, y, n, w, h, q, wr) => { const [px, pz] = P(u, n); ubin(K, px, y, pz, w, h, a, q, wr); } }; };
  /** Lingkaran tegak dari batang pendek (roda, gelang). Sumbunya x. */
  const gelang = (K, x, y, z, r, t, warna, n) => { const m = n || 16; for (let i = 0; i < m; i++) { const a = i / m * PUTAR, b = (i + 1) / m * PUTAR; K.batang([x, y + Math.sin(a) * r, z + Math.cos(a) * r], [x, y + Math.sin(b) * r, z + Math.cos(b) * r], t, t, warna, 6); } };

  /** Pintu hitam dengan kaca kecil di atasnya, dan jendela berbingkai hitam. */
  function pintu(S, K, u, y, w, h, bovenlis) {
    const t = h + (bovenlis ? 0.42 : 0.06); S.kt(K, u, y, 0.02, w + 0.14, t, 0.1, H, 1); S.kt(K, u, y + 0.02, 0.075, w - 0.02, h - 0.04, 0.02, '#25272b', 1);
    for (const [p, q] of [[0.12, 0.38], [0.56, 0.38]]) S.kt(K, u, y + h * p, 0.09, w * 0.68, h * q - 0.04, 0.012, '#34373c', 1); if (bovenlis) S.kt(K, u, y + h + 0.06, 0.075, w - 0.08, 0.28, 0.012, '#93a8b0', 1);
    S.kt(K, u + w * 0.36, y + h * 0.47, 0.11, 0.04, 0.16, 0.04, '#c9ced2', 1);
  }
  function jendela(S, K, u, y, w, h, n) {
    S.kt(K, u, y, 0.02, w, h, 0.1, H, 1); const m = n || 2, p = (w - 0.1) / m;
    for (let i = 0; i < m; i++) { const c = u - w / 2 + 0.05 + p * (i + 0.5); S.kt(K, c, y + 0.06, 0.075, p - 0.05, h * 0.7 - 0.06, 0.012, i % 2 ? '#4d5b63' : '#5a6972', 1); S.kt(K, c, y + 0.06, 0.083, p - 0.1, h * 0.46, 0.012, '#d5d9d8', 1); S.kt(K, c, y + h * 0.74, 0.075, p - 0.05, h * 0.26 - 0.06, 0.012, '#93a8b0', 1); }
    S.kt(K, u, y - 0.06, 0.06, w + 0.12, 0.06, 0.2, '#d5ccbd');
  }
  /** Papan nama kayu. */
  const PAPAN = {};
  function papanKayu(teks) {
    if (PAPAN[teks]) return PAPAN[teks];
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#7a4a28'; g.fillRect(0, 0, 512, 128); g.strokeStyle = 'rgba(40,20,8,.35)'; g.lineWidth = 2; for (let y = 6; y < 128; y += 9) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(160, y + 6, 330, y - 7, 512, y + 2); g.stroke(); }
    g.strokeStyle = '#e8c98f'; g.lineWidth = 5; g.strokeRect(8, 8, 496, 112); g.fillStyle = '#f7e6c0'; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 60; do { g.font = `bold ${f}px Georgia,"Times New Roman",serif`; f -= 3; } while (g.measureText(teks).width > 460 && f > 14); g.fillText(teks, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (PAPAN[teks] = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }));
  }

  // ---------- Marhalah Al Ghozaly: bentuk luar kedua lantai dan tangganya. Letak ruang dan isinya ada di sumber/ghozaly.js ----------
  const GZ = root.GHOZALY, { X, F, YG, Y2, T: TG, FR, BL, MB } = GZ;
  function ghozaly(b, g) {
    const st = b.style || {}, W = st.wall || '#f6ecd6', T = st.trim || '#e58a2e', RC = st.roofColor || '#8a5a4a', PC = '#f6d9ba', LIS = '#c9bfae', baja = '#c3cad0', pasang = pemasang(b, g, 'ghozaly'), G = GZ.gambar(THREE);
    const [alas, ker, tiang, ros, muka, mukaR, nama, tengah, tengahR, muka2, muka2R, atas, atasR, atasG, naik, naikK, tangga, tanggaK, bordes, lembar, plafon, plafon2, tempel, tempel2] = Array.from({ length: 24 }, () => new Kumpul());
    const kiri = [-15, TG.x0], kanan = [TG.x1, 15], hb = Y2 - 0.2 - YG, h2 = 7.35 - Y2;
    // alas, lantai teras keramik putih mengilap, dan dua anak tangga lebar di depan tangga dan Asrama 1
    alas.kotak(0, 0, 0, 30.3, YG - 0.01, 11.2, '#d9d5cc'); alas.kotak(3.7, 0, (BL - 5.6) / 2, 7.6, YG - 0.01, -5.5 - BL, '#d9d5cc'); alas.kotak(0.85, 0, BL - 0.45, 1.4, YG / 2, 0.7, '#d9d5cc'); // bagian tambahan apartemen Mudir di belakang gedung dan undakan pintunya rebah(ker, -15.1, 15.1, F, 5.6, YG, 1.6, '#fbfaf6'); rebah(ker, TG.x0, TG.x1, TG.z1, F, YG, 1.6, '#fbfaf6');
    for (const i of [0, 1]) { const h = YG * (2 - i) / 3, z1 = 5.6 + 0.34 * (i + 1); alas.kotak(5.545, 0, z1 - 0.17, 11.09, h - 0.004, 0.34, '#d6d3cb'); rebah(ker, 0, 11.09, z1 - 0.34, z1, h, 1.6, '#f6f4ee'); }
    // badan kedua lantai: kiri dan kanan ruang tangga, serta apartemen Mudir di belakang tangga
    for (const [K, y, h] of [[muka, YG, hb], [muka2, Y2, h2]]) for (const [x0, x1, z0, z1] of [[...kiri, -5.5, F], [...kanan, -5.5, F], [TG.x0, TG.x1, -5.5, TG.z2]]) K.kotak((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, W, 0, null, 0.94);
    muka.kotak((TG.x0 + TG.x1) / 2, YG, (TG.z1 + TG.z2) / 2, TG.x1 - TG.x0, 2.16, TG.z1 - TG.z2, W, 0, null, 0.94);
    // bagian tambahan apartemen Mudir: satu lantai, beratap dak dengan lisplang jingga
    muka.kotak(3.7, YG, (BL - 5.5) / 2, 7.4, hb, -5.5 - BL, W, 0, null, 0.94); tengah.kotak(3.7, YG + hb, (BL - 5.8) / 2, 8, 0.16, -5.2 - BL, '#d9d5cc', 0, '#c9c4b8', 1); tengah.kotak(3.7, YG + hb - 0.06, BL - 0.32, 8.1, 0.26, 0.08, T); for (const x of [-0.32, 7.72]) tengah.kotak(x, YG + hb - 0.06, (BL - 5.8) / 2, 0.08, 0.26, -5.2 - BL, T); for (const [x, z] of [[0.05, BL + 0.05], [MB, BL + 0.05], [7.35, BL + 0.05]]) muka.kotak(x, YG, z, 0.3, hb, 0.3, T);
    // pintu, jendela, dan roster mengikuti denah dalam tiap lantai, supaya luar dan dalamnya selalu cocok
    for (const [D, K, KR, y] of [[GZ.BAWAH, muka, mukaR, YG], [GZ.ATAS, muka2, muka2R, Y2]]) for (const [x0, z0, x1, z1, lb] of D.dinding) {
      const mendatar = z0 === z1, tambahan = z0 === BL, barat = x0 < 0 || (tambahan && x0 === 0); if (!lb.length || !(mendatar ? [F, -5.5, BL].includes(z0) : Math.abs(x0) === 15 || (tambahan && x0 === 0))) continue;
      const S = mendatar ? sisi(0, z0, z0 > 0 ? 0 : Math.PI) : sisi(x0, 0, (barat ? -1 : 1) * Math.PI / 2), arah = mendatar ? (z0 > 0 ? 1 : -1) : barat ? 1 : -1;
      for (const [p, q, j] of lb) { const u = arah * (p + q) / 2, w = q - p; if (j === 'pintu' || j === 'khusus') pintu(S, K, u, y, w - 0.1, 2.08, true); else if (j === 'jendela') { jendela(S, K, u, y + 0.88, w, 1.64, w > 1.8 ? 3 : 2); for (let i = 1; i < 5; i++) S.kt(K, u, y + 0.9 + i * 0.32, 0.1, w - 0.1, 0.02, 0.012, '#26282d', 1); } else if (j === 'kecil') jendela(S, K, u, y + 1.35, w, 1.15, 2); else if (j === 'tinggi') { S.kt(K, u, y + 2.08, 0.02, w, 0.6, 0.1, H, 1); for (let i = 0; i < 4; i++) S.kt(K, u, y + 2.13 + i * 0.13, 0.08, w - 0.1, 0.05, 0.03, '#5a6972', 1); } else { S.ub(KR, u, y + 0.95, 0.1, w, 1.5, 0.25); S.kt(K, u, y + 0.9, 0.095, w + 0.08, 0.05, 0.03, '#7a4a2c'); } }
    }
    const D = sisi(0, F, 0); for (const [x0, x1] of [kiri, kanan]) { D.kt(muka, (x0 + x1) / 2, YG, 0.01, x1 - x0, 0.14, 0.04, LIS); D.kt(muka2, (x0 + x1) / 2, Y2, 0.01, x1 - x0, 0.14, 0.04, LIS); }
    for (const [i, K, y, h] of [[1, muka, YG, hb], [2, muka, YG, hb], [3, muka, YG, hb], [4, muka, YG, hb], [6, muka, YG, hb], [7, muka, YG, hb], [1, muka2, Y2, h2], [2, muka2, Y2, h2], [3, muka2, Y2, h2], [6, muka2, Y2, h2], [7, muka2, Y2, h2]]) if (![4, 7].includes(i) || y === YG) D.kt(K, X(i), y, 0.02, 0.2, h, 0.1, T);
    for (const [K, y, L] of [[tempel, YG, GZ.BAWAH], [tempel2, Y2, GZ.ATAS]]) for (const [, x, yy, z, w, h, a, n] of L.tempelan) if (z > F) K.potret(x, y + yy, z + 0.03, w, h, a, G[n]);
    // papan nama kayu di atas pintu Asrama 1, meteran listrik, dan jam di dinding tangga
    nama.potret(9.24, YG + 2.72, F + 0.15, 1.9, 0.44, 0, [0, 0, 1, 1]); muka.kotak(9.24, YG + 2.69, F + 0.07, 1.98, 0.5, 0.1, '#5a341b'); for (let i = 0; i < 3; i++) { muka.kotak(3.85, YG + 1.15 + i * 0.42, F + 0.06, 0.24, 0.34, 0.12, '#eef0f1', 0, null, 1); muka.kotak(3.85, YG + 1.28 + i * 0.42, F + 0.125, 0.14, 0.1, 0.012, '#30343a', 0, null, 1); }
    // ---- tangga: jalur naik di kiri, bordes, dan jalur balik di kanan
    const zA = (TG.z0 - TG.z1) / TG.n, zB = (TG.z3 - TG.z1) / TG.m, xA = (TG.x0 + TG.xm) / 2, wA = TG.xm - TG.x0, xB = (TG.xm + TG.x1) / 2, wB = TG.x1 - TG.xm;
    for (let i = 0; i < TG.n; i++) { const z = TG.z0 - (i + 0.5) * zA, y = YG + (i + 1) * TG.dy; const dasar = i < 3 ? YG : y - TG.dy - 0.02; naik.kotak(xA, dasar, z, wA, y - dasar - 0.003, zA, i % 2 ? '#e9e7e1' : '#f1efe9'); rebah(naikK, TG.x0, TG.xm, z - zA / 2, z + zA / 2, y, 1.6, '#fbfaf6'); naik.kotak(xA, y - 0.035, z + zA / 2 + 0.005, wA, 0.03, 0.02, '#8f8a80'); }
    // tiga anak tangga pertama pejal; selebihnya pelat miring yang bawahnya berongga, tempat Mudir bisa masuk
    { const zb = TG.z0 - 3 * zA, yb = YG + 2 * TG.dy - 0.03, yt = YG + 11 * TG.dy - 0.03, x = TG.xm + 0.004; naik.segi([[TG.x0, yt, TG.z1], [TG.xm, yt, TG.z1], [TG.xm, yb, zb], [TG.x0, yb, zb]], '#e4dbc8'); naik.segi([[x, yb, zb], [x, yt, TG.z1], [x, yt + TG.dy, TG.z1], [x, yb + TG.dy, zb]], '#e9e0cd'); }
    tangga.kotak((TG.x0 + TG.x1) / 2, TG.y - 0.2, (TG.z1 + TG.z2) / 2, TG.x1 - TG.x0, 0.196, TG.z1 - TG.z2, '#efe6d2'); rebah(tanggaK, TG.x0, TG.x1, TG.z2, TG.z1, TG.y, 1.6, '#fbfaf6');
    for (let i = 0; i < TG.m; i++) { const z = TG.z1 + (i + 0.5) * zB, y = TG.y + (i + 1) * TG.dy; tangga.kotak(xB, y - TG.dy - 0.1, z, wB, TG.dy + 0.097, zB, i % 2 ? '#e9e7e1' : '#f1efe9'); rebah(tanggaK, TG.xm, TG.x1, z - zB / 2, z + zB / 2, y, 1.6, '#fbfaf6'); tangga.kotak(xB, y - 0.035, z - zB / 2 - 0.005, wB, 0.03, 0.02, '#8f8a80'); }
    // bagian bawah jalur balik dilapis miring berwarna krem
    tangga.segi([[TG.xm, TG.y - 0.32, TG.z1], [TG.x1, TG.y - 0.32, TG.z1], [TG.x1, Y2 - 0.32, TG.z3 + 0.05], [TG.xm, Y2 - 0.32, TG.z3 + 0.05]], '#efe6d2'); for (const x of [TG.xm - 0.004]) tangga.segi([[x, TG.y - 0.32, TG.z1], [x, Y2 - 0.32, TG.z3], [x, Y2 - 0.02, TG.z3], [x, TG.y - 0.02, TG.z1]], '#e9e0cd');
    // pegangan baja mengilap: tiang berkepala bola, satu pipa besar, dan tiga pipa kecil
    const pagar = (K, P, n, bola) => { for (let i = 0; i <= n; i += Math.max(1, Math.round(n / Math.ceil(n / 4)))) { const q = P(i); K.batang(q, [q[0], q[1] + 0.95, q[2]], 0.02, 0.02, baja, 7); } const a = P(0), z = P(n); for (const h of [0.95, 0.7, 0.45, 0.2]) K.batang([a[0], a[1] + h, a[2]], [z[0], z[1] + h, z[2]], h > 0.9 ? 0.032 : 0.013, h > 0.9 ? 0.032 : 0.013, baja, 8); if (bola !== 0) for (const q of [a, z]) { K.batang(q, [q[0], q[1] + 1.05, q[2]], 0.036, 0.036, '#d3dade', 9); K.gumpal(q[0], q[1] + 1.1, q[2], 0.062, 0.062, 0.062, '#e6ecf0', 12, 8); } };
    pagar(naik, i => [TG.xm - 0.05, YG + Math.min(TG.n, i + 0.3) * TG.dy, TG.z0 - i * zA], TG.n); pagar(tangga, i => [TG.xm + 0.05, TG.y + i * TG.dy, TG.z1 + i * zB], TG.m); pagar(tangga, i => [TG.x0 + 0.05 + i * (wA - 0.1) / 4, Y2, TG.z3 + 0.02], 4);
    // dinding bordes dengan spanduk, dan mading di dinding kirinya
    bordes.kotak((TG.x0 + TG.x1) / 2, TG.y - 0.2, TG.z2 - 0.04, TG.x1 - TG.x0, 7.33 - TG.y + 0.2, 0.08, W, 0, null, 0.95); bordes.kotak((TG.x0 + TG.x1) / 2, TG.y, TG.z2 + 0.012, TG.x1 - TG.x0, 0.14, 0.025, LIS); bordes.kotak(TG.x0 + 0.02, TG.y - 0.2, (TG.z1 + TG.z2) / 2 + 0.35, 0.08, 1.9, TG.z1 - TG.z2 + 0.7, W, 0, null, 0.96);
    lembar.potret(5.52, TG.y + 1.05, TG.z2 + 0.012, 3.3, 0.75, 0, G.spanduk); bordes.kotak(5.52, TG.y + 1.03, TG.z2 + 0.004, 3.34, 0.79, 0.01, '#3a2a1c', 0, null, 1); lembar.potret(TG.x0 + 0.085, TG.y + 0.72, -1.72, 1.3, 0.68, Math.PI / 2, G.mading); bordes.kotak(TG.x0 + 0.07, TG.y + 0.69, -1.72, 0.02, 0.74, 1.36, '#8a5f38', 0, null, 1);
    // ---- tiang jingga dan balok pertemuan bersudut di kedua lantai
    for (let i = 0; i < 9; i++) { tiang.kotak(X(i), YG, 5.25, 0.42, hb, 0.42, T); tiang.kotak(X(i), YG, 5.25, 0.5, 0.2, 0.5, LIS); tengah.kotak(X(i), Y2, 5.25, 0.4, 1.05, 0.4, T); atas.kotak(X(i), Y2 + 1.05, 5.25, 0.4, 7.3 - Y2 - 1.05, 0.4, T); tengah.kotak(X(i), Y2 - 0.42, 5.25, 0.5, 0.12, 0.5, PC); atas.kotak(X(i), 6.95, 5.25, 0.48, 0.12, 0.48, PC); }
    const gapura = (K, x, y, z, a, t, w, m) => root.gapuraRuncing(K, K, x, y, z, a, { w, datar: 0.42, bawah: 2.32, puncak: 2.92, tebal: 0.17, dalam: 0.3, warna: PC, gelap: campur(PC, T, 0.35), isi: W, atas: t });
    for (let i = 0; i < 8; i++) {
      const x = (X(i) + X(i + 1)) / 2; if (i) { gapura(tengah, x, YG, 5.25, 0, hb, 1.64); gapura(atas, x, Y2, 5.25, 0, 7.3 - Y2, 1.64); }
      if (i) { // pagar balkon krem dengan empat lajur roster cokelat dan topi jingga
        tengah.kotak(x, Y2, 5.3, 3.3, 0.98, 0.14, W); tengah.kotak(x, Y2 + 0.98, 5.3, 3.3, 0.08, 0.24, T); for (const s of [-1.5, -0.5, 0.5, 1.5]) for (const a of [0, Math.PI]) ubin(tengahR, x + s * 0.78, Y2 + 0.14, 5.3 + (a ? -0.078 : 0.078), 0.5, 0.75, a, 0.25);
        if ((i > 0 && i < 4) || i === 7) { // teras bawah: dinding setengah dengan roster di depan ruang makan dan di ujung timur
          tiang.kotak(x, YG, 5.25, 3.3, 1.12, 0.16, W); tiang.kotak(x, YG + 1.12, 5.25, 3.3, 0.07, 0.26, '#a5683f'); for (const s of [-1, 0, 1]) for (const a of [0, Math.PI]) ubin(ros, x + s * 1.02, YG + 0.2, 5.25 + (a ? -0.088 : 0.088), 0.5, 0.75, a, 0.25); }
      } else for (const [K, KR, y, h] of [[muka, mukaR, YG, hb], [muka2, muka2R, Y2, h2]]) { // petak paling barat tertutup: ruang depan kamar mandi
        K.kotak((-15 + FR) / 2, y, 5.32, FR + 15, h, 0.16, W, 0, null, 0.94); K.kotak(-14.95, y, 3.95, 0.16, h, 2.75, W, 0, null, 0.94); if (y === Y2) for (const u of [-13.85, -12.25]) { ubin(KR, u, y + 0.95, 5.412, 0.7, 1.5, 0, 0.25); K.kotak(u, y + 0.9, 5.42, 0.78, 0.05, 0.05, '#7a4a2c'); } }
    }
    const Tm = sisi(14.95, 0, Math.PI / 2), Bt = sisi(-14.95, 0, -Math.PI / 2);
    // ujung timur: dinding setengah dengan dua roster dan balok bersudut di atasnya
    tiang.kotak(14.95, YG, 3.85, 0.16, 1.12, 2.4, W); tiang.kotak(14.95, YG + 1.12, 3.85, 0.26, 0.07, 2.4, '#a5683f'); for (const u of [-3.3, -4.4]) for (const n of [0.088, -0.088]) { const [px, pz] = Tm.P(u, n); ubin(ros, px, YG + 0.2, pz, 0.5, 0.75, Tm.a + (n < 0 ? Math.PI : 0), 0.25); }
    gapura(tengah, 14.95, YG, 3.85, Math.PI / 2, hb, 1.2); tengah.kotak(14.95, Y2, 3.95, 0.14, 0.98, 2.6, W); tengah.kotak(14.95, Y2 + 0.98, 3.95, 0.24, 0.08, 2.6, T); for (const u of [3.4, 4.5]) for (const n of [0.08, -0.08]) { const [px, pz] = Tm.P(-u, n); ubin(tengahR, px, Y2 + 0.14, pz, 0.5, 0.75, Tm.a + (n < 0 ? Math.PI : 0), 0.25); }
    const Bl = sisi(0, -5.5, Math.PI); for (const [K, y] of [[muka, YG], [muka2, Y2]]) for (const u of [-14.8, -11.2, -7.4, -3.7, 0.2, 3.9, 7.4, 11.1, 14.8]) Bl.kt(K, u, y, 0.02, 0.3, y === YG ? hb + 0.2 : h2, 0.12, T);
    // pelat lantai dua dengan lubang di atas tangga, langit-langit teras, dan lampunya
    for (const [x0, x1, z0, z1] of [[-15.1, TG.x0, -5.5, 5.7], [TG.x1, 15.1, -5.5, 5.7], [TG.x0, TG.x1, TG.z3, 5.7], [TG.x0, TG.x1, -5.5, TG.z2]]) { tengah.kotak((x0 + x1) / 2, Y2 - 0.2, (z0 + z1) / 2, x1 - x0, 0.2, z1 - z0, '#eee6d6', 0, '#dcd6ca', 1); }
    tengah.kotak(0, Y2 - 0.24, 5.68, 30.3, 0.26, 0.08, T); langit(plafon, FR, 15, F, 5.72, Y2 - 0.245); langit(plafon, TG.x0, TG.x1, TG.z3, F, Y2 - 0.245); for (let i = 1; i < 8; i += 2) tengah.tabung((X(i) + X(i + 1)) / 2, Y2 - 0.3, 4, 0.13, 0.13, 0.06, '#fffbe8', 14);
    // atap pelana genteng, lisplang jingga, plafon tepi, dan segitiga samping
    const ye = 7.35, ov = 1.0, zE = 5.5 + ov, yr = ye + 3.3, xE = 15.9, q = 1.2, m = Math.hypot(zE, yr - ye) / q; atas.kotak(0, ye - 0.06, 0, xE * 2, 0.06, zE * 2, '#d9d6cf', 0, null, 1);
    for (const s of [-1, 1]) { const v = [[-xE * s, ye, zE * s], [xE * s, ye, zE * s], [xE * s, yr, 0], [-xE * s, yr, 0]]; atasG.segi(v, RC, [[-xE / q, 0], [xE / q, 0], [xE / q, m], [-xE / q, m]]); atas.kotak(0, ye - 0.14, s * (zE + 0.03), xE * 2 + 0.1, 0.26, 0.08, T);
      const x = s * 15; atas.segi(s > 0 ? [[x, ye, 5.5], [x, ye, -5.5], [x, yr - 0.5, 0], [x, yr - 0.5, 0]] : [[x, ye, -5.5], [x, ye, 5.5], [x, yr - 0.5, 0], [x, yr - 0.5, 0]], W); for (const t of [-1, 1]) atas.batang([s * xE, ye - 0.02, t * zE], [s * xE, yr - 0.02, 0], 0.09, 0.09, T, 5); const S = s > 0 ? Tm : Bt; S.ub(atasR, 0, ye + 0.9, 0.09, 1, 0.75, 0.25); }
    for (let i = 0; i < 53; i++) atas.kotak(-15.6 + i * 0.6, yr - 0.04, 0, 0.57, 0.16, 0.34, i % 2 ? RC : campur(RC, '#000000', 0.1));
    for (const [x0, x1, z0, z1] of [[-xE, xE, F, zE], [-xE, xE, -zE, -5.5], [-xE, -15, -5.5, F], [15, xE, -5.5, F], [TG.x0, TG.x1, TG.z2, F]]) langit(plafon2, x0, x1, z0, z1, ye - 0.065);
    // alas dipasang lebih dulu: benda pertama tidak pernah memudar
    pasang(alas, R.padat, 'tetap', false, true); pasang(ker, R.keramik, 'tetap', false, true); pasang(tiang, R.dinding, 'tetap', true, true); pasang(ros, R.roster, 'tetap', false, true);
    pasang(muka, R.dinding, 'muka', true, true); pasang(mukaR, R.roster, 'muka', false, true); pasang(nama, papanKayu(String(st.text || b.name || 'MARHALAH AL GHOZALY').toUpperCase()), 'muka', false, true); pasang(tempel, G.mat, 'muka', false, true);
    pasang(tengah, R.dinding, 'tengah', true, true); pasang(tengahR, R.roster, 'tengah', false, true); pasang(plafon, plafonMat, 'tengah', false, true); pasang(muka2, R.dinding, 'muka2', true, true); pasang(muka2R, R.roster, 'muka2', false, true); pasang(tempel2, G.mat, 'muka2', false, true);
    pasang(atas, R.dinding, 'atap', true, true); pasang(atasR, R.roster, 'atap', false, true); pasang(atasG, R.genteng, 'atap', true, true); pasang(plafon2, plafonMat, 'atap', false, true);
    pasang(naik, R.padat, 'naiktangga', true, true); pasang(naikK, R.keramik, 'naiktangga', false, true); pasang(tangga, R.padat, 'tangga', true, true); pasang(tanggaK, R.keramik, 'tangga', false, true); pasang(bordes, R.dinding, 'dindingtangga', true, true); pasang(lembar, G.mat, 'dindingtangga', false, true);
    g.userData.top = yr + 0.8;
  }

  // ---------- gazebo besar ----------
  function gazeboBesar(b, g) {
    const st = b.style || {}, W = st.wall || '#e98a35', putih = '#f1f2f2', baja = '#dfe3e6', pasang = pemasang(b, g, 'gazebo'), r = acak(b.id);
    const alas = new Kumpul(), ker = new Kumpul(), tiang = new Kumpul(), atas = new Kumpul(), seng = new Kumpul(), plafon = new Kumpul();
    // lantai semen retak di kiri untuk parkir, dan panggung keramik di kanan yang tepinya gompal
    alas.kotak(0, 0, 0, 13, 0.1, 11, '#a8a59f', 0, '#b7b4ad');
    for (let i = 0; i < 9; i++) { let x = -6.2 + r() * 3.6, z = -4.8 + r() * 9.2; const a = r() * 6.3; for (let k = 0; k < 6; k++) { const nx = Math.max(-6.4, Math.min(-1.7, x + Math.cos(a + (r() - 0.5) * 2) * 0.42)), nz = Math.max(-5.3, Math.min(5.3, z + Math.sin(a + (r() - 0.5) * 2) * 0.42)); alas.batang([x, 0.1, z], [nx, 0.1, nz], 0.012, 0.01, '#6f6c67', 4); x = nx; z = nz; } }
    const P0 = [-1.4, 6.45, -5.1, 3.3], YP = 0.42; alas.kotak((P0[0] + P0[1]) / 2, 0, (P0[2] + P0[3]) / 2, P0[1] - P0[0], YP - 0.004, P0[3] - P0[2], '#c4c1ba'); rebah(ker, ...P0, YP, 1.6, '#f3f4f2');
    ubin(ker, (P0[0] + P0[1]) / 2, 0.06, P0[3] + 0.006, P0[1] - P0[0], YP - 0.07, 0, 1.6, '#d9dcda'); ubin(ker, P0[0] - 0.006, 0.06, (P0[2] + P0[3]) / 2, P0[3] - P0[2], YP - 0.07, -Math.PI / 2, 1.6, '#d9dcda');
    for (let i = 0; i < 10; i++) { const x = P0[0] + 0.3 + r() * 7.2; alas.kotak(x, YP - 0.09, P0[3] + 0.004, 0.12 + r() * 0.22, 0.095, 0.03, '#8d8a83', 0, null, 1); }
    for (let i = 0; i < 6; i++) alas.kotak(P0[0] + 0.7 + i * 1.22, YP + 0.001, 0.2 + ((i * 7) % 4) * 0.4 - 0.6, 0.4, 0.003, 0.4, '#b9bfc0', 0, null, 1);
    // dinding belakang rendah berwarna jingga; bagian kirinya melandai turun
    alas.kotak(2.45, 0, -5.35, 8.1, 1.45, 0.16, W); alas.kotak(2.45, 1.45, -5.35, 8.1, 0.06, 0.24, '#d9d2c4');
    { const x0 = -6.5, x1 = -1.6; for (const s of [-1, 1]) { const z = -5.35 + s * 0.08, q = [[x0, 0, z], [x1, 0, z], [x1, 1.45, z], [x0, 0.55, z]]; alas.segi(s > 0 ? q : [q[1], q[0], q[3], q[2]], W); } alas.segi([[x0, 0.55, -5.27], [x1, 1.45, -5.27], [x1, 1.45, -5.43], [x0, 0.55, -5.43]], '#d9d2c4'); alas.kotak(x0, 0, -5.35, 0.18, 0.62, 0.2, '#c9742a'); }
    // tiang pipa putih, rangka baja bersilang, dan gording
    const xs = [-6.2, -2.05, 2.1, 6.2], zs = [-4.95, 0, 4.95], yk = z => 3.35 + (4.95 - z) * 0.035; for (const x of xs) for (const z of zs) { if (z === 0 && Math.abs(x) < 6) continue; const y0 = x > -1.4 && z < 3.3 ? YP : 0.1; tiang.batang([x, y0, z], [x, yk(z), z], 0.055, 0.055, putih, 10); tiang.kotak(x, y0, z, 0.24, 0.03, 0.24, '#8f979d'); }
    for (const x of xs) { atas.batang([x, yk(5.6), 5.6], [x, yk(-5.6), -5.6], 0.045, 0.045, baja, 6); atas.batang([x, yk(5.6) + 0.42, 5.6], [x, yk(-5.6) + 0.42, -5.6], 0.045, 0.045, baja, 6); for (let i = 0; i < 14; i++) { const z = 5.6 - i * 0.8, y = yk(z), y2 = yk(z - 0.8); atas.batang([x, y + (i % 2 ? 0.42 : 0), z], [x, y2 + (i % 2 ? 0 : 0.42), z - 0.8], 0.02, 0.02, putih, 5); } }
    for (const z of [-4.95, 0, 4.95]) { const y = yk(z); atas.batang([-6.9, y, z], [6.9, y, z], 0.04, 0.04, baja, 6); for (let i = 0; i < 17; i++) { const x = -6.8 + i * 0.8; atas.batang([x, y + (i % 2 ? 0.4 : 0), z], [x + 0.8, y + (i % 2 ? 0 : 0.4), z], 0.018, 0.018, putih, 5); } }
    for (let i = 0; i < 9; i++) { const z = -5.8 + i * 1.45; atas.batang([-7.1, yk(z) + 0.46, z], [7.1, yk(z) + 0.46, z], 0.03, 0.03, '#c4cacf', 5); }
    // atap logam abu-abu lebar, sedikit miring ke depan
    langit(plafon, -7.25, 7.25, -6.15, 6.25, 0); plafon.p.forEach((v, i) => { if (i % 3 === 1) plafon.p[i] = yk(plafon.p[i + 1]) + 0.5; });
    seng.segi([[-7.3, yk(6.3) + 0.52, 6.3], [7.3, yk(6.3) + 0.52, 6.3], [7.3, yk(-6.2) + 0.52, -6.2], [-7.3, yk(-6.2) + 0.52, -6.2]], st.roofColor || '#aeb6bc', [[0, 0], [14.6, 0], [14.6, 12.5], [0, 12.5]]);
    for (const [x0, z0, x1, z1] of [[-7.3, 6.3, 7.3, 6.3], [-7.3, -6.2, 7.3, -6.2], [-7.3, 6.3, -7.3, -6.2], [7.3, 6.3, 7.3, -6.2]]) atas.batang([x0, yk(z0) + 0.49, z0], [x1, yk(z1) + 0.49, z1], 0.055, 0.055, '#8f979d', 6);
    // lampu gantung dan tiga bambu yang bersandar
    for (const [x, z] of [[-4.1, 0], [0.1, 0], [4.2, 0], [2.1, 3.2]]) { const y = yk(z); atas.batang([x, y + 0.3, z], [x, y - 0.55, z], 0.008, 0.008, '#26282d', 4); atas.tabung(x, y - 0.62, z, 0.05, 0.03, 0.08, '#e9ebee', 10); atas.gumpal(x, y - 0.68, z, 0.075, 0.085, 0.075, '#fff6d2', 10, 7); }
    for (let i = 0; i < 3; i++) { const a = i * 2.094; tiang.batang([-0.4 + Math.cos(a) * 0.5, YP, -3.9 + Math.sin(a) * 0.5], [-0.4 - Math.cos(a) * 0.08, YP + 1.75, -3.9 - Math.sin(a) * 0.08], 0.028, 0.022, i % 2 ? '#c8a85c' : '#b8964a', 7); }
    pasang(alas, R.padat, null, false); pasang(ker, R.keramik, null, false); pasang(tiang, R.padat, null, true); pasang(atas, R.padat, 'atap', true); pasang(seng, atapSeng, 'atap', true); pasang(plafon, plafonMat, 'atap', false);
    g.userData.top = 4.6; const [sx, , sz] = skala(b, 'gazebo'); g.userData.extra = xs.flatMap(x => zs.filter(z => z || Math.abs(x) > 6).map(z => ({ dx: x * sx, dz: z * sz, hw: 0.06, hd: 0.06 }))).concat([{ dx: 0, dz: -5.35 * sz, hw: 6.5 * sx, hd: 0.08 }]);
  }

  // ---------- kamar mandi dan tempat wudhu ----------
  /** Dua gedung kembar beratap pelana: `kind` 'kanan' atau 'kiri' = letak pintunya dilihat dari depan. Isinya ada di sumber/ruangan.js. */
  function kamarmandi(b, g) {
    const st = b.style || {}, W = st.wall || '#f4e9d2', T = st.trim || '#e58a2e', RC = st.roofColor || '#7d2f35', pasang = pemasang(b, g, 'kamarmandi'), Y = 0.18, HE = 3.18, s = b.kind === 'kiri' ? -1 : 1;
    const alas = new Kumpul(), muka = new Kumpul(), mukaR = new Kumpul(), atap = new Kumpul(), atapR = new Kumpul(), atapG = new Kumpul(), plafon = new Kumpul();
    alas.kotak(0, 0, 0, 7.9, Y, 9.3, '#c9c4b9', 0, '#d8d3c8'); alas.kotak(s * 4.3, 0, 3.2, 1.1, Y, 1.9, '#c9c4b9', 0, '#dedad0');
    muka.kotak(0, Y, 0, 7.6, HE - Y, 9, W, 0, null, 0.9); muka.kotak(0, Y, 0, 7.68, 0.32, 9.08, '#a99f90');
    const Dp = sisi(0, 4.5, 0), Bl = sisi(0, -4.5, Math.PI), Sp = sisi(s * 3.8, 0, s * Math.PI / 2), Sl = sisi(-s * 3.8, 0, -s * Math.PI / 2), u = -s * 3.2;
    // lubang pintu tanpa daun, dengan keramik putih yang tampak di dalamnya
    Sp.kt(muka, u, Y, 0.01, 1.36, 2.32, 0.06, '#8d7f6c', 1); Sp.kt(muka, u, Y, 0.045, 1.2, 2.24, 0.01, '#3c4044', 1); Sp.kt(muka, u, Y + 0.02, 0.052, 1.06, 1.1, 0.008, '#6f777b', 1); Sp.kt(muka, u, Y + 0.02, 0.058, 1.06, 0.28, 0.008, '#8a7f72', 1);
    // roster: dua lajur panjang di muka segitiga, satu kecil di dinding samping, dan lubang angin di sisi lain
    for (const k of [-1, 1]) { Dp.ub(atapR, k * 1.35, HE + 0.18, 0.02, 2, 0.5, 0.25); Bl.ub(atapR, k * 1.35, HE + 0.18, 0.02, 2, 0.5, 0.25); }
    Sp.ub(mukaR, s * 1.4, Y + 2.05, 0.012, 1, 0.5, 0.25); Sp.ub(mukaR, s * 3.2, Y + 2.05, 0.012, 1, 0.5, 0.25); for (const k of [-2.6, -0.9, 0.9, 2.6]) Sl.ub(mukaR, k, Y + 2.05, 0.012, 0.75, 0.5, 0.25);
    // segitiga depan dan belakang, plafon tepi abu-abu yang miring, lisplang jingga, dan atap logam bergenteng merah tua
    const ex = 4.55, ez = 5.45, m = 0.47, yr = HE + ex * m, q = 1.2;
    for (const [k, z] of [[1, 4.5], [-1, -4.5]]) atap.segi(k > 0 ? [[-3.8, HE, z], [3.8, HE, z], [0, HE + 3.8 * m, z], [0, HE + 3.8 * m, z]] : [[3.8, HE, z], [-3.8, HE, z], [0, HE + 3.8 * m, z], [0, HE + 3.8 * m, z]], W);
    for (const k of [-1, 1]) {
      const yb = yr - ex * m - 0.02, L = Math.hypot(ex, ex * m) / q; const luar = [[k * ex, yb, k * ez], [k * ex, yb, -k * ez], [0, yr, -k * ez], [0, yr, k * ez]]; atapG.segi(luar, RC, [[0, 0], [ez * 2 / q, 0], [ez * 2 / q, L], [0, L]]);
      plafon.segi([[k * ex, yb - 0.05, -k * ez], [k * ex, yb - 0.05, k * ez], [0, yr - 0.05, k * ez], [0, yr - 0.05, -k * ez]], '#ffffff'); atap.kotak(k * (ex + 0.02), yb - 0.17, 0, 0.07, 0.24, ez * 2, T);
      for (const z of [-ez, ez]) { atap.segi(z > 0 ? (k > 0 ? [[0, yr - 0.24, z + 0.03], [k * ex, yb - 0.2, z + 0.03], [k * ex, yb + 0.05, z + 0.03], [0, yr + 0.03, z + 0.03]] : [[k * ex, yb - 0.2, z + 0.03], [0, yr - 0.24, z + 0.03], [0, yr + 0.03, z + 0.03], [k * ex, yb + 0.05, z + 0.03]]) : (k > 0 ? [[k * ex, yb - 0.2, z - 0.03], [0, yr - 0.24, z - 0.03], [0, yr + 0.03, z - 0.03], [k * ex, yb + 0.05, z - 0.03]] : [[0, yr - 0.24, z - 0.03], [k * ex, yb - 0.2, z - 0.03], [k * ex, yb + 0.05, z - 0.03], [0, yr + 0.03, z - 0.03]]), T); }
    }
    for (let i = 0; i < 18; i++) atap.kotak(0, yr - 0.05, -ez + 0.3 + i * 0.606, 0.34, 0.13, 0.59, i % 2 ? RC : campur(RC, '#000000', 0.12));
    pasang(alas, R.padat, null, false, true); pasang(muka, R.dinding, 'muka', true, true); pasang(mukaR, R.roster, 'muka', false, true); pasang(plafon, plafonMat, 'atap', false, true); pasang(atap, R.dinding, 'atap', true, true); pasang(atapR, R.roster, 'atap', false, true); pasang(atapG, R.genteng, 'atap', true, true);
    g.userData.top = yr + 0.7;
  }

  // ---------- perabot dan aset di sekitarnya ----------
  const sederhana = buat => (b, g) => { const K = new Kumpul(), st = b.style || {}, top = buat(K, b, st, g); K.jadi(R.padat, g, true); g.userData.top = top || b.h + 0.6; };
  /* Sepeda motor: matic berpijakan rata (`kind: 'matic'`) atau bebek. Rancangan sendiri, tanpa merek. Muka motor ke arah +z; ukuran dasar 0,75 x 1,9 x 1,1 m.
     `style.wall` warna bodi, `style.trim` warna lis. Letak jok, setang, dan pijakan sama untuk keduanya, supaya pas dengan sikap pengendara di tokoh.js. */
  const cat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#4a4a4a', emissive: '#121314' });
  /** Kulit halus lewat beberapa penampang. Tiap penampang: [z, y, lebar, tebal, warna?]; tebalnya tegak lurus arah jalur, sudutnya membulat menurut `e`. */
  function kulit(K, kasar, warna, e, x0, M) {
    // penampang antara dihaluskan dengan lengkung, supaya bodinya tidak bersegi-segi
    const jalur = []; for (let i = 0; i < kasar.length; i++) { jalur.push(kasar[i]); if (i === kasar.length - 1 || kasar.length < 3) continue; const a = kasar[Math.max(0, i - 1)], d = kasar[i + 1], f = kasar[Math.min(kasar.length - 1, i + 2)], q = kasar[i]; for (const t of [1 / 3, 2 / 3]) jalur.push([0, 1, 2, 3].map(k => { const v = 0.5 * (2 * q[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * q[k] + 4 * d[k] - f[k]) * t * t + (3 * q[k] - a[k] - 3 * d[k] + f[k]) * t * t * t); return k > 1 ? Math.max(v, Math.min(q[k], d[k])) : v; })); }
    const m = M || 16, N = jalur.length, V = [], c = new THREE.Color(), b = K.p.length / 3, W = m + 1;
    jalur.forEach(([z, y, w, h], i) => {
      const p = jalur[Math.max(0, i - 1)], q = jalur[Math.min(N - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nz = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
      for (let j = 0; j <= m; j++) { const t = j / m * PUTAR, C = Math.cos(t), S = Math.sin(t), u = Math.sign(C) * Math.pow(Math.abs(C), 2 / (e || 2.6)) * w / 2, v = Math.sign(S) * Math.pow(Math.abs(S), 2 / (e || 2.6)) * h / 2; V.push([(x0 || 0) + u, y + ny * v, z + nz * v]); }
    });
    const at = (i, j) => V[i * W + (j + m) % m], kali = (a, d) => [a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]], kurang = (a, d) => [a[0] - d[0], a[1] - d[1], a[2] - d[2]];
    const taruh = (p, n, w) => { const l = Math.hypot(...n) || 1, k = 0.9 + 0.1 * (n[1] / l * 0.5 + 0.5); c.set(w); K.p.push(p[0], p[1] - K.y0, p[2]); K.n.push(n[0] / l, n[1] / l, n[2] / l); K.c.push(c.r * k, c.g * k, c.b * k); K.u.push(0, 0); };
    for (let i = 0; i < N; i++) for (let j = 0; j <= m; j++) taruh(at(i, j), kali(kurang(at(i, j + 1), at(i, j - 1)), kurang(at(Math.min(N - 1, i + 1), j), at(Math.max(0, i - 1), j))).map(v => -v), jalur[i][4] || warna);
    // arah muka segitiga mengikuti arah keluar kulitnya
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < m; j++) { const a = b + i * W + j, d = a + W; K.i.push(a, d, a + 1, a + 1, d, d + 1); }
    for (const [i, s] of [[0, 1], [N - 1, -1]]) { const [z, y] = jalur[i], r = jalur[i ? N - 2 : 1], t = [0, y - r[1], z - r[0]], o = K.p.length / 3; taruh([x0 || 0, y, z], t, jalur[i][4] || warna); for (let j = 0; j <= m; j++) taruh(at(i, j), t, jalur[i][4] || warna); for (let j = 0; j < m; j++) if (s > 0) K.i.push(o, o + 1 + j, o + 2 + j); else K.i.push(o, o + 2 + j, o + 1 + j); }
  }
  /** Cincin bulat halus (ban, pelek) dengan sumbu x. */
  function cincin(K, x, y, z, r, t, warna, n, e) {
    const N = n || 28, m = 8, b = K.p.length / 3, c = new THREE.Color(warna); for (let i = 0; i <= N; i++) for (let j = 0; j <= m; j++) { const a = i / N * PUTAR, q = j / m * PUTAR, u = Math.cos(q), v = Math.sin(q), R = r + u * t, k = 0.86 + 0.14 * Math.sin(a) * u; K.p.push(x + v * t * (e || 1), y - K.y0 + Math.sin(a) * R, z + Math.cos(a) * R); K.n.push(v, Math.sin(a) * u, Math.cos(a) * u); K.c.push(c.r * k, c.g * k, c.b * k); K.u.push(0, 0); }
    for (let i = 0; i < N; i++) for (let j = 0; j < m; j++) { const p = b + i * (m + 1) + j, q = p + m + 1; K.i.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  /** Roda: ban, pelek, cakram, dan jari-jari (`palang` = pelek palang, selain itu jari-jari kawat). */
  function roda(K, z, r, t, pelek, palang) {
    const p = Math.PI * 2, k = '#17181a'; cincin(K, 0, r, z, r - t, t, k, 32, palang ? 1.15 : 1); cincin(K, 0, r, z, r - t * 2 + 0.004, 0.013, pelek, 28, 2.2); K.batang([-0.075, r, z], [0.075, r, z], 0.035, 0.035, '#55595e', 10);
    const R0 = r - t * 2 + 0.004; for (let i = 0; i < (palang || 12); i++) { const a = i / (palang || 12) * p + 0.3, q = a + (palang ? 0.16 : 0); K.batang([palang ? 0 : (i % 2 ? 0.03 : -0.03), r + Math.sin(a) * 0.03, z + Math.cos(a) * 0.03], [0, r + Math.sin(q) * R0, z + Math.cos(q) * R0], palang ? 0.017 : 0.0035, palang ? 0.013 : 0.0035, pelek, palang ? 6 : 3); }
  }
  /** Setang, kaca spion, dan tuas rem; pegangannya di x ±0,3, y 1,02, z 0,3. */
  function setang(K) {
    const k = '#1a1b1e'; for (const s of [-1, 1]) {
      K.batang([s * 0.06, 0.99, 0.35], [s * 0.24, 1.02, 0.32], 0.012, 0.012, '#3a3d41', 7); K.batang([s * 0.23, 1.02, 0.322], [s * 0.36, 1.02, 0.295], 0.019, 0.019, k, 9); K.gumpal(s * 0.365, 1.02, 0.294, 0.014, 0.022, 0.022, '#8d9399', 8, 6); K.gumpal(s * 0.21, 1.022, 0.335, 0.035, 0.026, 0.03, k, 8, 6); K.batang([s * 0.2, 1.015, 0.36], [s * 0.33, 1.0, 0.345], 0.006, 0.005, '#a9afb5', 5);
      K.batang([s * 0.19, 1.03, 0.34], [s * 0.25, 1.17, 0.36], 0.007, 0.006, k, 6); K.gumpal(s * 0.285, 1.19, 0.362, 0.062, 0.036, 0.018, k, 12, 8); K.gumpal(s * 0.285, 1.19, 0.351, 0.053, 0.029, 0.012, '#a9c0cc', 12, 8);
    }
  }
  function matic(K, H, c, t) {
    const k = '#1b1c1f', ab = '#4a4e53', terang = '#eef6fb';
    for (const z of [-0.63, 0.63]) roda(H, z, 0.285, 0.052, '#aeb4ba', 5);
    // rangka bawah, mesin, saringan udara, dan knalpot
    kulit(H, [[-0.72, 0.3, 0.09, 0.13], [-0.5, 0.31, 0.12, 0.2], [-0.2, 0.31, 0.13, 0.2], [-0.05, 0.3, 0.1, 0.12]], ab, 3, -0.135); kulit(H, [[-0.62, 0.44, 0.08, 0.1], [-0.42, 0.46, 0.11, 0.15], [-0.22, 0.45, 0.09, 0.12]], k, 3, -0.15); H.gumpal(0.03, 0.31, -0.16, 0.13, 0.12, 0.16, '#5c6167', 12, 8);
    H.batang([0.08, 0.22, -0.1], [0.15, 0.24, -0.34], 0.018, 0.022, '#6b7076', 8); kulit(H, [[-0.32, 0.27, 0.05, 0.06], [-0.4, 0.29, 0.1, 0.13], [-0.74, 0.37, 0.115, 0.15], [-0.86, 0.4, 0.09, 0.11]], k, 2.3, 0.165); H.gumpal(0.165, 0.405, -0.865, 0.032, 0.036, 0.012, '#9aa0a6', 10, 6); kulit(H, [[-0.46, 0.335, 0.02, 0.09], [-0.72, 0.4, 0.02, 0.1]], '#8f959b', 3, 0.226);
    H.batang([0.1, 0.33, -0.62], [0.11, 0.62, -0.5], 0.02, 0.02, '#c9cdd1', 8);
    // bodi belakang: meruncing ke atas, dengan lis gelap di bawahnya
    kulit(K, [[0.05, 0.47, 0.2, 0.3], [-0.04, 0.5, 0.27, 0.36], [-0.2, 0.555, 0.315, 0.34], [-0.42, 0.62, 0.32, 0.27], [-0.62, 0.68, 0.27, 0.2], [-0.8, 0.735, 0.18, 0.13], [-0.95, 0.79, 0.07, 0.05]], c, 2.9, 0, 20);
    for (const s of [-1, 1]) { kulit(K, [[0.02, 0.36, 0.05, 0.08], [-0.2, 0.42, 0.05, 0.13], [-0.45, 0.51, 0.05, 0.11], [-0.7, 0.62, 0.04, 0.05]], t, 2.6, s * 0.135); kulit(K, [[-0.12, 0.6, 0.012, 0.03], [-0.36, 0.655, 0.014, 0.045], [-0.62, 0.7, 0.012, 0.02]], campur(c, '#000000', 0.22), 2.4, s * 0.158); }
    // jok bertingkat, pegangan, lampu belakang, dan spatbor
    kulit(H, [[0.05, 0.665, 0.12, 0.04], [-0.02, 0.695, 0.2, 0.085], [-0.18, 0.725, 0.27, 0.1], [-0.36, 0.755, 0.28, 0.1], [-0.5, 0.8, 0.25, 0.1], [-0.68, 0.825, 0.2, 0.085], [-0.78, 0.825, 0.12, 0.04]], '#202125', 3.2, 0, 18);
    for (const s of [-1, 1]) H.batang([s * 0.1, 0.79, -0.62], [s * 0.085, 0.86, -0.88], 0.014, 0.014, k, 7); H.batang([-0.085, 0.86, -0.88], [0.085, 0.86, -0.88], 0.014, 0.014, k, 7);
    kulit(H, [[-0.86, 0.745, 0.17, 0.05], [-0.93, 0.76, 0.13, 0.05], [-0.965, 0.775, 0.06, 0.025]], '#d3262b', 2.6); kulit(H, [[-0.8, 0.66, 0.12, 0.04], [-0.92, 0.58, 0.11, 0.025], [-0.99, 0.45, 0.09, 0.02]], k, 3); H.kotak(0, 0.5, -0.985, 0.16, 0.07, 0.008, '#26282b', 0, null, 1);
    // pijakan kaki rata
    kulit(H, [[0.42, 0.235, 0.3, 0.05], [0.2, 0.235, 0.34, 0.055], [0.0, 0.245, 0.3, 0.06], [-0.08, 0.27, 0.22, 0.06]], '#25272a', 5); for (const s of [-1, 1]) { kulit(K, [[0.44, 0.27, 0.05, 0.1], [0.2, 0.215, 0.05, 0.085], [-0.02, 0.25, 0.05, 0.12], [-0.12, 0.33, 0.04, 0.1]], c, 2.8, s * 0.165); for (let i = 0; i < 3; i++) H.kotak(s * (0.05 + i * 0.045), 0.262, 0.18, 0.018, 0.006, 0.28, '#3b3e42', 0, null, 1); }
    // tameng depan: sisi dalam gelap, sisi luar berwarna dengan dagu lancip
    kulit(H, [[0.42, 0.24, 0.2, 0.08], [0.405, 0.45, 0.3, 0.09], [0.36, 0.7, 0.33, 0.1], [0.32, 0.88, 0.22, 0.09]], '#25272a', 3.2, 0, 18);
    kulit(K, [[0.5, 0.27, 0.09, 0.07], [0.51, 0.39, 0.23, 0.12], [0.5, 0.54, 0.36, 0.15], [0.455, 0.69, 0.43, 0.15], [0.4, 0.82, 0.35, 0.13], [0.36, 0.93, 0.19, 0.08]], c, 2.5, 0, 22);
    // muka: panel gelap di tengah, dua lampu serong, dan lampu siang di bawahnya
    kulit(H, [[0.568, 0.4, 0.05, 0.03], [0.572, 0.52, 0.11, 0.04], [0.54, 0.66, 0.15, 0.04], [0.48, 0.8, 0.09, 0.03]], t, 2.6);
    for (const s of [-1, 1]) { H.batang([s * 0.05, 0.6, 0.578], [s * 0.185, 0.715, 0.485], 0.03, 0.018, k, 8); H.batang([s * 0.055, 0.608, 0.592], [s * 0.176, 0.71, 0.503], 0.019, 0.01, terang, 8); H.batang([s * 0.1, 0.5, 0.56], [s * 0.15, 0.6, 0.53], 0.007, 0.007, '#f3a53a', 6); }
    H.batang([0, 0.84, 0.375], [0, 0.99, 0.345], 0.05, 0.045, k, 10);
    // batok setang, spatbor depan, dan garpu
    kulit(K, [[0.43, 0.955, 0.14, 0.05], [0.4, 0.985, 0.24, 0.075], [0.35, 1.0, 0.26, 0.07], [0.3, 0.995, 0.18, 0.04]], c, 2.6, 0, 18); kulit(H, [[0.335, 1.028, 0.15, 0.03], [0.285, 1.01, 0.15, 0.04]], '#17181b', 3); H.kotak(0, 1.028, 0.315, 0.1, 0.018, 0.04, '#7fa3b3', 0, null, 1);
    kulit(K, [[0.44, 0.5, 0.11, 0.03], [0.49, 0.565, 0.125, 0.035], [0.57, 0.612, 0.13, 0.04], [0.7, 0.605, 0.12, 0.035], [0.82, 0.53, 0.09, 0.028], [0.9, 0.42, 0.04, 0.02]], c, 2.6);
    for (const s of [-1, 1]) { H.batang([s * 0.075, 0.285, 0.63], [s * 0.065, 0.62, 0.5], 0.019, 0.021, k, 8); } H.batang([0.082, 0.285, 0.63], [0.088, 0.285, 0.63], 0.095, 0.095, '#a4aab0', 16);
    H.batang([-0.12, 0.2, -0.06], [-0.27, 0.01, -0.02], 0.011, 0.011, '#6f757b', 6); setang(H);
  }
  function bebek(K, H, c, t) {
    const k = '#1b1c1f', ab = '#6a6f75', perak = '#b4babf';
    for (const z of [-0.62, 0.62]) roda(H, z, 0.295, 0.036, perak, 0);
    // rangka, mesin rebah bersirip, rantai, dan knalpot panjang
    H.batang([0, 0.74, 0.34], [0, 0.44, 0.02], 0.045, 0.045, k, 9); H.gumpal(0, 0.33, 0.0, 0.12, 0.115, 0.15, ab, 14, 9); H.gumpal(0.1, 0.325, -0.02, 0.045, 0.095, 0.1, perak, 12, 8); H.gumpal(-0.1, 0.325, -0.02, 0.045, 0.09, 0.1, '#4d5156', 12, 8);
    H.batang([0, 0.345, 0.08], [0, 0.4, 0.25], 0.06, 0.06, ab, 10); for (let i = 0; i < 6; i++) { const u = i / 5; H.batang([0, 0.355 + u * 0.035, 0.11 + u * 0.11], [0, 0.3585 + u * 0.035, 0.121 + u * 0.11], 0.077, 0.077, perak, 12); }
    kulit(H, [[-0.02, 0.33, 0.02, 0.09], [-0.62, 0.295, 0.02, 0.1]], k, 4, -0.115); H.batang([0.09, 0.27, 0.2], [0.13, 0.2, 0.02], 0.016, 0.016, perak, 8); H.batang([0.13, 0.2, 0.02], [0.145, 0.225, -0.32], 0.017, 0.02, perak, 8); kulit(H, [[-0.28, 0.22, 0.045, 0.05], [-0.4, 0.245, 0.08, 0.09], [-0.86, 0.36, 0.095, 0.105], [-0.92, 0.375, 0.06, 0.07]], k, 2.1, 0.155); kulit(H, [[-0.44, 0.27, 0.014, 0.06], [-0.76, 0.35, 0.014, 0.07]], perak, 3, 0.204);
    for (const s of [-1, 1]) { H.batang([s * 0.09, 0.32, -0.6], [s * 0.105, 0.62, -0.46], 0.014, 0.014, perak, 7); H.batang([s * 0.093, 0.36, -0.582], [s * 0.102, 0.55, -0.493], 0.027, 0.024, t, 9); H.batang([s * 0.06, 0.24, 0.12], [s * 0.24, 0.265, 0.13], 0.011, 0.011, perak, 6); H.batang([s * 0.15, 0.27, 0.13], [s * 0.25, 0.27, 0.13], 0.02, 0.02, k, 8); }
    // bodi: punggung tengah yang rendah, sayap belakang meruncing, dan lis
    kulit(K, [[0.36, 0.72, 0.12, 0.13], [0.24, 0.6, 0.13, 0.15], [0.1, 0.52, 0.15, 0.17], [-0.06, 0.52, 0.2, 0.2], [-0.24, 0.57, 0.27, 0.22], [-0.46, 0.63, 0.27, 0.19], [-0.68, 0.7, 0.2, 0.14], [-0.86, 0.765, 0.1, 0.07]], c, 2.7, 0, 18);
    for (const s of [-1, 1]) { kulit(K, [[-0.08, 0.5, 0.012, 0.03], [-0.28, 0.555, 0.014, 0.075], [-0.5, 0.635, 0.014, 0.065], [-0.74, 0.725, 0.012, 0.015]], t, 2.4, s * 0.137); kulit(K, [[-0.02, 0.4, 0.03, 0.06], [-0.2, 0.44, 0.035, 0.1], [-0.42, 0.52, 0.03, 0.07]], campur(c, '#ffffff', 0.08), 2.5, s * 0.115); }
    // tameng kaki: dua sayap di kiri dan kanan, terbuka di tengah
    for (const s of [-1, 1]) { kulit(K, [[0.33, 0.3, 0.05, 0.03], [0.39, 0.42, 0.13, 0.04], [0.42, 0.58, 0.16, 0.05], [0.415, 0.72, 0.14, 0.055], [0.38, 0.82, 0.08, 0.04]], c, 2.5, s * 0.145, 14); kulit(K, [[0.424, 0.42, 0.03, 0.012], [0.452, 0.58, 0.05, 0.012], [0.449, 0.72, 0.03, 0.012]], t, 2.5, s * 0.165, 10); H.batang([s * 0.2, 0.655, 0.44], [s * 0.15, 0.735, 0.445], 0.018, 0.012, '#f3a53a', 8); }
    kulit(K, [[0.44, 0.56, 0.1, 0.05], [0.445, 0.68, 0.17, 0.07], [0.42, 0.8, 0.16, 0.08], [0.38, 0.9, 0.1, 0.06]], c, 2.5); kulit(H, [[0.474, 0.63, 0.07, 0.012], [0.476, 0.7, 0.1, 0.014], [0.462, 0.77, 0.07, 0.012]], k, 3);
    H.batang([0, 0.84, 0.37], [0, 0.99, 0.35], 0.045, 0.045, k, 10);
    // batok lampu bulat telur menyatu dengan setang
    kulit(K, [[0.49, 0.965, 0.13, 0.1], [0.44, 0.985, 0.22, 0.14], [0.36, 1.005, 0.24, 0.11], [0.29, 1.01, 0.15, 0.05]], c, 2.4, 0, 18); H.gumpal(0, 0.965, 0.482, 0.075, 0.05, 0.03, '#f4f8fa', 14, 9); kulit(H, [[0.35, 1.062, 0.15, 0.02], [0.29, 1.036, 0.14, 0.03]], '#101113', 3); H.gumpal(0, 1.058, 0.315, 0.045, 0.008, 0.03, '#dfe4e6', 12, 5);
    // jok, begel, lampu belakang, spatbor, dan garpu
    kulit(H, [[0.02, 0.655, 0.13, 0.04], [-0.06, 0.695, 0.2, 0.08], [-0.24, 0.725, 0.25, 0.095], [-0.44, 0.76, 0.25, 0.1], [-0.64, 0.79, 0.2, 0.085], [-0.76, 0.795, 0.12, 0.04]], '#202125', 3.2, 0, 18); for (const s of [-1, 1]) H.batang([s * 0.12, 0.7, -0.52], [s * 0.09, 0.81, -0.86], 0.012, 0.012, perak, 7); H.batang([-0.09, 0.81, -0.86], [0.09, 0.81, -0.86], 0.012, 0.012, perak, 7);
    kulit(H, [[-0.8, 0.72, 0.14, 0.08], [-0.88, 0.725, 0.11, 0.075], [-0.915, 0.73, 0.05, 0.04]], '#d3262b', 2.5); kulit(H, [[-0.66, 0.62, 0.12, 0.03], [-0.84, 0.59, 0.12, 0.025], [-0.95, 0.47, 0.1, 0.02], [-0.98, 0.4, 0.09, 0.016]], k, 3); H.kotak(0, 0.5, -0.965, 0.16, 0.07, 0.008, '#26282b', 0, null, 1);
    kulit(K, [[0.33, 0.42, 0.08, 0.025], [0.42, 0.55, 0.1, 0.03], [0.55, 0.62, 0.11, 0.032], [0.7, 0.615, 0.1, 0.03], [0.84, 0.52, 0.08, 0.024], [0.9, 0.43, 0.05, 0.018]], c, 2.6); for (const s of [-1, 1]) H.batang([s * 0.07, 0.295, 0.62], [s * 0.065, 0.72, 0.42], 0.018, 0.022, perak, 8); H.batang([0.08, 0.295, 0.62], [0.086, 0.295, 0.62], 0.09, 0.09, '#a4aab0', 16);
    H.batang([-0.1, 0.24, 0.0], [-0.26, 0.01, 0.04], 0.011, 0.011, perak, 6); setang(H);
  }
  const motor = (b, g) => {
    const st = b.style || {}, m = b.kind === 'matic', c = st.wall || (m ? '#f2f3f3' : '#17181b'), t = st.trim || (m ? '#1d1f22' : '#c4161c'), K = new Kumpul(), H = new Kumpul(); (m ? matic : bebek)(K, H, c, t);
    for (const [k, bahan] of [[K, cat], [H, R.padat]]) k.jadi(bahan, g, true).scale.set(b.w / 0.75, b.h / 1.1, b.d / 1.9); g.userData.top = b.h + 0.5;
  };
  /** Gerobak makanan putih beroda hitam. */
  const gerobak = sederhana((K, b, st) => {
    const c = st.wall || '#f4f4f1', w = b.w, d = b.d, h = b.h, y0 = 0.32, y1 = h * 0.5, dk = campur(c, '#8f979d', 0.35); K.kotak(0, y0, 0, w, y1 - y0, d, c, 0, null, 0.9); K.kotak(0, y1, 0, w + 0.08, 0.04, d + 0.08, '#d5d9da'); K.kotak(0, y0 + 0.08, d / 2 + 0.004, w * 0.9, y1 - y0 - 0.16, 0.012, dk, 0, null, 1);
    for (const s of [-1, 1]) for (const t of [-1, 1]) K.batang([s * (w / 2 - 0.03), y1, t * (d / 2 - 0.03)], [s * (w / 2 - 0.03), h - 0.1, t * (d / 2 - 0.03)], 0.018, 0.018, '#c9ced1', 6);
    K.kotak(0, y1 + 0.04, d / 2 - 0.02, w - 0.1, h * 0.22, 0.012, '#cfe3e9', 0, null, 1); K.kotak(0, y1 + 0.3, 0, w - 0.08, 0.02, d - 0.08, '#e6eaeb'); K.kotak(0, h - 0.1, 0, w + 0.24, 0.05, d + 0.3, c); K.kotak(0, h - 0.17, d / 2 + 0.15, w + 0.24, 0.12, 0.02, '#e58a2e');
    for (const s of [-1, 1]) { gelang(K, s * (w / 2 + 0.05), 0.28, -d * 0.12, 0.25, 0.03, '#17181b'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; K.batang([s * (w / 2 + 0.05), 0.28 - Math.sin(a) * 0.24, -d * 0.12 - Math.cos(a) * 0.24], [s * (w / 2 + 0.05), 0.28 + Math.sin(a) * 0.24, -d * 0.12 + Math.cos(a) * 0.24], 0.009, 0.009, '#6a7076', 4); } K.batang([s * w * 0.34, y1 - 0.12, -d / 2], [s * w * 0.34, y1 - 0.06, -d / 2 - 0.4], 0.02, 0.02, '#8f979d', 6); K.kotak(s * w * 0.4, 0, d * 0.36, 0.05, y0, 0.05, '#8f979d'); }
    K.tabung(-w * 0.22, y1 + 0.04, -0.02, 0.13, 0.15, 0.16, '#b9c0c6', 16); K.tabung(w * 0.2, y1 + 0.04, 0, 0.09, 0.1, 0.13, '#d8a23a', 14); return h + 0.4;
  });
  /** Rak sepatu besi putih bersusun, berisi sandal dan sepatu. */
  const raksepatu = sederhana((K, b, st) => {
    const c = st.wall || '#eceeee', w = b.w, d = b.d, h = b.h, r = acak(b.id), n = Math.max(2, Math.round(h / 0.3)), wr = ['#26262a', '#4a4a4c', '#2f5fae', '#8a4a3a', '#d8cdb4', '#b0362a', '#e9ebee', '#3f6b4a'];
    for (const s of [-1, 1]) for (const t of [-1, 1]) K.batang([s * (w / 2 - 0.02), 0, t * (d / 2 - 0.02)], [s * (w / 2 - 0.02), h, t * (d / 2 - 0.02)], 0.014, 0.014, c, 6);
    for (let i = 0; i < n; i++) { const y = 0.1 + i * (h - 0.14) / (n - 1); for (let k = 0; k < 5; k++) { const z = -d / 2 + 0.03 + k * (d - 0.06) / 4; K.batang([-w / 2 + 0.02, y, z], [w / 2 - 0.02, y, z], 0.008, 0.008, c, 5); } if (i === n - 1 && n > 2) continue;
      for (let x = -w / 2 + 0.12; x < w / 2 - 0.1; x += 0.26) if (r() < 0.72) { const q = wr[Math.floor(r() * wr.length)], sp = r() < 0.4; for (const s of [-1, 1]) { K.gumpal(x + s * 0.05, y + 0.035, 0.05, 0.042, 0.028, 0.07, q, 7, 4); K.gumpal(x + s * 0.05, y + (sp ? 0.055 : 0.03), -0.05, 0.038, sp ? 0.05 : 0.022, 0.055, q, 7, 4); } } }
    return h + 0.5;
  });
  /** Jemuran besi putih beroda dengan handuk dan sarung. */
  const jemuran = sederhana((K, b, st) => {
    const c = st.wall || '#eef0f0', w = b.w, d = b.d, h = b.h, r = acak(b.id), wr = ['#3f7fb5', '#d9a441', '#7a4c8c', '#e9e4d6', '#2f8a6a', '#b5503f', '#8fa7b8'];
    for (const s of [-1, 1]) { const x = s * (w / 2 - 0.02); for (const t of [-1, 1]) { K.batang([x, 0.06, t * (d / 2 - 0.02)], [x, h, t * d * 0.32], 0.014, 0.014, c, 6); K.gumpal(x, 0.04, t * (d / 2 - 0.02), 0.03, 0.04, 0.04, '#2b2f34', 8, 5); } K.batang([x, 0.2, -d / 2 + 0.03], [x, 0.2, d / 2 - 0.03], 0.012, 0.012, c, 5); K.batang([x, h, -d * 0.32], [x, h, d * 0.32], 0.014, 0.014, c, 6); }
    for (let k = 0; k < 4; k++) { const z = -d * 0.3 + k * d * 0.2; K.batang([-w / 2 + 0.02, h, z], [w / 2 - 0.02, h, z], 0.009, 0.009, c, 5); let x = -w / 2 + 0.12; while (x < w / 2 - 0.3) { const p = 0.24 + r() * 0.3; if (r() < 0.62 && x + p < w / 2 - 0.05) { const t = h * (0.36 + r() * 0.26), q = wr[Math.floor(r() * wr.length)]; K.kotak(x + p / 2, h - t, z + 0.012, p, t, 0.014, q, 0, null, 0.94); K.kotak(x + p / 2, h - t * 0.75, z + 0.021, p, t * 0.07, 0.004, campur(q, '#ffffff', 0.55), 0, null, 1); } x += p + 0.05; } }
    return h + 0.5;
  });
  /** Toren air di atas dudukan beton. */
  const toren = sederhana((K, b, st) => {
    const c = st.wall || '#c0392b', r = Math.min(b.w, b.d) / 2, h = b.h, y = 0.5; K.kotak(0, 0, 0, b.w, y, b.d, '#a9a8a4', 0, '#bdbcb7'); K.tabung(0, y, 0, r * 0.9, r * 0.92, h - y - 0.35, c, 26); for (let i = 1; i < 6; i++) K.tabung(0, y + i * (h - y - 0.4) / 6, 0, r * 0.945, r * 0.945, 0.05, campur(c, '#ffffff', 0.12), 26);
    K.tabung(0, h - 0.35, 0, r * 0.92, r * 0.4, 0.25, campur(c, '#ffffff', 0.08), 26); K.tabung(0, h - 0.12, 0, r * 0.36, r * 0.34, 0.12, campur(c, '#000000', 0.18), 20); K.batang([r * 0.9, y + 0.15, 0], [r * 1.12, y + 0.15, 0], 0.03, 0.03, '#e9ebee', 7); K.batang([r * 1.12, y + 0.15, 0], [r * 1.12, 0, 0], 0.03, 0.03, '#e9ebee', 7); return h + 0.6;
  });
  /** Pagar tembok krem berisi roster cokelat, dengan tiang di ujungnya. */
  function pagarroster(b, g) {
    const K = new Kumpul(), Q = new Kumpul(), st = b.style || {}, c = st.wall || '#f4e9d2', t = st.trim || '#a5683f', w = b.w, h = b.h, n = Math.max(1, Math.round(w / 1.3)), p = (w - 0.36) / n;
    K.kotak(0, 0, 0, w, h * 0.2, 0.2, campur(c, '#8f877a', 0.35)); K.kotak(0, h * 0.2, 0, w, h * 0.66, 0.14, c); K.kotak(0, h * 0.86, 0, w, 0.08, 0.26, t); for (const s of [-1, 1]) { K.kotak(s * (w / 2 - 0.16), 0, 0, 0.32, h, 0.32, st.pilar || '#e58a2e'); K.kotak(s * (w / 2 - 0.16), h, 0, 0.42, 0.09, 0.42, c); }
    for (let i = 0; i < n; i++) for (const a of [0, Math.PI]) ubin(Q, -w / 2 + 0.18 + p * (i + 0.5), h * 0.28, a ? -0.076 : 0.076, Math.max(0.25, Math.round((p - 0.3) / 0.25) * 0.25), 0.5 * h / 1.2, a, 0.25);
    K.jadi(R.padat, g, true); Q.jadi(R.roster, g, false); g.userData.top = h + 0.5;
  }

  /** Lantai yang lebih tinggi dari tanah pada gedung yang tidak punya denah bagian dalam: [x0, x1, z0, z1, tinggi] dalam koordinat gedung. */
  const ALAS = { gazebo: [[-6.5, 6.5, -5.5, 5.5, 0.1], [-1.4, 6.45, -5.1, 3.3, 0.42]] };
  /** Daerah beratap: saat pemain ada di sini, atapnya memudar supaya tokohnya tetap terlihat. */
  const TEDUH = { ghozaly: [-15, 15, F - 0.3, 5.9], gazebo: [-6.9, 6.9, -5.4, 5.9] };
  const jenis = b => (b.type === 'gazebo' ? (b.kind === 'besar' ? 'gazebo' : null) : b.type === 'ghozaly' ? 'ghozaly' : null);
  return {
    BUILD: { pos: (b, g) => root.POS_SECURITY.luar(b, g, { THREE, Kumpul, R, sisi, atapSeng, langit, plafonMat, campur, gelang }), ghozaly, kamarmandi, motor, gerobak, raksepatu, jemuran, toren, pagarroster }, gazeboBesar,
    alas(b) { const k = jenis(b); if (!k || !ALAS[k]) return null; const [sx, , sz] = skala(b, k); return ALAS[k].map(a => [a[0] * sx, a[1] * sx, a[2] * sz, a[3] * sz, a[4]]); },
    teduh(b) { const k = jenis(b); if (!k) return null; const [sx, , sz] = skala(b, k), t = TEDUH[k]; return [t[0] * sx, t[1] * sx, t[2] * sz, t[3] * sz]; }
  };
};
})(typeof window !== 'undefined' ? window : globalThis);
