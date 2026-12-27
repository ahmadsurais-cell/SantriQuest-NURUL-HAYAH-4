/* Karakter santri SantriQuest - NURUL HAYAH 4.
   Semua bentuk dan tekstur dibuat dari kode ini (desain asli), dengan rangka tulang agar bisa bergerak.
   Satuan meter; depan karakter = +z; sisi kiri karakter = +x. */
(function (root) {
'use strict';
root.buatPabrikSantri = function (THREE, buatKanvas, setelan) {
const MUTU = setelan && setelan.mutu || 1, SKALA = setelan && setelan.skala || 1; // kehalusan bentuk dan ukuran tekstur; dikecilkan untuk game di HP
const V3 = THREE.Vector3, PI = Math.PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// ---------- warna ----------
function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hex(c) { return '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
function campur(a, b, t) { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => mix(v, B[i], t))); }
function terang(h) { const c = rgb(h); return (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255; }
/** Warna bayangan bergaya anime: lebih gelap dan sedikit bergeser ke merah-ungu. */
function gelap(h, t) { const c = rgb(h), m = [.66, .52, .62]; return hex(c.map((v, i) => v * mix(1, m[i], t))); }
function cerah(h, t) { return campur(h, terang(h) < .25 ? '#8f93b8' : '#fff4d8', t); }

// ---------- tulang ----------
const TULANG = [
  ['akar', -1, 0, 0, 0], ['pinggul', 0, 0, .98, 0], ['perut', 1, 0, 1.1, 0], ['dada', 2, 0, 1.32, 0], ['leher', 3, 0, 1.63, -.01], ['kepala', 4, 0, 1.72, 0],
  ['lenganL', 3, .2, 1.53, -.005], ['sikuL', 6, .2, 1.24, -.005], ['tanganL', 7, .2, .97, -.005], ['jariL', 8, .2, .885, -.005],
  ['lenganR', 3, -.2, 1.53, -.005], ['sikuR', 10, -.2, 1.24, -.005], ['tanganR', 11, -.2, .97, -.005], ['jariR', 12, -.2, .885, -.005],
  ['pahaL', 1, .092, .95, 0], ['lututL', 14, .092, .53, 0], ['kakiL', 15, .092, .1, 0],
  ['pahaR', 1, -.092, .95, 0], ['lututR', 17, -.092, .53, 0], ['kakiR', 18, -.092, .1, 0]
];
const B = {}; TULANG.forEach((t, i) => B[t[0]] = i);
function buatRangka(bahu) {
  const bones = TULANG.map(t => { const b = new THREE.Bone(); b.name = t[0]; return b; });
  const pos = TULANG.map(t => new V3(/^(lengan|siku|tangan|jari)/.test(t[0]) ? Math.sign(t[2]) * bahu : t[2], t[3], t[4]));
  TULANG.forEach((t, i) => { if (t[1] >= 0) { bones[t[1]].add(bones[i]); bones[i].position.copy(pos[i]).sub(pos[t[1]]); } else bones[i].position.copy(pos[i]); });
  return { bones, pos };
}

// ---------- pembuat permukaan ----------
class Bentuk {
  constructor() { this.p = []; this.n = []; this.uv = []; this.ix = []; this.si = []; this.sw = []; }
  /** Permukaan kisi: f(u,v) -> V3. w(p,u,v) -> [[tulang,bobot],...] */
  kisi(nu, nv, f, w, o = {}) {
    if (MUTU < 1) { if (nu >= 16) nu = Math.max(12, Math.round(nu * MUTU / 2) * 2); if (nv >= 12) nv = Math.max(8, Math.round(nv * MUTU)); }
    const s0 = this.p.length / 3, row = nu + 1, P = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    const N = P.map(() => new V3()), a = new V3(), b = new V3(), c = new V3();
    const tri = (i, j, k) => { a.subVectors(P[j], P[i]); b.subVectors(P[k], P[i]); c.crossVectors(a, b); N[i].add(c); N[j].add(c); N[k].add(c); if (c.lengthSq() > 1e-16) this.ix.push(s0 + i, s0 + j, s0 + k); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = j * row + i, r = q + 1, t = q + row, u = t + 1;
      if (o.balik) { tri(q, r, t); tri(r, u, t); } else { tri(q, t, r); tri(r, t, u); }
    }
    if (o.tutup) for (let j = 0; j <= nv; j++) { const q = j * row, r = q + nu; N[q].add(N[r]); N[r].copy(N[q]); }
    for (const j of [0, nv]) { // ujung yang menyatu di satu titik
      let same = true; for (let i = 1; i <= nu; i++) if (P[j * row + i].distanceToSquared(P[j * row]) > 1e-10) { same = false; break; }
      if (same) { const m = new V3(); for (let i = 0; i <= nu; i++) m.add(N[j * row + i]); for (let i = 0; i <= nu; i++) N[j * row + i].copy(m); }
    }
    const R = o.uv || ((u, v) => [u, v]);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = j * row + i, p = P[k], n = o.nrm ? o.nrm(p) : N[k].normalize(), t = R(i / nu, j / nv, p);
      this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.uv.push(t[0], 1 - t[1]);
      let W = w(p, i / nu, j / nv).slice(0, 4), S = 0; W.forEach(x => S += x[1]);
      for (let q = 0; q < 4; q++) { this.si.push(W[q] ? W[q][0] : 0); this.sw.push(W[q] ? W[q][1] / S : 0); }
    }
    return this;
  }
  elips(c, r, w, o = {}) {
    const q = o.rot ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot)) : null;
    return this.kisi(o.nu || 12, o.nv || 8, (u, v) => {
      const th = (u - .5) * 2 * PI, ph = v * PI, p = new V3(Math.sin(th) * Math.sin(ph) * r[0], Math.cos(ph) * r[1], Math.cos(th) * Math.sin(ph) * r[2]);
      if (q) p.applyQuaternion(q); return p.add(new V3(...c));
    }, w, Object.assign({ tutup: true }, o));
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.ix); return g;
  }
}
/** Interpolasi halus tabel [[t,a,b,..],...] (Catmull-Rom). */
function kurva(T) {
  const n = T.length, up = T[n - 1][0] > T[0][0];
  return t => {
    let i = 0; while (i < n - 2 && (up ? t > T[i + 1][0] : t < T[i + 1][0])) i++;
    const p1 = T[i], p2 = T[i + 1], p0 = T[i - 1] || p1, p3 = T[i + 2] || p2, h = p2[0] - p1[0], s = clamp((t - p1[0]) / h, 0, 1), s2 = s * s, s3 = s2 * s;
    return p1.slice(1).map((v, k) => {
      const a = p2[k + 1], m1 = (a - p0[k + 1]) / ((p2[0] - p0[0]) || 1) * h, m2 = (p3[k + 1] - v) / ((p3[0] - p1[0]) || 1) * h;
      return (2 * s3 - 3 * s2 + 1) * v + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * a + (s3 - s2) * m2;
    });
  };
}
const sp = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);

// ---------- kepala ----------
const PUSAT = new V3(0, 1.93, 0);
const eSDF = (p, cx, cy, cz, rx, ry, rz) => { const x = (p.x - cx) / rx, y = (p.y - cy) / ry, z = (p.z - cz) / rz, k = Math.sqrt(x * x + y * y + z * z); return (k - 1) * Math.min(rx, ry, rz); };
const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); };
let WJ = {}, tandaWajah = '', LB = 0; // rancangan wajah dan lebar badan karakter yang sedang dirakit
const NOL = { rahang: 0, dagu: 0, pipi: 0, hidung: 0, mataUkuran: 0, mataJarak: 0, mataTinggi: 0, mataMiring: 0, alisTebal: 0, alisTinggi: 0, alisMiring: 0, mulutLebar: 0, mulutTinggi: 0 };
function sdfKepala(p, f) {
  const R = 1 + .17 * WJ.rahang, P = 1 + .055 * WJ.pipi, dg = .014 * WJ.dagu, H = WJ.hidung;
  let d = eSDF(p, 0, 1.965, -.022, .2, .2, .212);
  d = smin(d, eSDF(p, 0, f ? 1.872 : 1.876, .035, (f ? .17 : .165) * P, f ? .17 : .175, .146), .06); d = smin(d, eSDF(p, 0, 1.79 - dg * .4, .06, (f ? .108 : .112) * R, .075, .098), .05);
  d = smin(d, eSDF(p, 0, (f ? 1.733 : 1.728) - dg, .1, (f ? .034 : .042) * (1 + .5 * WJ.rahang), .034, .042), f ? .085 : .08);
  d = smin(d, eSDF(p, 0, 1.817, .186 + .006 * H, .009 * (1 + .45 * H), .014 * (1 + .2 * H), .012), .022);
  return d;
}
function jariJari(dir, sdf) { let a = 0, b = .5; const p = new V3(); for (let i = 0; i < 22; i++) { const m = (a + b) / 2; p.copy(dir).multiplyScalar(m).add(PUSAT); if (sdf(p) < 0) a = m; else b = m; } return a; }
const normalKepala = f => p => { const e = .002, q = new V3(), D = (x, y, z) => sdfKepala(q.set(p.x + x, p.y + y, p.z + z), f); return new V3(D(e, 0, 0) - D(-e, 0, 0), D(0, e, 0) - D(0, -e, 0), D(0, 0, e) - D(0, 0, -e)).normalize(); };
let cache = {};
function pakaiWajah(o) { WJ = Object.assign({}, NOL, o.wajah); LB = o.lebar || 0; const t = [WJ.rahang, WJ.dagu, WJ.pipi, WJ.hidung].join(); if (t !== tandaWajah) { cache = {}; tandaWajah = t; } }
function titikKepala(dir, f, off) {
  const k = (f ? 'f' : 'm') + dir.x.toFixed(4) + ',' + dir.y.toFixed(4) + ',' + dir.z.toFixed(4);
  const r = cache[k] || (cache[k] = jariJari(dir, p => sdfKepala(p, f)));
  return dir.clone().multiplyScalar(r + (off || 0)).add(PUSAT);
}
const arah = (th, ph) => new V3(Math.sin(th) * Math.sin(ph), Math.cos(ph), Math.cos(th) * Math.sin(ph));
const WAJAH = { x: .215, y0: 1.66, s: .43 };
const wK = () => [[B.kepala, 1]];

