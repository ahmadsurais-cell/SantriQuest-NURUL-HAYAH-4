/* Isi masjid di Chrome sungguhan, dua pemain: Batas Suci di depan pintu, satir, sajadah, dan kipas (npm run test:masjid). */
import assert from 'node:assert/strict';
import { aksi, buka, galat, gambar, ke, langkah, pilih, rt, selesai } from './alat-pondok.mjs';

try {
  const [a, b] = await Promise.all([buka('Fahri', { width: 860, height: 400 }), buka('Abi', { width: 393, height: 780 }, 'mudir')]), idA = await a.evaluate(() => fetch('/api/saya').then(r => r.json()).then(x => x.id));
  await langkah('Batas Suci hanya di depan pintu, halamannya bebas', async () => {
    await ke(a, 'masjid', 6, 16, Math.PI); await a.waitForTimeout(500); assert.notEqual(await a.evaluate(() => document.querySelector('#b-aksi').textContent), 'Lepas alas kaki', 'halamannya boleh diinjak bersandal'); await ke(a, 'masjid', 0, 15.6, Math.PI); await a.waitForTimeout(700); await gambar(a, 'masjid-batas-suci'); await a.evaluate(() => { const S = window.SQ, b = S.L.buildings.find(q => q.id === 'masjid'); S.player.target = { x: b.x, z: b.z }; }); await a.waitForTimeout(1800);
    assert.equal(await a.evaluate(() => window.SQ.didalam), null); await aksi(a, 'Lepas alas kaki'); await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === true, null, { timeout: 20000 }); assert.match(rt.pondok.status(idA).alas, /^masjid@/);
    await ke(a, 'masjid', 13.6, 1.2, -Math.PI / 2); await a.waitForTimeout(900); await gambar(a, 'masjid-batas-samping'); await ke(b, 'masjid', 0.6, 14.6, Math.PI); await aksi(b, 'Lepas alas kaki'); await b.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === true, null, { timeout: 20000 });
  });
  await langkah('kipas dinyalakan, dan pemain lain melihatnya berputar', async () => {
    await ke(a, 'masjid', -8.9, 3.4, -Math.PI / 2); await ke(b, 'masjid', -5, 6.6, Math.PI); await pilih(a, 'Nyalakan semua kipas'); await b.waitForFunction(() => window.SQ.kipas('masjid').length === 8 && window.SQ.kipas('masjid').every(k => Math.abs(k.rotation.z) > 1), null, { timeout: 12000 }); assert.equal(rt.pondok.nyala.L.size, 8); await gambar(b, 'masjid-kipas');
  });
  await langkah('satir didorong ke tempat lain dan tidak bisa ditaruh menembus dinding', async () => {
    await ke(a, 'masjid', 4.9, 8.1, 0); await gambar(a, 'masjid-dalam'); await pilih(a, 'Satir'); await pilih(a, 'Pindahkan satir'); await a.waitForTimeout(500);
    await ke(a, 'masjid', 3.6, 2.4, Math.PI); await a.waitForTimeout(700); await gambar(a, 'masjid-satir-dibawa'); await aksi(a, 'Taruh'); await b.waitForFunction(() => window.SQ.scene.getObjectByName('pondok'), null); await a.waitForTimeout(500); const l = rt.pondok.letak.L.get('satir-2'); assert.ok(l && Math.abs(l.z - 1.5) < 0.8, JSON.stringify(l)); assert.equal(rt.pondok.pegang.L.size, 0); await gambar(a, 'masjid-satir-baru');
  });
  await langkah('sajadah digulung, dipindahkan, lalu digelar lagi di saf lain', async () => {
    await ke(a, 'masjid', 7.3, -4.3, Math.PI); await aksi(a, 'Sajadah'); await gambar(a, 'masjid-pilihan-sajadah'); await pilih(a, 'Gulung sajadah'); await a.waitForTimeout(550); await gambar(a, 'masjid-sajadah-menggulung'); await a.waitForTimeout(1200);
    await ke(a, 'masjid', 5.3, -3.6, Math.PI); await aksi(a, 'Sajadah'); await pilih(a, 'Angkat gulungan'); await ke(a, 'masjid', 5.2, -2.2, 0); await a.waitForTimeout(500); await gambar(a, 'masjid-sajadah-dibawa'); await aksi(a, 'Taruh'); await a.waitForTimeout(400);
    await aksi(a, 'Sajadah'); await pilih(a, 'Gelar sajadah'); await a.waitForTimeout(1700); const l = rt.pondok.letak.L.get('sajadah-12'); assert.equal(l.s, 'gelar'); await gambar(a, 'masjid-sajadah-digelar');
  });
  await langkah('gulungan diambil dari tumpukan dan digelar langsung; Mudir menggelar semuanya sampai lantainya tertutup penuh', async () => {
    const isi = () => a.evaluate(() => { const d = []; window.SQ.scene.getObjectByName('pondok').traverse(o => { if (o.userData.karpet) d.push([o.userData.karpet.l.visible, o.userData.karpet.r.visible]); }); return d; }); assert.equal((await isi()).length, 64);
    await ke(a, 'masjid', 8.2, 8.7, Math.PI / 2); await a.waitForTimeout(600); await gambar(a, 'masjid-tumpukan'); await pilih(a, 'Sajadah'); await pilih(a, 'Angkat gulungan'); await a.waitForTimeout(400); await ke(a, 'masjid', 3, 2, Math.PI); await pilih(a, 'Gelar di sini'); await a.waitForTimeout(1700); assert.equal([...rt.pondok.letak.L.values()].filter(l => l.s === 'gelar' && l.x === 2.475 && Math.abs(l.z - 2) < 0.7).length, 1); assert.equal(rt.pondok.pegang.L.size, 0); await gambar(a, 'masjid-digelar-langsung');
    await ke(b, 'masjid', 8.2, 9.2, Math.PI / 2); await aksi(b, 'Sajadah'); await pilih(b, 'Gelar semua sajadah'); await a.waitForTimeout(2600); const d = await isi(); assert.ok(d.every(([l, r]) => l && !r), 'semua tergelar: ' + d.filter(([l, r]) => !l || r).length); await ke(a, 'masjid', 0, 9.4, Math.PI); await a.waitForTimeout(700); await gambar(a, 'masjid-lantai-penuh'); await gambar(b, 'masjid-lantai-penuh-mudir');
    await ke(b, 'masjid', 1.2, 0.3, 0); await aksi(b, 'Sajadah'); await pilih(b, 'Rapikan ruangan').catch(async () => { await aksi(b, 'Sajadah'); await pilih(b, 'Rapikan ruangan'); }); await a.waitForTimeout(2600); assert.equal((await isi()).filter(([l, r]) => !l && r).length, 52); await gambar(a, 'masjid-rapi');
  });
  await langkah('sandal menunggu di depan pintu, dan dipakai lagi di sana', async () => { await ke(a, 'masjid', 0, 15, Math.PI); await aksi(a, 'Pakai sandal'); await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === false, null, { timeout: 20000 }); assert.equal(rt.pondok.status(idA).alas, null); });
  assert.deepEqual(galat, []); await selesai(0);
} catch (e) { await selesai(1, e); }
