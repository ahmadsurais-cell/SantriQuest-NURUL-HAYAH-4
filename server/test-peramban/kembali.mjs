/* Masuk dari aplikasi yang dipasang dari Chrome, di Chrome sungguhan (npm run test:peramban).
   Meniru HP Android yang memasang aplikasi Carios: jendela SantriQuest tetap di layar masuk, dan Carios kembali di tab biasa.
   Yang tidak bisa ditiru di sini: perpindahan antar-aplikasi milik Android sendiri. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';

const game = createServer(), port = await new Promise(r => game.listen(0, '127.0.0.1', () => r(game.address().port))), base = `http://localhost:${port}`;
const config = loadConfig({ PUBLIC_URL: base, CARIOS_URL: 'https://carios.example', DB_PATH: ':memory:' });
const db = openDb(':memory:'), rt = createRealtime(config, db);
const fetchImpl = async url => Response.json(String(url).endsWith('/oauth/token') ? { access_token: 'at' } : { sub: 'uji', name: 'Santri Uji', preferred_username: 'santri_uji', carios_role: 'santri', carios_side: 'L' });
game.on('request', createApp(config, db, { realtime: rt, fetchImpl })); game.on('upgrade', rt.upgrade);

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 850 }, isMobile: true, hasTouch: true });
const langkah = async (nama, f) => { await f(); console.log('ok -', nama); };
const jalur = p => new URL(p.url()).pathname;
const diPeta = p => p.waitForFunction(() => /Dunia Putra/.test(document.querySelector('#mb-stat')?.textContent || ''), null, { timeout: 60000 });
let kode = 1;
try {
  const app = await ctx.newPage(); let izin = null;
  await app.addInitScript(() => { const asli = window.matchMedia.bind(window); window.matchMedia = q => (/display-mode: standalone/.test(q) ? { matches: true } : asli(q)); });
  // Android memberikan halaman izin ke aplikasi Carios: perpindahannya dicegat, jendela SantriQuest tetap di tempat.
  await app.route('**/masuk/carios', async r => { const res = await r.fetch({ maxRedirects: 0 }); izin = new URL(res.headers().location); await r.fulfill({ status: 204, headers: { 'set-cookie': res.headersArray().filter(h => h.name.toLowerCase() === 'set-cookie').map(h => h.value).join('\n') } }); });
  await langkah('aplikasi: menekan Masuk dengan Carios, jendelanya tetap di layar masuk', async () => {
    await app.goto(base); await app.click('a.carios'); await app.waitForTimeout(500);
    assert.equal(jalur(app), '/'); assert.equal(izin.origin, 'https://carios.example');
  });
  const tab = await ctx.newPage();
  await langkah('tab tempat Carios kembali berhenti di Berhasil masuk, bukan peta', async () => {
    await tab.goto(`${base}/masuk?code=${'k'.repeat(43)}&state=${izin.searchParams.get('state')}`).catch(() => {});
    await tab.waitForURL(base + '/web/kembali.html'); await tab.getByText('Buka lagi aplikasi').waitFor();
    if (process.env.GAMBAR) await tab.screenshot({ path: join(process.env.GAMBAR, '5-kembali-ke-aplikasi.png') });
  });
  await langkah('jendela aplikasi melanjutkan sendiri ke peta dengan sesi yang sama', async () => {
    await app.bringToFront(); await diPeta(app); assert.equal(jalur(app), '/peta');
    await app.reload(); await diPeta(app);
  });
  await langkah('membuka aplikasi lagi tetap mulai dari layar masuk', async () => {
    await app.goto(base); await app.locator('a.carios').waitFor(); await app.waitForTimeout(800); assert.equal(jalur(app), '/');
  });
  await langkah('dari peramban biasa, masuk tetap berlanjut di website', async () => {
    const web = await ctx.newPage(); let ke = null;
    await web.route('https://carios.example/**', r => { ke = new URL(r.request().url()); return r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Carios tiruan</h1>' }); });
    await web.goto(base); await web.click('a.carios'); await web.getByText('Carios tiruan').waitFor();
    await web.goto(`${base}/masuk?code=${'k'.repeat(43)}&state=${ke.searchParams.get('state')}`);
    await diPeta(web); assert.equal(jalur(web), '/peta');
  });
  kode = 0;
} catch (e) { console.error('GAGAL:', e); }
await browser.close(); rt.close(); process.exit(kode);
