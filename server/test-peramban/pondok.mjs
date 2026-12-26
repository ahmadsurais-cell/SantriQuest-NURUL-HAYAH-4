/* Tahap 1 (Pondasi) di Chrome sungguhan: dua pemain di dunia yang sama memakai alas kaki, duduk, menyapu, dan memindahkan benda
   (npm run test:pondok). Gambar layarnya disimpan di folder GAMBAR bila diisi. */
import assert from 'node:assert/strict';
import { aksi, buka, galat, gambar, ke, langkah, pilih, rt, selesai } from './alat-pondok.mjs';

try {
  const [a, b] = await Promise.all([buka('Fahri', { width: 860, height: 400 }), buka('Hanif', { width: 393, height: 780 })]), idA = await a.evaluate(() => fetch('/api/saya').then(r => r.json()).then(x => x.id));
  await langkah('alas kaki dilepas di Batas Suci, baru bisa masuk', async () => {
    await ke(a, 'multimedia', 0, 8.6); await a.waitForFunction(() => document.querySelector('#b-aksi').textContent === 'Lepas alas kaki', null, { timeout: 15000 });
    await a.evaluate(() => { const S = window.SQ, b = S.L.buildings.find(q => q.id === 'multimedia'); S.player.target = { x: b.x, z: b.z }; }); await a.waitForTimeout(1500); assert.equal(await a.evaluate(() => window.SQ.didalam), null, 'tertahan di garis');
    await gambar(a, 'batas-suci'); await aksi(a, 'Lepas alas kaki'); await a.waitForFunction(() => window.SQ.didalam === 'multimedia', null, { timeout: 15000 });
    await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === true, null, { timeout: 8000 }); await ke(a, 'multimedia', 0, 5.4); await a.waitForTimeout(1200); await gambar(a, 'sandal-di-pintu'); await ke(b, 'multimedia', 0, 8.6); await aksi(b, 'Lepas alas kaki'); await b.waitForFunction(() => window.SQ.didalam === 'multimedia', null, { timeout: 15000 });
  });
  await langkah('satu bangku hanya untuk satu pemain, dan pemain lain melihatnya duduk', async () => {
    await ke(a, 'multimedia', 5.7, -5.2); await aksi(a, 'Duduk'); await a.waitForFunction(() => window.SQ.kait.duduk, null, { timeout: 8000 }); await ke(b, 'multimedia', 6, -3.9);
    await b.waitForFunction(id => window.SQ.kait.orang.get(id)?.obj.userData.sikap === 'duduk', idA, { timeout: 8000 }); await b.waitForTimeout(700); await Promise.all([gambar(a, 'duduk'), gambar(b, 'melihat-duduk')]);
    const bangku = [...rt.pondok.pegang.L.keys()][0]; await b.evaluate(k => window.SQ.kait.kirim({ t: 'aksi', a: 'duduk', b: k }), bangku); await b.waitForFunction(() => /sedang dipakai/.test(document.querySelector('#toast').textContent), null, { timeout: 8000 }); assert.equal(rt.pondok.pegang.L.get(bangku).id, idA);
    await pilih(a, 'Nyalakan komputer'); await b.waitForFunction(() => window.SQ.scene.getObjectByName('pondok').children.filter(o => o.name === 'layar' && o.visible).length === 15, null, { timeout: 8000 }); await gambar(a, 'komputer-menyala');
    await aksi(a, 'Berdiri'); await a.waitForFunction(() => !window.SQ.kait.duduk, null, { timeout: 8000 });
  });
  await langkah('menyapu Lab Komputer sampai mendapat XP dan Koin', async () => {
    await ke(a, 'multimedia', 8.3, 4.9); await aksi(a, 'Ambil sapu'); await ke(a, 'multimedia', 5.85, -1.2); await aksi(a, 'Sapu Lab Komputer'); await a.waitForTimeout(600); await gambar(a, 'menyapu');
    const titik = await a.evaluate(() => { const s = []; window.SQ.scene.getObjectByName('pondok').children.forEach(o => { if (o.userData.i != null) s.push([o.position.x, o.position.z]); }); return s; }); assert.equal(titik.length, 6);
    for (const [x, z] of titik) { await a.evaluate(([x, z]) => { window.SQ.player.x = x; window.SQ.player.z = z; }, [x, z]); await a.waitForTimeout(650); await aksi(a, 'Sapu'); }
    await ke(a, 'multimedia', 9.2, 4.9); await aksi(a, 'Buang sampah'); await a.waitForTimeout(400); await aksi(a, 'Kembalikan sapu'); await a.waitForFunction(() => /\+10 XP · \+5 Koin/.test(document.querySelector('#pk-xp').textContent), null, { timeout: 8000 }); assert.equal(rt.pondok.status(idA).xp, 10);
    await a.evaluate(() => document.querySelector('#b-tas').click()); await a.waitForTimeout(400); await gambar(a, 'tas-dan-status'); await a.evaluate(() => document.querySelector('#m-close').click());
  });
  await langkah('memindahkan kursi, dan pemain lain melihatnya di tempat baru', async () => {
    await ke(a, 'multimedia', -10.5, -3.9, Math.PI); await aksi(a, 'Angkat kursi'); await ke(a, 'multimedia', -9.5, -3.2, 0); await a.waitForTimeout(500); await gambar(a, 'mengangkat-kursi'); await pilih(a, 'Putar'); await aksi(a, 'Taruh');
    await a.waitForFunction(() => document.querySelector('#b-aksi').textContent !== 'Taruh', null, { timeout: 8000 }); assert.equal(rt.pondok.letak.L.size, 1); assert.equal(rt.pondok.pegang.L.size, 0);
  });
  await langkah('benda kecil: wastafel membuka beberapa pilihan, dan tombolnya menunggu sampai selesai', async () => {
    await ke(a, 'multimedia', 8.15, 2.7); await aksi(a, 'Wastafel'); await gambar(a, 'pilihan-wastafel'); await pilih(a, 'Cuci tangan'); await a.waitForFunction(() => document.querySelector('#b-aksi').classList.contains('sibuk') && window.SQ.charObj.userData.sikap === 'kerja', null, { timeout: 8000 }); await gambar(a, 'cuci-tangan'); await a.waitForFunction(() => !document.querySelector('#b-aksi').classList.contains('sibuk'), null, { timeout: 9000 }); for (let i = 0; i < 20 && rt.pondok.status(idA).xp < 11; i++) await a.waitForTimeout(100); assert.equal(rt.pondok.status(idA).xp, 11);   // server menghitungnya sesaat setelah tombolnya selesai
  });
  /** Mengikuti panah kuning seperti pemain: berjalan ke titik yang ditunjuk sampai tombol besarnya menjadi kegiatannya. */
  const ikutiPanah = async (p, teks, detik) => { for (let i = 0; i < detik * 4; i++) { if (await p.evaluate(t => { const b = document.querySelector('#b-aksi'); if (!b.hidden && b.textContent === t) return true; const S = window.SQ, q = S.kait.titik(); if (q) { const dx = q.x - S.player.x, dz = q.z - S.player.z, d = Math.hypot(dx, dz) || 1, j = Math.max(d, 2.5); S.player.target = { x: S.player.x + dx / d * j, z: S.player.z + dz / d * j }; } return false; }, teks)) return; await p.waitForTimeout(250); } assert.fail('tidak sampai: ' + teks); };
  const mulai = async (p, k) => { await p.evaluate(() => document.querySelector('#b-kegiatan').click()); await p.waitForSelector(`#m-body [data-k=${k}]`); };
  await langkah('Kegiatan: dipilih di Menu, ditunjukkan panah, lalu dikerjakan dengan satu tekan dan alatnya terlihat pemain lain', async () => {
    await mulai(a, 'lapkomputer'); await gambar(a, 'daftar-kegiatan'); const xp = rt.pondok.status(idA).xp; await a.evaluate(() => document.querySelector('#m-body [data-k=lapkomputer]').click()); await a.waitForTimeout(500);
    assert.match(await a.textContent('#pk-tugas'), /^Lap layar: /); await gambar(a, 'ikuti-panah'); await ikutiPanah(a, 'Lap layar', 25); await gambar(a, 'sampai-di-tempat'); await aksi(a, 'Lap layar');
    await a.waitForFunction(() => window.SQ.charObj.getObjectByName('alat')?.userData.k === 'lapkomputer', null, { timeout: 8000 }); await b.waitForFunction(id => window.SQ.kait.orang.get(id)?.obj.getObjectByName('alat')?.userData.k === 'lapkomputer', idA, { timeout: 8000 }); await a.waitForTimeout(1300); await gambar(a, 'mengelap-layar');
    await a.waitForFunction(() => !window.SQ.kait.sibuk && document.querySelector('#pk-tugas').hidden && !window.SQ.charObj.getObjectByName('alat'), null, { timeout: 9000 }); for (let i = 0; i < 20 && rt.pondok.status(idA).xp < xp + 2; i++) await a.waitForTimeout(100); assert.equal(rt.pondok.status(idA).xp, xp + 2); await a.waitForTimeout(400); assert.equal(await a.evaluate(() => window.SQ.kait.tujuan()), null, 'kegiatannya selesai, panahnya hilang');
    await mulai(a, 'lapkomputer'); await a.waitForFunction(() => /1 dari 2 kali hari ini/.test(document.querySelector('#m-body [data-k=lapkomputer]').parentElement.textContent), null, { timeout: 5000 }); await a.evaluate(() => document.querySelector('#m-close').click());
  });
  await langkah('keluar gedung: sandal menunggu di depan pintu, dan baru terpakai setelah tombolnya ditekan', async () => {
    await pilih(a, 'Keluar gedung'); await a.waitForFunction(() => !window.SQ.didalam, null, { timeout: 40000 }); await ke(a, 'multimedia', 0, 14); await a.waitForTimeout(1500); assert.equal(await a.evaluate(() => window.SQ.charObj.userData.tanpaAlas), true, 'sandal tidak terpakai sendiri'); assert.match(await a.textContent('#pk-tugas'), /^Sandalmu di depan Gedung Multimedia, \d+ m$/); await gambar(a, 'sandal-tertinggal');
    await ke(a, 'multimedia', 0, 7.6); await aksi(a, 'Pakai sandal'); await a.waitForFunction(() => window.SQ.charObj.userData.tanpaAlas === false, null, { timeout: 8000 }); await gambar(a, 'sandal-terpakai'); assert.equal(rt.pondok.status(idA).alas, null);
  });
  assert.deepEqual(galat, []); await selesai(0);
} catch (e) { await selesai(1, e); }