// ---------- kanvas ----------
function kanvas(w, h) { const c = buatKanvas(w, h), g = c.getContext('2d'); return { c, g, w, h }; }
function kecil(k) { if (SKALA >= 1) return k.c; const c = buatKanvas(Math.round(k.w * SKALA), Math.round(k.h * SKALA)); c.getContext('2d').drawImage(k.c, 0, 0, c.width, c.height); return c; }
function tekstur(k) { const t = new THREE.CanvasTexture(kecil(k)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
/** Lipatan kain: sabit runcing gelap dengan garis terang tipis di sebelahnya. */
function lipat(g, x0, y0, x1, y1, lengkung, tebal, warna, alfa) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const cx = mx + nx * lengkung, cy = my + ny * lengkung;
  g.globalAlpha = alfa * .5; g.fillStyle = warna;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx - nx * tebal * .5, cy - ny * tebal * .5, x1, y1); g.quadraticCurveTo(cx + nx * tebal * 2.1, cy + ny * tebal * 2.1, x0, y0); g.fill();
  g.globalAlpha = alfa; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx - nx * tebal * .5, cy - ny * tebal * .5, x1, y1); g.quadraticCurveTo(cx + nx * tebal, cy + ny * tebal, x0, y0); g.fill();
  g.globalAlpha = 1;
}
function garis(g, pts, lebar, warna, alfa) { g.globalAlpha = alfa == null ? 1 : alfa; g.strokeStyle = warna; g.lineWidth = lebar; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.globalAlpha = 1; }
function lengkung(g, p, lebar, warna, alfa) { g.globalAlpha = alfa; g.strokeStyle = warna; g.lineWidth = lebar; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); g.globalAlpha = 1; }
function gradV(k, stops) { const gr = k.g.createLinearGradient(0, 0, 0, k.h); stops.forEach(s => gr.addColorStop(s[0], s[1])); k.g.fillStyle = gr; k.g.fillRect(0, 0, k.w, k.h); }
function acak(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- wajah ----------
const EKSPRESI = {
  senyum:   { nama: 'Senyum', buka: 1, alis: [0, 0], mulut: 'senyum' },
  ceria:    { nama: 'Ceria', buka: 1.04, alis: [.1, .05], mulut: 'ceria', rona: 1.3 },
  tertawa:  { nama: 'Tertawa', buka: 0, tutup: 'atas', alis: [.12, .05], mulut: 'tawa', rona: 1.5 },
  semangat: { nama: 'Semangat', buka: .96, alis: [-.32, -.06], mulut: 'ceria', rona: 1.1 },
  berpikir: { nama: 'Berpikir', buka: .9, alis: [-.14, .06], alis2: [.12, .16], mulut: 'miring', lirik: [.26, .24] },
  sedih:    { nama: 'Sedih', buka: .84, alis: [.42, .05], mulut: 'sedih', lirik: [0, -.12] },
  mengantuk:{ nama: 'Mengantuk', buka: .42, alis: [.16, -.02], mulut: 'kecil', lirik: [0, -.2] },
  khusyuk:  { nama: 'Khusyuk', buka: 0, tutup: 'bawah', alis: [.06, -.02], mulut: 'senyumkecil' }
};
function lukisWajah(k, o) {
  const g = k.g, S = k.w / WAJAH.s, X = x => (x + WAJAH.x) * S, Y = y => (WAJAH.y0 + WAJAH.s - y) * S, f = o.putri, kulit = o.kulit, E = EKSPRESI[o.ekspresi] || EKSPRESI.senyum;
  const w = Object.assign({}, NOL, o.wajah), by = gelap(kulit, .55), garisKulit = gelap(kulit, 1.15), lash = f ? '#231a22' : '#2a2024';
  g.globalAlpha = 1; g.fillStyle = kulit; g.fillRect(0, 0, k.w, k.h);
  // bayangan lembut: dahi (di bawah peci/hijab), sisi pipi, bawah dagu
  let gr; if (o.tertutup !== false) { gr = g.createLinearGradient(0, Y(2.06), 0, Y(1.955)); gr.addColorStop(0, by); gr.addColorStop(.55, by + 'aa'); gr.addColorStop(1, by + '00'); g.fillStyle = gr; g.fillRect(0, 0, k.w, Y(1.955)); }
  if (o.tertutup !== false) for (const s of [-1, 1]) { gr = g.createLinearGradient(X(s * .2), 0, X(s * .135), 0); gr.addColorStop(0, by + 'cc'); gr.addColorStop(1, by + '00'); g.fillStyle = gr; g.fillRect(s < 0 ? 0 : X(.12), 0, X(-.12), k.h); }
  gr = g.createLinearGradient(0, Y(1.695), 0, Y(1.74)); gr.addColorStop(0, by); gr.addColorStop(1, by + '00'); g.fillStyle = gr; g.fillRect(0, Y(1.74), k.w, k.h);
  // rona pipi
  const rona = (E.rona || .8) * (f ? 1 : .7);
  for (const s of [-1, 1]) { const x = X(s * .1), y = Y(1.803), r = .042 * S; g.save(); g.translate(x, y); g.scale(1.25, .72); gr = g.createRadialGradient(0, 0, 0, 0, 0, r); const c = campur(kulit, '#ff5a4a', .5); gr.addColorStop(0, c); gr.addColorStop(1, c + '00'); g.globalAlpha = clamp(.5 * rona, 0, .85); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  g.globalAlpha = 1;
  // mata
  const buka = o.kedip ? 0 : E.buka, tutup = o.kedip ? 'bawah' : E.tutup, bm = o.bentukMata || 'bulat', um = 1 + .2 * w.mataUkuran, W = (f ? .046 : .043) * S * um * (bm === 'tajam' ? 1.06 : 1), H = (f ? .05 : .041) * S * um * (bm === 'tajam' ? .8 : bm === 'lembut' ? .9 : 1), putar = -.17 * w.mataMiring + (bm === 'tajam' ? -.1 : bm === 'lembut' ? .1 : 0), lx = (E.lirik || [0, 0])[0], ly = (E.lirik || [0, 0])[1];
  for (const s of [-1, 1]) {
    g.save(); g.translate(X(s * (.0815 + .009 * w.mataJarak)), Y((f ? 1.862 : 1.865) + .012 * w.mataTinggi)); g.save(); g.rotate(s * putar); // sumbu lokal: x ke luar wajah
    const px = x => x * W * s, py = y => -y * H;
    const atas = () => { g.moveTo(px(-.98), py(-.12)); g.bezierCurveTo(px(-.72), py(mix(-.3, 1.02, buka)), px(.2), py(mix(-.42, 1.22, buka)), px(.98), py(mix(-.3, .22, buka))); };
    if (buka > .05) {
      g.beginPath(); atas(); g.bezierCurveTo(px(.92), py(-.62), px(.42), py(-1.0), px(-.1), py(-.98)); g.bezierCurveTo(px(-.6), py(-.94), px(-.92), py(-.6), px(-.98), py(-.12)); g.closePath();
      g.save(); g.clip(); g.fillStyle = '#fbf8f6'; g.fillRect(-2 * W, -2 * H, 4 * W, 4 * H);
      // iris
      const ix = px(-.03) + lx * W, iy = py(.02) - ly * H, rx = W * .64, ry = H * 1.0, c = o.iris;
      gr = g.createLinearGradient(0, iy - ry, 0, iy + ry); gr.addColorStop(0, gelap(gelap(c, 1.2), 1)); gr.addColorStop(.45, c); gr.addColorStop(1, campur(c, '#ffd08a', .62));
      g.fillStyle = gelap(gelap(c, 1.2), 1.1); g.beginPath(); g.ellipse(ix, iy, rx * 1.06, ry * 1.04, 0, 0, 7); g.fill();
      g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, rx * .92, ry * .93, 0, 0, 7); g.fill();
      g.fillStyle = '#1c1013'; g.beginPath(); g.ellipse(ix, iy - ry * .04, rx * .4, ry * .44, 0, 0, 7); g.fill();
      g.globalAlpha = .55; g.fillStyle = campur(c, '#ffe2b0', .8); g.beginPath(); g.ellipse(ix, iy + ry * .58, rx * .5, ry * .2, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      // bayangan kelopak
      g.save(); g.translate(0, H * .24); g.beginPath(); atas(); g.lineTo(px(1.4), py(2.4)); g.lineTo(px(-1.4), py(2.4)); g.closePath(); g.fillStyle = '#5a4252'; g.globalAlpha = .32; g.fill(); g.restore(); g.globalAlpha = 1;
      // kilau
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - rx * .36, iy - ry * .42, rx * .3, ry * .25, -.3, 0, 7); g.fill(); g.globalAlpha = .9; g.beginPath(); g.ellipse(ix + rx * .42, iy + ry * .4, rx * .14, ry * .12, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.restore();
      // bulu mata atas (tebal di luar)
      g.fillStyle = lash; g.beginPath(); g.moveTo(px(-1.04), py(-.16)); g.bezierCurveTo(px(-.72), py(mix(-.24, 1.1, buka)), px(.2), py(mix(-.3, f ? 1.52 : 1.42, buka)), px(1.02), py(mix(-.1, .44, buka)));
      if (f) { g.lineTo(px(1.36), py(mix(.05, .5, buka))); g.lineTo(px(1.12), py(mix(-.3, .1, buka))); g.lineTo(px(1.16), py(mix(-.5, -.14, buka))); }
      else g.lineTo(px(1.14), py(mix(-.4, .02, buka)));
      g.bezierCurveTo(px(.8), py(mix(-.4, .42, buka)), px(.2), py(mix(-.42, 1.17, buka)), px(-.6), py(mix(-.3, .74, buka))); g.closePath(); g.fill();
      // bulu mata bawah + lipatan kelopak
      g.strokeStyle = garisKulit; g.lineCap = 'round'; g.lineWidth = H * .07; g.globalAlpha = .85; g.beginPath(); g.moveTo(px(-.5), py(-1.02)); g.quadraticCurveTo(px(.3), py(-1.16), px(.86), py(-.62)); g.stroke();
      g.globalAlpha = .6; g.lineWidth = H * .055; g.beginPath(); g.moveTo(px(-.6), py(mix(.5, 1.22, buka))); g.quadraticCurveTo(px(.2), py(mix(.75, 1.78, buka)), px(.98), py(mix(.35, .8, buka))); g.stroke(); g.globalAlpha = 1;
    } else {
      const d = tutup === 'atas' ? 1 : -1;
      g.strokeStyle = lash; g.lineWidth = H * .17; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(-.92), py(-.2 - d * .22)); g.quadraticCurveTo(px(.05), py(-.2 + d * .72), px(.98), py(-.2 - d * .18)); g.stroke();
      if (f) { g.lineWidth = H * .1; g.beginPath(); g.moveTo(px(.9), py(-.2 - d * .1)); g.lineTo(px(1.24), py(-.2 + (d > 0 ? -.02 : -.12))); g.stroke(); }
    }
    g.restore(); // alis
    const a0 = (s > 0 && E.alis2) || E.alis, a = [a0[0] - .32 * w.alisMiring, a0[1]], bx = (f ? .92 : 1.02) / um, bt = (f ? .11 : .2) * (1 + .6 * w.alisTebal), HA = (f ? .05 : .041) * S; g.scale(1, HA / H); const y0 = (f ? 1.92 : 1.98) + a[1] * 2.4 + .3 * w.alisTinggi + .3 * w.mataUkuran;
    g.fillStyle = o.alis || '#2b2126'; const iy0 = y0 + a[0] * 1.1, oy = y0 - a[0] * .7;
    g.beginPath(); g.moveTo(px(-bx), py(iy0 - bt)); g.quadraticCurveTo(px(-.1), py((iy0 + oy) / 2 + .42), px(bx * 1.12), py(oy - .02)); g.quadraticCurveTo(px(0), py((iy0 + oy) / 2 + .42 + bt * 1.7), px(-bx), py(iy0 + bt)); g.closePath(); g.fill();
    g.restore();
  }
  // tanda di wajah, kumis, dan janggut tipis
  if (o.tanda === 'tahilalat') { g.fillStyle = '#4a2c25'; g.beginPath(); g.arc(X(.052), Y(1.772), .0036 * S, 0, 7); g.fill(); }
  if (o.tanda === 'bintik') { g.fillStyle = gelap(kulit, 1.1); const R = acak(12); g.globalAlpha = .55; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(X(s * (.06 + R() * .06)), Y(1.795 + R() * .024), (.0014 + R() * .001) * S, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (o.tanda === 'lesung') { g.strokeStyle = garisKulit; g.lineWidth = .003 * S; g.lineCap = 'round'; g.globalAlpha = .7; for (const s of [-1, 1]) { g.beginPath(); g.arc(X(s * .043), Y(1.772), .007 * S, s > 0 ? -.9 : 2.2, s > 0 ? .9 : 4.05); g.stroke(); } g.globalAlpha = 1; }
  const wr = o.warnaRambut || '#2b2630', jg = f ? 'tanpa' : o.janggut || 'tanpa', bibir = 1.7705 + .008 * w.mulutTinggi;
  if (jg !== 'tanpa') {
    if (jg === 'tipis' || jg === 'pendek') { const R = acak(8); g.fillStyle = campur(kulit, wr, .6); for (let i = 0; i < 1500; i++) { const x = (R() - .5) * .3, y = 1.69 + R() * .13, d = Math.abs(x) / .15; if (y > 1.742 + d * d * .09 || (Math.abs(x) < .034 && y > 1.752)) continue; g.globalAlpha = .28; g.fillRect(X(x), Y(y), 2.6, 4.6); } g.globalAlpha = 1; gr = g.createLinearGradient(0, Y(1.75), 0, Y(1.7)); gr.addColorStop(0, wr + '00'); gr.addColorStop(1, wr + '55'); g.fillStyle = gr; g.fillRect(X(-.09), Y(1.75), .18 * S, .06 * S); }
    if (jg !== 'tipis') { g.fillStyle = wr; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(0), Y(bibir + .023)); g.bezierCurveTo(X(s * .014), Y(bibir + .027), X(s * .03), Y(bibir + .018), X(s * .041), Y(bibir - .001)); g.bezierCurveTo(X(s * .027), Y(bibir + .007), X(s * .012), Y(bibir + .0105), X(0), Y(bibir + .011)); g.fill(); } }
  }
  // hidung
  g.strokeStyle = garisKulit; g.globalAlpha = .75; g.lineWidth = .0028 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(.0), Y(1.806)); g.quadraticCurveTo(X(.007), Y(1.8035), X(.0095), Y(1.81)); g.stroke(); g.globalAlpha = 1;
  g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(X(-.002), Y(1.8225), .003 * S, .0045 * S, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  // mulut
  const my = 1.7705 + .008 * w.mulutTinggi, ml = 1 + .3 * w.mulutLebar, L = '#7a3335', stroke = (pts, w) => { g.strokeStyle = L; g.lineWidth = (w || .0036) * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(pts[0] * ml), Y(pts[1])); g.quadraticCurveTo(X(pts[2] * ml), Y(pts[3]), X(pts[4] * ml), Y(pts[5])); g.stroke(); };
  const terbuka = (w, h, ty) => { w *= ml;
    g.beginPath(); g.moveTo(X(-w), Y(my + ty)); g.quadraticCurveTo(X(0), Y(my + ty - .005), X(w), Y(my + ty)); g.bezierCurveTo(X(w * .82), Y(my + ty - h * 1.15), X(-w * .82), Y(my + ty - h * 1.15), X(-w), Y(my + ty)); g.closePath();
    g.save(); g.clip(); g.fillStyle = '#8c2f36'; g.fillRect(0, 0, k.w, k.h); g.fillStyle = '#f08a86'; g.beginPath(); g.ellipse(X(0), Y(my + ty - h * .92), w * .62 * S, h * .42 * S, 0, 0, 7); g.fill();
    g.fillStyle = '#fffaf5'; g.beginPath(); g.moveTo(X(-w), Y(my + ty + .003)); g.lineTo(X(w), Y(my + ty + .003)); g.lineTo(X(w * .8), Y(my + ty - .0085)); g.quadraticCurveTo(X(0), Y(my + ty - .0135), X(-w * .8), Y(my + ty - .0085)); g.fill(); g.restore();
    g.strokeStyle = L; g.lineWidth = .0028 * S; g.stroke();
  };
  switch (E.mulut) {
    case 'senyum': stroke([-.024, my + .003, 0, my - .0125, .024, my + .003]); g.globalAlpha = .35; stroke([-.007, my - .0135, 0, my - .0155, .007, my - .0135], .0026); g.globalAlpha = 1; break;
    case 'senyumkecil': stroke([-.017, my + .001, 0, my - .007, .017, my + .001]); break;
    case 'ceria': terbuka(.027, .024, .005); break;
    case 'tawa': terbuka(.032, .032, .007); break;
    case 'miring': stroke([-.012, my - .003, .004, my + .004, .017, my + .001]); break;
    case 'sedih': stroke([-.019, my - .006, 0, my + .006, .019, my - .006]); break;
    case 'kecil': g.fillStyle = '#8c2f36'; g.strokeStyle = L; g.lineWidth = .0025 * S; g.beginPath(); g.ellipse(X(0), Y(my - .001), .008 * S, .0095 * S, 0, 0, 7); g.fill(); g.stroke(); break;
  }
}

// ---------- badan ----------
const BADAN = {
  putra: kurva([[1.655, .058, .056, -.012], [1.625, .085, .068, -.012], [1.597, .142, .08, -.01], [1.565, .186, .092, -.006], [1.5, .2, .108, 0], [1.42, .196, .117, .004], [1.32, .182, .114, .004], [1.2, .172, .108, .002], [1.1, .174, .11, .002], [1.03, .168, .106, .002], [1.0, .165, .104, .002]]),
  putraPanjang: kurva([[1.655, .058, .056, -.012], [1.625, .085, .068, -.012], [1.597, .142, .08, -.01], [1.565, .186, .092, -.006], [1.5, .2, .108, 0], [1.42, .196, .117, .004], [1.32, .186, .116, .004], [1.2, .18, .114, .002], [1.05, .186, .122, .002], [.88, .2, .138, 0], [.6, .216, .158, 0], [.3, .232, .178, 0], [.1, .244, .192, 0]]),
  putri: kurva([[1.655, .05, .05, -.012], [1.625, .078, .062, -.012], [1.597, .128, .075, -.01], [1.565, .166, .088, -.006], [1.5, .18, .102, 0], [1.4, .18, .11, .004], [1.28, .178, .112, .004], [1.15, .186, .12, .002], [1.02, .206, .14, 0], [.88, .232, .165, 0], [.74, .256, .188, 0], [.62, .272, .204, 0], [.35, .29, .222, 0], [.07, .306, .238, 0]])
};
const ATAS = 1.655;
function titikBadan(jk, th, y, off) {
  const [rx, rz, dz] = BADAN[jk](y), g = lebar(y), o = off || 0;
  return new V3(sp(Math.sin(th), .9) * (rx * g + o), y, sp(Math.cos(th), .9) * (rz * (1 + (g - 1) * 1.5) + o) + dz);
}
function lebar(y) { return 1 + .11 * LB * ss(1.58, 1.34, y); }
function bobotBadan(p) {
  if (p.y > 1.02) { const a = ss(1.16, 1.3, p.y), b = ss(1.0, 1.12, p.y); return [[B.dada, a], [B.perut, (1 - a) * b], [B.pinggul, (1 - a) * (1 - b)]]; }
  return bobotRok(p);
}
function bobotRok(p) { const k = ss(.98, .5, p.y) * .68, s = ss(-.26, .26, p.x); return [[B.pinggul, 1 - k], [B.pahaL, k * s], [B.pahaR, k * (1 - s)]]; }

const LENGAN = kurva([[1.588, .006], [1.583, .03], [1.568, .05], [1.535, .064], [1.48, .069], [1.38, .066], [1.27, .062], [1.21, .062], [1.12, .06], [1.03, .057], [1.0, .054]]);
const LENGAN_LEBAR = kurva([[1.588, .006], [1.583, .03], [1.568, .05], [1.535, .065], [1.48, .072], [1.38, .072], [1.27, .073], [1.21, .076], [1.12, .079], [1.03, .078], [1.0, .074]]);

const f0 = jk => jk === 'putri';
function rakit(jk, o) {
  pakaiWajah(o); const panjang = f0(jk) ? o.model === 'gamis' : o.model !== 'kemeja', bk = jk === 'putri' ? 'putri' : panjang || o.luar === 'jubah' ? 'putraPanjang' : 'putra', jubah = o.luar === 'jubah';
  const f = jk === 'putri', bahu = f ? .172 : .19, R = buatRangka(bahu), G = {};
  const tambah = (nama) => G[nama] || (G[nama] = new Bentuk());
  const sisi = [[1, 'L'], [-1, 'R']];

  // kepala: sisi depan memakai tekstur wajah, sisi belakang warna kulit
  const muka = tambah('wajah'), TH = 1.62;
  muka.kisi(40, 44, (u, v) => titikKepala(arah((u - .5) * 2 * TH, .02 + v * (PI - .04)), f), wK, { nrm: normalKepala(f), uv: (u, v, p) => [(p.x + WAJAH.x) / WAJAH.s, (WAJAH.y0 + WAJAH.s - p.y) / WAJAH.s] });
  const kulit = tambah('kulit');
  muka.kisi(12, 44, (u, v) => titikKepala(arah(TH + u * 2 * (PI - TH), .02 + v * (PI - .04)), f), wK, { nrm: normalKepala(f), uv: () => [.5, .012] });
  kulit.kisi(12, 4, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(1.77, 1.6, v), r = mix(.058, .062, v) * (f ? .92 : 1); return new V3(Math.sin(th) * r, y, Math.cos(th) * r - .012 + (1.77 - y) * -.02); }, p => { const k = ss(1.63, 1.74, p.y); return [[B.kepala, k], [B.leher, 1 - k]]; }, { tutup: true });
  if (!f) for (const [s] of sisi) kulit.elips([s * .198, 1.868, -.018], [.014, .042, .027], wK, { rot: [0, s * .45, s * .16], nu: 10, nv: 8 });

  // tangan
  for (const [s, n] of sisi) {
    const x0 = s * bahu, bt = B['tangan' + n], bj = B['jari' + n], bs = B['siku' + n];
    const wT = p => { const k = ss(.9, .875, p.y), m = ss(.955, .985, p.y); return [[bj, k], [bt, (1 - k) * (1 - m)], [bs, m]]; };
    const telapak = kurva([[1.03, .026, .03, 0], [.985, .024, .029, 0], [.95, .02, .036, .002], [.92, .019, .041, .003], [.89, .016, .04, .002], [.878, .009, .034, .002]]);
    kulit.kisi(12, 8, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(1.03, .878, v), [rx, rz, dz] = telapak(y); return new V3(x0 + sp(Math.sin(th), .8) * rx, y, sp(Math.cos(th), .8) * rz + dz - .005); }, wT, { tutup: true });
    [[.0265, .062, .0092], [.009, .071, .0097], [-.0085, .066, .0095], [-.025, .052, .0084]].forEach(([dz, pj, r]) => {
      kulit.kisi(6, 5, (u, v) => { const th = (u - .5) * 2 * PI, rr = r * [1, 1.02, .98, .92, .72, 0.02][Math.round(v * 5)], y = .89 - pj * [0, .3, .6, .85, .97, 1][Math.round(v * 5)], c = -s * .1 * pow2(.89 - y) * 14; return new V3(x0 + Math.sin(th) * rr + c, y, Math.cos(th) * rr + dz * (1 + (.89 - y) * 1.1) - .003); }, () => [[bj, 1]], { tutup: true });
    });
    kulit.kisi(6, 5, (u, v) => { const q = Math.round(v * 5), th = (u - .5) * 2 * PI, rr = .0118 * [1.15, 1.12, 1, .95, .75, .02][q], t = [0, .3, .6, .84, .97, 1][q]; return new V3(x0 + Math.sin(th) * rr - s * (.004 + t * .012), .955 - t * .066 + Math.cos(th) * rr * .35, .024 + t * .034 + Math.cos(th) * rr * .9); }, () => [[bt, 1]], { tutup: true });
  }

  // baju: badan + lengan
  const bawahBaju = f ? (panjang ? .075 : .62) : o.model === 'gamis' ? .1 : o.model === 'koko' ? .84 : 1.0, baju = tambah('baju');
  baju.kisi(f ? (panjang ? 44 : 32) : panjang ? 36 : 26, panjang ? 34 : f ? 26 : 16, (u, v) => {
    const th = (u - .5) * 2 * PI, y = mix(ATAS, bawahBaju, v), p = titikBadan(bk, th, y);
    if (f || panjang) { const k = ss(1.1, .62, y) * (f ? 1 : .75), d = Math.sin(th * 7 + 1.2 * Math.sin(th * 2)) * .009 * k + Math.sin(th * 3 + 1) * .008 * k; p.x += Math.sin(th) * d; p.z += Math.cos(th) * d; }
    else { const k = ss(1.18, 1.06, y), d = (Math.sin(th * 6) * .003 + .004) * k; p.x += Math.sin(th) * d; p.z += Math.cos(th) * d; }
    return p;
  }, bobotBadan, { tutup: true });
  const lg = tambah('lengan'), LR = f || jubah || o.model === 'gamis' ? LENGAN_LEBAR : LENGAN, lk = (jubah ? 1.14 : 1) * (1 + .07 * LB);
  for (const [s, n] of sisi) {
    const x0 = s * bahu, bl = B['lengan' + n], bs = B['siku' + n];
    const w = p => { const k = ss(1.31, 1.17, p.y), a = ss(1.53, 1.6, p.y) * .35; return [[bl, (1 - k) * (1 - a)], [B.dada, a], [bs, k]]; };
    lg.kisi(16, 20, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(1.588, jubah ? 1.018 : 1.0, v), r = LR(y)[0] * mix(1, lk, ss(1.58, 1.5, y)), g = 1 + .035 * Math.sin(y * 62) * ss(1.12, 1.2, y) * ss(1.36, 1.28, y); return new V3(x0 + s * -.004 + Math.sin(th) * r * .95 * g, y, Math.cos(th) * r * 1.02 * g - .004); }, w, { tutup: true, uv: (u, v) => [s > 0 ? u : 1 - u, v * .86] });
    // manset
    (jubah ? tambah('kerah') : lg).kisi(16, 4, (u, v) => { const th = (u - .5) * 2 * PI, q = Math.round(v * 4), r = (jubah ? .062 : LR(1.0)[0]) * (jubah ? 1 : lk), a = [[1.012, r * .98], [1.008, r + .006], [.972, r + .003], [.968, r - .004], [.99, r - .012]][q]; return new V3(x0 + Math.sin(th) * a[1] * .95, a[0], Math.cos(th) * a[1] - .004); }, () => [[bs, 1]], { tutup: true, uv: (u, v) => jubah ? [.3 + u * .3, .56 + v * .14] : [u, .88 + v * .11] });
  }

  if (!f) rakitPutra(tambah, o, sisi, bk); else rakitPutri(tambah, o, sisi, bk);
  if (o.kacamata && o.kacamata !== 'tanpa') buatKacamata(tambah('kacamata'), o, f);

  // sepatu
  const sep = tambah('sepatu');
  for (const [s, n] of sisi) {
    const x0 = s * .092, w = () => [[B['kaki' + n], 1]];
    const P = kurva([[-.085, .012, .02, .03], [-.075, .034, .055, .055], [-.03, .043, .062, .07], [.02, .046, .058, .066], [.07, .05, .042, .048], [.12, .047, .032, .04], [.155, .03, .024, .032], [.167, .008, .012, .026]]);
    sep.kisi(14, 14, (u, v) => { const th = (u - .5) * 2 * PI, z = mix(-.085, .167, v), [rx, ry, cy] = P(z), y = cy + sp(Math.cos(th), .7) * ry; return new V3(x0 + sp(Math.sin(th), .75) * rx, Math.max(.022, y), z); }, w, { tutup: true, balik: true, uv: (u, v) => [u, v * .7] });
    const sol = kurva([[-.095, .008], [-.086, .034], [-.03, .046], [.02, .048], [.07, .054], [.12, .052], [.16, .034], [.176, .008]]);
    sep.kisi(14, 12, (u, v) => { const th = (u - .5) * 2 * PI, z = mix(-.095, .176, v), r = sol(z)[0]; return new V3(x0 + sp(Math.sin(th), .6) * r, .016 + sp(Math.cos(th), .5) * .015, z); }, w, { tutup: true, balik: true, uv: () => [.5, .9] });
  }
  if (o.tas) buatTas(tambah('tas'), jk);
  if (o.luar === 'rompi') buatRompi(tambah('rompi'), bk);
  if (jubah) buatJubah(tambah('jubah'));
  if (o.selendang && o.selendang !== 'tanpa') buatSelendang(tambah('selendang'), bk, o.selendang, (jubah ? .034 : .016) + (o.luar === 'rompi' ? .012 : 0));
  return { G, R, bahu };
}
const pow2 = x => x * x;

