/* Menyusun server/src/perabot.js dari denah gedung di sumber/: kursi dan meja yang bisa dipindah, dinding dan perabot tetap yang tidak boleh
   ditembus, dan bagian depan pintu yang harus tetap kosong. Jalankan lagi setiap denah berubah: node alat/perabot.mjs
   Dengan --periksa: daftar perabot yang bisa ditembus tokoh atau menembus dinding. */
import { readFileSync, writeFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
import { fileURLToPath } from 'node:url';

const akar = fileURLToPath(new URL('../../', import.meta.url)), bulat = v => Math.round(v * 1000) / 1000;
class Color { set(c) { const n = parseInt(String(c).slice(1), 16); this.r = (n >> 16 & 255) / 255; this.g = (n >> 8 & 255) / 255; this.b = (n & 255) / 255; return this; } getHexString() { return [this.r, this.g, this.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); } }
export function muatRuangan() {
  for (const f of ['bentuk', 'ghozaly', 'pos', 'ruangan']) runInThisContext(readFileSync(`${akar}sumber/${f}.js`, 'utf8'), { filename: f + '.js' });
  return globalThis.buatRuangan({ Color }, { L: () => ({ buildings: [] }), grup: () => null });
}
const lantai = D => [D, ...(D.atas ? [D.atas] : [])], khususOf = n => (/Mudir/.test(n) ? 'mudir' : /Ustadz/.test(n) ? 'ustadz' : null), kena = (r, x, z) => x >= r[1] && x < r[2] && z >= r[3] && z < r[4];
/** Letak a dari argumen: kebanyakan perabot memakai (x, z, a, ...); yang lain tidak bisa diputar. */
const ARG = { kursi: [2], bangku: [2], bangkuPanjang: [2], sofa: [2], mejaSaji: [2], mejaTumpuk: [2], mejaKecil: [2], meja: [4] };

export function susun() {
  const R = muatRuangan(), hasil = {}; R.hidupkan(true);
  for (const [g, D0] of Object.entries(R.DENAH)) {
    const jenis = { kamarmandi: 'wudhu', kamarmandi_kiri: 'km_masjid' }[g] || g, H = { bentuk: D0.bentuk || [[-D0.w / 2, D0.w / 2, -D0.d / 2, D0.d / 2]], halang: [], kosong: [], khusus: [], pindah: [] };
    H.halang = R.halangan({ type: g.split('_')[0], kind: g.split('_')[1], w: D0.w, d: D0.d }).filter(p => p.lt !== 2).map(p => [bulat(p.dx), bulat(p.dz), bulat(p.w), bulat(p.d), p.lt || 0]);
    lantai(D0).forEach((D, lt) => {
      for (const [x0, z0, x1, z1, lb] of D.dinding) for (const [p, q, j] of lb) if (/^(pintu|utama|mihrab|bilik|khusus|triplek)$/.test(j)) H.kosong.push((z0 === z1 ? [p, q, z0 - 0.8, z0 + 0.8] : [x0 - 0.8, x0 + 0.8, p, q]).map(bulat).concat(lt));
      if (D0.tangga) H.kosong.push([D0.tangga.x0 - 0.1, D0.tangga.x1 + 0.1, D0.tangga.z2 - 0.1, 3.4, lt].map(bulat));
      for (const r of D.ruang) { const k = khususOf(r[0]); if (k) H.khusus.push([...r.slice(1).map(bulat), lt, k]); }
      const n = {};
      for (const [nama, x, z, ...arg] of R.rekam(D)) {
        const P = globalThis.PINDAH_RUANGAN[nama]; if (!P) continue; let a = 0; const ia = ARG[nama]?.[0]; if (ia) { a = arg[ia - 2]; arg[ia - 2] = 0; } n[nama] = (n[nama] || 0) + 1;
        const u = R.ukuran(nama, arg), r = D.ruang.find(q => kena(q, x, z)), k = r && khususOf(r[0]), balik = P.balik ? Math.PI : 0;   // bangku lab digambar bersandaran di depan
        H.pindah.push({ id: `p-${jenis}${lt ? '-atas' : ''}-${nama}-${n[nama]}`, rupa: nama, arg, nama: P.nama, x: bulat(x), z: bulat(z), a: bulat(a), w: u.w, d: u.d, ...(lt && { lt }), ...(k && { khusus: k }), ...(P.berat && { berat: 1 }), ...(P.duduk && { duduk: P.duduk.map(([s, m]) => [s, balik ? -m : m]), ...(balik && { balik: 1 }) }) });
      }
    });
    hasil[jenis] = H;
  }
  return hasil;
}

/** Perabot yang bisa ditembus tokoh, atau yang masuk ke dinding. */
export function periksa() {
  const R = muatRuangan(), d = [];
  for (const [g, D0] of Object.entries(R.DENAH)) lantai(D0).forEach((D, lt) => {
    const dinding = R.pecahan(D);
    for (const [n, ...a] of R.rekam(D)) {
      const { p, benda } = R.periksa(D, n, a); let x0 = 9e9, x1 = -9e9, z0 = 9e9, z1 = -9e9, lepas = 0, jml = 0, jauh = 0;
      for (let i = 0; i < p.length; i += 3) { const [x, y, z] = [p[i], p[i + 1], p[i + 2]]; if (y < 0.12 || y > 1.5) continue; jml++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); const j = Math.min(9, ...benda.map(b => Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w / 2), Math.max(0, Math.abs(z - b.z) - b.d / 2)))); if (j > 0.12) { lepas++; jauh = Math.max(jauh, j); } }
      if (!jml) continue; const L = [g + (lt ? ' atas' : ''), n, a.slice(0, 2).map(bulat).join(','), `${bulat(x1 - x0)}x${bulat(z1 - z0)}`];
      if (lepas / jml > 0.03) d.push([...L, benda.length ? `keluar dari penghalangnya ${bulat(jauh)} m` : 'tanpa penghalang'].join(' | '));
      for (const w of dinding) { const u = Math.min(x1, w.x + w.w / 2) - Math.max(x0, w.x - w.w / 2), v = Math.min(z1, w.z + w.d / 2) - Math.max(z0, w.z - w.d / 2); if (u > 0.06 && v > 0.06 && Math.min(u, v) > Math.min(w.w, w.d) * 0.6) d.push([...L, `menembus dinding di ${bulat(w.x)},${bulat(w.z)} sedalam ${bulat(Math.min(u, v))}`].join(' | ')); }
    }
  });
  return d;
}
export const tulis = h => `/* Dibuat oleh server/alat/perabot.mjs dari denah di sumber/. Jangan diubah dengan tangan. */\nexport default ${JSON.stringify(h).replace(/(\{"bentuk"|"halang":|"kosong":|"khusus":|"pindah":|\{"id")/g, '\n$1')};\n`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--periksa')) { const d = periksa(); console.log(d.join('\n') || 'Tidak ada yang tembus.'); console.log(d.length); }
  else { const h = susun(); writeFileSync(`${akar}server/src/perabot.js`, tulis(h)); for (const [g, v] of Object.entries(h)) console.log(g, 'pindah', v.pindah.length, 'halang', v.halang.length, 'kosong', v.kosong.length); }
}
