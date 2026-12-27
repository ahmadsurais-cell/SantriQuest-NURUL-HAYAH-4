/* Tahap 1 (Pondasi) aturan game di layar pemain: Tombol Aksi, alas kaki di Batas Suci, Tas, status, XP, dan Koin.
   Dimuat server game setelah main-bareng.js. Semua hitungan ada di server (server/src/pondok.js); berkas ini hanya
   menggambar bendanya, menawarkan aksi yang mungkin, dan mengirim tindakan pemain. */
(() => {
  const S = window.SQ;
  if (!S || !S.kait) return;
  const { THREE, scene, player, openModal, toast, kait, el } = S, DEG = Math.PI / 180;
  const css = document.createElement('style');
  css.textContent = `
  #pk-tugas[hidden],#pk-izin[hidden]{display:none}
  body.editing #pk-tugas,body.editing #pk-izin,body.editing #pk-xp{display:none}
  #pk-tugas{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:4;pointer-events:none;background:rgba(18,51,38,.86);color:#fff;border-radius:999px;padding:7px 14px;font-size:12.5px;font-weight:600;max-width:44vw;text-align:center}
  #pk-tugas.giat{pointer-events:auto;cursor:pointer;padding-right:34px}#pk-tugas.giat::after{content:'\\00d7';position:absolute;right:12px;top:50%;transform:translateY(-54%);font-size:18px;font-weight:700;color:#F5B301}
  .kg h3{font-size:13px;margin:14px 0 6px;color:#0E7A4F}.kg h3:first-of-type{margin-top:8px}
  .kg-baris{display:flex;align-items:center;gap:10px;border:1px solid #e3e8e4;border-radius:12px;padding:8px 8px 8px 12px;margin:0 0 6px}.kg-baris div{flex:1;min-width:0}.kg-baris b{display:block;font-size:13.5px;color:#123326}.kg-baris small{display:block;color:#5d6b62;font-size:12px;margin-top:1px}.kg-baris small.dapat{color:#0E7A4F;font-weight:600}
  .kg-baris button{flex:none;min-height:42px;padding:0 16px;font-size:13px;box-shadow:none}.kg-baris.kini{border-color:#F5B301;background:#fffaeb}
  @media (max-width:600px) and (orientation:portrait){#pk-tugas{top:calc(max(10px,env(safe-area-inset-top)) + 88px);max-width:88vw}}
  #pk-izin{position:fixed;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 52px);transform:translateX(-50%);z-index:5;border-radius:999px;font-size:13px;padding:9px 16px;white-space:nowrap}
  @media (max-width:600px) and (orientation:portrait){#pk-izin{top:calc(max(10px,env(safe-area-inset-top)) + 128px)}}
  #pk-xp{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translate(-50%,-90px);transition:transform .45s cubic-bezier(.2,.8,.3,1);z-index:6;pointer-events:none;background:#fff;color:#123326;border-radius:14px;padding:8px 14px 10px;min-width:190px;max-width:52vw;box-shadow:0 4px 14px rgba(0,0,0,.25);font-size:12.5px;text-align:center}
  #pk-xp.on{transform:translate(-50%,0)}#pk-xp b{display:block;font-size:13.5px;color:#0E7A4F}#pk-xp div{height:7px;border-radius:5px;background:#e6efe8;overflow:hidden;margin-top:6px}#pk-xp i{display:block;height:100%;background:#F5B301;transition:width 1s .35s}
  .iz{border:1px solid #e3e8e4;border-radius:12px;padding:10px 12px;margin:0 0 8px}.iz b{display:block;color:#123326}.iz small{color:#5d6b62;display:block;margin:2px 0 8px}.iz div{display:flex;gap:6px;flex-wrap:wrap}.iz button{padding:9px 12px;font-size:12.5px;box-shadow:0 1px 4px rgba(0,0,0,.16)}
  #pk-bar{display:flex;flex-direction:column;gap:4px;padding:9px 10px;border-radius:14px;background:rgba(255,255,255,.55)}#pk-bar[hidden]{display:none}
  #pk-bar span{display:block;width:46px;height:5px;border-radius:4px;background:rgba(0,0,0,.13);overflow:hidden}
  #hud #pk-bar i{display:block;height:100%;border-radius:4px;transition:width .4s}
  #hud.pk{pointer-events:auto;cursor:pointer}
  #pk-tirai{position:fixed;inset:0;z-index:8;background:#0b1a14;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:600;opacity:0;pointer-events:none;transition:opacity .5s}
  #pk-tirai.on{opacity:1}
  .pk-naik{height:10px;border-radius:7px;background:#e6efe8;overflow:hidden;margin:2px 0 6px}.pk-naik i{display:block;height:100%;background:#F5B301}
  .pk-baris{display:grid;grid-template-columns:78px 1fr 34px;gap:8px;align-items:center;font-size:13px;margin:0 0 7px}
  .pk-baris span{height:9px;border-radius:6px;background:#e6efe8;overflow:hidden}.pk-baris span i{display:block;height:100%}
  .pk-besar{font-size:20px;font-weight:800;color:#0E7A4F}
  .pk-tas{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 10px}
  .pk-tas button{padding:8px 4px;font-size:11.5px;min-height:46px;box-shadow:none;background:#eef4ef}.pk-tas button:disabled{background:#f6f8f6;color:#aab5ae;cursor:default}
  .pk-kecil{color:#5d6b62;font-size:12.5px;margin:0 0 8px}`;
  document.head.appendChild(css);

  // ---------- keadaan dari server ----------
  let me = null, aturan = {}, rapikan = false, status = null, tugas = null, sampai = 0, caraMotor = null, izinGuru = [];
  const benda = new Map(), gedung = new Map(), pegang = new Map(), alas = new Map(), oleh = new Map(), nyala = new Set(), laku = new Map(), sikap = new Map();   // sikap: id pemain -> pose yang ditahan (bersila, mengaji, salat)
  let salat = null;   // latihan salat pemain ini: { nama, i, n, gerak, pose, rakaat, dari }
  const kirim = (a, d) => kait.kirim && kait.kirim({ t: 'aksi', a, ...d });
  const sikapku = () => (me && sikap.get(me.id)) || null, bertikar = b => b.jenis === 'pindah' && !!b.w;   // bertikar: kursi, meja, satir, dan lainnya yang punya ukuran
  const punyaku = () => { for (const [b, id] of pegang) if (me && id === me.id) return benda.get(b) || null; return null; };
  const bangunan = g => S.L.buildings.find(b => b.id === g);
  // Titik peta ke denah gedung dan sebaliknya, sama dengan server/src/pondok.js.
  const kePeta = (g, x, z) => { const b = bangunan(g), P = gedung.get(g), r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), lx = x * b.w / (P.w || b.w), lz = z * b.d / (P.d || b.d); return { x: b.x + lx * c - lz * s, z: b.z + lx * s + lz * c }; };
  const keDenah = (g, x, z) => { const b = bangunan(g), P = gedung.get(g), r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), dx = x - b.x, dz = z - b.z; return { x: (dx * c + dz * s) * (P.w || b.w) / b.w, z: (-dx * s + dz * c) * (P.d || b.d) / b.d }; };
  const dalam = ([x0, x1, z0, z1], q) => q.x >= x0 && q.x <= x1 && q.z >= z0 && q.z <= z1;

  // ---------- gambar benda ----------
  const G = new THREE.Group(); G.name = 'pondok'; scene.add(G);
  const warna = new Map(), W = (c, o) => { const k = c + (o || ''); if (!warna.has(k)) warna.set(k, new THREE.MeshLambertMaterial({ color: c, ...(o && { transparent: true, opacity: o, depthWrite: false }) })); return warna.get(k); };
  const kotakG = new THREE.BoxGeometry(1, 1, 1), bulatG = new THREE.CylinderGeometry(1, 1, 1, 16), kerucutG = new THREE.CylinderGeometry(0.16, 1, 1, 16);
  const pasang = (g, geo, c, x, y, z, w, h, d, o) => { const m = new THREE.Mesh(geo, W(c, o)); m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = !o; m.receiveShadow = true; g.add(m); return m; };
  const kt = (g, c, x, y, z, w, h, d, o) => pasang(g, kotakG, c, x, y, z, w, h, d, o);
  const BENTUK = {
    sapu(g) { // sapu bergagang kayu dan pengki, berdiri tegak
      pasang(g, bulatG, '#c79a5a', 0, 0.68, 0, 0.014, 1.05, 0.014); kt(g, '#8a5a3c', 0, 0.2, 0, 0.09, 0.08, 0.06); for (let i = -3; i <= 3; i++) kt(g, i % 2 ? '#d7b36a' : '#c79f52', i * 0.032, 0.09, 0, 0.036, 0.18, 0.05);
      const p = kt(g, '#2f7fd0', 0.02, 0.06, 0.11, 0.24, 0.02, 0.2); p.rotation.x = 0.15; kt(g, '#2f7fd0', 0.02, 0.1, 0.02, 0.24, 0.08, 0.02);
    },
    kursi(g, o) { const c = '#2f62b5'; for (const x of [-0.18, 0.18]) for (const z of [-0.17, 0.17]) kt(g, '#8b9299', x, 0.21, z, 0.03, 0.42, 0.03, o); kt(g, c, 0, 0.44, 0, 0.42, 0.045, 0.4, o); kt(g, c, 0, 0.7, -0.19, 0.4, 0.32, 0.035, o); for (const x of [-0.17, 0.17]) kt(g, '#8b9299', x, 0.56, -0.19, 0.03, 0.26, 0.025, o); },
    papan(g, o) { for (const x of [-0.72, 0.72]) { kt(g, '#9aa1a7', x, 0.86, 0, 0.04, 1.6, 0.04, o); kt(g, '#9aa1a7', x, 0.08, 0, 0.05, 0.05, 0.56, o); for (const z of [-0.25, 0.25]) pasang(g, bulatG, '#26282d', x, 0.035, z, 0.035, 0.03, 0.035, o); } kt(g, '#a9afb4', 0, 1.2, 0, 1.46, 0.92, 0.03, o); for (const z of [-0.02, 0.02]) kt(g, '#fbfcfb', 0, 1.2, z, 1.38, 0.84, 0.012, o); kt(g, '#9aa1a7', 0, 0.73, 0.05, 1.2, 0.02, 0.07, o); if (!o) { kt(g, '#c23b3b', -0.2, 0.755, 0.05, 0.12, 0.02, 0.02); kt(g, '#2a5d8a', 0, 0.755, 0.05, 0.12, 0.02, 0.02); } },
    /** Road barrier kecil: alas hitam, kerucut berwarna, dan pita putih. */
    barrier(g, o, b) { const c = b.warna || '#f0602a'; kt(g, '#3a3d42', 0, 0.014, 0, 0.27, 0.028, 0.27, o); pasang(g, kerucutG, c, 0, 0.2, 0, 0.11, 0.35, 0.11, o); pasang(g, bulatG, '#ffffff', 0, 0.2, 0, 0.067, 0.045, 0.067, o); pasang(g, bulatG, c, 0, 0.375, 0, 0.022, 0.03, 0.022, o); },
    pel(g) { pasang(g, bulatG, '#c79a5a', 0, 0.72, 0, 0.014, 1.12, 0.014); pasang(g, bulatG, '#2f7fd0', 0, 1.22, 0, 0.017, 0.14, 0.017); kt(g, '#8b9299', 0, 0.16, 0, 0.17, 0.03, 0.05); for (let i = -3; i <= 3; i++) kt(g, i % 2 ? '#e9e4d6' : '#d6cfbd', i * 0.026, 0.08, 0, 0.024, 0.15, 0.05); },
    /** Al-Qur'an tertutup bersampul hijau dengan bingkai emas, punggungnya di kiri. */
    mushaf(g) { kt(g, '#0b5a3b', 0, 0, 0, 0.17, 0.045, 0.235); kt(g, '#f7efd8', 0.006, 0, 0, 0.166, 0.034, 0.222); for (const y of [0.0235, -0.0235]) { kt(g, '#0b5a3b', 0, y, 0, 0.17, 0.004, 0.235); for (const z of [-0.095, 0.095]) kt(g, '#d9b45a', 0, y * 1.09, z, 0.13, 0.002, 0.006); for (const x of [-0.065, 0.065]) kt(g, '#d9b45a', x, y * 1.09, 0, 0.006, 0.002, 0.19); kt(g, '#d9b45a', 0, y * 1.09, 0, 0.045, 0.002, 0.045).rotation.y = Math.PI / 4; } },
    sajadah(g, o, b) { gambarSajadah(g, b, o); },
    kerucut(g, o) { kt(g, '#e8641e', 0, 0.015, 0, 0.3, 0.03, 0.3, o); pasang(g, kerucutG, '#e8641e', 0, 0.23, 0, 0.12, 0.42, 0.12, o); pasang(g, bulatG, '#fbfbf7', 0, 0.24, 0, 0.078, 0.06, 0.078, o); },
    tong(g) { pasang(g, bulatG, '#2f7d4f', 0, 0.26, 0, 0.19, 0.5, 0.19); pasang(g, bulatG, '#256640', 0, 0.52, 0, 0.205, 0.05, 0.205); pasang(g, bulatG, '#1d4f33', 0, 0.55, 0, 0.13, 0.02, 0.13); },
    makan(g) { kt(g, '#a9784a', 0, 0.74, 0, 1.3, 0.05, 0.55); for (const x of [-0.58, 0.58]) for (const z of [-0.22, 0.22]) kt(g, '#6f452c', x, 0.36, z, 0.05, 0.72, 0.05); for (const x of [-0.4, 0, 0.4]) { pasang(g, bulatG, '#f7f6f0', x, 0.775, 0.02, 0.14, 0.02, 0.14); pasang(g, bulatG, '#fffdf4', x, 0.8, 0.02, 0.07, 0.045, 0.07); kt(g, '#9a5a2c', x + 0.07, 0.8, 0.06, 0.06, 0.03, 0.04); pasang(g, bulatG, '#bfe3f2', x + 0.16, 0.83, -0.12, 0.03, 0.11, 0.03); } }
  };
  /** Karpet saf hijau bertepi bunga yang bisa digulung ke salah satu ujungnya. */
  let karpetM = null;
  function bahanKarpet() {
    if (karpetM) return karpetM; const c = document.createElement('canvas'), q = 200; c.width = 104; c.height = 248; const g = c.getContext('2d'), t = 34; g.fillStyle = '#0e5a40'; g.fillRect(0, 0, 104, 248); g.fillStyle = 'rgba(150,200,160,.55)';
    for (let j = 0, v = 50; v < 208; v += 18, j++) for (let x = (j % 2) * 17 + 8; x < 104; x += 34.67) g.fillRect(x, v, 5, 5);
    for (const v of [0, 248 - t]) { g.fillStyle = '#14201b'; g.fillRect(0, v, 104, t); g.fillStyle = '#d8cda8'; g.fillRect(0, v + 3, 104, 3); g.fillRect(0, v + t - 6, 104, 3); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(13 + i * 26, v + t / 2 + (i % 2 ? 3 : -3), 9, 4, i % 2 ? 0.7 : -0.7, 0, 7); g.fill(); } }
    const m = new THREE.CanvasTexture(c); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; return (karpetM = new THREE.MeshLambertMaterial({ map: m }));
  }
  let gulungG = null, lenturG = null; const gulungM = new THREE.MeshLambertMaterial({ vertexColors: true });
  /** Semua bagian gulungan dilebur menjadi satu bentuk, supaya puluhan gulungan tetap ringan digambar HP. */
  function lebur(g) {
    const P = [], N = [], C = []; g.updateMatrixWorld(true);
    for (const m of g.children) { m.updateMatrix(); const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(m.matrix); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); const c = m.material.color; for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b); }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return h;
  }
  const TG = window.SQTangga, GL = window.SQGulungan, SJ = GL.L, LENGKUNG = 0.3;   // panjang gulungan = lebar sajadahnya, dua saf (server/src/masjid.js, web/gulungan.js); LENGKUNG = turunnya ujung gulungan yang dibawa
  /** Badan gulungan berpenampang satu; `ruas` = banyaknya ruas memanjang, supaya bisa melentur. */
  function badanGulungan(o, ruas = 1) {
    const r = new THREE.Group(), e = SJ / 2; pasang(r, ruas > 1 ? new THREE.CylinderGeometry(1, 1, 1, 16, ruas) : bulatG, '#0e5a40', 0, 0, 0, 1, SJ, 1, o).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { pasang(r, bulatG, '#14201b', 0, 0, s * (e - 0.079), 1.012, 0.16, 1.012, o).rotation.x = Math.PI / 2; for (const [k, c] of [[0.8, '#e6dcc0'], [0.5, '#0e5a40'], [0.2, '#e6dcc0']]) pasang(r, bulatG, c, 0, 0, s * (e + 0.002), k, 0.006 + (1 - k) * 0.03, k, o).rotation.x = Math.PI / 2; }
    return r;
  }
  /** Gulungan yang sedang dibawa: kedua ujungnya melentur ke bawah seperti karpet sungguhan. */
  function bentukLentur() {
    if (lenturG) return lenturG; const h = lebur(badanGulungan(0, 14)), p = h.attributes.position, d = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) d[i * 3 + 1] = -LENGKUNG / GL.R * (p.getZ(i) / (SJ / 2)) ** 2;
    h.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)]; h.morphTargetsRelative = true; return (lenturG = h);
  }
  function gambarSajadah(g, b, o) {
    const n = Math.max(4, Math.round(b.p / 0.13)), geo = new THREE.PlaneGeometry(b.p, SJ, n, 1), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * b.p / 0.52, uv.getY(i) * 2);
    const l = new THREE.Mesh(geo, bahanKarpet()); l.rotation.x = -Math.PI / 2; l.position.y = 0.022; l.receiveShadow = true; let r = badanGulungan(o);
    for (const z of [-0.54, 0.54]) pasang(r, bulatG, '#14201b', 0, 0, z, 1.012, 0.16, 1.012, o).rotation.x = Math.PI / 2; for (const z of [-0.621, 0.621]) for (const [k, c] of [[0.8, '#e6dcc0'], [0.5, '#0e5a40'], [0.2, '#e6dcc0']]) pasang(r, bulatG, c, 0, 0, z, k, 0.006 + (1 - k) * 0.03, k, o).rotation.x = Math.PI / 2;
    if (!o) { r = new THREE.Mesh(gulungG ||= lebur(r), gulungM); r.name = 'gulungan'; r.castShadow = r.receiveShadow = true; }
    g.add(l, r); g.userData.karpet = { l, r, n, p: b.p }; bentangkan(g, o || b.s === 'gulung' ? 0 : 1, -1);
  }
  /** f = bagian yang terbentang (0 sampai 1), s = ujung yang menjadi pangkalnya (-1 kiri, 1 kanan). Gulungannya mengecil selama digelar. */
  function bentangkan(g, f, s) { const { l, r, n, p } = g.userData.karpet, k = Math.round(n * f), j = 0.05 + 0.09 * Math.sqrt(1 - f); l.visible = f > 0; l.geometry.setDrawRange(s < 0 ? 0 : (n - k) * 6, k * 6); r.visible = f < 1; r.scale.set(j, j, 1); r.position.set(f > 0 ? s * p / 2 - s * p * f : 0, j, 0); }
  /** Bentuk satu benda; `o` = kebeningannya, untuk bayangan tempat menaruh. */
  function buat(b, o) {
    const n = rupaOf(b); if (!(b.arg || b.rupa === 'satir')) { const g = new THREE.Group(); if (n === 'mushaf') g.name = 'quran'; BENTUK[n](g, o, b); return g; }
    const g = S.rupa(n, b.arg || [0, b.w, b.w > 4 ? 3 : b.w > 2.5 ? 2 : 1]); g.traverse(m => { if (!m.isMesh) return; if (o) m.material = new THREE.MeshLambertMaterial({ color: '#2fbf6b', transparent: true, opacity: o, depthWrite: false }); else { m.castShadow = true; m.receiveShadow = true; } }); return g;
  }
  const rupaOf = b => b.rupa || b.alat || (BENTUK[b.jenis] ? b.jenis : null);
  const tinggi = b => S.tinggi(b.x, b.z, b.lt || 0) || 0;
  /** Menaruh gambar benda di tempatnya, atau di tangan pemegangnya. */
  function letakkan(b) {
    if (b.layar) b.layar.visible = S.didalam === b.g && !nyala.has(b.id);
    if (!b.obj) return; const id = pegang.get(b.id), t = id == null ? null : tokohOf(id);
    if (id != null && bertikar(b)) return dorong(b, t, id);
    if (id != null && b.jenis !== 'duduk') {
      if (!t) { b.obj.visible = false; return; }
      if (b.jenis === 'mushaf') { if (b.obj.parent !== t) t.add(b.obj); b.obj.visible = sikap.get(id) !== 'mengaji'; b.obj.position.set(0.015, 0.9, 0.205); b.obj.rotation.set(Math.PI / 2 - 0.12, 0, 0.1); b.siap = true; return; }
      if (b.jenis === 'sajadah') { if (b.obj.parent !== t) t.add(b.obj); b.obj.visible = true; bentangkan(b.obj, 0, -1); b.arah = arahBawa(b, t); b.siap = true; return; }
      if (b.obj.parent !== t) t.add(b.obj); b.obj.visible = true;
      if (b.alat) { b.obj.position.set(-0.27, 0.04, 0.1); b.obj.rotation.set(0.1, 0, 0.05); } else { b.obj.position.set(0, b.rupa === 'papan' ? 0.03 : 0.42, b.rupa === 'papan' ? 0.62 : 0.5); b.obj.rotation.set(0, 0, 0); }
    } else if (b.meja && benda.get(b.meja)?.obj) { const m = benda.get(b.meja).obj; if (b.obj.parent !== m) m.add(b.obj); b.obj.visible = true; b.obj.position.set(b.u, b.y, b.v); b.obj.rotation.set(0, 0, 0);   // Al-Qur'an di meja kecil ikut mejanya
    } else { if (b.obj.parent !== G) G.add(b.obj); b.obj.position.set(b.x, tinggi(b) + (b.y || 0), b.z); b.obj.rotation.set(0, b.a, 0); if (b.jenis === 'mushaf') { b.obj.rotation.order = 'YXZ'; b.obj.rotation.x = Math.PI / 2 - 0.12; } if (b.jenis === 'sajadah' && !b.gulir) bentangkan(b.obj, b.s === 'gulung' ? 0 : 1, -1); }
    b.siap = true;
  }
  /** Sajadah berganti antara digulung dan digelar: gulungannya berjalan dari pangkal ke ujung. */
  /** Gulungan dibawa melintang di depan badan, dan berputar menyamping bila ujungnya akan menembus dinding atau perabot. */
  function arahBawa(b, t) {
    const lama = b.arah || 0, halang = [...benda.values()].filter(o => bertikar(o) && o.g === b.g && !pegang.has(o.id)), D = gedung.get(b.g).denah.halang, R = rotG(b.g), kena = y => { const h = t.rotation.y, a = h + y, x = t.position.x + Math.sin(a) * 0.36, z = t.position.z + Math.cos(a) * 0.36, k = { ...keDenah(b.g, x, z), a: a + Math.PI / 2 + R, w: 0.3, d: SJ }; return D.some(q => !q[4] && bertindih(k, { x: q[0], z: q[1], w: q[2], d: q[3], a: 0 })) || halang.some(o => bertindih(k, { ...keDenah(b.g, o.x, o.z), a: o.a + R, w: o.w, d: o.d })); };
    for (const y of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, Math.PI / 2, -Math.PI / 2].sort((m, n) => (m ? Math.abs(m) + (m * lama < 0 ? 0.9 : 0) : 0) - (n ? Math.abs(n) + (n * lama < 0 ? 0.9 : 0) : 0))) if (!kena(y)) return y; return lama;
  }
  /** Lenturan gulungan yang dibawa, dan ayunan kecilnya saat diangkat, dibawa berjalan, lalu ditaruh. */
  function lenturkan(b, t, dt) {
    const r = b.obj.userData.karpet.r, bawa = pegang.has(b.id) && b.obj.parent !== G; if (!b.len) { if (!bawa) return; b.len = { k: 0, v: 0, y: b.arah || 0, x: 0, z: 0, at: 0 }; }
    if (r.geometry !== bentukLentur()) { r.geometry = lenturG; r.updateMorphTargets(); } const E = b.len; let mau = 0;
    if (bawa) { const o = b.obj.parent.position, laju = Math.min(1, Math.hypot(o.x - E.x, o.z - E.z) / Math.max(dt, 0.004) / 2.4); E.x = o.x; E.z = o.z; mau = 1 + 0.32 * Math.sin(t / 95) * laju; E.at = t; E.y += ((b.arah || 0) - E.y) * Math.min(1, dt * 9); b.obj.position.set(Math.sin(E.y) * 0.36, 0.72, Math.cos(E.y) * 0.36); b.obj.rotation.set(0, E.y + Math.PI / 2, 0); }
    E.v += ((mau - E.k) * 130 - E.v * 11) * dt; E.k += E.v * dt; r.morphTargetInfluences[0] = E.k; if (!bawa) { b.obj.position.y = tinggi(b) + (b.y || 0) + Math.max(0, E.k) * LENGKUNG; if (t - E.at > 900 || b.gulir) lurus(b); }
  }
  function lurus(b) { b.len = null; b.arah = 0; const r = b.obj.userData.karpet.r; r.geometry = gulungG; r.updateMorphTargets(); if (!b.gulir && !pegang.has(b.id)) letakkan(b); }
  function gulirkan(b, dari) { if (!b.obj || dari.s === b.s) return; if (b.obj.parent !== G) { G.add(b.obj); b.obj.rotation.set(0, b.a, 0); b.obj.visible = true; } const g = b.s === 'gelar' ? b : dari, r = b.s === 'gelar' ? dari : b, D = keDenah(b.g, r.x, r.z).x - keDenah(b.g, g.x, g.z).x; b.gulir = { at: performance.now(), buka: b.s === 'gelar', sisi: D < 0 ? -1 : 1, x: g.x, z: g.z }; }
  function gulirLanjut(b, t) { const G1 = b.gulir, u = Math.min(1, (t - G1.at) / 1100), f = u * u * (3 - 2 * u); if (pegang.has(b.id) || u >= 1) { b.gulir = null; letakkan(b); return; } b.obj.position.set(G1.x, tinggi(b), G1.z); bentangkan(b.obj, G1.buka ? f : 1 - f, G1.sisi); }
  /** Kursi, meja, dan satir yang sedang dibawa ada di depan pembawanya, dan tertahan di depan dinding: tidak pernah menembusnya. */
  function didepan(b, t, putar, m) {
    const h = t.rotation.y, a = h + Math.PI + putar, coba = (s, j = m) => { const x = t.position.x + Math.sin(h + s) * j, z = t.position.z + Math.cos(h + s) * j; return tembus(b, x, z, a) ? null : { x, z, a }; };
    let q = coba(0); if (q) return q;
    const l = b.bawa || { x: b.x, z: b.z, a: b.a }; if (Math.hypot(l.x - t.position.x, l.z - t.position.z) < m + 1.6) return l;   // tertahan di depan dinding: tetap di tempat terakhirnya
    for (const s of [0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, Math.PI]) if ((q = coba(s))) return q; return l;
  }
  function dorong(b, t, id) {
    if (!t) { b.obj.visible = false; return; } if (b.obj.parent !== G) G.add(b.obj); b.obj.visible = true; b.siap = true; const q = b.bawa = didepan(b, t, me && id === me.id ? putar : 0, 0.3 + b.d / 2); b.obj.position.set(q.x, (S.tinggi(q.x, q.z, b.lt || 0) || 0) + (b.berat ? 0.03 : 0.16), q.z); b.obj.rotation.set(0, q.a, 0);
  }
  // ---------- tempat menaruh: hitungannya sama dengan server/src/pondok.js ----------
  function bertindih(p, q, sela = 0) {
    const s = o => [[Math.cos(o.a || 0), -Math.sin(o.a || 0)], [Math.sin(o.a || 0), Math.cos(o.a || 0)]], P = s(p), Q = s(q), dx = q.x - p.x, dz = q.z - p.z;
    for (const [ux, uz] of [...P, ...Q]) { const r = (o, A) => Math.abs(A[0][0] * ux + A[0][1] * uz) * o.w / 2 + Math.abs(A[1][0] * ux + A[1][1] * uz) * o.d / 2; if (Math.abs(dx * ux + dz * uz) >= r(p, P) + r(q, Q) + sela) return false; }
    return true;
  }
  const kotakDari = ([x0, x1, z0, z1]) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, a: 0 }), rotG = g => (bangunan(g).rot || 0) * DEG;
  /** Benda di titik peta itu menembus dinding, perabot tetap, atau benda lain yang bisa dipindah. */
  function tembus(b, x, z, a) {
    if (b.aset) return halangLuar(b, { x, z, a, w: b.w, d: b.d }); const D = gedung.get(b.g)?.denah, q = { ...keDenah(b.g, x, z), a: a + rotG(b.g), w: b.w, d: b.d }, lt = b.lt || 0; if (!D) return false;
    return D.halang.some(h => h[4] === lt && bertindih(q, { x: h[0], z: h[1], w: h[2], d: h[3], a: 0 })) || lainnya(b).some(o => bertindih(q, { ...keDenah(b.g, o.x, o.z), a: o.a + rotG(b.g), w: o.w, d: o.d }));
  }
  /** Gulungan sajadah yang tidak sedang dibawa; `gulungan` = yang di lantai saja, sebagai kotak yang menghalangi jalan dan perabot. */
  const semuaGulungan = (g, kecuali) => [...benda.values()].filter(o => o.jenis === 'sajadah' && o.s === 'gulung' && o.g === g && o !== kecuali && !pegang.has(o.id)), denahGulungan = (g, kecuali) => semuaGulungan(g, kecuali).map(o => ({ ...keDenah(g, o.x, o.z), a: o.a + rotG(g), y: o.y || 0 }));
  const gulungan = g => semuaGulungan(g).filter(o => !o.y).map(GL.kotak);
  const lainnya = b => (b.aset || b.lt ? [] : gulungan(b.g)).concat([...benda.values()].filter(o => bertikar(o) && o !== b && o.g === b.g && !!o.aset === !!b.aset && (o.lt || 0) === (b.lt || 0) && !pegang.has(o.id)));
  const DATAR = new Set(['lapangan', 'area', 'pavingblok', 'jalanbatu', 'taman', 'kosong', 'parkir', 'sandal', 'motor']);
  const halangLuar = (b, q) => S.L.buildings.some(o => o.id !== b.aset && o.solid !== false && !DATAR.has(o.type) && !benda.has('p:' + o.id) && Math.hypot(o.x - q.x, o.z - q.z) < 40 && bertindih(q, { x: o.x, z: o.z, w: o.w, d: o.d, a: -(o.rot || 0) * DEG })) || lainnya(b).some(o => bertindih(q, o));
  function bolehDitaruh(b, q, lain = lainnya(b), A = b.area && gedung.get(b.g).area[b.area]) {   // q menurut denah gedungnya, atau titik peta untuk benda halaman
    if (b.aset) return !halangLuar(b, q); const P = gedung.get(b.g), D = P.denah, lt = b.lt || 0, c = Math.cos(q.a), s = Math.sin(q.a);
    if (![[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]].every(([u, v]) => { const t = { x: q.x + u * b.w / 2 * c + v * b.d / 2 * s, z: q.z - u * b.w / 2 * s + v * b.d / 2 * c }; return D.bentuk.some(k => dalam(k, t)); })) return false;
    if (A && !dalam(A.kotak, q)) return false; if ((D.khusus.find(r => r[4] === lt && dalam(r, q))?.[5] || null) !== (b.khusus || null)) return false;
    if (D.kosong.some(k => k[4] === lt && bertindih(q, kotakDari(k))) || (A && A.kosong.some(k => bertindih(q, kotakDari(k))))) return false;
    return !D.halang.some(h => h[4] === lt && bertindih(q, { x: h[0], z: h[1], w: h[2], d: h[3], a: 0 })) && !lain.some(o => bertindih(q, { ...keDenah(b.g, o.x, o.z), a: o.a + rotG(b.g), w: o.w, d: o.d }));
  }
  // Layar komputer gelap sampai pemain yang duduk di depannya menyalakannya
  const layarG = new THREE.PlaneGeometry(0.54, 0.33), layarM = new THREE.MeshBasicMaterial({ color: '#0d1116' });
  function pasangLayar() {
    for (const b of benda.values()) {
      const lab = /^lab-/.test(b.id); if (b.jenis !== 'duduk' || !(lab || b.id === 'guru-1') || !bangunan(b.g)) continue;
      const q = keDenah(b.g, ...(b.asal || [b.x, b.z])), p = lab ? kePeta(b.g, q.x + 0.06, q.z + 0.58 + 0.13 - 0.034) : kePeta(b.g, 9, 0.14 + 0.034), m = new THREE.Mesh(layarG, layarM); m.name = 'layar'; m.position.set(p.x, tinggi(b) + 0.95 + 0.16, p.z); m.rotation.y = -(bangunan(b.g).rot || 0) * DEG + (lab ? Math.PI : 0); m.visible = false; G.add(m); b.layar = m;
    }
  }
  // ---------- tangga dan atap masjid: hitungannya di web/tangga.js, sama dengan server ----------
  /** Tangga yang tersandar di tepi atap: { bawah, kaki, tepi, atas } menurut denah masjid, atau null. */
  const sandaran = b => { if (!b.tangga || pegang.has(b.id) || !bangunan('masjid') || !gedung.has('masjid')) return null; return TG.tersandar({ ...keDenah('masjid', b.x, b.z), a: b.a + rotG('masjid') }); };
  /** Tangga sorong: pendek saat dibawa atau berdiri di halaman, memanjang sampai melewati tepi atap saat tersandar. */
  function panjangkan(o, v) {
    let p = o.getObjectByName('panjang'); if (!p) { if (!v) return; p = new THREE.Group(); p.name = 'panjang'; const y = 6.5, z0 = TG.KAKI - TG.SANDAR, dz = (TG.KAKI - TG.PUNCAK) / TG.LIS, L = Math.hypot(y, y * dz), g = new THREE.Group(); g.position.z = z0; g.rotation.x = -Math.atan(dz); p.add(g);
      for (const x of [-0.27, 0.27]) { pasang(g, bulatG, '#8d9094', x, L / 2, 0, 0.032, L, 0.032); pasang(g, bulatG, '#a6a9ad', x * 0.86, L * 0.3, 0.05, 0.026, L * 0.56, 0.026); } for (let i = 1; i < 20; i++) { const r = pasang(g, bulatG, '#b9bcc0', 0, i * L / 20, 0, 0.02, 0.54, 0.02); r.rotation.z = Math.PI / 2; } for (const x of [-0.27, 0.27]) kt(g, '#2b2d30', x, 0.03, 0, 0.09, 0.06, 0.09); o.add(p); }
    if (p.visible === v && o.userData.panjang === v) return; o.userData.panjang = v; for (const c of o.children) c.visible = (c === p) === v;
  }
  /** Pemain yang sedang memanjat: letak, tinggi, dan arahnya pada saat ini. */
  const panjatan = new Map();
  function titikPanjat(P, t) {
    const T = P.T, u = Math.min(1, (t - P.at) / P.lama), k = P.naik ? u : 1 - u, L = (a, b, f) => a + (b - a) * f, A = TG.tinggi(T.atas.x, T.atas.z), dasar = P.dasar; let j, y; const n = p => (p.x * T.n[0] + (p.z - 1.2) * T.n[1]);
    if (k < 0.1) { j = L(n(T.bawah), TG.KAKI + 0.24, k / 0.1); y = dasar; } else if (k < 0.86) { const f = (k - 0.1) / 0.76; j = L(TG.KAKI + 0.24, TG.PUNCAK + 0.2, f); y = L(dasar, TG.LIS - 0.12, f); } else { const f = (k - 0.86) / 0.14; j = L(TG.PUNCAK + 0.2, n(T.atas), f); y = L(TG.LIS - 0.12, A, Math.min(1, f * 1.4)); }
    const d = n(T.atas), q = kePeta('masjid', T.atas.x + T.n[0] * (j - d), T.atas.z + T.n[1] * (j - d)); return { x: q.x, z: q.z, y, a: T.a + Math.PI - rotG('masjid'), u };
  }
  kait.tinggiPanjat = id => { const P = panjatan.get(id); if (!P) return null; const q = titikPanjat(P, performance.now()); if (q.u >= 1) { if (performance.now() - P.at > P.lama + 500) panjatan.delete(id); } return q.y; };
  kait.batasAtap = p => { if (!gedung.has('masjid') || !bangunan('masjid')) return; const q = keDenah('masjid', p.x, p.z), r = TG.batasi(q.x, q.z); if (Math.abs(r.x - q.x) + Math.abs(r.z - q.z) > 1e-6) { const k = kePeta('masjid', r.x, r.z); p.x = k.x; p.z = k.z; } };
  function mulaiPanjat(m) { const b = benda.get(m.b), T = b && sandaran(b); if (!T) return; const k = kePeta('masjid', T.kaki.x, T.kaki.z); panjatan.set(m.id, { T, naik: m.naik, lama: m.lama, at: performance.now(), dasar: S.tinggi(k.x, k.z, 0) || 0 }); if (me && m.id === me.id) { if (!m.naik) S.aturAtap(false); kait.panjat = titikPanjat(panjatan.get(m.id), performance.now()); } }
  function panjatLanjut(t) { if (!kait.panjat || !me) return; const P = panjatan.get(me.id); if (!P) { kait.panjat = null; return; } const q = titikPanjat(P, t); kait.panjat = q; if (q.u >= 1) { panjatan.delete(me.id); player.x = q.x; player.z = q.z; kait.panjat = null; if (P.naik) S.aturAtap(true); segera(); } }
  /** Kembali ke tanah tanpa memanjat: tangganya ditarik, atau sambungannya terputus selagi di atas. */
  function turunLangsung(x, z) { if (!kait.panjat && S.tingkat !== 3) return; if (me) panjatan.delete(me.id); kait.panjat = null; S.aturAtap(false); if (x != null) { player.x = x; player.z = z; } else { const q = keDenah('masjid', player.x, player.z), s = TG.sandar(q.x, q.z, 40), k = s && kePeta('masjid', s.x + s.n[0], s.z + s.n[1]); if (k) { player.x = k.x; player.z = k.z; } } }
  // Motor memakai gambar aslinya di peta; letaknya mengikuti server, atau menempel pada pengendaranya. Helm dipasang di tulang kepala selama berkendara.
  const helm = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), W('#c4161c')); m.scale.set(1, 1.02, 1.1); m.castShadow = true; g.add(m); const k = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 6, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.36, Math.PI * 0.2), W('#20262b', 0.8)); k.scale.set(1, 1.02, 1.1); g.add(k); return g; }, helmOf = new Map();
  function gambarMotor() {
    const naik = new Set(), sunting = S.editing;   // di Mode Edit semuanya kembali ke letak resminya di peta
    for (const b of benda.values()) {
      if (!(b.aset && b.jenis === 'pindah')) continue; const o = S.asetGrup(b.aset); if (!o) continue; const id = pegang.get(b.id), t = id == null ? null : tokohOf(id);
      if (sunting) { const r = S.L.buildings.find(q => q.id === b.aset); if (r) { o.position.x = r.x; o.position.z = r.z; o.rotation.y = -(r.rot || 0) * DEG; } continue; }
      if (t) { if (b.tangga) panjangkan(o, false); b.bawa = didepan(b, t, me && id === me.id ? putar : 0, 0.35 + b.d / 2); o.position.set(b.bawa.x, (S.tinggi(b.bawa.x, b.bawa.z, 0) || 0) + 0.08, b.bawa.z); o.rotation.y = b.bawa.a; }
      else { b.bawa = null; if (b.tangga) panjangkan(o, !!sandaran(b)); if (o.position.x !== b.x || o.position.z !== b.z || o.rotation.y !== b.a) { o.position.set(b.x, S.tinggi(b.x, b.z, 0) || 0, b.z); o.rotation.y = b.a; } }
    }
    for (const b of benda.values()) {
      if (b.jenis !== 'motor') continue; const o = S.asetGrup(b.aset), id = pegang.get(b.id), t = id == null ? null : tokohOf(id); if (!o) continue;
      if (sunting && !t) { const r = S.L.buildings.find(q => q.id === b.aset); if (r) { o.position.x = r.x; o.position.z = r.z; o.rotation.y = -(r.rot || 0) * DEG; } continue; }
      if (t) { naik.add(id); o.position.copy(t.position); o.rotation.set(0, t.rotation.y, t.rotation.z); const kp = t.getObjectByName('kepala') || t; if (helmOf.get(id)?.parent !== kp) { helmOf.get(id)?.removeFromParent(); const h = helm(); if (kp === t) h.position.set(0, 1.38, 0); else { h.position.set(0, 0.185, -0.012); h.scale.set(1.34, 1.62, 1.34); } kp.add(h); helmOf.set(id, h); } b.x = t.position.x; b.z = t.position.z; b.a = t.rotation.y; }
      else if (o.position.x !== b.x || o.position.z !== b.z || o.rotation.y !== b.a) { o.position.set(b.x, S.tinggi(b.x, b.z, 0) || 0, b.z); o.rotation.set(0, b.a, 0); }
    }
    for (const [id, h] of helmOf) if (!naik.has(id)) { h.removeFromParent(); helmOf.delete(id); }
    return naik;
  }
  const tokohOf = id => (me && id === me.id ? S.charObj : kait.orang && kait.orang.get(id)?.obj) || null;
  // Titik debu yang harus disapu, tanda tujuan, dan bayangan tempat menaruh benda
  const debu = [], cincin = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 28), new THREE.MeshBasicMaterial({ color: '#F5B301', transparent: true, opacity: 0.9, depthWrite: false })); cincin.rotation.x = -Math.PI / 2; cincin.visible = false; G.add(cincin);
  const gumpal = new THREE.CircleGeometry(0.4, 14), debuM = new THREE.MeshBasicMaterial({ color: '#6b5236', transparent: true, opacity: 0.72, depthWrite: false }), nodaM = new THREE.MeshBasicMaterial({ color: '#7d8a92', transparent: true, opacity: 0.5, depthWrite: false });
  function gambarDebu() {
    while (debu.length) G.remove(debu.pop()); if (!tugas || tugas.langkah !== 'sapu') return;
    tugas.titik.forEach((p, i) => { if (p.ok) return; const g = new THREE.Group(), y = S.tinggi(p.x, p.z, 0) || 0; if (tugas.alat === 'pel') { for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(gumpal, nodaM), r = k ? 0.26 : 0, t = k * 1.6 + i; m.rotation.x = -Math.PI / 2; m.position.set(Math.cos(t) * r, 0.034 + k * 0.004, Math.sin(t) * r * 0.8); m.scale.set(k ? 0.5 : 0.9, k ? 0.34 : 0.6, 1); g.add(m); } g.position.set(p.x, y, p.z); g.userData.i = i; G.add(g); debu.push(g); return; } for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(gumpal, debuM), r = k ? 0.24 : 0, t = k * 1.7 + i; m.rotation.x = -Math.PI / 2; m.position.set(Math.cos(t) * r, 0.034 + k * 0.004, Math.sin(t) * r); m.scale.setScalar(k ? 0.45 + (k % 2) * 0.2 : 1); g.add(m); } for (let k = 0; k < 4; k++) kt(g, k % 2 ? '#9db36a' : '#d8d2c2', Math.cos(k * 1.9 + i) * 0.2, 0.025, Math.sin(k * 1.9 + i) * 0.2, 0.07, 0.012, 0.04).rotation.y = k; g.scale.setScalar(0.78); g.position.set(p.x, y, p.z); g.userData.i = i; G.add(g); debu.push(g); });
  }
  // Garis Batas Suci di setiap pintu gedung yang alas kakinya dilepas
  const garis = new THREE.Group(); G.add(garis);
  /** Papan kecil bertulisan BATAS SUCI di samping setiap pintu masjid. */
  let papanM = null;
  function papanBatas() {
    if (!papanM) { const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#0E7A4F'; g.fillRect(0, 0, 512, 192); g.strokeStyle = '#F5B301'; g.lineWidth = 10; g.strokeRect(12, 12, 488, 168); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 72px "Segoe UI",Roboto,Arial,sans-serif'; g.fillText('BATAS SUCI', 256, 98); g.font = '600 36px "Segoe UI",Roboto,Arial,sans-serif'; g.fillText('Lepas alas kaki di sini', 256, 150); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; papanM = new THREE.MeshLambertMaterial({ map: m }); }
    const o = new THREE.Group(); for (const x of [-0.42, 0.42]) kt(o, '#5d6b62', x, 0.42, 0, 0.04, 0.84, 0.04); kt(o, '#0b5a3b', 0, 0.68, 0, 1, 0.38, 0.035); for (const s of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.3675), papanM); m.position.set(0, 0.68, s ? -0.019 : 0.019); m.rotation.y = s; o.add(m); } return o;
  }
  function gambarBatas(P) {
    for (const [x0, z0, x1, z1] of P.batas.garis) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2.5)); for (let i = 0; i < n; i++) { const a = kePeta(P.g, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n), b = kePeta(P.g, x0 + (x1 - x0) * (i + 1) / n, z0 + (z1 - z0) * (i + 1) / n), o = new THREE.Group(), l = Math.hypot(b.x - a.x, b.z - a.z) + 0.02, x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; for (const [d, c, t] of [[0, '#0E7A4F', 0.2], [0.13, '#F5B301', 0.06], [-0.13, '#F5B301', 0.06]]) kt(o, c, 0, 0, d, l, 0.02, t).castShadow = false; o.position.set(x, Math.max(S.tinggi(x, z, 0) || 0, S.tinggi(a.x, a.z, 0) || 0) + 0.12, z); o.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); garis.add(o); } }
    for (const [x, z, a] of [[3.95, 13.6, 0], [12.4, 5.15, Math.PI / 2], [-12.4, 5.15, -Math.PI / 2]]) { const p = kePeta(P.g, x, z), o = papanBatas(); o.position.set(p.x, S.tinggi(p.x, p.z, 0) || 0, p.z); o.rotation.y = a - rotG(P.g); garis.add(o); }
  }
  /** Titik denah itu di dalam Batas Suci, dan titik terdekat di tepinya; sama dengan server/src/masjid.js. */
  const RUMAH = [[-10, 10, -8.8, 11.2], [-2.2, 2.2, -11.2, -8.8]], didalamBatas = (P, x, z) => [...P.batas.kotak, ...RUMAH].some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  function tepiBatas(P, x, z, keluar = 0.45) {
    let h = null; for (const [x0, z0, x1, z1] of P.batas.garis) { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), t = Math.min(1, Math.max(0, ((x - x0) * dx + (z - z0) * dz) / (l * l))), px = x0 + dx * t, pz = z0 + dz * t, j = Math.hypot(x - px, z - pz); if (h && h.j <= j) continue; let nx = dz / l, nz = -dx / l; if (didalamBatas(P, px + nx * 0.05, pz + nz * 0.05)) { nx = -nx; nz = -nz; } h = { x: px + nx * keluar, z: pz + nz * keluar, j, nx, nz }; }
    return h;
  }
  /** Batas Suci berhalaman yang paling dekat dengan titik peta: { P, dalam, j }. */
  function batasDi(x, z) { for (const P of gedung.values()) { if (!P.batas || !bangunan(P.g)) continue; const q = keDenah(P.g, x, z); if (Math.abs(q.x) > 24 || Math.abs(q.z) > 27) continue; return { P, dalam: didalamBatas(P, q.x, q.z), j: tepiBatas(P, q.x, q.z).j }; } return null; }
  function gambarGaris() { garis.clear(); for (const g of gedung.values()) if (g.batas) gambarBatas(g); else if (g.alas && S.pintuSemua) for (const p of S.pintuSemua(g.g)) { const o = new THREE.Group(), y = (S.tinggi(p.x - p.nx * 0.2, p.z - p.nz * 0.2, 0) || 0) + 0.045; for (const [d, c, t] of [[0, '#0E7A4F', 0.12], [0.09, '#F5B301', 0.03]]) { const m = kt(o, c, 0, y, d + 0.2, p.w, 0.012, t); m.castShadow = false; } o.position.set(p.x, 0, p.z); o.rotation.y = Math.atan2(p.nx, p.nz); garis.add(o); } }
  let bayang = null, bayangRupa = null, putar = 0;
  function gambarBayang(b) {
    const mau = b && (b.jenis === 'pindah' || b.jenis === 'sajadah') ? b.id : null; if (mau !== bayangRupa) { if (bayang) G.remove(bayang); bayang = mau ? (b.aset ? kotakBayang(b) : buat(b, 0.42)) : null; bayangRupa = mau; if (bayang) { bayang.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); } }); G.add(bayang); } }
    if (!bayang) return null; if (bertikar(b)) return bayangTikar(b); if (b.jenis === 'sajadah') return bayangGulungan(b);
    const g = b.g, P = gedung.get(g), s = aturan.garis || 0.5, m = 0.95, q = keDenah(g, player.x + Math.sin(player.dir) * m, player.z + Math.cos(player.dir) * m), x = Math.round(q.x / s) * s, z = Math.round(q.z / s) * s, p = kePeta(g, x, z), A = P.area[b.area];
    let boleh = dalam(A.kotak, { x, z }) && !A.kosong.some(k => dalam(k, { x, z }));
    if (boleh) for (const o of benda.values()) if (o.jenis === b.jenis && !bertikar(o) && o.g === g && o !== b && !pegang.has(o.id)) { const u = keDenah(g, o.x, o.z); if (Math.hypot(u.x - x, u.z - z) < aturan.rapat) boleh = false; }
    if (boleh && kait.orang) for (const o of kait.orang.values()) if (!o.p?.bot && Math.hypot(o.x - p.x, o.z - p.z) < 0.45) boleh = false;
    const h = Math.round((player.dir + Math.PI + putar + (bangunan(g).rot || 0) * DEG) / (Math.PI / 4)) * (Math.PI / 4) - (bangunan(g).rot || 0) * DEG;
    bayang.position.set(p.x, S.tinggi(p.x, p.z, 0) || 0, p.z); bayang.rotation.y = h; bayang.traverse(o => { if (o.isMesh) o.material.color.set(boleh ? '#2fbf6b' : '#e04a3f'); });
    return { x: p.x, z: p.z, h, boleh };
  }
  /** Bayangan gulungan: searah gulungan yang dibawa, merapat ke gulungan lain atau naik ke atasnya. Tempatnya dihitung web/gulungan.js, sama dengan server. */
  let cari = null;
  function bayangGulungan(b) {
    const t = performance.now(), g = b.g, R = rotG(g);
    if (!cari || cari.b !== b || t - cari.t > 80) {
      const x0 = player.x + Math.sin(player.dir) * 0.8, z0 = player.z + Math.cos(player.dir) * 0.8, P = gedung.get(g), A0 = P.area[b.area], A = { ...A0, kotak: A0.kotak.map((v, i) => v + (i % 2 ? 0.4 : -0.4)) }, k = { ...b, w: 2 * GL.R, d: SJ }, lain = lainnya(b).filter(bertikar);
      const orang = [player, ...(kait.orang ? [...kait.orang.values()].filter(o => !o.p?.bot) : [])].filter(o => Math.hypot(o.x - x0, o.z - z0) < 4).map(o => ({ ...keDenah(g, o.x, o.z), a: 0, w: 0.4, d: 0.4 })), q = { ...keDenah(g, x0, z0), a: player.dir + Math.PI / 2 + putar + R };
      const h = GL.tempat(q, denahGulungan(g, b), n => bolehDitaruh(k, n, lain, A) && !orang.some(o => bertindih(n, o)), bertindih), p = h ? kePeta(g, h.x, h.z) : { x: x0, z: z0 }; cari = { b, t, x: p.x, z: p.z, y: h ? h.y : 0, h: (h ? h.a : q.a) - R, boleh: !!h };
    }
    const c = cari; bayang.position.set(c.x, (S.tinggi(c.x, c.z, 0) || 0) + c.y, c.z); bayang.rotation.y = c.h; bayang.traverse(o => { if (o.isMesh) o.material.color.set(c.boleh ? '#2fbf6b' : '#e04a3f'); }); return { x: c.x, z: c.z, h: c.h, boleh: c.boleh };
  }
  const kotakBayang = b => { const g = new THREE.Group(); if (b.tangga) { kt(g, '#2fbf6b', 0, 1.7, 0, b.w, 3.4, 0.08, 0.42).rotation.x = -0.26; panjangkan(g, true); g.getObjectByName('panjang').traverse(m => { if (m.isMesh) m.material = W('#2fbf6b', 0.42); }); return g; } kt(g, '#2fbf6b', 0, 0.42, 0, b.w, 0.84, b.d, 0.42); return g; };
  /** Bayangan kursi, meja, dan satir: melompat per 25 cm dan 45 derajat, hijau bila boleh ditaruh. */
  function bayangTikar(b) {
    const m = 0.42 + b.d / 2 + (putar % Math.PI ? Math.max(0, b.w - b.d) / 2 : 0), r = b.aset ? 0 : rotG(b.g), x0 = player.x + Math.sin(player.dir) * m, z0 = player.z + Math.cos(player.dir) * m, per = v => Math.round(v * 4) / 4, a = Math.round((player.dir + Math.PI + putar + r) / (Math.PI / 4)) * (Math.PI / 4);
    const d = b.aset ? { x: x0, z: z0 } : keDenah(b.g, x0, z0), q = { x: per(d.x), z: per(d.z), a, w: b.w, d: b.d }, s = b.tangga && gedung.has('masjid') && bangunan('masjid') && TG.sandar(...Object.values(keDenah('masjid', x0, z0))), ps = s && kePeta('masjid', s.x, s.z); if (ps) { q.x = ps.x; q.z = ps.z; q.a = s.a - rotG('masjid'); } const p = b.aset ? q : kePeta(b.g, q.x, q.z), av = q.a; let boleh = (S.tingkat || 0) === (b.lt || 0) && bolehDitaruh(b, q);
    if (boleh && kait.orang) for (const o of kait.orang.values()) if (!o.p?.bot && (o.l || 0) === (b.lt || 0) && Math.hypot(o.x - p.x, o.z - p.z) < 6 && bertindih({ x: p.x, z: p.z, a: a - r, w: b.w, d: b.d }, { x: o.x, z: o.z, a: 0, w: 0.4, d: 0.4 })) boleh = false;
    bayang.position.set(p.x, S.tinggi(p.x, p.z, b.lt || 0) || 0, p.z); bayang.rotation.y = av - r; if (b.tangga) panjangkan(bayang, !!s); bayang.traverse(o => { if (o.isMesh) o.material.color.set(boleh ? '#2fbf6b' : '#e04a3f'); }); return { x: p.x, z: p.z, h: av - r, boleh };
  }
  // Sandal di depan pintu, satu pasang untuk tiap pemain yang sedang tanpa alas kaki di gedung itu
  const sandal = new Map();
  function gambarSandal() {
    const ada = new Set();
    for (const [id, g] of alas) {
      const t = me && id === me.id ? S.charObj : kait.orang?.get(id); if (!t || !bangunan(gedungAlas(g))) continue; ada.add(id); if (sandal.get(id)?.g === g) continue;
      hapusSandal(id); const p = titikRak(g, id), o = new THREE.Group(), c = ['#2a5d8a', '#8f3a3f', '#3a3a3a', '#2f7d4f', '#a9783a', '#6b4a7a'][id % 6];
      for (const s of [-1, 1]) { kt(o, '#2b2b2b', s * 0.065, 0.012, 0, 0.09, 0.024, 0.25); kt(o, c, s * 0.065, 0.028, 0, 0.082, 0.012, 0.24); kt(o, c, s * 0.065, 0.055, 0.03, 0.094, 0.03, 0.045); }
      o.position.set(p.x, (S.tinggi(p.x, p.z, 0) || 0) + (titikAlas(g) ? 0.1 : 0), p.z); o.rotation.y = p.a; G.add(o); sandal.set(id, { g, o });
    }
    for (const id of [...sandal.keys()]) if (!ada.has(id)) hapusSandal(id);
  }
  function hapusSandal(id) { const s = sandal.get(id); if (s) { G.remove(s.o); sandal.delete(id); } }
  const gedungAlas = a => (a ? a.split(/[#@]/)[0] : null), titikAlas = a => { const n = /@(-?[\d.]+),(-?[\d.]+)$/.exec(a || ''); return n ? { x: +n[1], z: +n[2] } : null; };
  /** Tempat sandal: berderet di samping pintu yang dilewati pemain itu, bergeser menurut nomor pemain. */
  function titikRak(a, id) {
    const k = titikAlas(a), P1 = k && gedung.get(gedungAlas(a)); if (k) { if (!P1?.batas) return { ...k, a: 0 }; const q = keDenah(P1.g, k.x, k.z), t = tepiBatas(P1, q.x, q.z), u = ((id % 5) - 2) * 0.3, p = kePeta(P1.g, t.x - t.nz * u, t.z + t.nx * u), v = kePeta(P1.g, t.x + t.nx, t.z + t.nz), o = kePeta(P1.g, t.x, t.z); return { x: p.x, z: p.z, a: Math.atan2(v.x - o.x, v.z - o.z) }; }   // berderet di luar garisnya
    const g = gedungAlas(a), D = S.pintuSemua ? S.pintuSemua(g) : [], p = D[Number(a.split('#')[1]) || 0] || D[0] || { x: bangunan(g).x, z: bangunan(g).z, nx: 0, nz: 1, w: 1 }, n = id % 12, u = (n % 2 ? 1 : -1) * (p.w / 2 + 0.35 + Math.floor(n / 2) * 0.32), j = 0.45; return { x: p.x + p.nx * j - p.nz * u, z: p.z + p.nz * j + p.nx * u, a: Math.atan2(p.nx, p.nz) }; }

  // ---------- layar ----------
  const baris = el('div'); baris.id = 'pk-tugas'; baris.hidden = true; const tirai = el('div'); tirai.id = 'pk-tirai';
  const xp = el('div'); xp.id = 'pk-xp'; const bIzin = el('button', { type: 'button' }); bIzin.id = 'pk-izin'; bIzin.className = 'gold'; bIzin.hidden = true;
  document.body.append(baris, tirai, xp, bIzin); for (const ev of ['pointerdown', 'touchstart']) bIzin.addEventListener(ev, x => x.stopPropagation(), { passive: true });
  const hud = document.getElementById('hud'), bar = el('div'); bar.id = 'pk-bar'; bar.title = 'Tenaga, Kenyang, dan Kerapian'; const STAT = [['tenaga', 'Tenaga', '#F5B301'], ['kenyang', 'Kenyang', '#e0702f'], ['rapi', 'Kerapian', '#2f8fd0']];
  bar.append(...STAT.map(([k, n, c]) => { const s = document.createElement('span'), i = document.createElement('i'); i.style.background = c; i.dataset.k = k; s.title = n; s.append(i); return s; })); if (hud) { hud.append(bar); bar.hidden = true; }
  const menu = document.getElementById('menu'), bTas = el('button', { text: 'Tas dan Status' }); bTas.id = 'b-tas'; bTas.type = 'button'; bTas.hidden = true; if (menu) menu.insertBefore(bTas, document.getElementById('b-view')); const bGiat = el('button', { text: 'Kegiatan' }); bGiat.id = 'b-kegiatan'; bGiat.type = 'button'; bGiat.hidden = true; if (menu) menu.insertBefore(bGiat, bTas); const bGuru = el('button', { type: 'button', text: 'Izin Motor' }); bGuru.id = 'b-izin'; bGuru.hidden = true; if (menu) menu.insertBefore(bGuru, document.getElementById('b-view'));
  const T = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };

  let panel = null, xpT = 0;
  /** Hadiah tampil sebentar di atas layar, dengan garis menuju Tingkat berikutnya yang bertambah pelan. */
  function tampilHadiah(m) {
    const t = status?.tingkat, dapat = [m.xp && `+${m.xp} XP`, m.koin && `+${m.koin} Koin`].filter(Boolean).join(' · '); xp.textContent = '';
    xp.append(T('b', m.naik ? `Naik ke Tingkat ${m.naik.no}, ${m.naik.gelar}!` : m.nama), T('span', m.catatan || dapat || 'Batas hadiah hari ini sudah tercapai'));
    if (t && !m.catatan) { const d = T('div'), i = T('i'), pct = v => (t.naik ? Math.min(100, Math.max(0, (v - t.dari) / (t.naik - t.dari) * 100)) : 100) + '%'; i.style.width = pct(status.xp); d.append(i); xp.append(d); setTimeout(() => { if (status) { const u = status.tingkat; i.style.width = (u.naik ? Math.min(100, (status.xp - u.dari) / (u.naik - u.dari) * 100) : 100) + '%'; } }, 350); }
    xp.classList.add('on'); clearTimeout(xpT); xpT = setTimeout(() => xp.classList.remove('on'), m.naik ? 5200 : 3400);
  }

  // ---------- izin motor ----------
  const jam = ms => new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.'), sisaMenit = ms => Math.max(1, Math.ceil((ms - Date.now()) / 60000));
  /** Santri: memilih keperluan, lalu menunggu jawaban guru. */
  function mintaIzin() {
    const w = T('div'), i = status?.izin;
    if (i && i.status === 'menunggu') { w.append(T('p', 'Permintaanmu sudah terkirim. Motor bisa dipakai setelah Asatidz atau Mudir mengizinkan.')); const b = T('button', 'Batalkan permintaan'); b.type = 'button'; b.onclick = () => { kirim('izin-batal'); S.closeModal(); }; w.append(b); return openModal('Izin menunggu jawaban guru', w); }
    w.append(T('p', 'Santri wajib mendapat izin guru sebelum memakai motor. Pilih keperluanmu:', 'pk-kecil')); const d = T('div'); d.style.cssText = 'display:grid;gap:8px';
    (aturan.keperluan || []).forEach((n, k) => { const b = T('button', n); b.type = 'button'; b.onclick = () => { kirim('izin', { k }); S.closeModal(); }; d.append(b); }); w.append(d); openModal('Minta izin motor', w);
  }
  /** Asatidz dan Mudir: menjawab permintaan, dan mencabut izin yang masih berlaku. */
  let panelIzin = null;
  function isiIzin() {
    if (!panelIzin) return; panelIzin.textContent = ''; if (!izinGuru.length) panelIzin.append(T('p', 'Belum ada permintaan izin hari ini.'));
    for (const i of izinGuru) {
      const k = T('div', null, 'iz'), d = T('div'), tb = (t, f, c) => { const b = T('button', t, c); b.type = 'button'; b.onclick = f; d.append(b); }; k.append(T('b', i.nama), T('small', `${i.alasan} · Dunia ${i.dunia === 'P' ? 'Putri' : 'Putra'} · pukul ${jam(i.at)}${i.status === 'setuju' ? ` · diizinkan ${i.oleh || 'guru'} sampai ${jam(i.sampai)}` : ''}`));
      if (i.status === 'menunggu') { for (const m of aturan.izin || [15]) tb(`Izinkan ${m} menit`, () => kirim('izin-jawab', { no: i.no, setuju: true, menit: m }), 'pri'); tb('Belum diizinkan', () => kirim('izin-jawab', { no: i.no, setuju: false })); } else tb('Cabut izin', () => kirim('izin-cabut', { no: i.no }));
      k.append(d); panelIzin.append(k);
    }
  }
  function bukaIzin() { panelIzin = T('div'); isiIzin(); openModal('Izin memakai motor', panelIzin); }
  bGuru.onclick = bIzin.onclick = bukaIzin;
  function gambarIzin(baru) { const n = izinGuru.filter(i => i.status === 'menunggu').length; bGuru.hidden = false; bGuru.textContent = n ? `Izin Motor (${n})` : 'Izin Motor'; bIzin.hidden = !n; bIzin.textContent = `${n} santri minta izin motor`; if (baru) toast('Ada santri yang meminta izin memakai motor.'); if (panelIzin && panelIzin.isConnected && !document.getElementById('modal').hidden) isiIzin(); }

  function bukaTas() {
    if (!status) return; panel = document.createElement('div'); isiTas(); openModal('Tas dan Status', panel);
  }
  function isiTas() {
    if (!panel) return; const s = status, t = s.tingkat; panel.textContent = '';
    const naik = T('div', null, 'pk-naik'), ni = T('i'); ni.style.width = (t.naik ? (s.xp - t.dari) / (t.naik - t.dari) * 100 : 100) + '%'; naik.append(ni);
    panel.append(T('div', `Tingkat ${t.no} · ${t.gelar}`, 'pk-besar'), naik, T('p', `${s.xp} XP${t.naik ? `, ${t.naik - s.xp} XP lagi menuju Tingkat ${t.no + 1}` : ''} · ${s.koin} Koin`, 'pk-kecil'));
    if (s.izin) panel.append(T('p', { belum: 'Izin motor: belum ada. Minta ke guru di dekat motor.', menunggu: 'Izin motor: menunggu jawaban guru.', setuju: `Izin motor: berlaku sampai ${s.izin.sampai ? jam(s.izin.sampai) : ''}.`, tolak: 'Izin motor: belum diizinkan guru.', cabut: 'Izin motor: dicabut guru.', habis: 'Izin motor: waktunya sudah habis.', batal: 'Izin motor: permintaannya kamu batalkan.' }[s.izin.status] || '', 'pk-kecil'));
    for (const [k, n, c] of STAT) { const d = T('div', null, 'pk-baris'), b = T('span'), i = T('i'); i.style.cssText = `width:${s[k]}%;background:${c}`; b.append(i); d.append(T('b', n), b, T('small', s[k])); panel.append(d); }
    panel.append(T('b', `Tas (${s.tas.length} dari ${aturan.tas || 12})`)); const g = T('div', null, 'pk-tas');
    for (let i = 0; i < (aturan.tas || 12); i++) { const b = s.tas[i], e = T('button', b ? b.nama : 'Kosong'); e.type = 'button'; e.disabled = !b; if (b) e.onclick = () => pilihBarang(i, b); g.append(e); } panel.append(g);
    panel.append(T('p', `Hari ini: ${s.xpHari} dari ${aturan.xpHari} XP, ${s.koinHari} dari ${aturan.koinHari} Koin, ${s.sapu} dari ${aturan.sapu} ruangan disapu, makan ${s.makan} dari 3 kali.`, 'pk-kecil'));
    panel.append(T('p', s.tutup === 'malam' ? 'Hadiah berhenti selama istirahat malam, sampai pukul 04.00.' : s.tutup === 'sekolah' ? 'Hadiah kerja pondok berhenti selama jam sekolah. Belajar tetap terbuka.' : 'Koin hanya untuk di dalam game dan tidak bisa dibeli.', 'pk-kecil'));
  }
  function pilihBarang(i, b) { panel.textContent = ''; const pakai = T('button', b.pakai, 'pri'), buang = T('button', 'Keluarkan dari Tas'), batal = T('button', 'Kembali'); const d = T('div'); d.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'; for (const e of [pakai, buang, batal]) e.type = 'button'; pakai.onclick = () => kirim('tas', { i }); buang.onclick = () => kirim('tas', { i, buang: 1 }); batal.onclick = isiTas; d.append(pakai, buang, batal); panel.append(T('div', b.nama, 'pk-besar'), d); }
  bTas.onclick = bukaTas; if (hud) hud.addEventListener('click', bukaTas);
  function gambarStatus() { if (!status) return; bar.hidden = false; bTas.hidden = false; bGiat.hidden = tamu(); hud?.classList.add('pk'); for (const i of bar.querySelectorAll('i')) { i.style.width = status[i.dataset.k] + '%'; i.style.opacity = status[i.dataset.k] < aturan.rendah ? 0.55 : 1; } if (panel && panel.isConnected && !document.getElementById('modal').hidden) isiTas(); }

  // ---------- aksi yang mungkin sekarang ----------
  const jarak = p => Math.hypot(p.x - player.x, p.z - player.z), DEKAT = () => aturan.jarak || 1.5;
  /** Jarak ke tepi benda, sama dengan hitungan server. */
  const jarakBenda = b => { if (b.jenis === 'motor') { const dx = player.x - b.x, dz = player.z - b.z, s = Math.sin(b.a), c = Math.cos(b.a), u = Math.max(-0.7, Math.min(0.7, dx * s + dz * c)); return Math.max(0, Math.hypot(dx - s * u, dz - c * u) - 0.25); } const kk = b.jenis === 'sajadah' ? [b.s === 'gelar' ? b.p / 2 : GL.R, SJ / 2, -b.a] : b.w ? [b.w / 2, b.d / 2, -b.a] : b.induk && b.kotak ? [b.kotak[0], b.kotak[1], -b.a] : b.kotak; if (!kk) return Math.max(0, jarak(b) - (b.r || 0)); const [w, d, r] = kk, dx = player.x - b.x, dz = player.z - b.z, c = Math.cos(r), s = Math.sin(r); return Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - w), Math.max(0, Math.abs(-dx * s + dz * c) - d)); };
  const bolehKhusus = b => !b.khusus || me.role === 'mudir' || (b.khusus === 'ustadz' && me.role === 'asatidz');
  let sasaran = null;   // tujuan yang diberi cincin emas
  const tamu = () => !!me && !me.can.includes('main');
  /** Bangkunya masih di depan komputernya; komputer dan mejanya sendiri tidak pernah berpindah. */
  const diKomputer = b => { const p = b.asal && kePeta(b.g, ...b.asal); return !p || Math.hypot(p.x - b.x, p.z - b.z) < 0.6; };
  /** Daftar aksi: yang pertama untuk Tombol Aksi. `samping` tampil sebagai tombol kecil di atasnya; pilihan setara membuka daftar pendek. */
  function pilihan() {
    sasaran = null; const h = punyaku(); if (!me || !status || sampai > performance.now() || S.mode !== 'follow' || kait.panjat) return null;
    if (S.tingkat === 3) { // di atas atap: turun lewat ujung tangga
      let d = null, jd = 1e9; for (const b of benda.values()) { const T = b.tangga && sandaran(b); if (!T) continue; const p = kePeta('masjid', T.atas.x, T.atas.z), j = jarak(p); if (j < jd) { jd = j; d = p; } } sasaran = d && { ...d, lt: 3 };
      return d && jd < DEKAT() + 0.4 ? { satu: ['Turun lewat tangga', () => kirim('turunatap')], pakai: 1 } : { samping: [], ket: 'Turunnya lewat tangga.', pakai: 1 };
    }
    if (h && h.jenis === 'duduk') return { satu: ['Berdiri', () => kirim('selesai')], pakai: 1, samping: h.layar && diKomputer(h) ? [[nyala.has(h.id) ? 'Matikan komputer' : 'Nyalakan komputer', () => kirim('komputer')]] : [] };
    const pose = sikapku(); if (salat) return { satu: [salat.i + 1 < salat.n ? 'Lanjut' : 'Selesai', lanjutSalat], samping: [[otomatis ? 'Tanpa otomatis' : 'Otomatis', () => { otomatis = !otomatis; salatAt = performance.now(); segera(); }], ['Berhenti', () => kirim('berdiri')]], pakai: 1 };
    if (h && h.jenis === 'mushaf') return pose === 'mengaji' ? { satu: ['Baca lagi', bukaMushaf], samping: [['Berdiri', () => kirim('berdiri')], ['Kembalikan', () => kirim('letakkan')]], pakai: 1 } : { satu: S.didalam === h.g ? ['Duduk dan baca', () => { bukaNanti = performance.now(); kirim('baca'); }] : null, samping: simpanQuran(h), pakai: 1 };
    if (h && h.jenis === 'toa') { sasaran = h; return { satu: ['Matikan TOA', () => kirim('letakkan')], pakai: 1 }; }
    if (pose && !h) return { satu: ['Berdiri', () => kirim('berdiri')], samping: tikarku() ? [['Latihan salat', () => bukaSalat(tikarku())]] : [], pakai: 1 };
    if (h && (h.jenis === 'pindah' || h.jenis === 'sajadah')) { const p = gambarBayang(h); return { satu: ['Taruh', () => { const q = gambarBayang(h); if (q) kirim('taruh', { x: q.x, z: q.z, h: q.h }); }], samping: [...(h.jenis === 'sajadah' ? [['Gelar di sini', () => kirim('gelar', { b: h.id })]] : []), ['Putar', () => { putar += Math.PI / 4; cari = null; }], ['Batal', () => kirim('letakkan')]], redup: p && !p.boleh, pakai: 1 }; }
    if (h && h.alat) {
      const kata = h.alat === 'pel' ? 'pel' : 'sapu', Kata = h.alat === 'pel' ? 'Pel' : 'Sapu', samping = [[`Kembalikan ${kata}`, () => kirim('letakkan')]], g = gedung.get(h.g), q = keDenah(h.g, player.x, player.z);
      if (!tugas) { const r = Object.entries(g.ruang).find(([, r]) => dalam(r.kotak, q)); return { satu: r && S.didalam === h.g ? [`${Kata} ${r[1].nama}`, () => kirim('mulai', { ruang: r[0] })] : null, samping, pakai: 1 }; }
      if (tugas.langkah === 'sapu') { let j = 1e9, i = -1; tugas.titik.forEach((p, k) => { if (!p.ok && jarak(p) < j) { j = jarak(p); i = k; } }); sasaran = tugas.titik[i]; return { satu: j < DEKAT() ? [Kata, () => { ayun = 1; kirim('usap', { i }); }] : null, samping, pakai: 1 }; }
      if (tugas.langkah === 'buang') { const t = [...benda.values()].find(b => b.jenis === 'tong' && b.g === h.g); sasaran = t; return { satu: t && jarak(t) < DEKAT() ? ['Buang sampah', () => kirim('buang', { b: t.id })] : null, samping, pakai: 1 }; }
      sasaran = h; return { satu: jarak(h) < DEKAT() + 0.3 ? [`Kembalikan ${kata}`, () => kirim('kembali')] : null, pakai: 1 };
    }
    if (h && h.jenis === 'motor') return { satu: ['Turun', () => { kirim('turun', { h: player.dir }); }], pakai: 1 };
    const kg = giatDekat(); if (kg) return kg;
    // Benda terdekat menjadi tombol utama, dan yang kedua (misalnya bangku di sebelah meja) menjadi pilihan kecil.
    const L = []; for (const o of benda.values()) { if (o.jenis === 'tong' || tertindih(o) || (o.lt || 0) !== (S.tingkat || 0) || pegang.has(o.id) || (tamu() && o.jenis !== 'duduk') || !bolehKhusus(o) || !setempat(o) || (o.induk && pegang.has(o.induk)) || (o.meja && pegang.has(o.meja)) || (o.perabot && berkursi.has(o.id)) || (o.jenis === 'toa' && !kait.toa?.())) continue; const n = jarakBenda(o) + (o.jenis === 'guna' ? 0.25 : o.jenis === 'sajadah' && o.s === 'gelar' ? 0.95 : 0); if (n < DEKAT()) L.push([n, o]); }
    if (!L.length) return null; if (pilih && performance.now() - pilih.t > 6000) pilih = null; L.sort((a, b) => (pilih ? (b[1].id === pilih.id) - (a[1].id === pilih.id) : 0) || a[0] - b[0]); const buka = pilih && L[0][1].id === pilih.id, b = L[0][1], u = tawaran(b), dua = L.find(([, o]) => o !== b && o.nama !== b.nama), v0 = dua && tawaran(dua[1]), v = v0 && !(v0.satu && u.satu && v0.satu[0] === u.satu[0]) && (v0.satu || v0.daftar) ? v0 : null;
    if (buka) return { ...u, buka: true, tutup() { pilih = null; segera(); } };
    return v ? { ...u, samping: [...(u.samping || []), v.satu || [v.nama || dua[1].nama, () => { pilih = { id: dua[1].id, t: performance.now() }; segera(); }]] } : u;
  }
  let pilih = null;
  /** Pilihan menyimpan Al-Qur'an: di lemari kitab atau di meja kecil bila sedang di dekatnya, atau kembali ke tempat semula. */
  function simpanQuran(h) {
    const L = [], meja = [...benda.values()].find(b => b.perabot && b.rupa === 'mejaKecil' && b.g === h.g), rak = kePeta(h.g, -1.42, -9.36);
    if (Math.hypot(rak.x - player.x, rak.z - player.z) < DEKAT() + 0.5) L.push(['Simpan di lemari', () => kirim('simpanquran', { ke: 'rak' })]); if (meja && !pegang.has(meja.id) && jarakBenda(meja) < DEKAT()) L.push(['Taruh di meja', () => kirim('simpanquran', { ke: 'meja' })]);
    return L.length ? L : [['Kembalikan', () => kirim('letakkan')]];
  }
  /** Gulungan yang masih ditindih gulungan lain: yang di atasnya diambil dulu. */
  const tertindih = b => b.jenis === 'sajadah' && b.s === 'gulung' && GL.tertindih(b, semuaGulungan(b.g, b));
  /** Perabot yang punya tempat duduk: tombolnya ikut di tombol Duduk. */
  const berkursi = new Set();
  const GUNA = k => (aturan.guna && aturan.guna[k]) || k;
  /** Yang bisa dilakukan dengan satu benda. */
  function tawaran(b) {
    const k = b.id, nama = b.nama.toLowerCase(), guna = (b.guna || []).map(n => [GUNA(n), () => kerjakan(b, 'guna', n)]), daftar = (n, d, ket) => (d.length > 1 ? { daftar: d, nama: n, kunci: k, ket } : { satu: d[0] });
    const angkat = p => () => { putar = 0; kirim('angkat', { b: p.id }); }, kataAngkat = p => (p.nama.length > 9 ? 'Pindahkan' : (p.w ? 'Pindahkan ' : 'Angkat ') + p.nama.toLowerCase()), rapi = p => (rapikan && !p.aset ? [['Rapikan ruangan', () => kirim('rapikan', p.area ? { area: p.area } : { g: p.g })]] : []);
    if (b.jenis === 'duduk') { const p = b.induk && !tamu() && benda.get(b.induk); return { satu: ['Duduk', () => { asal = { x: player.x, z: player.z }; kirim('duduk', { b: k }); }], samping: p && ![...pegang.keys()].some(x => benda.get(x)?.induk === p.id) ? [[kataAngkat(p), angkat(p)]] : [] }; }
    if (b.jenis === 'kipas') { const v = nyala.has(k); return { satu: [v ? 'Matikan kipas' : 'Nyalakan kipas', () => kirim('kipas', { b: k })], samping: [[v ? 'Matikan semua kipas' : 'Nyalakan semua kipas', () => kirim('kipas', { b: k, semua: true })]] }; }
    if (b.jenis === 'mushaf') return { satu: ["Ambil Al-Qur'an", () => kerjakan(b, 'mushaf')] };
    if (b.jenis === 'toa') return { satu: ['Pakai TOA', () => kait.toa()(() => kirim('toa', { b: k }))] };
    if (b.jenis === 'sajadah') return b.s === 'gulung' ? daftar('Sajadah', [['Gelar sajadah', () => kirim('gelar', { b: k })], ['Angkat gulungan', angkat(b)], ...(rapikan ? [['Gelar semua sajadah', () => kirim('gelarsemua', { b: k })]] : []), ...rapi(b)]) : daftar('Sajadah', [['Latihan salat', () => bukaSalat(b)], ['Duduk bersila', () => keTikar(b, () => kirim('sila', { b: k }))], ['Gulung sajadah', () => kirim('gulung', { b: k })], ...guna, ...rapi(b)]);
    if (b.jenis === 'bawa') return { satu: [b.alat === 'pel' ? 'Ambil pel' : 'Ambil sapu', () => kirim('ambil', { b: k })] };
    if (b.jenis === 'air') return daftar('Air RO', [['Minum', () => kirim('minum', { b: k })], ['Isi botol ke Tas', () => kirim('isi', { b: k })]]);
    if (b.jenis === 'makan') return { satu: ['Makan gratis', () => kirim('makan', { b: k })] };
    if (b.jenis === 'jajan') return { satu: ['Beli jajan', () => kirim('beli', { b: k })], judul: `Gorengan, ${aturan.jajan} Koin` };
    if (b.jenis === 'mandi') return daftar('Kamar mandi', [['Mandi', () => kirim('mandi', { b: k })], ...guna]);
    if (b.jenis === 'motor') { const i = status.izin; if (caraMotor === 'izin' && !(i && i.status === 'setuju' && i.sampai > Date.now())) return i && i.status === 'menunggu' ? { satu: ['Izin menunggu', mintaIzin], redup: true } : { satu: ['Minta izin motor', mintaIzin] }; return caraMotor ? { satu: ['Naik motor', () => kirim('naik', { b: k })] } : {}; }
    if (b.jenis === 'guna') return daftar(b.nama, guna);
    if (b.tangga) return daftar('Tangga', [sandaran(b) ? ['Naik ke atap', () => kirim('panjat', { b: k })] : ['Sandarkan ke atap masjid', () => kirim('sandarkan', { b: k })], ['Pindahkan tangga', angkat(b)]]);
    if (b.jenis === 'pindah') { const d = [[kataAngkat(b), angkat(b)], ...guna, ...rapi(b)]; return daftar(b.nama, d, oleh.get(k) && `Terakhir dipindah: ${oleh.get(k)}`); }
    return {};
  }
  // ---------- masjid: Al-Qur'an, duduk bersila, dan latihan salat ----------
  let otomatis = false, salatAt = 0, bukaNanti = 0;
  const bukaMushaf = () => { if (kait.mushaf) kait.mushaf.buka(n => kirim('halaman', { n })); else toast("Al-Qur'an belum bisa dibuka."); };
  const lanjutSalat = () => { if (performance.now() - salatAt < 750) return; salatAt = performance.now(); kirim('salat-lanjut'); };
  const tikarku = () => { for (const b of benda.values()) if (b.jenis === 'sajadah' && b.s === 'gelar' && b.g === S.didalam && !pegang.has(b.id) && jarakBenda(b) < 0.3) return b; return null; };
  const arahKiblat = g => { const a = kePeta(g, 0, 0), b = kePeta(g, 0, -1); return Math.atan2(b.x - a.x, b.z - a.z); };
  /** Berjalan ke tempat berdiri di atas sajadah itu, menghadap kiblat, lalu memulai. */
  function keTikar(b, lalu) { if (siap || kait.sibuk) return; const q = keDenah(b.g, player.x, player.z), c = keDenah(b.g, b.x, b.z), m = b.p / 2 - 0.45, saf = c.z + (q.z < c.z ? -SJ / 4 : SJ / 4), x = kePeta(b.g, Math.max(c.x - m, Math.min(c.x + m, q.x)), Math.max(saf + 0.34, -7.5)); siap = { b, x, lalu, sampai: performance.now() + 2600 }; player.target = x; }
  function bukaSalat(b) {
    const w = T('div'), d = T('div'); d.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px'; w.append(T('p', 'Pilih salat yang mau dilatih. Tokohmu bergerak dari takbiratul ihram sampai salam, satu gerakan setiap kamu menekan Lanjut.', 'pk-kecil'));
    for (const [k, n] of aturan.salat || []) { const e = T('button', n); e.type = 'button'; e.dataset.salat = k; e.onclick = () => { S.closeModal(); otomatis = false; keTikar(b, () => kirim('salat', { b: b.id, k })); }; d.append(e); }
    w.append(d, T('p', `Ini latihan gerakan, bukan pengganti salat yang sebenarnya. XP diberikan untuk ${aturan.salatKali} latihan sehari, hari ini ${status.salat || 0}.`, 'pk-kecil')); w.lastChild.style.marginTop = '12px'; openModal('Latihan salat', w);
  }
  // Tombolnya digambar peta (satu tombol Aksi bersama pintu dan misi); di sini hanya isinya, dihitung sepuluh kali sedetik.
  let kini = null;
  function gambarAksi() { kini = pilihan(); }
  const segera = gambarAksi;
  kait.aksi(() => { const o = kini; if (!o || !me || (!o.satu && !o.daftar && !o.samping)) return null; return { urut: o.urut || (o.pakai ? 10 : 30), utama: o.satu, daftar: o.daftar, samping: o.samping, nama: o.nama, kunci: o.kunci, redup: o.redup, ket: o.ket, judul: o.judul, buka: o.buka, tutup: o.tutup }; });

  // ---------- kegiatan: dipilih di Menu, ditunjukkan jalannya, lalu dikerjakan dengan satu tekan ----------
  /** Kebutuhan sehari-hari dan menyapu ikut di daftar yang sama. `a` = tindakan di server, `jenis` = bendanya. */
  const UTAMA = [
    { k: '*sapu', grup: 'kerja', nama: 'Menyapu ruangan', jenis: 'bawa', alat: 'sapu', a: 'ambil', ket: () => `${status.sapu} dari ${aturan.sapu} ruangan hari ini`, habis: () => status.sapu >= aturan.sapu },
    { k: '*pel', grup: 'kerja', nama: 'Mengepel masjid', jenis: 'bawa', alat: 'pel', a: 'ambil', ket: () => `${status.sapu} dari ${aturan.sapu} ruangan hari ini`, habis: () => status.sapu >= aturan.sapu },
    { k: '*ngaji', grup: 'belajar', nama: "Mengaji Al-Qur'an", jenis: 'mushaf', a: 'mushaf', ket: () => `${status.ngaji || 0} dari ${aturan.ngajiKali} halaman hari ini`, habis: () => (status.ngaji || 0) >= aturan.ngajiKali },
    { k: '*salat', grup: 'belajar', nama: 'Latihan gerakan salat', jenis: 'sajadah', a: 'menu-salat', ket: () => `${status.salat || 0} dari ${aturan.salatKali} kali hari ini`, habis: () => (status.salat || 0) >= aturan.salatKali },
    { k: '*kipas', grup: 'diri', nama: 'Menyalakan kipas masjid', jenis: 'kipas', a: 'kipas', ket: () => 'Matikan lagi kalau masjid kosong' },
    { k: '*makan', grup: 'diri', nama: 'Makan gratis', jenis: 'makan', a: 'makan', ket: () => `${status.makan} dari 3 kali hari ini`, habis: () => status.makan >= 3 },
    { k: '*minum', grup: 'diri', nama: 'Minum air', jenis: 'air', a: 'minum', ket: () => 'Menambah Kenyang' }, { k: '*mandi', grup: 'diri', nama: 'Mandi', jenis: 'mandi', a: 'mandi', ket: () => 'Menambah Kerapian' }
  ];
  const JUDUL = { diri: 'Kebersihan dan kebutuhan diri', kerja: 'Kerja pondok', belajar: 'Belajar dan memeriksa' };
  let giat = null, mundur = null, arah = null, arahAt = 0;   // giat: { k, nama, a, b: id bendanya }; mundur: kegiatan yang dikembalikan bila server menolak
  const setempat = o => (o.aset ? !S.didalam : S.didalam === o.g || o.jenis === 'makan');
  const semuaKegiatan = () => [...UTAMA, ...(aturan.kegiatan || []).map(x => ({ ...x, nama: GUNA(x.k), a: 'guna' }))];
  /** Benda terdekat yang boleh dipakai pemain ini untuk satu kegiatan. Yang sedang dipakai orang lain dipilih terakhir. */
  function tempat(x) {
    let hasil = null, jd = Infinity;
    for (const b of benda.values()) {
      if (x.jenis ? b.jenis !== x.jenis || (x.alat && b.alat !== x.alat) || (x.k === '*salat' && b.s !== 'gelar') : !(b.guna || []).includes(x.k) || (b.jenis === 'sajadah' && b.s !== 'gelar')) continue; if (!bolehKhusus(b) || (!b.aset && !S.bolehKe(b.g))) continue;
      const j = jarak(b) + ((b.lt || 0) !== (S.tingkat || 0) ? 12 : 0) + (!setempat(b) ? 4 : 0) + (pegang.has(b.id) ? 400 : 0); if (j < jd) { jd = j; hasil = b; }
    }
    return hasil;
  }
  /** Nama tempat yang mudah dikenali: gedungnya, atau gedung terdekat untuk benda di halaman. */
  function dimana(b) {
    if (!b.aset) { const g = bangunan(b.g); return `${g ? g.name.split(' & ')[0] : ''}${b.lt ? ', lantai 2' : ''}`; }
    let n = null, jd = Infinity; for (const g of S.L.buildings) { if (!g.no || !g.name) continue; const j = Math.max(0, Math.abs(g.x - b.x) - g.w / 2) + Math.max(0, Math.abs(g.z - b.z) - g.d / 2); if (j < jd) { jd = j; n = g; } } return n ? 'dekat ' + n.name.split(' & ')[0] : 'halaman pondok';
  }
  const meter = b => Math.max(1, Math.round(jarak(b)));
  /** Hadiah kegiatan ini hari ini, dalam satu kalimat pendek. */
  function ketHadiah(x) {
    if (x.ket) return [x.ket(), !x.habis || !x.habis()]; if (!x.xp) return ['Tanpa XP, baik untuk dirimu', false]; const n = status.guna?.[x.k] || 0, isi = `+${x.xp} XP${x.koin ? `, +${x.koin} Koin` : ''}`;
    if (status.tutup) return [status.tutup === 'malam' ? 'Hadiah dibuka lagi pukul 04.00' : 'Hadiah dibuka lagi sesudah jam sekolah', false]; if (n >= x.kali) return ['Hadiah hari ini sudah diambil', false]; if ((status.xpKecil || 0) >= aturan.xpKecil) return ['XP kegiatan kecil hari ini sudah penuh', false];
    return [isi + (x.kali > 1 ? ` · ${n} dari ${x.kali} kali hari ini` : ' · sekali sehari'), true];
  }
  function barisKegiatan(x) {
    const d = T('div', null, 'kg-baris'), i = T('div'), [h, ada] = ketHadiah(x), kini = giat && giat.k === x.k, m = T('button', kini ? 'Berhenti' : 'Mulai', kini ? '' : 'pri'); if (kini) d.classList.add('kini');
    m.type = 'button'; m.dataset.k = x.k; m.onclick = () => { if (kini) { berhentiGiat(); isiKegiatan(); } else mulaiKegiatan(x.k); }; i.append(T('b', x.nama), T('small', `${x.b.nama}, ${dimana(x.b)} · ${meter(x.b)} m`), T('small', h, ada ? 'dapat' : '')); d.append(i, m); return d;
  }
  let panelGiat = null;
  function isiKegiatan() {
    if (!panelGiat) return; panelGiat.textContent = ''; const d = semuaKegiatan().map(x => ({ ...x, b: tempat(x) })).filter(x => x.b).map(x => ({ ...x, j: jarak(x.b), ada: ketHadiah(x)[1] }));
    panelGiat.append(T('p', `Pilih kegiatan, lalu ikuti panah kuning ke tempatnya. XP kegiatan kecil hari ini: ${status.xpKecil || 0} dari ${aturan.xpKecil}.`, 'pk-kecil'));
    const kini = d.find(x => giat && giat.k === x.k); if (kini) panelGiat.append(T('h3', 'Sedang berjalan'), barisKegiatan(kini));
    for (const g of Object.keys(JUDUL)) { const isi = d.filter(x => x.grup === g && x !== kini).sort((a, b) => (b.ada - a.ada) || a.j - b.j); if (isi.length) panelGiat.append(T('h3', JUDUL[g]), ...isi.map(barisKegiatan)); }
  }
  function bukaKegiatan() { if (!status || !me) return; panelGiat = T('div', null, 'kg'); isiKegiatan(); openModal('Kegiatan', panelGiat); }
  bGiat.onclick = bukaKegiatan;
  function mulaiKegiatan(k) {
    const x = semuaKegiatan().find(q => q.k === k), b = x && tempat(x); if (!b) return toast('Tempat untuk kegiatan itu belum ada di peta.');
    S.closeModal(); if (S.mode !== 'follow') S.setMode('follow'); S.lepasTuju(); giat = { k, nama: x.nama, a: x.a, b: b.id }; mundur = null; arahAt = 0; perbaruiArah(); segera();
    if (punyaku()) toast('Selesaikan dulu yang sedang kamu pakai.');   // selebihnya sudah tertulis di keterangan atas layar
  }
  function berhentiGiat() { giat = mundur = arah = null; segera(); }
  /** Tujuannya sudah dalam jangkauan: tombol besar langsung menjadi kegiatannya, tanpa memilih lagi. */
  function giatDekat() {
    const b = giat && benda.get(giat.b); if (!b || pegang.has(b.id) || (b.lt || 0) !== (S.tingkat || 0) || !setempat(b) || jarakBenda(b) >= DEKAT()) return null; sasaran = b;
    return { satu: [giat.nama, () => { if (giat.a !== 'menu-salat') return kerjakan(b, giat.a, giat.k); berhentiGiat(); bukaSalat(b); }], urut: 12, judul: `${giat.nama}: ${b.nama}` };
  }
  /** Mendekat selangkah dan menghadap bendanya dulu, supaya tangannya sampai, lalu memulai. */
  let siap = null;
  function kerjakan(b, a, k) { if (siap || kait.sibuk) return; const x = jarakBenda(b) > 0.35 ? { x: b.x, z: b.z } : null; siap = { b, a, k, x, sampai: performance.now() + 900 }; if (x) player.target = x; }
  function langkahSiap(t) {
    if (!siap) return; const { b, x } = siap; if (siap.lalu) { if (player.target === x && Math.hypot(player.x - x.x, player.z - x.z) > 0.3 && t < siap.sampai) return; const l = siap.lalu; siap = null; if (player.target === x) player.target = null; if (Math.hypot(player.x - x.x, player.z - x.z) > 0.9) return; player.x = x.x; player.z = x.z; player.dir = arahKiblat(b.g); l(); return; } if (x && player.target === x && jarakBenda(b) > 0.3 && t < siap.sampai) return;
    if (player.target === x) player.target = null; const dx = b.x - player.x, dz = b.z - player.z, { a, k } = siap; siap = null; if (Math.hypot(dx, dz) > 0.12) player.dir = Math.atan2(dx, dz);
    if (giat && giat.k === k) { mundur = { ...giat, at: t }; giat = arah = null; } else mundur = null; kirim(a, a === 'guna' ? { b: b.id, k } : { b: b.id }); segera();
  }
  /** Titik berikutnya untuk panah: pintu keluar, pintu masuk, tangga, atau belokan menuju bendanya. */
  function perbaruiArah() {
    arah = null; if (!giat) return; let b = benda.get(giat.b);
    if (!b || pegang.has(giat.b)) { const x = semuaKegiatan().find(q => q.k === giat.k), c = x && tempat(x); if (!c) { berhentiGiat(); return; } if (c.id !== giat.b && !pegang.has(c.id)) { if (b) toast(`${b.nama} sedang dipakai. Panahnya pindah ke ${c.nama.toLowerCase()} yang lain.`); giat.b = c.id; b = c; } else if (!b) { giat.b = c.id; b = c; } }
    const di = S.didalam, dekatnya = (g, luar) => { const p = S.pintuSemua(g); if (!p.length) return null; const q = p.reduce((m, o) => (Math.hypot(o.x - player.x, o.z - player.z) < Math.hypot(m.x - player.x, m.z - player.z) ? o : m)); return { x: q.x + q.nx * luar, z: q.z + q.nz * luar }; };
    if (di && (b.aset || di !== b.g)) { const p = dekatnya(di, 0.8), q = p && keDenah(di, p.x, p.z), r = q && jalurKe(di, q.x, q.z, 0); arah = belokan(r) || p; }
    else if (di) { const q = keDenah(di, b.x, b.z); arah = belokan(jalurKe(di, q.x, q.z, b.lt || 0)) || b; }
    else arah = (!b.aset && b.jenis !== 'makan' && dekatnya(b.g, 0.3)) || b;
  }
  /** Jalan di dalam gedung dihitung ulang paling cepat satu setengah detik sekali; di antaranya cukup maju ke belokan berikutnya, supaya HP tidak berat. */
  let jalan = null;
  function jalurKe(g, x, z, l) { const n = [g, x.toFixed(1), z.toFixed(1), l, giat.b].join(), t = performance.now(); if (!jalan || jalan.n !== n || t - jalan.at > 1500) jalan = { n, at: t, r: S.jalur(g, x, z, l) }; return jalan.r; }
  function belokan(r) { if (!r || !r.length) return null; while (r.length > 1 && Math.hypot(r[0].x - player.x, r[0].z - player.z) < 0.45) r.shift(); return r[0]; }
  kait.titik = () => (giat && arah && !kait.sibuk && !(sasaran && sasaran.id === giat.b) ? arah : null); kait.tujuan = () => (giat && benda.get(giat.b)) || null;
  baris.addEventListener('click', () => { if (baris.classList.contains('giat')) { berhentiGiat(); toast('Kegiatan dibatalkan.'); } }); for (const ev of ['pointerdown', 'touchstart']) baris.addEventListener(ev, x => { if (baris.classList.contains('giat')) x.stopPropagation(); }, { passive: true });
  /** Tanda emas yang melayang di atas bendanya, terlihat juga saat bendanya menempel di dinding. */
  const tanda = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial({ color: '#F5B301', depthTest: false, transparent: true, opacity: 0.95 })); tanda.renderOrder = 9; tanda.scale.y = 1.5; tanda.visible = false; tanda.name = 'tanda'; G.add(tanda);

  // ---------- alas kaki di Batas Suci ----------
  const perlu = g => gedung.get(g)?.alas, alasku = () => (me && alas.get(me.id)) || null; let menunggu = null, ingat = 0, tadiDi = null;
  let pintuAt = -1e9;   // terakhir kali pintu menawarkan melepas alas kaki lalu masuk
  const kunciPintu = b => !!me && !!perlu(b.id) && !alasku();   // yang sudah tanpa alas kaki boleh langsung masuk
  function lepasAlas(g, lalu) { let p = 0, jd = Infinity; S.pintuSemua(g).forEach((d, i) => { const j = Math.hypot(d.x - player.x, d.z - player.z); if (j < jd) { jd = j; p = i; } }); menunggu = { g, lalu, at: performance.now() }; kirim('alas', { g, p }); }
  /** Sandal sendiri yang masih tertinggal di depan pintu, selama pemain ada di luar. Dipakai lagi dengan menekan tombol, tidak otomatis. */
  const rakku = () => { const a = alasku(); if (!a || S.didalam || !bangunan(gedungAlas(a))) return null; const p = titikRak(a, me.id), n = titikAlas(a) && batasDi(player.x, player.z); return { dalam: !!n && n.dalam && n.j > 1, x: p.x, z: p.z, g: gedungAlas(a), j: Math.hypot(p.x - player.x, p.z - player.z) }; };
  kait.aksi(() => { const r = me && !kait.kendara && !kait.panjat && S.tingkat !== 3 && !punyaku() && rakku(); return r && r.j < 2.2 && !r.dalam && !(menunggu && menunggu.lalu) ? { urut: 14, utama: ['Pakai sandal', () => { if (!menunggu) { menunggu = { g: null, at: performance.now() }; player.dir = Math.atan2(r.x - player.x, r.z - player.z); kirim('alas', { g: null }); } }], judul: 'Pakai sandalmu lagi' } : null; });
  /** Di depan pintu masjid: satu tombol untuk melepas alas kaki. Yang terlanjur di dalam dengan alas kaki juga ditawari. */
  kait.aksi(() => { if (!me || kait.kendara || kait.panjat || S.tingkat === 3 || punyaku() || alasku() || menunggu || S.didalam || sampai > performance.now() || performance.now() - pintuAt < 400) return null; const n = batasDi(player.x, player.z); return n && (n.dalam || n.j < 1.7) ? { urut: 13, utama: ['Lepas alas kaki', () => { menunggu = { g: n.P.g, at: performance.now() }; kirim('alas', { g: n.P.g }); }], judul: 'Batas Suci' } : null; });
  /** Dipasang saat main bareng tersambung; tanpa server, pintu tetap seperti biasa. */
  function pasangPintu(v) {
    kait.labelMasuk = v ? b => (kunciPintu(b) && (pintuAt = performance.now()) ? (perlu(b.id) === 'sandal' ? 'Ganti sandal' : 'Lepas alas kaki') : null) : null;
    kait.sebelumMasuk = v ? b => { if (!kunciPintu(b)) return true; lepasAlas(b.id, () => S.lewatPintu()); return false; } : null;
    kait.tahan = v ? (p, sx, sz) => { if (S.tingkat === 3) return false; if (kait.kendara) { const n = batasDi(p.x, p.z); if (!(n && n.dalam && !batasDi(sx, sz)?.dalam) && !S.dalamDi(p.x, p.z) && (S.tinggi(p.x, p.z, 0) || 0) < 0.3) return false; if (performance.now() - ingat > 3500) { ingat = performance.now(); toast('Motor diparkir di luar, ya.'); } return true; } if (!alasku()) { const n = batasDi(p.x, p.z); if (n && n.dalam && !batasDi(sx, sz)?.dalam) { if (performance.now() - ingat > 3500) { ingat = performance.now(); toast('Batas Suci. Lepas dulu alas kakimu, ya.'); } return true; } } const g = S.dalamDi(p.x, p.z); if (!g || !perlu(g) || alasku() || S.dalamDi(sx, sz) === g) return false; if (performance.now() - ingat > 3500) { ingat = performance.now(); toast(perlu(g) === 'sandal' ? 'Batas Suci. Ganti dulu dengan sandal kamar mandi.' : 'Batas Suci. Lepas dulu alas kakimu, ya.'); } return true; } : null;
  }

  // ---------- benda yang dipindahkan menghalangi jalan ----------
  const JARI = { kursi: 0.46, papan: 0.62, kerucut: 0.36 };
  /** Kotak berputar: pemain digeser ke sisi terdekat. */
  function dariKotak(p, b, r) { const c = Math.cos(b.a), s = Math.sin(b.a), dx = p.x - b.x, dz = p.z - b.z; let u = dx * c - dz * s, v = dx * s + dz * c; const eu = b.w / 2 + r, ev = b.d / 2 + r; if (Math.abs(u) >= eu || Math.abs(v) >= ev) return false; if (eu - Math.abs(u) < ev - Math.abs(v)) u = (u < 0 ? -1 : 1) * eu; else v = (v < 0 ? -1 : 1) * ev; p.x = b.x + u * c + v * s; p.z = b.z - u * s + v * c; return true; } let terjepit = 0, bebasSampai = 0;
  kait.benturan = (p, dt) => {
    if (S.tingkat === 3 || performance.now() < bebasSampai) return; let kena = false;
    if (!S.didalam) for (const b of benda.values()) { if (b.jenis !== 'motor' || pegang.has(b.id) || Math.hypot(p.x - b.x, p.z - b.z) > 3) continue; for (const u of [-0.55, 0, 0.55]) { const cx = b.x + Math.sin(b.a) * u, cz = b.z + Math.cos(b.a) * u, dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz), r = 0.62; if (d >= r) continue; kena = true; const k = d < 1e-4 ? 0 : r / d; p.x = k ? cx + dx * k : cx + r; p.z = k ? cz + dz * k : cz; } }
    for (const b of benda.values()) if (bertikar(b) && !pegang.has(b.id) && (b.aset ? !S.didalam : S.didalam === b.g && (b.lt || 0) === (S.tingkat || 0)) && Math.hypot(p.x - b.x, p.z - b.z) < 5 && dariKotak(p, b, b.aset ? 0.4 : 0.24)) kena = true;
    if (S.didalam) for (const b of benda.values()) if (b.jenis === 'sajadah' && b.s === 'gulung' && !b.y && !b.gulir && b.g === S.didalam && !pegang.has(b.id) && Math.hypot(p.x - b.x, p.z - b.z) < 2 && dariKotak(p, GL.kotak(b), 0.22)) kena = true;
    if (S.didalam) for (const b of benda.values()) { if (b.jenis !== 'pindah' || bertikar(b) || b.g !== S.didalam || pegang.has(b.id)) continue; const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), r = JARI[b.rupa]; if (d >= r) continue; kena = true; const k = d < 1e-4 ? 0 : r / d; p.x = k ? b.x + dx * k : b.x + r; p.z = k ? b.z + dz * k : b.z; }
    terjepit = kena ? terjepit + dt : 0; if (terjepit > 3) { terjepit = 0; bebasSampai = performance.now() + 2500; }   // terkurung benda: boleh menembus sebentar
  };

  /** Untuk hitungan jalan kaki di dalam gedung (sumber/ruangan.js), menurut denahnya. */
  kait.pindahan = g => { const d = []; for (const b of benda.values()) if (bertikar(b) && b.g === g && !pegang.has(b.id)) { const q = keDenah(g, b.x, b.z), a = b.a + rotG(g), c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); d.push({ ...q, w: b.w * c + b.d * s, d: b.w * s + b.d * c, lt: b.lt || 0 }); } for (const o of gulungan(g)) { const q = keDenah(g, o.x, o.z), a = o.a + rotG(g), c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); d.push({ ...q, w: o.w * c + o.d * s, d: o.w * s + o.d * c, lt: 0 }); } return d; };
  kait.tembusUji = () => { const b = punyaku(); return !!(b && b.bawa && tembus(b, b.bawa.x, b.bawa.z, b.bawa.a)); };   // untuk uji
  kait.lewati = b => benda.has('p:' + b.id);

  // ---------- pesan server ----------
  let asal = null, ayun = 0, kegiatanLama = '';
  kait.bangun = () => { if (salat) { if (performance.now() - ingat > 3500) { ingat = performance.now(); toast('Latihan salat masih berjalan. Tekan Berhenti kalau mau selesai.'); } return; } if (sikapku() && !kait.berdiri) { kait.berdiri = true; kirim('berdiri'); return; } if (kait.duduk && !kait.berdiri) { kait.berdiri = true; kirim('selesai'); } };
  function terapkanDuduk() {
    const h = punyaku(), d = h && h.jenis === 'duduk' ? h : null;
    const po = !d && sikapku(); if (po) { if (!kait.duduk || !kait.duduk.po) { const tk = po !== 'mengaji' && tikarku(); kait.berdiri = false; kait.duduk = { x: player.x, z: player.z, a: tk ? arahKiblat(tk.g) : player.dir, po: 1 }; asal = null; } } else if (!d && kait.duduk?.po) { kait.duduk = null; kait.sorot = null; }
    else if (d) { if (!asal) asal = { x: player.x, z: player.z }; kait.berdiri = false; kait.duduk = { x: d.x, z: d.z, a: d.a }; } else if (kait.duduk) { kait.duduk = null; if (asal && Math.hypot(asal.x - player.x, asal.z - player.z) < 3) { player.x = asal.x; player.z = asal.z; } asal = null; }
    const m = h && h.jenis === 'motor'; if (m && !kait.kendara) { S.lepasTuju(); player.x = h.x; player.z = h.z; player.dir = h.a; kait.kendara = { v: 0, miring: 0, batas: 99 }; } else if (!m && kait.kendara) { kait.kendara = null; player.speed = 0; player.x += Math.cos(player.dir) * 0.85; player.z -= Math.sin(player.dir) * 0.85; }
    if (salat && kait.duduk) kait.sorot = kait.duduk.a + Math.PI * 0.62; else if (kait.sorot != null && !kait.sibuk) kait.sorot = null;
    kait.laju = h && h.berat ? 0.5 : status && status.tenaga < (aturan.rendah || 20) ? 0.8 : 1;
  }
  function kosongkan() { if (gedung.has('masjid')) turunLangsung(); panjatan.clear(); for (const b of benda.values()) { if (b.obj) b.obj.removeFromParent(); if (b.layar) b.layar.removeFromParent(); } benda.clear(); nyala.clear(); laku.clear(); for (const h of helmOf.values()) h.removeFromParent(); helmOf.clear(); gedung.clear(); pegang.clear(); alas.clear(); oleh.clear(); tugas = null; salat = null; sikap.clear(); berkursi.clear(); gambarDebu(); gambarBayang(null); for (const id of [...sandal.keys()]) hapusSandal(id); terapkanDuduk(); }
  addEventListener('sq:pesan', e => {
    const m = e.detail; if (!m) return;
    if (m.t === 'halo') { giat = siap = arah = null; me = m.saya; status = null; izinGuru = []; bGuru.hidden = bIzin.hidden = true; kosongkan(); }
    else if (m.t === 'pondok') {
      kosongkan(); aturan = m.aturan; rapikan = m.rapikan; caraMotor = m.motor; for (const [id, p] of m.sikap || []) sikap.set(id, p); for (const n of m.nyala || []) nyala.add(n); for (const g of m.gedung) gedung.set(g.g, g);
      for (const b of m.benda) { benda.set(b.id, { ...b, obj: rupaOf(b) && !b.aset ? buat(b) : null }); if (b.induk) berkursi.add(b.induk); } kait.motor = true; S.hidupkan(true);
      for (const [b, id] of m.pegang) pegang.set(b, id); for (const [id, g] of m.alas) alas.set(id, g); for (const [b, n] of m.oleh || []) oleh.set(b, n);
      pasangLayar(); for (const b of benda.values()) letakkan(b); gambarGaris(); pasangPintu(true); terapkanDuduk(); segera();
    } else if (m.t === 'status') { status = m; if (!punyaku()?.berat) kait.laju = m.tenaga < (aturan.rendah || 20) ? 0.8 : 1; kait.lelah = m.tenaga < (aturan.rendah || 20); if (me) { if (m.alas) alas.set(me.id, m.alas); else alas.delete(me.id); } gambarStatus(); if (panelGiat && panelGiat.isConnected && !document.getElementById('modal').hidden && kegiatanLama !== (kegiatanLama = JSON.stringify([m.guna, m.sapu, m.makan, m.tutup]))) isiKegiatan(); }
    else if (m.t === 'pegang') { const b = benda.get(m.b); if (m.id == null) pegang.delete(m.b); else pegang.set(m.b, m.id); if (b) { b.bawa = null; letakkan(b); if (b.w && b.g) S.segarJalur(b.g); } terapkanDuduk(); if (!punyaku()) gambarBayang(null); segera(); }
    else if (m.t === 'panjat') { mulaiPanjat(m); segera(); }
    else if (m.t === 'atap-turun') { turunLangsung(m.x, m.z); segera(); }
    else if (m.t === 'taruh') { const b = benda.get(m.b); pegang.delete(m.b); if (b) { const dari = { x: b.x, z: b.z, s: b.s }; b.x = m.x; b.z = m.z; b.a = m.a; b.bawa = null; if (b.jenis === 'mushaf') Object.assign(b, { y: m.y, meja: m.meja, u: m.u, v: m.v }); if (m.s) { b.s = m.s; b.y = m.y; gulirkan(b, dari); if (b.g) S.segarJalur(b.g); } letakkan(b); for (const o of m.anak || []) { const q = benda.get(o.b); if (q) { q.x = o.x; q.z = o.z; q.a = o.a; } } if (b.w && b.g) S.segarJalur(b.g); } terapkanDuduk(); if (!punyaku()) gambarBayang(null); segera(); }
    else if (m.t === 'alas') { if (m.g) alas.set(m.id, m.g); else alas.delete(m.id); if (me && m.id === me.id) { const n = menunggu; menunggu = null; if (n && n.g === gedungAlas(m.g) && n.lalu && performance.now() - n.at < 4000) n.lalu(); } }
    else if (m.t === 'keluar') { alas.delete(m.id); sikap.delete(m.id); }
    else if (m.t === 'sikap') { if (m.pose) sikap.set(m.id, m.pose); else sikap.delete(m.id); if (me && m.id === me.id) { if (!m.pose) kait.mushaf?.tutup(); terapkanDuduk(); if (m.pose === 'mengaji' && performance.now() - bukaNanti < 4000) { bukaNanti = 0; bukaMushaf(); } segera(); } }
    else if (m.t === 'salat') { salat = m.salat; salatAt = performance.now(); if (!salat) otomatis = false; terapkanDuduk(); segera(); }
    else if (m.t === 'tugas') { tugas = m.tugas; gambarDebu(); segera(); }
    else if (m.t === 'oleh') { if (m.nama) oleh.set(m.b, m.nama); else oleh.delete(m.b); }
    else if (m.t === 'aksi-tolak') { menunggu = null; if (mundur && !giat && performance.now() - mundur.at < 3000) giat = mundur; mundur = null; toast(m.alasan); }
    else if (m.t === 'aksi-info') toast(m.teks);
    else if (m.t === 'hadiah') tampilHadiah(m);
    else if (m.t === 'nyala') { if (m.v) nyala.add(m.b); else nyala.delete(m.b); const b = benda.get(m.b); if (b) letakkan(b); segera(); }
    else if (m.t === 'laku') laku.set(m.id, { pose: m.pose, sampai: performance.now() + m.lama });
    else if (m.t === 'izin-daftar') { const dulu = new Set(izinGuru.map(i => i.no)), baru = m.daftar.some(i => i.status === 'menunggu' && !dulu.has(i.no)); izinGuru = m.daftar; gambarIzin(baru); }
    else if (m.t === 'sibuk') { mundur = null; if (m.nama === 'guna') { const s = player.dir + Math.PI, cam = Math.atan2(S.camera.position.x - player.x, S.camera.position.z - player.z), sisi = Math.sin(cam - s) >= 0 ? 1 : -1; kait.sorot = s + sisi * 1.15; } sampai = performance.now() + m.lama; kait.sibuk = m.nama; kait.sibukLama = m.lama; kait.sibukSampai = sampai; if (m.kata) { baris.textContent = m.kata + '…'; baris.hidden = false; } else if (m.nama === 'mandi') { tirai.textContent = 'Mandi di balik pintu tertutup…'; tirai.classList.add('on'); } else { laku.set(me.id, { pose: 'duduk', sampai: 0 }); baris.textContent = 'Baca doa, lalu makan dengan tangan kanan…'; baris.hidden = false; } segera(); }
  });

  // ---------- setiap bingkai ----------
  const putarK = new Map();   // kecepatan tiap kipas, naik dan turun pelan
  function kipasPutar(dt) { const L = [...benda.values()].filter(b => b.jenis === 'kipas' && b.g === S.didalam); if (!L.length) return; const K = S.kipas(S.didalam); L.forEach((b, i) => { if (!K[i]) return; const v = (putarK.get(b.id) || 0) + ((nyala.has(b.id) ? 17 : 0) - (putarK.get(b.id) || 0)) * Math.min(1, dt * 1.6); putarK.set(b.id, v); if (v > 0.05) K[i].rotation.z += v * dt; }); }
  let tik = 0, dulu = performance.now();
  function putaran(t) {
    const dt = Math.min(0.1, (t - dulu) / 1000); dulu = t; tik += dt;
    langkahSiap(t); if (salat && otomatis && t - salatAt > (/sujud|rukuk|takbir|itidal/.test(salat.pose) ? 2600 : 3600)) lanjutSalat();
    if (me && S.didalam) kipasPutar(dt); if (giat && t - arahAt > 450) { arahAt = t; perbaruiArah(); }
    if (kait.sibuk && t > sampai) { kait.sibuk = null; kait.sorot = null; tirai.classList.remove('on'); baris.hidden = true; segera(); }
    if (tik > 0.1) {
      tik = 0; if (me && benda.size) {
        gambarAksi(); gambarSandal();
        for (const b of benda.values()) if (b.layar || (b.obj && ((pegang.has(b.id) && !bertikar(b)) || !b.siap))) letakkan(b);
        if (kait.kendara && kait.orang) { let n = 99; for (const o of kait.orang.values()) n = Math.min(n, Math.hypot(o.x - player.x, o.z - player.z)); kait.kendara.batas = n < 7 ? 4 : 99; }
        const rak = rakku(); if (tadiDi && !S.didalam && gedung.get(tadiDi)?.keluar) toast(gedung.get(tadiDi).keluar); else if (S.didalam && S.didalam !== tadiDi && gedung.get(S.didalam)?.batas && gedung.get(S.didalam).masuk) toast(gedung.get(S.didalam).masuk); tadiDi = S.didalam; if (menunggu && t - menunggu.at > 4000) menunggu = null;
        const duduk = new Set(), tanpa = new Set(alas.keys()); for (const [b, id] of pegang) if (benda.get(b)?.jenis === 'duduk') duduk.add(id); const motor = new Set(); for (const [b, id] of pegang) if (benda.get(b)?.jenis === 'motor') motor.add(id); for (const [id, l] of laku) if (l.sampai < t) laku.delete(id);
        const atur = (id, o) => { if (o && o.userData) { o.userData.sikap = motor.has(id) ? 'motor' : duduk.has(id) ? 'duduk' : sikap.get(id) || laku.get(id)?.pose || null; o.userData.tanpaAlas = tanpa.has(id); o.userData.bawa = bawaan.get(id) || null; } }, bawaan = new Map(); for (const [b, id] of pegang) { const o = benda.get(b); if (o && (o.jenis === 'mushaf' || o.jenis === 'pindah' || o.jenis === 'sajadah')) bawaan.set(id, o.jenis === 'mushaf' ? 'peluk' : 'gotong'); } if (kait.orang) for (const [id, o] of kait.orang) if (o.p?.bot && batasDi(o.x, o.z)?.dalam) tanpa.add(id); atur(me.id, S.charObj); if (kait.orang) for (const [id, o] of kait.orang) atur(id, o.obj);
        const iz = kait.kendara && status?.izin?.sampai ? `Izin motor: ${sisaMenit(status.izin.sampai)} menit lagi` : null, w = iz || (salat ? `Rakaat ${salat.rakaat} dari ${salat.dari}: ${salat.gerak}` : tugas && !kait.sibuk ? (tugas.langkah === 'sapu' ? `${tugas.alat ? 'Pel' : 'Sapu'} ${tugas.nama}: ${tugas.titik.filter(p => p.ok).length} dari ${tugas.titik.length}` : tugas.langkah === 'buang' ? `Buang sampahnya ke tempat sampah di ${tugas.simpan || 'Gudang'}` : `Kembalikan ${tugas.alat || 'sapu'} ke ${tugas.simpan || 'Gudang'}`) : null), bg = giat && !w ? benda.get(giat.b) : null, w2 = w || (bg ? (sasaran === bg ? `${giat.nama}: tekan tombol besar` : `${giat.nama}: ${bg.nama}, ${meter(bg)} m`) : rak && rak.j > 4 && !kait.kendara ? `Sandalmu di depan ${bangunan(rak.g).name.split(' & ')[0]}, ${Math.round(rak.j)} m` : null); baris.classList.toggle('giat', !!bg && !kait.sibuk); if (!kait.sibuk) { if (w2) baris.textContent = w2; baris.hidden = !w2; }
        for (const b of benda.values()) if (b.obj && b.obj.parent === G && !(pegang.has(b.id) && bertikar(b))) b.obj.visible = bolehKhusus(b) && (b.lt ? S.didalam === b.g && !!S.tingkat : true) && (S.didalam === b.g || Math.hypot(b.x - player.x, b.z - player.z) < 26);
        const cc = sasaran || (rak && rak.j < 12 ? rak : null); cincin.visible = !!cc; if (cc) cincin.position.set(cc.x, (S.tinggi(cc.x, cc.z, cc.lt || 0) || 0) + 0.06, cc.z);
        const tb = giat && !kait.sibuk ? benda.get(giat.b) : null; tanda.visible = !!tb && (tb.lt || 0) === (S.tingkat || 0) && setempat(tb); if (tanda.visible) tanda.position.set(tb.x, tinggi(tb) + 1.75, tb.z);
      }
    }
    if (tanda.visible) { tanda.rotation.y = t / 500; tanda.scale.setScalar(1 + Math.sin(t / 220) * 0.12); tanda.scale.y *= 1.5; }
    if (cincin.visible) cincin.scale.setScalar(1 + Math.sin(t / 180) * 0.09);
    panjatLanjut(t); if (me && benda.size) gambarMotor(); for (const [id] of pegang) { const b = benda.get(id); if (b && b.obj && bertikar(b)) letakkan(b); } for (const b of benda.values()) if (b.jenis === 'sajadah' && b.obj) { if (b.len || pegang.has(b.id)) lenturkan(b, t, Math.min(dt, 0.033)); if (b.gulir) gulirLanjut(b, t); } const h = punyaku(); if (h && (h.jenis === 'pindah' || h.jenis === 'sajadah')) gambarBayang(h); if (h && h.alat && h.obj && ayun > 0) { ayun = Math.max(0, ayun - dt * 2.2); h.obj.rotation.set(0.55 * Math.min(1, ayun * 3), 0, Math.sin(ayun * 14) * 0.35); h.obj.position.z = 0.1 + 0.18 * Math.min(1, ayun * 3); }
    requestAnimationFrame(putaran);
  }
  requestAnimationFrame(putaran);
})();