/** Titik di permukaan kepala pada sudut th dan ketinggian y. */
function diTinggi(th, y, f, off) { let lo = .02, hi = PI * .93; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (titikKepala(arah(th, m), f).y > y) lo = m; else hi = m; } return titikKepala(arah(th, lo), f, off); }
function buatRambut(rb, gaya, tertutup) {
  const cepak = gaya === 'cepak', ikal = gaya === 'ikal', tb = tertutup ? 0 : { cepak: .001, pendek: .02, belah: .024, poni: .024, ikal: .03 }[gaya] || .02;
  const batas = th => { const a = Math.abs(th), d = tertutup ? 1.995 : cepak ? 2.045 : 2.035; return a < .95 ? d : a < 1.35 ? mix(d - .015, cepak ? 1.895 : 1.865, ss(.95, 1.2, a)) : a < 1.75 ? mix(cepak ? 1.895 : 1.865, 1.925, ss(1.38, 1.6, a)) : mix(1.925, cepak ? 1.815 : 1.79, ss(1.75, 2.3, a)); };
  rb.kisi(64, 16, (u, v) => {
    const th = (u - .5) * 2 * PI, a = Math.abs(th), zig = cepak ? 0 : Math.abs(((u * 32) % 1) - .5) * 2, yb = batas(th) - zig * (a > 1.75 ? .022 : a > .95 && a < 1.3 ? .03 : .004);
    let lo = .02, hi = PI * .9; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (titikKepala(arah(th, m), false).y > yb) lo = m; else hi = m; }
    const ph = mix(.02, lo, v), y = titikKepala(arah(th, ph), false).y;
    if (cepak) return titikKepala(arah(th, ph), false, .0075 * ss(1, .9, v) + .001);
    const off0 = .008 + .006 * Math.sin(v * PI * .9) + (a > 1.6 ? .012 : .002), off = tertutup ? mix(.004, off0, ss(1.995, 1.91, y)) : off0 + tb * ss(1.86, 2.06, y) * (1 + .12 * Math.sin(th * 7)) + (ikal ? .007 * Math.sin(th * 13 + v * 9) * Math.sin(v * 21) : 0);
    return titikKepala(arah(th, ph), false, off - (v > .97 ? .01 : 0) + .004 * Math.sin(u * 64 * PI) * ss(.4, .9, v));
  }, wK, { tutup: true });
  if (cepak) return;
  const helai = (th, y, pj, lb, cond, mir, dasar) => rb.kisi(4, 6, (u, v) => {
    const e = (u - .5) * 2, w = lb * (1 - Math.pow(v, 1.7)) * (dasar ? ss(-.25, .25, v) : 1), t = th + (e * w + mir * v * v) / .2;
    return diTinggi(t, y - v * pj, false, dasar ? dasar * mix(.25, 1, ss(0, .4, v)) * (1 - .75 * ss(.4, 1, v)) + (.011 * (1 - e * e) + cond * .5) * ss(0, .4, v) * (1 - v) : .012 * (1 - v * .7) + .009 * (1 - e * e) * (1 - v) + cond * v * (1 - v));
  }, wK, { uv: (u, v) => [th / 6.28 + .5 + u * .05, .45 + v * .5] });
  if (tertutup) { [[-1.0, 2.0, .12, .03, .014, .014], [-.8, 2.0, .075, .028, .012, .022], [-.6, 2.0, .045, .024, .01, .02], [1.0, 2.0, .12, .03, .014, -.014], [.8, 2.0, .08, .028, .012, -.024], [.58, 2.0, .05, .026, .01, -.02]].forEach(a => helai(...a)); return; }
  if (ikal) { const R = acak(17); for (let i = 0; i < 330; i++) { const th = (R() - .5) * 2 * PI, a = Math.abs(th), bw = a < 1 ? 2.03 : a < 1.7 ? 1.94 : 1.84, y = bw + R() * (2.16 - bw), p = diTinggi(th, y, false, .024 + R() * .014), q = .022 + R() * .013; rb.elips([p.x, p.y, p.z], [q, q * .85, q], wK, { nu: 7, nv: 5, rot: [R() * 3, R() * 3, 0], uv: (u, v) => [u, .3 + v * .5] }); } return; }
  const D = .036;
  const L = { pendek: [[-1.05, 2.1, .2, .05, .02, .02], [-.78, 2.12, .15, .055, .024, .05], [-.45, 2.13, .135, .055, .026, .05], [-.12, 2.135, .13, .055, .028, .045], [.2, 2.13, .12, .055, .026, .04], [.52, 2.13, .13, .055, .024, -.03], [.82, 2.12, .155, .055, .024, -.04], [1.06, 2.1, .2, .05, .02, -.02]],
    belah: [[-1.02, 2.1, .21, .055, .02, .01], [-.66, 2.12, .15, .055, .024, -.04], [-.46, 2.13, .12, .045, .024, -.075], [-.1, 2.13, .135, .06, .034, .1], [.2, 2.13, .15, .065, .034, .11], [.5, 2.13, .165, .062, .03, .09], [.8, 2.12, .19, .055, .024, .04], [1.05, 2.1, .21, .05, .02, -.01]],
    poni: [[-1.05, 2.1, .21, .05, .02, .02], [-.8, 2.12, .185, .05, .022, .03], [-.55, 2.13, .175, .052, .024, .012], [-.28, 2.135, .18, .054, .026, .016], [0, 2.135, .172, .054, .026, -.01], [.28, 2.135, .18, .054, .026, -.016], [.55, 2.13, .175, .052, .024, -.012], [.8, 2.12, .185, .05, .022, -.03], [1.05, 2.1, .21, .05, .02, -.02]] }[gaya] || [];
  L.forEach(a => helai(...a, D)); // jambul di ubun-ubun
  if (gaya !== 'poni') [[2.4, .05], [-2.7, .045], [3.05, .06]].forEach(([th, h]) => rb.kisi(4, 5, (u, v) => { const e = (u - .5) * 2, b = diTinggi(th + e * .16 * (1 - v), 2.13 - v * .03, false, .03); return b.add(new V3(Math.sin(th) * v * v * .03, v * h * (1 - .3 * v), Math.cos(th) * v * v * .05)); }, wK, { uv: (u, v) => [u, .4 + v * .5] }));
}
function buatJanggut(g, jenis) {
  const penuh = jenis === 'penuh', TH = penuh ? 1.32 : .62, pj = penuh ? .038 : .03;
  const atas = th => { const a = Math.abs(th); return penuh ? (a < .32 ? mix(1.747, 1.752, a / .32) : a < .6 ? mix(1.752, 1.775, ss(.32, .6, a)) : mix(1.775, 1.885, ss(.6, 1.3, a))) : mix(1.748, 1.728, ss(0, .55, a)); };
  g.kisi(32, 9, (u, v) => { const th = (u - .5) * 2 * TH, a = Math.abs(th) / TH, y0 = atas(th), y1 = mix(1.688, penuh ? 1.8 : 1.7, a * a), p = diTinggi(th, mix(y0, y1, Math.min(1, v * 1.15)), false, .002 + (penuh ? .015 : .012) * Math.sin(Math.min(1, v * 1.3) * PI / 2) * (1 - Math.pow(a, 6))); const k = pow2(v) * (1 - a * a); p.y -= pj * k; p.z += .012 * k; return p; }, wK, { uv: (u, v) => [u * 2, .35 + v * .6] });
}
function buatPeci(pc, jenis) {
  if (jenis === 'kopiah') { // kopiah putih bulat
pc.kisi(40, 14, (u, v) => { const th = (u - .5) * 2 * PI, yb = 1.99 + .012 * Math.cos(th); let lo = .02, hi = PI * .6; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (titikKepala(arah(th, m), false).y > yb) lo = m; else hi = m; } const p = titikKepala(arah(th, mix(.02, lo, Math.min(1, v / .93))), false, v > .93 ? .004 : .015); p.y += .012 * ss(.75, .2, v); return p; }, wK, { tutup: true }); return;
  }
  if (jenis === 'sorban') {
    pc.kisi(32, 8, (u, v) => { const th = (u - .5) * 2 * PI; return titikKepala(arah(th, mix(.02, 1.12, v)), false, .034); }, wK, { tutup: true, uv: (u, v) => [u * 2, .02 + v * .3] });
    [[2.008, .207, .204, .02, .2, .4], [2.046, .211, .208, -.034, .8, 2], [2.088, .19, .19, .03, -.7, 3.4]].forEach(([y0, rx, rz, mir, ps, fs], i) => pc.kisi(44, 10, (u, v) => { const th = (u - .5) * 2 * PI, a = v * 2 * PI, lp = 1 + .035 * Math.sin(a * 3 + th * 2 + fs), t = .037 * lp; return new V3(Math.sin(th) * (rx + Math.sin(a) * t * .82), y0 + mir * Math.sin(th + ps) + .012 * Math.cos(th) + Math.cos(a) * t, Math.cos(th) * (rz + .012 + Math.sin(a) * t * .82) - .02); }, wK, { tutup: true, uv: (u, v) => [u * 3 + i * .3, .35 + v * .3] }));
    // ujung sorban jatuh di depan bahu kiri
    pc.kisi(5, 16, (u, v) => { const e = (u - .5) * .078 * mix(.7, 1, v), y = mix(2.0, 1.43, v), k = ss(.35, .75, v), bd = titikBadan('putraPanjang', .62, Math.min(1.56, y), .05); return new V3(mix(.2, .122, k) + e * mix(.25, 1, k), y, mix(-.075, bd.z + .006, k) + e * mix(1, -.12, k) + Math.sin(v * PI) * .012); }, p => { const k = ss(1.62, 1.86, p.y); return [[B.kepala, k], [B.dada, 1 - k]]; }, { uv: (u, v) => [u * .5, .68 + v * .32] }); return;
  }
  const PC = kurva([[0, .213, .2295], [.03, .214, .2305], [.5, .208, .222], [.94, .197, .209], [1, .191, .203]]), dasar = th => 1.983 + .016 * Math.cos(th) - .004, tinggi = .168;
  pc.kisi(36, 9, (u, v) => { const th = (u - .5) * 2 * PI, [rx, rz] = PC(1 - v), jp = Math.pow(Math.abs(Math.cos(th)), 40) * .004 * (1 - v); return new V3(sp(Math.sin(th), .96) * rx, dasar(th) + (1 - v) * tinggi + Math.pow(Math.abs(Math.cos(th)), 3) * .012 * (1 - v), Math.cos(th) * (rz + jp) - .02); }, wK, { tutup: true, uv: (u, v) => [u, .3 + v * .7] });
  pc.kisi(36, 5, (u, v) => { const th = (u - .5) * 2 * PI, x = sp(Math.sin(th), .96) * .191 * v, z = Math.cos(th) * .203 * v; return new V3(x, dasar(0) - .012 * (1 - Math.cos(th) * v) + tinggi + Math.pow(Math.abs(Math.cos(th)), 3) * .012 * v - .02 * (1 - Math.min(1, Math.abs(x) / .11)) * (1 - pow2(z / .203)), z - .02); }, wK, { tutup: true, uv: (u, v) => [u, v * .28] });
  pc.kisi(36, 2, (u, v) => { const th = (u - .5) * 2 * PI, k = [0, -.004, -.012][Math.round(v * 2)]; return new V3(sp(Math.sin(th), .96) * (.213 + k), dasar(th) - (v ? .004 : 0) + (v === 1 ? .006 : 0), Math.cos(th) * (.2295 + k) - .02); }, wK, { tutup: true, uv: u => [u, .98] });
}
function pipa(g, pts, r, w) { const n = pts.length - 1, T = pts.map((p, i) => pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize()); g.kisi(6, n, (u, v) => { const i = Math.round(v * n), t = T[i], a = new V3(0, 1, 0).cross(t).lengthSq() < .05 ? new V3(0, 0, 1) : new V3(0, 1, 0), x = a.clone().cross(t).normalize(), y = t.clone().cross(x), q = u * 2 * PI; return pts[i].clone().addScaledVector(x, Math.cos(q) * r).addScaledVector(y, Math.sin(q) * r); }, w, { tutup: true }); }
function buatKacamata(g, o, f) {
  const zM = (x, y) => { let a = 0, b = .3; const p = new V3(); for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (sdfKepala(p.set(x, y, m), f) < 0) a = m; else b = m; } return a; };
  const cx = .0815 + .009 * WJ.mataJarak, cy = (f ? 1.86 : 1.862) + .012 * WJ.mataTinggi, bulat = o.kacamata === 'bulat', a = bulat ? .05 : .052, b = bulat ? .049 : .037, z0 = zM(cx, cy) + .026, P = q => sp(Math.sin(q), bulat ? 1 : .62), Q = q => sp(Math.cos(q), bulat ? 1 : .62), Z = x => z0 - pow2(Math.max(0, Math.abs(x) - .05)) * 3.2;
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 28; i++) { const q = i / 28 * 2 * PI, x = s * cx + P(q) * a; pts.push(new V3(x, cy + Q(q) * b, Z(x))); } pipa(g, pts, .0036, wK); const xo = cx + a; pipa(g, [new V3(s * (xo - .002), cy + b * .45, Z(xo)), new V3(s * (xo + .02), cy + b * .4, Z(xo) - .02), new V3(s * .198, cy + .012, .07), new V3(s * .208, cy + .008, -.01)], .0034, wK); }
  const xi = cx - a; pipa(g, [-1, -.4, .4, 1].map(t => new V3(t * xi, cy + .008 + .006 * (1 - t * t), z0 + .003 * (1 - t * t))), .0034, wK);
}
const yBahu = kurva([[.05, 1.642], [.085, 1.625], [.142, 1.6], [.186, 1.568], [.22, 1.53]]);
function buatSelendang(g, bk, jenis, off) {
  const sebelah = (s, bawah, mundur) => g.kisi(6, 34, (u, v) => { // dari depan, melewati bahu, ke punggung
    const x = .112 + (u - .5) * .125, yb = yBahu(x)[0] + off + .012, t = v; let p;
    if (t < .44) { const y = mix(bawah, 1.53, t / .44), th = Math.asin(clamp(x / (BADAN[bk](y)[0] * lebar(y) + off), -1, 1)); p = titikBadan(bk, th, y, off); }
    else if (t < .6) { const q = (t - .44) / .16, th = Math.asin(clamp(x / (BADAN[bk](1.53)[0] + off), -1, 1)), a = titikBadan(bk, th, 1.53, off), b = titikBadan(bk, PI - th, 1.53, off); p = a.lerp(b, .5 - .5 * Math.cos(q * PI)); p.y = 1.53 + (yb - 1.53) * Math.pow(Math.sin(q * PI), .6); }
    else { const y = mix(1.53, mundur, (t - .6) / .4), th = Math.asin(clamp(x / (BADAN[bk](y)[0] * lebar(y) + off), -1, 1)); p = titikBadan(bk, PI - th, y, off); }
    p.x = x; p.z += Math.sin(u * 9 + 1) * .004 * Math.sign(p.z); p.x *= s; return p;
  }, bobotBadan, { balik: s < 0, uv: (u, v) => [u, v] });
  if (jenis === 'satu') { sebelah(1, 1.06, 1.16); return; }
  for (const s of [-1, 1]) g.kisi(6, 20, (u, v) => { // dua ujung di depan, bertemu di tengkuk
    const x = .098 + (u - .5) * .1, e = u; if (v < .62) { const y = mix(1.1, 1.545, v / .62), xx = mix(x, .062 + e * .085, ss(.4, .62, v)), th = Math.asin(clamp(xx / (BADAN[bk](y)[0] * lebar(y) + off), -1, 1)), p = titikBadan(bk, th, y, off); p.x = xx * s; return p; }
    const q = (v - .62) / .38, a = mix(.95, PI, q), r = .084 + e * .05, y = 1.662 - e * .055 + .012 * Math.sin(q * PI), ar = new V3(Math.sin(a) * r, y, Math.cos(a) * r * .95 - .012), y0 = 1.545, xx = .062 + e * .085, th = Math.asin(clamp(xx / (BADAN[bk](y0)[0] + off), -1, 1)), b0 = titikBadan(bk, th, y0, off); b0.x = xx; const p = b0.lerp(ar, ss(0, .28, q)); p.x *= s; return p;
  }, p => p.y > 1.5 ? [[B.dada, 1]] : bobotBadan(p), { balik: s < 0, uv: (u, v) => [u, v * .5] });
}
function buatJubah(g) {
  g.kisi(48, 34, (u, v) => { const t = (u - .5) * 2, y = mix(1.628, .15, v), bk = mix(.52, .4, ss(0, .2, v)) + .12 * ss(.4, 1, v), th = PI + t * (PI - bk), k = ss(1.15, .4, y), p = titikBadan('putraPanjang', th, y, .02 + .022 * ss(1.3, .5, y)), d = Math.sin(th * 8 + Math.sin(th * 3)) * .009 * k; p.x += Math.sin(th) * d; p.z += Math.cos(th) * d; if (y > 1.6) p.y += .012; return p; }, p => { const w = bobotBadan(p), a = ss(.165, .215, Math.abs(p.x)) * ss(1.6, 1.52, p.y) * ss(1.38, 1.46, p.y) * .4; return a > .01 ? [[p.x > 0 ? B.lenganL : B.lenganR, a], ...w.slice(0, 3).map(x => [x[0], x[1] * (1 - a)])] : w; });
  // kerah berdiri jubah
  g.kisi(30, 3, (u, v) => { const t = (u - .5) * 2, th = PI + t * (PI - .52), r = mix(.082, .1, v); return new V3(Math.sin(th) * r * 1.08, mix(1.69, 1.63, v) - .02 * ss(.6, 1, Math.abs(t)), Math.cos(th) * r - .014); }, () => [[B.dada, .8], [B.leher, .2]], { uv: (u, v) => [u, .005 + v * .02] });
}

