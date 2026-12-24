/* KUNCI "Masuk dengan Carios" di Chrome sungguhan, dengan Carios tiruan (npm install, lalu npm run test:peramban).
   Membuktikan yang dialami pemain: membuka game selalu bertemu layar masuk, memuat ulang tidak mengeluarkan, dan tanpa sinyal pun peta tidak terbuka sendiri.
   Gambar layarnya disimpan di folder GAMBAR bila diisi. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';

const dengar = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(s.address().port)));
const minta = new Map(); let izin = 0;
const carios = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'); let isi = ''; for await (const c of req) isi += c;
  const json = (s, d) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(d)); };
  if (url.pathname === '/oauth/authorize') {
    const q = Object.fromEntries(url.searchParams), kode = 'kode' + String(++izin).padStart(40, '0');
    minta.set(kode, q);
    res.writeHead(200, { 'content-type': 'text/html' });
    return res.end(`<h1>Carios tiruan</h1><a id="izinkan" href="${q.redirect_uri}?code=${kode}&state=${q.state}">Izinkan</a>`);
  }
  if (url.pathname === '/oauth/token') {
    const f = Object.fromEntries(new URLSearchParams(isi)), q = minta.get(f.code); minta.delete(f.code);
    const cocok = q && q.client_id === f.client_id && q.redirect_uri === f.redirect_uri && createHash('sha256').update(f.code_verifier).digest('base64url') === q.code_challenge;
    return cocok ? json(200, { access_token: 'at' }) : json(400, { error: 'invalid_grant' });
  }
  if (url.pathname === '/oauth/userinfo') return json(200, { sub: 'uji', name: 'Santri Uji', preferred_username: 'santri_uji', carios_role: 'santri', carios_side: 'L' });
  json(404, {});
});
const cariosPort = await dengar(carios);
const game = createServer(), port = await dengar(game), base = `http://localhost:${port}`;
const config = loadConfig({ PUBLIC_URL: base, CARIOS_URL: `http://127.0.0.1:${cariosPort}`, DB_PATH: ':memory:' });
const db = openDb(':memory:'), rt = createRealtime(config, db);
game.on('request', createApp(config, db, { realtime: rt })); game.on('upgrade', rt.upgrade);

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 850 }, isMobile: true, hasTouch: true });
const gambar = (p, nama) => (process.env.GAMBAR ? p.screenshot({ path: join(process.env.GAMBAR, nama + '.png') }) : null);
const langkah = async (nama, f) => { await f(); console.log('ok -', nama); };
const layarMasuk = async p => {
  await p.locator('a.carios').waitFor();
  assert.equal(new URL(p.url()).pathname, '/'); assert.equal(await p.evaluate(() => !!window.SQ), false, 'peta tidak dimuat');
};
const diPeta = async p => { await p.waitForFunction(() => /Dunia Putra/.test(document.querySelector('#mb-stat')?.textContent || ''), null, { timeout: 60000 }); assert.equal(new URL(p.url()).pathname + new URL(p.url()).hash, '/peta'); };
let kode = 1;
try {
  let p = await ctx.newPage();
  await langkah('pertama kali dibuka: layar Masuk dengan Carios', async () => { await p.goto(base); await layarMasuk(p); await gambar(p, '1-layar-masuk'); });
  await langkah('masuk lewat Carios sampai ke peta', async () => { await p.click('a.carios'); await p.click('#izinkan'); await diPeta(p); });
  await langkah('memuat ulang tidak mengeluarkan pemain', async () => {
    await p.reload(); await diPeta(p);
    await p.click('#b-start');
    await p.evaluate(() => { const b = window.SQ.L.buildings.find(x => /Lapangan Depan/.test(x.name)); window.SQ.player.x = b.x; window.SQ.player.z = b.z; });
    await p.waitForTimeout(2500);
    const tindih = await p.evaluate(() => { const i = document.querySelector('#info'), a = i.getBoundingClientRect(), b = document.querySelector('#btns').getBoundingClientRect();
      return { tampil: !i.classList.contains('hide'), kena: a.bottom > b.top && a.right > b.left }; });
    await gambar(p, '2-peta');
    assert.deepEqual(tindih, { tampil: true, kena: false }, 'kartu tempat tidak tertindih tombol');
  });
  await langkah('tombol kembali: layar masuk, dan bisa kembali ke peta', async () => {
    await p.goto(base); await layarMasuk(p); await p.click('text=Kembali ke peta'); await diPeta(p);
  });
  await langkah('aplikasi ditutup lalu dibuka lagi: layar masuk, walau sesi lama masih berlaku', async () => {
    const q = await ctx.newPage();
    assert.equal((await ctx.request.get(base + '/api/saya')).status(), 200, 'sesi lama memang masih berlaku');
    await q.goto(base); await layarMasuk(q); assert.equal(await q.getByText('Kembali ke peta').count(), 0); await gambar(q, '3-dibuka-lagi');
    await q.goto(base + '/peta').catch(() => {}); await q.waitForURL(base + '/'); await layarMasuk(q);
    await q.goto(base + '/lobi'); await q.waitForURL(base + '/'); await layarMasuk(q);
    await q.click('a.carios'); await q.click('#izinkan'); await diPeta(q);
    await p.close(); p = q;
  });
  await langkah('tanpa sinyal: peta yang sedang dimainkan tetap ada, membuka game tetap di layar masuk', async () => {
    await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await diPeta(p);
    rt.close(); game.closeAllConnections(); await new Promise(r => game.close(r));
    await p.reload(); await p.waitForFunction(() => !!window.SQ, null, { timeout: 60000 });
    const q = await ctx.newPage();
    for (const path of ['/', '/peta']) {
      await q.goto(base + path).catch(() => {});
      await q.getByText('Masuk dengan Carios perlu sambungan internet').waitFor();
      assert.equal(new URL(q.url()).pathname, '/'); assert.equal(await q.evaluate(() => !!window.SQ), false);
    }
    await gambar(q, '4-tanpa-sinyal');
  });
  kode = 0;
} catch (e) { console.error('GAGAL:', e); }
await browser.close(); carios.closeAllConnections(); process.exit(kode);
