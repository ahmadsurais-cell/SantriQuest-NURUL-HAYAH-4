/* Bentuk dan gambar yang dipakai bersama oleh bagian dalam gedung (ruangan.js), masjid, dan aset taman (aset.js).
   Banyak bentuk kecil digabung menjadi satu benda, supaya ringan digambar di HP. */
(function (root) {
'use strict';
let KELAS = null;
root.buatKumpul = function (THREE) {
  if (KELAS) return KELAS;
  const C = new THREE.Color();
  /** Pengumpul bentuk: semua kotak satu bahan digabung menjadi satu benda, supaya ringan digambar di HP. */
  class Kumpul {
    constructor(y0) { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.y0 = y0 || 0; }
    /** Kotak dengan alas di y. `atas` memberi warna lain untuk sisi atas; bagian bawah sedikit lebih gelap seperti bayangan lembut. */
    kotak(x, y, z, w, h, d, warna, a, atas, redup) {
      const s = Math.sin(a || 0), c = Math.cos(a || 0), X = w / 2, Z = d / 2, g = redup == null ? 0.86 : redup;
      const sisi = [[1, 0, 0, [X, 0, Z], [X, 0, -Z], [X, h, -Z], [X, h, Z]], [-1, 0, 0, [-X, 0, -Z], [-X, 0, Z], [-X, h, Z], [-X, h, -Z]],
        [0, 1, 0, [-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z]], [0, 0, 1, [-X, 0, Z], [X, 0, Z], [X, h, Z], [-X, h, Z]], [0, 0, -1, [X, 0, -Z], [-X, 0, -Z], [-X, h, -Z], [X, h, -Z]]];
      if (y > 0.02) sisi.push([0, -1, 0, [-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z]]);
      for (const [nx, ny, nz, ...v] of sisi) {
        C.set(ny > 0 && atas ? atas : warna);
        const b = this.p.length / 3;
        for (const q of v) {
          const k = q[1] === 0 && ny === 0 ? g : 1;
          this.p.push(x + q[0] * c + q[2] * s, y - this.y0 + q[1], z - q[0] * s + q[2] * c);
          this.n.push(nx * c + nz * s, ny, -nx * s + nz * c); this.c.push(C.r * k, C.g * k, C.b * k); this.u.push(0, 0);
        }
        this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    }
    /** Tabung tegak bersisi banyak dengan permukaan halus. */
    tabung(x, y, z, r0, r1, h, warna, n) {
      C.set(warna); const m = n || 14, b = this.p.length / 3;
      const taruh = (px, py, pz, nx, ny, nz, k) => { this.p.push(px, py - this.y0, pz); this.n.push(nx, ny, nz); this.c.push(C.r * k, C.g * k, C.b * k); this.u.push(0, 0); };
      for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); taruh(x + s * r0, y, z + c * r0, s, 0, c, 0.88); taruh(x + s * r1, y + h, z + c * r1, s, 0, c, 1); }
      for (let j = 0; j < m; j++) this.i.push(b + j * 2, b + j * 2 + 2, b + j * 2 + 3, b + j * 2, b + j * 2 + 3, b + j * 2 + 1);
      const t = this.p.length / 3; taruh(x, y + h, z, 0, 1, 0, 1);
      for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2; taruh(x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1, 0, 1, 0, 1); }
      for (let j = 0; j < m; j++) this.i.push(t, t + 1 + j, t + 2 + j);
    }
    /** Bidang tegak bergambar, menghadap arah a (0 = ke +z), dengan pengulangan gambar ru x rv. */
    bidang(x, y, z, w, h, a, ru, rv) {
      const s = Math.sin(a || 0), c = Math.cos(a || 0), b = this.p.length / 3;
      for (const [px, py, u, v] of [[-w / 2, 0, 0, 0], [w / 2, 0, 1, 0], [w / 2, h, 1, 1], [-w / 2, h, 0, 1]]) {
        this.p.push(x + px * c, y - this.y0 + py, z - px * s); this.n.push(s, 0, c); this.c.push(1, 1, 1); this.u.push(u * (ru || 1), v * (rv || 1));
      }
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    /** Bidang rebah bergambar, terbaca dari arah pintu depan (+z). */
    datar(x, y, z, w, h) {
      const b = this.p.length / 3; for (const [px, pz, u, v] of [[-w / 2, h / 2, 0, 0], [w / 2, h / 2, 1, 0], [w / 2, -h / 2, 1, 1], [-w / 2, -h / 2, 0, 1]]) { this.p.push(x + px, y - this.y0, z + pz); this.n.push(0, 1, 0); this.c.push(1, 1, 1); this.u.push(u, v); }
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    /** Bidang tegak yang mengambil satu bagian gambar: [u0, v0, u1, v1]. */
    potret(x, y, z, w, h, a, r) {
      const s = Math.sin(a || 0), c = Math.cos(a || 0), b = this.p.length / 3;
      for (const [px, py, u, v] of [[-w / 2, 0, r[0], r[1]], [w / 2, 0, r[2], r[1]], [w / 2, h, r[2], r[3]], [-w / 2, h, r[0], r[3]]]) { this.p.push(x + px * c, y - this.y0 + py, z - px * s); this.n.push(s, 0, c); this.c.push(1, 1, 1); this.u.push(u, v); }
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    /** Segi empat bebas dari empat titik [x, y, z], berlawanan jarum jam dilihat dari depan; uv boleh kosong. */
    segi(t, warna, uv) {
      const [a, b2, , d] = t, e = [b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1, b = this.p.length / 3;
      C.set(warna || '#ffffff'); t.forEach((q, i) => { this.p.push(q[0], q[1] - this.y0, q[2]); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(C.r, C.g, C.b); this.u.push(uv ? uv[i][0] : 0, uv ? uv[i][1] : 0); });
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    /** Sehelai daun berbentuk ketupat, tampak dari dua sisi. Arah cahaya `n` boleh diisi supaya tajuk pohon terlihat halus. */
    daun(x, y, z, panjang, lebar, yaw, angkat, warna, n, gelap) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), ca = Math.cos(angkat), sa = Math.sin(angkat), d = [sy * ca, sa, cy * ca], k = [cy, 0, -sy], N = n || [-sy * sa, ca, -cy * sa], b = this.p.length / 3, m = panjang * 0.45, g = gelap == null ? 0.72 : gelap;
      C.set(warna);
      [[0, 0, g], [m, lebar / 2, 1], [panjang, 0, 1], [m, -lebar / 2, 1]].forEach(([j, s, t]) => { this.p.push(x + d[0] * j + k[0] * s, y - this.y0 + d[1] * j, z + d[2] * j + k[2] * s); this.n.push(N[0], N[1], N[2]); this.c.push(C.r * t, C.g * t, C.b * t); this.u.push(0, 0); });
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2);
    }
    /** Gumpalan membulat (bagian dalam tajuk atau semak), permukaannya halus. */
    gumpal(x, y, z, rx, ry, rz, warna, m, n) {
      const b = this.p.length / 3, M = m || 8, T = n || 6; C.set(warna);
      for (let j = 0; j <= T; j++) for (let i = 0; i <= M; i++) { const v = j / T * Math.PI, u = i / M * Math.PI * 2, s = Math.sin(v), nx = s * Math.sin(u), ny = Math.cos(v), nz = s * Math.cos(u), k = 0.72 + 0.28 * (ny * 0.5 + 0.5); this.p.push(x + nx * rx, y - this.y0 + ny * ry, z + nz * rz); this.n.push(nx, ny, nz); this.c.push(C.r * k, C.g * k, C.b * k); this.u.push(0, 0); }
      for (let j = 0; j < T; j++) for (let i = 0; i < M; i++) { const p = b + j * (M + 1) + i, q = p + M + 1; if (j) this.i.push(p, q, p + 1); if (j < T - 1) this.i.push(p + 1, q, q + 1); }
    }
    /** Batang miring dari titik ke titik. */
    batang(a, z, r0, r1, warna, n) {
      const m = n || 7, d = [z[0] - a[0], z[1] - a[1], z[2] - a[2]], l = Math.hypot(...d) || 1, w = d.map(v => v / l), u0 = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = [w[1] * u0[2] - w[2] * u0[1], w[2] * u0[0] - w[0] * u0[2], w[0] * u0[1] - w[1] * u0[0]], lu = Math.hypot(...u), U = u.map(v => v / lu), V = [w[1] * U[2] - w[2] * U[1], w[2] * U[0] - w[0] * U[2], w[0] * U[1] - w[1] * U[0]], b = this.p.length / 3;
      C.set(warna); for (let j = 0; j <= m; j++) { const t = j / m * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), N = [0, 1, 2].map(i => U[i] * c + V[i] * s); [[a, r0, 0.85], [z, r1, 1]].forEach(([q, r, k]) => { this.p.push(q[0] + N[0] * r, q[1] - this.y0 + N[1] * r, q[2] + N[2] * r); this.n.push(...N); this.c.push(C.r * k, C.g * k, C.b * k); this.u.push(0, 0); }); }
      for (let j = 0; j < m; j++) this.i.push(b + j * 2, b + j * 2 + 2, b + j * 2 + 3, b + j * 2, b + j * 2 + 3, b + j * 2 + 1);
    }
    jadi(bahan, induk, bayang) {
      if (!this.i.length) return null;
      const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
      f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('uv', this.u, 2); g.setIndex(this.i);
      const m = new THREE.Mesh(g, bahan); m.castShadow = !!bayang; m.receiveShadow = true; induk.add(m); return m;
    }
  }
  return (KELAS = Kumpul);
};

/** Bilangan acak yang selalu sama untuk teks yang sama, supaya bentuk tanaman tidak berubah tiap kali peta dibuka. */
root.acakTetap = function (teks) {
  let h = 2166136261; for (const c of String(teks)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
};

// ---------- gambar permukaan ----------
let G = null;
/** Bahan bergambar: pola roster bintang, genteng, marmer, kaligrafi, papan nama masjid, plafon kayu, batu balok, paving, dan jalan batu. */
root.gambarBersama = function (THREE) {
  if (G) return G;
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const teks = (c, ulang) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const rnd = root.acakTetap('gambar'), bahan = c => new THREE.MeshLambertMaterial({ map: teks(c, true), vertexColors: true });
  // roster bintang delapan: putih gading dengan garis terakota (1 ulangan = 1 m)
  const po = kanvas(128, 128); { const g = po.getContext('2d'); g.fillStyle = '#f8efe2'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#b06a42'; g.lineWidth = 5; g.lineJoin = 'miter';
    const bintang = (x, y, r) => { for (const a of [0, Math.PI / 4]) { g.beginPath(); for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2 + Math.PI / 4; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r); } g.closePath(); g.stroke(); } };
    for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) { bintang(x, y, 34); g.fillStyle = '#b06a42'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
    g.beginPath(); for (const [a, b, c, d] of [[64, 0, 64, 30], [64, 98, 64, 128], [0, 64, 30, 64], [98, 64, 128, 64], [34, 0, 64, 30], [94, 0, 64, 30], [34, 128, 64, 98], [94, 128, 64, 98], [0, 34, 30, 64], [0, 94, 30, 64], [128, 34, 98, 64], [128, 94, 98, 64]]) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); }
  // genteng: 1 ulangan = 1,2 m, 4 kolom x 4 baris
  const gt = kanvas(128, 128); { const g = gt.getContext('2d'); g.fillStyle = '#c9c3c4'; g.fillRect(0, 0, 128, 128); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = k * 32, y = r * 32, d = g.createLinearGradient(0, y, 0, y + 30), v = 225 + Math.floor(rnd() * 30); d.addColorStop(0, `rgb(${v},${v},${v})`); d.addColorStop(1, '#a9a4a6'); g.fillStyle = d; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 31, y); g.lineTo(x + 31, y + 22); g.quadraticCurveTo(x + 16, y + 34, x + 1, y + 22); g.fill(); g.fillStyle = 'rgba(60,30,36,.55)'; g.fillRect(x, y, 1.5, 32); g.fillRect(x, y + 30, 32, 2); } }
  // batu balok bak tanaman: 1 ulangan = 1 m x 0,5 m, 2 baris
  const bt = kanvas(256, 128); { const g = bt.getContext('2d'); g.fillStyle = '#8f8f8d'; g.fillRect(0, 0, 256, 128); for (let r = 0; r < 3; r++) for (let k = -1; k < 3; k++) { const x = k * 128 + (r % 2) * 64, y = r * 42.7, v = Math.floor(185 + rnd() * 55), q = [x, y]; g.fillStyle = `rgb(${v},${v},${v - 2})`; for (const s of [0, 256, -256]) g.fillRect(q[0] + 2 + s, q[1] + 2, 124, 38.7); } for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(40,42,44,${rnd() * 0.16})`; g.fillRect(rnd() * 256, rnd() * 128, 2 + rnd() * 5, 1 + rnd() * 3); } }
  // paving balok: 1 ulangan = 1,2 m x 1,2 m, 6 baris bata yang bergeser
  const pv = kanvas(256, 256); { const g = pv.getContext('2d'); g.fillStyle = '#7d7a76'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) { const x = k * 85.33 + (r % 2) * 42.7, y = r * 42.67, v = 190 + rnd() * 55, m = rnd() * 14; g.fillStyle = `rgb(${v + m | 0},${v | 0},${v - m * 0.6 | 0})`; g.fillRect(x + 1.5, y + 1.5, 82.3, 39.7); g.fillRect(x + 1.5 - 256, y + 1.5, 82.3, 39.7); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(50,44,40,${rnd() * 0.14})`; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 4, 1 + rnd() * 3); } }
  // jalan batu: 1 ulangan = 1,8 m (2 x 2 batu persegi bersela kerikil)
  const jb = kanvas(256, 256); { const g = jb.getContext('2d'); g.fillStyle = '#8f8a80'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 130 + rnd() * 125, x = rnd() * 256, y = rnd() * 256; g.fillStyle = `rgb(${v | 0},${v * 0.96 | 0},${v * 0.88 | 0})`; g.beginPath(); g.arc(x, y, 1.2 + rnd() * 1.8, 0, 7); g.fill(); } for (const x of [0, 128]) for (const y of [0, 128]) { const v = 92 + rnd() * 26; g.fillStyle = `rgb(${v | 0},${v + 1 | 0},${v + 3 | 0})`; g.fillRect(x + 9, y + 9, 110, 110); for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '20,22,26' : '200,204,208'},${rnd() * 0.13})`; g.fillRect(x + 9 + rnd() * 104, y + 9 + rnd() * 106, 2 + rnd() * 8, 1 + rnd() * 4); } } }
  // plafon kayu: 1 ulangan = 1 m, bilah selebar 12,5 cm
  const ky = kanvas(256, 64); { const g = ky.getContext('2d'); for (let i = 0; i < 8; i++) { const v = rnd() * 22; g.fillStyle = `rgb(${134 + v | 0},${84 + v | 0},${54 + v | 0})`; g.fillRect(i * 32, 0, 32, 64); g.fillStyle = '#5b3622'; g.fillRect(i * 32, 0, 4, 64); g.fillStyle = 'rgba(255,220,180,.35)'; g.fillRect(i * 32 + 4, 0, 2, 64); } for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(70,36,18,${rnd() * 0.18})`; g.fillRect(rnd() * 256, rnd() * 64, 1, 8 + rnd() * 30); } }
  // roster cokelat berpola bulat: 1 ulangan = 25 cm
  const rs = kanvas(64, 64); { const g = rs.getContext('2d'); g.fillStyle = '#a5683f'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#3a2218'; for (const [x, y] of [[16, 16], [48, 16], [16, 48], [48, 48]]) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); } g.fillStyle = '#c48a5c'; for (const [x, y] of [[16, 16], [48, 16], [16, 48], [48, 48]]) { g.fillRect(x - 11, y - 1.5, 22, 3); g.fillRect(x - 1.5, y - 11, 3, 22); } g.strokeStyle = '#6f4227'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); }
  // keramik dinding dan lantai: 1 ulangan = 1,2 m, 4 x 4 petak bernat
  const kr = kanvas(256, 256); { const g = kr.getContext('2d'); g.fillStyle = '#b9bdbd'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const v = 240 + Math.floor(rnd() * 14), x = k * 64, y = r * 64, d = g.createLinearGradient(x, y, x + 64, y + 64); d.addColorStop(0, `rgb(${v},${v},${v})`); d.addColorStop(1, `rgb(${v - 9},${v - 8},${v - 7})`); g.fillStyle = d; g.fillRect(x + 1.2, y + 1.2, 61.6, 61.6); } }
  // atap seng bergelombang: 1 ulangan = 1 m
  const sg = kanvas(128, 32); { const g = sg.getContext('2d'); for (let i = 0; i < 8; i++) { const d = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); d.addColorStop(0, '#b4babf'); d.addColorStop(0.45, '#f2f5f7'); d.addColorStop(1, '#a2a9ae'); g.fillStyle = d; g.fillRect(i * 16, 0, 16, 32); } }
  // satu lembar 1024 x 512: marmer hitam, dua pita kaligrafi, papan nama, jadwal, air
  const lb = kanvas(1024, 512), W = 1024, H = 512, daerah = (x, y, w, h) => [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H], g = lb.getContext('2d');
  g.fillStyle = '#19181b'; g.fillRect(0, 0, 256, 512); g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { let x = rnd() * 256, y = rnd() * 512; const arah = rnd() * 6.3; g.strokeStyle = `rgba(${rnd() < 0.3 ? '196,164,118' : '205,205,210'},${0.12 + rnd() * 0.4})`; g.lineWidth = 0.6 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += Math.cos(arah + (rnd() - 0.5) * 1.8) * 26; y += Math.sin(arah + (rnd() - 0.5) * 1.8) * 26; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 2; for (let y = 128; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  // kaligrafi QS Al-Baqarah 238, terbagi di kanan dan kiri mihrab
  ['حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ', 'وَقُومُوا لِلَّهِ قَانِتِينَ'].forEach((t, i) => {
    const y = i * 96; g.fillStyle = '#b08a3e'; g.fillRect(256, y, 768, 96); g.fillStyle = '#d8b765'; for (let x = 262; x < 1020; x += 16) { g.fillRect(x, y + 3, 8, 5); g.fillRect(x, y + 88, 8, 5); }
    g.fillStyle = '#2a1a16'; g.fillRect(270, y + 12, 740, 72); g.fillStyle = '#f4ead6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; let f = 50; do { g.font = `bold ${f}px "Noto Naskh Arabic","Traditional Arabic","Geeza Pro",serif`; f -= 2; } while (g.measureText(t).width > 690 && f > 20); g.fillText(t, 640, y + 50);
  }); g.direction = 'ltr';
  // papan nama di kanan pintu
  g.fillStyle = '#b87a3a'; g.fillRect(256, 192, 256, 192); g.fillStyle = '#17171a'; g.fillRect(268, 204, 232, 168); g.strokeStyle = '#d6cfc0'; g.lineWidth = 2; g.strokeRect(274, 210, 220, 156); g.fillStyle = '#e8c872'; g.font = 'bold 34px "Noto Naskh Arabic","Traditional Arabic",serif'; g.fillText('مسجد النور', 384, 250); g.fillStyle = '#e6dcc6'; g.font = 'bold 15px system-ui,sans-serif'; g.fillText('Pondok Pesantren', 384, 292); g.fillText('NURUL HAYAH 4', 384, 312); g.font = '12px system-ui,sans-serif'; g.fillText('Luragung, Kuningan', 384, 332); g.fillText('1445 H / 2024 M', 384, 350);
  // jadwal shalat di pilar marmer
  g.fillStyle = '#f3f3ef'; g.fillRect(512, 192, 128, 192); g.fillStyle = '#0e7a4f'; g.fillRect(512, 192, 128, 34); g.fillStyle = '#ffffff'; g.font = 'bold 15px system-ui,sans-serif'; g.fillText('JADWAL SHALAT', 576, 210); g.fillStyle = '#555'; for (let i = 0; i < 9; i++) { g.fillRect(524, 240 + i * 15, 44, 5); g.fillRect(584, 240 + i * 15, 44, 5); }
  // piagam berbingkai
  g.fillStyle = '#1c1c1e'; g.fillRect(640, 192, 192, 144); g.fillStyle = '#f7f5ee'; g.fillRect(650, 202, 172, 124); g.fillStyle = '#8b8b88'; for (let i = 0; i < 5; i++) g.fillRect(676 + i * 4, 224 + i * 17, 120 - i * 8, 5);
  G = {
    pola: bahan(po), genteng: bahan(gt), batu: bahan(bt), paving: bahan(pv), jalanbatu: bahan(jb), kayu: new THREE.MeshLambertMaterial({ map: teks(ky, true), vertexColors: true, emissive: '#3a2216' }),
    lembar: new THREE.MeshLambertMaterial({ map: teks(lb), vertexColors: true }), padat: new THREE.MeshLambertMaterial({ vertexColors: true }), dinding: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#3a332b' }),
    roster: bahan(rs), keramik: bahan(kr), seng: bahan(sg),
    marmer: daerah(2, 2, 252, 508), kaligrafi: [daerah(256, 0, 768, 96), daerah(256, 96, 768, 96)], papan: daerah(256, 192, 256, 192), jadwal: daerah(512, 192, 128, 192), piagam: daerah(640, 192, 192, 144)
  };
  return G;
};
})(typeof window !== 'undefined' ? window : globalThis);
