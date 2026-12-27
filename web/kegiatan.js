/* Alat dan gerakan kecil selama kegiatan: kain lap, sikat gigi, pel, gembor, kardus, air, busa, dan kilau saat selesai.
   Dimuat server game setelah pondok.js. Server hanya mengirim { t: 'laku', id, k, lama }; semua yang tampak digambar di sini,
   untuk pemain sendiri dan pemain lain. Kegiatan baru di server/src/pondok-benda.js cukup ditambah satu baris di ALAT. */
(() => {
  const S = window.SQ;
  if (!S || !S.kait) return;
  const { THREE, kait } = S, V = (x, y, z) => new THREE.Vector3(x, y, z), ATAS = V(0, 1, 0);
  const warna = new Map(), W = (c, o) => { const k = c + (o || ''); if (!warna.has(k)) warna.set(k, new THREE.MeshLambertMaterial({ color: c, ...(o && { transparent: true, opacity: o, depthWrite: false }) })); return warna.get(k); };
  const kubus = new THREE.BoxGeometry(1, 1, 1), tabung = new THREE.CylinderGeometry(1, 1, 1, 14), corong = new THREE.CylinderGeometry(1, 0.78, 1, 16, 1, true), bola = new THREE.SphereGeometry(1, 10, 8), cakram = new THREE.CircleGeometry(1, 24), intan = new THREE.OctahedronGeometry(1);
  const benda = (g, geo, c, x, y, z, w, h, d, o) => { const m = new THREE.Mesh(geo, W(c, o)); m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = !o; g.add(m); return m; };
  const grup = (g, f) => { const o = new THREE.Group(); f(o); g.add(o); return o; };

  // ---------- bagian yang dipakai beberapa kegiatan ----------
  /** Tetes air dari `dari()` ke `ke()`, melengkung karena jatuh. */
  const air = (n, dari, ke, besar = 0.014) => ({ buat(g) { this.d = Array.from({ length: n }, () => benda(g, bola, '#9fd8f2', 0, 0, 0, besar, besar * 1.5, besar, 0.85)); }, putar(f) { const a = dari(f), b = ke(f); this.d.forEach((m, i) => { const u = (f.t * 1.9 + i / n) % 1; m.visible = !!a && !!b; if (!m.visible) return; m.position.lerpVectors(a, b, u); m.position.y = a.y + (b.y - a.y) * u * u; m.position.x += Math.sin(i * 7.3) * 0.02 * u; m.position.z += Math.cos(i * 5.1) * 0.02 * u; }); } });
  /** Busa yang membesar dan pecah di sekitar satu titik. */
  const busa = (n, di, sebar = 0.07, besar = 0.022) => ({ buat(g) { this.d = Array.from({ length: n }, () => benda(g, bola, '#ffffff', 0, 0, 0, 1, 1, 1, 0.82)); }, putar(f) { const p = di(f); this.d.forEach((m, i) => { const u = (f.t * 0.9 + i * 0.37) % 1, r = besar * Math.sin(u * Math.PI) * (0.6 + (i % 3) * 0.3); m.scale.setScalar(Math.max(1e-4, r)); m.position.set(p.x + Math.sin(i * 2.4) * sebar, p.y + u * 0.05 + (i % 3) * 0.012, p.z + Math.cos(i * 2.4) * sebar); }); } });
  /** Lantai yang mengilap setelah disikat atau dipel. */
  const basah = c => ({ buat(g) { this.m = benda(g, cakram, c, 0, 0.012, 0.72, 0.01, 0.01, 1, 0.34); this.m.rotation.x = -Math.PI / 2; }, putar(f) { const r = 0.2 + 0.62 * Math.min(1, f.u * 1.3); this.m.scale.set(r, r * 0.8, 1); } });
  const tengah = f => f.R.clone().add(f.L).multiplyScalar(0.5);
  /** Benda yang dipegang satu tangan atau di antara dua tangan. */
  const pegang = (isi, di, putar) => ({ buat(g) { this.g = grup(g, isi); }, putar(f) { this.g.position.copy(di(f)); if (putar) putar(this.g, f); } });
  const kain = c => pegang(g => { benda(g, kubus, c, 0, 0, 0, 0.15, 0.022, 0.12); benda(g, kubus, c, 0.02, 0.016, 0.01, 0.1, 0.018, 0.09); }, f => f.R.clone().add(V(0, -0.035, 0.03)));
  /** Alat bergagang: kepalanya di lantai depan, gagangnya melewati kedua tangan. */
  const gagang = kepala => ({ buat(g) { this.g = grup(g, o => { benda(o, tabung, '#c79a5a', 0, 0.62, 0, 0.012, 1.24, 0.012); benda(o, tabung, '#2f7fd0', 0, 1.2, 0, 0.015, 0.12, 0.015); }); this.k = grup(g, kepala); }, putar(f) { const m = tengah(f), p = V(Math.sin(f.t * 1.8) * 0.16, 0.03, 0.72 + Math.sin(f.t * 3.6) * 0.12); this.k.position.copy(p); this.k.rotation.y = Math.sin(f.t * 1.8) * 0.3; this.g.position.copy(p); this.g.quaternion.setFromUnitVectors(ATAS, m.sub(p).normalize()); } });
  const baju = g => ['#f3f1ea', '#2f7d4f', '#e8e2d2', '#34506e'].forEach((c, i) => benda(g, kubus, c, 0, i * 0.028, 0, 0.23 - i * 0.006, 0.026, 0.17));
  const pasangan = g => { for (const s of [-1, 1]) { benda(g, kubus, '#2b2b2b', s * 0.05, 0, 0, 0.075, 0.018, 0.2); benda(g, kubus, '#2a5d8a', s * 0.05, 0.014, 0, 0.068, 0.012, 0.19); benda(g, kubus, '#2a5d8a', s * 0.05, 0.034, 0.03, 0.078, 0.024, 0.035); } };
  const ember = c => g => { const e = benda(g, corong, c, 0, 0.14, 0, 0.14, 0.28, 0.14); e.material = e.material.clone(); e.material.side = THREE.DoubleSide; benda(g, tabung, c, 0, 0.01, 0, 0.108, 0.02, 0.108); };
  const corot = f => f.R.clone().add(V(0.015, -0.03, 0.31)), kertas = g => { benda(g, kubus, '#8a5a3c', 0, 0, 0, 0.17, 0.012, 0.23); benda(g, kubus, '#fdfdf8', 0, 0.009, 0.008, 0.15, 0.006, 0.2); for (let i = 0; i < 4; i++) benda(g, kubus, '#7a8894', 0, 0.0135, -0.05 + i * 0.035, 0.11, 0.002, 0.008); benda(g, kubus, '#aeb6bd', 0, 0.014, -0.1, 0.06, 0.012, 0.025); };
  const catatan = () => pegang(kertas, f => f.L.clone().add(V(-0.05, 0.03, 0.07)), g => g.rotation.set(0.5, 0, 0));

  /** Alat dan efek tiap kegiatan. `kilau: 1` = kilau kecil saat hampir selesai. */
  const ALAT = {
    cuci: { isi: [() => air(9, f => tengah(f).add(V(0, 0.16, 0.03)), f => tengah(f).add(V(0, -0.24, 0.03))), () => busa(9, tengah, 0.06)] },
    sikatgigi: { isi: [() => pegang(g => { benda(g, kubus, '#2f8fd0', 0, 0, 0, 0.16, 0.011, 0.013); benda(g, kubus, '#ffffff', 0.068, 0.012, 0, 0.034, 0.016, 0.013); }, f => f.mulut.clone().add(V(-0.05 + Math.sin(f.t * 11) * 0.014, 0, 0.02)), g => g.rotation.set(0, 0.5, 0.05)), () => busa(5, f => f.mulut, 0.018, 0.013)] },
    cermin: { kilau: 1 },
    keran: { isi: [() => air(10, f => tengah(f).add(V(0, 0.05, 0.02)), f => tengah(f).add(V(0, -0.45, 0.06)))] },
    gayung: { isi: [() => pegang(g => { const e = benda(g, corong, '#e0702f', 0, 0, 0.1, 0.075, 0.1, 0.075); e.material = e.material.clone(); e.material.side = THREE.DoubleSide; benda(g, tabung, '#e0702f', 0, -0.045, 0.1, 0.058, 0.01, 0.058); benda(g, kubus, '#e0702f', 0, 0.03, -0.02, 0.025, 0.016, 0.17); }, f => f.R.clone().add(V(0, 0, 0.05)), g => g.rotation.set(0.75, 0, 0)), () => air(12, f => f.R.clone().add(V(0, -0.05, 0.22)), f => V(f.R.x * 0.6, 0.02, 0.3), 0.017)] },
    sikat: { kilau: 1, isi: [() => gagang(g => { benda(g, kubus, '#2f7fd0', 0, 0.02, 0, 0.26, 0.04, 0.09); benda(g, kubus, '#f1efe6', 0, -0.012, 0, 0.24, 0.03, 0.075); }), () => busa(12, f => V(Math.sin(f.t * 1.8) * 0.16, 0.02, 0.74 + Math.sin(f.t * 3.6) * 0.12), 0.17, 0.03), () => basah('#cfe9f5')] },
    pel: { kilau: 1, isi: [() => gagang(g => { benda(g, kubus, '#8b9299', 0, 0.03, 0, 0.2, 0.03, 0.05); for (let i = -4; i <= 4; i++) benda(g, kubus, i % 2 ? '#e9e4d6' : '#d6cfbd', i * 0.032, 0, 0.02 * (i % 2), 0.03, 0.05, 0.17); }), () => basah('#bfe3f2')] },
    lap: { kilau: 1, isi: [() => kain('#e9b949')] }, lapkomputer: { kilau: 1, isi: [() => kain('#6fb7d6')] }, papannama: { kilau: 1, isi: [() => kain('#e9b949')] },
    lapsatir: { kilau: 1, isi: [() => kain('#6fb7d6')] }, lapkaca: { kilau: 1, isi: [() => kain('#f3f1ea')] }, rapikitab: { kilau: 1, isi: [() => pegang(g => { for (const [i, c] of ['#0b5a3b', '#8a2f2f', '#2a4d7a'].entries()) { benda(g, kubus, c, 0, i * 0.032, 0, 0.2, 0.03, 0.15); benda(g, kubus, '#f4ecd6', 0.004, i * 0.032, 0.004, 0.196, 0.022, 0.15); } }, f => tengah(f).add(V(0, -0.02, 0.05)))] }, kultum: {},
    sapusajadah: { kilau: 1, isi: [() => gagang(g => { for (let i = -4; i <= 4; i++) benda(g, kubus, i % 2 ? '#d7b36a' : '#c79f52', i * 0.03, 0.03, 0, 0.032, 0.1, 0.05); })] },
    papan: { kilau: 1, isi: [() => pegang(g => { benda(g, kubus, '#2a5d8a', 0, 0, 0, 0.15, 0.06, 0.035); benda(g, kubus, '#e8e4da', 0, 0, 0.026, 0.15, 0.06, 0.02); }, f => f.R.clone().add(V(0, 0.05, 0.05)))] },
    server: { isi: [catatan] }, cetak: { isi: [() => pegang(g => { for (let i = 0; i < 3; i++) benda(g, kubus, i % 2 ? '#f3f3ee' : '#ffffff', i * 0.004, i * 0.012, 0, 0.17, 0.01, 0.23); }, f => f.L.clone().add(V(-0.05, 0.03, 0.07)), g => g.rotation.set(0.5, 0, 0))] }, toren: { isi: [catatan] }, piala: { kilau: 1 },
    gudang: { isi: [() => pegang(g => { benda(g, kubus, '#c49a62', 0, 0, 0, 0.25, 0.2, 0.22); benda(g, kubus, '#e3cf9f', 0, 0.101, 0, 0.05, 0.004, 0.222); benda(g, kubus, '#e3cf9f', 0, 0.03, 0.111, 0.05, 0.14, 0.004); }, f => tengah(f).add(V(0, 0.03, 0.06)))] },
    bukutamu: { isi: [() => pegang(g => { benda(g, kubus, '#0e6a45', 0, 0, 0, 0.27, 0.012, 0.19); for (const s of [-1, 1]) { benda(g, kubus, '#fbf3dc', s * 0.064, 0.01, 0, 0.122, 0.01, 0.176); for (let i = 0; i < 5; i++) benda(g, kubus, '#8a7f68', s * 0.064, 0.016, -0.06 + i * 0.028, 0.09, 0.002, 0.005); } }, f => V((f.L.x + f.R.x) / 2, Math.min(f.L.y, f.R.y) - 0.01, Math.max(f.L.z, f.R.z) + 0.03), g => g.rotation.set(0.35, 0, 0)), () => pegang(g => benda(g, tabung, '#1f3f8f', 0, 0.03, 0, 0.007, 0.13, 0.007), f => f.R.clone().add(V(0.01, 0, 0.03)), g => g.rotation.set(-0.5, 0, 0.35))] },
    kitab: {}, istirahat: {}, salam: {}, rapihadroh: { kilau: 1, isi: [() => kain('#e9b949')] },
    hadroh: { isi: [() => pegang(g => { // rebana berbingkai kayu dengan kepingan kuningan, dipegang tangan kiri dan ditabuh tangan kanan
      const t = (c, y, r, h) => benda(g, tabung, c, 0, y, 0, r, h, r); t('#7a3524', 0, 0.15, 0.06); t('#f1e4c6', 0.031, 0.142, 0.004); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; benda(g, tabung, '#d8b45c', Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15, 0.024, 0.012, 0.024); }
    }, f => f.L.clone().add(V(-0.1, 0.05, 0.05)), g => g.rotation.set(1.15, 0, 0.35))] },
    kasur: { kilau: 1, isi: [() => pegang(g => { for (let i = 0; i < 3; i++) benda(g, kubus, ['#2f7d4f', '#e9e2cc', '#2f7d4f'][i], 0, i * 0.045, 0, 0.3 - i * 0.01, 0.043, 0.22); }, f => tengah(f).add(V(0, -0.02, 0.06)))] },
    lemari: { kilau: 1, isi: [() => pegang(baju, f => tengah(f).add(V(0, -0.02, 0.05)))] }, lipat: { kilau: 1, isi: [() => pegang(baju, f => tengah(f).add(V(0, -0.02, 0.05)))] },
    ember: { isi: [() => pegang(ember('#2f7fd0'), () => V(0, 0, 0.42)), () => ({ buat(g) { this.m = benda(g, cakram, '#9fd8f2', 0, 0.04, 0.42, 0.12, 0.12, 1, 0.9); this.m.rotation.x = -Math.PI / 2; }, putar(f) { this.m.position.y = 0.03 + 0.21 * Math.min(1, f.u * 1.1); this.m.scale.setScalar(0.108 + 0.026 * f.u); } }), () => air(8, () => V(0, 0.62, 0.42), f => V(0, 0.04 + 0.2 * f.u, 0.42), 0.013)] },
    sandal: { kilau: 1, isi: [() => pegang(pasangan, f => tengah(f).add(V(0, -0.03, 0.08)), (g, f) => { g.rotation.y = Math.sin(f.t * 2.2) * 0.3; }), () => ({ buat(g) { this.d = [-0.32, 0.32].map(x => { const o = grup(g, pasangan); o.position.set(x, 0.012, 0.52); return o; }); }, putar(f) { this.d.forEach((o, i) => { o.visible = f.u > 0.3 + i * 0.35; }); } })] },
    jemur: { kilau: 1, isi: [() => pegang(g => { benda(g, kubus, '#f3f1ea', 0, -0.17, 0, 0.26, 0.34, 0.012); benda(g, kubus, '#2f7d4f', 0, -0.32, 0.001, 0.262, 0.03, 0.014); }, f => f.R.clone().add(V(0, 0.05, 0.05)), (g, f) => { g.rotation.set(Math.sin(f.t * 3) * 0.12, 0, Math.sin(f.t * 2.1) * 0.06); })] },
    siram: { isi: [() => pegang(g => { benda(g, tabung, '#2f9b63', 0, -0.05, 0.05, 0.075, 0.15, 0.075); const p = benda(g, tabung, '#2f9b63', 0, -0.01, 0.19, 0.011, 0.2, 0.011); p.rotation.x = 1.05; const k = benda(g, tabung, '#247a4d', 0, 0.045, 0.285, 0.03, 0.02, 0.03); k.rotation.x = 1.05; for (const y of [0.045]) benda(g, kubus, '#247a4d', 0, y, 0.02, 0.02, 0.016, 0.12); }, f => f.R.clone().add(V(0, -0.03, 0.03)), g => g.rotation.set(0.32, 0, 0)), () => air(16, corot, f => corot(f).add(V(Math.sin(f.t * 3) * 0.05, -9, 0.16)).setY(0.1), 0.013)] },
    pungut: { kilau: 1, isi: [() => pegang(g => { benda(g, bola, '#26282d', 0, -0.13, 0, 0.12, 0.13, 0.11); benda(g, tabung, '#26282d', 0, 0, 0, 0.022, 0.06, 0.022); }, f => f.L.clone().add(V(0.03, 0, 0.02)), (g, f) => { g.scale.setScalar(0.75 + 0.3 * f.u); }), () => ({ buat(g) { this.d = [['#e9e2cc', 0.05, 0.6], ['#c4161c', -0.22, 0.52], ['#2f8fd0', -0.05, 0.78], ['#9db36a', 0.24, 0.7], ['#f5b301', 0.16, 0.48]].map(([c, x, z], i) => { const m = benda(g, kubus, c, x, 0.018, z, 0.07, 0.022, 0.045); m.rotation.y = i * 1.3; return m; }); }, putar(f) { this.d.forEach((m, i) => { m.visible = f.u < (i + 0.8) / this.d.length; }); } })] },
    piring: { kilau: 1, isi: [() => pegang(g => { benda(g, tabung, '#fbfaf5', 0, 0, 0, 0.11, 0.012, 0.11); benda(g, tabung, '#e6eef2', 0, 0.007, 0, 0.075, 0.006, 0.075); }, f => tengah(f).add(V(0.03, -0.02, 0.05)), g => g.rotation.set(0.5, 0, 0)), () => pegang(g => benda(g, kubus, '#f5d142', 0, 0, 0, 0.08, 0.035, 0.055), f => f.R.clone().add(V(0, 0, 0.05))), () => busa(10, f => tengah(f).add(V(0.02, 0, 0.05)), 0.08), () => air(6, f => tengah(f).add(V(0, 0.02, 0.06)), f => tengah(f).add(V(0, -0.3, 0.08)))] }
  };
  const kilau = () => ({ buat(g) { const m = new THREE.MeshBasicMaterial({ color: '#ffe680', transparent: true, depthWrite: false }); this.d = [[-0.22, 0.9, 0.5], [0.2, 1.05, 0.46], [0.02, 0.72, 0.6], [0.28, 0.66, 0.55], [-0.12, 1.2, 0.42]].map(([x, y, z]) => { const o = new THREE.Mesh(intan, m); o.position.set(x, y, z); g.add(o); return o; }); }, putar(f) { this.d.forEach((o, i) => { const u = (f.u - 0.72 - i * 0.03) / 0.16, r = u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.035 : 0; o.visible = r > 0; if (r) { o.scale.set(r * 0.45, r, r * 0.45); o.rotation.y = f.t * 3; } }); } });

  // ---------- pemain yang sedang berkegiatan ----------
  const jalan = new Map();   // id pemain -> { t: tokohnya, g, bagian, mulai, lama }
  let aku = null;
  const tokohOf = id => (id === aku ? S.charObj : kait.orang?.get(id)?.obj) || null;
  function berhenti(id) { const j = jalan.get(id); if (!j) return; j.g.removeFromParent(); jalan.delete(id); }
  function mulai(id, k, lama) {
    berhenti(id); const A = Object.hasOwn(ALAT, k) && ALAT[k]; if (!A) return; const isi = [...(A.isi || []), ...(A.kilau ? [kilau] : [])].map(f => f()); if (!isi.length) return;
    const g = new THREE.Group(); g.name = 'alat'; g.userData.k = k; for (const b of isi) b.buat(g); jalan.set(id, { g, isi, mulai: performance.now(), lama });
  }
  addEventListener('sq:pesan', e => { const m = e.detail; if (!m) return; if (m.t === 'halo') { aku = m.saya.id; for (const id of [...jalan.keys()]) berhenti(id); } else if (m.t === 'laku' && m.k) mulai(m.id, m.k, m.lama); else if (m.t === 'keluar') berhenti(m.id); });
  const v = V(0, 0, 0), titik = (t, n, x, y, z) => { const b = t.getObjectByName(n); if (!b) return null; b.updateWorldMatrix(true, false); return t.worldToLocal(b.localToWorld(v.set(x, y, z)).clone()); };
  function putaran(w) {
    for (const [id, j] of jalan) {
      const u = (w - j.mulai) / j.lama, t = tokohOf(id); if (u >= 1) { berhenti(id); continue; } if (!t) { j.g.visible = false; continue; }
      if (j.g.parent !== t) t.add(j.g); const R = titik(t, 'tanganR', 0, -0.06, 0), L = titik(t, 'tanganL', 0, -0.06, 0), mulut = titik(t, 'kepala', 0, 0.03, 0.17); j.g.visible = !!R && u > 0.04; if (!j.g.visible) continue;
      const f = { t: w / 1000, u, R, L, mulut }; for (const b of j.isi) b.putar(f);
    }
    requestAnimationFrame(putaran);
  }
  requestAnimationFrame(putaran);
  kait.alat = Object.keys(ALAT);   // untuk uji: setiap kegiatan di server punya gambarnya di sini
})();
