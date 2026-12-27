/* Menaruh gulungan sajadah (permintaan Ahmad Surais, 27-12-2026: gulungannya lebih panjang dan fleksibel).
   Dipakai bersama oleh server (server/src/pondok.js) dan layar pemain (web/pondok.js), supaya bayangan hijau selalu sama dengan jawaban server.
   Titiknya menurut denah gedung; a = arah gulungan seperti rotasi di layar, y = tinggi tumpukannya dari lantai. */
(() => {
  const L = 2.476, R = 0.14, TINGKAT = 0.2425, SUDUT = Math.PI / 4;   // panjang, jari-jari, tinggi satu tingkat tumpukan
  const kotak = q => ({ x: q.x, z: q.z, a: q.a || 0, w: 2 * R, d: L });
  const sejajar = (p, q) => Math.abs(Math.sin((p.a || 0) - (q.a || 0))) < 0.05;
  /** Letak q dilihat dari p: s = geseran searah panjangnya, t = geseran ke sampingnya. */
  const beda = (p, q) => { const c = Math.cos(p.a || 0), s = Math.sin(p.a || 0), dx = q.x - p.x, dz = q.z - p.z; return { s: dx * s + dz * c, t: dx * c - dz * s }; };
  const setingkat = (p, q, n = 0) => Math.abs((q.y || 0) - (p.y || 0) - n * TINGKAT) < 0.05;
  const bersusun = (bawah, atas) => { if (!setingkat(bawah, atas, 1) || !sejajar(bawah, atas)) return false; const b = beda(bawah, atas); return Math.abs(b.s) < 0.3 && Math.abs(b.t) < 0.2; };
  /** Masih ada gulungan lain di atasnya: yang di atas diambil dulu. */
  const tertindih = (q, semua) => semua.some(o => bersusun(q, o));
  /** Tempat itu kosong. `bebas(kotak)` memeriksa dinding, perabot, dan pemain; `bertindih` = hitungan dua kotak yang sama di server dan layar. */
  function kosong(q, semua, bebas, bertindih) {
    if (semua.some(o => setingkat(o, q) && bertindih(kotak(q), kotak(o), -0.03))) return false;
    return q.y ? semua.filter(o => bersusun(o, q)).length >= 2 : bebas(kotak(q));
  }
  /** Tempat terbaik di dekat titik yang dituju: merapat di samping gulungan lain, naik ke atas dua gulungan yang rapat (paling tinggi tiga tingkat),
      atau tepat di titik itu; bila terhalang, tempat kosong terdekat. null bila tidak ada. `rekat` = jarak yang masih ditarik supaya rapi. */
  function tempat(q, semua, bebas, bertindih, rekat = 0.3, jauh = 1.3) {
    const a = ((Math.round((q.a || 0) / SUDUT) * SUDUT) % Math.PI + Math.PI) % Math.PI, C = [{ x: q.x, z: q.z, y: 0, n: rekat }], tambah = (x, z, y) => { const j = Math.hypot(x - q.x, z - q.z); if (j <= jauh) C.push({ x, z, y, n: j }); };
    const S = semua.filter(o => sejajar(o, { a }));
    for (const o of S) {
      const c = Math.cos(o.a || 0), s = Math.sin(o.a || 0); if (!o.y) for (const t of [2 * R + 0.001, -2 * R - 0.001]) tambah(o.x + c * t, o.z - s * t, 0);
      if ((o.y || 0) < TINGKAT * 1.5) for (const p of S) { if (!setingkat(o, p)) continue; const b = beda(o, p); if (b.t > 0.24 && b.t < 0.32 && Math.abs(b.s) < 0.08) tambah((o.x + p.x) / 2, (o.z + p.z) / 2, (o.y || 0) + TINGKAT); }
    }
    for (let r = 0.2; r <= jauh; r += 0.2) for (let i = 0; i < 12; i++) C.push({ x: q.x + Math.cos(i * Math.PI / 6) * r, z: q.z + Math.sin(i * Math.PI / 6) * r, y: 0, n: rekat + r });
    C.sort((m, n) => m.n - n.n);
    for (const { x, z, y } of C) { const h = { x, z, a, y }; if (kosong(h, semua, bebas, bertindih)) return h; }
    return null;
  }
  globalThis.SQGulungan = { L, R, TINGKAT, kotak, tempat, kosong, tertindih };
})();
