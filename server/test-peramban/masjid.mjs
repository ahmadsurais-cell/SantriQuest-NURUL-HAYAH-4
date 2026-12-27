/* Isi masjid di Chrome sungguhan, dua pemain: Batas Suci di tepi halaman, satir, sajadah, dan kipas (npm run test:masjid). */
import assert from 'node:assert/strict';
import { aksi, buka, galat, gambar, ke, langkah, pilih, rt, selesai } from './alat-pondok.mjs';

try {
  const [a, b] = await Promise.all([buka('Fahri', { width: 860, height: 400 }), buka('Abi', { width: 393, height: 780 }, 'mudir')]), idA = await a.evaluate(() => fetch('/api/saya').then(r => r.json()).then(x => x.id));
  await langkah('Batas Suci mulai dari tepi halaman depan, bukan pintu', async () => {
    await ke(a, 'masjid', 0, 20, Math.PI); await a.waitForTimeout(700); await gambar(a, 'masjid-batas-suci'); await a.evaluate(() => { const S = window.SQ, b = S.L.buildings.find(q => q.id === 'masjid'); S.player.target = { x: b.x, z: b.z }; }); await a.waitForTimeout(1800);
    assert.equal(await a.evaluate(() => window.SQ.didalam), null); await aksi(a, 'Lepas alas kaki'); await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === true, null, { timeout: 20000 }); assert.match(rt.pondok.status(idA).alas, /^masjid@/);
    await ke(a, 'masjid', 0, 15, 0); await a.waitForTimeout(900); await gambar(a, 'masjid-halaman'); await ke(b, 'masjid', 0.6, 18.6, Math.PI); await aksi(b, 'Lepas alas kaki'); await b.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === true, null, { timeout: 20000 });
  });
  await langkah('kipas dinyalakan, dan pemain lain melihatnya berputar', async () => {
    await ke(a, 'masjid', -8.9, 3.4, -Math.PI / 2); await ke(b, 'masjid', -5, 6.6, Math.PI); await pilih(a, 'Nyalakan semua kipas'); await b.waitForFunction(() => window.SQ.kipas('masjid').length === 8 && window.SQ.kipas('masjid').every(k => Math.abs(k.rotation.z) > 1), null, { timeout: 12000 }); assert.equal(rt.pondok.nyala.L.size, 8); await gambar(b, 'masjid-kipas');
  });
  await langkah('satir didorong ke tempat lain dan tidak bisa ditaruh menembus dinding', async () => {
    await ke(a, 'masjid', 4.9, 7.6, 0); await gambar(a, 'masjid-dalam'); await pilih(a, 'Satir'); await pilih(a, 'Pindahkan satir'); await a.waitForTimeout(500);
    await ke(a, 'masjid', 3.6, 2.4, Math.PI); await a.waitForTimeout(700); await gambar(a, 'masjid-satir-dibawa'); await aksi(a, 'Taruh'); await b.waitForFunction(() => window.SQ.scene.getObjectByName('pondok'), null); await a.waitForTimeout(500); const l = rt.pondok.letak.L.get('satir-2'); assert.ok(l && Math.abs(l.z - 1.5) < 0.8, JSON.stringify(l)); assert.equal(rt.pondok.pegang.L.size, 0); await gambar(a, 'masjid-satir-baru');
  });
  await langkah('sajadah digulung, dipindahkan, lalu digelar lagi di saf lain', async () => {
    await ke(a, 'masjid', 7.3, -4.3, Math.PI); await aksi(a, 'Sajadah'); await gambar(a, 'masjid-pilihan-sajadah'); await pilih(a, 'Gulung sajadah'); await a.waitForTimeout(550); await gambar(a, 'masjid-sajadah-menggulung'); await a.waitForTimeout(1200);
    await ke(a, 'masjid', 5.3, -3.6, Math.PI); await aksi(a, 'Sajadah'); await pilih(a, 'Angkat gulungan'); await ke(a, 'masjid', 5.2, -0.6, 0); await a.waitForTimeout(500); await gambar(a, 'masjid-sajadah-dibawa'); await aksi(a, 'Taruh'); await a.waitForTimeout(400);
    await aksi(a, 'Sajadah'); await pilih(a, 'Gelar sajadah'); await a.waitForTimeout(1700); const l = rt.pondok.letak.L.get('sajadah-12'); assert.equal(l.s, 'gelar'); await gambar(a, 'masjid-sajadah-digelar');
  });
  await langkah('sandal menunggu di tepi halaman, dan dipakai lagi di sana', async () => { await ke(a, 'masjid', 0, 19.2, Math.PI); await aksi(a, 'Pakai sandal'); await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === false, null, { timeout: 20000 }); assert.equal(rt.pondok.status(idA).alas, null); });
  assert.deepEqual(galat, []); await selesai(0);
} catch (e) { await selesai(1, e); }
