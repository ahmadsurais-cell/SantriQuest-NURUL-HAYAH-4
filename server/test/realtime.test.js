import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { connect as tcp } from 'node:net';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';

let server, base, db, rt, config;
const open = [];
before(async () => {
  server = createServer();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = `127.0.0.1:${server.address().port}`;
  config = loadConfig({ PUBLIC_URL: `http://${base}`, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi' });
  db = openDb(':memory:');
  rt = createRealtime(config, db);
  server.on('request', createApp(config, db, { realtime: rt }));
  server.on('upgrade', rt.upgrade);
});
after(() => { open.forEach(w => w.close()); rt.close(); server.close(); db.close(); });

let n = 0;
function account(role, side, name = role + ++n, username = name.toLowerCase()) {
  const p = db.savePerson({ id: `id-${name}`, name, username, role, side });
  const t = token(); db.newSession(hash(t), p.id, Date.now() + 86400e3);
  return { cookie: `sq_sesi=${t}`, id: p.id, name };
}
/** Klien WebSocket yang mengumpulkan pesan; next(t) menunggu pesan berjenis t. */
function join(acc, dunia, headers = {}) {
  const ws = new WebSocket(`ws://${base}/ws?dunia=${dunia}`, { headers: { cookie: acc.cookie, ...headers } });
  open.push(ws);
  const inbox = [], waiters = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); const i = waiters.findIndex(w => w.t === m.t); if (i >= 0) waiters.splice(i, 1)[0].r(m); else inbox.push(m); };
  ws.next = t => new Promise((r, j) => {
    const i = inbox.findIndex(m => m.t === t); if (i >= 0) return r(inbox.splice(i, 1)[0]);
    const w = { t, r }; waiters.push(w); setTimeout(() => j(new Error('tidak datang: ' + t)), 2000);
  });
  ws.ready = new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('gagal')); });
  ws.closed = new Promise(r => { ws.onclose = e => r(e.code); });
  ws.say = o => ws.send(JSON.stringify(o));
  ws.inbox = inbox;
  return ws;
}
const fails = async ws => { await assert.rejects(ws.ready); };

test('dua santri putra saling melihat dan bergerak', async () => {
  const a = account('santri', 'L', 'Fahri'), b = account('santri', 'L', 'Andra');
  const wa = join(a, 'L'); await wa.ready; const ha = await wa.next('halo');
  assert.equal(ha.saya.role, 'santri'); assert.equal(ha.dunia, 'L');
  const wb = join(b, 'L'); await wb.ready;
  const hb = await wb.next('halo');
  assert.ok(hb.pemain.some(p => p.name === 'Fahri' && p.avatar.kulit === 0));
  assert.equal((await wa.next('masuk')).p.name, 'Andra');
  wa.say({ t: 'gerak', x: 12.345, z: -999, d: 1, m: 1 });
  const pos = await wb.next('posisi');
  assert.deepEqual(pos.d[0], [a.id, 12.35, -150, 1, 1]);
  // Tingkat di gedung bertangga ikut dikirim hanya bila pemain tidak di lantai bawah; nilai lain dianggap lantai bawah.
  wa.say({ t: 'gerak', x: 56, z: 17, d: 0, m: 0, l: 1 }); assert.deepEqual((await wb.next('posisi')).d[0], [a.id, 56, 17, 0, 0, 1]);
  wa.say({ t: 'gerak', x: 56, z: 18, d: 0, m: 0, l: 9 }); assert.deepEqual((await wb.next('posisi')).d[0], [a.id, 56, 18, 0, 0]);
  wb.close(); assert.equal((await wa.next('keluar')).id, b.id);
  wa.close();
});

test('obrolan, batas kirim, tamu tidak bisa mengobrol', async () => {
  const a = account('santri', 'P', 'Hani'), g = account(null, null, 'Tamu1');
  const wa = join(a, 'P'); await wa.ready; await wa.next('halo');
  wa.say({ t: 'obrol', teks: '  Assalamu\'alaikum\u202e semua  ' });
  const m = await wa.next('obrol');
  assert.equal(m.teks, 'Assalamu\'alaikum semua'); assert.equal(m.name, 'Hani');
  wa.say({ t: 'obrol', teks: 'lagi' });
  assert.match((await wa.next('tolak')).alasan, /Terlalu cepat/);
  const wg = join(g, 'P'); await fails(wg);   // tamu tanpa sisi tidak punya dunia
  const later = join(account('santri', 'P', 'Karina'), 'P'); await later.ready;
  assert.equal((await later.next('halo')).obrolan.at(-1).teks, 'Assalamu\'alaikum semua');
  wa.close(); later.close();
});

