import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';

let server, base, db, rt;
before(async () => {
  server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  const config = loadConfig({ PUBLIC_URL: base, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi' });
  db = openDb(':memory:'); rt = createRealtime(config, db);
  server.on('request', createApp(config, db, { realtime: rt })); server.on('upgrade', rt.upgrade);
});
after(() => { rt.close(); server.close(); db.close(); });

function account(name, role, side) {
  const p = db.savePerson({ id: 'id-' + name, name, username: name.toLowerCase(), role, side });
  const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8);
  return { cookie: `sq_sesi=${t}`, id: p.id };
}
const get = async (path, a) => { const r = await fetch(base + path, { headers: a ? { cookie: a.cookie } : {} }); return { status: r.status, body: await r.json() }; };
const post = async (path, a, body = {}) => { const r = await fetch(base + path, { method: 'POST', headers: { cookie: a.cookie, 'x-santriquest': '1', 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json() }; };
function listen(a) {
  const ws = new WebSocket(`${base.replace('http', 'ws')}/ws?dunia=L`, { headers: { cookie: a.cookie } });
  ws.got = []; ws.onmessage = e => ws.got.push(JSON.parse(e.data));
  ws.ready = new Promise(r => ws.onopen = r);
  return ws;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const plot = { id: 'kosong_utara', type: 'kosong', name: 'Ruang Kosong Utara', x: 60, z: 50, w: 20, d: 14, rot: 0 };
const gazebo = (id, x = 60, z = 50, extra = {}) => ({ id, type: 'gazebo', name: 'Gazebo Baru', x, z, w: 6, d: 5, rot: 0, ...extra });

let mudir, santri;
test('peta resmi bisa dibaca siapa saja, mulai dari layout repo', async () => {
  const { body } = await get('/api/peta');
  assert.equal(body.rev, 1);
  assert.ok(body.layout.buildings.some(b => b.id === 'masjid'));
});

test('hanya Mudir yang menerbitkan peta, dengan pemeriksaan versi', async () => {
  mudir = account('Abi', 'guru', 'L'); santri = account('Fahri', 'santri', 'L');
  const cur = (await get('/api/peta')).body;
  const layout = { ...cur.layout, buildings: [...cur.layout.buildings, plot] };
  assert.equal((await post('/api/peta/terbitkan', santri, { base: 1, layout })).status, 403);
  assert.equal((await post('/api/peta/terbitkan', account('UstadzAde', 'guru', 'L'), { base: 1, layout })).status, 403);
  assert.equal((await post('/api/peta/terbitkan', mudir, { base: 1, layout: { buildings: 'bukan daftar' } })).body.error, 'peta');
  const ws = listen(santri); await ws.ready;
  const r = await post('/api/peta/terbitkan', mudir, { base: 1, layout, note: 'Tambah Ruang Kosong utara' });
  assert.equal(r.body.rev, 2);
  assert.equal((await post('/api/peta/terbitkan', mudir, { base: 1, layout })).status, 409);
  await wait(100);
  assert.ok(ws.got.some(m => m.t === 'layout' && m.rev === 2 && m.by === 'Abi'));
  ws.close();
  const hist = (await get('/api/peta/riwayat', mudir)).body.history;
  assert.equal(hist[0].note, 'Tambah Ruang Kosong utara'); assert.equal(hist[0].name, 'Abi');
});

test('santri mengusulkan bangunan di dalam Ruang Kosong saja', async () => {
  const add = [gazebo('gazebo_baru')];
  assert.equal((await post('/api/peta/usul', santri, { base: 1, add })).status, 409);
  assert.equal((await post('/api/peta/usul', santri, { base: 2, add: [gazebo('g_luar', 0, 0)] })).body.error, 'luar_petak');
  assert.equal((await post('/api/peta/usul', santri, { base: 2, add: [gazebo('g_pinggir', 68, 50)] })).body.error, 'luar_petak');
  assert.equal((await post('/api/peta/usul', santri, { base: 2, add: [{ ...gazebo('m'), type: 'masjid' }] })).body.error, 'jenis');
  assert.equal((await post('/api/peta/usul', santri, { base: 2, add: [gazebo('masjid')] })).body.error, 'usulan');
  assert.equal((await post('/api/peta/usul', account('Tamu', null, 'L'), { base: 2, add })).status, 403);
  const ws = listen(mudir); await ws.ready;
  const r = await post('/api/peta/usul', santri, { base: 2, add: [gazebo('gazebo_baru', 60, 50, { onclick: 'alert(1)', parts: [{}] })], note: 'Tempat istirahat' });
  assert.equal(r.status, 200);
  await wait(100);
  assert.ok(ws.got.some(m => m.t === 'usulan' && m.name === 'Fahri'));
  ws.close();
  const list = (await get('/api/peta/usulan', mudir)).body.proposals;
  assert.equal(list.length, 1); assert.equal(list[0].name, 'Fahri'); assert.equal(list[0].note, 'Tempat istirahat');
  assert.equal(list[0].additions[0].onclick, 'alert(1)');   // teks biasa, tidak pernah dijalankan peta
  assert.ok(!('parts' in list[0].additions[0]));
  assert.equal((await get('/api/peta/usulan', santri)).status, 403);
});

test('Mudir menyetujui: bangunan masuk peta resmi dan pengusul diberi tahu', async () => {
  const ws = listen(santri); await ws.ready;
  const [p] = (await get('/api/peta/usulan', mudir)).body.proposals;
  assert.equal((await post(`/api/peta/usulan/${p.id}/setujui`, santri)).status, 403);
  const r = await post(`/api/peta/usulan/${p.id}/setujui`, mudir);
  assert.equal(r.body.rev, 3);
  const cur = (await get('/api/peta')).body;
  assert.ok(cur.layout.buildings.some(b => b.id === 'gazebo_baru'));
  await wait(100);
  assert.ok(ws.got.some(m => m.t === 'info' && /disetujui Abi/.test(m.teks)));
  assert.ok(ws.got.some(m => m.t === 'layout' && m.rev === 3));
  assert.equal((await post(`/api/peta/usulan/${p.id}/setujui`, mudir)).status, 404);
  const mine = (await get('/api/peta/usulanku', santri)).body.proposals;
  assert.equal(mine[0].status, 'disetujui'); assert.equal(mine[0].appliedRev, 3);
  ws.close();
});

test('usulan ditolak dengan alasan, atau gagal bila tempatnya sudah terpakai', async () => {
  const a = await post('/api/peta/usul', santri, { base: 3, add: [gazebo('gazebo_dua', 54, 46)] });
  const b = await post('/api/peta/usul', santri, { base: 3, add: [gazebo('gazebo_tiga', 66, 54)] });
  await post(`/api/peta/usulan/${a.body.id}/tolak`, mudir, { alasan: 'Terlalu dekat pohon' });
  const mine = (await get('/api/peta/usulanku', santri)).body.proposals;
  assert.equal(mine.find(x => x.id === a.body.id).status, 'ditolak');
  assert.equal(mine.find(x => x.id === a.body.id).reason, 'Terlalu dekat pohon');
  // Mudir menghapus Ruang Kosong sebelum menyetujui: usulan yang tersisa tidak bisa diterapkan.
  const cur = (await get('/api/peta')).body;
  await post('/api/peta/terbitkan', mudir, { base: cur.rev, layout: { ...cur.layout, buildings: cur.layout.buildings.filter(x => x.type !== 'kosong') } });
  assert.equal((await post(`/api/peta/usulan/${b.body.id}/setujui`, mudir)).body.error, 'tidak_ada_ruang_kosong');
  // Mengembalikan versi lama.
  const back = await post('/api/peta/kembalikan', mudir, { rev: 3 });
  assert.equal(back.body.rev, 5);
  assert.ok((await get('/api/peta')).body.layout.buildings.some(x => x.id === 'kosong_utara'));
});

test('peta resmi lama di server: Gedung Multimedia diperluas sekali saja, dan gedung yang sudah diubah Mudir dibiarkan', async () => {
  const { createWorld } = await import('../src/world.js'), { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../../', import.meta.url)), gedung = w => w.current().layout.buildings.find(b => b.id === 'multimedia');
  const lama = ubah => {
    const d = openDb(':memory:'), sql = d.raw, w = createWorld(d, root), L = w.current().layout;
    Object.assign(L.buildings.find(b => b.id === 'multimedia'), { x: -38, z: 40, w: 18, d: 9 }, ubah); L.buildings.find(b => b.id === 'gerbang').x += 1;
    sql.prepare('INSERT INTO layouts (layout, by_player, note, at) VALUES (?, ?, ?, ?)').run(JSON.stringify(L), null, 'lama', 1);
    return { d, sql, L };
  };
  const a = lama({}), w1 = createWorld(a.d, root), rev = w1.current().rev;
  assert.deepEqual([gedung(w1).x, gedung(w1).z, gedung(w1).w, gedung(w1).d], [-40, 43, 24, 13]);
  assert.equal(w1.current().layout.buildings.find(b => b.id === 'gerbang').x, a.L.buildings.find(b => b.id === 'gerbang').x);   // perubahan Mudir lainnya tetap ada
  assert.equal(createWorld(a.d, root).current().rev, rev);                      // server dinyalakan ulang: tidak ada versi baru lagi
  const b = lama({ x: -30 }), w2 = createWorld(b.d, root); assert.equal(gedung(w2).w, 18); assert.equal(gedung(w2).x, -30);
});

test('peta resmi lama di server: masjid baru dan aset halamannya dipasang sekali saja, tanpa menyentuh yang sudah diubah Mudir', async () => {
  const { createWorld, validLayout } = await import('../src/world.js'), { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../../', import.meta.url)), masjid = w => w.current().layout.buildings.find(b => b.id === 'masjid'), aset = w => w.current().layout.buildings.filter(b => b.id.startsWith('hm_'));
  const jalan = [[[0, 60], [14, 56], [26, 50]], [[-28, 48], [-28, 12], [24, 12], [24, 34], [26, 44]]];
  const lama = ubah => {
    const d = openDb(':memory:'), w = createWorld(d, root), L = w.current().layout, baru = JSON.parse(JSON.stringify(L));
    L.buildings = L.buildings.filter(b => !b.id.startsWith('hm_')); L.buildings.push({ id: 'area_0', type: 'area', kind: 'paving', x: 26, z: 44, w: 6, d: 18, rot: 0, solid: false, label: false }, { id: 'buatan_mudir', type: 'rumah', name: 'Buatan Mudir', x: 25, z: 30, w: 5, d: 5, rot: 0 });
    Object.assign(L.buildings.find(b => b.id === 'masjid'), { x: 38, z: 44, w: 22, d: 16, h: 5.5, style: { trim: '#123456' } }, ubah);
    L.roads.find(r => r.pts[0][0] === 0 && r.pts[0][1] === 60).pts = jalan[0]; L.roads.find(r => r.pts[1][0] === -28 && r.pts[1][1] === 12 && r.pts.length === 3).pts = jalan[1]; L.trees.push([24, 44, 1, 0], [-80, 60, 1, 0]);
    d.raw.prepare('INSERT INTO layouts (layout, by_player, note, at) VALUES (?, ?, ?, ?)').run(JSON.stringify(L), null, 'lama', 1);
    return { d, L, baru };
  };
  const a = lama({}), w1 = createWorld(a.d, root), rev = w1.current().rev, L1 = w1.current().layout;
  assert.deepEqual([masjid(w1).x, masjid(w1).z, masjid(w1).w, masjid(w1).d, masjid(w1).style.trim], [39.2, 44, 20, 22.4, '#123456']);
  const n = a.baru.buildings.filter(b => b.id.startsWith('hm_')).length; assert.ok(n > 50 && aset(w1).length < n && aset(w1).length > n - 6, 'aset halaman terpasang, kecuali yang tertimpa bangunan Mudir: ' + aset(w1).length + ' dari ' + n);
  assert.ok(L1.buildings.some(b => b.id === 'buatan_mudir') && !L1.buildings.some(b => b.id === 'area_0'));
  assert.deepEqual(L1.roads.map(r => r.pts), a.baru.roads.map(r => r.pts));                         // jalan sama dengan peta di repo
  assert.ok(!L1.trees.some(t => t[0] === 24 && t[1] === 44) && L1.trees.some(t => t[0] === -80 && t[1] === 60));   // hanya pohon di halaman baru yang hilang
  validLayout(L1);
  assert.equal(createWorld(a.d, root).current().rev, rev);                      // server dinyalakan ulang: tidak ada versi baru lagi
  const b = lama({ x: 35 }), w2 = createWorld(b.d, root); assert.equal(masjid(w2).w, 22); assert.equal(aset(w2).length, 0);
});

test('peta resmi lama di server: gazebo, Al-Ghozaly, dan kedua kamar mandi dibuat ulang sekali saja, tanpa menyentuh yang sudah diubah Mudir', async () => {
  const { createWorld, validLayout } = await import('../src/world.js'), { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../../', import.meta.url)), cari = (w, id) => w.current().layout.buildings.find(b => b.id === id), aset = (w, selatan) => w.current().layout.buildings.filter(b => b.id.startsWith('gz_') && (b.z >= 50) === selatan).length;
  const TAPAK = { ghozaly: ['gedung', 62, 8, 34, 11, 90], gazebo: ['gazebo', 47, -16, 10, 7, 90], km_masjid: ['rumah', 21, 64, 8, 6.5, 90], wudhu: ['rumah', 31, 64, 9, 6, 180] };
  const lama = (ubah = {}) => {
    const d = openDb(':memory:'), w = createWorld(d, root), L = w.current().layout, baru = JSON.parse(JSON.stringify(L));
    L.buildings = L.buildings.filter(b => !b.id.startsWith('gz_'));
    for (const [id, [type, x, z, bw, bd, rot]] of Object.entries(TAPAK)) { const b = L.buildings.find(q => q.id === id); delete b.kind; Object.assign(b, { type, x, z, w: bw, d: bd, rot, style: { trim: '#e0902a' }, floors: 1 }, ubah[id]); }
    Object.assign(L.buildings.find(b => b.id === 'hm_mejaair_1'), { x: 41.6, z: 58.6 });
    L.buildings.push({ id: 'area_2', type: 'area', kind: 'paving', x: 47, z: -16, w: 10, d: 7, rot: 0, solid: false }, { id: 'buatan_mudir', type: 'rumah', name: 'Buatan Mudir', x: 65, z: 34, w: 6, d: 6, rot: 0 });
    L.roads.find(r => r.pts[0][0] === 24).pts = [[24, 12], [51, 12]]; L.roads.find(r => r.pts.at(-1)[0] === 33).pts = [[51, 30], [51, -21.5], [33, -21.5]];
    L.fences = L.fences.filter(f => !(f.kind === 'seng' && f.pts[0][0] > 0)); L.trees.push([56, 17, 1, 0], [-80, 60, 1, 0]);
    d.raw.prepare('INSERT INTO layouts (layout, by_player, note, at) VALUES (?, ?, ?, ?)').run(JSON.stringify(L), null, 'lama', 1);
    return { d, baru };
  };
  const a = lama(), w1 = createWorld(a.d, root), rev = w1.current().rev, L1 = w1.current().layout, n = s => a.baru.buildings.filter(b => b.id.startsWith('gz_') && (b.z >= 50) === s).length;
  for (const id of Object.keys(TAPAK)) assert.deepEqual(cari(w1, id), a.baru.buildings.find(b => b.id === id));
  assert.ok(n(false) > 20 && aset(w1, false) === n(false) - 1 && aset(w1, true) === n(true), 'aset terpasang, kecuali pisang yang tertimpa bangunan Mudir');
  assert.ok(L1.buildings.some(b => b.id === 'buatan_mudir') && !L1.buildings.some(b => b.type === 'area' && b.x === 47));
  assert.deepEqual(L1.roads, a.baru.roads); assert.deepEqual(L1.fences, a.baru.fences); assert.equal(cari(w1, 'hm_mejaair_1').x, a.baru.buildings.find(b => b.id === 'hm_mejaair_1').x);
  assert.ok(!L1.trees.some(t => t[0] === 56 && t[1] === 17) && L1.trees.some(t => t[0] === -80 && t[1] === 60));
  validLayout(L1);
  assert.equal(createWorld(a.d, root).current().rev, rev);                      // server dinyalakan ulang: tidak ada versi baru lagi
  // Gazebo yang sudah digeser Mudir: bagian Al-Ghozaly tidak disentuh, kamar mandi tetap diperbarui.
  const b = lama({ gazebo: { x: 40 } }), w2 = createWorld(b.d, root); assert.deepEqual([cari(w2, 'gazebo').x, cari(w2, 'ghozaly').type, cari(w2, 'ghozaly').x, aset(w2, false)], [40, 'gedung', 62, 0]); assert.equal(cari(w2, 'wudhu').type, 'kamarmandi'); assert.equal(aset(w2, true), n(true));
  const c = lama({ gazebo: { x: 40 }, wudhu: { rot: 0 } }), r3 = c.d.raw.prepare('SELECT MAX(rev) AS r FROM layouts').get().r; assert.equal(createWorld(c.d, root).current().rev, r3);
});

test('peta resmi lama di server: keterangan dan aset Pos Security dipasang sekali saja, kecuali posnya sudah dipindah Mudir', async () => {
  const { createWorld, validLayout } = await import('../src/world.js'), { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../../', import.meta.url)), pos = w => w.current().layout.buildings.find(b => b.id === 'pos'), aset = w => w.current().layout.buildings.filter(b => b.id.startsWith('ps_')).length;
  const lama = ubah => {
    const d = openDb(':memory:'), w = createWorld(d, root), L = w.current().layout, n = aset(w); L.buildings = L.buildings.filter(b => !b.id.startsWith('ps_'));
    Object.assign(L.buildings.find(b => b.id === 'pos'), { desc: 'Pos jaga lama.', src: 'foto', style: { wall: '#ddeeff' } }, ubah);
    d.raw.prepare('INSERT INTO layouts (layout, by_player, note, at) VALUES (?, ?, ?, ?)').run(JSON.stringify(L), null, 'lama', 1); return { d, n };
  };
  const a = lama({}), w1 = createWorld(a.d, root), rev = w1.current().rev; assert.ok(a.n >= 5); assert.equal(aset(w1), a.n); assert.match(pos(w1).desc, /panel/); assert.equal(pos(w1).style.wall, '#ddeeff'); validLayout(w1.current().layout);
  assert.equal(createWorld(a.d, root).current().rev, rev);
  const b = lama({ x: 14 }), w2 = createWorld(b.d, root); assert.equal(aset(w2), 0); assert.equal(pos(w2).desc, 'Pos jaga lama.');
});

test('peta resmi lama di server: tiga motor lama diganti dua matic dan dua bebek sekali saja, kecuali sudah diubah Mudir', async () => {
  const { createWorld, validLayout } = await import('../src/world.js'), { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../../', import.meta.url)), motor = w => w.current().layout.buildings.filter(b => b.type === 'motor');
  const lama = ubah => {
    const d = openDb(':memory:'), L = createWorld(d, root).current().layout; L.buildings = L.buildings.filter(b => b.type !== 'motor');
    [[28.7, 16.4, 168, '#23262b'], [29.9, 16.7, 175, '#9b2a2c'], [31.1, 16.5, 170, '#e3e6e8']].forEach(([x, z, rot, wall], i) => L.buildings.push({ id: 'gz_motor_' + (i + 1), name: 'Sepeda Motor', type: 'motor', x, z, w: 0.75, d: 1.9, h: 1.1, rot, label: false, style: { wall }, ...(i ? {} : ubah) }));
    d.raw.prepare('INSERT INTO layouts (layout, by_player, note, at) VALUES (?, ?, ?, ?)').run(JSON.stringify(L), null, 'lama', 1); return d;
  };
  const d = lama({}), w1 = createWorld(d, root), rev = w1.current().rev; assert.deepEqual(motor(w1).map(b => b.kind), ['matic', 'matic', 'bebek', 'bebek']); assert.equal(new Set(motor(w1).map(b => b.style.wall)).size, 4); validLayout(w1.current().layout);
  assert.equal(createWorld(d, root).current().rev, rev);
  assert.deepEqual(motor(createWorld(lama({ x: 27 }), root)).map(b => [b.x, b.kind]), [[27, undefined], [29.9, undefined], [31.1, undefined]]);
});