function rakitPutra(tambah, o, sisi, bk) {
  const tutup = o.kepala !== 'tanpa';
  if (o.rambut !== 'botak') buatRambut(tambah('rambut'), o.rambut || 'pendek', tutup);
  if (tutup) buatPeci(tambah('peci'), o.kepala);
  if (o.janggut === 'penuh' || o.janggut === 'pendek') buatJanggut(tambah('janggut'), o.janggut);
  if (o.model !== 'kemeja') { // kerah berdiri koko dan gamis
    tambah('kerah').kisi(32, 5, (u, v) => { const t = (u - .5) * 2, th = PI + t * (PI - .1), a = Math.abs(t), q = [0, .12, .5, .85, 1, 1][Math.round(v * 5)], r = [.069, .0745, .0755, .077, .08, .08][Math.round(v * 5)], y = mix(1.682 - .022 * ss(.6, 1, a), 1.622 - .012 * ss(.6, 1, a), q); return new V3(Math.sin(th) * r, y, Math.cos(th) * r * .97 - .012 + .004 * ss(.6, 1, a)); }, () => [[B.dada, .75], [B.leher, .25]], { uv: (u, v) => [u, .4 + v * .5] });
  } else {
  // kerah: pita leher + dua daun kerah
  const kr = tambah('kerah'), wD = () => [[B.dada, .8], [B.leher, .2]];
  kr.kisi(44, 8, (u, v) => {
    const t = (u - .5) * 2, a = Math.abs(t), g = Math.sign(t), th = PI + t * (PI - .14), dp = ss(.55, 1, a), tip = Math.pow(ss(.6, 1, a), 1.4);
    const T = new V3(Math.sin(th) * .068, mix(1.678, 1.65, dp), Math.cos(th) * .066 - .012 + dp * .004);
    if (v < .25) { const q = 1 - v / .25; return new V3(T.x * (1 - .07 * q), T.y - .022 * q, (T.z + .012) * (1 - .07 * q) - .012); }
    const q = (v - .25) / .75, zb = titikBadan('putra', 0, 1.55).z + .013;
    const E = new V3(mix(Math.sin(th) * .112, g * .066, tip), mix(1.606, 1.545, tip), mix(Math.cos(th) * .094 - .012, zb, tip));
    const P = T.clone().lerp(E, q), n = new V3(Math.sin(th), .5, Math.cos(th)).normalize(); return P.addScaledVector(n, Math.sin(q * PI) * .013 * (1 - dp * .35) + (q < .2 ? .003 : 0));
  }, wD);
  }

  // dasi
  if (o.dasi && o.model === 'kemeja') {
    const ds = tambah('dasi'), wDs = p => bobotBadan(p);
    const zD = y => titikBadan('putra', 0, y).z;
    const D = kurva([[1.632, .017, .012, .014], [1.622, .021, .016, .016], [1.598, .0135, .013, .014], [1.592, .0125, .007, .008], [1.56, .0165, .006, .008], [1.45, .024, .005, .007], [1.3, .031, .005, .007], [1.215, .034, .005, .007], [1.165, .002, .004, .007]]);
    ds.kisi(10, 18, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(1.632, 1.165, v), [w, d, off] = D(y); return new V3(sp(Math.sin(th), .55) * w, y, Math.max(zD(y), .05) + off + sp(Math.cos(th), .7) * d); }, wDs, { tutup: true });
  }
  // sabuk
  const sb = tambah('sabuk');
  if (o.bawahan !== 'sarung' && o.model === 'kemeja') {
    sb.kisi(26, 4, (u, v) => { const th = (u - .5) * 2 * PI, q = Math.round(v * 4), y = [1.034, 1.032, 1.002, .998, 1.0][q], off = [.002, .011, .011, .003, -.003][q]; return titikBadan('putra', th, y, off); }, bobotBadan, { tutup: true, uv: (u, v) => [u, v * .5] });
    sb.kisi(8, 6, (u, v) => { const th = (u - .5) * 2 * PI, ph = v * PI; return new V3(sp(Math.sin(th) * Math.sin(ph), .4) * .021, 1.017 + sp(Math.cos(ph), .4) * .0155, titikBadan('putra', 0, 1.017).z + .013 + sp(Math.cos(th) * Math.sin(ph), .5) * .005); }, bobotBadan, { tutup: true, uv: () => [.5, .8] });
  }
  // bawahan
  const bw = tambah('bawahan');
  const gm = o.model === 'gamis'; // di bawah gamis cukup ujung celana
  if (o.bawahan === 'sarung' && !gm) {
    const S = kurva([[1.045, .172, .112], [1.0, .178, .118], [.9, .19, .13], [.7, .196, .138], [.4, .196, .142], [.115, .192, .142]]);
    bw.kisi(36, 20, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(1.045, .115, v), [rx, rz] = S(y), k = ss(1.02, .6, y), l = Math.exp(-pow2((th - .12) / .2)) * .02 * k + Math.sin(th * 5 + .6) * .004 * k; return new V3(sp(Math.sin(th), .88) * (rx * (1 + .1 * LB) + l), y, sp(Math.cos(th), .88) * (rz * (1 + .13 * LB) + l)); }, p => p.y > .98 ? bobotBadan(p) : bobotRok(p), { tutup: true });
    if (o.model === 'kemeja') bw.kisi(26, 6, (u, v) => { const th = (u - .5) * 2 * PI, a = v * 2 * PI, y = 1.03 + Math.cos(a) * .02, off = .012 + Math.sin(a) * .012; return titikBadan('putra', th, clamp(y, 1.0, 1.6), off).setY(y); }, bobotBadan, { tutup: true, uv: (u, v) => [u, .02 + v * .04] });
  } else {
    const lb = 1 + .1 * LB; if (!gm) bw.kisi(26, 6, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(1.02, .9, v), rx = lb * mix(.166, .182, v), rz = mix(.106, .114, v), c = v > .8 ? ss(.8, 1, v) * .035 * (1 - Math.min(1, Math.abs(Math.sin(th)) * 1.6)) : 0; return new V3(sp(Math.sin(th), .85) * rx, y + c, sp(Math.cos(th), .85) * rz); }, p => { const k = ss(.99, .88, p.y) * .6, s = ss(-.05, .05, p.x); return [[B.pinggul, 1 - k], [B.pahaL, k * s], [B.pahaR, k * (1 - s)]]; }, { tutup: true, uv: (u, v) => [u, v * .14] });
    const K = kurva([[.965, .088, .102, .09], [.9, .092, .108, .092], [.78, .088, .1, .094], [.62, .078, .086, .094], [.53, .073, .08, .092], [.4, .07, .078, .092], [.2, .069, .08, .092], [.075, .071, .084, .092]]);
    for (const [s, n] of sisi) bw.kisi(18, 20, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(gm ? .4 : .965, .075, v), [rx, rz, cx] = K(y), lp = (gm ? .82 : 1) * (1 + .1 * LB * ss(.4, .8, y)) + .02 * Math.sin(y * 70) * ss(.6, .54, y) * ss(.42, .5, y) + .03 * Math.sin(y * 60) * ss(.22, .1, y); return new V3(s * cx + sp(Math.sin(th), .9) * rx * lp, y, sp(Math.cos(th), .9) * rz * lp - ss(.3, .05, y) * .008); }, p => { const k = ss(.6, .46, p.y), h = ss(.86, .97, p.y) * .75; return [[B.pinggul, h], [B['paha' + n], (1 - k) * (1 - h)], [B['lutut' + n], k]]; }, { tutup: true, uv: (u, v) => [s > 0 ? u : 1 - u, .14 + v * .86] });
  }
}

function sdfTudung(p) {
  let d = eSDF(p, 0, 1.968, -.034, .226, .222, .236);
  d = smin(d, eSDF(p, 0, 1.86, .012, .192, .2, .178), .07);
  d = smin(d, eSDF(p, 0, 1.72, -.012, .125, .12, .13), .09);
  return d;
}
function rakitPutri(tambah, o, sisi) {
  const pj = o.kerudung === 'panjang';
  const hj = tambah('hijab');
  // tudung kepala, dari tepi bukaan wajah ke belakang
  const buka = al => { // al: 0 = atas, PI = dagu; sudut kerucut bukaan dari sumbu +z
    const c = Math.cos(al), a = Math.abs(Math.sin(al)); return c > 0 ? mix(1.0, .56, Math.pow(c, 1.3)) : mix(1.0, 1.0, -c) + .1 * a * -c;
  };
  const O = new V3(0, 1.875, 0), axis = new V3(0, .0, 1);
  const jejak = (d, sdf) => { let a = 0, b = .6; const p = new V3(); for (let i = 0; i < 22; i++) { const m = (a + b) / 2; p.copy(d).multiplyScalar(m).add(O); if (sdf(p) < 0) a = m; else b = m; } return p.clone(); };
  hj.kisi(48, 24, (u, v) => {
    const al = u * 2 * PI + PI, b0 = buka(al), ph = v < .125 ? b0 + (v / .125) * .05 - .0 : mix(b0 + .05, PI, (v - .125) / .875);
    const d = new V3(Math.sin(al) * Math.sin(ph), Math.cos(al) * Math.sin(ph), Math.cos(ph)), p = jejak(d, sdfTudung), n = p.clone().sub(O).normalize();
    // tepi melipat ke dalam
    const t = v / .125; if (t < 1) p.addScaledVector(n, -.03 * pow2(1 - t));
    const lp = Math.sin(ph * 9 + Math.cos(al) * 1.4) * .0028 * ss(.1, .35, v) * ss(1, .6, v); p.addScaledVector(n, lp);
    return p;
  }, p => { const k = ss(1.68, 1.78, p.y); return [[B.kepala, k], [B.leher, 1 - k]]; }, { tutup: true, balik: true, uv: (u, v) => [u, .02 + v * .44] });
  // lilitan di bawah dagu
  const lilit = (y0, r0, tebal, mir, fase, dz) => hj.kisi(40, 10, (u, v) => {
    const th = (u - .5) * 2 * PI, a = v * 2 * PI, c = Math.cos(th), t = tebal * (1 + .22 * Math.sin(th * 2 + fase)), lp = 1 + .1 * Math.sin(a * 3 + th * 3 + fase);
    const rx = r0 + Math.sin(a) * t * .62 * lp, y = y0 - .03 * c + Math.sin(th) * mir + Math.cos(a) * t * lp;
    return new V3(Math.sin(th) * rx, y, c * rx * .98 - .008 + dz * ss(0, 1, c));
  }, p => { const k = ss(1.66, 1.76, p.y) * .6; return [[B.kepala, k], [B.leher, (1 - k) * .6], [B.dada, (1 - k) * .4]]; }, { tutup: true, uv: (u, v) => [u, .5 + v * .1] });
  lilit(1.676, .106, .037, .016, .4, .008); lilit(1.638, .118, .036, -.014, 2.1, .016);
  // juntaian menutup bahu dan dada
  hj.kisi(56, pj ? 20 : 14, (u, v) => {
    const th = (u - .5) * 2 * PI, c = Math.cos(th), s = Math.sin(th), dep = ss(.15, 1, c), bel = ss(.1, 1, -c);
    const bawah = (pj ? 1.25 - .19 * Math.pow(dep, 1.1) - .16 * Math.pow(bel, 1.4) : 1.415 - .185 * Math.pow(dep, 1.1) - .1 * Math.pow(bel, 1.4)) + .012 * Math.sin(th * 5), y = mix(1.665, bawah, Math.pow(v, 1.08));
    const [rx, rz, dz] = BADAN.putri(Math.min(1.655, y)), ks = ss(1.6, 1.52, y);
    const bx = Math.max(rx + .016, mix(.1, .262, ss(1.665, 1.545, y)) + (pj ? .042 * ss(1.45, 1.2, y) : 0)), bz = Math.max(rz + .03, mix(.1, .134, ss(1.655, 1.5, y)) + (pj ? .03 * ss(1.45, 1.15, y) : 0));
    const lp = (Math.sin(th * 9 + v * 2.2) * (pj ? .0095 : .0065) + Math.sin(th * 4 - v * 3) * .006) * ss(.1, .7, v) + .006 * ss(.8, 1, v);
    return new V3(sp(s, .85) * (bx + lp), y - Math.abs(s) * .012 * ks, c * (bz + lp) + dz);
  }, p => { const a = Math.abs(p.x), k = ss(.1, .205, a) * ss(1.635, 1.53, p.y) * .96, h = ss(1.6, 1.67, p.y) * .4; return [[B.dada, (1 - k) * (1 - h)], [B.leher, h * (1 - k)], [p.x > 0 ? B.lenganL : B.lenganR, k]]; }, { tutup: true, uv: (u, v) => [u, .62 + v * .38] });
  if (o.cadar) buatCadar(tambah('cadar'));
  if (o.model === 'gamis') return;
  // rok panjang
  const bw = tambah('bawahan'), S = kurva([[.82, .2, .14], [.6, .238, .175], [.35, .262, .2], [.08, .285, .222]]);
  bw.kisi(44, 14, (u, v) => { const th = (u - .5) * 2 * PI, y = mix(.82, .08, v), [rx, rz] = S(y), k = ss(.8, .2, y), l = Math.sin(th * 9 + Math.sin(th * 2)) * .012 * k; return new V3(Math.sin(th) * (rx + l), y, Math.cos(th) * (rz + l)); }, bobotRok, { tutup: true });
  // kerah tegak kecil sengaja tidak ada: tertutup hijab
}

/** Cadar: kain dari pangkal hidung ke dada, ditambah pita di dahi. Mata tetap terlihat. */
function buatCadar(g) {
  const atas = th => { const a = Math.abs(th); return 1.812 + .02 * Math.exp(-pow2(a / .13)) + .03 * ss(.55, 1.15, a) + .012 * WJ.mataTinggi - .008 * Math.max(0, WJ.mataUkuran); };
  g.kisi(40, 18, (u, v) => {
    const th = (u - .5) * 2 * 1.3, c = Math.cos(th), s = Math.sin(th), y = mix(atas(th), 1.685 - .27 * Math.pow(Math.max(0, c), .8), v), k = ss(1.775, 1.735, y);
    const h = diTinggi(th, Math.max(1.745, y), true, .0125), w = mix(.158, .2, ss(1.74, 1.5, y)), lp = (Math.sin(th * 5 + v * 2) * .005 + Math.sin(th * 2.6 - v * 2) * .006) * ss(.35, .9, v);
    const b = new V3(s * (w + lp), y, c * (mix(.186, .176, ss(1.72, 1.5, y)) + lp) + .008); const p = h.lerp(b, k); p.y = y; return p;
  }, p => { const k = ss(1.56, 1.74, p.y); return [[B.kepala, k], [B.leher, (1 - k) * .5], [B.dada, (1 - k) * .5]]; });
  g.kisi(32, 4, (u, v) => diTinggi((u - .5) * 2 * 1.25, mix(2.05, 1.948 + .012 * WJ.mataTinggi + .01 * Math.max(0, WJ.mataUkuran), v), true, .009 - (v > .9 ? .004 : 0)), wK, { uv: (u, v) => [u, .02 + v * .05] });
}

