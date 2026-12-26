/* Motor di Chrome sungguhan: santri wajib meminta izin, guru menjawabnya, lalu motornya dikendarai dan diparkir (npm run test:motor).
   Gambar layarnya disimpan di folder GAMBAR bila diisi. */
import assert from 'node:assert/strict';
import { aksi, buka, galat, gambar, langkah, pilih, rt, selesai } from './alat-pondok.mjs';

const keMotor = (p, i) => p.evaluate(i => { const S = window.SQ, m = S.L.buildings.filter(b => b.type === 'motor')[i]; S.player.target = null; S.player.x = m.x; S.player.z = m.z + 1.9; S.player.dir = Math.PI; }, i), tombol = p => p.evaluate(() => document.querySelector('#b-aksi').textContent);
try {
  const [a, g] = await Promise.all([buka('Fahri', { width: 860, height: 400 }), buka('Ustadz', { width: 393, height: 780 }, 'asatidz')]), id = await a.evaluate(() => fetch('/api/saya').then(r => r.json()).then(x => x.id));
  await langkah('santri tidak bisa naik motor tanpa izin guru', async () => {
    await keMotor(a, 0); await aksi(a, 'Minta izin motor'); await a.waitForFunction(() => !document.querySelector('#modal').hidden, null, { timeout: 5000 }); await a.waitForTimeout(300); await gambar(a, 'minta-izin');
    await a.evaluate(() => window.SQ.kait.kirim({ t: 'aksi', a: 'naik', b: 'a:gz_motor_1' })); await a.waitForFunction(() => /wajib minta izin guru/.test(document.querySelector('#toast').textContent), null, { timeout: 8000 }); assert.equal(rt.pondok.pegang.L.size, 0);
    await a.evaluate(() => [...document.querySelectorAll('#m-body button')].find(b => b.textContent === 'Mengantar barang').click()); await aksi(a, 'Izin menunggu'); await a.evaluate(() => document.querySelector('#m-close').click());
  });
  await langkah('guru menerima permintaannya dan mengizinkan 15 menit', async () => {
    await g.waitForFunction(() => /1 santri minta izin motor/.test(document.querySelector('#pk-izin').textContent) && !document.querySelector('#pk-izin').hidden, null, { timeout: 8000 }); await gambar(g, 'guru-diberi-tahu'); await g.evaluate(() => document.querySelector('#pk-izin').click()); await g.waitForTimeout(400); await gambar(g, 'guru-menjawab');
    await g.evaluate(() => [...document.querySelectorAll('#m-body button')].find(b => b.textContent === 'Izinkan 15 menit').click()); await a.waitForFunction(() => /mengizinkanmu/.test(document.querySelector('#toast').textContent), null, { timeout: 8000 }); await g.evaluate(() => document.querySelector('#m-close').click());
  });
  await langkah('naik motor, berjalan dengan percepatan, dan guru melihatnya', async () => {
    await aksi(a, 'Naik motor'); await a.waitForFunction(() => window.SQ.kait.kendara, null, { timeout: 8000 }); assert.equal(rt.pondok.pegang.L.get('a:gz_motor_1').id, id); await g.evaluate(() => { const S = window.SQ; S.player.x = 6; S.player.z = 40; });
    await a.evaluate(() => { const S = window.SQ; S.player.x = -2; S.player.z = 44; S.player.dir = Math.PI; window.awal = [S.player.x, S.player.z]; window.cepat = []; window.catat = setInterval(() => window.cepat.push(S.kait.kendara ? S.kait.kendara.v : 0), 100); dispatchEvent(new KeyboardEvent('keydown', { key: 'w' })); });
    await a.waitForFunction(() => Math.hypot(window.SQ.player.x - window.awal[0], window.SQ.player.z - window.awal[1]) > 5, null, { timeout: 20000 }); const v = await a.evaluate(() => { clearInterval(window.catat); return window.cepat; }); assert.ok(v.length > 4 && v[1] < 2.5 && Math.max(...v) > 3, 'lajunya bertambah pelan-pelan: ' + v.map(x => x.toFixed(1)).join(' ')); await gambar(a, 'naik-motor'); await a.evaluate(() => dispatchEvent(new KeyboardEvent('keyup', { key: 'w' })));
    await g.waitForFunction(i => window.SQ.kait.orang.get(i)?.obj.userData.sikap === 'motor', id, { timeout: 8000 }); await a.waitForFunction(() => !window.SQ.kait.kendara.v, null, { timeout: 15000 }); await g.evaluate(i => { const S = window.SQ, o = S.kait.orang.get(i); S.player.x = o.x + 1.5; S.player.z = o.z + 3; }, id); await g.waitForTimeout(1200); await gambar(g, 'guru-melihat-motor');
  });
  await langkah('turun: motornya terparkir di tempat itu, dan tidak bisa masuk gedung', async () => {
    assert.equal(await tombol(a), 'Turun'); await aksi(a, 'Turun'); await a.waitForFunction(() => !window.SQ.kait.kendara, null, { timeout: 8000 }); const l = rt.pondok.letak.L.get('a:gz_motor_1'); assert.ok(l); await g.waitForFunction(([x, z]) => { const o = window.SQ.asetGrup('gz_motor_1'); return Math.hypot(o.position.x - x, o.position.z - z) < 0.1; }, [l.x, l.z], { timeout: 8000 });
    await a.waitForTimeout(500); await gambar(a, 'motor-diparkir');
  });
  await langkah('menu, pengaturan, dan ukuran tombol', async () => {
    await g.evaluate(() => document.querySelector('#b-menu').click()); await g.waitForTimeout(300); await gambar(g, 'menu-dibuka'); assert.match(await g.evaluate(() => document.querySelector('#lembar-judul').textContent), /Dunia Putra · 2 orang/); await g.evaluate(() => document.querySelector('#b-atur').click()); await g.waitForTimeout(300); await gambar(g, 'pengaturan'); await g.evaluate(() => document.querySelector('#m-close').click());
    for (const [p, n] of [[a, 'mendatar'], [g, 'tegak']]) { const r = await p.evaluate(() => { const k = ['#b-menu', '#hud', '#mini', '#b-aksi', '#b-lari', '#mb-open', '#joy'].map(s => [s, document.querySelector(s).getBoundingClientRect()]).filter(([, r]) => r.width > 0), t = []; for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) { const [a, b] = [k[i][1], k[j][1]]; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) t.push(k[i][0] + ' ' + k[j][0]); } return { t, luar: k.filter(([, r]) => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).map(x => x[0]), kecil: k.filter(([s, r]) => /b-|open/.test(s) && Math.min(r.width, r.height) < 48).map(x => x[0]) }; }); assert.deepEqual(r, { t: [], luar: [], kecil: [] }, 'tombol layar ' + n); }
  });
  assert.deepEqual(galat, []); await selesai(0);
} catch (e) { await selesai(1, e); }
