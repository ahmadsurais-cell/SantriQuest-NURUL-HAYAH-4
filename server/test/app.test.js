import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { effectiveRole, fromCarios, worldsFor } from '../src/roles.js';

import { createHash } from 'node:crypto';

const CODE = 'a'.repeat(43);
/** Carios tiruan: OpenID Connect dengan PKCE. `people` berisi kode yang masih berlaku; `asked` mencatat permintaan terakhir. */
const people = new Map(), tokens = new Map(), challenges = new Map();
let carios, cariosUrl, game, base, db, asked;

const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${s.address().port}`)));
const claims = p => ({ sub: p.id, name: p.name, preferred_username: p.username, carios_role: p.role, carios_side: p.side, ...p.claims });

before(async () => {
  carios = createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c;
    const json = (status, data) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };
    if (req.url === '/oauth/token' && req.method === 'POST') {
      const form = Object.fromEntries(new URLSearchParams(body));
      asked = form;
      const person = people.get(form.code);
      if (form.client_id !== '7xkjs6yu88xsxyffvbcjteo7') return json(401, { error: 'invalid_client' });
      // Kode hanya berlaku sekali, untuk alamat kembali dan kata kunci PKCE yang memintanya.
      const want = challenges.get(form.code);
      if (!person || form.grant_type !== 'authorization_code' || (want && createHash('sha256').update(form.code_verifier || '').digest('base64url') !== want.challenge)
        || (want && want.redirect !== form.redirect_uri)) return json(400, { error: 'invalid_grant' });
      people.delete(form.code);
      const at = 'at-' + form.code; tokens.set(at, person);
      return json(200, { access_token: at, token_type: 'Bearer', expires_in: 300 });
    }
    if (req.url === '/oauth/userinfo') {
      const person = tokens.get((req.headers.authorization || '').replace('Bearer ', ''));
      return person ? json(200, claims(person)) : json(401, { error: 'invalid_token' });
    }
    json(404, { error: 'not_found' });
  });
  cariosUrl = await listen(carios);
  game = createServer();
  base = await listen(game);
  const config = loadConfig({ PUBLIC_URL: base, CARIOS_URL: cariosUrl, MUDIR_USERNAMES: '@Abi_Mudir', DB_PATH: ':memory:' });
  db = openDb(':memory:');
  game.on('request', createApp(config, db));
});
after(() => { carios.close(); game.close(); db.close(); });

const get = (path, cookie) => fetch(base + path, { redirect: 'manual', headers: cookie ? { cookie } : {} });
const post = (path, cookie, body, extra = {}) => fetch(base + path, { method: 'POST', redirect: 'manual', headers: { cookie, 'x-santriquest': '1', 'content-type': 'application/json', ...extra }, body: JSON.stringify(body) });
const cookieOf = res => res.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('=')).join('; ');

/** Menjalani alur masuk seperti peramban: ke halaman izin Carios, lalu kembali ke /masuk dengan kode. */
async function login(person, code = CODE) {
  people.set(code, person);
  const start = await get('/masuk/carios');
  assert.equal(start.status, 302);
  const to = new URL(start.headers.get('location'));
  challenges.set(code, { challenge: to.searchParams.get('code_challenge'), redirect: to.searchParams.get('redirect_uri') });
  const back = await get(`/masuk?code=${code}&state=${to.searchParams.get('state')}&iss=${encodeURIComponent(cariosUrl)}`, cookieOf(start));
  assert.ok(['/peta', '/lobi'].includes(back.headers.get('location')), back.headers.get('location'));
  login.landed = back.headers.get('location');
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
  const to = new URL(res.headers.get('location')), q = Object.fromEntries(to.searchParams);
  assert.equal(to.origin + to.pathname, `${cariosUrl}/oauth/authorize`);
  assert.deepEqual([q.response_type, q.client_id, q.redirect_uri, q.code_challenge_method], ['code', '7xkjs6yu88xsxyffvbcjteo7', `${base}/masuk`, 'S256']);
  assert.deepEqual(q.scope.split(' '), ['openid', 'profile', 'username', 'school']);
  assert.match(q.state, /^[A-Za-z0-9_-]{43}$/); assert.match(q.code_challenge, /^[A-Za-z0-9_-]{43}$/);
  const set = res.headers.getSetCookie();
  assert.equal(set.length, 2);
  for (const name of ['sq_state', 'sq_pkce']) assert.ok(set.some(c => new RegExp(`^${name}=.+; Path=/masuk; Max-Age=600; HttpOnly; SameSite=Lax`).test(c)), name);
  // Kata kunci PKCE tidak pernah ikut ke alamat Carios; hanya tantangannya.
  const verifier = set.find(c => c.startsWith('sq_pkce=')).split(';')[0].slice(8);
  assert.ok(!to.href.includes(verifier));
  assert.equal(createHash('sha256').update(verifier).digest('base64url'), q.code_challenge);
});

test('masuk dengan Carios lalu melihat diri sendiri', async () => {
  const c = await login({ id: 'p-santri-1', name: 'Fahri', username: 'fahri', role: 'santri', side: 'L' });
  assert.equal(login.landed, '/peta', 'yang punya dunia langsung ke peta');
  assert.deepEqual([asked.redirect_uri, asked.grant_type, 'client_secret' in asked], [`${base}/masuk`, 'authorization_code', false]);
  assert.match(asked.code_verifier, /^[A-Za-z0-9_-]{43}$/);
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
  // Busana: disimpan bila sah, tidak hilang saat hanya kulit yang diganti, dan nomor 0 kembali ke bawaan.
  assert.deepEqual((await (await post('/api/saya/avatar', c, { kulit: 2, busana: 3 })).json()).avatar, { kulit: 2, busana: 3 });
  assert.deepEqual((await (await post('/api/saya/avatar', c, { kulit: 1 })).json()).avatar, { kulit: 1, busana: 3 });
  for (const busana of [-1, 12, 1.5, '2', null]) assert.equal((await post('/api/saya/avatar', c, { kulit: 1, busana })).status, 400);
  assert.deepEqual((await (await post('/api/saya/avatar', c, { kulit: 1, busana: 0 })).json()).avatar, { kulit: 1 });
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
  const priv = await get('/privasi');
  assert.equal(priv.status, 200); assert.match(await priv.text(), /Kebijakan Privasi SantriQuest/);
});

test('konfigurasi: production harus https, dan pengaturan Carios diperiksa', () => {
  assert.throws(() => loadConfig({ NODE_ENV: 'production', PUBLIC_URL: 'http://x' }), /https/);
  const prod = loadConfig({ NODE_ENV: 'production', DEV_LOGIN: '1', PUBLIC_URL: 'https://semesta.nurulhayah.com/' });
  assert.deepEqual([prod.devLogin, prod.redirect, prod.clientId, prod.clientSecret, prod.scope], [false, 'https://semesta.nurulhayah.com/masuk', '7xkjs6yu88xsxyffvbcjteo7', '', 'openid profile username school']);
  assert.deepEqual(prod.appRedirects, ['com.nurulhayah4.santriquest:/callback']);
  assert.equal(loadConfig({ CARIOS_SCOPE: ' openid   profile ' }).scope, 'openid profile');
  assert.throws(() => loadConfig({ CARIOS_CLIENT_ID: 'ada spasi' }), /CARIOS_CLIENT_ID/);
  assert.throws(() => loadConfig({ CARIOS_SCOPE: 'profile school' }), /CARIOS_SCOPE/);
});

test('satu pintu: yang sudah masuk langsung ke peta, lobi ada di /lobi, peta hanya untuk yang masuk', async () => {
  const c = await login({ id: 'p-pintu', name: 'Salman', username: 'salman', role: 'santri', side: 'L' }, 'i'.repeat(43));
  const root = await get('/', c);
  assert.deepEqual([root.status, root.headers.get('location'), root.headers.get('cache-control')], [302, '/peta', 'no-store']);
  assert.equal((await get('/peta', c)).status, 200);
  const lobi = await get('/lobi', c);
  assert.equal(lobi.status, 200); assert.match(await lobi.text(), /id="lobi"/);
  // Belum masuk: halaman masuk di alamat utama, dan peta mengarah ke sana.
  const tamu = await get('/');
  assert.equal(tamu.status, 200); assert.match(await tamu.text(), /id="lobi"/);
  const peta = await get('/peta');
  assert.deepEqual([peta.status, peta.headers.get('location')], [302, '/']);
  // Akun tanpa peran pondok belum punya dunia: ia mendarat di lobi, yang menjelaskan sebabnya.
  await login({ id: 'p-tanpa', name: 'Tanpa Peran', username: 'tanpa', role: null, side: null }, 'j'.repeat(43));
  assert.equal(login.landed, '/lobi');
  const conf = await get('/api/config');
  assert.equal(conf.headers.get('access-control-allow-origin'), '*');
  assert.equal((await conf.json()).satuPintu, true);
});

test('data dari Carios dirapikan: tanpa data sekolah menjadi tamu, nama kosong diganti username', async () => {
  const c = await login({ id: 'p-polos', name: '  ', username: 'polos', claims: { carios_role: undefined, carios_side: 'X' } }, 'k'.repeat(43));
  const me = await (await get('/api/saya', c)).json();
  assert.deepEqual([me.name, me.username, me.role, me.side, me.worlds], ['polos', 'polos', 'tamu', null, []]);
  const n = await login({ id: 'p-angka', name: 'Angka', username: 'angka', role: 'santri', side: 'P', claims: { sub: 12345 } }, 'l'.repeat(43));
  assert.equal((await (await get('/api/saya', n)).json()).name, 'Angka');
  assert.ok(db.raw.prepare("SELECT 1 FROM players WHERE carios_id = '12345'").get());
  // Tanpa pengenal sama sekali, tidak ada sesi yang dibuat.
  people.set('m'.repeat(43), { name: 'Tanpa Id', claims: { sub: undefined } });
  const start = await get('/masuk/carios'), to = new URL(start.headers.get('location'));
  const back = await get(`/masuk?code=${'m'.repeat(43)}&state=${to.searchParams.get('state')}`, cookieOf(start));
  assert.equal(back.headers.get('location'), '/?gagal=carios');
  assert.equal(cookieOf(back), '');
});

test('jawaban yang bukan dari Carios kita, atau tanpa kata kunci PKCE, ditolak', async () => {
  people.set('n'.repeat(43), { id: 'p-iss', name: 'Iss' });
  const start = await get('/masuk/carios'), state = new URL(start.headers.get('location')).searchParams.get('state');
  const asing = await get(`/masuk?code=${'n'.repeat(43)}&state=${state}&iss=${encodeURIComponent('https://layanan-lain.example')}`, cookieOf(start));
  assert.equal(asing.headers.get('location'), '/?gagal=carios');
  assert.ok(people.has('n'.repeat(43)), 'kode tidak ditukar');
  const start2 = await get('/masuk/carios'), state2 = new URL(start2.headers.get('location')).searchParams.get('state');
  const tanpaKunci = await get(`/masuk?code=${'n'.repeat(43)}&state=${state2}`, cookieOf(start2).split('; ').filter(c => c.startsWith('sq_state')).join('; '));
  assert.equal(tanpaKunci.headers.get('location'), '/?gagal=code');
  assert.ok(people.has('n'.repeat(43)));
  const start3 = await get('/masuk/carios'), state3 = new URL(start3.headers.get('location')).searchParams.get('state');
  const galat = await get(`/masuk?error=server_error&state=${state3}`, cookieOf(start3));
  assert.equal(galat.headers.get('location'), '/?gagal=carios');
});

test('aplikasi Android menukar kodenya di server dan langsung mendapat sesi', async () => {
  const REDIRECT = 'com.nurulhayah4.santriquest:/callback', verifier = 'v'.repeat(43), code = 'o'.repeat(43);
  const siap = () => { people.set(code, { id: 'p-apk', name: 'Karina', username: 'karina', role: 'santri', side: 'P' }); challenges.set(code, { challenge: createHash('sha256').update(verifier).digest('base64url'), redirect: REDIRECT }); };
  siap();
  assert.equal((await (await post('/api/masuk/kode', '', { code, verifier, redirect: 'https://penipu.example/cb' })).json()).error, 'alamat_kembali');
  assert.equal((await (await post('/api/masuk/kode', '', { code, verifier: 'pendek', redirect: REDIRECT })).json()).error, 'code');
  assert.equal((await (await post('/api/masuk/kode', '', { code: '', verifier, redirect: REDIRECT })).json()).error, 'code');
  assert.equal((await post('/api/masuk/kode', '', { code, verifier, redirect: REDIRECT }, { 'x-santriquest': '' })).status, 403);
  // Kata kunci PKCE yang salah ditolak Carios, jadi kode curian tidak berguna.
  const salah = await post('/api/masuk/kode', '', { code, verifier: 'w'.repeat(43), redirect: REDIRECT });
  assert.deepEqual([salah.status, (await salah.json()).error], [502, 'code']);
  const ok = await post('/api/masuk/kode', '', { code, verifier, redirect: REDIRECT });
  const data = await ok.json();
  assert.deepEqual([ok.status, data.ok, data.cookie, data.tujuan, data.nama], [200, true, 'sq_sesi', '/peta', 'Karina']);
  assert.equal(asked.redirect_uri, REDIRECT);
  assert.match(ok.headers.get('set-cookie'), /^sq_sesi=.+HttpOnly/);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  const me = await (await get('/api/saya', `sq_sesi=${data.sesi}`)).json();
  assert.deepEqual([me.name, me.role, me.side], ['Karina', 'santri', 'P']);
  // Kode yang sama tidak bisa dipakai dua kali.
  assert.equal((await (await post('/api/masuk/kode', '', { code, verifier, redirect: REDIRECT })).json()).error, 'code');
});
