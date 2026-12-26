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
      T.meja(9.3, 0.2, 1.7, 0.68, Math.PI, '#4a3426'); T.monitor(9, 0.14, 0.81, 0); T.papanTik(9, 0.42, 0.81); T.kursi(9.1, 0.86, Math.PI, '#23262b'); T.server(11.3, 0.72);
      // Kantor
      T.meja(-11.45, 3.2, 1.8, 0.75, Math.PI / 2, '#c79a63'); T.monitor(-11.58, 2.85, 0.8, Math.PI / 2); T.pencetak(-11.45, 3.75, 0.8);
      T.kursi(-10.5, 3.05, -Math.PI / 2, '#2b3038'); T.kursi(-7.85, 5.7, Math.PI, '#2b3038');
      T.rak(-10.1, 6.16, 2.5, 0.42, 0.92, '#d8b27a'); T.monitor(-10.85, 6.18, 0.94, Math.PI); T.monitor(-10.05, 6.18, 0.94, Math.PI); T.piala(-9.25, 6.16, 0.94);
      // Ruang alat
      T.meja(-0.5, -6, 1.9, 0.65, 0, '#c79a63'); T.laptop(-0.9, -5.98, 0.8, 0); T.kipas(0.1, -6.03, 0.8);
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
  }
};

