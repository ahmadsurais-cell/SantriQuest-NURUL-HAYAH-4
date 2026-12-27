/* Obrolan suara jarak dekat di Chrome sungguhan dengan mikrofon tiruan (nada pendek berulang): npm run test:suara. */
import assert from 'node:assert/strict';
import { aksi, buka, galat, gambar, ke, langkah, pilih, rt, selesai } from './alat-pondok.mjs';

try {
  let b; const [a, abi] = await Promise.all([buka('Fahri', { width: 393, height: 780 }), buka('Abi', { width: 393, height: 780 }, 'mudir')]), id = p => p.evaluate(() => fetch('/api/saya').then(r => r.json()).then(x => x.id)), idA = await id(a);
  const dengar = (p, n) => p.evaluate(i => { const s = window.SQ.kait.suara.terdengar(i); return s ? { n: s.n, kuat: s.kuat } : null; }, n);
  /** Menunggu keras suaranya sampai pada rentang itu; letak pemain lain bergeser pelan di layar. */
  const sampaiKuat = async (p, n, lo, hi) => { let d; for (let i = 0; i < 60; i++) { d = await dengar(p, n); if (d && d.kuat >= lo && d.kuat <= hi) return; await p.waitForTimeout(250); } assert.fail(`keras suara ${d?.kuat}, seharusnya ${lo} sampai ${hi}`); };
  await langkah('bawaannya mati: tidak ada tombol mikrofon sampai Mudir menyalakannya', async () => {
    assert.equal(await a.isVisible('#b-suara'), false); assert.equal(rt.suara.nyala, false);
    await abi.evaluate(() => document.querySelector('#b-suara-menu').click()); await abi.waitForTimeout(300); await gambar(abi, 'suara-mudir'); await abi.evaluate(() => [...document.querySelectorAll('#m-body button')].find(x => /Nyalakan untuk semua/.test(x.textContent)).click());
    await a.waitForSelector('#b-suara', { state: 'visible', timeout: 8000 }); await abi.context().close(); b = await buka('Hanif', { width: 860, height: 400 });
  });
  await langkah('mikrofon dinyalakan sendiri, dan yang dekat mendengarnya', async () => {
    await ke(a, 'multimedia', -3, 11); await b.touchscreen.tap(430, 60); await ke(b, 'multimedia', 0, 11);   // peramban baru memutar suara setelah layarnya disentuh
    await a.tap('#b-suara'); await a.waitForTimeout(400); await gambar(a, 'suara-penjelasan'); await a.tap('#m-body .pri'); await a.waitForFunction(() => window.SQ.kait.suara.menyala, null, { timeout: 10000 });
    await b.waitForFunction(i => (window.SQ.kait.suara.terdengar(i)?.n || 0) > 5, idA, { timeout: 15000 }); await sampaiKuat(b, idA, 0.7, 1); await b.waitForFunction(() => document.querySelector('.mb-tag.bicara'), null, { timeout: 8000 }); await Promise.all([gambar(a, 'mikrofon-menyala'), gambar(b, 'mendengar')]);
  });
  await langkah('menjauh: makin pelan, lalu tidak terdengar sama sekali', async () => {
    await ke(b, 'multimedia', 6, 11); await sampaiKuat(b, idA, 0.05, 0.5);
    await ke(b, 'multimedia', 14, 11); await b.waitForTimeout(500); const n1 = (await dengar(b, idA)).n; await b.waitForTimeout(2500); assert.equal((await dengar(b, idA)).n, n1, 'lebih dari 12 meter: tidak ada suara yang dikirim');
  });
  await langkah('pesan suara di Obrol: direkam, dikirim, dan diputar pemain lain', async () => {
    if (await a.evaluate(() => window.SQ.kait.suara.menyala)) await a.tap('#b-suara'); await a.waitForFunction(() => !window.SQ.kait.suara.menyala); await a.tap('#mb-open'); await a.tap('#mb-mik'); await a.waitForTimeout(400); await gambar(a, 'pesan-suara-penjelasan'); await a.tap('#m-body .pri');
    await a.waitForFunction(() => /Merekam [2-9]/.test(document.querySelector('#mb-rekam')?.textContent || ''), null, { timeout: 20000 }); await gambar(a, 'pesan-suara-merekam'); await a.tap('#mb-rekam .pri'); await b.waitForSelector('#mb-log .ps', { state: 'attached', timeout: 15000 }); await b.tap('#mb-open'); await b.waitForTimeout(400); await gambar(b, 'pesan-suara-diterima');
    assert.equal(await a.evaluate(() => window.SQ.kait.suara.menyala), false, 'mikrofon mati lagi setelah merekam'); await b.tap('#mb-log .ps'); await b.waitForFunction(() => document.querySelector('#mb-log .ps').classList.contains('putar'), null, { timeout: 10000 }); await b.waitForFunction(() => !document.querySelector('#mb-log .ps').classList.contains('putar'), null, { timeout: 25000 }); await a.tap('#mb-open'); await b.tap('#mb-open');
  });
  await langkah('TOA masjid: terdengar di halaman yang jauh dari pemakainya, lalu mati saat ditinggalkan', async () => {
    await ke(b, 'masjid', 12.5, 15); await ke(a, 'masjid', 0, 14.6, Math.PI); await aksi(a, 'Lepas alas kaki'); await a.waitForTimeout(900); await ke(a, 'masjid', 1.4, -8.2, Math.PI); await pilih(a, 'Pakai TOA'); await a.waitForTimeout(400); await gambar(a, 'toa-penjelasan'); await a.tap('#m-body .pri');
    await a.waitForFunction(() => window.SQ.kait.suara.menyala, null, { timeout: 15000 }); const n0 = (await dengar(b, idA))?.n || 0; await b.waitForFunction(([i, n]) => (window.SQ.kait.suara.terdengar(i)?.n || 0) > n + 5, [idA, n0], { timeout: 20000 }); await sampaiKuat(b, idA, 0.85, 0.95); await gambar(a, 'toa-dipakai');
    await ke(a, 'masjid', 0, 3); await a.waitForFunction(() => !window.SQ.kait.suara.menyala, null, { timeout: 15000 }); assert.equal(rt.pondok.pegang.L.has('toa'), false); await ke(a, 'multimedia', -3, 11); await ke(b, 'multimedia', -1, 11); await a.tap('#b-suara'); await a.waitForFunction(() => window.SQ.kait.suara.menyala, null, { timeout: 15000 }); await b.waitForTimeout(800);
  });
  await langkah('mematikan mikrofon benar-benar melepas mikrofonnya', async () => { await a.tap('#b-suara'); await a.waitForFunction(() => !window.SQ.kait.suara.menyala); await ke(b, 'multimedia', -2, 11); await b.waitForTimeout(500); const n1 = (await dengar(b, idA)).n; await b.waitForTimeout(2000); assert.equal((await dengar(b, idA)).n, n1); });
  assert.deepEqual(galat, []); await selesai(0);
} catch (e) { await selesai(1, e); }
