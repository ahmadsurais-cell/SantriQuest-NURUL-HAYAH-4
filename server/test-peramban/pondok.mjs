/* Tahap 1 (Pondasi) di Chrome sungguhan: dua pemain di dunia yang sama memakai alas kaki, duduk, menyapu, dan memindahkan benda
   (npm run test:pondok). Gambar layarnya disimpan di folder GAMBAR bila diisi. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';

const game = createServer(), port = await new Promise(r => game.listen(0, '127.0.0.1', () => r(game.address().port))), base = `http://localhost:${port}`;
const config = loadConfig({ PUBLIC_URL: base, DEV_LOGIN: '1', DB_PATH: ':memory:', HARI_SEKOLAH: '-', BOT_MAX_PER_WORLD: '0' }), db = openDb(':memory:'), rt = createRealtime(config, db);
game.on('request', createApp(config, db, { realtime: rt })); game.on('upgrade', rt.upgrade);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const galat = [], gambar = (p, n) => (process.env.GAMBAR ? p.screenshot({ path: join(process.env.GAMBAR, n + '.png'), timeout: 60000 }) : null), langkah = async (n, f) => { await f(); console.log('ok -', n); };
async function buka(nama, ukuran) {
  const c = await browser.newContext({ viewport: ukuran, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => galat.push(nama + ': ' + e.message));
  await p.goto(`${base}/masuk/coba?peran=santri&sisi=L&nama=${nama}`); if (!/peta/.test(p.url())) await p.goto(base + '/peta#masuk');
  await p.waitForFunction(() => /Dunia/.test(document.querySelector('#mb-stat')?.textContent || '') && !document.querySelector('#b-tas').hidden, null, { timeout: 60000 }); await p.click('#b-start'); return p;
}
/** Menaruh pemain di titik denah gedung (menunggu server tahu posisinya). */
const ke = async (p, g, x, z, d = 0) => { await p.evaluate(([g, x, z, d]) => { const S = window.SQ, b = S.L.buildings.find(q => q.id === g), r = b.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); S.player.target = null; S.player.x = b.x + x * c - z * s; S.player.z = b.z + x * s + z * c; S.player.dir = d - r; }, [g, x, z, d]); await p.waitForTimeout(500); };
const aksi = async (p, teks) => { await p.waitForFunction(t => { const b = document.querySelector('#b-aksi'); return !b.hidden && b.textContent === t; }, teks, { timeout: 15000 }); await p.evaluate(() => document.querySelector('#b-aksi').click()); };
const samping = (p, teks) => p.evaluate(t => [...document.querySelectorAll('#pk-lain button')].find(b => b.textContent === t).click(), teks);
let kode = 1;
try {
  const [a, b] = await Promise.all([buka('Fahri', { width: 860, height: 400 }), buka('Hanif', { width: 393, height: 780 })]), idA = await a.evaluate(() => fetch('/api/saya').then(r => r.json()).then(x => x.id));
  await langkah('alas kaki dilepas di Batas Suci, baru bisa masuk', async () => {
    await ke(a, 'multimedia', 0, 8.6); await a.waitForFunction(() => document.querySelector('#b-pintu').textContent === 'Lepas alas kaki', null, { timeout: 15000 });
    await a.evaluate(() => { const S = window.SQ, b = S.L.buildings.find(q => q.id === 'multimedia'); S.player.target = { x: b.x, z: b.z }; }); await a.waitForTimeout(1500); assert.equal(await a.evaluate(() => window.SQ.didalam), null, 'tertahan di garis');
    await gambar(a, 'batas-suci'); await a.evaluate(() => document.querySelector('#b-pintu').click()); await a.waitForFunction(() => window.SQ.didalam === 'multimedia', null, { timeout: 15000 });
    await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === true, null, { timeout: 8000 }); await ke(a, 'multimedia', 0, 5.4); await a.waitForTimeout(1200); await gambar(a, 'sandal-di-pintu'); await ke(b, 'multimedia', 0, 8.6); await b.waitForFunction(() => document.querySelector('#b-pintu').textContent === 'Lepas alas kaki', null, { timeout: 15000 }); await b.evaluate(() => document.querySelector('#b-pintu').click()); await b.waitForFunction(() => window.SQ.didalam === 'multimedia', null, { timeout: 15000 });
  });
  await langkah('satu bangku hanya untuk satu pemain, dan pemain lain melihatnya duduk', async () => {
    await ke(a, 'multimedia', 5.7, -5.2); await aksi(a, 'Duduk'); await a.waitForFunction(() => window.SQ.kait.duduk, null, { timeout: 8000 }); await ke(b, 'multimedia', 6, -3.9);
    await b.waitForFunction(id => window.SQ.kait.orang.get(id)?.obj.userData.sikap === 'duduk', idA, { timeout: 8000 }); await b.waitForTimeout(700); await Promise.all([gambar(a, 'duduk'), gambar(b, 'melihat-duduk')]);
    const bangku = [...rt.pondok.pegang.L.keys()][0]; await b.evaluate(k => window.SQ.kait.kirim({ t: 'aksi', a: 'duduk', b: k }), bangku); await b.waitForFunction(() => /sedang dipakai/.test(document.querySelector('#toast').textContent), null, { timeout: 8000 }); assert.equal(rt.pondok.pegang.L.get(bangku).id, idA);
    await aksi(a, 'Berdiri'); await a.waitForFunction(() => !window.SQ.kait.duduk, null, { timeout: 8000 });
  });
  await langkah('menyapu Lab Komputer sampai mendapat XP dan Koin', async () => {
    await ke(a, 'multimedia', 8.3, 4.9); await aksi(a, 'Ambil sapu'); await ke(a, 'multimedia', 5.85, -1.2); await aksi(a, 'Sapu Lab Komputer'); await a.waitForTimeout(600); await gambar(a, 'menyapu');
    const titik = await a.evaluate(() => { const s = []; window.SQ.scene.getObjectByName('pondok').children.forEach(o => { if (o.userData.i != null) s.push([o.position.x, o.position.z]); }); return s; }); assert.equal(titik.length, 6);
    for (const [x, z] of titik) { await a.evaluate(([x, z]) => { window.SQ.player.x = x; window.SQ.player.z = z; }, [x, z]); await a.waitForTimeout(650); await aksi(a, 'Sapu'); }
    await ke(a, 'multimedia', 9.2, 4.9); await aksi(a, 'Buang sampah'); await a.waitForTimeout(400); await aksi(a, 'Kembalikan sapu'); await a.waitForFunction(() => /\+10 XP, \+5 Koin/.test(document.querySelector('#toast').textContent), null, { timeout: 8000 }); assert.equal(rt.pondok.status(idA).xp, 10);
    await a.evaluate(() => document.querySelector('#b-tas').click()); await a.waitForTimeout(400); await gambar(a, 'tas-dan-status'); await a.evaluate(() => document.querySelector('#m-close').click());
  });
  await langkah('memindahkan kursi, dan pemain lain melihatnya di tempat baru', async () => {
    await ke(a, 'multimedia', -10.5, -3.9, Math.PI); await aksi(a, 'Angkat kursi'); await ke(a, 'multimedia', -9.5, -3.2, 0); await a.waitForTimeout(500); await gambar(a, 'mengangkat-kursi'); await samping(a, 'Putar'); await aksi(a, 'Taruh');
    await a.waitForFunction(() => document.querySelector('#b-aksi').textContent !== 'Taruh', null, { timeout: 8000 }); assert.equal(rt.pondok.letak.L.size, 1); assert.equal(rt.pondok.pegang.L.size, 0);
  });
  await langkah('keluar gedung: alas kaki terpakai lagi', async () => { await a.evaluate(() => document.querySelector('#b-pintu').click()); await a.waitForFunction(() => !window.SQ.didalam, null, { timeout: 15000 }); await ke(a, 'multimedia', 0, 10.5); await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === false, null, { timeout: 8000 }); });
  assert.deepEqual(galat, []); kode = 0;
} catch (e) { console.error('GAGAL:', e, galat); for (const c of browser.contexts()) for (const p of c.pages()) console.error(await p.evaluate(() => [document.querySelector('#b-aksi')?.textContent, document.querySelector('#toast')?.textContent, window.SQ?.didalam, window.SQ?.ruang].join(' | ')).catch(() => '')); }
await browser.close(); process.exit(kode);
