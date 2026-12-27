/* Kursi dan meja yang bisa dipindah, di Chrome sungguhan (npm run test:perabot). */
import assert from 'node:assert/strict';
import { aksi, buka, galat, gambar, ke, langkah, pilih, rt, selesai } from './alat-pondok.mjs';

try {
  const [a, b] = await Promise.all([buka('Fahri', { width: 860, height: 400 }), buka('Hanif', { width: 393, height: 780 })]);
  const lepas = async p => { await ke(p, 'multimedia', 0, 8.6); await aksi(p, 'Lepas alas kaki'); await p.waitForTimeout(900); }; await Promise.all([lepas(a), lepas(b)]);
  await langkah('bangku komputer bisa dipindah, komputernya tidak', async () => {
    await ke(a, 'multimedia', 5.7, -5.2); await a.waitForTimeout(400); await gambar(a, 'perabot-lab'); await pilih(a, 'Angkat bangku').catch(() => pilih(a, 'Pindahkan bangku')); await a.waitForFunction(() => document.querySelector('#b-aksi').textContent === 'Taruh', null, { timeout: 20000 });
    await ke(a, 'multimedia', 6, -0.8, 0); await a.waitForTimeout(600); await gambar(a, 'perabot-dibawa'); await aksi(a, 'Taruh'); await a.waitForTimeout(500); assert.equal(rt.pondok.letak.L.size, 1, JSON.stringify([...rt.pondok.letak.L])); assert.equal(rt.pondok.pegang.L.size, 0);
    await aksi(a, 'Duduk'); await a.waitForFunction(() => window.SQ.kait.duduk, null, { timeout: 20000 }); await a.waitForTimeout(500); await gambar(a, 'perabot-duduk-di-tempat-baru'); await aksi(a, 'Berdiri');
  });
  await langkah('meja didorong di Ruang Makan, dan tertahan dinding', async () => {
    const M = 'p-ghozaly-mejaSaji-1';
    await ke(a, 'ghozaly', 1.75, 0.35, Math.PI); await ke(b, 'ghozaly', -1.2, 1.2, Math.PI * 0.75); await pilih(a, 'Meja saji').catch(() => {}); await pilih(a, 'Pindahkan meja saji'); await a.waitForFunction(() => document.querySelector('#b-aksi').textContent === 'Taruh', null, { timeout: 20000 });
    await ke(a, 'ghozaly', -1.4, 0.6, Math.PI); await a.waitForTimeout(700); await Promise.all([gambar(a, 'perabot-meja-dibawa'), gambar(b, 'perabot-meja-dilihat')]);
    await a.evaluate(() => { const S = window.SQ, g = S.L.buildings.find(q => q.id === 'ghozaly'); const r = g.rot * Math.PI / 180, x = -1.5, z = 2.5; S.kait.kirim({ t: 'aksi', a: 'taruh', x: g.x + x * Math.cos(r) - z * Math.sin(r), z: g.z + x * Math.sin(r) + z * Math.cos(r), h: 0.3 - r }); }); await a.waitForFunction(() => /Terhalang|Terlalu|kosong|muat/.test(document.querySelector('#toast').textContent), null, { timeout: 20000 }); assert.ok(rt.pondok.pegang.L.has(M), 'masih dibawa: tempatnya tidak boleh');
    await pilih(a, 'Batal'); await a.waitForFunction(() => document.querySelector('#b-aksi').textContent !== 'Taruh', null, { timeout: 20000 }); assert.equal(rt.pondok.letak.L.has(M), false);
  });
  await langkah('kursi dipindah berkali-kali ke segala arah tidak pernah menembus dinding atau perabot', async () => {
    await ke(a, 'multimedia', 3.6, -5.2); await a.waitForTimeout(400); await pilih(a, 'Angkat bangku').catch(() => pilih(a, 'Pindahkan bangku')); await a.waitForFunction(() => document.querySelector('#b-aksi').textContent === 'Taruh', null, { timeout: 20000 });
    const salah = await a.evaluate(async () => { const S = window.SQ, g = S.L.buildings.find(q => q.id === 'multimedia'), r = g.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); let n = 0; const buruk = [];
      for (let i = 0; i < 90; i++) { const x = 3 + (i * 7 % 17) * 0.5, z = -6 + (i * 5 % 13) * 0.55; S.player.x = g.x + x * c - z * s; S.player.z = g.z + x * s + z * c; S.player.dir = i * 1.1; await new Promise(k => setTimeout(k, 45)); const t = S.kait.tembusUji?.(); if (t) { n++; buruk.push([x, z, i]); } } return { n, buruk: buruk.slice(0, 5) }; });
    assert.equal(salah.n, 0, JSON.stringify(salah)); await pilih(a, 'Batal');
  });
  assert.deepEqual(galat, []); await selesai(0);
} catch (e) { await selesai(1, e); }
