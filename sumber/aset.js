/* Masjid dan aset taman SantriQuest - NURUL HAYAH 4, dibuat dari video pengelola (26 Des 2026).
   window.buatAset(THREE, ringan) memberi pembuat untuk BUILD di template.html. Setiap aset adalah benda sendiri di peta,
   jadi di Mode Edit bisa dipilih, digeser, diputar, diubah ukuran dan warnanya, disalin, atau dihapus. */
(function (root) {
'use strict';

/** Pita lengkung runcing khas masjid ini: mendatar di kedua ujung, meruncing di tengah. Bila `o.isi` diisi, bidang di atasnya ditutup roster bintang sampai tinggi `o.atas`. */
root.gapuraRuncing = function (K, pola, x, y, z, a, o) {
  const s = Math.sin(a), c = Math.cos(a), P = (u, v, n) => [x + u * c + n * s, y + v, z - u * s + n * c], t = o.tebal, d = o.dalam / 2;
  const g = [[-o.w, o.bawah], [-o.w + o.datar, o.bawah], [0, o.puncak], [o.w - o.datar, o.bawah], [o.w, o.bawah]];
  for (let i = 0; i < 4; i++) {
    const [u0, v0] = g[i], [u1, v1] = g[i + 1];
    K.segi([P(u0, v0, d), P(u1, v1, d), P(u1, v1 + t, d), P(u0, v0 + t, d)], o.warna);
    K.segi([P(u1, v1, -d), P(u0, v0, -d), P(u0, v0 + t, -d), P(u1, v1 + t, -d)], o.warna);
    K.segi([P(u0, v0 + t, d), P(u1, v1 + t, d), P(u1, v1 + t, -d), P(u0, v0 + t, -d)], o.warna);
    K.segi([P(u0, v0, -d), P(u1, v1, -d), P(u1, v1, d), P(u0, v0, d)], o.gelap || '#b9792a');
    if (o.isi) for (const m of [d - 0.05, -d + 0.05]) { const q = [P(u0, v0 + t, m), P(u1, v1 + t, m), P(u1, o.atas, m), P(u0, o.atas, m)], f = 1.7, w = [[u0 * f, (v0 + t) * f], [u1 * f, (v1 + t) * f], [u1 * f, o.atas * f], [u0 * f, o.atas * f]]; if (m > 0) pola.segi(q, o.isi, w); else pola.segi([q[1], q[0], q[3], q[2]], o.isi, [w[1], w[0], w[3], w[2]]); }
  }
};

root.buatAset = function (THREE, ringan) {
  const Kumpul = root.buatKumpul(THREE), R = root.gambarBersama(THREE), acak = root.acakTetap, C1 = new THREE.Color(), C2 = new THREE.Color();
  const campur = (a, b, t) => '#' + C1.set(a).lerp(C2.set(b), t).getHexString();

  // ---------- masjid ----------
  /** Ukuran dasar 20 x 22,4 m (ruang salat 20 x 20 m dan mihrab di belakang); ukuran lain cukup diregangkan supaya tetap pas dengan bagian dalamnya. */
  function masjid(b, g) {
    const st = b.style || {}, W = st.wall || '#f3ead9', T = st.trim || '#e8973a', RC = st.roofColor || '#7a3440', A = '#e2d3dc', H = '#17181b', Y = 0.36, TE = 5.2, zc = 1.2;
    const alas = new Kumpul(), muka = new Kumpul(), mukaH = new Kumpul(), mukaL = new Kumpul(), atap = new Kumpul(), atapP = new Kumpul(), atapG = new Kumpul(), terang = campur(T, '#ffe3bf', 0.35);
    // alas, lantai ketiga teras, dan anak tangganya
    alas.kotak(0, 0, zc, 20.3, Y, 20.3, '#cbc4b8', 0, '#e4ddd0'); alas.kotak(0, 0, -10, 4.9, Y, 2.7, '#cbc4b8');
    const sisi = [[0, 11.2, 0], [10, zc, Math.PI / 2], [-10, zc, -Math.PI / 2]];
    const buatS = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a), P = (u, n) => [x + u * c + n * s, z - u * s + n * c]; return { a, P, kt: (K, u, y, n, w, h, d, wr, at, m, r) => { const [px, pz] = P(u, n); (r === 1 && K === muka ? mukaH : K).kotak(px, y, pz, w, h, d, wr, a + (m || 0), at, r); } }; };
    sisi.forEach(([x, z, a]) => {
      const S = buatS(x, z, a);
      S.kt(alas, 0, 0, 1.05, 6.1, Y, 2.1, '#d9d2c6', '#ece5d8'); S.kt(alas, 0, 0, 1.25, 6.1, Y - 0.17, 2.5, '#e8e3d9', '#f7f4ee'); for (let i = -2; i < 3; i++) S.kt(alas, i * 1.2, Y + 0.001, 0.95, 0.012, 0.002, 1.9, '#c5bcae');
    });
    // badan masjid
    muka.kotak(0, Y, zc, 20, TE - Y, 20, W, 0, null, 0.94); muka.kotak(0, Y, -10, 4.8, 4.2, 2.6, W, 0, null, 0.94);
    /** Jendela kaca berbingkai hitam: dua daun di bawah, kaca kecil di atas. `buka` = daun yang terbuka keluar. */
    const jendela = (S, u, w, buka) => {
      const y = Y + 0.95, h = 2.15; S.kt(muka, u, y, 0.02, w, h, 0.09, H, null, 0, 1);
      for (const s of [-1, 1]) {
        S.kt(muka, u + s * w / 4, y + 1.6, 0.075, w / 2 - 0.13, 0.42, 0.012, '#8fa3ab', null, 0, 1); S.kt(muka, u + s * w / 4, y + 0.1, 0.07, w / 2 - 0.13, 1.36, 0.012, '#4b5860', null, 0, 1); S.kt(muka, u + s * w / 4, y + 0.1, 0.078, w / 2 - 0.2, 0.95, 0.012, '#dfe4e4', null, 0, 1);
        if (buka) { const m = s * 0.95, uu = u + s * (w / 2 - 0.05 - Math.cos(m) * w / 4.4), n = 0.08 + Math.sin(Math.abs(m)) * w / 4.4; for (const [du, dw, yy, hh] of [[-1, 0.045, 0.06, 1.44], [1, 0.045, 0.06, 1.44], [0, w / 2.3, 0.06, 0.05], [0, w / 2.3, 1.45, 0.05]]) { const j = du * w / 4.6; S.kt(muka, uu + j * Math.cos(m), y + yy, n - j * Math.sin(m), dw, hh, 0.03, H, null, m, 1); } }
      }
      S.kt(muka, u, y - 0.06, 0.06, w + 0.12, 0.07, 0.2, '#cbc3b7');
    };
    const jangkung = (S, u) => { const y = Y + 0.95, h = 3.25, w = 1; S.kt(muka, u, y, 0.02, w, h, 0.09, H, null, 0, 1); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) S.kt(muka, u + s * 0.235, y + 0.07 + i * 0.635, 0.07, 0.39, 0.55, 0.012, i > 2 ? '#a9bcc4' : i === 1 ? '#5d6c74' : '#7c8f98', null, 0, 1); };
    sisi.forEach(([x, z, a], k) => {
      const S = buatS(x, z, a);
      // tiang jingga, lis bawah, jendela, dan pita runcing di kiri dan kanan
      for (const s of [-1, 1]) {
        S.kt(muka, s * 9.8, Y, 0.02, 0.62, TE - Y, 0.3, T); S.kt(muka, s * 7.75, Y, 0.02, 0.46, TE - Y, 0.3, T); S.kt(muka, s * 3.02, Y, 0.02, 0.3, TE - Y, 0.26, T);
        S.kt(muka, s * 6.4, Y, 0.02, 6.8, 0.22, 0.1, '#bdb6ab'); jendela(S, s * 4.1, 1.5, (k + (s > 0)) % 2); jendela(S, s * 6.4, 1.5, k === 0); jangkung(S, s * 8.8);
        const [px, pz] = S.P(s * 5.38, 0.1); root.gapuraRuncing(muka, null, px, Y, pz, a, { w: 2.2, datar: 0.55, bawah: 3.3, puncak: 4.12, tebal: 0.2, dalam: 0.34, warna: terang, gelap: T });
        // teras: tiang besar di depan, dinding samping, dan pilaster di sudut dalam
        S.kt(atap, s * 2.8, Y, 1.62, 0.56, TE - Y + 0.2, 0.56, T); S.kt(atap, s * 2.8, Y, 1.62, 0.6, 0.24, 0.6, '#cfc8bd'); S.kt(atap, s * 2.86, Y, 0.72, 0.24, TE - Y, 1.4, W); S.kt(atap, s * 2.86, Y, 0.72, 0.28, 0.2, 1.4, '#cfc8bd'); S.kt(atap, s * 2.64, Y, 0.1, 0.24, TE - Y, 0.24, T);
      }
      // pintu kaca hitam yang terbuka, dan papan nama di kanannya
      S.kt(muka, 0, Y, 0.03, 2.66, 2.74, 0.08, H, null, 0, 1); S.kt(muka, 0, Y, 0.075, 2.44, 2.6, 0.01, '#23262a', null, 0, 1); S.kt(muka, 0, Y + 0.02, 0.085, 2.3, 0.35, 0.006, '#6d675c', null, 0, 1);
      for (const s of [-1, 1]) { const m = s * -1.15, L = 1.2, cu = s * 1.22, du = -s * Math.cos(m) * L / 2, n = 0.1 + Math.abs(Math.sin(m)) * L / 2; for (const [j, w, y, h] of [[-1, 0.09, 0.02, 2.56], [1, 0.09, 0.02, 2.56], [0, L, 0.02, 0.16], [0, L, 0.9, 0.12], [0, L, 2.46, 0.12]]) S.kt(muka, cu + du + j * (L / 2 - 0.05) * Math.cos(m), Y + y, n - j * (L / 2 - 0.05) * Math.sin(m), w, h, 0.05, H, null, m, 1); }
      { const [px, pz] = S.P(1.98, 0.09); mukaL.potret(px, Y + 1.5, pz, 0.92, 0.7, a, R.papan); }
      // roster bintang di atas pita runcing besar
      const [px, pz] = S.P(0, 1.62); root.gapuraRuncing(atap, atapP, px, Y, pz, a, { w: 2.54, datar: 0.5, bawah: 2.92, puncak: 3.86, tebal: 0.24, dalam: 0.4, atas: TE - Y + 0.15, warna: terang, gelap: T, isi: '#ffffff' });
      S.kt(atap, 0, TE - 0.12, 0.8, 5.5, 0.1, 1.6, A);
      // list atap teras yang menjorok lebih tinggi
      for (const [i, wr] of [[0, '#e2d3dc'], [1, campur(terang, '#fff3e0', 0.35)], [2, terang], [3, campur(terang, '#fff3e0', 0.5)]]) S.kt(atap, 0, TE + 0.14 + (i ? 0.1 + (i - 1) * 0.24 : 0), 0.3, 7.4 + i * 0.16, i ? 0.24 : 0.1, 4.6 + i * 0.16, wr, '#cfc8bd', 0, 0.999);
    });
    // belakang: dinding polos bertiang dan kotak mihrab berjendela glass block
    { const S = buatS(0, -8.8, Math.PI); for (const s of [-1, 1]) { for (const u of [9.8, 7.2, 4.9]) S.kt(muka, s * u, Y, 0.02, 0.5, TE - Y, 0.28, T); S.kt(muka, s * 6.2, Y, 0.02, 7.4, 0.22, 0.1, '#bdb6ab'); S.kt(muka, s * 2.4, Y, 2.52, 0.44, 4.2, 0.44, T); }
      for (const a of [Math.PI / 2, -Math.PI / 2]) { const Q = buatS(Math.sign(a) * 2.4, -10.05, a); Q.kt(muka, 0, Y + 2.05, 0.03, 1.4, 0.62, 0.06, '#111315', null, 0, 1); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) Q.kt(muka, -0.57 + i * 0.19, Y + 2.09 + j * 0.28, 0.065, 0.165, 0.25, 0.012, (i + j) % 2 ? '#2f5a55' : '#264844', null, 0, 1); }
      for (const [i, wr] of [[0, '#e2d3dc'], [1, campur(terang, '#fff3e0', 0.35)], [2, terang]]) atap.kotak(0, 4.52 + (i ? 0.1 + (i - 1) * 0.2 : 0), -10.55 - i * 0.04, 6 + i * 0.16, i ? 0.2 : 0.1, 3.3 + i * 0.08, wr, 0, '#cfc8bd', 1);
    }
    // list atap utama tiga tingkat, genteng merah tua yang landai, menara kotak, dan kubah kecil
    for (const [i, wr] of [[0, '#e2d3dc'], [1, campur(terang, '#fff3e0', 0.35)], [2, terang], [3, campur(terang, '#fff3e0', 0.5)]]) atap.kotak(0, TE - 0.02 + (i ? 0.1 + (i - 1) * 0.22 : 0), zc, 22.2 + i * 0.16, i ? 0.22 : 0.1, 22.2 + i * 0.16, wr, 0, null, 1);
    const y0 = TE + 0.74, y1 = y0 + 2.9, r0 = 11.15, r1 = 2.5; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), P = (u, y, n) => [u * c + n * s, y, zc - u * s + n * c], m = Math.hypot(r0 - r1, y1 - y0) / 1.2, q = 1.2; atapG.segi([P(-r0, y0, r0), P(r0, y0, r0), P(r1, y1, r1), P(-r1, y1, r1)], RC, [[-r0 / q, 0], [r0 / q, 0], [r1 / q, m], [-r1 / q, m]]); atap.batang(P(r0, y0 + 0.02, r0), P(r1, y1 + 0.04, r1), 0.13, 0.13, campur(RC, '#ffffff', 0.18), 6); }
    atap.kotak(0, y1 - 0.5, zc, 5.1, 2.1, 5.1, W, 0, null, 0.92); const yt = y1 + 1.6; for (const s of [-1, 1]) for (const t of [-1, 1]) atap.kotak(s * 2.5, y1 - 0.5, zc + t * 2.5, 0.3, 2.1, 0.3, T);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), P = (u, y, n) => [u * c + n * s, y, zc - u * s + n * c]; atap.segi([P(-2.55, yt - 0.35, 2.55), P(2.55, yt - 0.35, 2.55), P(3.5, yt + 0.12, 3.5), P(-3.5, yt + 0.12, 3.5)], '#c9c8c4'); }
    atap.kotak(0, yt + 0.12, zc, 7.1, 0.26, 7.1, '#e6dfd2', 0, '#b9b4aa', 1);
    const yk = yt + 0.38; atap.tabung(0, yk, zc, 1.05, 0.98, 0.2, '#f3f1ec', 28); atap.tabung(0, yk + 0.2, zc, 0.95, 1.12, 0.34, '#8a5a3a', 28); atap.gumpal(0, yk + 0.56, zc, 1.1, 0.92, 1.1, '#f4f3f0', 24, 12); atap.tabung(0, yk + 1.44, zc, 0.12, 0.05, 0.3, '#e9e6df', 12);
    for (const [y, r] of [[1.78, 0.13], [2.06, 0.1], [2.28, 0.07]]) atap.gumpal(0, yk + y, zc, r, r, r, '#f0eee8', 12, 8); atap.batang([0, yk + 1.6, zc], [0, yk + 2.7, zc], 0.03, 0.02, '#d9b45a', 6);
    // benda jadi; anak pertama (alas) selalu tampak
    const sx = b.w / 20, sz = b.d / 22.4, sy = (b.h || TE) / TE, pasang = (K, m, tanda, bayang) => { const o = K.jadi(m, g, bayang); if (!o) return; o.scale.set(sx, tanda === 'alas' ? 1 : sy, sz); if (tanda === 'muka') o.userData.muka = true; };
    pasang(alas, R.padat, 'alas', false); pasang(muka, R.dinding, 'muka', true); pasang(mukaH, R.padat, 'muka', false); pasang(mukaL, R.lembar, 'muka', false); pasang(atap, R.dinding, 'atap', true); pasang(atapP, R.pola, 'atap', false); pasang(atapG, R.genteng, 'atap', true);
    g.userData.top = (yk + 2) * sy;
  }

  // ---------- tanaman ----------
  const PUTAR = Math.PI * 2;
  /** Tajuk dari ratusan daun kecil di permukaan elips; arah cahayanya mengikuti elips supaya terlihat halus. */
  function tajuk(K, r, x, y, z, rx, ry, rz, n, pj, lb, warna, dalam) {
    if (dalam) K.gumpal(x, y, z, rx * 0.66, ry * 0.66, rz * 0.66, dalam, 8, 5);
    const N = Math.round(n * (ringan ? 1 : 1.5)); for (let i = 0; i < N; i++) {
      const v = 1 - 2 * (i + 0.5) / N, u = i * 2.39996 + r() * 0.6, s = Math.sqrt(1 - v * v), nx = s * Math.sin(u), ny = v, nz = s * Math.cos(u), k = i % 3 ? 0.86 + r() * 0.16 : 0.68 + r() * 0.1, w = warna[Math.floor(r() * warna.length)];
      // helai rebah di permukaan tajuk dan sedikit menjuntai, seperti daun sungguhan
      K.daun(x + nx * rx * k, y + ny * ry * k, z + nz * rz * k, pj * (0.75 + r() * 0.5), lb * (0.9 + r() * 0.5), u + (r() - 0.5) * 1.7, -1.05 * (1 - Math.max(0, ny)) + (r() - 0.5) * 0.9, i % 3 ? w : campur(w, dalam || w, 0.45), [nx * 0.8, Math.max(-0.2, ny) * 0.7 + 0.5, nz * 0.8], 0.82);
    }
  }
  /** Tajuk besar dari beberapa gumpalan, supaya tidak tampak seperti bola. */
  function rimbun(K, r, x, y, z, rx, ry, rz, lobus, n, pj, lb, warna, dalam) {
    tajuk(K, r, x, y, z, rx * 0.72, ry * 0.8, rz * 0.72, Math.round(n * 0.3), pj, lb, warna, dalam);
    for (let i = 0; i < lobus; i++) { const u = i * 2.4 + r() * 0.6, t = (i % 3) / 2.4 - 0.28, k = 0.42 + r() * 0.14; tajuk(K, r, x + Math.sin(u) * rx * 0.52, y + t * ry, z + Math.cos(u) * rz * 0.52, rx * k, ry * k * 0.95, rz * k, Math.round(n * 0.7 / lobus), pj, lb, warna, dalam); }
  }
  /** Bunga kecil berkelopak lima, menghadap ke luar. */
  function bunga(K, x, y, z, r, warna, tengah, yaw, tegak) {
    const p = tegak == null ? 0.9 : tegak, n = [Math.sin(yaw) * Math.cos(p), Math.sin(p), Math.cos(yaw) * Math.cos(p)], a = [Math.cos(yaw), 0, -Math.sin(yaw)], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
    const T = (u, v, m) => [x + (a[0] * u + b[0] * v) * r + n[0] * m, y + (a[1] * u + b[1] * v) * r + n[1] * m, z + (a[2] * u + b[2] * v) * r + n[2] * m], L = (t, w, k, m) => K.segi([T(0, 0, m), T(Math.cos(t) * 0.62 + Math.sin(t) * w, Math.sin(t) * 0.62 - Math.cos(t) * w, m + 0.012), T(Math.cos(t) * k, Math.sin(t) * k, m), T(Math.cos(t) * 0.62 - Math.sin(t) * w, Math.sin(t) * 0.62 + Math.cos(t) * w, m + 0.012)], m ? tengah || '#ffe9a0' : warna);
    for (let i = 0; i < 5; i++) L(i * PUTAR / 5, 0.38, 1, 0); L(0.4, 0.18, 0.3, 0.014); L(3.5, 0.18, 0.3, 0.014);
  }
  /** Pelepah melengkung bersirip, dari titik pangkal ke luar. */
  function pelepah(K, x, y, z, yaw, angkat, L, turun, sirip, lebar, warna, tulang) {
    let q = [x, y, z], a = angkat; const n = 7, s = Math.sin(yaw), c = Math.cos(yaw);
    for (let i = 0; i < n; i++) { const p = [q[0] + s * Math.cos(a) * L / n, q[1] + Math.sin(a) * L / n, q[2] + c * Math.cos(a) * L / n], w = sirip * Math.sin((i + 0.8) / (n + 0.6) * Math.PI); K.batang(q, p, 0.02 * (1 - i / n) + 0.006, 0.02 * (1 - (i + 1) / n) + 0.004, tulang || warna, 4); for (const t of [-1, 1]) for (const f of [0.25, 0.75]) K.daun(q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f, q[2] + (p[2] - q[2]) * f, w, lebar, yaw + t * 1.02, a * 0.4 - 0.12, warna, null, 0.8); q = p; a -= turun / n; }
  }
  const semakan = (K, r, x, z, w, d, h, n, warna, gelap) => rimbun(K, r, x, h * 0.45, z, w / 2, h * 0.52, d / 2, 6, n * 1.9, 0.19, 0.105, warna, gelap);

  /** Jenis tanaman hias: [nama, lebar, tinggi, pembuat(K, acak, warna daun, warna bunga)]; digambar pada ukuran dasarnya lalu disesuaikan dengan ukuran aset. */
  const TANAMAN = {
    varigata: ['Beringin varigata', 1.7, 2.6, (K, r, w) => { const D = w || '#a9cf6a', L = [D, campur(D, '#f6f3cf', 0.55), campur(D, '#f3f0c4', 0.35), campur(D, '#3f7f35', 0.3)]; K.batang([0, 0, 0], [0.12, 0.8, 0.05], 0.055, 0.045, '#a39a86'); K.batang([0.12, 0.8, 0.05], [-0.22, 1.7, 0.1], 0.04, 0.028, '#a39a86'); K.batang([0.12, 0.8, 0.05], [0.42, 1.55, -0.12], 0.035, 0.025, '#a39a86'); tajuk(K, r, -0.22, 1.95, 0.08, 0.56, 0.52, 0.54, 120, 0.21, 0.12, L, campur(D, '#3c5f2a', 0.45)); tajuk(K, r, 0.42, 1.68, -0.1, 0.42, 0.36, 0.42, 70, 0.2, 0.12, L, campur(D, '#3c5f2a', 0.45)); tajuk(K, r, 0.3, 0.66, 0.05, 0.2, 0.14, 0.2, 18, 0.17, 0.1, L); }],
    kerucut: ['Beringin kerucut', 1.5, 3.4, (K, r, w) => { const D = w || '#3f8a3a', L = [D, campur(D, '#8fd06a', 0.35), campur(D, '#123d1c', 0.3)]; K.batang([0, 0, 0], [0.03, 1, 0], 0.05, 0.04, '#b0a690'); K.batang([0.03, 1, 0], [0, 3, 0], 0.04, 0.01, '#8b8069'); for (const [y, q, h, n] of [[1.12, 0.7, 0.5, 90], [1.5, 0.62, 0.5, 80], [1.95, 0.5, 0.5, 70], [2.4, 0.36, 0.5, 50], [2.85, 0.22, 0.46, 30], [3.2, 0.1, 0.24, 12]]) tajuk(K, r, 0, y, 0, q, h, q, n, 0.22, 0.1, L, campur(D, '#123016', 0.45)); }],
    yucca: ['Yucca / drasena', 1.9, 3.3, (K, r, w) => { const D = w || '#4e7d4a'; K.batang([0, 0, 0], [0.1, 1.9, 0.04], 0.09, 0.075, '#9c9482', 9); for (let i = 0; i < 8; i++) K.tabung(0.012 * i, 0.16 + i * 0.22, 0.005 * i, 0.093, 0.09, 0.02, '#857c6a', 9); for (let i = 0; i < 74; i++) { const t = i / 74, a = i * 2.4; K.daun(0.1, 1.86 + t * 0.32, 0.04, 0.86 + r() * 0.26, 0.075, a, -0.45 + t * 1.85, i % 4 ? D : campur(D, '#a9c47a', 0.4), null, 0.7); } for (let i = 0; i < 12; i++) K.daun(0.1, 1.84, 0.04, 0.6, 0.06, i * 0.53, -1.2, '#a08a5a'); }],
    sikas: ['Sikas (palem sagu)', 2, 1.4, (K, r, w) => { const D = w || '#2f6a3a'; K.tabung(0, 0, 0, 0.17, 0.15, 0.34, '#6b5a42', 10); for (let i = 0; i < 26; i++) pelepah(K, 0, 0.32, 0, i * 2.4, 1.25 - i / 26 * 0.95, 0.95 + r() * 0.12, 1.25, 0.17, 0.035, i % 3 ? D : campur(D, '#7fb060', 0.35)); }],
    kelapa: ['Kelapa kecil', 3, 2.8, (K, r, w) => { const D = w || '#7fae3f'; K.tabung(0, 0, 0, 0.13, 0.09, 0.5, '#8f7a52', 9); for (let i = 0; i < 9; i++) pelepah(K, 0, 0.45, 0, i * 2.4 + r() * 0.3, 1.35 - (i % 3) * 0.3, 1.9 + r() * 0.4, 1.5, 0.62, 0.06, i % 4 === 3 ? '#b9a24a' : campur(D, '#4f8a35', r() * 0.6), '#a8b05a'); }],
    andong: ['Andong / puring merah', 1.2, 1.7, (K, r, w) => { const D = w || '#e2674f', L = [D, campur(D, '#ffc2a8', 0.45), campur(D, '#8f2f2c', 0.35)]; K.batang([0, 0, 0], [-0.08, 0.75, 0.03], 0.055, 0.04, '#5a3b2c'); K.batang([-0.08, 0.7, 0.03], [0.18, 1.1, 0], 0.035, 0.02, '#5a3b2c'); K.batang([-0.08, 0.7, 0.03], [-0.28, 0.98, 0.1], 0.03, 0.02, '#5a3b2c'); tajuk(K, r, 0.12, 1.25, 0, 0.34, 0.32, 0.34, 70, 0.24, 0.1, L, campur(D, '#6b2020', 0.4)); tajuk(K, r, -0.32, 1.06, 0.1, 0.25, 0.2, 0.25, 40, 0.22, 0.1, L, campur(D, '#6b2020', 0.4)); }],
    rindang: ['Mangga bulat', 4, 3.7, (K, r, w) => { const D = w || '#4d8a38', L = [D, campur(D, '#a6d068', 0.35), campur(D, '#173f1b', 0.3)]; K.batang([0, 0, 0], [0.05, 1.1, 0], 0.13, 0.1, '#6b5038', 9); for (let i = 0; i < 4; i++) K.batang([0.05, 0.95, 0], [Math.sin(i * 1.6) * 0.8, 1.9, Math.cos(i * 1.6) * 0.8], 0.07, 0.03, '#6b5038', 6); rimbun(K, r, 0, 2.35, 0, 1.85, 1.25, 1.85, 8, 640, 0.44, 0.17, L, campur(D, '#16361a', 0.3)); }],
    semak: ['Semak hijau', 1.2, 1, (K, r, w) => { const D = w || '#3f7a37'; semakan(K, r, 0, 0, 1.15, 1.15, 0.95, 130, [D, campur(D, '#9fcf6c', 0.35), campur(D, '#12351a', 0.3)], campur(D, '#16361a', 0.32)); }],
    tapakdara: ['Tapak dara (bunga merah muda)', 1.2, 0.9, (K, r, w, f) => { const D = w || '#47763f'; semakan(K, r, 0, 0, 1.1, 1.1, 0.75, 100, [D, campur(D, '#93b978', 0.35), campur(D, '#17351d', 0.3)], campur(D, '#16361a', 0.32)); for (let i = 0; i < 15; i++) { const u = i * 2.4, q = 0.2 + (i % 5) * 0.08; bunga(K, Math.sin(u) * q, 0.62 + (1 - q) * 0.26 + r() * 0.06, Math.cos(u) * q, 0.09, i % 4 ? f || '#ec6ba8' : campur(f || '#ec6ba8', '#ffffff', 0.45), null, u); } }],
    kembangsepatu: ['Kembang sepatu', 1.7, 1.9, (K, r, w, f) => { const D = w || '#3d7d38'; semakan(K, r, 0, 0, 1.6, 1.6, 1.75, 190, [D, campur(D, '#8fc65e', 0.35), campur(D, '#12351a', 0.3)], campur(D, '#16361a', 0.32)); for (let i = 0; i < 13; i++) { const u = i * 2.4, v = 0.5 + (i % 6) * 0.2, q = 0.8 * Math.sqrt(Math.max(0.05, 1 - Math.pow((v - 0.74) / 1.05, 2))); bunga(K, Math.sin(u) * q * 1.04, v, Math.cos(u) * q * 1.04, 0.15, f || '#d8342f', '#f6cf4a', u, (v - 0.7) * 0.7); } }],
    lidahmertua: ['Lidah mertua', 1, 0.95, (K, r, w) => { const D = w || '#5f8a55'; for (let i = 0; i < 26; i++) { const u = i * 2.4, q = 0.05 + (i % 7) * 0.05, t = 0.62 + r() * 0.34; K.daun(Math.sin(u) * q, 0, Math.cos(u) * q, t, 0.085, u, 1.42 - q * 0.9, campur(D, '#dfe39a', 0.45), null, 0.75); K.daun(Math.sin(u) * q, 0.004, Math.cos(u) * q + 0.004, t * 0.96, 0.05, u, 1.42 - q * 0.9, D, null, 0.75); } }],
    rambat: ['Tanaman rambat', 2, 1.6, (K, r, w) => { const D = w || '#4c8b3c'; semakan(K, r, 0, 0, 1.9, 1.5, 1.45, 190, [D, campur(D, '#a5d673', 0.4), campur(D, '#1a4420', 0.3)], campur(D, '#16361a', 0.32)); for (let i = 0; i < 26; i++) { const u = r() * PUTAR, q = 0.7 + r() * 0.35; K.daun(Math.sin(u) * q, 0.05 + r() * 0.2, Math.cos(u) * q * 0.8, 0.22, 0.16, u, 0.1, D); } }],
    pucukmerah: ['Pucuk merah', 1.2, 2.4, (K, r, w) => { const D = w || '#3f7d3a'; K.batang([0, 0, 0], [0, 0.5, 0], 0.05, 0.04, '#6b5038'); for (const [y, q, n] of [[0.85, 0.52, 80], [1.35, 0.48, 70], [1.8, 0.36, 50]]) tajuk(K, r, 0, y, 0, q, 0.42, q, n, 0.18, 0.08, [D, campur(D, '#8fc65e', 0.3)], campur(D, '#16361a', 0.32)); tajuk(K, r, 0, 2.05, 0, 0.26, 0.3, 0.26, 50, 0.18, 0.07, ['#d5533a', '#e88a5a', '#b23a2c'], '#7a2c22'); }],
    pisang: ['Pisang', 3.4, 3.6, (K, r, w) => { const D = w || '#6fae42'; for (const [x, z, t] of [[0, 0, 2.2], [0.75, 0.35, 1.5], [-0.6, 0.5, 1.1]]) { K.batang([x, 0, z], [x + 0.05, t, z], 0.13, 0.085, '#a9a86a', 10); for (let i = 0; i < 4; i++) K.batang([x, t * i * 0.2, z], [x + 0.03, t * (i * 0.2 + 0.24), z], 0.135 - i * 0.008, 0.125 - i * 0.008, i % 2 ? '#8f8a52' : '#b9b578', 10); const n = t > 1.4 ? 8 : 6; for (let i = 0; i < n; i++) { const u = i * 2.4 + x * 3, L = t * 0.62 + r() * 0.3; let q = [x + 0.05, t - 0.05, z], a = 1.25 - (i % 3) * 0.32; for (let k = 0; k < 6; k++) { const e = [q[0] + Math.sin(u) * Math.cos(a) * L / 6, q[1] + Math.sin(a) * L / 6, q[2] + Math.cos(u) * Math.cos(a) * L / 6], lb = 0.3 * Math.sin((k + 0.9) / 6.6 * Math.PI) * (t > 1.4 ? 1 : 0.75), C = [Math.cos(u), -Math.sin(u)], g = campur(D, i % 4 === 3 ? '#c9b44a' : '#3d7d2c', 0.15 + r() * 0.3); K.batang(q, e, 0.016, 0.013, '#b9cf7a', 4); for (const m of [-1, 1]) { const v = [[q[0], q[1], q[2]], [q[0] + C[0] * lb * m, q[1] - 0.05, q[2] + C[1] * lb * m], [e[0] + C[0] * lb * m, e[1] - 0.05, e[2] + C[1] * lb * m], [e[0], e[1], e[2]]]; K.segi(v, g); K.segi([v[3], v[2], v[1], v[0]], campur(g, '#1c3f18', 0.25)); } q = e; a -= 0.34; } } } }],
    bambu: ['Rumpun bambu', 3.2, 6.5, (K, r, w) => { const D = w || '#7fa83f', L = [D, campur(D, '#c9d873', 0.4), campur(D, '#2f5a22', 0.35)]; for (let i = 0; i < 17; i++) { const u = i * 2.4, q = 0.12 + (i % 6) * 0.12, h = 4.4 + r() * 1.9, m = 0.5 + r() * 0.7, c = i % 3 ? '#8fae4c' : '#b5a95a', T = t => [Math.sin(u) * (q + m * t * t), h * t, Math.cos(u) * (q + m * t * t)]; for (let k = 0; k < 6; k++) { K.batang(T(k / 6), T((k + 1) / 6), 0.045 - k * 0.006, 0.041 - k * 0.006, c, 6); if (k) { const e = T(k / 6); K.tabung(e[0], e[1] - 0.012, e[2], 0.05 - k * 0.006, 0.05 - k * 0.006, 0.024, campur(c, '#4a5a22', 0.4), 6); } } for (let k = 0; k < 34; k++) { const t = 0.38 + r() * 0.62, e = T(t); K.daun(e[0], e[1], e[2], 0.5 + r() * 0.36, 0.115, r() * PUTAR, 0.25 - r() * 1.1, L[k % 3], null, 0.8); } } }],
    bugenvil: ['Bugenvil', 2.4, 2.2, (K, r, w, f) => { const D = w || '#4a7f3c', B = f || '#e2559a', L = [D, campur(D, '#8fc65e', 0.35), campur(D, '#17351d', 0.3)]; for (let i = 0; i < 5; i++) K.batang([0, 0, 0], [Math.sin(i * 1.3) * 0.5, 1 + r() * 0.4, Math.cos(i * 1.3) * 0.5], 0.05, 0.025, '#7a6048', 6); rimbun(K, r, 0, 1.25, 0, 1.05, 0.78, 1.05, 6, 210, 0.2, 0.11, L, campur(D, '#16361a', 0.35)); for (let i = 0; i < 110; i++) { const u = i * 2.4, v = -0.15 + r() * 1.1, s = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2) * 0.75)), x = Math.sin(u) * s * 1.06, z = Math.cos(u) * s * 1.06, y = 1.25 + v * 0.78, c = i % 5 ? campur(B, '#ff9ccb', r() * 0.45) : campur(B, '#a02a6a', 0.4); for (let k = 0; k < 3; k++) K.daun(x, y, z, 0.13, 0.11, u + k * 2.09, 0.5, c, null, 0.9); } }],
    palemkipas: ['Palem kipas', 2.4, 2.2, (K, r, w) => { const D = w || '#4c8a45'; K.tabung(0, 0, 0, 0.14, 0.11, 0.55, '#7d6a4a', 10); for (let i = 0; i < 15; i++) { const u = i * 2.4, a = 1.25 - (i % 5) * 0.27, L = 0.75 + r() * 0.35, e = [Math.sin(u) * Math.cos(a) * L, 0.5 + Math.sin(a) * L, Math.cos(u) * Math.cos(a) * L], c = i % 4 ? D : campur(D, '#a8c860', 0.4); K.batang([0, 0.5, 0], e, 0.017, 0.011, '#8fae5a', 5); for (let k = 0; k < 15; k++) { const b = (k - 7) * 0.2; K.daun(e[0], e[1], e[2], 0.52 - Math.abs(b) * 0.09, 0.07, u + b, a * 0.55 - Math.abs(b) * 0.16 - 0.2, c, null, 0.82); } } }]
  };
  function tanaman(b, g) {
    const t = TANAMAN[b.kind] || TANAMAN.semak, st = b.style || {}, K = new Kumpul(); t[3](K, acak(b.id), st.wall, st.trim);
    const o = K.jadi(R.padat, g, true); o.scale.set(b.w / t[1], b.h / t[2], b.d / t[1]); g.userData.top = b.h + 0.6;
    if (b.solid !== false) g.userData.extra = [{ dx: 0, dz: 0, hw: Math.min(0.28, b.w * 0.18), hd: Math.min(0.28, b.d * 0.18) }];
  }

  /** Bak tanaman dari batu balok abu-abu. `kind` = isinya. */
  const ISI_BAK = { bunga: 'Bunga merah muda dan lidah mertua', semak: 'Semak hijau', campur: 'Semak dan bunga', lidahmertua: 'Lidah mertua', tanah: 'Tanah dan rumput pendek', kosong: 'Tanah kosong' };
  function bak(b, g) {
    const w = b.w, d = b.d, h = b.h, st = b.style || {}, B = new Kumpul(), K = new Kumpul(), r = acak(b.id), t = Math.min(0.2, w / 5, d / 5), warna = st.wall || '#a9a8a5', isi = ISI_BAK[b.kind] ? b.kind : 'campur';
    const muka = (x, z, a, p, n) => { const s = Math.sin(a), c = Math.cos(a), P = (u, y, m) => [x + u * c + m * s, y, z - u * s + m * c]; B.segi([P(-p / 2, 0, n), P(p / 2, 0, n), P(p / 2, h, n), P(-p / 2, h, n)], warna, [[0, 0], [p, 0], [p, h / 0.66], [0, h / 0.66]]); };
    muka(0, 0, 0, w, d / 2); muka(0, 0, Math.PI, w, d / 2); muka(0, 0, Math.PI / 2, d, w / 2); muka(0, 0, -Math.PI / 2, d, w / 2);
    const bibir = campur(warna, '#d9d8d4', 0.35); for (const s of [-1, 1]) { K.kotak(0, h, s * (d - t) / 2, w + 0.08, 0.055, t + 0.06, bibir, 0, null, 0.9); K.kotak(s * (w - t) / 2, h, 0, t + 0.06, 0.055, d - t * 2, bibir, 0, null, 0.9); }
    K.kotak(0, h - 0.14, 0, w - t, 0.06, d - t, '#5b4a37', 0, isi === 'tanah' ? '#5f7f3d' : '#5b4a37', 1);
    const iw = w - t * 2, id = d - t * 2, y = h - 0.08, D = st.daun || '#44783c', L = [D, campur(D, '#9fca72', 0.35), campur(D, '#14361b', 0.3)], gl = campur(D, '#16361a', 0.32), P = K; K.y0 = -y;
    if (isi !== 'kosong' && isi !== 'tanah') {
      const nx = Math.max(1, Math.round(iw / 0.62)), nz = Math.max(1, Math.round(id / 0.62)); let k = 0;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++, k++) {
        const x = -iw / 2 + (i + 0.5) * iw / nx + (r() - 0.5) * 0.12, z = -id / 2 + (j + 0.5) * id / nz + (r() - 0.5) * 0.08, lidah = isi === 'lidahmertua' || (isi === 'bunga' && k % 5 === 3), tg = isi === 'semak' ? 0.75 + r() * 0.35 : 0.5 + r() * 0.3;
        if (lidah) { for (let m = 0; m < 15; m++) { const u = m * 2.4, q = (m % 5) * 0.04, t2 = 0.5 + r() * 0.35; P.daun(x + Math.sin(u) * q, 0, z + Math.cos(u) * q, t2, 0.08, u, 1.42 - q * 1.6, m % 3 ? '#6d9560' : '#c9cf86', null, 0.75); } continue; }
        for (let m = 0; m < 3; m++) tajuk(P, r, x + (r() - 0.5) * 0.36, tg * (0.3 + m * 0.13), z + (r() - 0.5) * 0.2, iw / nx * (0.52 - m * 0.08), tg * (0.42 - m * 0.05), Math.max(0.2, id / nz * (0.55 - m * 0.08)), 34 - m * 6, 0.18, 0.1, L, m < 2 ? gl : null);
        if (isi !== 'semak') for (let m = 0; m < (isi === 'bunga' ? 5 : 3); m++) { const u = r() * PUTAR, q = r() * 0.22; bunga(P, x + Math.sin(u) * q, tg * 0.86 + r() * 0.1, z + Math.cos(u) * q, 0.085, m % 4 ? st.trim || '#ea6aa6' : campur(st.trim || '#ea6aa6', '#ffffff', 0.45), null, u); }
      }
    } else if (isi === 'tanah') for (let i = 0; i < Math.min(160, iw * id * 40); i++) P.daun((r() - 0.5) * iw, 0, (r() - 0.5) * id, 0.1 + r() * 0.1, 0.035, r() * PUTAR, 1.1, L[i % 3]);
    B.jadi(R.batu, g, false); K.jadi(R.padat, g, true); g.userData.top = h + 1.2;
  }

  // ---------- permukaan ----------
  function permukaan(b, g, bahan, warna, u, y, tepi) {
    const K = new Kumpul(), w = b.w / 2, d = b.d / 2; K.segi([[-w, y, d], [w, y, d], [w, y, -d], [-w, y, -d]], (b.style || {}).wall || warna, [[-w / u, -d / u], [w / u, -d / u], [w / u, d / u], [-w / u, d / u]]); K.jadi(bahan, g, false);
    if (tepi) { const T = new Kumpul(); for (const s of [-1, 1]) { T.kotak(0, 0, s * d, b.w + 0.12, y + 0.02, 0.12, tepi); T.kotak(s * w, 0, 0, 0.12, y + 0.02, b.d, tepi); } T.jadi(R.padat, g, false); } g.userData.top = 1;
  }

  // ---------- perabot halaman ----------
  function sederhana(buat) { return (b, g) => { const K = new Kumpul(), st = b.style || {}; const top = buat(K, b, st, g); K.jadi(R.padat, g, true); g.userData.top = top || b.h + 0.6; }; }
  const tongsampah = sederhana((K, b, st) => {
    const c = st.wall || '#1f7a4c', w = b.w, d = b.d, h = b.h, P = (x, y, z) => [x * w / 2, y * h, z * d / 2], bw = 0.12, tp = 0.86, a = [[-0.78, 0.7], [0.78, 0.7], [0.78, -0.7], [-0.78, -0.7]], A = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.segi([P(a[i][0], bw, a[i][1]), P(a[j][0], bw, a[j][1]), P(A[j][0], tp, A[j][1]), P(A[i][0], tp, A[i][1])], c); }
    K.kotak(0, h * tp, 0, w * 1.06, h * 0.04, d * 1.05, campur(c, '#000000', 0.15)); K.kotak(0, h * (tp + 0.04), 0.01, w * 1.02, h * 0.07, d * 1.02, campur(c, '#ffffff', 0.12)); K.kotak(0, h * 0.86, -d * 0.56, w * 0.8, 0.04, 0.04, '#22262a'); K.kotak(0, h * 0.5, d * 0.45, w * 0.42, h * 0.16, 0.012, '#e9efe9', 0, null, 1);
    for (const s of [-1, 1]) { K.batang([s * w * 0.36, h * 0.1, -d * 0.4], [s * w * 0.5, h * 0.1, -d * 0.4], h * 0.1, h * 0.1, '#1b1d20', 14); K.kotak(s * w * 0.3, 0, d * 0.28, 0.05, h * 0.13, 0.05, '#1b1d20'); }
  });
  const kursi = sederhana((K, b, st) => {
    const c = st.wall || '#d9b68a', k = '#e9e6df', w = b.w, d = b.d, h = b.h, s = h * 0.5; for (const x of [-1, 1]) { const X = x * (w / 2 - 0.03); K.batang([X, 0, d / 2 - 0.02], [X, s, d / 2 - 0.06], 0.014, 0.014, k, 6); K.batang([X, 0, -d / 2], [X, s, -d / 2 + 0.05], 0.014, 0.014, k, 6); K.batang([X, s, -d / 2 + 0.05], [X, h, -d / 2 - 0.02], 0.014, 0.014, k, 6); K.batang([X, s - 0.02, -d / 2 + 0.05], [X, s - 0.02, d / 2 - 0.06], 0.013, 0.013, k, 6); }
    K.kotak(0, s, 0, w, 0.025, d - 0.06, c); K.kotak(0, h * 0.78, -d / 2 + 0.01, w - 0.02, h * 0.2, 0.022, c);
  });
  const mejaair = sederhana((K, b, st) => {
    const c = st.wall || '#8b6f55', w = b.w, d = b.d, h = b.h; K.kotak(0, h - 0.04, 0, w, 0.04, d, c); K.kotak(0, h * 0.45, d / 2 - 0.04, w * 0.86, h * 0.42, 0.02, campur(c, '#d9c2a0', 0.4)); for (const x of [-1, 1]) for (const z of [-1, 1]) K.kotak(x * (w / 2 - 0.05), 0, z * (d / 2 - 0.05), 0.035, h, 0.035, '#d8d6cf');
    K.tabung(w * 0.18, h, 0, 0.15, 0.16, 0.34, '#eef1f2', 18); K.tabung(w * 0.18, h + 0.34, 0, 0.165, 0.12, 0.07, '#e2e6e8', 18); K.batang([w * 0.18, h + 0.07, 0.15], [w * 0.18, h + 0.07, 0.22], 0.018, 0.018, '#c23b3b', 6); K.tabung(-w * 0.2, h, 0.03, 0.1, 0.12, 0.2, '#2f7fd0', 14); K.tabung(-w * 0.02, h, 0.12, 0.035, 0.045, 0.1, '#c9d6dc', 10); K.tabung(-w * 0.36, h, -0.06, 0.035, 0.045, 0.1, '#e8a03a', 10); return h + 0.9;
  });
  const tangga = sederhana((K, b, st) => { const c = st.wall || '#8d9094', w = b.w, h = b.h, n = Math.max(3, Math.round(h / 0.34)), P = (x, t) => [x * w / 2, t * h, b.d / 2 - t * b.d]; for (const x of [-1, 1]) K.batang(P(x, 0), P(x, 1), 0.035, 0.03, c, 6); for (let i = 1; i < n; i++) K.batang(P(-1, i / n), P(1, i / n), 0.022, 0.022, campur(c, '#ffffff', 0.25), 6); });
  /** Sandal yang dilepas di depan teras. */
  const sandal = sederhana((K, b) => {
    const r = acak(b.id), n = Math.max(2, Math.round(b.w * b.d * 2.6)), wr = ['#26262a', '#e9dfc6', '#3a3f46', '#8a4a3a', '#2f5fae', '#d8cdb4', '#4a4a4c', '#c98a9a'];
    for (let i = 0; i < n; i++) { const x = (r() - 0.5) * (b.w - 0.3), z = (r() - 0.5) * (b.d - 0.3), a = r() < 0.7 ? Math.PI + (r() - 0.5) * 0.8 : r() * PUTAR, c = wr[Math.floor(r() * wr.length)]; for (const s of [-1, 1]) { const m = a + s * 0.12, px = x + Math.cos(a) * s * 0.075, pz = z - Math.sin(a) * s * 0.075, sx = Math.sin(m), cx = Math.cos(m); K.gumpal(px, 0.022, pz, 0.052, 0.022, 0.052, c, 8, 4); K.gumpal(px + sx * 0.12, 0.022, pz + cx * 0.12, 0.056, 0.022, 0.06, c, 8, 4); K.kotak(px + sx * 0.06, 0.002, pz + cx * 0.06, 0.088, 0.036, 0.15, c, m); K.gumpal(px + sx * 0.11, 0.05, pz + cx * 0.11, 0.05, 0.03, 0.045, campur(c, '#ffffff', 0.16), 8, 4); } }
    return 1;
  });
  /** Papan tegak tinggi berwarna hijau dengan tulisan dari atas ke bawah. */
  const TEKS = {};
  function papantegak(b, g) {
    const st = b.style || {}, c = st.wall || '#1f8a5b', t = String(st.text || 'NURUL HAYAH 4').slice(0, 24), k = c + '|' + t, K = new Kumpul(), w = b.w, h = b.h;
    if (!TEKS[k]) { const q = document.createElement('canvas'); q.width = 128; q.height = 640; const x = q.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 128, 640); x.fillStyle = '#f5b301'; x.fillRect(0, 0, 128, 14); x.fillRect(0, 590, 128, 14); x.fillStyle = '#d62828'; x.fillRect(0, 604, 128, 36); x.save(); x.translate(64, 302); x.rotate(-Math.PI / 2); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 72; do { x.font = `bold ${f}px system-ui,Segoe UI,Roboto,sans-serif`; f -= 3; } while (x.measureText(t).width > 540 && f > 14); x.fillText(t, 0, 4); x.restore(); const m = new THREE.CanvasTexture(q); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; TEKS[k] = new THREE.MeshLambertMaterial({ map: m }); }
    K.kotak(0, 0, 0, w * 0.7, 0.25, 0.5, '#9a9a96'); for (const s of [-1, 1]) K.batang([s * w * 0.36, 0.2, 0], [s * w * 0.36, h, 0], 0.04, 0.04, '#8b9095', 8); K.kotak(0, h * 0.2, 0, w, h * 0.8, 0.1, campur(c, '#000000', 0.2)); K.jadi(R.padat, g, true);
    const P = new Kumpul(); for (const a of [0, Math.PI]) P.bidang(0, h * 0.2 + 0.03, a ? -0.052 : 0.052, w - 0.06, h * 0.8 - 0.06, a); P.jadi(TEKS[k], g, false); g.userData.top = h + 0.8;
  }

  return {
    BUILD: { masjid, tanaman, bak, tongsampah, kursi, mejaair, tangga, sandal, papantegak,
      jalanbatu: (b, g) => permukaan(b, g, R.jalanbatu, '#ffffff', 1.8, 0.11, '#a5a19a'), pavingblok: (b, g) => permukaan(b, g, R.paving, '#a89f97', 1.2, 0.1, '#8d8882') },
    TANAMAN: Object.fromEntries(Object.entries(TANAMAN).map(([k, v]) => [k, v[0]])), UKURAN: Object.fromEntries(Object.entries(TANAMAN).map(([k, v]) => [k, [v[1], v[2]]])), ISI_BAK
  };
};
})(typeof window !== 'undefined' ? window : globalThis);