test('pemisahan putra dan putri', async () => {
  await fails(join(account('santri', 'P', 'Nadin'), 'L'));
  await fails(join(account('ospen', 'L', 'Umar'), 'P'));
  const u = join(account('guru', 'L', 'UstadzAde'), 'P'); await u.ready;
  assert.equal((await u.next('halo')).dunia, 'P');
  const m = join(account('guru', null, 'Abi', 'abi'), 'L'); await m.ready;
  assert.equal((await m.next('halo')).saya.role, 'mudir');
  u.close(); m.close();
});

test('OSPEN membisukan dan menghapus pesan santri, santri tidak bisa membisukan', async () => {
  const o = account('ospen', 'L', 'Ridwan'), s = account('santri', 'L', 'Ucup');
  const wo = join(o, 'L'); await wo.ready; await wo.next('halo');
  const ws = join(s, 'L'); await ws.ready; await ws.next('halo');
  ws.say({ t: 'obrol', teks: 'pesan nakal' });
  const msg = await wo.next('obrol');
  wo.say({ t: 'hapus', id: msg.id, at: msg.at });
  assert.equal((await ws.next('hapus')).at, msg.at);
  ws.say({ t: 'bisukan', id: o.id, menit: 5 });
  assert.match((await ws.next('tolak')).alasan, /moderator/);
  wo.say({ t: 'bisukan', id: s.id, menit: 10 });
  assert.match((await ws.next('info')).teks, /dibisukan 10 menit/);
  await new Promise(r => setTimeout(r, 900));
  ws.say({ t: 'obrol', teks: 'halo' });
  assert.match((await ws.next('tolak')).alasan, /dibisukan/);
  const g = account('guru', 'L', 'UstadzUmar'); const wg = join(g, 'L'); await wg.ready; await wg.next('halo');
  wo.say({ t: 'bisukan', id: g.id, menit: 5 });
  assert.match((await wo.next('tolak')).alasan, /setara atau lebih tinggi/);
  wo.close(); ws.close(); wg.close();
});

test('tanpa sesi, asal halaman lain, atau dibuka dua kali', async () => {
  const s = account('santri', 'L', 'Salman');
  await fails(join({ cookie: 'sq_sesi=palsu' }, 'L'));
  await fails(join(s, 'L', { origin: 'https://situs-lain.example' }));
  const first = join(s, 'L', { origin: `http://${base}` }); await first.ready; await first.next('halo');
  const second = join(s, 'L'); await second.ready; await second.next('halo');
  assert.equal(await first.closed, 4000);
  second.close();
});

test('bingkai rusak atau terlalu besar memutus sambungan', async () => {
  const s = account('santri', 'L', 'Ilham');
  const w = join(s, 'L'); await w.ready; await w.next('halo');
  w.send('x'.repeat(5000));
  assert.equal(await w.closed, 1009);
  // Bingkai tanpa mask dari klien melanggar aturan WebSocket.
  const code = await new Promise(r => {
    const sock = tcp(server.address().port, '127.0.0.1', () => {
      sock.write(`GET /ws?dunia=L HTTP/1.1\r\nHost: ${base}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\nCookie: ${s.cookie}\r\n\r\n`);
    });
    let buf = Buffer.alloc(0), sent = false;
    sock.on('data', d => {
      buf = Buffer.concat([buf, d]);
      if (!sent && buf.includes('\r\n\r\n')) { sent = true; sock.write(Buffer.from([0x81, 0x02, 0x68, 0x69])); }
      const i = buf.lastIndexOf(Buffer.from([0x88, 0x02]));
      if (i >= 0 && buf.length >= i + 4) { r(buf.readUInt16BE(i + 2)); sock.destroy(); }
    });
  });
  assert.equal(code, 1002);
});

test('halaman /peta memuat skrip main bareng', async () => {
  const html = await (await fetch(`http://${base}/peta`, { headers: { cookie: account('santri', 'L', 'Bima').cookie } })).text();
  assert.match(html, /<script src="\/web\/pasang.js"><\/script>\n<script src="\/web\/avatar.js"><\/script>\n<script src="\/web\/main-bareng.js"><\/script>\n<script src="\/web\/misi.js"><\/script>\n<script src="\/web\/bangun.js"><\/script>\n<script src="\/web\/gulungan.js"><\/script>\n<script src="\/web\/tangga.js"><\/script>\n<script src="\/web\/pondok.js"><\/script>\n<script src="\/web\/kegiatan.js"><\/script>\n<script src="\/web\/suara.js"><\/script>\n<script src="\/web\/mushaf.js"><\/script>\n<\/body>/);
  assert.equal((await fetch(`http://${base}/web/main-bareng.js`)).status, 200);
  assert.match(html, /<link rel="manifest" href="\/manifest.webmanifest">/);
  const sw = await fetch(`http://${base}/sw.js`);
  assert.equal(sw.status, 200); assert.match(sw.headers.get('content-type'), /javascript/);
  const man = await (await fetch(`http://${base}/manifest.webmanifest`)).json();
  assert.equal(man.short_name, 'SantriQuest');
  for (const i of man.icons) assert.equal((await fetch(`http://${base}${i.src}`)).status, 200);
});