function buatTas(g, jk) {
  const w = () => [[B.dada, 1]], z0 = BADAN[jk](1.4)[1];
  g.kisi(24, 14, (u, v) => { const th = (u - .5) * 2 * PI, ph = v * PI, m = sp(Math.sin(ph), .45); return new V3(sp(Math.sin(th), .55) * m * .135, 1.375 + sp(Math.cos(ph), .5) * .175, -z0 - .075 + sp(Math.cos(th), .55) * m * .07); }, w, { tutup: true, uv: (u, v) => [u, v * .7] });
  g.kisi(20, 10, (u, v) => { const th = (u - .5) * 2 * PI, ph = v * PI, m = sp(Math.sin(ph), .45); return new V3(sp(Math.sin(th), .55) * m * .1, 1.315 + sp(Math.cos(ph), .5) * .085, -z0 - .145 + sp(Math.cos(th), .55) * m * .03); }, w, { tutup: true, uv: (u, v) => [u, v * .7] });
  for (const s of [-1, 1]) g.kisi(4, 18, (u, v) => {
    const a = mix(-.5, 1.12, v) * PI, y = v < .62 ? 1.575 : 0, e = (u - .5) * .042;
    const t = v, yy = t < .5 ? mix(1.5, 1.603, ss(0, .5, t)) : mix(1.603, 1.23, ss(.5, 1, t)), dep = ss(.3, .62, t), xx = s * (mix(.085, .112, ss(.3, .7, t)) + .048 * ss(.7, 1, t) + e * (1 - .55 * ss(.75, 1, t)));
    const th = Math.asin(clamp(xx / BADAN[jk](Math.min(yy, 1.56))[0], -1, 1)), bd = titikBadan(jk, dep > .5 ? th : PI - th, Math.min(yy, 1.6), .012);
    const zz = mix(-z0 - .02, titikBadan(jk, th, Math.min(1.56, yy), .013).z , dep); return new V3(xx, yy + .004, zz);
  }, w, { balik: s < 0 ? false : false, uv: (u, v) => [.1 + u * .1, .75 + v * .2] });
}
function buatRompi(g, jk) {
  const f = jk === 'putri', bw = f ? .98 : jk === 'putra' ? 1.045 : 1.0;
  g.kisi(30, 14, (u, v) => { const t = (u - .5) * 2, y = mix(f ? 1.5 : 1.6, bw, v), th = PI + t * (PI - mix(.42, .09, ss(0, .35, v))); const p = titikBadan(jk, th, y, .013 + .006 * v); return p; }, bobotBadan, {});
}