root.buatRuangan = function (THREE, A) {
  const C = new THREE.Color(), DEG = Math.PI / 180, POTONG = 0.95, KUSEN = '#4a3026', DINDING = '#fdfcf8', R_LUAR = 0.42, R_DALAM = 0.3, R_ISI = 0.24;
  const denahOf = b => { const D = b && DENAH[b.type]; return D && b.w > D.w * 0.68 && b.w < D.w * 1.6 && b.d > D.d * 0.68 && b.d < D.d * 1.6 ? D : null; };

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
    jadi(bahan, induk, bayang) {
      if (!this.i.length) return null;
      const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
      f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('uv', this.u, 2); g.setIndex(this.i);
      const m = new THREE.Mesh(g, bahan); m.castShadow = !!bayang; m.receiveShadow = true; induk.add(m); return m;
    }
  }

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
    const S = A.ringan ? 56 : 96, c = kanvas(D.w * S, D.d * S), g = c.getContext('2d'), X = x => (x + D.w / 2) * S, Z = z => (z + D.d / 2) * S;
    const petak = (x0, z0, x1, z1, dasar, garis, s) => {
      g.save(); g.beginPath(); g.rect(X(x0), Z(z0), (x1 - x0) * S, (z1 - z0) * S); g.clip(); g.fillStyle = dasar; g.fillRect(X(x0), Z(z0), (x1 - x0) * S, (z1 - z0) * S);
      for (let i = 0, x = x0; x < x1; x += s, i++) for (let j = 0, z = z0; z < z1; z += s, j++) { g.fillStyle = `rgba(${(i * 7 + j * 13) % 5 < 2 ? '255,255,255' : '90,110,120'},${0.03 + ((i * 5 + j * 11) % 4) * 0.012})`; g.fillRect(X(x), Z(z), s * S, s * S); }
      g.strokeStyle = garis; g.lineWidth = Math.max(1, S * 0.014); g.beginPath();
      for (let x = x0; x <= x1; x += s) { g.moveTo(X(x), Z(z0)); g.lineTo(X(x), Z(z1)); }
      for (let z = z0; z <= z1; z += s) { g.moveTo(X(x0), Z(z)); g.lineTo(X(x1), Z(z)); }
      g.stroke(); g.restore();
    };
    petak(-D.w / 2, -D.d / 2, D.w / 2, D.d / 2, '#eceeec', 'rgba(120,130,132,.42)', 0.45);
    (D.ubin || []).forEach(u => petak(u.x0, u.z0, u.x1, u.z1, u.warna, u.garis, u.s));
    // pantulan jendela luar di keramik
    D.dinding.forEach(([x0, z0, x1, z1, lb, luar]) => { if (luar && z0 === z1) lb.forEach(([a, b]) => {
      const arah = z0 < 0 ? 1 : -1, gr = g.createLinearGradient(0, Z(z0), 0, Z(z0 + arah * 2.4)); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(X(a), Z(z0)); g.lineTo(X(b), Z(z0)); g.lineTo(X(b + 0.25), Z(z0 + arah * 2.4)); g.lineTo(X(a - 0.25), Z(z0 + arah * 2.4)); g.fill();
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
      lb.filter(l => l[2] === 'pintu' || l[2] === 'utama').sort((p, q) => p[0] - q[0]).forEach(l => { tambah(a, l[0]); a = l[1]; });
      tambah(a, a1);
    });
    return out;
  }

  // ---------- perabot ----------
  function perabot(K, layar, teralis, cermin, papan, y0) {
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
    return { T, benda };
  }

  // ---------- merakit satu gedung ----------
  function rakit(D) {
    const M = bahan(), y0 = D.lantai + 0.02, H = D.tinggi, G = new THREE.Group(); G.name = 'dalam';
    const bawah = new Kumpul(), kacaB = new Kumpul(), layar = new Kumpul(), teralis = new Kumpul(), cermin = new Kumpul(), papan = new Kumpul();
    const { T, benda } = perabot(bawah, layar, teralis, cermin, papan, y0); D.isi(T);
    const naik = [];
    D.dinding.forEach(([x0, z0, x1, z1, lb, luar]) => {
      const mendatar = z0 === z1, t = luar ? 0.18 : 0.13, k = mendatar ? z0 : x0, a0 = (mendatar ? x0 : z0) - t / 2, a1 = (mendatar ? x1 : z1) + t / 2, g = new THREE.Group(); g.position.y = y0 + POTONG; G.add(g);
      const atas = new Kumpul(y0 + POTONG), kaca = new Kumpul(y0 + POTONG), ter = new Kumpul(y0 + POTONG), tir = new Kumpul(y0 + POTONG);
      /** Potongan dinding dari p sampai q, tinggi ya sampai yb; dipisah di garis potong supaya bagian atasnya bisa turun. */
      const isi = (p, q, ya, yb, warna, tb, geser, tutup) => {
        const e = warna === DINDING ? 0.03 : 0; // sedikit bertumpuk supaya cahaya tidak bocor di sambungan
        const pasang = (Q, y, h, w2) => mendatar ? Q.kotak((p + q) / 2, y0 + y, k + (geser || 0), q - p + e, h, tb || t, warna, 0, w2, y < 0.01 ? 0.84 : 1) : Q.kotak(k + (geser || 0), y0 + y, (p + q) / 2, tb || t, h, q - p + e, warna, 0, w2, y < 0.01 ? 0.84 : 1);
        if (ya < POTONG) pasang(bawah, ya, Math.min(yb, POTONG) - ya, yb > POTONG || tutup ? '#d9c9a8' : null);
        if (yb > POTONG) pasang(atas, Math.max(ya, POTONG), yb - Math.max(ya, POTONG), yb >= H - 0.01 ? '#d9c9a8' : null);
      };
      const bid = (Q, p, q, ya, yb, ru, rv) => { const w = q - p; mendatar ? Q.bidang((p + q) / 2, y0 + ya, k, w, yb - ya, 0, ru, rv) : Q.bidang(k, y0 + ya, (p + q) / 2, w, yb - ya, Math.PI / 2, ru, rv); };
      let a = a0;
      lb.slice().sort((p, q) => p[0] - q[0]).concat([[a1, a1, 'akhir']]).forEach(([p, q, jenis]) => {
        if (p - a > 0.005) { isi(a, p, 0, H, DINDING); isi(a, p, 0, 0.16, '#d8cbb0', t + (mendatar ? 0.03 : 0.036)); }
        a = q; if (jenis === 'akhir') return;
        const pintu = jenis === 'pintu' || jenis === 'utama', tinggi = jenis === 'tinggi', ya = pintu ? 0 : tinggi ? 2.1 : POTONG, yb = pintu ? 2.5 : 2.65, tb = t + 0.05, f = 0.08;
        if (ya > 0) { isi(p, q, 0, ya, DINDING); isi(p, q, 0, 0.16, '#d8cbb0', t + (mendatar ? 0.03 : 0.036)); isi(p - 0.03, q + 0.03, ya - 0.05, ya, KUSEN, tb + 0.05, 0, true); }
        isi(p, q, yb, H, DINDING); isi(p, q, yb - f, yb, KUSEN, tb); isi(p, p + f, ya, yb, KUSEN, tb); isi(q - f, q, ya, yb, KUSEN, tb);
        if (pintu) {
          if (jenis === 'pintu') { // daun pintu kaca berbingkai cokelat, terbuka menempel ke arah dalam ruangan
            const L = q - p - 0.16, arah = mendatar ? -1 : (x0 < 0 ? -1 : 1), hx = mendatar ? p + 0.1 : k + arah * (L / 2 + 0.05), hz = mendatar ? k + arah * (L / 2 + 0.05) : p + 0.1;
            const balok = (off, w, ys, ye) => { for (const [Q, y1, y2] of [[bawah, ys, Math.min(ye, POTONG)], [atas, Math.max(ys, POTONG), ye]]) if (y2 > y1) mendatar ? Q.kotak(hx, y0 + y1, hz + off, 0.05, y2 - y1, w, KUSEN) : Q.kotak(hx + off, y0 + y1, hz, w, y2 - y1, 0.05, KUSEN); };
            balok(-L / 2 + 0.05, 0.1, 0.02, yb - 0.1); balok(L / 2 - 0.05, 0.1, 0.02, yb - 0.1); balok(0, L, 0.02, 0.22); balok(0, L, yb - 0.2, yb - 0.1);
            for (const [Q, y1, y2] of [[kacaB, 0.22, POTONG], [kaca, POTONG, yb - 0.2]]) Q.bidang(hx, y0 + y1, hz, L - 0.2, y2 - y1, mendatar ? Math.PI / 2 : 0);
          }
          return;
        }
        const n = Math.max(1, Math.round((q - p) / 0.72)); for (let i = 1; i < n; i++) { const m = p + i * (q - p) / n; isi(m - 0.03, m + 0.03, ya, yb, KUSEN, tb - 0.02); }
        bid(kaca, p, q, ya, yb); if (jenis === 'teralis') bid(ter, p, q, ya, yb, (q - p) * 2.4, (yb - ya) * 2.4); if (jenis === 'tirai') { const s = t / 2 + 0.03; tir.bidang(k + s, y0 + ya - 0.0, (p + q) / 2, q - p, yb - ya, Math.PI / 2); }
      });
      atas.jadi(M.padat, g, true); kaca.jadi(M.kaca, g); ter.jadi(M.teralis, g); tir.jadi(M.tirai, g);
      naik.push({ g, mendatar, k, s: 1 });
    });
    bawah.jadi(M.padat, G, true); kacaB.jadi(M.kaca, G); layar.jadi(M.layar, G); teralis.jadi(M.teralis, G); cermin.jadi(M.cermin, G); papan.jadi(M.papan, G);
    const lantai = new THREE.Mesh(new THREE.PlaneGeometry(D.w, D.d), new THREE.MeshLambertMaterial({ map: gambarLantai(D, benda) }));
    lantai.rotation.x = -Math.PI / 2; lantai.position.y = y0; lantai.receiveShadow = true; G.add(lantai);
    // plafon dan lampu, hanya untuk POV Mata
    const pl = new THREE.Group(); pl.visible = false; G.add(pl);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(D.w, D.d), M.plafon); p.rotation.x = Math.PI / 2; p.position.y = y0 + H; pl.add(p);
    const lampu = new Kumpul(); D.ruang.forEach(([, x0, x1, z0, z1]) => { const n = Math.max(1, Math.round((x1 - x0) / 4)); for (let i = 0; i < n; i++) lampu.kotak(x0 + (i + 0.5) * (x1 - x0) / n, y0 + H - 0.07, (z0 + z1) / 2, 1.1, 0.06, 0.16, '#ffffff'); }); lampu.jadi(M.lampu, pl);
    const lis = new Kumpul(), hl = (D.luarTinggi || H) - H; if (hl > 0) { for (const s of [-1, 1]) { lis.kotak(0, y0 + H, s * D.d / 2, D.w + 0.18, hl, 0.18, '#f4ecd4', 0, null, 1); lis.kotak(s * D.w / 2, y0 + H, 0, 0.18, hl, D.d, '#f4ecd4', 0, null, 1); } lis.jadi(M.padat, pl); }
    // tanda keluar di depan pintu
    const tanda = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28), M.penanda); tanda.rotation.x = -Math.PI / 2; tanda.position.set(D.pintu.x, y0 + 0.015, D.d / 2 - 0.75); G.add(tanda);
    G.userData = { naik, pl, lantai, tanda };
    return G;
  }

  // ---------- keadaan ----------
  let di = null, ruang = null, waktu = 0, terbuka = 0;
  const lokal = (b, x, z) => { const D = denahOf(b), r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), dx = x - b.x, dz = z - b.z; return { x: (dx * c + dz * s) * D.w / b.w, z: (-dx * s + dz * c) * D.d / b.d }; };
  const dunia = (b, x, z) => { const D = denahOf(b), r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), lx = x * b.w / D.w, lz = z * b.d / D.d; return { x: b.x + lx * c - lz * s, z: b.z + lx * s + lz * c }; };
  const bisa = () => A.L().buildings.filter(denahOf);

  const API = {
    DENAH, get di() { return di; }, get ruang() { return ruang; }, /** Seberapa terbuka gedung di dekat pemain: 0 = tampak luar, 1 = ruangannya tampak penuh. */ get buka() { return terbuka; }, bisa: b => !!denahOf(b),
    /** Dipanggil setiap gedung selesai dibangun. Tampilan luar memakai bahan sendiri supaya bisa memudar pelan saat pemain mendekati pintu:
        `muka` = dinding depan dan sekelilingnya, `atap` = pelat atap, kanopi, dan tiang. Alas dan teras (`tetap`) selalu tampak. */
    pisah(b, g) {
      if (!denahOf(b)) return;
      const luar = new THREE.Group(), salin = [new Map(), new Map()], bahanLuar = [[], []]; luar.name = 'luar';
      const ganti = (m, k) => { let c = salin[k].get(m); if (!c) { c = m.clone(); c.transparent = true; salin[k].set(m, c); bahanLuar[k].push(c); } return c; };
      g.children.slice(1).forEach(o => {
        if (o.userData.tetap) return;
        const k = o.userData.muka ? 0 : 1; o.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(m => ganti(m, k)) : ganti(x.material, k); }); luar.add(o);
      });
      g.add(luar); Object.assign(g.userData, { luar, bahanLuar, dalam: null, buka: 0, pudar: [1, 1] });
    },
    /** Penghalang jalan di dalam gedung, dalam koordinat gedung; r = jarak badan pemain dari benda itu. */
    halangan(b) {
      const D = denahOf(b), sx = b.w / D.w, sz = b.d / D.d, K = new Kumpul(), { T, benda } = perabot(K, K, K, K, K, 0); D.isi(T);
      return pecahan(D).map(p => ({ dx: p.x * sx, dz: p.z * sz, w: p.w * sx, d: p.d * sz, r: p.luar ? R_LUAR : R_DALAM })).concat(benda.map(p => ({ dx: p.x * sx, dz: p.z * sz, w: p.w * sx, d: p.d * sz, r: R_ISI })));
    },
    /** Tinggi lantai di titik itu: teras dan ruangan gedung yang bisa dimasuki sedikit lebih tinggi dari tanah. */
    tinggi(x, z) {
      for (const b of A.L().buildings) {
        const D = DENAH[b.type]; if (!D || Math.abs(b.x - x) > b.w + b.d || Math.abs(b.z - z) > b.w + b.d || !denahOf(b)) continue;
        const r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), dx = x - b.x, dz = z - b.z, lx = dx * c + dz * s, lz = -dx * s + dz * c, X = b.w / 2 + 1.5, Z0 = -b.d / 2 - 1.2, Z1 = b.d / 2 + 3.4;
        const j = Math.min(X - Math.abs(lx), lz - Z0, Z1 - lz); if (j > -0.45) return D.lantai * Math.min(1, (j + 0.45) / 0.45);
      }
      return 0;
    },
    /** Pintu yang bisa ditekan dari posisi pemain: { b, masuk } atau null. */
    pintu() {
      const p = A.player; if (di) { const b = A.L().buildings.find(x => x.id === di); return b ? { b, masuk: false } : null; }
      let hasil = null, jd = 6; for (const b of bisa()) { const q = dunia(b, denahOf(b).pintu.x, denahOf(b).d / 2 + 0.6), j = Math.hypot(p.x - q.x, p.z - q.z); if (j < jd) { jd = j; hasil = { b, masuk: true }; } } return hasil;
    },
    /** Titik-titik jalan kaki dari pemain ke satu titik (koordinat denah) lewat pintu-pintu, atau null bila tidak ada jalan.
        Pemain harus berada di dalam gedung atau di dekatnya. */
    jalur(b, x, z) {
      const D = denahOf(b); if (!D) return null;
      const H = D._H || (D._H = API.halangan({ ...b, w: D.w, d: D.d })), s = 0.2, X0 = -D.w / 2 - 1.4, Z0 = -D.d / 2 - 1.2, nx = Math.round((D.w + 2.8) / s), nz = Math.round((D.d + 6.4) / s), q = lokal(b, A.player.x, A.player.z);
      const kosong = (u, v) => H.every(h => Math.abs(u - h.dx) >= h.w / 2 + h.r + 0.03 || Math.abs(v - h.dz) >= h.d / 2 + h.r + 0.03), sel = D._sel || (D._sel = new Int8Array(nx * nz)), X = i => X0 + (i % nx) * s, Z = i => Z0 + Math.floor(i / nx) * s;
      const bebas = i => { if (!sel[i]) sel[i] = kosong(X(i), Z(i)) ? 1 : 2; return sel[i] === 1; };
      const petak = (u, v) => { // petak kosong terdekat dari titik itu
        const a = Math.max(0, Math.min(nx - 1, Math.round((u - X0) / s))), c = Math.max(0, Math.min(nz - 1, Math.round((v - Z0) / s)));
        let best = -1, jd = 1e9; for (let i = Math.max(0, a - 6); i <= Math.min(nx - 1, a + 6); i++) for (let j = Math.max(0, c - 6); j <= Math.min(nz - 1, c + 6); j++) { const k = j * nx + i, d = Math.hypot(X(k) - u, Z(k) - v); if (d < jd && bebas(k)) { jd = d; best = k; } } return best;
      };
      const awal = petak(q.x, q.z), akhir = petak(x, z); if (awal < 0 || akhir < 0) return null;
      const dari = new Int32Array(nx * nz).fill(-1), antre = [akhir]; dari[akhir] = akhir; // dicari dari tujuan, jadi rantainya langsung urut dari pemain
      for (let h = 0; h < antre.length && dari[awal] < 0; h++) { const k = antre[h], i = k % nx, j = (k - i) / nx; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = i + a, n = j + c, e = n * nx + m; if (m < 0 || n < 0 || m >= nx || n >= nz || dari[e] >= 0 || !bebas(e) || (a && c && !(bebas(j * nx + m) && bebas(n * nx + i)))) continue; dari[e] = k; antre.push(e); } }
      if (dari[awal] < 0) return null;
      const titik = [[q.x, q.z]]; for (let k = awal; ; k = dari[k]) { titik.push([X(k), Z(k)]); if (k === akhir) break; }
      if (kosong(x, z)) titik.push([x, z]);
      const lurus = (p, t) => { const n = Math.ceil(Math.hypot(t[0] - p[0], t[1] - p[1]) / 0.1); for (let i = 1; i < n; i++) if (!kosong(p[0] + (t[0] - p[0]) * i / n, p[1] + (t[1] - p[1]) * i / n)) return false; return true; };
      const hasil = []; let i = 0; while (i < titik.length - 1) { let j = titik.length - 1; while (j > i + 1 && !lurus(titik[i], titik[j])) j--; hasil.push(dunia(b, ...titik[j])); i = j; }
      return hasil;
    },
    /** Rute untuk ketukan di peta: lewat pintu bila tujuan atau pemain ada di dalam gedung; null berarti berjalan lurus seperti biasa. */
    rute(x, z) {
      const p = A.player;
      for (const b of bisa()) {
        const D = denahOf(b), q = lokal(b, p.x, p.z), t = lokal(b, x, z), dalam = v => Math.abs(v.x) < D.w / 2 && Math.abs(v.z) < D.d / 2;
        if ((!dalam(q) && !dalam(t)) || Math.abs(q.x) > D.w / 2 + 8 || q.z > D.d / 2 + 10 || q.z < -D.d / 2 - 6) continue; if (dalam(t)) return API.jalur(b, t.x, t.z);
        if (dalam(q)) { const r = API.jalur(b, D.pintu.x, D.d / 2 + 1.3); return r && r.concat([{ x, z }]); }
      }
      return null;
    },
    /** Berjalan masuk atau keluar lewat pintu depan. */
    lewat(b, masuk) { const D = denahOf(b); return D && API.jalur(b, D.pintu.x, D.d / 2 + (masuk ? -1.9 : 4.2)); },
    /** Dipanggil setiap bingkai. `boleh`: pemain sedang berjalan (bukan Peta Atas atau Mode Edit).
        Peralihan luar dan dalam mengikuti jarak pemain ke pintu, jadi berlangsung selama ia melangkah: tidak ada layar gelap atau lompatan. */
    bingkai(dt, boleh, mata, kamera) {
      waktu += dt; const p = A.player, dulu = di; let kini = null; terbuka = 0;
      for (const b of bisa()) {
        const g = A.grup(b.id), U = g && g.userData; if (!U || !U.luar) continue;
        const D = denahOf(b), q = lokal(b, p.x, p.z), dekat = Math.abs(b.x - p.x) + Math.abs(b.z - p.z) < b.w * 2 + 24;
        if (dekat && !U.dalam) {
          const dl = U.dalam = rakit(D); dl.scale.set(b.w / D.w, 1, b.d / D.d); g.add(dl);
          if (A.hangatkan) A.hangatkan(g); // gambar dan shader dikirim ke layar lebih dulu, supaya tidak tersendat di pintu
          dl.visible = false;
        }
        const lega = dulu === b.id ? 0.12 : -0.05, masuk = boleh && Math.abs(q.x) < D.w / 2 + lega && Math.abs(q.z) < D.d / 2 + lega; if (masuk) kini = b;
        const j = Math.hypot(Math.max(0, Math.abs(q.x - D.pintu.x) - 0.5), q.z - D.d / 2), s = Math.min(1, Math.max(0, (3.9 - j) / 3.1)), mau = !boleh ? 0 : masuk ? 1 : q.z > D.d / 2 - 0.2 ? s * s * (3 - 2 * s) : 0;
        U.buka += (mau - U.buka) * (1 - Math.exp(-dt * 10)); if (Math.abs(mau - U.buka) < 0.004) U.buka = mau;
        terbuka = Math.max(terbuka, U.buka);
        // dinding luar memudar; atap ikut memudar kecuali di POV Mata, supaya dari dalam tetap beratap
        [1 - U.buka, mata ? 1 : 1 - U.buka].forEach((v, k) => {
          const t = k ? U.pudar[1] + (v - U.pudar[1]) * (1 - Math.exp(-dt * 12)) : v, n = Math.abs(t - v) < 0.004 ? v : t; if (n === U.pudar[k] && U.siap) return;
          U.pudar[k] = n; U.bahanLuar[k].forEach(m => { m.opacity = n; m.depthWrite = n > 0.5; });
          U.luar.children.forEach(o => { if (!!o.userData.muka !== !k) return; o.visible = n > 0.004; o.traverse(x => { if (x.isMesh) { if (x.userData.bayang == null) x.userData.bayang = x.castShadow; x.castShadow = x.userData.bayang && n > 0.6; } }); });
        }); U.siap = true;
        const dl = U.dalam; if (!dl) continue; dl.visible = U.buka > 0.002; if (!dl.visible) continue;
        const V = dl.userData, k = lokal(b, kamera.x, kamera.z), h = 1 - Math.exp(-dt * 8), px = Math.max(-D.w / 2 + 0.4, Math.min(D.w / 2 - 0.4, q.x)), pz = Math.max(-D.d / 2 + 0.4, Math.min(D.d / 2 - 0.4, q.z)), vx = k.x - px, vz = k.z - pz, l = Math.hypot(vx, vz) || 1;
        for (const w of V.naik) {
          const turun = !mata && Math.abs(w.mendatar ? vz : vx) / l > 0.3 && ((w.mendatar ? k.z : k.x) - w.k) * ((w.mendatar ? pz : px) - w.k) < 0;
          w.s += ((turun ? 0.001 : 1) - w.s) * h; w.g.scale.y = Math.max(0.001, w.s); w.g.visible = w.s > 0.02;
        }
        V.pl.visible = mata; V.tanda.scale.setScalar(1 + Math.sin(waktu * 4) * 0.06);
      }
      di = kini ? kini.id : null; ruang = null;
      if (kini) { const D = denahOf(kini), q = lokal(kini, p.x, p.z), r = D.ruang.find(([, x0, x1, z0, z1]) => q.x >= x0 && q.x < x1 && q.z >= z0 && q.z < z1); ruang = r ? r[0] : D.ruang[D.ruang.length - 1][0]; }
      return di !== dulu;
    },
    /** Geometri dan gambar lantai milik satu gedung dibuang bersama gedungnya saat dibangun ulang. */
    buang(g) { const d = g.userData.dalam; if (d) { const m = d.userData.lantai.material; m.map.dispose(); m.dispose(); } (g.userData.bahanLuar || []).flat().forEach(m => m.dispose()); }
  };
  return API;
};
})(typeof window !== 'undefined' ? window : globalThis);
