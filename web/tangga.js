/* Tangga aluminium di halaman: bisa dipindahkan, disandarkan ke tepi atap masjid, lalu dipanjat (permintaan Ahmad Surais, 27-12-2026).
   Dipakai bersama oleh server (server/src/pondok.js), layar pemain (web/pondok.js), dan peta. Titiknya menurut denah masjid (20 x 22,4 m), mengikuti
   atapnya di sumber/aset.js: genteng landai di sekeliling menara, dan atap datar di atas ketiga teras pintunya. */
(() => {
  const ZC = 1.2, TEPI = 11.15, DALAM = 2.95, LIS = 5.94, NAIK = 2.9 / 8.65, TERAS = 6.16, U = 3.8, UJUNG = 12.7;   // atap persegi berpusat di (0, ZC)
  const SANDAR = 12.15, KAKI = 12.6, PUNCAK = 11.36;   // jarak dari pusat: tengah alas tangga, kakinya, dan titik sandarnya di tepi atap
  const SISI = [[0, 1], [1, 0], [-1, 0], [0, -1]], sisi = (x, z) => { const v = z - ZC; return Math.abs(x) > Math.abs(v) ? [Math.sign(x) || 1, 0] : [0, Math.sign(v) || 1]; };
  /** Titik dilihat dari satu sisi: m = jarak dari pusat ke luar, u = geseran ke samping. */
  const dari = ([nx, nz], x, z) => ({ m: x * nx + (z - ZC) * nz, u: x * nz - (z - ZC) * nx }), ke = ([nx, nz], m, u) => ({ x: nx * m + nz * u, z: ZC + nz * m - nx * u });
  const berteras = n => n[1] !== -1;
  /** Tinggi atap di titik itu. */
  function tinggi(x, z) { const n = sisi(x, z), { m, u } = dari(n, x, z); return Math.max(LIS + Math.max(0, TEPI - m) * NAIK, berteras(n) && Math.abs(u) < U + 0.1 ? TERAS : 0); }
  /** Titik terdekat yang masih di atas atap: tidak menembus menara dan tidak jatuh dari tepinya. */
  function batasi(x, z) {
    const n = sisi(x, z), { m, u } = dari(n, x, z); if (m < DALAM) return ke(n, DALAM, u); if (m <= TEPI) return { x, z };
    if (!berteras(n) || Math.abs(u) > U + 1.5) return ke(n, TEPI, Math.max(-TEPI, Math.min(TEPI, u))); if (Math.abs(u) <= U) return ke(n, Math.min(m, UJUNG), u);
    return Math.abs(u) - U < m - TEPI ? ke(n, Math.min(m, UJUNG), Math.sign(u) * U) : ke(n, TEPI, u);
  }
  /** Tempat menyandarkan tangga di dekat titik itu: { x, z, a, n, u }, atau null bila lebih jauh dari `jauh`. Tidak di depan pintu dan tidak di belakang mihrab. */
  function sandar(x, z, jauh = 1.8, geser = 0) {
    let h = null; for (const n of SISI) { const { m, u } = dari(n, x, z), min = berteras(n) ? 4.6 : 4, w = u + geser, v = Math.max(min, Math.min(10.4, Math.abs(w))) * (Math.sign(w) || 1), p = ke(n, SANDAR, Math.round(v * 4) / 4), j = Math.hypot(p.x - x, p.z - z); if (m > 0 && j <= jauh && !(h && h.j <= j)) h = { ...p, a: Math.atan2(n[0], n[1]), n, u: Math.round(v * 4) / 4, j }; }
    return h;
  }
  /** Tangga di letak itu benar-benar tersandar di tepi atap: titik kaki dan titik di atas atapnya, atau null. */
  function tersandar(q) { const h = sandar(q.x, q.z, 0.06); if (!h || Math.cos(h.a - q.a) < 0.98) return null; return { ...h, bawah: ke(h.n, KAKI + 0.55, h.u), kaki: ke(h.n, KAKI, h.u), tepi: ke(h.n, PUNCAK, h.u), atas: ke(h.n, 10.7, h.u) }; }
  globalThis.SQTangga = { SANDAR, KAKI, PUNCAK, LIS, tinggi, batasi, sandar, tersandar, LAMA: 4200 };
})();
