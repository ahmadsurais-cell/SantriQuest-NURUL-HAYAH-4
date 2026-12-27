/* Menyusun web/mushaf/*.json dari dua paket npm yang mengambil datanya dari Qur'an Kemenag (lihat web/mushaf/SUMBER.md):
   teks Arab dan terjemah dari quran-pack 1.0.0, nomor halaman dan juz dari quran-kemenag 1.0.12.
   node alat/mushaf.mjs <folder quran-pack> <folder quran-kemenag> */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const [, , PACK, KMN] = process.argv, baca = p => JSON.parse(readFileSync(p, 'utf8')), keluar = new URL('../../web/mushaf/', import.meta.url).pathname;
const surah = [], hal = Array.from({ length: 604 }, () => []), juz = []; let n = 0;
for (let s = 1; s <= 114; s++) {
  const p = baca(`${PACK}/dist/surah/source/${s}.json`), k = baca(`${KMN}/data/verses/${s}.json`); if (p.number_of_verse !== k.length) throw new Error(`jumlah ayat surah ${s} berbeda`);
  surah.push([p.name_id, p.name, p.number_of_verse, k[0].page_number, p.name_trans_id]);
  k.forEach((v, i) => { const a = p.arabics[i + 1], t = p.translations.id?.[i + 1] ?? p.translations[i + 1]; if (!a || !t) throw new Error(`ayat ${s}:${i + 1} kosong`); if (!juz[v.juz_id - 1]) juz[v.juz_id - 1] = v.page_number; hal[v.page_number - 1].push([s, i + 1, a.trim(), String(t).replace(/\d+\)/g, '').replace(/\s+/g, ' ').trim()]); n++; });
}
if (n !== 6236 || juz.length !== 30 || hal.some(h => !h.length)) throw new Error('data belum lengkap');
mkdirSync(keluar, { recursive: true }); writeFileSync(`${keluar}daftar.json`, JSON.stringify({ surah, juz }) + '\n');
for (let i = 0; i * 20 < 604; i++) writeFileSync(`${keluar}hal-${i}.json`, JSON.stringify(hal.slice(i * 20, i * 20 + 20)) + '\n');
console.log(n, 'ayat,', hal.length, 'halaman');
