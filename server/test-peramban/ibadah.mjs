/* Ibadah di masjid di Chrome sungguhan, dua pemain: membaca Al-Qur'an sambil duduk, dan latihan gerakan salat (npm run test:ibadah). */
import assert from 'node:assert/strict';
import { aksi, buka, galat, gambar, ke, langkah, pilih, rt, selesai } from './alat-pondok.mjs';

try {
  const [a, b] = await Promise.all([buka('Fahri', { width: 860, height: 400 }), buka('Abi', { width: 393, height: 780 }, 'mudir')]), idA = await a.evaluate(() => fetch('/api/saya').then(r => r.json()).then(x => x.id));
  await Promise.all([a, b].map(async (p, i) => { await ke(p, 'masjid', i, 18.6, Math.PI); await aksi(p, 'Lepas alas kaki'); await p.waitForTimeout(900); }));
  await langkah("Al-Qur'an diambil, dibawa duduk, lalu dibuka; teksnya tampil setelah Mudir menyalakannya", async () => {
    await ke(a, 'masjid', -1.4, -8.7, Math.PI); await pilih(a, "Ambil Al-Qur'an"); await a.waitForTimeout(700); await ke(a, 'masjid', -1.5, -7.2, Math.PI * 0.8); await a.waitForTimeout(600); await gambar(a, 'masjid-memegang-quran'); await aksi(a, 'Duduk dan baca'); await a.waitForSelector('#mushaf:not([hidden])', { timeout: 20000 });
    await a.waitForTimeout(300); await gambar(a, 'mushaf-belum'); assert.ok(!(await a.textContent('#mushaf main')).includes('۝')); await b.evaluate(() => document.querySelector('#b-mushaf').click()); await b.click('#m-body .pri'); await a.waitForSelector('#mushaf .ar', { timeout: 15000 }); await a.waitForTimeout(700); await gambar(a, 'mushaf-halaman');
    await a.click('#mushaf-maju'); await a.waitForFunction(() => /Halaman 2$/.test(document.querySelector('#mushaf header small').textContent), null, { timeout: 20000 }); await a.evaluate(() => [...document.querySelectorAll('#mushaf header button')].find(x => x.textContent === 'Terjemah').click()); await a.waitForSelector('#mushaf .tj'); await gambar(a, 'mushaf-terjemah');
    await a.evaluate(() => [...document.querySelectorAll('#mushaf header button')].find(x => x.textContent === 'Tutup').click()); await b.waitForFunction(i => window.SQ.kait.orang.get(i)?.obj.userData.sikap === 'mengaji', idA, { timeout: 20000 }); await a.waitForTimeout(700); await gambar(a, 'masjid-mengaji'); await pilih(a, 'Kembalikan'); await a.waitForFunction(() => !window.SQ.kait.duduk, null, { timeout: 20000 });
  });
  await langkah('latihan salat dari takbir sampai salam, dan pemain lain melihat gerakannya', async () => {
    await ke(a, 'masjid', -2.4, -6, Math.PI); await ke(b, 'masjid', -5.4, -3, Math.PI * 0.75); await a.waitForTimeout(600); await pilih(a, 'Sajadah'); await pilih(a, 'Latihan salat').catch(async () => { await pilih(a, 'Sajadah'); await pilih(a, 'Latihan salat'); }); await a.waitForSelector('[data-salat=subuh]'); await gambar(a, 'salat-pilih'); await a.evaluate(() => document.querySelector('[data-salat=subuh]').click());
    await a.waitForFunction(() => /Rakaat 1 dari 2: Takbiratul ihram/.test(document.querySelector('#pk-tugas').textContent), null, { timeout: 12000 }); const lihat = { rukuk: 1, sujud: 1, qunut: 1, tawarruk: 1, salamkanan: 1 }; let n = 0;
    while (await a.evaluate(() => /Rakaat/.test(document.querySelector('#pk-tugas').textContent)) && n < 30) { const pose = rt.pondok.sikap.L.get(idA); if (lihat[pose]) { delete lihat[pose]; await b.waitForFunction(([i, p]) => window.SQ.kait.orang.get(i)?.obj.userData.sikap === p, [idA, pose], { timeout: 15000 }); await a.waitForTimeout(900); await gambar(a, 'salat-' + pose); if (pose === 'sujud') await gambar(b, 'salat-dilihat'); } else await a.waitForTimeout(800); await a.evaluate(() => { const t = document.querySelector('#b-aksi'); if (/^(Lanjut|Selesai)$/.test(t.textContent)) t.click(); }); n++; await a.waitForTimeout(150); }
    assert.deepEqual(lihat, {}); assert.equal(rt.pondok.sikap.L.get(idA), 'lesehan'); await aksi(a, 'Berdiri'); await a.waitForFunction(() => !window.SQ.kait.duduk, null, { timeout: 20000 });
  });
  assert.deepEqual(galat, []); await selesai(0);
} catch (e) { await selesai(1, e); }