// ---------- tekstur pakaian ----------
const EMAS = '#f0b429';
/** Baju panjang: koko, gamis putra, dan gamis putri. */
function texPanjang(o, f) {
  const H0 = f ? .075 : o.model === 'koko' ? .84 : .1, koko = o.model === 'koko', k = kanvas(1024, 1024), g = k.g, c = o.baju, hitam = terang(c) < .22, d = gelap(c, .75), dd = hitam ? campur(c, '#000006', .6) : gelap(c, 1.35), hi = cerah(c, hitam ? .3 : .35), trim = o.trim || (hitam ? '#b9974e' : EMAS), R = acak(15);
  const sy = 1024 / (ATAS - H0), X = x => 512 + x * 930, Y = y => (ATAS - y) * sy, ax = 930 / sy;
  g.fillStyle = c; g.fillRect(0, 0, 1024, 1024);
  for (const cx of [256, 768]) { const gr = g.createLinearGradient(cx - 150, 0, cx + 150, 0); gr.addColorStop(0, d + '00'); gr.addColorStop(.5, d + 'b0'); gr.addColorStop(1, d + '00'); g.fillStyle = gr; g.fillRect(cx - 150, 0, 300, 1024); }
  let gr = g.createLinearGradient(0, 0, 0, Y(1.5)); gr.addColorStop(0, d + 'cc'); gr.addColorStop(1, d + '00'); g.fillStyle = gr; g.fillRect(0, 0, 1024, Y(1.5));
  gr = g.createLinearGradient(0, Y(.6), 0, 1024); gr.addColorStop(0, d + '00'); gr.addColorStop(1, d + '77'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  const n = koko ? 10 : 24; for (let i = 0; i < n; i++) { const x = (i + .5 + (R() - .5) * .5) / n * 1024, t = koko ? 1.0 + R() * .1 : .62 + R() * .42; lipat(g, x, 1034, x + (R() - .5) * 50, Y(t), (R() - .5) * 24, 9 + R() * 11, dd, .3 + R() * .22); if (hitam) garis(g, [[x + 18, 1024], [x + 18 + (R() - .5) * 30, Y(t - .16)]], 4, hi, .35); }
  for (const s of [-1, 1]) for (const a of [[.19, 1.44, .1, 1.37, 14], [.2, 1.3, .1, 1.22, 14], [.17, 1.12, .07, 1.19, -12]]) lipat(g, X(s * a[0]), Y(a[1]), X(s * a[2]), Y(a[3]), s * a[4], 9, dd, .42);
  const y1 = f ? 1.02 : koko ? H0 : 1.2, w = .021; // lajur kancing
  g.fillStyle = hi; g.globalAlpha = hitam ? .22 : .32; g.fillRect(X(-w), 0, X(w) - X(-w), Y(y1)); g.globalAlpha = 1; for (const s of [-1, 1]) garis(g, [[X(s * w), 0], [X(s * w), Y(y1)]], 3.4, dd, .8); if (!koko || f) garis(g, [[X(-w), Y(y1)], [X(w), Y(y1)]], 4, dd, .8);
  if (koko || o.bordir) { for (const s of [-1, 1]) { garis(g, [[X(s * .034), 0], [X(s * .034), Y(1.16)], [X(s * .022), Y(1.13)]], 4.5, trim); for (let y = 1.6; y > 1.16; y -= .03) { g.fillStyle = trim; g.save(); g.translate(X(s * .048), Y(y)); g.scale(1, 1 / ax); g.rotate(.785); g.fillRect(-5, -5, 10, 10); g.restore(); } } }
  for (let y = koko || f ? 1.56 : 1.585; y > y1 + .02; y -= koko ? .075 : f ? .085 : .06) { g.fillStyle = dd; g.beginPath(); g.ellipse(X(0) + 1, Y(y) + 2, 8.5, 8.5 / ax, 0, 0, 7); g.fill(); g.fillStyle = hitam ? '#8c8470' : f || koko ? campur(c, '#fff4e0', .75) : '#d8b36a'; g.beginPath(); g.ellipse(X(0), Y(y), 7.5, 7.5 / ax, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { garis(g, [[X(s * .13), Y(1.0)], [X(s * .175), Y(.955)]], 6, dd, .7); }
  garis(g, [[0, 1024 - 12], [1024, 1024 - 12]], 4, dd, .6); if (f) garis(g, [[0, 1024 - 24], [1024, 1024 - 24]], 8, trim, .95);
  return tekstur(k);
}
function texJubah(o) {
  const k = kanvas(1024, 1024), g = k.g, c = o.warnaLuar || '#0f4f4d', d = gelap(c, .8), dd = campur(gelap(c, 1.2), '#00100f', .4), hi = campur(c, '#9fe0d6', .22), R = acak(41); g.fillStyle = c; g.fillRect(0, 0, 1024, 1024);
  let gr = g.createLinearGradient(0, 300, 0, 1024); gr.addColorStop(0, d + '00'); gr.addColorStop(1, d + '99'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { const x = (i + .5 + (R() - .5) * .5) / 26 * 1024; lipat(g, x, 1034, x + (R() - .5) * 40, 330 + R() * 330, (R() - .5) * 26, 10 + R() * 10, dd, .5); garis(g, [[x + 17, 1024], [x + 17 + (R() - .5) * 24, 560 + R() * 200]], 4, hi, .4); }
  for (const x of [250, 774]) { garis(g, [[x, 0], [x, 1024]], 4, dd, .5); lipat(g, x - 60, 150, x + 50, 230, 20, 12, dd, .5); }
  for (const s of [0, 1]) { const x = s ? 1024 : 0; gr = g.createLinearGradient(x, 0, x + (s ? -60 : 60), 0); gr.addColorStop(0, hi); gr.addColorStop(.8, campur(c, hi, .4)); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(s ? 964 : 0, 0, 60, 1024); garis(g, [[s ? 962 : 62, 0], [s ? 962 : 62, 1024]], 4, dd, .8); garis(g, [[s ? 1016 : 8, 0], [s ? 1016 : 8, 1024]], 3, dd, .5); }
  garis(g, [[0, 1008], [1024, 1008]], 4, dd, .8); return tekstur(k);
}
function texSelendang(o) {
  const k = kanvas(256, 1024), g = k.g, j = o.warnaSelendang || 'lurik';
  if (j === 'lurik') { let x = 0; for (const [w, c] of [[14, '#c8202a'], [8, '#e0a52c'], [30, '#1b1518'], [22, '#b81f28'], [6, '#e0a52c'], [26, '#1b1518'], [30, '#c02a2a'], [8, '#e8b23c'], [20, '#231a1c'], [6, '#7b1f24'], [18, '#1b1518'], [68, '#1d6b35']]) { g.fillStyle = c; g.fillRect(x, 0, w + 1, 1024); x += w; } const R = acak(6); for (let i = 0; i < 120; i++) garis(g, [[R() * 256, R() * 1024], [R() * 256, R() * 1024]], 1, '#000', .05); for (let i = 0; i < 90; i++) { const a = R() * 256, y = R() * 1000; garis(g, [[a, y], [a, y + 20 + R() * 40]], 2, R() < .5 ? '#ffffff' : '#000000', .12); } }
  else { const c = j === 'hijau' ? '#2f7d4f' : j === 'putih' ? '#f3f0e7' : '#23232b', t = j === 'putih' ? '#2f7d4f' : EMAS; gradV(k, [[0, c], [1, gelap(c, .5)]]); for (const y of [40, 58, 90]) garis(g, [[0, y], [256, y]], y === 90 ? 12 : 6, t); for (const y of [940, 966]) garis(g, [[0, y], [256, y]], 7, t); for (const x of [10, 246]) garis(g, [[x, 0], [x, 1024]], 5, t, .9); for (const x of [90, 170]) lipat(g, x, 120, x + 10, 900, 12, 12, gelap(c, 1.4), .3); }
  let gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#00000033'); gr.addColorStop(.3, '#00000000'); gr.addColorStop(.7, '#00000000'); gr.addColorStop(1, '#00000044'); g.fillStyle = gr; g.fillRect(0, 0, 256, 1024);
  g.fillStyle = j === 'putih' ? '#2f7d4f' : '#00000055'; for (let x = 0; x < 256; x += 12) g.fillRect(x, 0, 5, 16); return tekstur(k);
}
function texCadar(o) {
  const c = o.hijab, tua = terang(c) < .2, k = kanvas(1024, 512), g = k.g, dd = tua ? campur(c, '#000008', .55) : gelap(c, 1.3), hi = tua ? campur(c, '#8d90b4', .34) : cerah(c, .5), R = acak(27); gradV(k, [[0, campur(c, hi, .35)], [.2, c], [.4, campur(c, dd, .35)], [.6, c], [1, campur(c, dd, .15)]]);
  garis(g, [[0, 7], [1024, 7]], 6, hi, .9); garis(g, [[0, 20], [1024, 20]], 3, dd, .7);
  for (let i = 0; i < 8; i++) { const x = (i + .5 + (R() - .5) * .5) / 8 * 1024; lipat(g, x, 520, x + (512 - x) * .3, 230 + R() * 90, (R() - .5) * 40, 12 + R() * 9, dd, .42); if (i % 2) garis(g, [[x + 18, 512], [x + 14, 400 + R() * 50]], 4, hi, .3); }
  for (const s of [-1, 1]) lipat(g, 512 + s * 40, 40, 512 + s * 250, 190, s * -26, 9, dd, .4); garis(g, [[0, 502], [1024, 502]], 5, hi, .85); return tekstur(k);
}
function texSorban(o) {
  const c = o.peci, k = kanvas(512, 1024), g = k.g, dd = gelap(c, .5), R = acak(14); gradV(k, [[0, c], [.25, campur(c, dd, .5)], [.34, dd], [.42, c], [.55, campur(c, '#ffffff', .4)], [.66, dd], [.68, c], [1, c]]);
  
  for (let i = 0; i < 4; i++) lipat(g, 60 + i * 60, 1010, 50 + i * 62, 730, 10, 8, dd, .5); garis(g, [[0, 1002], [512, 1002]], 5, dd, .9); return tekstur(k);
}
function texKopiah(o) { const c = o.peci, k = kanvas(1024, 512), g = k.g, dd = gelap(c, .7); g.fillStyle = c; g.fillRect(0, 0, 1024, 512); g.fillStyle = dd; for (let y = 12; y < 440; y += 26) for (let x = (y / 26 | 0) % 2 * 16; x < 1024; x += 32) { g.globalAlpha = .5; g.beginPath(); g.ellipse(x, y, 5, 5, 0, 0, 7); g.fill(); } g.globalAlpha = 1; for (const y of [250, 300, 420, 466]) garis(g, [[0, y], [1024, y]], 5, dd, .75); for (let x = 0; x < 1024; x += 64) { garis(g, [[x, 415], [x + 32, 306], [x + 64, 415]], 6, dd, .8); } return tekstur(k); }
function texPolos(c) { const k = kanvas(16, 16); k.g.fillStyle = c; k.g.fillRect(0, 0, 16, 16); return tekstur(k); }
function texKerahTegak(o) { const c = o.baju, k = kanvas(512, 256), g = k.g, dd = terang(c) < .22 ? campur(c, '#000006', .6) : gelap(c, 1.2); gradV(k, [[0, gelap(c, .6)], [.4, cerah(c, .12)], [.75, c], [1, dd]]); garis(g, [[0, 112], [512, 112]], 4, dd, .5); if (o.model === 'koko') { garis(g, [[0, 134], [512, 134]], 6, o.trim || EMAS); garis(g, [[0, 176], [512, 176]], 6, o.trim || EMAS); } garis(g, [[5, 90], [5, 256]], 8, dd, .8); g.fillStyle = '#d8b36a'; for (const y of [140, 180]) { g.beginPath(); g.ellipse(496, y, 6, 9, 0, 0, 7); g.fill(); } return tekstur(k); }
function texBaju(o, f) {
  if (o.model === 'gamis' || o.model === 'koko') return texPanjang(o, f);
  const k = kanvas(1024, 1024), g = k.g, c = o.baju, d = gelap(c, .75), dd = gelap(c, 1.35), hi = cerah(c, .35), H0 = f ? .62 : 1.0;
  const X = x => 512 + x * (f ? 900 : 960), Y = y => (ATAS - y) / (ATAS - H0) * 1024, R = acak(5);
  g.fillStyle = c; g.fillRect(0, 0, 1024, 1024);
  // gradasi: sisi badan dan bawah lebih gelap, dada terang
  for (const cx of [256, 768]) { const gr = g.createLinearGradient(cx - 150, 0, cx + 150, 0); gr.addColorStop(0, d + '00'); gr.addColorStop(.5, d + 'c0'); gr.addColorStop(1, d + '00'); g.fillStyle = gr; g.fillRect(cx - 150, 0, 300, 1024); }
  let gr = g.createLinearGradient(0, Y(f ? 1.3 : 1.25), 0, 1024); gr.addColorStop(0, d + '00'); gr.addColorStop(1, d + (f ? '66' : 'dd')); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  gr = g.createLinearGradient(0, 0, 0, Y(1.5)); gr.addColorStop(0, d + 'cc'); gr.addColorStop(1, d + '00'); g.fillStyle = gr; g.fillRect(0, 0, 1024, Y(1.5));
  const L = (x0, y0, x1, y1, b, t, a) => lipat(g, X(x0), Y(y0), X(x1), Y(y1), b, t, dd, a || .5);
  if (!f) {
    // lipatan dada, pinggang, ketiak
    for (const s of [-1, 1]) { L(s * .2, 1.46, s * .085, 1.375, s * 16, 11, .5); L(s * .215, 1.4, s * .12, 1.33, s * 14, 9, .45); L(s * .17, 1.1, s * .06, 1.17, s * -14, 11, .5); L(s * .15, 1.04, s * .045, 1.1, s * -12, 10, .5); L(s * .1, 1.03, s * .09, 1.13, s * 9, 8, .45); L(s * .19, 1.25, s * .1, 1.2, s * 10, 8, .38); }
    for (const x of [0, 1024]) for (const s of [-1, 1]) { lipat(g, x + s * 40, Y(1.05), x + s * 90, Y(1.2), s * 14, 12, dd, .45); lipat(g, x + s * 150, Y(1.42), x + s * 60, Y(1.32), s * 14, 12, dd, .4); }
    // jahitan bahu dan belikat
    garis(g, [[0, Y(1.5)], [150, Y(1.505)], [232, Y(1.53)]], 4, dd, .6); garis(g, [[1024, Y(1.5)], [874, Y(1.505)], [792, Y(1.53)]], 4, dd, .6);
    for (const s of [-1, 1]) { garis(g, [[X(s * .1), Y(1.63)], [X(s * .135), Y(1.56)], [X(s * .155), Y(1.5)], [X(s * .165), Y(1.42)]], 5, EMAS, .0); }
    // lajur kancing
    g.fillStyle = hi; g.globalAlpha = .35; g.fillRect(X(-.019), 0, X(.019) - X(-.019), 1024); g.globalAlpha = 1;
    garis(g, [[X(-.019), 0], [X(-.019), 1024]], 4, dd, .85); garis(g, [[X(.019), 0], [X(.019), 1024]], 4, dd, .85);
    for (const y of [1.56, 1.47, 1.38, 1.29, 1.2, 1.11]) { g.fillStyle = dd; g.beginPath(); g.arc(X(0) + 1, Y(y) + 3, 9.5, 0, 7); g.fill(); g.fillStyle = campur(c, '#fff4e0', .75); g.beginPath(); g.arc(X(0), Y(y), 8.5, 0, 7); g.fill(); g.fillStyle = dd; for (const a of [-1, 1]) { g.beginPath(); g.arc(X(0) + a * 2.6, Y(y), 1.4, 0, 7); g.fill(); } }
  } else {
    const n = 26; for (let i = 0; i < n; i++) { const x = (i + .5 + (R() - .5) * .5) / n * 1024; lipat(g, x, Y(.62) + 10, x + (R() - .5) * 60, Y(.95 + R() * .14), (R() - .5) * 26, 8 + R() * 10, dd, .3 + R() * .2); }
    for (const s of [-1, 1]) { L(s * .18, 1.2, s * .06, 1.12, s * 12, 9, .42); L(s * .2, 1.28, s * .1, 1.19, s * 14, 10, .42); L(s * .13, 1.05, s * .04, 1.13, s * -14, 9, .4); }
    // lajur kancing + tepi bawah
    g.fillStyle = hi; g.globalAlpha = .3; g.fillRect(X(-.021), 0, X(.021) - X(-.021), 1024); g.globalAlpha = 1;
    garis(g, [[X(-.021), 0], [X(-.021), 1024]], 3.6, dd, .8); garis(g, [[X(.021), 0], [X(.021), 1024]], 3.6, dd, .8);
    for (let y = 1.22; y > .66; y -= .085) { g.fillStyle = dd; g.beginPath(); g.ellipse(X(0) + 1, Y(y) + 2, 8, 8, 0, 0, 7); g.fill(); g.fillStyle = campur(c, '#fff4e0', .75); g.beginPath(); g.ellipse(X(0), Y(y), 7, 7, 0, 0, 7); g.fill(); }
    garis(g, [[0, Y(.648)], [1024, Y(.648)]], 4, dd, .55); garis(g, [[0, Y(.627)], [1024, Y(.627)]], 9, o.trim || EMAS, .95);
    // saku samping
    for (const s of [-1, 1]) { garis(g, [[X(s * .13), Y(.985)], [X(s * .19), Y(.95)]], 7, dd, .8); garis(g, [[X(s * .13), Y(.98)], [X(s * .19), Y(.945)]], 2.4, hi, .8); }
  }
  // saku dada kiri + lencana Kunci Q
  const sx = f ? null : .098;
  if (sx) {
    const x0 = X(sx - .043), x1 = X(sx + .04), y0 = Y(1.452), y1 = Y(1.365); g.fillStyle = campur(c, d, .28); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1, y1 - 12); g.lineTo((x0 + x1) / 2, y1 + 6); g.lineTo(x0, y1 - 12); g.closePath(); g.fill(); g.strokeStyle = dd; g.lineWidth = 3.6; g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1;
    g.fillStyle = c; g.beginPath(); g.moveTo(x0 - 3, y0 - 4); g.lineTo(x1 + 3, y0 - 4); g.lineTo(x1 + 3, y0 + 16); g.lineTo((x0 + x1) / 2, y0 + 30); g.lineTo(x0 - 3, y0 + 16); g.closePath(); g.fill(); g.globalAlpha = .85; g.stroke(); g.globalAlpha = 1;
    g.fillStyle = '#0e7a4f'; g.beginPath(); g.arc((x0 + x1) / 2, Y(1.398), 17, 0, 7); g.fill(); g.strokeStyle = EMAS; g.lineWidth = 4; g.stroke(); g.beginPath(); g.arc((x0 + x1) / 2 - 1, Y(1.398) - 1, 6.5, 0, 7); g.lineWidth = 3.4; g.stroke(); garis(g, [[(x0 + x1) / 2 + 3, Y(1.398) + 3], [(x0 + x1) / 2 + 10, Y(1.398) + 10]], 3.4, EMAS);
  }
  return tekstur(k);
}
function texLengan(o, f) {
  const jb = o.luar === 'jubah', c = jb ? (o.warnaLuar || '#0f4f4d') : o.baju, tua = terang(c) < .22, k = kanvas(512, 1024), g = k.g, d = gelap(c, .75), dd = tua ? campur(c, '#000006', .5) : gelap(c, 1.35), Y = y => (1.592 - y) / .592 * .86 * 1024;
  g.fillStyle = c; g.fillRect(0, 0, 512, 1024);
  let gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, d + 'dd'); gr.addColorStop(.3, d + '22'); gr.addColorStop(.62, d + '00'); gr.addColorStop(1, d + 'dd'); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  gr = g.createLinearGradient(0, Y(1.12), 0, Y(1.0)); gr.addColorStop(0, d + '00'); gr.addColorStop(1, d + 'bb'); g.fillStyle = gr; g.fillRect(0, Y(1.12), 512, 400);
  const R = acak(9);
  for (const [y, n] of [[1.275, 2], [1.225, 3], [1.175, 2], [1.055, 2], [1.42, 1]]) for (let i = 0; i < n; i++) { const x = (i + .3 + R() * .5) / n * 512; lipat(g, x - 80 - R() * 30, Y(y) - 26, x + 80 + R() * 30, Y(y) + 22, 18 + R() * 26, 15 + R() * 8, dd, .3); }
  // jahitan bahu
  garis(g, [[0, Y(1.553)], [512, Y(1.553)]], 5, dd, .6);
  // manset
  const m0 = .875 * 1024; g.fillStyle = f ? c : campur(c, d, .15); g.fillRect(0, m0, 512, 200); gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, d); gr.addColorStop(.5, d + '00'); gr.addColorStop(1, d); g.globalAlpha = .6; g.fillStyle = gr; g.fillRect(0, m0, 512, 200); g.globalAlpha = 1;
  garis(g, [[0, m0 + 2], [512, m0 + 2]], 6, dd, .8); garis(g, [[0, m0 + 40], [512, m0 + 40]], 5, dd, .4); if (f) garis(g, [[0, m0 + 46], [512, m0 + 46]], 14, o.trim || EMAS);
  g.fillStyle = campur(c, '#fff4e0', .75); g.beginPath(); g.ellipse(380, m0 + 24, 12, 7, 0, 0, 7); g.fill();
  if (jb) garis(g, [[0, m0 - 26], [512, m0 - 26]], 5, dd, .8);
  if (o.ospen) { g.fillStyle = EMAS; g.fillRect(0, Y(1.44), 512, Y(1.375) - Y(1.44)); garis(g, [[0, Y(1.44)], [512, Y(1.44)]], 4, '#a8720c'); garis(g, [[0, Y(1.375)], [512, Y(1.375)]], 4, '#a8720c'); g.fillStyle = '#1f3c88'; g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const x of [128, 384]) { g.save(); g.translate(x, Y(1.407)); g.scale(.95, 1); g.fillText('OSPEN', 0, 3); g.restore(); } }
  return tekstur(k);
}
function texBawahan(o, f) {
  const k = kanvas(1024, 1024), g = k.g, c = o.warnaBawahan, d = gelap(c, .8), dd = gelap(c, 1.45), hi = cerah(c, .22), R = acak(21);
  g.fillStyle = c; g.fillRect(0, 0, 1024, 1024);
  if (!f && o.bawahan === 'sarung') {
    // kotak-kotak sarung
    const a = campur(c, '#ffffff', .72), e = campur(c, '#0b1712', .45);
    const nx = 12, ny = 12, sx = 1024 / nx, sy = 1024 / ny;
    for (let i = 0; i < nx; i++) { g.globalAlpha = .5; g.fillStyle = e; g.fillRect(i * sx, 0, sx * .42, 1024); g.globalAlpha = .55; g.fillStyle = a; g.fillRect(i * sx + sx * .68, 0, sx * .07, 1024); g.globalAlpha = .4; g.fillStyle = EMAS; g.fillRect(i * sx + sx * .18, 0, sx * .06, 1024); }
    for (let j = 0; j < ny; j++) { g.globalAlpha = .5; g.fillStyle = e; g.fillRect(0, j * sy, 1024, sy * .42); g.globalAlpha = .55; g.fillStyle = a; g.fillRect(0, j * sy + sy * .68, 1024, sy * .07); g.globalAlpha = .4; g.fillStyle = EMAS; g.fillRect(0, j * sy + sy * .18, 1024, sy * .06); }
    g.globalAlpha = 1;
    let gr = g.createLinearGradient(512, 0, 640, 0); gr.addColorStop(0, dd + '00'); gr.addColorStop(.45, dd + 'cc'); gr.addColorStop(.5, dd + '00'); g.fillStyle = gr; g.fillRect(512, 60, 128, 964);
    for (let i = 0; i < 9; i++) { const x = R() * 1024; lipat(g, x, 90, x + (R() - .5) * 90, 500 + R() * 460, (R() - .5) * 40, 12, dd, .3); }
    gr = g.createLinearGradient(0, 40, 0, 140); gr.addColorStop(0, dd + 'cc'); gr.addColorStop(1, dd + '00'); g.fillStyle = gr; g.fillRect(0, 40, 1024, 100);
  } else if (f) {
    for (let i = 0; i < 24; i++) { const x = (i + .5 + (R() - .5) * .4) / 24 * 1024; lipat(g, x, 1030, x + (R() - .5) * 50, 160 + R() * 260, (R() - .5) * 30, 12 + R() * 10, dd, .5); garis(g, [[x + 20, 1024], [x + 20 + (R() - .5) * 30, 460 + R() * 200]], 4, hi, .4); }
    let gr = g.createLinearGradient(0, 200, 0, 480); gr.addColorStop(0, dd); gr.addColorStop(1, dd + '00'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 480);
    garis(g, [[0, 985], [1024, 985]], 4, hi, .7);
  } else {
    let gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, d + '00'); gr.addColorStop(.2, d + 'aa'); gr.addColorStop(.36, d + '00'); gr.addColorStop(.64, d + '00'); gr.addColorStop(.8, d + 'aa'); gr.addColorStop(1, d + '00'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    garis(g, [[512, 170], [508, 480], [512, 1000]], 5, hi, .55); garis(g, [[250, 150], [250, 1010]], 4, dd, .5); garis(g, [[770, 150], [770, 1010]], 4, dd, .5);
    for (const [y, n] of [[215, 2], [510, 3], [570, 3], [905, 3], [945, 2]]) for (let i = 0; i < n; i++) { const x = (i + .2 + R() * .6) / n * 1024; lipat(g, x - 130, y - 22, x + 130, y + 16, 26 + R() * 18, 15, dd, .4); }
    g.fillStyle = campur(c, d, .3); g.fillRect(0, 990, 1024, 34); garis(g, [[0, 988], [1024, 988]], 4, dd, .8);
    garis(g, [[512, 0], [512, 130]], 5, dd, .8); garis(g, [[330, 10], [300, 120]], 5, dd, .8); garis(g, [[694, 10], [724, 120]], 5, dd, .8);
  }
  return tekstur(k);
}
function texHijab(o) {
  const k = kanvas(1024, 1024), g = k.g, c = o.hijab, d = gelap(c, .9), dd = terang(c) < .2 ? campur(c, '#000008', .55) : gelap(c, 1.4), hi = terang(c) < .2 ? campur(c, '#8d90b4', .34) : cerah(c, .5), R = acak(33);
  g.fillStyle = c; g.fillRect(0, 0, 1024, 1024);
  // tudung (0..0.46): u melingkari bukaan wajah (0 = dagu, .5 = ubun), v menjauh dari wajah
  let gr = g.createLinearGradient(0, 0, 0, 90); gr.addColorStop(0, dd); gr.addColorStop(.55, d); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 90);
  garis(g, [[0, 50], [1024, 50]], 5, hi, .75); garis(g, [[0, 60], [1024, 60]], 3, dd, .7);
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, x = 512 + s * (60 + R() * 330), y = 90 + R() * 230; lipat(g, x - 90, y, x + 90, y + s * (20 + R() * 30), s * -30, 9, dd, .5); lengkung(g, [x - 60, y + 15, x, y + 14 - s * 30, x + 60, y + 18 + s * 14], 3, hi, .22); }
  g.save(); gr = g.createRadialGradient(512, 170, 10, 512, 170, 190); gr.addColorStop(0, hi + '99'); gr.addColorStop(1, hi + '00'); g.fillStyle = gr; g.translate(0, 90); g.scale(1, .45); g.fillRect(300, 0, 424, 420); g.restore();
  // lilitan
  g.fillStyle = campur(c, d, .4); g.fillRect(0, 512, 1024, 104);
  for (let i = 0; i < 16; i++) { const x = i * 64 + R() * 30; lipat(g, x - 80, 520 + R() * 80, x + 80, 520 + R() * 80, (R() - .5) * 24, 8, dd, .6); garis(g, [[x - 60, 540 + R() * 60], [x + 60, 540 + R() * 60]], 3, hi, .4); }
  // juntaian
  gr = g.createLinearGradient(0, 635, 0, 760); gr.addColorStop(0, dd); gr.addColorStop(1, dd + '00'); g.fillStyle = gr; g.fillRect(0, 625, 1024, 140);
  for (let i = 0; i < 20; i++) { const x = (i + .5 + (R() - .5) * .6) / 20 * 1024, s = x < 512 ? 1 : -1; lipat(g, x, 1030, x + s * (20 + R() * 40), 690 + R() * 120, (R() - .5) * 30, 10 + R() * 8, dd, .6); garis(g, [[x + 16, 1020], [x + 16 + s * 22, 800 + R() * 80]], 4, hi, .4); }
  garis(g, [[0, 1006], [1024, 1006]], 6, hi, .9); garis(g, [[0, 996], [1024, 996]], 3, dd, .7);
  return tekstur(k);
}
function texRambut(w) {
  if (w && w !== '#2b2630') { const k = kanvas(512, 256), g = k.g, R = acak(4), h = campur(w, terang(w) > .5 ? '#ffffff' : '#b9a28e', .3), t = campur(w, '#000000', .35); gradV(k, [[0, w], [.45, w], [.7, h], [.8, w], [1, t]]); for (let i = 0; i < 60; i++) { const x = R() * 512; garis(g, [[x, 60 + R() * 60], [x + (R() - .5) * 14, 256]], 2 + R() * 3, R() < .5 ? t : h, .35); } return tekstur(k); }
  const k = kanvas(512, 256), g = k.g, R = acak(4); gradV(k, [[0, '#2b2630'], [.45, '#2e2935'], [.7, '#4a4456'], [.8, '#322c39'], [1, '#1f1a24']]);
  for (let i = 0; i < 60; i++) { const x = R() * 512; garis(g, [[x, 60 + R() * 60], [x + (R() - .5) * 14, 256]], 2 + R() * 3, R() < .5 ? '#1a151d' : '#5a536a', .35); } return tekstur(k);
}
function texPeci(o) {
  if (o.kepala === 'sorban') return texSorban(o); if (o.kepala === 'kopiah') return texKopiah(o);
  const c = o.peci, k = kanvas(1024, 512), g = k.g, dd = campur(c, '#000004', .5), hi = campur(c, '#9aa0c8', terang(c) < .3 ? .26 : .1); gradV(k, [[0, hi], [.26, campur(c, hi, .5)], [.3, hi], [.36, campur(c, hi, .35)], [.6, c], [1, dd]]);
  let gr = g.createLinearGradient(330, 0, 700, 0); gr.addColorStop(0, hi + '00'); gr.addColorStop(.3, hi + 'aa'); gr.addColorStop(.6, hi + '00'); g.fillStyle = gr; g.fillRect(330, 154, 370, 330);
  for (const x of [512, 0, 1024]) { g.fillStyle = dd; g.beginPath(); g.moveTo(x - 3, 150); g.lineTo(x + 26, 150); g.lineTo(x + 2, 380); g.closePath(); g.fill(); garis(g, [[x - 4, 152], [x - 1, 370]], 3, hi, .9); }
  garis(g, [[0, 478], [1024, 478]], 4, hi, .5); garis(g, [[0, 156], [1024, 156]], 4, hi, .8);
  return tekstur(k);
}
function texKerah(o) { if (o.model !== 'kemeja') return texKerahTegak(o); const k = kanvas(512, 256), g = k.g, c = campur(o.baju, '#fff1d6', .1), dd = gelap(o.baju, 1.35); gradV(k, [[0, gelap(c, 1)], [.28, gelap(c, .9)], [.33, cerah(c, .2)], [1, c]]); g.strokeStyle = dd; g.globalAlpha = .75; g.lineWidth = 7; g.strokeRect(2, 78, 508, 174); g.globalAlpha = .45; g.lineWidth = 3; g.strokeRect(16, 60, 480, 174); g.globalAlpha = 1; return tekstur(k); }
function texDasi(o) { const c = o.warnaDasi || '#23232b', k = kanvas(256, 512), g = k.g, hi = campur(c, '#a6aad0', .3); gradV(k, [[0, hi], [.075, c], [.09, campur(c, '#000', .5)], [.16, c], [1, campur(c, hi, .25)]]); garis(g, [[128, 60], [126, 440]], 5, campur(c, '#000', .5), .6); garis(g, [[108, 60], [84, 470]], 5, hi, .5); return tekstur(k); }
function texSabuk() { const k = kanvas(256, 128), g = k.g; g.fillStyle = '#2a2628'; g.fillRect(0, 0, 256, 128); garis(g, [[0, 14], [256, 14]], 3, '#5a5357', .9); garis(g, [[0, 50], [256, 50]], 3, '#151214', .9); g.fillStyle = '#e2aa35'; g.fillRect(0, 72, 256, 56); return tekstur(k); }
function texSepatu() {
  const k = kanvas(512, 512), g = k.g; g.fillStyle = '#2f2c33'; g.fillRect(0, 0, 512, 512); const gr = g.createLinearGradient(0, 0, 0, 358); gr.addColorStop(0, '#26232a'); gr.addColorStop(1, '#4a4652'); g.fillStyle = gr; g.fillRect(0, 0, 512, 358);
  for (let i = 0; i < 4; i++) garis(g, [[212, 178 + i * 24], [300, 178 + i * 24]], 6, '#e9e4da'); garis(g, [[150, 270], [256, 292], [362, 270]], 4, '#18161b', .9); g.fillStyle = '#f1ece2'; g.fillRect(0, 380, 512, 132); return tekstur(k);
}
function texTas() { const k = kanvas(512, 512), g = k.g; g.fillStyle = '#24563f'; g.fillRect(0, 0, 512, 512); gradV(k, [[0, '#2f6f51'], [.5, '#24563f'], [.7, '#173a2a'], [.74, '#1b4633'], [1, '#1b4633']]); garis(g, [[0, 110], [512, 110]], 6, EMAS); garis(g, [[0, 250], [512, 250]], 3, '#123023'); garis(g, [[56, 384], [56, 500]], 3, EMAS, .7); return tekstur(k); }
function texRompi(f) {
  const k = kanvas(1024, 512), g = k.g, c = '#1f3c88'; gradV(k, [[0, '#17306f'], [.3, '#284aa3'], [1, '#1a3579']]);
  for (const x of [26, 998]) garis(g, [[x, 0], [x, 512]], 12, EMAS); garis(g, [[0, 494], [1024, 494]], 12, EMAS); garis(g, [[250, 0], [262, 512]], 4, '#122556', .8); garis(g, [[774, 0], [762, 512]], 4, '#122556', .8);
  g.fillStyle = EMAS; g.font = 'bold 74px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OSPEN', 512, f ? 330 : 190); g.font = 'bold 30px sans-serif'; g.fillText('NURUL HAYAH 4', 512, f ? 390 : 250);
  return tekstur(k);
}

