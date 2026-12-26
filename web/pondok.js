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
  const benda = new Map(), gedung = new Map(), pegang = new Map(), alas = new Map(), oleh = new Map(), nyala = new Set(), laku = new Map();
  const kirim = (a, d) => kait.kirim && kait.kirim({ t: 'aksi', a, ...d });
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
    kerucut(g, o) { kt(g, '#e8641e', 0, 0.015, 0, 0.3, 0.03, 0.3, o); pasang(g, kerucutG, '#e8641e', 0, 0.23, 0, 0.12, 0.42, 0.12, o); pasang(g, bulatG, '#fbfbf7', 0, 0.24, 0, 0.078, 0.06, 0.078, o); },
    tong(g) { pasang(g, bulatG, '#2f7d4f', 0, 0.26, 0, 0.19, 0.5, 0.19); pasang(g, bulatG, '#256640', 0, 0.52, 0, 0.205, 0.05, 0.205); pasang(g, bulatG, '#1d4f33', 0, 0.55, 0, 0.13, 0.02, 0.13); },
    makan(g) { kt(g, '#a9784a', 0, 0.74, 0, 1.3, 0.05, 0.55); for (const x of [-0.58, 0.58]) for (const z of [-0.22, 0.22]) kt(g, '#6f452c', x, 0.36, z, 0.05, 0.72, 0.05); for (const x of [-0.4, 0, 0.4]) { pasang(g, bulatG, '#f7f6f0', x, 0.775, 0.02, 0.14, 0.02, 0.14); pasang(g, bulatG, '#fffdf4', x, 0.8, 0.02, 0.07, 0.045, 0.07); kt(g, '#9a5a2c', x + 0.07, 0.8, 0.06, 0.06, 0.03, 0.04); pasang(g, bulatG, '#bfe3f2', x + 0.16, 0.83, -0.12, 0.03, 0.11, 0.03); } }
  };
  const buat = (rupa, o) => { const g = new THREE.Group(); BENTUK[rupa](g, o); return g; };
  const rupaOf = b => b.rupa || (b.alat === 'sapu' ? 'sapu' : BENTUK[b.jenis] ? b.jenis : null);
  const tinggi = b => S.tinggi(b.x, b.z, b.lt || 0) || 0;
  /** Menaruh gambar benda di tempatnya, atau di tangan pemegangnya. */
  function letakkan(b) {
    if (b.layar) b.layar.visible = S.didalam === b.g && !nyala.has(b.id);
    if (!b.obj) return; const id = pegang.get(b.id), t = id == null ? null : tokohOf(id);
    if (id != null && b.jenis !== 'duduk') {
      if (!t) { b.obj.visible = false; return; }
      if (b.obj.parent !== t) t.add(b.obj); b.obj.visible = true;
      if (b.alat) { b.obj.position.set(-0.27, 0.04, 0.1); b.obj.rotation.set(0.1, 0, 0.05); } else { b.obj.position.set(0, b.rupa === 'papan' ? 0.03 : 0.42, b.rupa === 'papan' ? 0.62 : 0.5); b.obj.rotation.set(0, 0, 0); }
    } else { if (b.obj.parent !== G) G.add(b.obj); b.obj.position.set(b.x, tinggi(b), b.z); b.obj.rotation.set(0, b.a, 0); }
    b.siap = true;
  }
  // Layar komputer gelap sampai pemain yang duduk di depannya menyalakannya
  const layarG = new THREE.PlaneGeometry(0.54, 0.33), layarM = new THREE.MeshBasicMaterial({ color: '#0d1116' });
  function pasangLayar() {
    for (const b of benda.values()) {
      const lab = /^lab-/.test(b.id); if (b.jenis !== 'duduk' || !(lab || b.id === 'guru-1') || !bangunan(b.g)) continue;
      const q = keDenah(b.g, b.x, b.z), p = lab ? kePeta(b.g, q.x + 0.06, q.z + 0.58 + 0.13 - 0.034) : kePeta(b.g, 9, 0.14 + 0.034), m = new THREE.Mesh(layarG, layarM); m.name = 'layar'; m.position.set(p.x, tinggi(b) + 0.95 + 0.16, p.z); m.rotation.y = -(bangunan(b.g).rot || 0) * DEG + (lab ? Math.PI : 0); m.visible = false; G.add(m); b.layar = m;
    }
  }
  // Motor memakai gambar aslinya di peta; letaknya mengikuti server, atau menempel pada pengendaranya. Helm dipasang di tulang kepala selama berkendara.
  const helm = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), W('#c4161c')); m.scale.set(1, 1.02, 1.1); m.castShadow = true; g.add(m); const k = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 6, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.36, Math.PI * 0.2), W('#20262b', 0.8)); k.scale.set(1, 1.02, 1.1); g.add(k); return g; }, helmOf = new Map();
  function gambarMotor() {
    const naik = new Set();
    for (const b of benda.values()) {
      if (b.jenis !== 'motor') continue; const o = S.asetGrup(b.aset), id = pegang.get(b.id), t = id == null ? null : tokohOf(id); if (!o) continue;
      if (t) { naik.add(id); o.position.copy(t.position); o.rotation.set(0, t.rotation.y, t.rotation.z); const kp = t.getObjectByName('kepala') || t; if (helmOf.get(id)?.parent !== kp) { helmOf.get(id)?.removeFromParent(); const h = helm(); if (kp === t) h.position.set(0, 1.38, 0); else { h.position.set(0, 0.185, -0.012); h.scale.set(1.34, 1.62, 1.34); } kp.add(h); helmOf.set(id, h); } b.x = t.position.x; b.z = t.position.z; b.a = t.rotation.y; }
      else if (o.position.x !== b.x || o.position.z !== b.z || o.rotation.y !== b.a) { o.position.set(b.x, S.tinggi(b.x, b.z, 0) || 0, b.z); o.rotation.set(0, b.a, 0); }
    }
    for (const [id, h] of helmOf) if (!naik.has(id)) { h.removeFromParent(); helmOf.delete(id); }
    return naik;
  }
  const tokohOf = id => (me && id === me.id ? S.charObj : kait.orang && kait.orang.get(id)?.obj) || null;
  // Titik debu yang harus disapu, tanda tujuan, dan bayangan tempat menaruh benda
  const debu = [], cincin = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 28), new THREE.MeshBasicMaterial({ color: '#F5B301', transparent: true, opacity: 0.9, depthWrite: false })); cincin.rotation.x = -Math.PI / 2; cincin.visible = false; G.add(cincin);
  const gumpal = new THREE.CircleGeometry(0.4, 14), debuM = new THREE.MeshBasicMaterial({ color: '#6b5236', transparent: true, opacity: 0.72, depthWrite: false });
  function gambarDebu() {
    while (debu.length) G.remove(debu.pop()); if (!tugas || tugas.langkah !== 'sapu') return;
    tugas.titik.forEach((p, i) => { if (p.ok) return; const g = new THREE.Group(), y = S.tinggi(p.x, p.z, 0) || 0; for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(gumpal, debuM), r = k ? 0.24 : 0, t = k * 1.7 + i; m.rotation.x = -Math.PI / 2; m.position.set(Math.cos(t) * r, 0.034 + k * 0.004, Math.sin(t) * r); m.scale.setScalar(k ? 0.45 + (k % 2) * 0.2 : 1); g.add(m); } for (let k = 0; k < 4; k++) kt(g, k % 2 ? '#9db36a' : '#d8d2c2', Math.cos(k * 1.9 + i) * 0.2, 0.025, Math.sin(k * 1.9 + i) * 0.2, 0.07, 0.012, 0.04).rotation.y = k; g.scale.setScalar(0.78); g.position.set(p.x, y, p.z); g.userData.i = i; G.add(g); debu.push(g); });
  }
  // Garis Batas Suci di setiap pintu gedung yang alas kakinya dilepas
  const garis = new THREE.Group(); G.add(garis);
  function gambarGaris() { garis.clear(); for (const g of gedung.values()) if (g.alas && S.pintuSemua) for (const p of S.pintuSemua(g.g)) { const o = new THREE.Group(), y = (S.tinggi(p.x - p.nx * 0.2, p.z - p.nz * 0.2, 0) || 0) + 0.045; for (const [d, c, t] of [[0, '#0E7A4F', 0.12], [0.09, '#F5B301', 0.03]]) { const m = kt(o, c, 0, y, d + 0.2, p.w, 0.012, t); m.castShadow = false; } o.position.set(p.x, 0, p.z); o.rotation.y = Math.atan2(p.nx, p.nz); garis.add(o); } }
  let bayang = null, bayangRupa = null, putar = 0;
  function gambarBayang(b) {
    const mau = b && b.jenis === 'pindah' ? b.rupa : null; if (mau !== bayangRupa) { if (bayang) G.remove(bayang); bayang = mau ? buat(mau, 0.42) : null; bayangRupa = mau; if (bayang) { bayang.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); } }); G.add(bayang); } }
    if (!bayang) return null;
    const g = b.g, P = gedung.get(g), s = aturan.garis || 0.5, m = 0.95, q = keDenah(g, player.x + Math.sin(player.dir) * m, player.z + Math.cos(player.dir) * m), x = Math.round(q.x / s) * s, z = Math.round(q.z / s) * s, p = kePeta(g, x, z), A = P.area[b.area];
    let boleh = dalam(A.kotak, { x, z }) && !A.kosong.some(k => dalam(k, { x, z }));
    if (boleh) for (const o of benda.values()) if (o.jenis === 'pindah' && o.g === g && o !== b && !pegang.has(o.id)) { const u = keDenah(g, o.x, o.z); if (Math.hypot(u.x - x, u.z - z) < aturan.rapat) boleh = false; }
    if (boleh && kait.orang) for (const o of kait.orang.values()) if (!o.p?.bot && Math.hypot(o.x - p.x, o.z - p.z) < 0.45) boleh = false;
    const h = Math.round((player.dir + Math.PI + putar + (bangunan(g).rot || 0) * DEG) / (Math.PI / 4)) * (Math.PI / 4) - (bangunan(g).rot || 0) * DEG;
    bayang.position.set(p.x, S.tinggi(p.x, p.z, 0) || 0, p.z); bayang.rotation.y = h; bayang.traverse(o => { if (o.isMesh) o.material.color.set(boleh ? '#2fbf6b' : '#e04a3f'); });
    return { x: p.x, z: p.z, h, boleh };
  }
  // Sandal di depan pintu, satu pasang untuk tiap pemain yang sedang tanpa alas kaki di gedung itu
  const sandal = new Map();
  function gambarSandal() {
    const ada = new Set();
    for (const [id, g] of alas) {
      const t = me && id === me.id ? S.charObj : kait.orang?.get(id); if (!t || !bangunan(gedungAlas(g))) continue; ada.add(id); if (sandal.get(id)?.g === g) continue;
      hapusSandal(id); const p = titikRak(g, id), o = new THREE.Group(), c = ['#2a5d8a', '#8f3a3f', '#3a3a3a', '#2f7d4f', '#a9783a', '#6b4a7a'][id % 6];
      for (const s of [-1, 1]) { kt(o, '#2b2b2b', s * 0.065, 0.012, 0, 0.09, 0.024, 0.25); kt(o, c, s * 0.065, 0.028, 0, 0.082, 0.012, 0.24); kt(o, c, s * 0.065, 0.055, 0.03, 0.094, 0.03, 0.045); }
      o.position.set(p.x, S.tinggi(p.x, p.z, 0) || 0, p.z); o.rotation.y = p.a; G.add(o); sandal.set(id, { g, o });
    }
    for (const id of [...sandal.keys()]) if (!ada.has(id)) hapusSandal(id);
  }
  function hapusSandal(id) { const s = sandal.get(id); if (s) { G.remove(s.o); sandal.delete(id); } }
  const gedungAlas = a => (a ? a.split('#')[0] : null);
  /** Tempat sandal: berderet di samping pintu yang dilewati pemain itu, bergeser menurut nomor pemain. */
  function titikRak(a, id) { const g = gedungAlas(a), D = S.pintuSemua ? S.pintuSemua(g) : [], p = D[Number(a.split('#')[1]) || 0] || D[0] || { x: bangunan(g).x, z: bangunan(g).z, nx: 0, nz: 1, w: 1 }, n = id % 12, u = (n % 2 ? 1 : -1) * (p.w / 2 + 0.35 + Math.floor(n / 2) * 0.32), j = 0.45; return { x: p.x + p.nx * j - p.nz * u, z: p.z + p.nz * j + p.nx * u, a: Math.atan2(p.nx, p.nz) }; }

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
  const jarakBenda = b => { if (b.jenis === 'motor') { const dx = player.x - b.x, dz = player.z - b.z, s = Math.sin(b.a), c = Math.cos(b.a), u = Math.max(-0.7, Math.min(0.7, dx * s + dz * c)); return Math.max(0, Math.hypot(dx - s * u, dz - c * u) - 0.25); } if (!b.kotak) return Math.max(0, jarak(b) - (b.r || 0)); const [w, d, r] = b.kotak, dx = player.x - b.x, dz = player.z - b.z, c = Math.cos(r), s = Math.sin(r); return Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - w), Math.max(0, Math.abs(-dx * s + dz * c) - d)); };
  const bolehKhusus = b => !b.khusus || me.role === 'mudir' || (b.khusus === 'ustadz' && me.role === 'asatidz');
  let sasaran = null;   // tujuan yang diberi cincin emas
  const tamu = () => !!me && !me.can.includes('main');
  /** Daftar aksi: yang pertama untuk Tombol Aksi. `samping` tampil sebagai tombol kecil di atasnya; pilihan setara membuka daftar pendek. */
  function pilihan() {
    sasaran = null; const h = punyaku(); if (!me || !status || sampai > performance.now() || S.mode !== 'follow') return null;
    if (h && h.jenis === 'duduk') return { satu: ['Berdiri', () => kirim('selesai')], pakai: 1, samping: h.layar ? [[nyala.has(h.id) ? 'Matikan komputer' : 'Nyalakan komputer', () => kirim('komputer')]] : [] };
    if (h && h.jenis === 'pindah') { const p = gambarBayang(h); return { satu: ['Taruh', () => { const q = gambarBayang(h); if (q) kirim('taruh', { x: q.x, z: q.z, h: q.h }); }], samping: [['Putar', () => { putar += Math.PI / 4; }], ['Batal', () => kirim('letakkan')]], redup: p && !p.boleh, pakai: 1 }; }
    if (h && h.alat === 'sapu') {
      const samping = [['Kembalikan sapu', () => kirim('letakkan')]], g = gedung.get(h.g), q = keDenah(h.g, player.x, player.z);
      if (!tugas) { const r = Object.entries(g.ruang).find(([, r]) => dalam(r.kotak, q)); return { satu: r && S.didalam === h.g ? [`Sapu ${r[1].nama}`, () => kirim('mulai', { ruang: r[0] })] : null, samping, pakai: 1 }; }
      if (tugas.langkah === 'sapu') { let j = 1e9, i = -1; tugas.titik.forEach((p, k) => { if (!p.ok && jarak(p) < j) { j = jarak(p); i = k; } }); sasaran = tugas.titik[i]; return { satu: j < DEKAT() ? ['Sapu', () => { ayun = 1; kirim('usap', { i }); }] : null, samping, pakai: 1 }; }
      if (tugas.langkah === 'buang') { const t = [...benda.values()].find(b => b.jenis === 'tong' && b.g === h.g); sasaran = t; return { satu: t && jarak(t) < DEKAT() ? ['Buang sampah', () => kirim('buang', { b: t.id })] : null, samping, pakai: 1 }; }
      sasaran = h; return { satu: jarak(h) < DEKAT() + 0.3 ? ['Kembalikan sapu', () => kirim('kembali')] : null, pakai: 1 };
    }
    if (h && h.jenis === 'motor') return { satu: ['Turun', () => { kirim('turun', { h: player.dir }); }], pakai: 1 };
    const kg = giatDekat(); if (kg) return kg;
    // Benda terdekat menjadi tombol utama, dan yang kedua (misalnya bangku di sebelah meja) menjadi pilihan kecil.
    const L = []; for (const o of benda.values()) { if (o.jenis === 'tong' || (o.lt || 0) !== (S.tingkat || 0) || pegang.has(o.id) || (tamu() && o.jenis !== 'duduk') || !bolehKhusus(o) || !setempat(o)) continue; const n = jarakBenda(o) + (o.jenis === 'guna' ? 0.25 : 0); if (n < DEKAT()) L.push([n, o]); }
    if (!L.length) return null; if (pilih && performance.now() - pilih.t > 6000) pilih = null; L.sort((a, b) => (pilih ? (b[1].id === pilih.id) - (a[1].id === pilih.id) : 0) || a[0] - b[0]); const buka = pilih && L[0][1].id === pilih.id, b = L[0][1], u = tawaran(b), dua = L.find(([, o]) => o !== b && o.nama !== b.nama), v0 = dua && tawaran(dua[1]), v = v0 && !(v0.satu && u.satu && v0.satu[0] === u.satu[0]) && (v0.satu || v0.daftar) ? v0 : null;
    if (buka) return { ...u, buka: true, tutup() { pilih = null; segera(); } };
    return v ? { ...u, samping: [...(u.samping || []), v.satu || [v.nama || dua[1].nama, () => { pilih = { id: dua[1].id, t: performance.now() }; segera(); }]] } : u;
  }
  let pilih = null;
  const GUNA = k => (aturan.guna && aturan.guna[k]) || k;
  /** Yang bisa dilakukan dengan satu benda. */
  function tawaran(b) {
    const k = b.id, nama = b.nama.toLowerCase(), guna = (b.guna || []).map(n => [GUNA(n), () => kerjakan(b, 'guna', n)]), daftar = (n, d, ket) => (d.length > 1 ? { daftar: d, nama: n, kunci: k, ket } : { satu: d[0] });
    if (b.jenis === 'duduk') return { satu: ['Duduk', () => { asal = { x: player.x, z: player.z }; kirim('duduk', { b: k }); }] };
    if (b.jenis === 'bawa') return { satu: ['Ambil sapu', () => kirim('ambil', { b: k })] };
    if (b.jenis === 'air') return daftar('Air RO', [['Minum', () => kirim('minum', { b: k })], ['Isi botol ke Tas', () => kirim('isi', { b: k })]]);
    if (b.jenis === 'makan') return { satu: ['Makan gratis', () => kirim('makan', { b: k })] };
    if (b.jenis === 'jajan') return { satu: ['Beli jajan', () => kirim('beli', { b: k })], judul: `Gorengan, ${aturan.jajan} Koin` };
    if (b.jenis === 'mandi') return daftar('Kamar mandi', [['Mandi', () => kirim('mandi', { b: k })], ...guna]);
    if (b.jenis === 'motor') { const i = status.izin; if (caraMotor === 'izin' && !(i && i.status === 'setuju' && i.sampai > Date.now())) return i && i.status === 'menunggu' ? { satu: ['Izin menunggu', mintaIzin], redup: true } : { satu: ['Minta izin motor', mintaIzin] }; return caraMotor ? { satu: ['Naik motor', () => kirim('naik', { b: k })] } : {}; }
    if (b.jenis === 'guna') return daftar(b.nama, guna);
    if (b.jenis === 'pindah') { const a = [`Angkat ${nama}`, () => { putar = 0; kirim('angkat', { b: k }); }]; return rapikan ? daftar(b.nama, [a, ['Rapikan ruangan', () => kirim('rapikan', { area: b.area })]], oleh.get(k) && `Terakhir dipindah: ${oleh.get(k)}`) : { satu: a }; }
    return {};
  }
  // Tombolnya digambar peta (satu tombol Aksi bersama pintu dan misi); di sini hanya isinya, dihitung sepuluh kali sedetik.
  let kini = null;
  function gambarAksi() { kini = pilihan(); }
  const segera = gambarAksi;
  kait.aksi(() => { const o = kini; if (!o || !me || (!o.satu && !o.daftar && !o.samping)) return null; return { urut: o.urut || (o.pakai ? 10 : 30), utama: o.satu, daftar: o.daftar, samping: o.samping, nama: o.nama, kunci: o.kunci, redup: o.redup, ket: o.ket, judul: o.judul, buka: o.buka, tutup: o.tutup }; });

  // ---------- kegiatan: dipilih di Menu, ditunjukkan jalannya, lalu dikerjakan dengan satu tekan ----------
  /** Kebutuhan sehari-hari dan menyapu ikut di daftar yang sama. `a` = tindakan di server, `jenis` = bendanya. */
  const UTAMA = [
    { k: '*sapu', grup: 'kerja', nama: 'Menyapu ruangan', jenis: 'bawa', a: 'ambil', ket: () => `${status.sapu} dari ${aturan.sapu} ruangan hari ini`, habis: () => status.sapu >= aturan.sapu },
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
      if (x.jenis ? b.jenis !== x.jenis : !(b.guna || []).includes(x.k)) continue; if (!bolehKhusus(b) || (!b.aset && !S.bolehKe(b.g))) continue;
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
    return { satu: [giat.nama, () => kerjakan(b, giat.a, giat.k)], urut: 12, judul: `${giat.nama}: ${b.nama}` };
  }
  /** Mendekat selangkah dan menghadap bendanya dulu, supaya tangannya sampai, lalu memulai. */
  let siap = null;
  function kerjakan(b, a, k) { if (siap || kait.sibuk) return; const x = jarakBenda(b) > 0.35 ? { x: b.x, z: b.z } : null; siap = { b, a, k, x, sampai: performance.now() + 900 }; if (x) player.target = x; }
  function langkahSiap(t) {
    if (!siap) return; const { b, x } = siap; if (x && player.target === x && jarakBenda(b) > 0.3 && t < siap.sampai) return;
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
  const kunciPintu = b => !!me && !!perlu(b.id) && !alasku();   // yang sudah tanpa alas kaki boleh langsung masuk
  function lepasAlas(g, lalu) { let p = 0, jd = Infinity; S.pintuSemua(g).forEach((d, i) => { const j = Math.hypot(d.x - player.x, d.z - player.z); if (j < jd) { jd = j; p = i; } }); menunggu = { g, lalu, at: performance.now() }; kirim('alas', { g, p }); }
  /** Sandal sendiri yang masih tertinggal di depan pintu, selama pemain ada di luar. Dipakai lagi dengan menekan tombol, tidak otomatis. */
  const rakku = () => { const a = alasku(); if (!a || S.didalam || !bangunan(gedungAlas(a))) return null; const p = titikRak(a, me.id); return { x: p.x, z: p.z, g: gedungAlas(a), j: Math.hypot(p.x - player.x, p.z - player.z) }; };
  kait.aksi(() => { const r = me && !kait.kendara && !punyaku() && rakku(); return r && r.j < 2.2 && !(menunggu && menunggu.lalu) ? { urut: 14, utama: ['Pakai sandal', () => { if (!menunggu) { menunggu = { g: null, at: performance.now() }; player.dir = Math.atan2(r.x - player.x, r.z - player.z); kirim('alas', { g: null }); } }], judul: 'Pakai sandalmu lagi' } : null; });
  /** Dipasang saat main bareng tersambung; tanpa server, pintu tetap seperti biasa. */
  function pasangPintu(v) {
    kait.labelMasuk = v ? b => (kunciPintu(b) ? (perlu(b.id) === 'sandal' ? 'Ganti sandal' : 'Lepas alas kaki') : null) : null;
    kait.sebelumMasuk = v ? b => { if (!kunciPintu(b)) return true; lepasAlas(b.id, () => S.lewatPintu()); return false; } : null;
    kait.tahan = v ? (p, sx, sz) => { if (kait.kendara) { if (!S.dalamDi(p.x, p.z) && (S.tinggi(p.x, p.z, 0) || 0) < 0.3) return false; if (performance.now() - ingat > 3500) { ingat = performance.now(); toast('Motor diparkir di luar, ya.'); } return true; } const g = S.dalamDi(p.x, p.z); if (!g || !perlu(g) || alasku() || S.dalamDi(sx, sz) === g) return false; if (performance.now() - ingat > 3500) { ingat = performance.now(); toast(perlu(g) === 'sandal' ? 'Batas Suci. Ganti dulu dengan sandal kamar mandi.' : 'Batas Suci. Lepas dulu alas kakimu, ya.'); } return true; } : null;
  }

  // ---------- benda yang dipindahkan menghalangi jalan ----------
  const JARI = { kursi: 0.46, papan: 0.62, kerucut: 0.36 }; let terjepit = 0, bebasSampai = 0;
  kait.benturan = (p, dt) => {
    if (performance.now() < bebasSampai) return; let kena = false;
    if (!S.didalam) for (const b of benda.values()) { if (b.jenis !== 'motor' || pegang.has(b.id) || Math.hypot(p.x - b.x, p.z - b.z) > 3) continue; for (const u of [-0.55, 0, 0.55]) { const cx = b.x + Math.sin(b.a) * u, cz = b.z + Math.cos(b.a) * u, dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz), r = 0.62; if (d >= r) continue; kena = true; const k = d < 1e-4 ? 0 : r / d; p.x = k ? cx + dx * k : cx + r; p.z = k ? cz + dz * k : cz; } }
    if (S.didalam)     for (const b of benda.values()) { if (b.jenis !== 'pindah' || pegang.has(b.id)) continue; const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), r = JARI[b.rupa]; if (d >= r) continue; kena = true; const k = d < 1e-4 ? 0 : r / d; p.x = k ? b.x + dx * k : b.x + r; p.z = k ? b.z + dz * k : b.z; }
    terjepit = kena ? terjepit + dt : 0; if (terjepit > 3) { terjepit = 0; bebasSampai = performance.now() + 2500; }   // terkurung benda: boleh menembus sebentar
  };

  // ---------- pesan server ----------
  let asal = null, ayun = 0, kegiatanLama = '';
  kait.bangun = () => { if (kait.duduk && !kait.berdiri) { kait.berdiri = true; kirim('selesai'); } };
  function terapkanDuduk() {
    const h = punyaku(), d = h && h.jenis === 'duduk' ? h : null;
    if (d) { if (!asal) asal = { x: player.x, z: player.z }; kait.berdiri = false; kait.duduk = { x: d.x, z: d.z, a: d.a }; } else if (kait.duduk) { kait.duduk = null; if (asal && Math.hypot(asal.x - player.x, asal.z - player.z) < 3) { player.x = asal.x; player.z = asal.z; } asal = null; }
    const m = h && h.jenis === 'motor'; if (m && !kait.kendara) { S.lepasTuju(); player.x = h.x; player.z = h.z; player.dir = h.a; kait.kendara = { v: 0, miring: 0, batas: 99 }; } else if (!m && kait.kendara) { kait.kendara = null; player.speed = 0; player.x += Math.cos(player.dir) * 0.85; player.z -= Math.sin(player.dir) * 0.85; }
    kait.laju = h && h.berat ? 0.5 : status && status.tenaga < (aturan.rendah || 20) ? 0.8 : 1;
  }
  function kosongkan() { for (const b of benda.values()) { if (b.obj) b.obj.removeFromParent(); if (b.layar) b.layar.removeFromParent(); } benda.clear(); nyala.clear(); laku.clear(); for (const h of helmOf.values()) h.removeFromParent(); helmOf.clear(); gedung.clear(); pegang.clear(); alas.clear(); oleh.clear(); tugas = null; gambarDebu(); gambarBayang(null); for (const id of [...sandal.keys()]) hapusSandal(id); terapkanDuduk(); }
  addEventListener('sq:pesan', e => {
    const m = e.detail; if (!m) return;
    if (m.t === 'halo') { giat = siap = arah = null; me = m.saya; status = null; izinGuru = []; bGuru.hidden = bIzin.hidden = true; kosongkan(); }
    else if (m.t === 'pondok') {
      kosongkan(); aturan = m.aturan; rapikan = m.rapikan; caraMotor = m.motor; if (!kait.motor) { kait.motor = true; S.segarkanHalang(); } for (const n of m.nyala || []) nyala.add(n); for (const g of m.gedung) gedung.set(g.g, g);
      for (const b of m.benda) { const r = rupaOf(b); benda.set(b.id, { ...b, obj: r ? buat(r) : null }); }
      for (const [b, id] of m.pegang) pegang.set(b, id); for (const [id, g] of m.alas) alas.set(id, g); for (const [b, n] of m.oleh || []) oleh.set(b, n);
      pasangLayar(); for (const b of benda.values()) letakkan(b); gambarGaris(); pasangPintu(true); terapkanDuduk(); segera();
    } else if (m.t === 'status') { status = m; if (!punyaku()?.berat) kait.laju = m.tenaga < (aturan.rendah || 20) ? 0.8 : 1; kait.lelah = m.tenaga < (aturan.rendah || 20); if (me) { if (m.alas) alas.set(me.id, m.alas); else alas.delete(me.id); } gambarStatus(); if (panelGiat && panelGiat.isConnected && !document.getElementById('modal').hidden && kegiatanLama !== (kegiatanLama = JSON.stringify([m.guna, m.sapu, m.makan, m.tutup]))) isiKegiatan(); }
    else if (m.t === 'pegang') { const b = benda.get(m.b); if (m.id == null) pegang.delete(m.b); else pegang.set(m.b, m.id); if (b) letakkan(b); terapkanDuduk(); if (!punyaku()) gambarBayang(null); segera(); }
    else if (m.t === 'taruh') { const b = benda.get(m.b); pegang.delete(m.b); if (b) { b.x = m.x; b.z = m.z; b.a = m.a; letakkan(b); } terapkanDuduk(); if (!punyaku()) gambarBayang(null); segera(); }
    else if (m.t === 'alas') { if (m.g) alas.set(m.id, m.g); else alas.delete(m.id); if (me && m.id === me.id) { const n = menunggu; menunggu = null; if (n && n.g === gedungAlas(m.g) && n.lalu && performance.now() - n.at < 4000) n.lalu(); } }
    else if (m.t === 'keluar') { alas.delete(m.id); }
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
  let tik = 0, dulu = performance.now();
  function putaran(t) {
    const dt = Math.min(0.1, (t - dulu) / 1000); dulu = t; tik += dt;
    langkahSiap(t); if (giat && t - arahAt > 450) { arahAt = t; perbaruiArah(); }
    if (kait.sibuk && t > sampai) { kait.sibuk = null; kait.sorot = null; tirai.classList.remove('on'); baris.hidden = true; segera(); }
    if (tik > 0.1) {
      tik = 0; if (me && benda.size) {
        gambarAksi(); gambarSandal();
        for (const b of benda.values()) if (b.layar || (b.obj && (pegang.has(b.id) || !b.siap))) letakkan(b);
        if (kait.kendara && kait.orang) { let n = 99; for (const o of kait.orang.values()) n = Math.min(n, Math.hypot(o.x - player.x, o.z - player.z)); kait.kendara.batas = n < 7 ? 4 : 99; }
        const rak = rakku(); if (tadiDi && !S.didalam && gedung.get(tadiDi)?.keluar) toast(gedung.get(tadiDi).keluar); tadiDi = S.didalam; if (menunggu && t - menunggu.at > 4000) menunggu = null;
        const duduk = new Set(), tanpa = new Set(alas.keys()); for (const [b, id] of pegang) if (benda.get(b)?.jenis === 'duduk') duduk.add(id); const motor = new Set(); for (const [b, id] of pegang) if (benda.get(b)?.jenis === 'motor') motor.add(id); for (const [id, l] of laku) if (l.sampai < t) laku.delete(id);
        const atur = (id, o) => { if (o && o.userData) { o.userData.sikap = motor.has(id) ? 'motor' : duduk.has(id) ? 'duduk' : laku.get(id)?.pose || null; o.userData.tanpaAlas = tanpa.has(id); } }; atur(me.id, S.charObj); if (kait.orang) for (const [id, o] of kait.orang) atur(id, o.obj);
        const iz = kait.kendara && status?.izin?.sampai ? `Izin motor: ${sisaMenit(status.izin.sampai)} menit lagi` : null, w = iz || (tugas && !kait.sibuk ? (tugas.langkah === 'sapu' ? `Sapu ${tugas.nama}: ${tugas.titik.filter(p => p.ok).length} dari ${tugas.titik.length}` : tugas.langkah === 'buang' ? 'Buang sampahnya ke tempat sampah di Gudang' : 'Kembalikan sapu ke Gudang') : null), bg = giat && !w ? benda.get(giat.b) : null, w2 = w || (bg ? (sasaran === bg ? `${giat.nama}: tekan tombol besar` : `${giat.nama}: ${bg.nama}, ${meter(bg)} m`) : rak && rak.j > 4 && !kait.kendara ? `Sandalmu di depan ${bangunan(rak.g).name.split(' & ')[0]}, ${Math.round(rak.j)} m` : null); baris.classList.toggle('giat', !!bg && !kait.sibuk); if (!kait.sibuk) { if (w2) baris.textContent = w2; baris.hidden = !w2; }
        for (const b of benda.values()) if (b.obj && b.obj.parent === G) b.obj.visible = S.didalam === b.g || Math.hypot(b.x - player.x, b.z - player.z) < 26;
        const cc = sasaran || (rak && rak.j < 12 ? rak : null); cincin.visible = !!cc; if (cc) cincin.position.set(cc.x, (S.tinggi(cc.x, cc.z, cc.lt || 0) || 0) + 0.06, cc.z);
        const tb = giat && !kait.sibuk ? benda.get(giat.b) : null; tanda.visible = !!tb && (tb.lt || 0) === (S.tingkat || 0) && setempat(tb); if (tanda.visible) tanda.position.set(tb.x, tinggi(tb) + 1.75, tb.z);
      }
    }
    if (tanda.visible) { tanda.rotation.y = t / 500; tanda.scale.setScalar(1 + Math.sin(t / 220) * 0.12); tanda.scale.y *= 1.5; }
    if (cincin.visible) cincin.scale.setScalar(1 + Math.sin(t / 180) * 0.09);
    if (me && benda.size) gambarMotor(); const h = punyaku(); if (h && h.jenis === 'pindah') gambarBayang(h); if (h && h.alat && h.obj && ayun > 0) { ayun = Math.max(0, ayun - dt * 2.2); h.obj.rotation.set(0.55 * Math.min(1, ayun * 3), 0, Math.sin(ayun * 14) * 0.35); h.obj.position.z = 0.1 + 0.18 * Math.min(1, ayun * 3); }
    requestAnimationFrame(putaran);
  }
  requestAnimationFrame(putaran);
})();
