/* Dua pemain di server game yang sebenarnya, dibuka di Chrome sungguhan. Dipakai pondok.mjs dan motor.mjs. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';

/* Hadiah ditutup saat istirahat malam. Bila uji dijalankan malam hari, jam server dan peramban dimajukan bersama ke pukul 10 pagi (WIB) berikutnya, supaya hasilnya tidak bergantung pada jam. */
const jamAsli = Date.now.bind(Date), wib = (jamAsli() / 3600000 + 7) % 24, geser = wib >= 6 && wib < 19 ? 0 : ((34 - wib) % 24) * 3600000; if (geser) Date.now = () => jamAsli() + geser;
export const game = createServer(), port = await new Promise(r => game.listen(0, '127.0.0.1', () => r(game.address().port))), base = `http://localhost:${port}`;
export const config = loadConfig({ PUBLIC_URL: base, DEV_LOGIN: '1', DB_PATH: ':memory:', HARI_SEKOLAH: '-', BOT_MAX_PER_WORLD: '0' }), db = openDb(':memory:'), rt = createRealtime(config, db);
game.on('request', createApp(config, db, { realtime: rt })); game.on('upgrade', rt.upgrade);
export const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
export const galat = [], gambar = (p, n) => (process.env.GAMBAR ? p.screenshot({ path: join(process.env.GAMBAR, n + '.png'), timeout: 60000 }) : null), langkah = async (n, f) => { await f(); console.log('ok -', n); };
export async function buka(nama, ukuran, peran = 'santri') {
  const c = await browser.newContext({ viewport: ukuran, hasTouch: true, isMobile: true }); if (geser) await c.addInitScript(g => { const d = Date.now.bind(Date); Date.now = () => d() + g; }, geser); const p = await c.newPage(); p.on('pageerror', e => galat.push(nama + ': ' + e.message));
  await p.goto(`${base}/masuk/coba?peran=${peran}&sisi=L&nama=${nama}`); if (!/peta/.test(p.url())) await p.goto(base + '/peta#masuk');
  await p.waitForFunction(() => /Dunia/.test(document.querySelector('#mb-stat')?.textContent || '') && !document.querySelector('#b-tas').hidden, null, { timeout: 60000 }); await p.click('#b-start');
  await p.evaluate(() => { window.SQ.aturWaktu(Date.UTC(2026, 11, 26, 3)); });
  if (!process.env.GAMBAR) await p.evaluate(() => window.SQ.scene.traverse(o => { if (o.isLight) o.castShadow = false; }));   // tanpa gambar, bayangan tidak perlu dihitung
  return p;   // selalu pukul 10 pagi, supaya gambarnya terang
}
/** Menaruh pemain di titik denah gedung (menunggu server tahu posisinya). */
export const ke = async (p, g, x, z, d = 0) => { await p.evaluate(([g, x, z, d]) => { const S = window.SQ, b = S.L.buildings.find(q => q.id === g), r = b.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); S.player.target = null; S.player.x = b.x + x * c - z * s; S.player.z = b.z + x * s + z * c; S.player.dir = d - r; }, [g, x, z, d]); await p.waitForTimeout(500); };
/** Menekan tombol Aksi begitu tulisannya sesuai. */
export const aksi = async (p, teks) => { await p.waitForFunction(t => { const b = document.querySelector('#b-aksi'); return !b.hidden && b.textContent === t; }, teks, { timeout: 15000 }); await p.evaluate(() => document.querySelector('#b-aksi').click()); };
/** Memilih satu aksi, baik di tombol besar maupun di pilihan kecil di sampingnya. */
export const pilih = async (p, teks) => { const f = t => [document.querySelector('#b-aksi'), ...document.querySelectorAll('#aksi-lain button')].find(b => !b.hidden && b.textContent === t); await p.waitForFunction(`(${f})(${JSON.stringify(teks)})`, null, { timeout: 15000 }); await p.evaluate(`(${f})(${JSON.stringify(teks)}).click()`); };
export async function selesai(kode, e) {
  if (e) { console.error('GAGAL:', e, galat); for (const c of browser.contexts()) for (const p of c.pages()) console.error(await p.evaluate(() => [document.querySelector('#b-aksi')?.textContent, document.querySelector('#aksi-lain')?.textContent, document.querySelector('#toast')?.textContent, window.SQ?.didalam, window.SQ?.ruang].join(' | ')).catch(() => '')); }
  await browser.close(); process.exit(kode);
}