// ---------- bahan ----------
let ramp;
function bahan(o) {
  if (!ramp) { // gradasi cahaya dua tingkat yang halus
    const n = 64, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, v = .6 + .3 * ss(-.12, .14, x) + .1 * ss(.45, .8, x); a.set([v * 255, v * 255, v * 255, 255], i * 4); }
    ramp = new THREE.DataTexture(a, n, 1); ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.needsUpdate = true;
  }
  const m = new THREE.MeshToonMaterial(Object.assign({ gradientMap: ramp }, o)), rim = o && o.userData && o.userData.rim != null ? o.userData.rim : .22;
  m.onBeforeCompile = s => { // cahaya tepi lembut agar karakter terpisah dari latar
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float tepi = 1.0 - saturate(dot(normalize(vViewPosition), normal)); tepi = smoothstep(.62, 1.0, tepi) * (.45 + .55 * saturate(normal.y + .35)); outgoingLight += (diffuseColor.rgb * .75 + .12) * tepi * ${rim.toFixed(2)};\n#include <opaque_fragment>`);
  };
  return m;
}

// ---------- gerakan ----------
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M = new THREE.Matrix4();
const e2q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
/** Pose lengan: t = letak pergelangan, k = arah siku, j = arah jari, p = arah telapak (ruang karakter, untuk sisi kiri; sisi kanan dicerminkan). */
const cermin = a => a && [-a[0], a[1], a[2]];
const santai = { t: [.3, .985, .035], k: [.35, 0, -1], j: [.1, -1, .16], p: [-1, -.1, .1], c: .28 };
function poseGerak(nama, t) {
  const s = Math.sin, P = { pinggul: [0, 0, 0], ay: 0, perut: [0, 0, 0], dada: [.02 + s(t * 1.9) * .012, 0, 0], leher: [0, 0, 0], kepala: [s(t * 1.9 + .6) * .012, s(t * 1.9 / 3) * .05, 0], L: Object.assign({}, santai), R: Object.assign({}, santai), kakiL: [0, 0, .035], kakiR: [0, 0, .035], putar: 0 };
  const napas = s(t * 1.9) * .004; P.L.t = [.3, .985 + napas, .035]; P.R.t = [.3, .985 + napas, .035];
  if (nama === 'jalan') {
    const w = t * 6.2, a = s(w), c = Math.cos(w); P.kakiL = [-a * .5, Math.max(0, c) * .75 + .06, .02]; P.kakiR = [a * .5, Math.max(0, -c) * .75 + .06, .02]; P.ay = Math.abs(c) * .02 - .02;
    P.L.t = [.26, 1.02 + Math.abs(a) * .03, -a * .22 + .04]; P.R.t = [.26, 1.02 + Math.abs(a) * .03, a * .22 + .04]; P.L.j = [0, -1, .3 - a * .5]; P.R.j = [0, -1, .3 + a * .5];
    P.dada = [.05, a * -.1, 0]; P.pinggul = [0, a * .09, c * .02]; P.kepala = [0, a * .05, 0];
  } else if (nama === 'lari') {
    const w = t * 6.2, a = s(w), c = Math.cos(w); P.kakiL = [-a * .82 - .08, Math.max(0, c) * 1.25 + .16, .02]; P.kakiR = [a * .82 - .08, Math.max(0, -c) * 1.25 + .16, .02]; P.ay = Math.abs(c) * .05 - .03;
    for (const [k, b] of [['L', -a], ['R', a]]) P[k] = { t: [.2 - .03 * b, 1.2 + b * .12, .1 + b * .26], k: [.5, -.6, -1], j: [-.15, .25 + b * .35, .9], p: [-1, 0, .1], c: .7 };
    P.dada = [.13, a * -.16, 0]; P.pinggul = [.04, a * .12, c * .02]; P.kepala = [-.1, a * .08, 0];
  } else if (nama === 'melambai') {
    const a = s(t * 7.6) * .32; P.R = { t: [.36 + a * .1, 1.79, .13], k: [.6, -1, -.2], j: [a, 1, .02], p: [0, .05, 1], c: .02 }; P.kepala = [-.03, -.08, -.09]; P.dada = [0, -.06, .03]; P.pinggul = [0, 0, -.02];
  } else if (nama === 'berdoa') {
    const y = napas * 2; for (const k of ['L', 'R']) P[k] = { t: [.058, 1.325 + y, .25], k: [.8, -1, -.1], j: [-.1, .85, .7], p: [-.1, .6, -.8], c: .2 }; P.kepala = [.2, 0, 0]; P.leher = [.08, 0, 0]; P.dada = [.03, 0, 0];
  } else if (nama === 'hormat') {
    P.R = { t: [.285, 1.835, .125], k: [1, -.35, .1], j: [-.86, .5, .08], p: [.15, -.55, .8], c: .02 }; P.L = { t: [.245, .965, .0], k: [.2, 0, -1], j: [0, -1, 0], p: [-1, 0, 0], c: .08 }; P.kepala = [-.03, 0, 0]; P.dada = [-.03, 0, 0]; P.kakiL = P.kakiR = [0, 0, .0];
  } else if (nama === 'duduk') {
    P.ay = -.37; P.kakiL = [-1.5, 1.48, .05]; P.kakiR = [-1.5, 1.48, .05]; P.dada = [.03 + s(t * 1.9) * .012, 0, 0];
    for (const k of ['L', 'R']) P[k] = { t: [.15, .76 + napas, .3], k: [.7, -.1, -1], j: [-.1, -.25, 1], p: [0, -1, -.1], c: .12 };
  } else if (nama === 'kerja') { // mengelap, mencuci, menyiram: kedua tangan bergerak di depan badan
    const w = t * 6.5, a = s(w); P.dada = [.2, a * .05, 0]; P.kepala = [.28, a * .04, 0]; P.L = { t: [.13 + a * .03, 1.06, .3], k: [.7, -.6, -.7], j: [-.25, -.3, 1], p: [0, -1, .1], c: .3 }; P.R = { t: [.13 - a * .09, 1.1 + Math.abs(a) * .03, .34 + Math.cos(w) * .06], k: [.7, -.6, -.7], j: [-.25, -.35, 1], p: [0, -1, .1], c: .35 };
  } else if (nama === 'mengepel') { // kedua tangan memegang gagang, didorong maju mundur
    const a = s(t * 3.6); P.dada = [.24 + a * .05, a * .1, 0]; P.kepala = [.2, 0, 0]; P.kakiL = [-.24, .22, .06]; P.kakiR = [.16, .12, .06]; P.ay = -.03;
    P.R = { t: [.05, 1.3, .24 + a * .05], k: [.9, -.5, -.3], j: [-.6, -.2, .8], p: [-.4, 0, -.9], c: .8 }; P.L = { t: [.06, 1.06, .37 + a * .07], k: [.8, -.6, -.4], j: [-.6, -.2, .8], p: [-.4, 0, -.9], c: .8 };
  } else if (nama === 'jongkok') { // berjongkok, tangan bekerja di dekat lantai
    const a = s(t * 4.4); P.ay = -.5; P.kakiL = [-1.95, 2.2, .2]; P.kakiR = [-1.95, 2.2, .2]; P.perut = [.2, 0, 0]; P.dada = [.3, a * .06, 0]; P.kepala = [.12, 0, 0];
    P.L = { t: [.13, 1.02, .4], k: [.9, -.3, -.4], j: [-.2, -.7, .7], p: [-.8, -.4, 0], c: .4 }; P.R = { t: [.13 - a * .05, 1.03 + Math.abs(a) * .05, .42 + a * .04], k: [.9, -.3, -.4], j: [-.2, -.7, .7], p: [-.8, -.4, 0], c: .5 };
  } else if (nama === 'gigi') { // menyikat gigi dengan tangan kanan
    const a = s(t * 11); P.R = { t: [.12 + a * .018, 1.68, .26], k: [1, -.5, .1], j: [-.8, .5, .1], p: [-.3, -.2, -1], c: .8 }; P.L = { t: [.17, 1.2, .24], k: [.6, -.8, -.3], j: [-.5, .2, .8], p: [-.2, .9, -.2], c: .5 }; P.kepala = [.06, a * .02, 0]; P.dada = [.08, 0, 0];
  } else if (nama === 'kerah') { // merapikan kerah, lalu menarik ujung baju
    const n = (t * .4) % 1 < .6, a = s(t * 5); for (const k of ['L', 'R']) P[k] = n ? { t: [.1 + a * .012, 1.47 + a * .015, .19], k: [.9, -.8, -.1], j: [-.4, .8, .1], p: [-.2, -.1, -1], c: .4 } : { t: [.16, 1.08 + a * .02, .2], k: [.9, -.2, -.6], j: [-.2, -1, .1], p: [-.5, 0, -1], c: .4 }; P.kepala = [n ? .02 : .2, s(t * 1.6) * .16, 0];
  } else if (nama === 'basuh') { // mengambil air dengan kedua tangan, lalu membasuh muka
    const n = (t * .5) % 1 < .5, a = s(t * 9); P.dada = [.24, 0, 0]; P.kepala = [n ? .26 : .34, 0, 0]; for (const [k, b] of [['L', a], ['R', -a]]) P[k] = n ? { t: [.05, 1.12 + b * .02, .34 + b * .04], k: [.9, -.6, -.5], j: [-.35, .1, 1], p: [-.5, .8, 0], c: .3 } : { t: [.085, 1.6 + a * .03, .2], k: [.9, -.7, .1], j: [-.15, 1, .1], p: [-.1, 0, -1], c: .15 };
  } else if (nama === 'siram') { // tangan kanan menuang air ke depan
    const a = s(t * 1.8); P.dada = [.12, -.16 + a * .08, 0]; P.kepala = [.22, a * .1, 0]; P.R = { t: [.14 + a * .05, 1.16, .42], k: [.8, -.6, -.5], j: [-.1, -.1, 1], p: [-1, 0, 0], c: .85 };
  } else if (nama === 'periksa') { // memegang catatan sambil menunjuk
    const a = s(t * 1.7); P.L = { t: [.13, 1.2, .29], k: [.7, -.8, -.4], j: [-.6, .1, .8], p: [0, .9, -.4], c: .3 }; P.R = { t: [.1 + a * .07, 1.36 + s(t * 2.3) * .05, .36], k: [.8, -.7, -.3], j: [-.15, .3, 1], p: [-.2, -1, 0], c: .5 }; P.kepala = [.05 + s(t * .8) * .1, a * .16, 0]; P.dada = [.05, a * .05, 0];
  } else if (nama === 'tinggi') { // mengelap atau merapikan sesuatu setinggi kepala
    const a = s(t * 4.2); P.R = { t: [.12 + a * .17, 1.64 + Math.cos(t * 2.1) * .07, .36], k: [.8, -.8, -.1], j: [-.1, 1, .25], p: [0, -.2, 1], c: .08 }; P.L = { t: [.18, 1.2, .27], k: [.7, -.8, -.4], j: [-.5, .1, .8], p: [-.3, .8, 0], c: .5 }; P.kepala = [-.12, -a * .14, 0]; P.dada = [-.02, -a * .1, 0];
  } else if (nama === 'bawa') { // memegang sesuatu dengan dua tangan, lalu menatanya
    const w = t * 1.9, a = s(w); P.dada = [.12 + Math.abs(a) * .1, a * .3, 0]; P.kepala = [.16, a * .12, 0]; for (const k of ['L', 'R']) P[k] = { t: [.17, 1.17 - Math.abs(a) * .08, .34], k: [.9, -.6, -.6], j: [-.2, -.05, 1], p: [-1, .25, 0], c: .15 };
  } else if (nama === 'tulis') { // mencatat di buku
    const a = s(t * 8); P.dada = [.2, 0, 0]; P.kepala = [.32, s(t * .9) * .08, 0]; P.L = { t: [.13, 1.13, .3], k: [.7, -.6, -.6], j: [-.5, 0, .9], p: [0, .9, -.2], c: .25 }; P.R = { t: [.03 + a * .022, 1.2, .33], k: [.9, -.6, -.4], j: [-.3, -.5, .8], p: [-.7, -.5, 0], c: .7 };
  } else if (nama === 'lesehan') { // duduk bersila di lantai
    P.ay = -.73; P.kakiL = [-1.5, 2.45, -.3]; P.kakiR = [-1.62, 2.4, -.3]; P.dada = [.05 + s(t * 1.6) * .015, 0, 0]; P.kepala = [.08 + s(t * .8) * .03, s(t * .5) * .1, 0]; for (const k of ['L', 'R']) P[k] = { t: [.19, 1.02 + napas, .27], k: [.8, -.2, -1], j: [-.2, -.2, 1], p: [0, -1, -.1], c: .15 };
  } else if (nama === 'panjat') { // menaiki tangga aluminium: tangan dan kaki bergantian
    const a = s(t * 5.2); P.dada = [.1, a * .05, 0]; P.kepala = [-.22, 0, 0]; P.kakiL = [-.72 - a * .5, .95 + a * .55, .06]; P.kakiR = [-.72 + a * .5, .95 - a * .55, .06];
    P.L = { t: [.17, 1.5 - a * .17, .3], k: [.8, -.8, -.3], j: [-.1, 1, .4], p: [0, 0, 1], c: .75 }; P.R = { t: [.17, 1.5 + a * .17, .3], k: [.8, -.8, -.3], j: [-.1, 1, .4], p: [0, 0, 1], c: .75 };
  } else if (nama === 'rebana') { // bersila, tangan kiri memegang rebana dan tangan kanan menabuhnya: satu pukulan panjang, dua pendek
    const u = (t * .9) % 1, k = [0, .5, .75].reduce((m, b) => Math.max(m, 1 - Math.min(1, Math.abs(u - b - .06) / .09)), 0); P.ay = -.73; P.kakiL = [-1.5, 2.45, -.3]; P.kakiR = [-1.62, 2.4, -.3]; P.dada = [.06, s(t * 2.8) * .04, s(t * 2.8) * .03]; P.kepala = [.1, 0, s(t * 2.8) * .06];
    P.L = { t: [.16, 1.2 + napas, .24], k: [.8, -.8, -.4], j: [-.6, .5, .5], p: [-.3, .3, -1], c: .5 }; P.R = { t: [.13 - k * .07, 1.27 + napas, .3 + k * .05 - .03], k: [.9, -.7, -.3], j: [-.7, .25, .6], p: [-.35, -.3, 1], c: .12 };
  } else if (nama === 'motor') { // duduk di jok, tangan di setang
    P.ay = -.33; P.kakiL = [-1.12, 1.18, .12]; P.kakiR = [-1.12, 1.18, .12]; P.perut = [.12, 0, 0]; P.dada = [.18, 0, 0]; P.kepala = [-.2, 0, 0]; for (const k of ['L', 'R']) P[k] = { t: [.41, 1.443, .456], k: [.7, -1, -.2], j: [-.1, .1, 1], p: [0, -1, .1], c: .8 };
  } else if (nama === 'mengaji') { // bersila sambil memegang Al-Qur'an yang terbuka di depan dada
    P.ay = -.73; P.kakiL = [-1.5, 2.45, -.3]; P.kakiR = [-1.62, 2.4, -.3]; for (const k of ['L', 'R']) P[k] = { t: [.118, 1.245 + napas, .285], k: [.8, -1, -.2], j: [-.35, .35, .85], p: [-.25, .85, -.45], c: .22 }; P.kepala = [.3, s(t * .95) * .07, 0]; P.leher = [.1, 0, 0]; P.dada = [.05, 0, 0];
  // ---- gerakan salat. `ruang: 1` = letak tangan dihitung dari lantai, bukan dari dada, supaya tepat di lutut dan di tempat sujud.
  } else if (nama === 'takbir') { for (const k of ['L', 'R']) P[k] = { t: [.255, 1.6 + napas, .07], k: [.8, -1, -.25], j: [0, 1, .06], p: [0, .05, 1], c: .02 }; P.kepala = [.1, 0, 0];
  } else if (nama === 'sedekap') { // tangan kanan di atas pergelangan kiri, di bawah dada dan di atas pusar
    P.L = { t: [.05, 1.2 + napas, .185], k: [.9, -.5, -.35], j: [-1, .06, .1], p: [-.1, 0, -1], c: .2 }; P.R = { t: [.055, 1.225 + napas, .225], k: [.9, -.5, -.35], j: [-1, .02, .05], p: [-.1, 0, -1], c: .3 }; P.kepala = [.26, 0, 0]; P.leher = [.06, 0, 0];
  } else if (nama === 'itidal') { for (const k of ['L', 'R']) P[k] = { t: [.27, .985 + napas, .02], k: [.3, 0, -1], j: [.04, -1, .06], p: [-1, 0, 0], c: .1 }; P.kepala = [.16, 0, 0];
  } else if (nama === 'qunut') { for (const k of ['L', 'R']) P[k] = { t: [.07, 1.36 + napas, .27], k: [.8, -1, -.1], j: [-.08, .55, .85], p: [-.1, .85, -.5], c: .12 }; P.kepala = [.12, 0, 0];
  } else if (nama === 'rukuk') { // punggung rata, kedua tangan memegang lutut
    P.ruang = 1; P.pinggul = [1.02, 0, 0]; P.perut = [.2, 0, 0]; P.dada = [.3, 0, 0]; P.kakiL = P.kakiR = [-1.02, .02, .05]; P.leher = [-.1, 0, 0]; P.kepala = [-.12, 0, 0]; P.geser = -.12; for (const k of ['L', 'R']) P[k] = { t: [.13, .57, -.02], k: [.8, .2, -.6], j: [.02, -1, .16], p: [-.1, -.1, -1], c: .3 };
  } else if (nama === 'sujud') { // dahi, kedua telapak tangan, lutut, dan ujung kaki di lantai
    P.ruang = 1; P.ay = -.46; P.pinggul = [1.62, 0, 0]; P.perut = [.24, 0, 0]; P.dada = [.2, 0, 0]; P.kakiL = P.kakiR = [-1.78, 1.72, .06]; P.leher = [-.32, 0, 0]; P.kepala = [-.3, 0, 0]; P.jinjit = -.9; P.geser = -.2; for (const k of ['L', 'R']) P[k] = { t: [.235, .055, .44], k: [.9, .5, -.6], j: [0, -.06, 1], p: [0, -1, -.05], c: .02 };
  } else if (nama === 'iftirasy' || nama === 'tawarruk' || nama === 'salamkanan' || nama === 'salamkiri') { // duduk di atas tumit, kedua tangan di atas paha
    const w = nama !== 'iftirasy', a = nama === 'salamkanan' ? -1 : nama === 'salamkiri' ? 1 : 0; P.ruang = 1; P.ay = w ? -.72 : -.66; P.kakiL = [-1.5, 2.72, w ? -.12 : .1]; P.kakiR = [-1.5, 2.72, .1]; P.jinjit = -.7; P.geser = -.1; P.dada = [.03, 0, 0]; P.leher = [.06, a * .5, 0]; P.kepala = [.14 - Math.abs(a) * .1, a * .62, 0];
    P.L = { t: [.13, w ? .36 : .42, .24], k: [.8, -.1, -.8], j: [0, -.12, 1], p: [0, -1, -.1], c: .08 }; P.R = { t: [.13, w ? .36 : .42, .24], k: [.8, -.1, -.8], j: [0, -.12, 1], p: [0, -1, -.1], c: nama === 'iftirasy' ? .08 : .75 };
  } else if (nama === 'membaca') {
    for (const k of ['L', 'R']) P[k] = { t: [.118, 1.245 + napas, .285], k: [.8, -1, -.2], j: [-.35, .35, .85], p: [-.25, .85, -.45], c: .22 }; P.kepala = [.3, s(t * .95) * .07, 0]; P.leher = [.1, 0, 0]; P.dada = [.05, 0, 0];
  }
  return P;
}

