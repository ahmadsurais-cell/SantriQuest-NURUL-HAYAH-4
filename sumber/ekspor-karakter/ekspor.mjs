// Membuat karakter .glb dari pembuat karakter yang sama dengan game. Jalankan: cd sumber/ekspor-karakter && npm install && npm run ekspor
// Hasil: asset-kit/avatar (busana bawaan setiap peran) dan asset-kit/karakter (busana pilihan lainnya).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
const THREE = require('three'), { createCanvas } = require('@napi-rs/canvas');
const REPO = new URL('../..', import.meta.url).pathname, OUT = join(REPO, 'asset-kit');
const muat = f => (0, eval)(readFileSync(join(REPO, f), 'utf8'));
globalThis.window = globalThis;
for (const f of ['sumber/karakter.js', 'sumber/ekspor-karakter/glb.js', 'web/avatar.js']) muat(f);
const F = globalThis.buatPabrikSantri(THREE, createCanvas), { karakter } = globalThis.buatEksporGLB(THREE, F, createCanvas);
const sandi = async (c, jenis) => new Uint8Array(jenis === 'image/png' ? c.toBuffer('image/png') : c.toBuffer('image/jpeg', 82));
// makeAvatar dipakai apa adanya; yang ditangkap hanya pilihan pakaiannya.
globalThis.SQ = { addRing: g => g, tokoh: (jk, o, peran) => ({ userData: {}, jk, o: { ...F.PERAN[jk][peran].o, ...o } }) };
const PERAN = { mudir: "Mudir 'Aam", asatidz: 'Asatidz', ospen: 'OSPEN', santri: 'Santri', pegawai: 'Pegawai', tamu: 'Tamu' };
const daftar = JSON.parse(readFileSync(join(OUT, 'daftar.json'), 'utf8'));
daftar.avatar = []; daftar.karakter = [];
for (const d of ['avatar', 'karakter']) { rmSync(join(OUT, d), { recursive: true, force: true }); mkdirSync(join(OUT, d)); }
for (const [peran, label] of Object.entries(PERAN)) for (const [putri, sisi, k] of [[false, 'putra', 'L'], [true, 'putri', 'P']]) {
  for (const [i, b] of globalThis.BUSANA[peran][k].entries()) {
    const a = globalThis.makeAvatar(peran, putri, { kulit: 0, busana: i }), { data } = await karakter(a.jk, a.o, sandi);
    const map = i ? 'karakter' : 'avatar', file = `${peran}-${sisi}${i ? '-' + b.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''}.glb`;
    writeFileSync(join(OUT, map, file), data);
    daftar[map].push({ file, name: `${label} (${sisi}): ${b.nama}`, kb: Math.round(data.length / 1024) });
  }
}
writeFileSync(join(OUT, 'daftar.json'), JSON.stringify(daftar, null, 1));
console.log(JSON.stringify({ avatar: daftar.avatar.length, karakter: daftar.karakter.length }));
