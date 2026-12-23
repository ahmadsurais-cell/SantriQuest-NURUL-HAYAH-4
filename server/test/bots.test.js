/* Karakter pemain yang sedang tidak bermain: siapa yang tampil, bagaimana ia bergerak, dan bahwa ia tidak memengaruhi permainan. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';
import { FULL_WALK, advance, dayOf, nextGoal, periodOf, placeAt, prayerTimes, spawn, terrain } from '../src/bots.js';

const LAT = -6.99, LON = 108.63;
const wib = text => Date.parse(text + '+07:00');
const layout = JSON.parse(readFileSync(new URL('../../SantriQuest - NURUL HAYAH 4 - Tata Letak.json', import.meta.url), 'utf8'));
/** Angka acak yang bisa diulang, supaya uji gerak selalu sama hasilnya. */
function seeded(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

test('waktu shalat di Luragung masuk akal sepanjang tahun', () => {
  for (const day of ['2026-01-15', '2026-03-20', '2026-06-21', '2026-09-23', '2026-12-23']) {
    const p = prayerTimes(wib(day + 'T12:00:00'), LAT, LON);
    assert.ok(p.subuh < p.terbit && p.terbit < p.dzuhur && p.dzuhur < p.ashar && p.ashar < p.maghrib && p.maghrib < p.isya, day);
    for (const [k, lo, hi] of [['subuh', 3.9, 4.8], ['dzuhur', 11.5, 12.1], ['ashar', 14.7, 15.4], ['maghrib', 17.5, 18.3], ['isya', 18.7, 19.5]])
      assert.ok(p[k] > lo && p[k] < hi, `${day} ${k} = ${p[k].toFixed(2)}`);
  }
  // 23 Desember: Dzuhur sekitar 11.46 dan Maghrib sekitar 18.02 WIB.
  const p = prayerTimes(wib('2026-12-23T12:00:00'), LAT, LON);
  assert.ok(Math.abs(p.dzuhur - (11 + 46 / 60)) < 4 / 60 && Math.abs(p.maghrib - (18 + 2 / 60)) < 5 / 60);
});

test('bagian hari mengikuti jam pondok dan waktu shalat', () => {
  const at = time => periodOf(wib('2026-12-23T' + time), LAT, LON);
  assert.deepEqual(['02:00:00', '05:30:00', '08:00:00', '12:30:00', '13:30:00', '16:30:00', '20:30:00', '22:00:00'].map(at),
    ['tidur', 'pagi', 'sekolah', 'siang', 'sekolah', 'sore', 'malam', 'tidur']);
  assert.deepEqual(['04:05:00', '11:40:00', '11:55:00', '15:20:00', '18:05:00', '19:25:00'].map(at), Array(6).fill('shalat'));
  assert.equal(at('11:20:00'), 'sekolah');
});

test('tujuan mengikuti peran, waktu, dan sisi putra atau putri', () => {
  const T = terrain(layout), rnd = seeded(7);
  assert.deepEqual([T.spots.masjid.length, T.spots.asrama.length, T.spots.kelas.length >= 3, T.spots.semua.length], [1, 4, true, 23]);
  const count = (role, side, period, n = 300) => { const c = {}; for (let i = 0; i < n; i++) { const k = nextGoal({ role, side }, period, T, rnd).kind; c[k] = (c[k] || 0) + 1; } return c; };
  assert.deepEqual(Object.keys(count('santri', 'L', 'shalat')), ['masjid']);
  assert.ok(count('pegawai', 'L', 'shalat').masjid > 150, 'kebanyakan pegawai ikut ke masjid');
  assert.ok(count('santri', 'L', 'sekolah').kelas > 200);
  assert.deepEqual(Object.keys(count('santri', 'P', 'tidur')), ['asrama']);
  assert.ok(count('asatidz', 'L', 'sekolah').kelas > 200);
  // Asrama putra hanya didatangi putra, asrama putri hanya putri.
  const asrama = id => layout.buildings.find(b => b.id === id), near = (g, ids) => Math.min(...ids.map(id => Math.hypot(g.x - asrama(id).x, g.z - asrama(id).z)));
  for (let i = 0; i < 100; i++) {
    const l = nextGoal({ role: 'santri', side: 'L' }, 'tidur', T, rnd), p = nextGoal({ role: 'santri', side: 'P' }, 'tidur', T, rnd);
    assert.ok(near(l, ['ghozaly', 'hanafi']) < near(l, ['robiah', 'fatimah']));
    assert.ok(near(p, ['robiah', 'fatimah']) < near(p, ['ghozaly', 'hanafi']));
  }
  // Peta tanpa tempat sama sekali tidak membuat galat: karakter diam di sekitar titik awal.
  const kosong = terrain({ buildings: [null, { id: 'x' }], fences: 'rusak' });
  assert.ok(Number.isFinite(nextGoal({ role: 'santri', side: 'L' }, 'sekolah', kosong, rnd).x));
});

test('karakter berjalan sampai tujuan tanpa menembus gedung atau keluar peta', () => {
  const T = terrain(layout), rnd = seeded(12345), roles = ['santri', 'santri', 'santri', 'ospen', 'asatidz', 'mudir', 'pegawai', 'tamu'];
  const inside = b => T.colliders.some(c => { const co = Math.cos(-c.rot), si = Math.sin(-c.rot), lx = (b.x - c.cx) * co - (b.z - c.cz) * si, lz = (b.x - c.cx) * si + (b.z - c.cz) * co; return Math.abs(lx) < c.hw + 0.3 && Math.abs(lz) < c.hd + 0.3; });
  for (const period of ['pagi', 'sekolah', 'sore', 'malam', 'shalat']) {
    const bots = Array.from({ length: 32 }, (_, i) => spawn({ id: i, role: roles[i % roles.length], side: i % 2 ? 'L' : 'P' }, period, T, rnd, i % 4 === 0 ? { x: (rnd() - 0.5) * 120, z: (rnd() - 0.5) * 120 } : null));
    let trips = 0, arrived = 0;
    for (let t = 0; t < 20 * 60 * 4; t++) for (const b of bots) {
      const waiting = b.wait > 0, gaveUp = b.abandoned;
      advance(b, 0.25, period, T, rnd);
      if (waiting && b.wait === 0) trips++;
      if (!waiting && b.wait > 0 && b.abandoned === gaveUp) arrived++;
      assert.ok(!inside(b), `${period}: karakter ${b.id} berada di dalam gedung`);
      assert.ok(Math.abs(b.x) <= 170 && Math.abs(b.z) <= 150 && Number.isFinite(b.d), `${period}: karakter ${b.id} keluar peta`);
    }
    assert.ok(trips > 50 && arrived / trips > 0.9, `${period}: ${arrived} dari ${trips} perjalanan sampai`);
  }
});

// ---------- bersama server ----------
let server, host, base, db, rt, config;
const open = [];
before(async () => {
  server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r));
  host = `127.0.0.1:${server.address().port}`; base = `http://${host}`;
  config = loadConfig({ PUBLIC_URL: base, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi' });
  Object.assign(config.bots, { graceMs: 150, tickMs: 40, syncMs: 3_600_000 });   // jeda dipendekkan untuk uji
  db = openDb(':memory:'); rt = createRealtime(config, db);
  server.on('request', createApp(config, db, { realtime: rt })); server.on('upgrade', rt.upgrade);
});
after(() => { open.forEach(w => w.close()); rt.close(); server.close(); db.close(); });

/** Pola main seorang pemain yang aktif di dunia w: cukup berjalan, dan pernah ke masjid, lapangan depan, dan gerbang. */
const POLA = w => ({ ['#dunia:' + w]: 900, '#gerak': 700, masjid: 200, lap_depan: 200, gerbang: 100 });
const polaOf = id => Object.fromEntries(db.habitsOf(id, 0).map(r => [r.key, r.seconds]));
function account(name, role, side, seenDaysAgo = 0, pola = side ? POLA(side) : null) {
  const p = db.savePerson({ id: 'id-' + name, name, username: name.toLowerCase(), role, side }, Date.now() - seenDaysAgo * 86400e3);
  if (pola) db.addHabits(p.id, dayOf(Date.now()), pola);
  const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8);
  return { cookie: `sq_sesi=${t}`, id: p.id, name };
}
const post = async (path, a, body = {}) => { const r = await fetch(base + path, { method: 'POST', headers: { cookie: a.cookie, 'x-santriquest': '1', 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) }; };
const get = async (path, a) => { const r = await fetch(base + path, { headers: { cookie: a.cookie } }); return { status: r.status, body: await r.json().catch(() => null) }; };
const wait = ms => new Promise(r => setTimeout(r, ms));
function join(a, dunia, query = '') {
  const ws = new WebSocket(`ws://${host}/ws?dunia=${dunia}${query}`, { headers: { cookie: a.cookie } });
  open.push(ws);
  ws.got = []; ws.onmessage = e => ws.got.push(JSON.parse(e.data));
  ws.ready = new Promise(r => ws.onopen = r);
  ws.find = t => ws.got.filter(m => m.t === t);
  ws.say = o => ws.send(JSON.stringify(o));
  return ws;
}

test('tempat dikenali dari posisi pemain', () => {
  const T = terrain(layout), at = id => layout.buildings.find(b => b.id === id);
  assert.ok(T.places.length >= 20 && T.places.every(p => typeof p.id === 'string'));
  for (const id of ['masjid', 'gerbang', 'lap_depan']) assert.equal(placeAt(T, at(id).x, at(id).z), id);
  assert.equal(placeAt(T, 169, 149), null, 'pojok peta bukan tempat mana pun');
  // Lampu taman dan area permukaan bukan tempat: berdiri di dekatnya tidak dicatat sebagai mendatangi "lampu".
  const lampu = at('lampu_2');
  assert.ok(lampu && !T.places.some(p => /^(lampu|area)_/.test(p.id)));
  assert.ok(!String(placeAt(T, lampu.x, lampu.z)).startsWith('lampu'));
  assert.ok(T.places.every(p => p.kinds.length > 0));
  assert.equal(placeAt(terrain({}), 0, 0), null);
  assert.equal(terrain({ buildings: [{ id: '#gerak', x: 0, z: 0, w: 4, d: 4 }, { x: 9, z: 9 }] }).places.length, 0, 'id yang bisa menyamar jadi kunci pola tidak dipakai');
});

test('karakter hanya mendatangi tempat yang pernah didatangi pemiliknya, dan hanya seaktif pemiliknya', () => {
  const T = terrain(layout), rnd = seeded(11), B = id => layout.buildings.find(b => b.id === id);
  const near = (g, id) => Math.hypot(g.x - B(id).x, g.z - B(id).z) < Math.hypot(B(id).w, B(id).d) / 2 + 8;
  const bot = (habit, extra = {}) => ({ role: 'santri', side: 'L', x: 5, z: 6, habit, ...extra });
  const goals = (b, period, n = 300) => Array.from({ length: n }, () => nextGoal(b, period, T, rnd));

  // Hanya dua tempat yang pernah didatangi: tidak ada tujuan lain, dan keduanya terpakai.
  const dua = goals(bot({ energy: 1, places: new Map([['masjid', 300], ['lap_depan', 100]]) }), 'sore');
  assert.ok(dua.every(g => near(g, 'masjid') || near(g, 'lap_depan')), 'tidak pernah ke tempat yang belum didatangi pemiliknya');
  assert.ok(dua.some(g => near(g, 'masjid')) && dua.some(g => near(g, 'lap_depan')));
  // Tempat yang lebih lama didatangi lebih sering dipilih (keduanya sama-sama di luar rencana peran untuk sore).
  const berat = goals(bot({ energy: 1, places: new Map([['masjid', 1000], ['gerbang', 20]]) }), 'sore');
  assert.ok(berat.filter(g => near(g, 'masjid')).length > 270, 'masjid jauh lebih sering');
  // Di antara tempat yang dikenal, yang cocok dengan peran dan waktu didahulukan: santri sore hari condong ke lapangan.
  const cocok = goals(bot({ energy: 1, places: new Map([['masjid', 100], ['lap_depan', 100]]) }), 'sore');
  assert.ok(cocok.filter(g => near(g, 'lap_depan')).length > 200);
  // Yang terlalu sebentar (di bawah 10 detik) belum dihitung pernah didatangi.
  assert.ok(goals(bot({ energy: 1, places: new Map([['masjid', 100], ['gerbang', 4]]) }), 'sore').every(g => near(g, 'masjid')));

  // Seaktif pemiliknya: yang sedikit berjalan, diamnya jauh lebih lama.
  const mean = list => list.reduce((n, g) => n + g.wait, 0) / list.length;
  const places = new Map([['masjid', 300], ['lap_depan', 300]]);
  const aktif = mean(goals(bot({ energy: 1, places }), 'sore')), jarang = mean(goals(bot({ energy: 0.1, places }), 'sore'));
  assert.ok(aktif > 20 && aktif < 100, `pemain aktif diam sebentar: ${aktif.toFixed(0)} detik`);
  assert.ok(jarang > aktif * 7 && jarang <= 1800, `pemain jarang diam lama: ${jarang.toFixed(0)} detik`);
  assert.ok(goals(bot({ energy: 0.001, places }), 'sore').every(g => g.wait <= 1800), 'diam paling lama 30 menit');

  // Tanpa tempat yang dikenal, atau tanpa pernah berjalan: diam di tempatnya sendiri.
  for (const habit of [{ energy: 1, places: new Map() }, { energy: 0, places }, { energy: 1, places: new Map([['tidak_ada', 500]]) }])
    assert.ok(goals(bot(habit), 'sore', 20).every(g => g.kind === 'diam' && g.x === 5 && g.z === 6 && g.wait >= 120));

  // Akun tanpa sisi tidak pernah diarahkan ke asrama putra atau putri, walau pemiliknya pernah berdiri di sana.
  const asrama = layout.buildings.find(b => b.group === 'putri' && b.type !== 'lapangan' && b.solid !== false);
  const guru = goals(bot({ energy: 1, places: new Map([[asrama.id, 5000], ['masjid', 50]]) }, { role: 'asatidz', side: null }), 'sore');
  assert.ok(guru.every(g => near(g, 'masjid')), 'guru tanpa sisi tidak ke asrama putri');
  const santriwati = goals(bot({ energy: 1, places: new Map([[asrama.id, 5000], ['masjid', 50]]) }, { side: 'P' }), 'sore');
  assert.ok(santriwati.some(g => near(g, asrama.id)), 'santri putri boleh ke asramanya sendiri');

  // Jadwal pondok tetap berlaku: waktu shalat ke masjid, malam beristirahat, walau polanya kosong.
  const kosong = bot({ energy: 0, places: new Map() });
  assert.ok(goals(kosong, 'shalat', 30).every(g => g.kind === 'masjid'));
  assert.ok(goals(kosong, 'tidur', 30).every(g => g.kind === 'asrama'));
  assert.equal(FULL_WALK, 600);
});

test('karakter tanpa pola yang dikenal berdiri di sekitar gerbang dan tidak ke mana-mana', () => {
  const T = terrain(layout), rnd = seeded(5);
  const b = spawn({ id: 1, name: 'Diam', role: 'santri', side: 'L', habit: { energy: 0, places: new Map() } }, 'sore', T, rnd, null);
  const mulai = { x: b.x, z: b.z };
  assert.ok(Math.hypot(b.x - T.spawn.x, b.z - T.spawn.z) < 14, 'mulai di sekitar titik masuk');
  for (let i = 0; i < 4 * 1800; i++) advance(b, 0.25, 'sore', T, rnd);
  assert.ok(Math.hypot(b.x - mulai.x, b.z - mulai.z) < 0.01, 'setengah jam kemudian masih di tempat yang sama');
  // Yang punya pola langsung ditaruh di salah satu tempat kesukaannya, dan yang baru keluar meneruskan dari tempat terakhirnya.
  const habit = { energy: 1, places: new Map([['masjid', 300]]) }, masjid = layout.buildings.find(x => x.id === 'masjid');
  const c = spawn({ id: 2, name: 'Rajin', role: 'santri', side: 'L', habit }, 'sore', T, rnd, null);
  assert.ok(Math.hypot(c.x - masjid.x, c.z - masjid.z) < Math.hypot(masjid.w, masjid.d) / 2 + 8);
  const d = spawn({ id: 3, name: 'Baru', role: 'santri', side: 'L', habit: { energy: 0, places: new Map() } }, 'sore', T, rnd, { x: 40, z: -20, d: 1 });
  assert.ok(Math.hypot(d.x - 40, d.z + 20) < 3 && Math.hypot(d.goal.x - d.x, d.goal.z - d.z) < 0.01);
});

let fahri, andra, ustadz, hani, wf;
test('pemain yang baru-baru ini bermain tampil sebagai karakter bertanda di dunianya sendiri', async () => {
  fahri = account('Fahri', 'santri', 'L'); andra = account('Andra', 'santri', 'L'); ustadz = account('UstadzAde', 'guru', 'L'); hani = account('Hani', 'santri', 'P');
  account('Lama', 'santri', 'L', 30);           // terakhir masuk sebulan lalu
  account('Abi', 'guru', null);                 // Mudir tanpa sisi yang belum pernah bermain di peta
  account('TanpaSisi', 'santri', null, 0, POLA('L'));   // santri tanpa sisi tidak boleh masuk dunia mana pun
  account('BelumMain', 'santri', 'L', 0, null); // sudah masuk ke lobi, tetapi belum pernah bermain di peta
  const sembunyi = account('Sembunyi', 'santri', 'L');
  assert.equal((await post('/api/saya/privasi', sembunyi, { sembunyikanKarakter: 'ya' })).status, 400);
  assert.equal((await post('/api/saya/privasi', sembunyi, {})).status, 400);
  assert.equal((await post('/api/saya/privasi', sembunyi, { sembunyikanKarakter: true })).body.hideAway, true);
  wf = join(fahri, 'L'); await wf.ready; await wait(80);
  const halo = wf.find('halo')[0], names = halo.pemain.map(p => p.name).sort();
  assert.deepEqual(names, ['Andra', 'UstadzAde']);
  assert.ok(halo.pemain.every(p => p.bot === true && Number.isFinite(p.x) && Number.isFinite(p.z)));
  assert.deepEqual(halo.pemain.find(p => p.name === 'UstadzAde').role, 'asatidz');
  assert.equal(rt.count('L'), 1, 'karakter tidak dihitung sebagai pemain');
});

test('karakter bergerak sendiri, tetapi posisinya tidak berlaku untuk misi dan ia tidak bisa dibisukan', async () => {
  for (let i = 0; i < 6; i++) rt.bots.tick(600);   // percepat: habiskan waktu diam, lalu berjalan
  rt.bots.tick(0.25); rt.bots.tick(0.25);
  await wait(80);
  const moved = wf.find('posisi').flatMap(m => m.d).filter(d => d[0] === andra.id || d[0] === ustadz.id);
  assert.ok(moved.length > 0, 'ada kabar posisi karakter');
  assert.ok(moved.every(d => d.length === 5 && d.slice(1, 4).every(Number.isFinite)));
  assert.equal(rt.positionOf(andra.id), null);
  const visit = (await get('/api/misi', andra)).body.missions.find(m => m.kind === 'kunjungi');
  assert.equal((await post(`/api/misi/${visit.id}/kunjungi`, andra)).body.error, 'jauh');
  const mod = join(ustadz, 'P'); await mod.ready; await wait(60);   // ustadz bermain di dunia putri: karakternya di putra ikut hilang
  assert.ok(wf.find('keluar').some(m => m.id === ustadz.id));
  mod.close(); await wait(350);
  assert.ok(wf.find('masuk').some(m => m.p.id === ustadz.id && m.p.bot), 'setelah keluar, karakternya kembali');
});

test('pemilik yang masuk menggantikan karakternya; saat keluar, karakternya meneruskan dari tempat terakhir', async () => {
  wf.got.length = 0;
  const wa = join(andra, 'L', '&x=12&z=34'); await wa.ready; await wait(80);
  const order = wf.got.filter(m => (m.t === 'keluar' && m.id === andra.id) || (m.t === 'masuk' && m.p.id === andra.id)).map(m => m.t);
  assert.deepEqual(order, ['keluar', 'masuk']);
  assert.equal(wf.find('masuk').find(m => m.p.id === andra.id).p.bot, undefined);
  assert.ok(!wa.find('halo')[0].pemain.some(p => p.id === andra.id), 'pemain tidak melihat karakternya sendiri');
  assert.ok(wa.find('halo')[0].pemain.some(p => p.id === fahri.id && !p.bot));
  wf.got.length = 0;
  wa.close(); await wait(60);
  assert.ok(wf.find('keluar').some(m => m.id === andra.id));
  assert.ok(!wf.find('masuk').length, 'belum muncul selama jeda');
  await wait(350);
  const back = wf.find('masuk').find(m => m.p.id === andra.id);
  assert.ok(back && back.p.bot === true);
  assert.ok(Math.hypot(back.p.x - 12, back.p.z - 34) < 2, `mulai dari tempat terakhir: ${back.p.x}, ${back.p.z}`);
});

test('pemain bisa mematikan karakternya, dan akun yang dihapus langsung hilang', async () => {
  wf.got.length = 0;
  assert.equal((await post('/api/saya/privasi', ustadz, { sembunyikanKarakter: true })).body.hideAway, true); await wait(60);
  assert.ok(wf.find('keluar').some(m => m.id === ustadz.id));
  assert.equal((await post('/api/saya/privasi', ustadz, { sembunyikanKarakter: false })).body.hideAway, false); await wait(60);
  assert.ok(!wf.find('masuk').some(m => m.p.id === ustadz.id), 'pola mainnya ikut terhapus, jadi karakternya baru muncul setelah ia bermain lagi');
  const main = join(ustadz, 'L'); await main.ready; await wait(60);
  rt.habits.sample(40); wf.got.length = 0;
  main.close(); await wait(350);
  assert.ok(wf.find('masuk').some(m => m.p.id === ustadz.id && m.p.bot), 'setelah bermain lagi, karakternya kembali');
  assert.equal((await get('/api/saya/data', ustadz)).body.profil.sembunyikanKarakterSaatTidakBermain, false);
  wf.got.length = 0;
  assert.equal((await post('/api/saya/hapus', andra, { konfirmasi: 'HAPUS' })).status, 200); await wait(60);
  assert.ok(wf.find('keluar').some(m => m.id === andra.id));
  rt.bots.refresh(); await wait(60);
  assert.ok(!wf.find('masuk').some(m => m.p.id === andra.id), 'akun yang dihapus tidak muncul lagi');
});

test('jumlah karakter dibatasi, dunia putri terpisah, dan dunia kosong tidak menjalankan apa pun', async () => {
  for (let i = 1; i <= 6; i++) account('Putri' + i, 'santri', 'P');
  config.bots.max = 3;
  const wp = join(account('Karina', 'santri', 'P'), 'P'); await wp.ready; await wait(80);
  const list = wp.find('halo')[0].pemain;
  assert.equal(list.length, 3);
  assert.ok(list.every(p => p.bot && p.side === 'P'));
  wp.close(); wf.close(); await wait(120);
  assert.deepEqual([rt.bots.cards('L'), rt.bots.cards('P')], [[], []]);
  rt.bots.tick(1); rt.bots.refresh();   // tidak ada yang dijalankan, dan tidak ada galat
  config.bots.max = 0;
  const lagi = join(fahri, 'L'); await lagi.ready; await wait(80);
  assert.deepEqual(lagi.find('halo')[0].pemain, [], 'BOT_MAX_PER_WORLD=0 mematikan karakter');
  lagi.close();
});

test('akun tanpa sisi tampil di dunia yang paling lama dimainkannya; yang belum pernah bermain tidak tampil', async () => {
  await wait(150);   // sambungan dari uji sebelumnya selesai ditutup dulu, supaya dunia benar-benar kosong
  config.bots.max = 20;
  const satu = account('GuruSatu', 'guru', null, 0, { '#dunia:L': 500, '#dunia:P': 60, '#gerak': 300, masjid: 100 });
  const dua = account('GuruDua', 'guru', null, 0, { '#dunia:P': 500, '#dunia:L': 60, '#gerak': 300, masjid: 100 });
  const seri = account('GuruSeri', 'guru', null, 0, { '#dunia:L': 100, '#dunia:P': 100, '#gerak': 50 });
  const sekilas = account('GuruSekilas', 'guru', null, 0, { '#dunia:L': 4 });
  const lama = account('GuruLama', 'guru', null); db.addHabits(lama.id, dayOf(Date.now()) - 30, POLA('L'));   // polanya sudah di luar rentang
  const penonton = account('Penonton', 'guru', null);
  const wl = join(penonton, 'L'); await wl.ready; await wait(80);
  const diL = wl.find('halo')[0].pemain;
  const kartu = diL.find(p => p.id === satu.id);
  assert.ok(kartu && kartu.bot === true && kartu.side === null && kartu.role === 'asatidz', 'guru tanpa sisi tampil di dunia putra, yang paling lama dimainkannya');
  for (const x of [dua, seri, sekilas, lama]) assert.ok(!diL.some(p => p.id === x.id), 'tidak tampil di dunia putra');
  assert.ok(!diL.some(p => p.name === 'BelumMain' || p.name === 'Abi' || p.name === 'TanpaSisi'), 'yang belum pernah bermain, atau tidak boleh masuk dunia, tidak tampil');
  wl.close(); await wait(60);
  const wp = join(penonton, 'P'); await wp.ready; await wait(80);
  const diP = wp.find('halo')[0].pemain;
  assert.ok(diP.some(p => p.id === dua.id && p.bot && p.side === null), 'guru kedua tampil di dunia putri');
  for (const x of [satu, seri, sekilas, lama]) assert.ok(!diP.some(p => p.id === x.id), 'tidak tampil di dunia putri');
  wp.close(); await wait(60);
});

test('pola main dicatat selama bermain sebagai jumlah detik, lalu dipakai karakternya', async () => {
  const masjid = layout.buildings.find(b => b.id === 'masjid');
  const p = account('Pencatat', 'santri', 'L', 0, null), saksi = account('Saksi', 'santri', 'L');
  const ws = join(saksi, 'L'); await ws.ready;
  const wp = join(p, 'L', `&x=${masjid.x}&z=${masjid.z}`); await wp.ready; await wait(60);
  rt.habits.sample(30);                                   // 30 detik berdiri di masjid
  assert.deepEqual(polaOf(p.id), {}, 'belum disimpan sebelum waktunya');
  // Bolak-balik dan kembali ke titik semula tetap terhitung berjalan: yang dihitung jarak yang ditempuh, bukan selisih posisi.
  wp.say({ t: 'gerak', x: masjid.x + 3, z: masjid.z, d: 0, m: 1 }); wp.say({ t: 'gerak', x: masjid.x, z: masjid.z, d: 0, m: 1 }); await wait(60);
  rt.habits.sample(20);                                   // 20 detik sambil berjalan, masih di masjid
  rt.habits.flush();
  assert.deepEqual(polaOf(p.id), { '#dunia:L': 50, '#gerak': 20, masjid: 50 });
  rt.habits.sample(10); rt.habits.flush();                // tidak bergerak lagi: hanya waktu dan tempat yang bertambah
  assert.deepEqual(polaOf(p.id), { '#dunia:L': 60, '#gerak': 20, masjid: 60 });
  const data = (await get('/api/saya/data', p)).body;
  assert.deepEqual(data.polaBermain.detik, { '#dunia:L': 60, '#gerak': 20, masjid: 60 });
  assert.match(data.catatan, /jejak posisi di peta tidak disimpan/);
  // Begitu ia keluar, sisa catatan ikut tersimpan dan karakternya muncul dengan pola itu.
  rt.habits.sample(5); ws.got.length = 0;
  wp.close(); await wait(350);
  assert.equal(polaOf(p.id).masjid, 65, 'catatan yang belum tersimpan ikut disimpan saat keluar');
  assert.ok(ws.find('masuk').some(m => m.p.id === p.id && m.p.bot), 'karakternya muncul setelah ia pernah bermain');
  ws.close(); await wait(60);
});

test('mematikan karakter menghapus pola main dan menghentikan pencatatannya', async () => {
  const p = account('Tertutup', 'santri', 'L');
  assert.ok(polaOf(p.id).masjid > 0);
  const wp = join(p, 'L'); await wp.ready; await wait(60);
  rt.habits.sample(30);                                   // sudah terkumpul, tetapi belum disimpan
  assert.equal((await post('/api/saya/privasi', p, { sembunyikanKarakter: true })).body.hideAway, true);
  assert.deepEqual(polaOf(p.id), {}, 'pola yang tersimpan dihapus');
  rt.habits.sample(30); rt.habits.flush();
  assert.deepEqual(polaOf(p.id), {}, 'yang terkumpul dibuang, dan tidak dicatat lagi walau masih tersambung');
  wp.close(); await wait(60);
  assert.deepEqual(polaOf(p.id), {});
  const lagi = join(p, 'L'); await lagi.ready; await wait(60);
  rt.habits.sample(30); rt.habits.flush();
  assert.deepEqual(polaOf(p.id), {}, 'sambungan baru juga tidak dicatat');
  assert.equal((await post('/api/saya/privasi', p, { sembunyikanKarakter: false })).body.hideAway, false);
  rt.habits.sample(15); rt.habits.flush();
  assert.equal(polaOf(p.id)['#dunia:L'], 15, 'dinyalakan lagi: dicatat dari awal');
  lagi.close(); await wait(60);
});

test('pola main yang sudah lama dibuang, ikut terhapus bersama akunnya, dan masukan yang tidak sah ditolak', async () => {
  const p = account('Usang', 'santri', 'L', 0, null), hari = dayOf(Date.now());
  db.addHabits(p.id, hari - 30, { masjid: 50, '#gerak': 9 });
  db.addHabits(p.id, hari - config.bots.days, { gerbang: 7 });
  db.addHabits(p.id, hari, { masjid: 5 });
  rt.habits.flush();
  assert.deepEqual(polaOf(p.id), { gerbang: 7, masjid: 5 }, 'yang lebih lama dari rentang karakter dihapus');
  assert.equal(db.addHabits(p.id, hari, { '': 5, ['x'.repeat(65)]: 5, a: -1, b: NaN, c: 'sepuluh', d: Infinity }), 0);
  assert.equal(db.addHabits(p.id, 1.5, { masjid: 5 }), 0);
  assert.equal(db.addHabits(999999, hari, { masjid: 5 }), 0, 'pemain yang tidak ada tidak dicatat');
  assert.equal((await post('/api/saya/hapus', p, { konfirmasi: 'HAPUS' })).status, 200);
  assert.deepEqual(polaOf(p.id), {}, 'pola ikut terhapus bersama akunnya');
  config.bots.max = 0;
});

test('pengaturan karakter dibaca dari lingkungan dan diperiksa', () => {
  const ok = { PUBLIC_URL: 'http://localhost:8080' };
  assert.deepEqual(loadConfig({ ...ok, BOT_MAX_PER_WORLD: '5', BOT_DAYS: '3', PONDOK_LAT: '-7.1', PONDOK_LON: '108.5' }).bots, { max: 5, days: 3, lat: -7.1, lon: 108.5 });
  assert.equal(loadConfig(ok).bots.max, 20);
  for (const bad of [{ BOT_MAX_PER_WORLD: '-1' }, { BOT_MAX_PER_WORLD: '2.5' }, { BOT_DAYS: '0' }, { PONDOK_LAT: 'utara' }, { PONDOK_LON: '500' }])
    assert.throws(() => loadConfig({ ...ok, ...bad }), /tidak sah/, JSON.stringify(bad));
});