const DASAR = { kulit: '#f3c9a5', iris: '#7a4526', ekspresi: 'senyum', bentukMata: 'bulat', wajah: {}, tanda: 'tanpa', kacamata: 'tanpa', warnaKacamata: '#2a2226', tinggi: 1, lebar: 0, skalaKepala: 1, tas: false, luar: 'tanpa', warnaLuar: '#0f4f4d', selendang: 'tanpa', warnaSelendang: 'lurik', warnaBawahan: '#34343f', peci: '#1f1f27', hijab: '#26262e', baju: '#f07818' };
const BAWAAN = {
  putra: Object.assign({}, DASAR, { model: 'kemeja', bawahan: 'celana', dasi: true, kepala: 'peci', rambut: 'pendek', warnaRambut: '#2b2630', janggut: 'tanpa' }),
  putri: Object.assign({}, DASAR, { kulit: '#f8d3b3', iris: '#80482a', model: 'tunik', bawahan: 'rok', kerudung: 'segi', cadar: false })
};
/** Pakaian bawaan setiap peran; warna dan bagiannya tetap bisa diganti. */
const PERAN = {
  putra: {
    santri: { nama: 'Santri', o: {} }, ospen: { nama: 'OSPEN', o: { baju: '#f2eee3', luar: 'rompi' } },
    guru: { nama: 'Guru', o: { model: 'gamis', baju: '#efe5cf', kepala: 'kopiah', peci: '#f6f4ec', selendang: 'dua', warnaSelendang: 'hijau', rambut: 'cepak', janggut: 'pendek', dasi: false, warnaBawahan: '#d9cfb8', tinggi: 1.07, skalaKepala: .93, wajah: { rahang: .35, mataUkuran: -.3, alisTebal: .3 } } },
    mudir: { nama: "Mudir 'Am", o: { model: 'gamis', baju: '#f7f5ef', kepala: 'sorban', peci: '#f8f6f1', luar: 'jubah', warnaLuar: '#0f4f4d', selendang: 'satu', warnaSelendang: 'lurik', kacamata: 'kotak', rambut: 'cepak', dasi: false, warnaBawahan: '#e9e5da', tinggi: 1.07, skalaKepala: .93, bentukMata: 'lembut', kulit: '#eebf98', iris: '#4f2f22', wajah: { rahang: .4, pipi: .35, mataUkuran: -.45, alisTebal: .35, hidung: .5, mulutLebar: .15 } } }
  },
  putri: {
    santri: { nama: 'Santriwati', o: {} }, ospen: { nama: 'OSPEN', o: { luar: 'rompi' } },
    guru: { nama: 'Guru', o: { model: 'gamis', baju: '#2f6b4f', hijab: '#e9dcc0', kerudung: 'panjang', tinggi: 1.05, skalaKepala: .94, wajah: { mataUkuran: -.2 } } },
    mudir: { nama: 'Mudirah', o: { model: 'gamis', baju: '#6a2335', hijab: '#26262e', kerudung: 'panjang', kacamata: 'kotak', tinggi: 1.05, skalaKepala: .94, wajah: { mataUkuran: -.25 } } }
  }
};

/** dari = karakter lain dengan pilihan yang sama: bentuk dan bahannya dipakai bersama, hanya rangkanya yang baru. */
function buatKarakter(jk, opsi, dari) {
  const f = jk === 'putri', o = Object.assign({}, BAWAAN[jk], opsi), grup = new THREE.Group(); grup.name = f ? 'santriwati' : 'santri_putra';
  let rk, sk, tx = {}, mesh = {}, kitab, wajahK = dari ? null : kanvas(1024, 1024), wajahT = dari ? null : new THREE.CanvasTexture(wajahK.c), kunciWajah = '';
  if (wajahT) { wajahT.colorSpace = THREE.SRGBColorSpace; wajahT.anisotropy = 4; wajahT.wrapS = THREE.ClampToEdgeWrapping; }
  const K = {
    grup, opsi: o, jk,
    lukisWajah(kedip, k2) { const p = Object.assign({}, o, { putri: f, kedip, tertutup: f || o.kepala !== 'tanpa' || !/botak|cepak/.test(o.rambut) }); if (k2) { lukisWajah(k2, p); return; } const n = [o.kulit, o.ekspresi, kedip, o.iris, o.bentukMata, o.tanda, o.janggut, o.warnaRambut, p.tertutup, JSON.stringify(o.wajah)].join(); if (n === kunciWajah) return; kunciWajah = n; lukisWajah(wajahK, p); wajahT.needsUpdate = true; },
    bangun() {
      if (dari) {
        rk = { R: buatRangka(dari.bahu), bahu: dari.bahu }; sk = new THREE.Skeleton(rk.R.bones, dari.balik); grup.add(rk.R.bones[0]);
        for (const n in dari.mesh) { const a = dari.mesh[n], s = new THREE.SkinnedMesh(a.geometry, a.material); s.name = n; s.castShadow = true; s.receiveShadow = a.receiveShadow; s.frustumCulled = false; s.bind(sk, new THREE.Matrix4()); grup.add(s); mesh[n] = s; }
        grup.scale.setScalar(o.tinggi || 1); rk.R.bones[B.kepala].scale.setScalar(o.skalaKepala || 1);
        K.tulang = rk.R.bones; K.mesh = mesh; K.bahu = dari.bahu; K.balik = dari.balik; return K;
      }
      const lama = rk && rk.R.bones.map(b => b.quaternion.clone());
      Object.values(mesh).forEach(m => { m.geometry.dispose(); m.material.dispose(); }); Object.values(tx).forEach(t => t.dispose()); tx = {}; mesh = {}; grup.clear();
      rk = rakit(jk, o); rk.R.bones[0].updateMatrixWorld(true); sk = new THREE.Skeleton(rk.R.bones); grup.add(rk.R.bones[0]); // pose ikat dihitung lepas dari letak karakter di dunia
      const T = { baju: () => texBaju(o, f), lengan: () => texLengan(o, f), bawahan: () => texBawahan(o, f), hijab: () => texHijab(o), rambut: () => texRambut(o.warnaRambut), janggut: () => texRambut(o.warnaRambut), jubah: () => texJubah(o), selendang: () => texSelendang(o), cadar: () => texCadar(o), kacamata: () => texPolos(o.warnaKacamata), peci: () => texPeci(o), kerah: () => texKerah(o), dasi: () => texDasi(o), sabuk: texSabuk, sepatu: texSepatu, tas: texTas, rompi: () => texRompi(f) };
      kunciWajah = ''; K.lukisWajah(false);
      for (const n in rk.G) { if (!rk.G[n].ix.length) continue;
        let m; const polos = !f && o.kepala === 'tanpa' && /botak|cepak/.test(o.rambut); if (n === 'wajah') m = bahan({ map: wajahT, userData: { rim: .1 } }); else if (n === 'kulit') m = bahan({ color: polos ? o.kulit : campur(o.kulit, gelap(o.kulit, .55), .25), userData: { rim: .12 } }); else m = bahan({ map: tx[n] = T[n](), side: /hijab|kerah|lengan|bawahan|baju|rompi|tas|jubah|selendang|cadar|peci|rambut/.test(n) ? THREE.DoubleSide : THREE.FrontSide });
        const s = new THREE.SkinnedMesh(rk.G[n].geo(), m); s.name = n; s.castShadow = true; s.receiveShadow = n !== 'wajah'; s.frustumCulled = false; s.bind(sk, new THREE.Matrix4()); grup.add(s); mesh[n] = s;
      }
      kitab = buatKitab(); kitab.visible = false; rk.R.bones[B.dada].add(kitab);
      if (lama) rk.R.bones.forEach((b, i) => b.quaternion.copy(lama[i]));
      grup.scale.setScalar(o.tinggi || 1); rk.R.bones[B.kepala].scale.setScalar(o.skalaKepala || 1);
      K.tulang = rk.R.bones; K.mesh = mesh; K.bahu = rk.bahu; K.balik = sk.boneInverses; return K;
    },
    segitiga() { let n = 0; for (const k in mesh) n += mesh[k].geometry.index.count / 3; return n; },
    /** Terapkan pose; halus = 1 langsung, lebih kecil = menyusul perlahan. */
    pose(nama, t, halus, bawa) {
      const P = poseGerak(nama, t); if (bawa === 'peluk') { P.L = { t: [.06, 1.26, .2], k: [.9, -.7, -.2], j: [-.85, .45, .3], p: [-.1, .1, -1], c: .3 }; P.R = { t: [.03, 1.17, .23], k: [.9, -.6, -.3], j: [-.9, .3, .3], p: [-.1, .1, -1], c: .3 }; } else if (bawa === 'gotong') for (const k of ['L', 'R']) P[k] = { t: [.21, 1.06, .33], k: [.6, -.8, -.6], j: [-.1, .1, 1], p: [-.4, 1, 0], c: .45 }; if ((nama === 'jalan' || nama === 'lari') && (f || o.bawahan === 'sarung' || o.model === 'gamis')) for (const n of ['kakiL', 'kakiR']) P[n] = o.model === 'gamis' && !f ? [P[n][0] * .46, P[n][1] * .22, P[n][2]] : [P[n][0] * .56, P[n][1] * (nama === 'lari' ? .28 : .6), P[n][2]]; // langkah lebih pendek bila memakai rok atau sarung
      const b = rk.R.bones, h = halus == null ? 1 : halus, set = (n, q) => h >= 1 ? b[B[n]].quaternion.copy(q) : b[B[n]].quaternion.slerp(q, h);
      b[B.pinggul].position.y = mix(b[B.pinggul].position.y, .98 + P.ay, h); b[B.pinggul].position.z = mix(b[B.pinggul].position.z, P.geser || 0, h);
      const Q = {}; for (const n of ['pinggul', 'perut', 'dada', 'leher', 'kepala']) { Q[n] = e2q(...P[n]); set(n, Q[n]); }
      for (const [s, n] of [[1, 'L'], [-1, 'R']]) { const k = P['kaki' + n]; set('paha' + n, e2q(k[0], 0, s * k[2])); set('lutut' + n, e2q(k[1], 0, 0)); set('kaki' + n, e2q(P.jinjit != null ? P.jinjit : -k[0] * .55 - k[1] * .55, 0, -s * k[2])); }
      // lengan: hitung siku dari letak tangan
      const qd = Q.pinggul.clone().multiply(Q.perut).multiply(Q.dada), qi = qd.clone().invert(), D = new V3(0, 1.32, 0), R0 = new THREE.Matrix4(), S1 = new V3(1, 1, 1);
      if (P.ruang) { // rangka pinggul sampai dada pada pose ini, untuk memindahkan letak tangan dari ruang lantai ke ruang dada
        R0.compose(new V3(0, .98 + P.ay, P.geser || 0), Q.pinggul, S1); for (const n of ['perut', 'dada']) R0.multiply(new THREE.Matrix4().compose(b[B[n]].position, Q[n], S1)); R0.invert();
      }
      for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
        const A = P[n], v = a => new V3(a[0] * s, a[1], a[2]), bahu = new V3(s * rk.bahu, 1.53, -.005), tj = P.ruang ? v(A.t).applyMatrix4(R0).add(D) : v(A.t), l1 = .29, l2 = .27;
        const sel = tj.clone().sub(bahu); let d = clamp(sel.length(), .12, l1 + l2 - .004); const ar = sel.normalize(), ct = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), pole = P.ruang ? v(A.k).applyQuaternion(qi) : v(A.k); pole.addScaledVector(ar, -pole.dot(ar)).normalize();
        const siku = ar.clone().multiplyScalar(ct * l1).addScaledVector(pole, Math.sqrt(Math.max(0, 1 - ct * ct)) * l1), a1 = siku.clone().normalize(), a2 = ar.clone().multiplyScalar(d).sub(siku).normalize(), bw = new V3(0, -1, 0);
        const w1 = new THREE.Quaternion().setFromUnitVectors(bw, a1), t2 = a2.clone().applyQuaternion(w1.clone().invert()), l = new THREE.Quaternion().setFromUnitVectors(bw, t2), w2 = w1.clone().multiply(l);
        set('lengan' + n, w1); set('siku' + n, l);
        // tangan: sumbu istirahat jari -y, telapak -x*s
        const jr = v(A.j).normalize(), tp = v(A.p); if (P.ruang) { jr.applyQuaternion(qi); tp.applyQuaternion(qi); } tp.addScaledVector(jr, -tp.dot(jr)).normalize(); const X = tp.clone().multiplyScalar(-s), Y = jr.clone().negate(), Z = new V3().crossVectors(X, Y);
        const wt = new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(X, Y, Z)); set('tangan' + n, w2.clone().invert().multiply(wt)); set('jari' + n, e2q(0, 0, -s * A.c));
      }
      if (/^(membaca|mengaji)$/.test(nama) && !kitab) { kitabContoh = kitabContoh || buatKitab(); kitab = kitabContoh.clone(); b[B.dada].add(kitab); } // tokoh di dalam game memakai rangka salinan, jadi kitabnya baru dipasang saat dibaca
      if (kitab) kitab.visible = nama === 'membaca' || nama === 'mengaji';
    }
  };
  return K.bangun();
}
/** Kitab terbuka, dipegang saat membaca. */
let kitabContoh = null;
function buatKitab() {
  const g = new THREE.Group(), k = kanvas(512, 320), c = k.g; c.fillStyle = '#fbf3dc'; c.fillRect(0, 0, 512, 320); let gr = c.createLinearGradient(200, 0, 312, 0); gr.addColorStop(0, '#c9b58a00'); gr.addColorStop(.5, '#b39c6c'); gr.addColorStop(1, '#c9b58a00'); c.fillStyle = gr; c.fillRect(200, 0, 112, 320);
  c.strokeStyle = '#0e7a4f'; c.lineWidth = 4; c.strokeRect(20, 18, 208, 284); c.strokeRect(284, 18, 208, 284); const R = acak(3); for (const x of [36, 300]) for (let i = 0; i < 11; i++) garis(c, [[x + (R() < .25 ? 50 : 0), 46 + i * 22], [x + 176, 46 + i * 22]], 5, '#4a3f33', .55);
  const t = tekstur(k); for (const s of [-1, 1]) {
    const G = new THREE.PlaneGeometry(.12, .165, 6, 1), a = G.attributes.position, uv = G.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / .12 + .5, u = s > 0 ? x : 1 - x; a.setZ(i, Math.sin(u * PI) * .012); uv.setX(i, .5 + x * .5 - (s < 0 ? .5 : 0)); } G.computeVertexNormals();
    const h = new THREE.Mesh(G, bahan({ map: t })), piv = new THREE.Group(); h.position.x = s * .06; piv.add(h); const cv = new THREE.Mesh(new THREE.BoxGeometry(.126, .175, .007), bahan({ color: '#0e6a45' })); cv.position.set(s * .062, 0, -.007); piv.add(cv); piv.rotation.y = -s * .3; piv.traverse(m => m.castShadow = true); g.add(piv);
  }
  g.position.set(0, 1.335 - 1.32, .335); g.rotation.x = -.72; return g;
}
return { PERAN, DASAR, NOL, lukisWajah, buatKitab, buatKarakter, EKSPRESI, GERAKAN: { diam: 'Diam', jalan: 'Berjalan', melambai: 'Melambai', berdoa: 'Berdoa', hormat: 'Hormat', membaca: 'Membaca' }, BAWAAN, bahan, Bentuk, kurva, kanvas, tekstur, campur, gelap, acak, ss, mix };
};
})(typeof window !== 'undefined' ? window : globalThis);
