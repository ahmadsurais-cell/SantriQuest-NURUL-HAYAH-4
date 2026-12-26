/* Tahap 1 (Pondasi) aturan game di layar pemain: Tombol Aksi, alas kaki di Batas Suci, Tas, status, XP, dan Koin.
   Dimuat server game setelah main-bareng.js. Semua hitungan ada di server (server/src/pondok.js); berkas ini hanya
   menggambar bendanya, menawarkan aksi yang mungkin, dan mengirim tindakan pemain. */
(() => {
  const S = window.SQ;
  if (!S || !S.kait) return;
  const { THREE, scene, player, openModal, toast, kait, el } = S, DEG = Math.PI / 180;
  const css = document.createElement('style');
  css.textContent = `
  #b-aksi{position:fixed;right:max(10px,env(safe-area-inset-right));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 56px);z-index:4;min-width:64px;height:52px;padding:0 18px;border-radius:999px;font-size:14px;white-space:nowrap}
  #b-aksi[hidden],#pk-lain[hidden],#pk-tugas[hidden]{display:none}
  #pk-lain{position:fixed;right:max(10px,env(safe-area-inset-right));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 116px);z-index:4;display:flex;flex-direction:column;gap:6px;align-items:flex-end}
  #pk-lain button{padding:8px 12px;font-size:12.5px}
  body.menu-buka #b-aksi,body.menu-buka #pk-lain,body.editing #b-aksi,body.editing #pk-lain,body.editing #pk-tugas{display:none}
  #pk-tugas{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:4;pointer-events:none;background:rgba(18,51,38,.86);color:#fff;border-radius:999px;padding:7px 14px;font-size:12.5px;font-weight:600;white-space:nowrap}
  @media (max-width:600px) and (orientation:portrait){#pk-tugas{top:calc(max(10px,env(safe-area-inset-top)) + 100px)}}
  #pk-bar{display:flex;flex-direction:column;gap:3px;margin-left:2px}
  #pk-bar span{display:block;width:46px;height:5px;border-radius:4px;background:rgba(0,0,0,.13);overflow:hidden}
  #hud #pk-bar i{display:block;height:100%;border-radius:4px;transition:width .4s}
  #hud.pk{pointer-events:auto;cursor:pointer}
  #pk-tirai{position:fixed;inset:0;z-index:8;background:#0b1a14;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:600;opacity:0;pointer-events:none;transition:opacity .5s}
  #pk-tirai.on{opacity:1}
  .pk-baris{display:grid;grid-template-columns:78px 1fr 34px;gap:8px;align-items:center;font-size:13px;margin:0 0 7px}
  .pk-baris span{height:9px;border-radius:6px;background:#e6efe8;overflow:hidden}.pk-baris span i{display:block;height:100%}
  .pk-besar{font-size:20px;font-weight:800;color:#0E7A4F}
  .pk-tas{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 10px}
  .pk-tas button{padding:8px 4px;font-size:11.5px;min-height:46px;box-shadow:none;background:#eef4ef}.pk-tas button:disabled{background:#f6f8f6;color:#aab5ae;cursor:default}
  .pk-kecil{color:#5d6b62;font-size:12.5px;margin:0 0 8px}`;
  document.head.appendChild(css);

  // ---------- keadaan dari server ----------
  let me = null, aturan = {}, rapikan = false, status = null, tugas = null, sampai = 0;
  const benda = new Map(), gedung = new Map(), pegang = new Map(), alas = new Map(), oleh = new Map();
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
    if (!b.obj) return; const id = pegang.get(b.id), t = id == null ? null : tokohOf(id);
    if (id != null && b.jenis !== 'duduk') {
      if (!t) { b.obj.visible = false; return; }
      if (b.obj.parent !== t) t.add(b.obj); b.obj.visible = true;
      if (b.alat) { b.obj.position.set(-0.27, 0.04, 0.1); b.obj.rotation.set(0.1, 0, 0.05); } else { b.obj.position.set(0, b.rupa === 'papan' ? 0.03 : 0.42, b.rupa === 'papan' ? 0.62 : 0.5); b.obj.rotation.set(0, 0, 0); }
    } else { if (b.obj.parent !== G) G.add(b.obj); b.obj.position.set(b.x, tinggi(b), b.z); b.obj.rotation.set(0, b.a, 0); }
    b.siap = true;
  }
  const tokohOf = id => (me && id === me.id ? S.charObj : kait.orang && kait.orang.get(id)?.obj) || null;
  // Titik debu yang harus disapu, tanda tujuan, dan bayangan tempat menaruh benda
  const debu = [], cincin = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 28), new THREE.MeshBasicMaterial({ color: '#F5B301', transparent: true, opacity: 0.9, depthWrite: false })); cincin.rotation.x = -Math.PI / 2; cincin.visible = false; G.add(cincin);
  const gumpal = new THREE.CircleGeometry(0.4, 14), debuM = new THREE.MeshBasicMaterial({ color: '#6b5236', transparent: true, opacity: 0.72, depthWrite: false });
  function gambarDebu() {
    while (debu.length) G.remove(debu.pop()); if (!tugas || tugas.langkah !== 'sapu') return;
    tugas.titik.forEach((p, i) => { if (p.ok) return; const g = new THREE.Group(), y = S.tinggi(p.x, p.z, 0) || 0; for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(gumpal, debuM), r = k ? 0.24 : 0, t = k * 1.7 + i; m.rotation.x = -Math.PI / 2; m.position.set(Math.cos(t) * r, 0.034 + k * 0.004, Math.sin(t) * r); m.scale.setScalar(k ? 0.45 + (k % 2) * 0.2 : 1); g.add(m); } for (let k = 0; k < 4; k++) kt(g, k % 2 ? '#9db36a' : '#d8d2c2', Math.cos(k * 1.9 + i) * 0.2, 0.025, Math.sin(k * 1.9 + i) * 0.2, 0.07, 0.012, 0.04).rotation.y = k; g.position.set(p.x, y, p.z); g.userData.i = i; G.add(g); debu.push(g); });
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
      const t = me && id === me.id ? S.charObj : kait.orang?.get(id); if (!t || !bangunan(g)) continue; ada.add(id); if (sandal.get(id)?.g === g) continue;
      hapusSandal(id); const p = titikRak(g, id), o = new THREE.Group(), c = ['#2a5d8a', '#8f3a3f', '#3a3a3a', '#2f7d4f', '#a9783a', '#6b4a7a'][id % 6];
      for (const s of [-1, 1]) { kt(o, '#2b2b2b', s * 0.065, 0.012, 0, 0.09, 0.024, 0.25); kt(o, c, s * 0.065, 0.028, 0, 0.082, 0.012, 0.24); kt(o, c, s * 0.065, 0.055, 0.03, 0.094, 0.03, 0.045); }
      o.position.set(p.x, S.tinggi(p.x, p.z, 0) || 0, p.z); o.rotation.y = p.a; G.add(o); sandal.set(id, { g, o });
    }
    for (const id of [...sandal.keys()]) if (!ada.has(id)) hapusSandal(id);
  }
  function hapusSandal(id) { const s = sandal.get(id); if (s) { G.remove(s.o); sandal.delete(id); } }
  /** Tempat sandal: berderet di samping pintu depan gedung, bergeser menurut nomor pemain. */
  function titikRak(g, id) { const p = (S.pintuSemua && S.pintuSemua(g)[0]) || { x: bangunan(g).x, z: bangunan(g).z, nx: 0, nz: 1, w: 1 }, n = id % 12, u = (n % 2 ? 1 : -1) * (p.w / 2 + 0.35 + Math.floor(n / 2) * 0.32), j = 0.45; return { x: p.x + p.nx * j - p.nz * u, z: p.z + p.nz * j + p.nx * u, a: Math.atan2(p.nx, p.nz) }; }

  // ---------- layar ----------
  const tb = el('button', {}); tb.id = 'b-aksi'; tb.className = 'gold'; tb.type = 'button'; tb.hidden = true; tb.title = 'Tombol Aksi (F)';
  const lain = el('div'); lain.id = 'pk-lain'; lain.hidden = true; const baris = el('div'); baris.id = 'pk-tugas'; baris.hidden = true; const tirai = el('div'); tirai.id = 'pk-tirai';
  document.body.append(tb, lain, baris, tirai); for (const e of [tb, lain]) for (const ev of ['pointerdown', 'touchstart']) e.addEventListener(ev, x => x.stopPropagation(), { passive: true });
  const hud = document.getElementById('hud'), bar = el('div'); bar.id = 'pk-bar'; bar.title = 'Tenaga, Kenyang, dan Kerapian'; const STAT = [['tenaga', 'Tenaga', '#F5B301'], ['kenyang', 'Kenyang', '#e0702f'], ['rapi', 'Kerapian', '#2f8fd0']];
  bar.append(...STAT.map(([k, n, c]) => { const s = document.createElement('span'), i = document.createElement('i'); i.style.background = c; i.dataset.k = k; s.title = n; s.append(i); return s; })); if (hud) { hud.append(bar); bar.hidden = true; }
  const menu = document.getElementById('menu'), bTas = el('button', { text: 'Tas dan Status' }); bTas.id = 'b-tas'; bTas.type = 'button'; bTas.hidden = true; if (menu) menu.insertBefore(bTas, menu.firstChild);
  const T = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };

  let panel = null;
  function bukaTas() {
    if (!status) return; panel = document.createElement('div'); isiTas(); openModal('Tas dan Status', panel);
  }
  function isiTas() {
    if (!panel) return; const s = status, t = s.tingkat; panel.textContent = '';
    panel.append(T('div', `Tingkat ${t.no} · ${t.gelar}`, 'pk-besar'), T('p', `${s.xp} XP${t.naik ? `, naik Tingkat pada ${t.naik} XP` : ''} · ${s.koin} Koin`, 'pk-kecil'));
    for (const [k, n, c] of STAT) { const d = T('div', null, 'pk-baris'), b = T('span'), i = T('i'); i.style.cssText = `width:${s[k]}%;background:${c}`; b.append(i); d.append(T('b', n), b, T('small', s[k])); panel.append(d); }
    panel.append(T('b', `Tas (${s.tas.length} dari ${aturan.tas || 12})`)); const g = T('div', null, 'pk-tas');
    for (let i = 0; i < (aturan.tas || 12); i++) { const b = s.tas[i], e = T('button', b ? b.nama : 'Kosong'); e.type = 'button'; e.disabled = !b; if (b) e.onclick = () => pilihBarang(i, b); g.append(e); } panel.append(g);
    panel.append(T('p', `Hari ini: ${s.xpHari} dari ${aturan.xpHari} XP, ${s.koinHari} dari ${aturan.koinHari} Koin, ${s.sapu} dari ${aturan.sapu} ruangan disapu, makan ${s.makan} dari 3 kali.`, 'pk-kecil'));
    panel.append(T('p', s.tutup === 'malam' ? 'Hadiah berhenti selama istirahat malam, sampai pukul 04.00.' : s.tutup === 'sekolah' ? 'Hadiah kerja pondok berhenti selama jam sekolah. Belajar tetap terbuka.' : 'Koin hanya untuk di dalam game dan tidak bisa dibeli.', 'pk-kecil'));
  }
  function pilihBarang(i, b) { panel.textContent = ''; const pakai = T('button', b.pakai, 'pri'), buang = T('button', 'Keluarkan dari Tas'), batal = T('button', 'Kembali'); const d = T('div'); d.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'; for (const e of [pakai, buang, batal]) e.type = 'button'; pakai.onclick = () => kirim('tas', { i }); buang.onclick = () => kirim('tas', { i, buang: 1 }); batal.onclick = isiTas; d.append(pakai, buang, batal); panel.append(T('div', b.nama, 'pk-besar'), d); }
  bTas.onclick = bukaTas; if (hud) hud.addEventListener('click', bukaTas);
  function gambarStatus() { if (!status) return; bar.hidden = false; bTas.hidden = false; hud?.classList.add('pk'); for (const i of bar.querySelectorAll('i')) { i.style.width = status[i.dataset.k] + '%'; i.style.opacity = status[i.dataset.k] < aturan.rendah ? 0.55 : 1; } if (panel && panel.isConnected && !document.getElementById('modal').hidden) isiTas(); }

  // ---------- aksi yang mungkin sekarang ----------
  const jarak = p => Math.hypot(p.x - player.x, p.z - player.z), DEKAT = () => aturan.jarak || 1.5;
  let sasaran = null;   // tujuan yang diberi cincin emas
  const tamu = () => !!me && !me.can.includes('main');
  /** Daftar aksi: yang pertama untuk Tombol Aksi. `samping` tampil sebagai tombol kecil di atasnya; pilihan setara membuka daftar pendek. */
  function pilihan() {
    sasaran = null; const h = punyaku(); if (!me || !status || sampai > performance.now() || S.mode !== 'follow') return null;
    if (h && h.jenis === 'duduk') return { satu: ['Berdiri', () => kirim('selesai')] };
    if (h && h.jenis === 'pindah') { const p = gambarBayang(h); return { satu: ['Taruh', () => { const q = gambarBayang(h); if (q) kirim('taruh', { x: q.x, z: q.z, h: q.h }); }], samping: [['Putar', () => { putar += Math.PI / 4; }], ['Batal', () => kirim('letakkan')]], redup: p && !p.boleh }; }
    if (h && h.alat === 'sapu') {
      const samping = [['Kembalikan sapu', () => kirim('letakkan')]], g = gedung.get(h.g), q = keDenah(h.g, player.x, player.z);
      if (!tugas) { const r = Object.entries(g.ruang).find(([, r]) => dalam(r.kotak, q)); return { satu: r && S.didalam === h.g ? [`Sapu ${r[1].nama}`, () => kirim('mulai', { ruang: r[0] })] : null, samping }; }
      if (tugas.langkah === 'sapu') { let j = 1e9, i = -1; tugas.titik.forEach((p, k) => { if (!p.ok && jarak(p) < j) { j = jarak(p); i = k; } }); sasaran = tugas.titik[i]; return { satu: j < DEKAT() ? ['Sapu', () => { ayun = 1; kirim('usap', { i }); }] : null, samping }; }
      if (tugas.langkah === 'buang') { const t = [...benda.values()].find(b => b.jenis === 'tong' && b.g === h.g); sasaran = t; return { satu: t && jarak(t) < DEKAT() ? ['Buang sampah', () => kirim('buang', { b: t.id })] : null, samping }; }
      sasaran = h; return { satu: jarak(h) < DEKAT() + 0.3 ? ['Kembalikan sapu', () => kirim('kembali')] : null };
    }
    let b = null, j = DEKAT(); for (const o of benda.values()) { if (o.jenis === 'tong' || (o.lt || 0) !== (S.tingkat || 0) || pegang.has(o.id) || (tamu() && o.jenis !== 'duduk')) continue; const n = jarak(o); if (n < j) { j = n; b = o; } }
    if (!b) return null; const k = b.id, nama = b.nama.toLowerCase();
    if (b.jenis === 'duduk') return { satu: ['Duduk', () => { asal = { x: player.x, z: player.z }; kirim('duduk', { b: k }); }] };
    if (b.jenis === 'bawa') return { satu: ['Ambil sapu', () => kirim('ambil', { b: k })] };
    if (b.jenis === 'air') return { daftar: [['Minum', () => kirim('minum', { b: k })], ['Isi botol ke Tas', () => kirim('isi', { b: k })]] };
    if (b.jenis === 'makan') return { satu: ['Makan gratis', () => kirim('makan', { b: k })] };
    if (b.jenis === 'mandi') return { satu: ['Mandi', () => kirim('mandi', { b: k })] };
    if (b.jenis === 'pindah') { const a = [`Angkat ${nama}`, () => { putar = 0; kirim('angkat', { b: k }); }]; return rapikan ? { daftar: [a, ['Rapikan ruangan', () => kirim('rapikan', { area: b.area })]], ket: oleh.get(k) && `Terakhir dipindah: ${oleh.get(k)}` } : { satu: a }; }
    return null;
  }
  let kini = null, terbukaDaftar = false, tanda = '';
  function gambarAksi() {
    const o = pilihan(); if (!o || !o.daftar) terbukaDaftar = false; kini = o;
    const utama = o && (o.satu ? o.satu[0] : o.daftar ? (terbukaDaftar ? 'Tutup' : 'Aksi') : null), kecil = o ? (o.daftar ? (terbukaDaftar ? o.daftar : []) : o.samping || []) : [], baru = [utama, o && o.redup ? 1 : 0, ...kecil.map(x => x[0])].join('|');
    if (baru === tanda) return; tanda = baru; tb.hidden = !utama; if (utama) tb.textContent = utama; tb.style.opacity = o && o.redup ? 0.55 : 1;
    lain.textContent = ''; lain.hidden = !kecil.length; if (o && o.ket && terbukaDaftar) lain.append(T('small', o.ket, 'pk-kecil')); kecil.forEach(([n], i) => { const e = T('button', n); e.type = 'button'; e.onclick = () => { const p = kini && (kini.daftar || kini.samping); terbukaDaftar = false; if (p && p[i]) p[i][1](); segera(); }; lain.append(e); });
  }
  const segera = () => { tanda = ' '; gambarAksi(); };
  function tekan() { if (!kini) return; if (kini.satu) kini.satu[1](); else if (kini.daftar) { terbukaDaftar = !terbukaDaftar; segera(); } }
  tb.onclick = tekan; addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !tb.hidden) { e.preventDefault(); tekan(); } });

  // ---------- alas kaki di Batas Suci ----------
  const perlu = g => gedung.get(g)?.alas, alasku = () => (me && alas.get(me.id)) || null; let menunggu = null, sudahMasuk = false, ingat = 0;
  const kunciPintu = b => !!me && !!perlu(b.id) && alasku() !== b.id;
  function lepasAlas(g, lalu) { menunggu = { g, lalu, at: performance.now() }; kirim('alas', { g }); }
  /** Dipasang saat main bareng tersambung; tanpa server, pintu tetap seperti biasa. */
  function pasangPintu(v) {
    kait.labelMasuk = v ? b => (kunciPintu(b) ? (perlu(b.id) === 'sandal' ? 'Ganti sandal' : 'Lepas alas kaki') : null) : null;
    kait.sebelumMasuk = v ? b => { if (!kunciPintu(b)) return true; lepasAlas(b.id, () => S.lewatPintu()); return false; } : null;
    kait.tahan = v ? (p, sx, sz) => { const g = S.dalamDi(p.x, p.z); if (!g || !perlu(g) || alasku() === g || S.dalamDi(sx, sz) === g) return false; if (performance.now() - ingat > 3500) { ingat = performance.now(); toast(perlu(g) === 'sandal' ? 'Batas Suci. Ganti dulu dengan sandal kamar mandi.' : 'Batas Suci. Lepas dulu alas kakimu, ya.'); } return true; } : null;
  }

  // ---------- benda yang dipindahkan menghalangi jalan ----------
  const JARI = { kursi: 0.46, papan: 0.62, kerucut: 0.36 }; let terjepit = 0, bebasSampai = 0;
  kait.benturan = (p, dt) => {
    if (!S.didalam || performance.now() < bebasSampai) return; let kena = false;
    for (const b of benda.values()) { if (b.jenis !== 'pindah' || pegang.has(b.id)) continue; const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), r = JARI[b.rupa]; if (d >= r) continue; kena = true; const k = d < 1e-4 ? 0 : r / d; p.x = k ? b.x + dx * k : b.x + r; p.z = k ? b.z + dz * k : b.z; }
    terjepit = kena ? terjepit + dt : 0; if (terjepit > 3) { terjepit = 0; bebasSampai = performance.now() + 2500; }   // terkurung benda: boleh menembus sebentar
  };

  // ---------- pesan server ----------
  let asal = null, ayun = 0;
  kait.bangun = () => { if (kait.duduk && !kait.berdiri) { kait.berdiri = true; kirim('selesai'); } };
  function terapkanDuduk() {
    const h = punyaku(), d = h && h.jenis === 'duduk' ? h : null;
    if (d) { if (!asal) asal = { x: player.x, z: player.z }; kait.berdiri = false; kait.duduk = { x: d.x, z: d.z, a: d.a }; } else if (kait.duduk) { kait.duduk = null; if (asal && Math.hypot(asal.x - player.x, asal.z - player.z) < 3) { player.x = asal.x; player.z = asal.z; } asal = null; }
    kait.laju = h && h.berat ? 0.5 : 1;
  }
  function kosongkan() { for (const b of benda.values()) if (b.obj) b.obj.removeFromParent(); benda.clear(); gedung.clear(); pegang.clear(); alas.clear(); oleh.clear(); tugas = null; gambarDebu(); gambarBayang(null); for (const id of [...sandal.keys()]) hapusSandal(id); terapkanDuduk(); }
  addEventListener('sq:pesan', e => {
    const m = e.detail; if (!m) return;
    if (m.t === 'halo') { me = m.saya; status = null; kosongkan(); }
    else if (m.t === 'pondok') {
      kosongkan(); aturan = m.aturan; rapikan = m.rapikan; for (const g of m.gedung) gedung.set(g.g, g);
      for (const b of m.benda) { const r = rupaOf(b); benda.set(b.id, { ...b, obj: r ? buat(r) : null }); }
      for (const [b, id] of m.pegang) pegang.set(b, id); for (const [id, g] of m.alas) alas.set(id, g); for (const [b, n] of m.oleh || []) oleh.set(b, n);
      for (const b of benda.values()) letakkan(b); gambarGaris(); pasangPintu(true); terapkanDuduk(); segera();
    } else if (m.t === 'status') { status = m; kait.lelah = m.tenaga < (aturan.rendah || 20); if (me) { if (m.alas) alas.set(me.id, m.alas); else alas.delete(me.id); } gambarStatus(); }
    else if (m.t === 'pegang') { const b = benda.get(m.b); if (m.id == null) pegang.delete(m.b); else pegang.set(m.b, m.id); if (b) letakkan(b); terapkanDuduk(); if (!punyaku()) gambarBayang(null); segera(); }
    else if (m.t === 'taruh') { const b = benda.get(m.b); pegang.delete(m.b); if (b) { b.x = m.x; b.z = m.z; b.a = m.a; letakkan(b); } terapkanDuduk(); if (!punyaku()) gambarBayang(null); segera(); }
    else if (m.t === 'alas') { if (m.g) alas.set(m.id, m.g); else alas.delete(m.id); if (me && m.id === me.id) { sudahMasuk = false; const n = menunggu; menunggu = null; if (n && n.g === m.g && n.lalu && performance.now() - n.at < 4000) n.lalu(); } }
    else if (m.t === 'keluar') { alas.delete(m.id); }
    else if (m.t === 'tugas') { tugas = m.tugas; gambarDebu(); segera(); }
    else if (m.t === 'oleh') { if (m.nama) oleh.set(m.b, m.nama); else oleh.delete(m.b); }
    else if (m.t === 'aksi-tolak') { menunggu = null; toast(m.alasan); }
    else if (m.t === 'aksi-info') toast(m.teks);
    else if (m.t === 'hadiah') toast(m.catatan ? `${m.nama}. ${m.catatan}` : `${m.nama}. ${[m.xp && `+${m.xp} XP`, m.koin && `+${m.koin} Koin`].filter(Boolean).join(', ') || 'Batas hadiah hari ini sudah tercapai'}${m.naik ? `. Naik ke Tingkat ${m.naik.no}, ${m.naik.gelar}!` : ''}`);
    else if (m.t === 'sibuk') { sampai = performance.now() + m.lama; kait.sibuk = m.nama; if (m.nama === 'mandi') { tirai.textContent = 'Mandi di balik pintu tertutup…'; tirai.classList.add('on'); } else { baris.textContent = 'Baca doa, lalu makan dengan tangan kanan…'; baris.hidden = false; } segera(); }
  });

  // ---------- setiap bingkai ----------
  let tik = 0, dulu = performance.now();
  function putaran(t) {
    const dt = Math.min(0.1, (t - dulu) / 1000); dulu = t; tik += dt;
    if (kait.sibuk && t > sampai) { kait.sibuk = null; tirai.classList.remove('on'); baris.hidden = true; segera(); }
    if (tik > 0.1) {
      tik = 0; if (me && benda.size) {
        gambarAksi(); gambarSandal();
        for (const b of benda.values()) if (b.obj && (pegang.has(b.id) || !b.siap)) letakkan(b);
        const g = alasku(); if (g) { if (S.didalam === g) sudahMasuk = true; else if (S.jarakGedung(g) > (sudahMasuk ? 0.9 : 5) && !menunggu) { menunggu = { g: null, at: performance.now() }; kirim('alas', { g: null }); } } if (menunggu && t - menunggu.at > 4000) menunggu = null;
        const duduk = new Set(), tanpa = new Set(alas.keys()); for (const [b, id] of pegang) if (benda.get(b)?.jenis === 'duduk') duduk.add(id);
        const atur = (id, o) => { if (o && o.userData) { o.userData.sikap = duduk.has(id) ? 'duduk' : null; o.userData.tanpaAlas = tanpa.has(id); } }; atur(me.id, S.charObj); if (kait.orang) for (const [id, o] of kait.orang) atur(id, o.obj);
        const w = tugas && !kait.sibuk ? (tugas.langkah === 'sapu' ? `Sapu ${tugas.nama}: ${tugas.titik.filter(p => p.ok).length} dari ${tugas.titik.length}` : tugas.langkah === 'buang' ? 'Buang sampahnya ke tempat sampah di Gudang' : 'Kembalikan sapu ke Gudang') : null; if (!kait.sibuk) { if (w) baris.textContent = w; baris.hidden = !w; }
        for (const b of benda.values()) if (b.obj && b.obj.parent === G) b.obj.visible = S.didalam === b.g || Math.hypot(b.x - player.x, b.z - player.z) < 26;
        cincin.visible = !!sasaran; if (sasaran) cincin.position.set(sasaran.x, (S.tinggi(sasaran.x, sasaran.z, 0) || 0) + 0.06, sasaran.z);
      }
    }
    if (cincin.visible) cincin.scale.setScalar(1 + Math.sin(t / 180) * 0.09);
    const h = punyaku(); if (h && h.jenis === 'pindah') gambarBayang(h); if (h && h.alat && h.obj && ayun > 0) { ayun = Math.max(0, ayun - dt * 2.2); h.obj.rotation.set(0.55 * Math.min(1, ayun * 3), 0, Math.sin(ayun * 14) * 0.35); h.obj.position.z = 0.1 + 0.18 * Math.min(1, ayun * 3); }
    requestAnimationFrame(putaran);
  }
  requestAnimationFrame(putaran);
})();
