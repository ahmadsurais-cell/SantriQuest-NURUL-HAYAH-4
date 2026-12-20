import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { effectiveRole, fromCarios, worldsFor } from '../src/roles.js';

const SECRET = 'r'.repeat(40);
const CODE = 'a'.repeat(43);
const people = new Map();
let carios, game, base, db, lastRedeem;

const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${s.address().port}`)));

before(async () => {
  carios = createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c;
    lastRedeem = { auth: req.headers.authorization, body: JSON.parse(body || '{}') };
    const person = people.get(lastRedeem.body.code);
    if (req.url !== '/api/connect/redeem' || req.headers.authorization !== `Bearer santriquest.${SECRET}`) { res.writeHead(401); return res.end('{}'); }
    if (!person) { res.writeHead(400); return res.end('{"error":"code"}'); }
    people.delete(lastRedeem.body.code);
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ person }));
  });
  const cariosUrl = await listen(carios);
  game = createServer();
  base = await listen(game);
  const config = loadConfig({ PUBLIC_URL: base, CARIOS_URL: cariosUrl, CARIOS_APP_SECRET: SECRET, MUDIR_USERNAMES: '@Abi_Mudir', DB_PATH: ':memory:' });
  db = openDb(':memory:');
  game.on('request', createApp(config, db));
});
after(() => { carios.close(); game.close(); db.close(); });

const get = (path, cookie) => fetch(base + path, { redirect: 'manual', headers: cookie ? { cookie } : {} });
const post = (path, cookie, body, extra = {}) => fetch(base + path, { method: 'POST', redirect: 'manual', headers: { cookie, 'x-santriquest': '1', 'content-type': 'application/json', ...extra }, body: JSON.stringify(body) });
const cookieOf = res => res.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('=')).join('; ');

async function login(person, code = CODE) {
  people.set(code, person);
  const start = await get('/masuk/carios');
  assert.equal(start.status, 302);
  const to = new URL(start.headers.get('location'));
  const state = to.searchParams.get('state');
  const back = await get(`/masuk?code=${code}&state=${state}`, cookieOf(start));
  assert.equal(back.headers.get('location'), '/');
  return cookieOf(back);
}

test('peran Carios menjadi peran SantriQuest', () => {
  assert.equal(fromCarios('guru'), 'asatidz');
  assert.equal(fromCarios('ospen'), 'ospen');
  assert.equal(fromCarios(null), 'tamu');
  assert.equal(effectiveRole({ username: 'abi_mudir', carios_role: 'guru' }, new Set(['abi_mudir'])), 'mudir');
  assert.equal(effectiveRole({ username: 'x', carios_role: 'santri', role_override: 'ospen' }, new Set()), 'ospen');
  assert.deepEqual(worldsFor('santri', 'P'), ['P']);
  assert.deepEqual(worldsFor('santri', null), []);
  assert.deepEqual(worldsFor('asatidz', null), ['L', 'P']);
});

test('alamat masuk menuju halaman izin Carios dengan state', async () => {
  const res = await get('/masuk/carios');
  const to = new URL(res.headers.get('location'));
  assert.equal(to.pathname, '/connect');
  assert.equal(to.searchParams.get('app'), 'santriquest');
  assert.equal(to.searchParams.get('redirect'), `${base}/masuk`);
  assert.match(res.headers.get('set-cookie'), /sq_state=.+HttpOnly; SameSite=Lax/);
});

test('masuk dengan Carios lalu melihat diri sendiri', async () => {
  const c = await login({ id: 'p-santri-1', name: 'Fahri', username: 'fahri', role: 'santri', side: 'L' });
  assert.equal(lastRedeem.body.redirect, `${base}/masuk`);
  const me = await (await get('/api/saya', c)).json();
  assert.equal(me.role, 'santri'); assert.equal(me.side, 'L'); assert.deepEqual(me.worlds, ['L']);
  assert.ok(!('carios_id' in me));
  assert.equal(me.name, 'Fahri');
});

test('state yang tidak cocok ditolak dan kode tidak ditukar', async () => {
  people.set('b'.repeat(43), { id: 'x', name: 'X' });
  const start = await get('/masuk/carios');
  const res = await get(`/masuk?code=${'b'.repeat(43)}&state=palsu`, cookieOf(start));
  assert.equal(res.headers.get('location'), '/?gagal=state');
  assert.ok(people.has('b'.repeat(43)));
  const noCookie = await get(`/masuk?code=${'b'.repeat(43)}&state=apa`);
  assert.equal(noCookie.headers.get('location'), '/?gagal=state');
});

test('kode yang sudah dipakai atau dibatalkan tidak membuat sesi', async () => {
  const start = await get('/masuk/carios');
  const state = new URL(start.headers.get('location')).searchParams.get('state');
  const used = await get(`/masuk?code=${'c'.repeat(43)}&state=${state}`, cookieOf(start));
  assert.equal(used.headers.get('location'), '/?gagal=code');
  const start2 = await get('/masuk/carios');
  const state2 = new URL(start2.headers.get('location')).searchParams.get('state');
  const denied = await get(`/masuk?error=access_denied&state=${state2}`, cookieOf(start2));
  assert.equal(denied.headers.get('location'), '/?gagal=batal');
  assert.equal((await get('/api/saya')).status, 401);
});

test('Mudir mengatur peran dan sisi, santri tidak boleh', async () => {
  const mudir = await login({ id: 'p-mudir', name: 'Abi', username: 'abi_mudir', role: 'guru', side: 'L' }, 'd'.repeat(43));
  const santri = await login({ id: 'p-santri-2', name: 'Hani', username: 'hani', role: 'santri', side: null }, 'e'.repeat(43));
  assert.equal((await get('/api/admin/pemain', santri)).status, 403);
  const hani = await (await get('/api/saya', santri)).json();
  assert.deepEqual(hani.worlds, []);
  const list = await (await get('/api/admin/pemain', mudir)).json();
  assert.ok(list.players.find(p => p.name === 'Abi').lockedMudir);
  const changed = await (await post(`/api/admin/pemain/${hani.id}`, mudir, { role: 'ospen', side: 'P' })).json();
  assert.equal(changed.role, 'ospen'); assert.deepEqual(changed.worlds, ['P']);
  assert.equal((await post(`/api/admin/pemain/${hani.id}`, santri, { role: 'mudir' })).status, 403);
  assert.equal((await post(`/api/admin/pemain/${hani.id}`, mudir, { role: 'raja' })).status, 400);
  assert.equal((await post(`/api/admin/pemain/${hani.id}`, mudir, { role: 'santri' }, { 'x-santriquest': '' })).status, 403);
  const abi = list.players.find(p => p.name === 'Abi');
  assert.equal((await post(`/api/admin/pemain/${abi.id}`, mudir, { role: 'santri' })).status, 400);
  // Masuk lagi: peran dari Carios diperbarui, ketetapan Mudir tetap.
  const again = await login({ id: 'p-santri-2', name: 'Hani Putri', username: 'hani', role: 'santri', side: null }, 'f'.repeat(43));
  const me = await (await get('/api/saya', again)).json();
  assert.equal(me.name, 'Hani Putri'); assert.equal(me.role, 'ospen'); assert.equal(me.side, 'P');
});

test('pemain memilih warna kulit avatar', async () => {
  const c = await login({ id: 'p-avatar', name: 'Athar', username: 'athar', role: 'santri', side: 'L' }, 'h'.repeat(43));
  assert.deepEqual((await (await get('/api/saya', c)).json()).avatar, { kulit: 0 });
  assert.equal((await post('/api/saya/avatar', c, { kulit: 5 })).status, 400);
  assert.deepEqual((await (await post('/api/saya/avatar', c, { kulit: 2 })).json()).avatar, { kulit: 2 });
  assert.deepEqual((await (await get('/api/saya', c)).json()).avatar, { kulit: 2 });
});

test('keluar mengakhiri sesi', async () => {
  const c = await login({ id: 'p-guru', name: 'Ustadz Ade', username: 'ade', role: 'guru', side: 'L' }, 'g'.repeat(43));
  assert.equal((await post('/api/keluar', c, {})).status, 200);
  assert.equal((await get('/api/saya', c)).status, 401);
});

test('login coba mati bila DEV_LOGIN tidak dinyalakan, berkas di luar web tidak bisa dibaca', async () => {
  assert.equal((await get('/masuk/coba?peran=mudir')).status, 404);
  assert.equal((await get('/web/../server/src/config.js')).status, 404);
  assert.equal((await get('/web/%2e%2e/server/package.json')).status, 404);
  assert.equal((await get('/web/lobi.js')).status, 200);
  const page = await get('/');
  assert.match(page.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal((await get('/peta')).status, 200);
  const priv = await get('/privasi');
  assert.equal(priv.status, 200); assert.match(await priv.text(), /Kebijakan Privasi SantriQuest/);
});

test('konfigurasi menolak rahasia pendek dan production tanpa https', () => {
  assert.throws(() => loadConfig({ CARIOS_APP_SECRET: 'pendek' }), /32/);
  assert.throws(() => loadConfig({ NODE_ENV: 'production', CARIOS_APP_SECRET: SECRET, PUBLIC_URL: 'http://x' }), /https/);
  assert.equal(loadConfig({ NODE_ENV: 'production', DEV_LOGIN: '1', CARIOS_APP_SECRET: SECRET, PUBLIC_URL: 'https://x' }).devLogin, false);
});
