/* Pos Security SantriQuest - NURUL HAYAH 4: bentuk luar, denah dalam, dan perabotnya, dibuat dari video pengelola (26 Des 2026).
   Bilik panel bergaris: atas putih, bawah biru kelabu yang catnya mengelupas, atap seng tipis. Kaca bertulisan di depan dan belakang, pintu triplek di samping kiri. */
(function (root) {
'use strict';
const W = 5, D = 4.5, YL = 0.16, H = 2.72, PAN = 0.24;   // ukuran dasar, tinggi lantai, tinggi dinding, dan jarak garis panel
const LK = [0.95, 2.28], PT = [-1.55, -0.55];            // tinggi kaca, dan letak pintu di dinding kiri
const KELABU = '#46566a', BIRU = '#46566e', PUTIH = '#eceded';

let GB = null;
function gambar(THREE) {
  if (GB) return GB;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = root.acakTetap('pos'), R = (x, y, w, h) => [x / 1024, 1 - (y + h) / 512, (x + w) / 1024, 1 - y / 512], S = 'system-ui,"Segoe UI",sans-serif', tulis = (t, x, y, f, w, mx) => { g.font = f; g.fillStyle = w; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, mx); };
  const kaca = (x, y, w, h) => { const q = g.createLinearGradient(x, y, x + w, y + h); q.addColorStop(0, '#2a3338'); q.addColorStop(0.45, '#161b1e'); q.addColorStop(1, '#30393d'); g.fillStyle = q; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(190,215,220,.10)'; for (let i = 0; i < 4; i++) { const u = x + w * (0.1 + i * 0.24); g.beginPath(); g.moveTo(u, y); g.lineTo(u + 46, y); g.lineTo(u - 40, y + h); g.lineTo(u - 86, y + h); g.fill(); } g.fillStyle = 'rgba(160,140,110,.12)'; for (let i = 0; i < 60; i++) g.fillRect(x + r() * w, y + h * 0.6 + r() * h * 0.4, 2 + r() * 4, 2); };
  kaca(0, 0, 600, 250); tulis('POS SECURITY', 300, 82, `900 70px "Arial Black",Impact,${S}`, '#f4f6f6', 560);
  g.fillStyle = '#c4161c'; g.fillRect(170, 152, 260, 70); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.strokeRect(176, 158, 248, 58); tulis('TAMU WAJIB LAPOR', 300, 174, `900 25px ${S}`, '#ffffff', 236); tulis('1 X 24 JAM', 300, 200, `900 24px ${S}`, '#ffee3a', 236);
  kaca(0, 256, 600, 250); g.fillStyle = '#f2f3f1'; g.fillRect(40, 296, 520, 128); tulis('POS SECURITY', 300, 334, `900 58px "Arial Black",Impact,${S}`, '#1b2a55', 500); tulis('NURUL HAYAH 4', 300, 392, `900 46px "Arial Black",Impact,${S}`, '#b3202a', 480);
  // triplek: serat kayu dan mata kayu
  g.fillStyle = '#c79a63'; g.fillRect(610, 0, 200, 400); for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(110,68,30,${0.1 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; const x = 612 + r() * 196; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 34, 130, x + (r() - 0.5) * 34, 270, x + (r() - 0.5) * 12, 400); g.stroke(); } for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(90,50,20,.4)'; g.beginPath(); g.ellipse(640 + r() * 140, 40 + r() * 320, 7, 15, 0, 0, 7); g.stroke(); }
  // jadwal jaga di dinding (tanpa nama orang), kalender, dan kain merah putih
  g.fillStyle = '#f8f8f4'; g.fillRect(820, 0, 200, 150); tulis('JADWAL JAGA', 920, 20, `800 20px ${S}`, '#1b2a55'); g.strokeStyle = '#8f979d'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(830, 38 + i * 17); g.lineTo(1010, 38 + i * 17); g.stroke(); } for (const x of [830, 890, 950, 1010]) { g.beginPath(); g.moveTo(x, 38); g.lineTo(x, 140); g.stroke(); } ['Pagi', 'Siang', 'Malam'].forEach((t, i) => tulis(t, 860 + i * 60, 47, `700 11px ${S}`, '#33383d')); g.fillStyle = '#9aa2a8'; for (let i = 0; i < 15; i++) g.fillRect(838 + (i % 3) * 60, 60 + Math.floor(i / 3) * 17, 34 + r() * 10, 4);
  g.fillStyle = '#c4161c'; g.fillRect(820, 160, 200, 60); g.fillStyle = '#f4f4f1'; g.fillRect(820, 220, 200, 60); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(824 + i * 22, 160, 8, 120); }
  g.fillStyle = '#fbfbf8'; g.fillRect(820, 290, 110, 140); g.fillStyle = '#0e7a4f'; g.fillRect(820, 290, 110, 40); tulis('NURUL HAYAH 4', 875, 310, `800 13px ${S}`, '#ffffff', 104); g.fillStyle = '#555b61'; for (let i = 0; i < 30; i++) { if (i % 7 === 6) g.fillStyle = '#c4161c'; else g.fillStyle = '#555b61'; g.fillRect(828 + (i % 7) * 14, 342 + Math.floor(i / 7) * 16, 8, 8); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (GB = { mat: new THREE.MeshLambertMaterial({ map: t, vertexColors: true, emissive: '#1c1c1c' }), depan: R(0, 0, 600, 250), belakang: R(0, 256, 600, 250), triplek: R(610, 0, 200, 400), jadwal: R(820, 0, 200, 150), kain: R(820, 160, 200, 120), kalender: R(820, 290, 110, 140) });
}

/** Denah bagian dalam. Pintunya di samping kiri; dinding diurutkan depan, belakang, kiri, kanan. */
const DENAH = {
  w: W, d: D, tinggi: H, luarTinggi: 2.9, lantai: YL, warna: '#ddd3bf', kusen: '#4a5157', lis: '#8d8778', puncak: '#c9c0ad', keluar: 1.2, min: 0.7,
  pintu: { x: -W / 2, z: (PT[0] + PT[1]) / 2, nx: -1, nz: 0 }, alas: [[-W / 2 - 0.05, W / 2 + 0.05, -D / 2 - 0.05, D / 2 + 0.05, YL], [-W / 2 - 0.75, -W / 2, PT[0] - 0.2, PT[1] + 0.2, YL * 0.62]], tepi: { x: 2.6, z0: 2.4, z1: 3 },
  bentuk: [[-W / 2, W / 2, -D / 2, D / 2]], ruang: [['Pos Security', -W / 2, W / 2, -D / 2, D / 2]],
  dinding: [
    [-W / 2, D / 2, W / 2, D / 2, [[-1.7, 1.7, 'loket']], 1], [-W / 2, -D / 2, W / 2, -D / 2, [[-1.8, 1.8, 'loket']], 1],
    [-W / 2, -D / 2, -W / 2, D / 2, [[...PT, 'triplek'], [-0.1, 1.5, 'loket']], 1], [W / 2, -D / 2, W / 2, D / 2, [[-1.9, -0.2, 'celah'], [0.2, 1.9, 'celah']], 1]
  ],
  bahanLembar: THREE => gambar(THREE).mat,
  gambar(g, X, Z, S, petak) { petak(-W / 2, -D / 2, W / 2, D / 2, '#ddd2bd', 'rgba(140,124,100,.6)', 0.4); g.fillStyle = 'rgba(120,96,66,.13)'; g.beginPath(); g.ellipse(X(-1.7), Z(-1), S * 0.8, S * 0.55, 0, 0, 7); g.fill(); },
  isi(P) {
    P.mejaPos(-0.55, 1.72); P.kursi(-0.5, 0.95, Math.PI, '#2b3038'); P.kasurSandar(2.12, -1.15); P.dispenser(1.95, 1.75); P.rakPos(1.6, -1.98); P.lemariPos(-0.9, -1.95); P.sapuPel(-2.2, 1.95); P.sepatuPos(-1.75, 0.35);
  },
  /** Bagian yang ikut turun bersama dinding: garis panel, cat biru di bawah, rangka baja, jaket, kain, dan jadwal jaga. */
  tempel(i, { atas, bawah, lembar, y0 }) {
    const sisi = [[0, D / 2 - 0.09, Math.PI, W], [0, -D / 2 + 0.09, 0, W], [-W / 2 + 0.09, 0, Math.PI / 2, D], [W / 2 - 0.09, 0, -Math.PI / 2, D]][i], [x, z, a, L] = sisi, s = Math.sin(a), c = Math.cos(a), kt = (u, y1, y2, n, w, d, wr) => { for (const [K, p, q] of [[bawah, y1, Math.min(y2, 0.95)], [atas, Math.max(y1, 0.95), y2]]) if (q - p > 0.005) K.kotak(x + u * c + n * s, y0 + p, z - u * s + n * c, w, q - p, d, wr, a, null, 1); };
    const lubang = DENAH.dinding[i][4].map(([p, q, j]) => { const v = [p, q].map(t => (i < 2 ? t * c : -t * s)); return [Math.min(...v), Math.max(...v), ...(j === 'loket' ? LK : j === 'triplek' ? [0, 2.12] : [2.3, 2.6])]; });
    for (let u = -L / 2 + 0.2; u < L / 2 - 0.1; u += PAN) { let y = 0.94; for (const [p, q, y1, y2] of lubang) if (u > p - 0.05 && u < q + 0.05) { if (y1 > y) kt(u, y, y1 - 0.05, 0.004, 0.014, 0.01, '#bfb39b'); y = Math.max(y, y2 + 0.03); } if (y < H) kt(u, y, H - 0.02, 0.004, 0.014, 0.01, '#bfb39b'); }
    { let u = -L / 2 + 0.09; for (const [p, q, y1] of lubang.filter(l => l[2] === 0).concat([[L / 2 - 0.09, 9, 0]])) { if (p > u) kt((u + p) / 2, 0.02, 0.92, 0.008, p - u, 0.012, BIRU); u = q; } }
    for (const u of [-L / 2 + 0.1, L / 2 - 0.1]) kt(u, 0, H, 0.03, 0.06, 0.06, '#7c858c'); kt(0, H - 0.07, H - 0.01, 0.03, L - 0.1, 0.05, '#7c858c'); kt(0, 0.92, 0.96, 0.02, i === 2 ? 0.02 : L - 0.12, 0.03, '#7c858c');
    const lb = (u, y, w, h, n) => lembar.potret(x + u * c + 0.02 * s, y0 + y, z - u * s + 0.02 * c, w, h, a, GB[n]);
    if (i === 2) { // daun pintu triplek berangka kelabu, terbuka ke dalam; jadwal jaga di sampingnya
      const m = 0.16, L2 = 0.86, hz = PT[0] + 0.1, C = Math.cos(m), Sn = Math.sin(m), at = (r, y1, y2, w, d, wr) => { for (const [K, p, q] of [[bawah, y1, Math.min(y2, 0.95)], [atas, Math.max(y1, 0.95), y2]]) if (q - p > 0.005) K.kotak(-W / 2 + 0.12 + r * C, y0 + p, hz + r * Sn, w, q - p, d, wr, -m, null, 1); };
      at(L2 / 2, 0.03, 2.04, L2, 0.03, '#c79a63'); for (const r of [0.03, L2 - 0.03]) at(r, 0.03, 2.04, 0.06, 0.05, '#4a5157'); for (const y of [0.03, 1.0, 1.98]) at(L2 / 2, y, y + 0.06, L2, 0.05, '#4a5157'); at(L2 - 0.1, 0.96, 1.08, 0.04, 0.11, '#c9ced2'); lb(-1.86, 1.35, 0.5, 0.38, 'jadwal');
    }
    if (i === 3) { // jaket gelap dan kain yang digantung, serta kabel yang menjuntai
      for (const [u, y, w, h, wr] of [[-1.35, 1.12, 0.46, 0.86, '#23282e'], [-0.86, 1.3, 0.3, 0.66, '#7a2f33'], [-0.52, 1.36, 0.26, 0.58, '#c9b28c']]) { kt(u, y + h, y + h + 0.07, 0.06, 0.03, 0.07, '#c9ced2'); kt(u, y + h * 0.55, y + h, 0.075, w * 0.8, 0.09, wr); kt(u, y, y + h * 0.6, 0.07, w, 0.075, wr); if (w > 0.4) for (const t of [-1, 1]) kt(u + t * 0.24, y + 0.12, y + h * 0.95, 0.07, 0.1, 0.08, '#1c2025'); }
      kt(0.3, 1.0, H - 0.08, 0.018, 0.015, 0.015, '#17181b'); kt(0.3, 0.96, 1.06, 0.03, 0.11, 0.05, '#f1f3f4'); lb(1.0, 1.25, 0.38, 0.5, 'kalender');
    }
    if (i === 1) { // kain merah putih dan triplek menutup panel biru yang rusak di bawah kaca belakang
      lb(-1.1, 0.25, 0.8, 0.6, 'kain'); lb(0.4, 0.1, 1.5, 0.78, 'triplek');
    }
  },
  /** Atap seng dengan gording baja yang tampak dari dalam. */
  plafon(K, kayu, nyala, y) {
    K.segi([[-W / 2, y + 0.2, -D / 2], [W / 2, y + 0.2, -D / 2], [W / 2, y + 0.2, D / 2], [-W / 2, y + 0.2, D / 2]], '#a7afb4'); for (let i = 0; i < 26; i++) K.kotak(-W / 2 + (i + 0.5) * W / 26, y + 0.175, 0, 0.06, 0.03, D, i % 2 ? '#8f989e' : '#b9c0c5', 0, null, 1); for (const z of [-1.4, 0, 1.4]) K.kotak(0, y + 0.06, z, W, 0.1, 0.05, '#6d767c', 0, null, 1); K.kotak(0, y + 0.02, 0, 0.05, 0.08, D, '#6d767c', 0, null, 1); nyala.kotak(0.4, y - 0.04, 0.2, 0.9, 0.05, 0.07, '#ffffff');
  }
};

/** Perabot pos. `a` = alat gambar dari ruangan.js. */
function perabot({ K, y0, halang }) {
  const kt = (x, y, z, w, h, d, c, a, atas) => K.kotak(x, y0 + y, z, w, h, d, c, a || 0, atas);
  return {
    mejaPos(x, z) { kt(x, 0.7, z, 1.9, 0.045, 0.6, '#8f3a2c', 0, '#a4483a'); for (const s of [-1, 1]) for (const t of [-1, 1]) kt(x + s * 0.88, 0, z + t * 0.24, 0.05, 0.7, 0.05, '#17181b'); for (const t of [-1, 1]) kt(x, 0.62, z + t * 0.24, 1.76, 0.08, 0.04, '#17181b'); kt(x, 0.16, z - 0.24, 1.76, 0.04, 0.04, '#17181b'); for (let i = 0; i < 6; i++) kt(x - 0.55 + (i % 2) * 0.02, 0.745 + i * 0.012, z + 0.03, 0.3, 0.011, 0.22, ['#d9cfc0', '#b3202a', '#33507f', '#e9e4d6', '#e9b23a', '#3f7a5a'][i], (i % 3 - 1) * 0.2); kt(x - 0.1, 0.745, z + 0.06, 0.34, 0.012, 0.24, '#f4f4f1', 0.25); kt(x + 0.02, 0.757, z + 0.02, 0.012, 0.012, 0.15, '#1b2a55', 0.7); K.tabung(x + 0.4, y0 + 0.745, z + 0.05, 0.04, 0.045, 0.1, '#e9ebec', 14); K.tabung(x + 0.66, y0 + 0.745, z + 0.08, 0.035, 0.035, 0.24, '#2f7a5a', 12); kt(x + 0.82, 0.745, z - 0.12, 0.08, 0.15, 0.05, '#17181b'); K.batang([x + 0.84, y0 + 0.88, z - 0.12], [x + 0.84, y0 + 1.04, z - 0.12], 0.007, 0.005, '#17181b', 5); halang(x, z, 1.92, 0.6); },
    kasurSandar(x, z) { for (let i = 0; i < 2; i++) { const u = x - i * 0.2; K.segi([[u - 0.13, y0, z + 0.95], [u - 0.13, y0, z - 0.95], [u + 0.1, y0 + 1.75, z - 0.95], [u + 0.1, y0 + 1.75, z + 0.95]].reverse(), i ? '#8f9599' : '#7d8387'); for (const s of [-1, 1]) K.segi(s > 0 ? [[u - 0.13, y0, z + 0.95], [u + 0.05, y0, z + 0.95], [u + 0.28, y0 + 1.75, z + 0.95], [u + 0.1, y0 + 1.75, z + 0.95]] : [[u + 0.05, y0, z - 0.95], [u - 0.13, y0, z - 0.95], [u + 0.1, y0 + 1.75, z - 0.95], [u + 0.28, y0 + 1.75, z - 0.95]], '#6b7174'); K.segi([[u + 0.1, y0 + 1.75, z + 0.95], [u + 0.28, y0 + 1.75, z + 0.95], [u + 0.28, y0 + 1.75, z - 0.95], [u + 0.1, y0 + 1.75, z - 0.95]], '#a3a9ac'); for (let k = 0; k < 6; k++) { const t = 0.12 + k * 0.15, q = u - 0.137 + t * 0.23; K.batang([q, y0 + t * 1.75, z - 0.9], [q, y0 + t * 1.75, z + 0.9], 0.006, 0.006, '#5b6063', 4); } } halang(x - 0.06, z, 0.62, 1.94); },
    dispenser(x, z) { kt(x, 0, z, 0.34, 0.92, 0.34, '#f2f3f2'); kt(x, 0.5, z - 0.172, 0.28, 0.32, 0.01, '#17181b', 0, null); kt(x, 0.1, z - 0.172, 0.28, 0.34, 0.008, '#dfe2e2'); for (const [s, c] of [[-0.07, '#c4161c'], [0.07, '#2f6fb5']]) kt(x + s, 0.66, z - 0.19, 0.04, 0.05, 0.05, c); K.tabung(x, y0 + 0.92, z, 0.1, 0.13, 0.06, '#8fc3e0', 18); K.tabung(x, y0 + 0.98, z, 0.14, 0.14, 0.27, '#8fc3e0', 20); K.tabung(x, y0 + 1.25, z, 0.14, 0.06, 0.06, '#8fc3e0', 18); halang(x, z, 0.4, 0.4); },
    rakPos(x, z) { kt(x, 0.44, z, 0.9, 0.035, 0.38, '#a8733f'); for (const s of [-1, 1]) for (const t of [-1, 1]) kt(x + s * 0.41, 0, z + t * 0.15, 0.04, 0.44, 0.04, '#6b4526'); K.tabung(x - 0.2, y0 + 0.475, z, 0.16, 0.17, 0.2, '#f2f3f2', 20); K.tabung(x - 0.2, y0 + 0.675, z, 0.17, 0.1, 0.06, '#26282d', 20); kt(x - 0.2, 0.54, z + 0.165, 0.1, 0.07, 0.02, '#17181b'); K.tabung(x + 0.17, y0 + 0.475, z + 0.03, 0.07, 0.075, 0.09, '#e9ebec', 14); K.tabung(x + 0.33, y0 + 0.475, z - 0.04, 0.06, 0.06, 0.2, '#c4161c', 12); halang(x, z, 0.9, 0.4); },
    lemariPos(x, z) { kt(x, 0, z, 0.7, 0.62, 0.36, '#6d7b86', 0, '#82909b'); for (const s of [-1, 1]) { kt(x + s * 0.17, 0.05, z + 0.182, 0.31, 0.52, 0.012, '#7f8d98'); kt(x + s * 0.04, 0.28, z + 0.195, 0.02, 0.09, 0.02, '#d5dadd'); } K.gumpal(x - 0.1, y0 + 0.7, z, 0.13, 0.09, 0.14, '#c4161c', 14, 8); kt(x + 0.18, 0.62, z, 0.2, 0.1, 0.26, '#33507f', 0.2); halang(x, z, 0.72, 0.38); },
    sapuPel(x, z) { K.batang([x + 0.1, y0 + 0.05, z - 0.1], [x - 0.02, y0 + 1.45, z + 0.12], 0.013, 0.013, '#b98a5c', 6); K.gumpal(x + 0.12, y0 + 0.07, z - 0.12, 0.12, 0.08, 0.05, '#c9a24a', 9, 5); },
    sepatuPos(x, z) { for (const s of [-1, 1]) { K.gumpal(x + s * 0.09, y0 + 0.05, z + 0.03, 0.05, 0.05, 0.13, '#17181b', 9, 5); K.gumpal(x + s * 0.09, y0 + 0.13, z - 0.06, 0.05, 0.12, 0.06, '#17181b', 9, 6); } }
  };
}

/** Bentuk luar. `A` = alat bersama dari kompleks.js. */
function luar(b, g, A) {
  const { Kumpul, R, THREE, sisi, atapSeng, langit, plafonMat, campur, gelang } = A, G = gambar(THREE), st = b.style || {}, sx = b.w / W, sy = (b.h || 3.2) / 3.2, sz = b.d / D, r = root.acakTetap(b.id), C = st.wall || PUTIH;
  const [alas, tetap, muka, lembar, atap, seng, bayangan] = Array.from({ length: 7 }, () => new Kumpul()), hd = 2.9;
  alas.kotak(0, 0, 0, W + 0.12, YL - 0.005, D + 0.12, '#b9b5ab', 0, '#cfc8ba'); alas.kotak(-W / 2 - 0.4, 0, (PT[0] + PT[1]) / 2, 0.72, YL * 0.62, 1.5, '#aaa69c', 0, '#bdb9ae');
  // badan pos dan panel bergaris di keempat sisinya
  muka.kotak(0, YL, 0, W, hd, D, C, 0, null, 0.96);
  for (const [i, S, L] of [[0, sisi(0, D / 2, 0), W], [1, sisi(0, -D / 2, Math.PI), W], [2, sisi(-W / 2, 0, -Math.PI / 2), D], [3, sisi(W / 2, 0, Math.PI / 2), D]]) {
    const lb = (u, y, w, h, n) => { const [px, pz] = S.P(u, 0.062); lembar.potret(px, y, pz, w, h, S.a, G[n]); };
    S.kt(muka, 0, YL, 0.008, L + 0.03, 0.92, 0.03, KELABU, 1); S.kt(muka, 0, YL + 0.92, 0.014, L + 0.04, 0.05, 0.035, '#7c858c', 1); for (let u = -L / 2 + 0.12; u < L / 2; u += PAN) { S.kt(muka, u, YL + 0.97, 0.004, 0.02, hd - 0.99, 0.012, campur(C, '#8f979d', 0.45), 1); S.kt(muka, u, YL + 0.03, 0.022, 0.018, 0.88, 0.012, '#354253', 1); }
    for (let k = 0; k < 13; k++) S.kt(muka, (r() - 0.5) * (L - 0.3), YL + 0.04 + r() * r() * 0.6, 0.0245, 0.05 + r() * 0.2, 0.04 + r() * 0.14, 0.006, ['#8f979d', '#b9bfc2', '#6d7880'][k % 3], 1); for (const u of [-L / 2, L / 2]) S.kt(muka, u, YL, 0, 0.09, hd, 0.09, '#5b646b', 1);
    if (i < 2) { // kaca hitam bertulisan dengan celah geser di bawahnya
      const w = i ? 3.6 : 3.4; S.kt(muka, 0, YL + LK[0] - 0.05, 0.02, w + 0.1, LK[1] - LK[0] + 0.1, 0.07, '#23272b', 1); lb(0, YL + LK[0] + (i ? 0.02 : 0.2), w - 0.06, LK[1] - LK[0] - (i ? 0.06 : 0.24), i ? 'belakang' : 'depan'); if (!i) { S.kt(muka, 0, YL + LK[0], 0.058, w - 0.06, 0.16, 0.008, '#0c0e10', 1); S.kt(muka, 0, YL + LK[0] + 0.16, 0.06, w - 0.02, 0.035, 0.02, '#9aa2a8', 1); S.kt(muka, 0, YL + LK[0] - 0.09, 0.1, w + 0.1, 0.04, 0.2, '#cfd4d6'); }
      else { lb(-0.4, YL + 0.08, 1.5, 0.78, 'triplek'); lb(1.0, YL + 0.24, 0.9, 0.62, 'kain'); }
    } else if (i === 2) { // pintu triplek berangka kelabu; daunnya terbuka ke dalam
      const u = (PT[0] + PT[1]) / 2; S.kt(muka, u, YL, 0.02, 1.0, 2.12, 0.07, '#4a5157', 1); S.kt(muka, u, YL + 0.02, 0.058, 0.86, 2.02, 0.006, '#2b2a28', 1); S.kt(muka, u, YL + 0.02, 0.062, 0.86, 0.3, 0.006, '#7d705c', 1); lb(u + 0.33, YL + 0.03, 0.2, 1.98, 'triplek');
      S.kt(muka, 0.7, YL + LK[0] - 0.05, 0.02, 1.7, LK[1] - LK[0] + 0.1, 0.07, '#4a5157', 1); S.kt(muka, 0.7, YL + LK[0], 0.058, 1.58, LK[1] - LK[0], 0.006, '#26313a', 1); S.kt(muka, 0.7, YL + LK[0], 0.064, 0.05, LK[1] - LK[0], 0.012, '#4a5157', 1); S.kt(muka, 0.35, YL + LK[0] + 0.1, 0.063, 0.3, LK[1] - LK[0] - 0.2, 0.004, '#4a5a64', 1);
    } else for (const u of [-1.05, 1.05]) { S.kt(muka, u, YL + 2.26, 0.02, 1.78, 0.38, 0.06, '#4a5157', 1); S.kt(muka, u, YL + 2.3, 0.052, 1.68, 0.3, 0.006, '#36434c', 1); }
  }
  // atap seng tipis yang sedikit miring, dengan tepi gelap yang pendek
  const y1 = YL + hd + 0.2, y2 = YL + hd + 0.02, ex = W / 2 + 0.42, ez = D / 2 + 0.45; seng.segi([[-ex, y2 + 0.06, ez], [ex, y2 + 0.06, ez], [ex, y1 + 0.06, -ez], [-ex, y1 + 0.06, -ez]], st.roofColor || '#aab2b7', [[0, 0], [ex * 2, 0], [ex * 2, ez * 2], [0, ez * 2]]);
  bayangan.segi([[-ex, y1 + 0.03, -ez], [ex, y1 + 0.03, -ez], [ex, y2 + 0.03, ez], [-ex, y2 + 0.03, ez]], '#ffffff'); for (const [p, q] of [[[-ex, y2, ez], [ex, y2, ez]], [[-ex, y1, -ez], [ex, y1, -ez]], [[-ex, y2, ez], [-ex, y1, -ez]], [[ex, y2, ez], [ex, y1, -ez]]]) atap.batang(p, q, 0.05, 0.05, '#4b5257', 5); for (let i = 0; i < 4; i++) { const t = i / 3, z = ez - 0.3 - t * (ez * 2 - 0.6); atap.batang([-ex, y2 + (y1 - y2) * (ez - z) / (ez * 2), z], [ex, y2 + (y1 - y2) * (ez - z) / (ez * 2), z], 0.03, 0.03, '#6d767c', 5); }
  // bangku kayu putih cokelat di depan kaca, dan tiang listrik beton di kanannya
  { const x = -0.5, z = D / 2 + 0.75; for (let i = 0; i < 3; i++) tetap.kotak(x, 0.44, z - 0.13 + i * 0.13, 1.7, 0.035, 0.115, i % 2 ? '#e9e4d6' : '#a8733f'); for (let i = 0; i < 2; i++) tetap.kotak(x, 0.68 + i * 0.16, z - 0.24, 1.7, 0.11, 0.03, i ? '#a8733f' : '#e9e4d6'); for (const s of [-1, 1]) { tetap.kotak(x + s * 0.76, 0, z - 0.2, 0.055, 0.95, 0.055, '#e9e4d6'); tetap.kotak(x + s * 0.76, 0, z + 0.14, 0.055, 0.44, 0.055, '#e9e4d6'); tetap.kotak(x + s * 0.76, 0.36, z - 0.03, 0.045, 0.07, 0.36, '#a8733f'); }
    const px = W / 2 + 0.35, pz = D / 2 + 0.7; tetap.tabung(px, 0, pz, 0.17, 0.15, 2.1, '#8d8f8e', 16); tetap.tabung(px, 2.1, pz, 0.15, 0.1, 5.2, '#d9d5ca', 16); tetap.kotak(px, 6.7, pz, 1.5, 0.09, 0.09, '#6d767c'); for (const s of [-0.62, 0, 0.62]) { tetap.tabung(px + s, 6.79, pz, 0.045, 0.06, 0.14, '#7a4a2c', 9); } tetap.kotak(px - 0.17, 2.5, pz, 0.1, 0.36, 0.26, '#6d767c'); atap.batang([px, 6.5, pz], [0.4, YL + hd + 0.1, D / 2 - 0.2], 0.012, 0.012, '#17181b', 4); }
  // di samping pintu: tong plastik hitam, pel bergagang biru, dan sandal
  { const x = -W / 2 - 0.55, z = 1.75; tetap.tabung(x, 0, z, 0.3, 0.36, 0.42, '#1d1f22', 22); tetap.tabung(x, 0.42, z, 0.36, 0.32, 0.45, '#1d1f22', 22); tetap.tabung(x, 0.4, z, 0.375, 0.375, 0.04, '#33363b', 22); tetap.tabung(x, 0.87, z, 0.34, 0.34, 0.035, '#33363b', 22); tetap.tabung(x, 0.906, z, 0.3, 0.3, 0.002, '#4d7f8f', 20);
    tetap.batang([-W / 2 - 0.42, 0.08, 0.95], [-W / 2 - 0.06, 1.5, 0.78], 0.014, 0.014, '#2f6fb5', 6); tetap.gumpal(-W / 2 - 0.44, 0.07, 0.96, 0.16, 0.06, 0.13, '#d5d2c6', 10, 6); for (const [u, v, c] of [[-0.95, -1.35, '#2f5fae'], [-1.0, -0.95, '#7a4a2c'], [-0.92, -0.6, '#17181b']]) for (const s of [-1, 1]) tetap.gumpal(-W / 2 + u, 0.03, v + s * 0.065, 0.13, 0.025, 0.048, c, 9, 5); }
  const pasang = (K, m, tanda, bayang) => { const o = K.jadi(m, g, bayang !== false); if (!o) return; o.scale.set(sx, sy, sz); if (tanda === 'tetap') o.userData.tetap = true; if (tanda === 'muka') o.userData.muka = true; if (tanda) o.userData.naung = tanda === 'tetap' ? undefined : tanda; };
  pasang(alas, R.padat, 'tetap', false); pasang(tetap, R.padat, 'tetap', true); pasang(muka, R.padat, 'muka', true); pasang(lembar, G.mat, 'muka', false); pasang(seng, atapSeng, 'atap', true); pasang(bayangan, plafonMat, 'atap', false); pasang(atap, R.padat, 'atap', true);
  g.userData.top = (YL + hd + 0.9) * sy; g.userData.extra = [{ dx: (W / 2 + 0.35) * sx, dz: (D / 2 + 0.7) * sz, hw: 0.17, hd: 0.17 }, { dx: -0.5 * sx, dz: (D / 2 + 0.75) * sz, hw: 0.85 * sx, hd: 0.25 }, { dx: (-W / 2 - 0.55) * sx, dz: 1.75 * sz, hw: 0.36, hd: 0.36 }];
}
root.POS_SECURITY = { DENAH, perabot, luar, gambar, LUBANG: { loket: LK, triplek: [0, 2.12], celah: [2.3, 2.6] } };
})(typeof window !== 'undefined' ? window : globalThis);
