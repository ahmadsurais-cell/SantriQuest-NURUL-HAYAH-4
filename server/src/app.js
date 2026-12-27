/* Server HTTP SantriQuest. Tanpa paket tambahan: hanya modul bawaan Node 24. */
import { timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { gzip } from 'node:zlib';
import { dayOf } from './bots.js';
import { CariosError, authorizeUrl, redeem } from './carios.js';
import { OUTFITS, ROLES, SIDES, SKIN_TONES, can, effectiveRole, isRole, view } from './roles.js';
import { SESSION, cookies, hash, playerOf, sessionHash, token } from './session.js';
import { PASS_RATIO, PROPOSAL_MAX_PENDING, PROPOSAL_MAX_POINTS, createMissions, distToPlace, placesOf, validMission } from './missions.js';
import { createWorld } from './world.js';

const STATE = 'sq_state', PKCE = 'sq_pkce', STATE_SECONDS = 600;
// Bentuk kode dari Carios dan kata kunci PKCE (RFC 7636): hanya huruf, angka, dan beberapa tanda.
const CODE_RE = /^[A-Za-z0-9._~+/=-]{8,512}$/, VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/;
/** Peta hanya terbuka di jendela yang pemainnya sudah masuk lewat Carios sejak game dibuka. Tandanya disimpan di sessionStorage:
    bertahan saat halaman dimuat ulang atau sambungan putus, hilang saat aplikasi atau tabnya ditutup. Peta yang dibuka langsung
    (penanda halaman, atau simpanan tanpa sinyal) diantar ke layar masuk. Ini urusan urutan layar; keamanannya tetap di sesi server. */
const PENJAGA = `<script>(function(){try{var s=sessionStorage;if(location.hash==='#masuk'){s.setItem('sq_main','1');history.replaceState(null,'',location.pathname)}else if(!s.getItem('sq_main'))location.replace('/')}catch(e){}})()</script>\n`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json; charset=utf-8', '.woff2': 'font/woff2' };

class HttpError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }

function sameText(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

export function createApp(config, db, { fetchImpl = fetch, realtime = null, places: fixedPlaces = null } = {}) {
  const world = createWorld(db, config.root);
  // Tempat bernomor selalu mengikuti peta resmi terbaru: gedung yang dipindah, ditambah, atau dihapus Mudir
  // langsung berlaku untuk misi. Daftarnya hanya dihitung ulang saat versi peta berganti.
  let placeCache = { rev: null, map: null };
  const places = () => {
    if (fixedPlaces) return fixedPlaces;
    const rev = world.rev();
    if (placeCache.rev !== rev) placeCache = { rev, map: placesOf(world.current().layout) };
    return placeCache.map;
  };
  const missions = createMissions(db, places, config.mudirUsernames);
  // Karakter pemain yang sedang tidak bermain berjalan di atas peta resmi yang sama.
  realtime?.useLayout?.({ rev: () => world.rev(), current: () => world.current() });
  const VISIT_RANGE = 4, KUIS_RANGE = 8;
  const cookie = (name, value, seconds, path = '/') =>
    `${name}=${encodeURIComponent(value)}; Path=${path}; Max-Age=${seconds}; HttpOnly; SameSite=Lax${config.secure ? '; Secure' : ''}`;

  function send(res, status, body, headers = {}) {
    const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
    res.writeHead(status, {
      'content-type': isJson ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
      'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', ...headers
    });
    res.end(isJson ? JSON.stringify(body) : body);
  }
  /* Halaman, skrip, dan data peta dimampatkan bila peramban mendukungnya: halaman peta turun dari sekitar 1,2 MB menjadi seperempatnya.
     Hasil yang terakhir disimpan, supaya halaman yang sama tidak dimampatkan berulang kali. */
  const mampat = new Map();
  async function sendMampat(res, nama, body, headers) {
    if (body.length < 1400 || !/\bgzip\b/.test(res.req?.headers['accept-encoding'] || '')) return send(res, 200, body, headers);
    let m = mampat.get(nama); if (!m || !(typeof body === 'string' ? m.asal === body : Buffer.isBuffer(m.asal) && m.asal.equals(body))) { m = { asal: body, isi: await new Promise((ok, gagal) => gzip(body, (e, d) => (e ? gagal(e) : ok(d)))) }; mampat.set(nama, m); }
    send(res, 200, m.isi, { ...headers, 'content-encoding': 'gzip', vary: 'Accept-Encoding' });
  }
  const redirect = (res, to, headers = {}) => send(res, 302, '', { location: to, 'cache-control': 'no-store', ...headers });

  const who = req => playerOf(db, req);
  function needs(req, what) {
    const p = who(req);
    if (!p) throw new HttpError(401, 'belum_masuk');
    if (what && !can(effectiveRole(p, config.mudirUsernames), what)) throw new HttpError(403, 'tidak_boleh');
    return p;
  }
  function newSession(playerId) {
    const t = token(), seconds = Math.round(config.sessionDays * 86400);
    db.newSession(hash(t), playerId, Date.now() + seconds * 1000);
    return { token: t, seconds, cookie: cookie(SESSION, t, seconds) };
  }
  const startSession = (res, playerId) => newSession(playerId).cookie;
  /** Ke mana setelah masuk: langsung ke peta bersama pemain lain; ke lobi hanya bila akunnya belum punya dunia untuk dimasuki.
      Tanda #masuk memberi tahu halamannya bahwa pemain baru saja masuk lewat Carios (lihat PENJAGA). */
  const home = player => (view(player, config.mudirUsernames).worlds.length ? '/peta#masuk' : '/lobi#masuk');
  /** Menukar kode Carios menjadi pemain yang tersimpan. Galat Carios diterjemahkan menjadi kode yang dipahami lobi. */
  async function signIn(exchange) {
    try { return db.savePerson(await redeem(config, exchange, fetchImpl)); }
    catch (err) { throw new HttpError(err instanceof CariosError ? err.status : 502, err instanceof CariosError ? err.code : 'carios'); }
  }
  const lobby = (req, res) => file(res, join(config.root, 'web', 'index.html'), page);

  async function body(req, max = 10_000) {
    if (req.headers['x-santriquest'] !== '1') throw new HttpError(403, 'csrf');
    if (!(req.headers['content-type'] || '').startsWith('application/json')) throw new HttpError(415, 'json');
    let size = 0; const chunks = [];
    for await (const c of req) { size += c.length; if (size > max) throw new HttpError(413, 'terlalu_besar'); chunks.push(c); }
    let value;
    try { value = JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { throw new HttpError(400, 'json'); }
    // Semua alamat POST menerima objek JSON. Nilai lain (null, angka, daftar) ditolak di sini, bukan menjadi galat 500 di belakang.
    if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'json');
    return value;
  }

  async function file(res, path, extra = {}) {
    try {
      const data = await readFile(path);
      const h = { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-cache', ...extra };
      if (/\.(html|js|css|json|svg|webmanifest)$/.test(path)) await sendMampat(res, path, data, h); else send(res, 200, data, h);
    } catch { send(res, 404, { error: 'tidak_ada' }); }
  }
  const page = { 'x-frame-options': 'DENY', 'content-security-policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" };

  const routes = {
    // PATEN (permintaan Ahmad Surais, 24-12-2026): alamat utama selalu layar "Masuk dengan Carios", juga bila sesi lama masih berlaku.
    // Jangan mengalihkan ke /peta dari sini. Dijaga oleh test/kunci-carios.test.js; penjelasannya di CLAUDE.md.
    'GET /': lobby,
    'GET /lobi': lobby,
    'GET /peta': async (req, res) => {
      // Peta hanya untuk yang sudah masuk; yang belum diarahkan ke halaman masuk.
      if (!who(req)) return redirect(res, '/');
      // Peta 3D yang sama dengan file index.html, ditambah skrip main bareng.
      let html;
      try { html = await readFile(join(config.root, 'index.html'), 'utf8'); } catch { return send(res, 404, { error: 'tidak_ada' }); }
      const h = html.indexOf('</head>');
      if (h > 0) html = html.slice(0, h) + '<script src="/web/kembali.js"></script>\n' + PENJAGA + '<script>window.SantriQuestServer = true</script>\n<link rel="manifest" href="/manifest.webmanifest">\n<link rel="apple-touch-icon" href="/web/ikon/apple-touch-icon.png">\n' + html.slice(h);
      const i = html.lastIndexOf('</body>'), scripts = ['pasang', 'avatar', 'main-bareng', 'misi', 'bangun', 'gulungan', 'tangga', 'pondok', 'kegiatan', 'suara', 'mushaf'].map(n => `<script src="/web/${n}.js"></script>\n`).join('');
      html = i < 0 ? html + scripts : html.slice(0, i) + scripts + html.slice(i);
      await sendMampat(res, '/peta', html, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-frame-options': 'SAMEORIGIN' });
    },
    'GET /sw.js': (req, res) => file(res, join(config.root, 'web', 'sw.js'), { 'service-worker-allowed': '/' }),
    'GET /manifest.webmanifest': (req, res) => file(res, join(config.root, 'web', 'manifest.webmanifest')),
    // Boleh dibaca dari alamat lain (website lama dan APK memakainya untuk tahu bahwa server ini hidup dan menjadi pintu masuk).
    'GET /api/config': (req, res) => send(res, 200, { satuPintu: true, devLogin: config.devLogin, carios: config.cariosUrl, roles: Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [k, { label: v.label, can: v.can }])), sides: SIDES },
      { 'access-control-allow-origin': '*', 'cache-control': 'no-store' }),

    'GET /masuk/carios': (req, res) => {
      // state mencegah orang lain menyisipkan jawaban; kata kunci PKCE membuat kode hanya bisa ditukar oleh peramban yang memintanya.
      const state = token(), verifier = token();
      redirect(res, authorizeUrl(config, state, verifier), { 'set-cookie': [cookie(STATE, state, STATE_SECONDS, '/masuk'), cookie(PKCE, verifier, STATE_SECONDS, '/masuk')] });
    },
    'GET /masuk': async (req, res, url) => {
      const jar = cookies(req), expected = jar[STATE], verifier = jar[PKCE] || '', got = url.searchParams.get('state') || '';
      const clear = [cookie(STATE, '', 0, '/masuk'), cookie(PKCE, '', 0, '/masuk')];
      if (!expected || !sameText(expected, got)) return redirect(res, '/?gagal=state', { 'set-cookie': clear });
      // Jawaban harus datang dari Carios yang kita tuju (RFC 9207), bukan dari layanan lain yang meniru alurnya.
      const iss = url.searchParams.get('iss');
      if (iss && iss.replace(/\/+$/, '') !== config.cariosUrl) return redirect(res, '/?gagal=carios', { 'set-cookie': clear });
      if (url.searchParams.get('error')) return redirect(res, `/?gagal=${url.searchParams.get('error') === 'access_denied' ? 'batal' : 'carios'}`, { 'set-cookie': clear });
      const code = url.searchParams.get('code') || '';
      if (!CODE_RE.test(code) || !VERIFIER_RE.test(verifier)) return redirect(res, '/?gagal=code', { 'set-cookie': clear });
      let player;
      try { player = await signIn({ code, verifier }); } catch (err) { return redirect(res, `/?gagal=${err.code}`, { 'set-cookie': clear }); }
      redirect(res, home(player), { 'set-cookie': [...clear, startSession(res, player.id)] });
    },
    // Aplikasi Android meminta izin Carios dengan alamat kembalinya sendiri, lalu menukar kodenya di sini.
    // Kode hanya berlaku untuk aplikasi SantriQuest dan kata kunci PKCE yang memintanya, jadi alamat ini tidak bisa dipakai dengan kode milik aplikasi lain.
    'POST /api/masuk/kode': async (req, res) => {
      const input = await body(req);
      if (typeof input.redirect !== 'string' || !config.appRedirects.includes(input.redirect)) throw new HttpError(400, 'alamat_kembali');
      if (typeof input.code !== 'string' || !CODE_RE.test(input.code) || typeof input.verifier !== 'string' || !VERIFIER_RE.test(input.verifier)) throw new HttpError(400, 'code');
      const player = await signIn({ code: input.code, verifier: input.verifier, redirect: input.redirect });
      const s = newSession(player.id);
      send(res, 200, { ok: true, sesi: s.token, cookie: SESSION, umur: s.seconds, tujuan: home(player), nama: player.name }, { 'set-cookie': s.cookie, 'cache-control': 'no-store' });
    },
    'GET /masuk/coba': (req, res, url) => {
      if (!config.devLogin) return send(res, 404, { error: 'tidak_ada' });
      const role = url.searchParams.get('peran') || 'santri', side = url.searchParams.get('sisi');
      const name = (url.searchParams.get('nama') || `Coba ${role}`).slice(0, 60);
      const carios = { asatidz: 'guru', santri: 'santri', ospen: 'ospen', pegawai: 'pegawai' }[role] ?? null;
      const player = db.savePerson({ id: `coba-${role}-${side || 'x'}-${name}`, name, username: role === 'mudir' ? null : `coba_${role}`, role: carios, side: side === 'L' || side === 'P' ? side : null });
      if (role === 'mudir') db.setOverride(player.id, 'mudir', player.side_override);
      redirect(res, home(db.player(player.id)), { 'set-cookie': startSession(res, player.id) });
    },
    'POST /api/keluar': async (req, res) => {
      await body(req);
      const h = sessionHash(req);
      if (h) { db.endSession(h); realtime?.dropSession(h); }
      send(res, 200, { ok: true }, { 'set-cookie': cookie(SESSION, '', 0) });
    },
    'POST /api/saya/avatar': async (req, res) => {
      const p = needs(req), input = await body(req);
      if (!Number.isInteger(input.kulit) || input.kulit < 0 || input.kulit >= SKIN_TONES) throw new HttpError(400, 'avatar');
      if (input.busana !== undefined && (!Number.isInteger(input.busana) || input.busana < 0 || input.busana >= OUTFITS)) throw new HttpError(400, 'avatar');
      // Tanpa busana (hanya mengganti warna kulit), busana yang sudah dipilih tetap.
      db.setAvatar(p.id, { ...view(p, config.mudirUsernames).avatar, kulit: input.kulit, ...(input.busana !== undefined && { busana: input.busana }) });
      realtime?.bots?.refresh();
      send(res, 200, view(db.player(p.id), config.mudirUsernames));
    },
    'GET /api/saya/data': (req, res) => {
      const p = needs(req);
      const data = {
        diunduh: new Date().toISOString(),
        profil: { nama: p.name, username: p.username, peranCarios: p.carios_role, sisiCarios: p.side, peranDariMudir: p.role_override, sisiDariMudir: p.side_override,
          avatar: view(p, config.mudirUsernames).avatar, sembunyikanDariPeringkat: !!p.hide_rank, sembunyikanKarakterSaatTidakBermain: !!p.hide_away, dibuat: new Date(p.created_at).toISOString(), terakhirMasuk: new Date(p.last_seen).toISOString() },
        prestasi: missions.achievements(p, meOf(p)),
        jawabanMisi: missions.attemptsOf(p.id).map(a => ({ ...a, at: new Date(a.at).toISOString() })),
        usulanBangunan: world.mine(p.id),
        kegiatanPondok: db.kegiatanPondok(p.id),
        polaBermain: {
          keterangan: `Jumlah detik dalam ${config.bots.days} hari terakhir: di tiap dunia (#dunia:L putra, #dunia:P putri), sambil berjalan (#gerak), dan di tiap tempat. Dipakai karaktermu saat kamu tidak bermain.`,
          detik: Object.fromEntries(db.habitsOf(p.id, dayOf(Date.now()) - config.bots.days).map(r => [r.key, Math.round(r.seconds)]))
        },
        catatan: 'Obrolan dan jejak posisi di peta tidak disimpan di server; yang disimpan hanya ringkasan pola bermain di atas. Kata sandi tetap di Carios. Saat kamu tidak bermain, karaktermu tetap tampak di peta dan bergerak meniru pola bermainmu (ditandai sebagai tidak aktif), kecuali kamu mematikannya. Mematikannya juga menghapus pola bermainmu dan menghentikan pencatatannya.'
      };
      send(res, 200, data, { 'cache-control': 'no-store', 'content-disposition': 'attachment; filename="data-santriquest.json"' });
    },
    'POST /api/saya/privasi': async (req, res) => {
      const p = needs(req), input = await body(req);
      // Dua pilihan, masing-masing boleh dikirim sendiri: sembunyikan dari peringkat, dan sembunyikan karakter saat tidak bermain.
      const keys = ['sembunyikanPeringkat', 'sembunyikanKarakter'].filter(k => k in input);
      if (!keys.length || keys.some(k => typeof input[k] !== 'boolean')) throw new HttpError(400, 'privasi');
      if ('sembunyikanPeringkat' in input) db.setHideRank(p.id, input.sembunyikanPeringkat);
      if ('sembunyikanKarakter' in input) {
        db.setHideAway(p.id, input.sembunyikanKarakter); realtime?.awayChanged?.(p.id, input.sembunyikanKarakter);
        // Tanpa karakter, pola main tidak ada gunanya: yang sudah tercatat dihapus, dan pencatatan berhenti.
        if (input.sembunyikanKarakter) db.clearHabits(p.id);
      }
      send(res, 200, view(db.player(p.id), config.mudirUsernames));
    },
    'POST /api/saya/hapus': async (req, res) => {
      const p = needs(req), input = await body(req);
      if (input.konfirmasi !== 'HAPUS') throw new HttpError(400, 'konfirmasi');
      db.removePlayer(p.id);
      realtime?.drop(p.id, 'Datamu sudah dihapus dari SantriQuest.');
      send(res, 200, { ok: true }, { 'set-cookie': cookie(SESSION, '', 0) });
    },
    // Pesan suara di Obrol: isinya tidak pernah ditulis ke disk (lihat suara.js).
    'POST /api/suara': async (req, res) => {
      const p = needs(req, 'obrolan'); if (req.headers['x-santriquest'] !== '1') throw new HttpError(403, 'csrf'); if ((req.headers['content-type'] || '') !== 'application/octet-stream') throw new HttpError(415, 'suara');
      let n = 0; const d = []; for await (const c of req) { n += c.length; if (n > 125_000) throw new HttpError(413, 'terlalu_besar'); d.push(c); } const alasan = realtime?.kirimSuara ? realtime.kirimSuara(p.id, Buffer.concat(d)) : 'Belum tersedia.'; send(res, alasan ? 409 : 200, alasan ? { error: 'suara', alasan } : { ok: true });
    },
    'GET /api/suara': (req, res, url) => { const p = needs(req, 'obrolan'), isi = realtime?.dengarSuara?.(p.id, Number(url.searchParams.get('no'))); if (!isi) throw new HttpError(404, 'tidak_ada'); send(res, 200, isi, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' }); },
    'GET /privasi': (req, res) => file(res, join(config.root, 'web', 'privasi.html'), page),
    'GET /api/saya': (req, res) => send(res, 200, view(needs(req), config.mudirUsernames), { 'cache-control': 'no-store' }),

    'GET /api/admin/pemain': (req, res) => {
      needs(req, 'atur_peran');
      send(res, 200, { players: db.players().map(p => ({ ...view(p, config.mudirUsernames), roleOverride: p.role_override, sideOverride: p.side_override, cariosRole: p.carios_role, cariosSide: p.side })) }, { 'cache-control': 'no-store' });
    }
  };

  const meOf = p => view(p, config.mudirUsernames);
  function needsAny(req, ...whats) {
    const p = needs(req), role = effectiveRole(p, config.mudirUsernames);
    if (!whats.some(w => can(role, w))) throw new HttpError(403, 'tidak_boleh');
    return p;
  }
  function playable(p, id) {
    const m = missions.get(id), me = meOf(p);
    if (!m || !m.active || m.status !== 'aktif' || (m.world !== 'semua' && !me.worlds.includes(m.world))) throw new HttpError(404, 'tidak_ada');
    // Pembuat misi tahu kuncinya (atau menentukan tempatnya), jadi ia tidak mendapat poin dari misinya sendiri.
    if (m.created_by === p.id) throw new HttpError(403, 'misi_sendiri');
    return m;
  }
  /** Batas misi usulan OSPEN: hanya untuk dunianya sendiri dan poinnya kecil. */
  function limitProposal(me, m) {
    if (m.world !== me.side) throw new HttpError(400, 'dunia_sendiri');
    if (m.points > PROPOSAL_MAX_POINTS) throw new HttpError(400, 'poin_terbatas');
  }
  Object.assign(routes, {
    'GET /api/gedung': (req, res) => send(res, 200, { places: [...places().values()].sort((a, b) => a.no - b.no).map(({ id, no, name }) => ({ id, no, name })) }, { 'cache-control': 'no-store' }),
    'GET /api/misi': (req, res, url) => {
      const p = needsAny(req, 'misi', 'buat_misi');
      send(res, 200, { missions: missions.list(p, meOf(p), url.searchParams.get('gedung')) }, { 'cache-control': 'no-store' });
    },
    'GET /api/prestasi': (req, res) => { const p = needs(req); send(res, 200, missions.achievements(p, meOf(p)), { 'cache-control': 'no-store' }); },
    'GET /api/peringkat': (req, res, url) => {
      const p = needs(req), me = meOf(p), w = url.searchParams.get('dunia') || me.worlds[0];
      if (!me.worlds.includes(w)) throw new HttpError(403, 'tidak_boleh');
      send(res, 200, { world: w, ...missions.leaderboard(w, p.id) }, { 'cache-control': 'no-store' });
    },
    // Asatidz dan Mudir mengelola semua misi dan memeriksa usulan; OSPEN hanya melihat dan mengusulkan misinya sendiri.
    'GET /api/kelola/misi': (req, res) => {
      const p = needsAny(req, 'buat_misi', 'usul_misi'), me = meOf(p);
      const data = me.can.includes('buat_misi') ? { missions: missions.all(), pending: missions.pending() }
        : { missions: missions.byAuthor(p.id), pending: [], limited: { world: me.side, maxPoints: PROPOSAL_MAX_POINTS } };
      send(res, 200, data, { 'cache-control': 'no-store' });
    },
    'POST /api/kelola/misi': async (req, res) => {
      const p = needsAny(req, 'buat_misi', 'usul_misi'), me = meOf(p), full = me.can.includes('buat_misi');
      const m = validMission(await body(req), places());
      if (!full) {
        limitProposal(me, m);
        if (missions.pendingCount(p.id) >= PROPOSAL_MAX_PENDING) throw new HttpError(400, 'terlalu_banyak');
      }
      const made = missions.create(p.id, m, full ? 'aktif' : 'menunggu');
      if (!full) realtime?.notifyCan('buat_misi', { t: 'info', teks: `Usulan misi baru dari ${p.name}: "${m.title}". Periksa di lobi, bagian Kelola misi dan kuis.` });
      send(res, 200, made);
    }
  });
  Object.assign(routes, {
    'GET /api/peta': (req, res) => send(res, 200, world.current(), { 'cache-control': 'no-cache' }),
    'POST /api/peta/terbitkan': async (req, res) => {
      const p = needs(req, 'setujui_bangunan'), input = await body(req, 2_000_000);
      const rev = world.publish(p.id, input.base, input.layout, input.note);
      realtime?.broadcast({ t: 'layout', rev, by: p.name });
      send(res, 200, { rev });
    },
    'GET /api/peta/riwayat': (req, res) => { needs(req, 'setujui_bangunan'); send(res, 200, { history: world.history() }, { 'cache-control': 'no-store' }); },
    'POST /api/peta/kembalikan': async (req, res) => {
      const p = needs(req, 'setujui_bangunan'), input = await body(req);
      if (!Number.isInteger(input.rev)) throw new HttpError(400, 'versi');
      const rev = world.revert(p.id, input.rev);
      realtime?.broadcast({ t: 'layout', rev, by: p.name });
      send(res, 200, { rev });
    },
    'POST /api/peta/usul': async (req, res) => {
      const p = needs(req, 'usul_bangunan'), input = await body(req, 200_000);
      const id = world.propose(p.id, input.base, input.add, input.note);
      realtime?.notifyCan('setujui_bangunan', { t: 'usulan', id, name: p.name });
      send(res, 200, { id });
    },
    'GET /api/peta/usulan': (req, res, url) => {
      needs(req, 'setujui_bangunan');
      const st = url.searchParams.get('status') || 'menunggu';
      if (!['menunggu', 'disetujui', 'ditolak'].includes(st)) throw new HttpError(400, 'status');
      send(res, 200, { proposals: world.proposals(st) }, { 'cache-control': 'no-store' });
    },
    'GET /api/peta/usulanku': (req, res) => send(res, 200, { proposals: world.mine(needs(req, 'usul_bangunan').id) }, { 'cache-control': 'no-store' })
  });
  async function decide(req, res, id, approve) {
    const p = needs(req, 'setujui_bangunan'), input = await body(req);
    const r = world.decide(id, p.id, approve, input.alasan);
    if (r.rev) realtime?.broadcast({ t: 'layout', rev: r.rev, by: p.name });
    realtime?.notify(r.proposer, { t: 'info', teks: approve ? `Usulan bangunanmu disetujui ${p.name} dan sudah ada di peta.` : `Usulan bangunanmu belum disetujui ${p.name}${input.alasan ? `: ${String(input.alasan).slice(0, 200)}` : '.'}` });
    send(res, 200, { rev: r.rev });
  }

  async function missionAction(req, res, id, action) {
    if (action === 'jawab') {
      const p = needs(req, 'misi'), m = playable(p, id), input = await body(req);
      if (m.kind !== 'kuis') throw new HttpError(400, 'jenis');
      if (!Array.isArray(input.answers) || input.answers.length !== m.questions.length || !input.answers.every(a => a === null || Number.isInteger(a))) throw new HttpError(400, 'jawaban');
      if (Date.now() - missions.lastAttempt(p, m) < 3000) throw new HttpError(429, 'terlalu_cepat');
      // Yang sedang berada di peta mengerjakan kuis di tempatnya; yang tidak tersambung (misalnya dari lobi) tidak punya posisi untuk diperiksa.
      const pos = realtime?.positionOf(p.id), place = places().get(m.building); if (pos && place && distToPlace(place, pos.x, pos.z) > KUIS_RANGE) throw new HttpError(400, 'jauh');
      const r = missions.answer(p, m, input.answers), xp = r.correct / r.total >= PASS_RATIO ? realtime?.belajar?.(p.id, m.id, r.points) || 0 : 0;
      return send(res, 200, { ...r, xp });
    }
    if (action === 'kunjungi') {
      const p = needs(req, 'misi'), m = playable(p, id);
      await body(req);
      if (m.kind !== 'kunjungi') throw new HttpError(400, 'jenis');
      const pos = realtime?.positionOf(p.id), place = places().get(m.building);
      if (!pos || !place || distToPlace(place, pos.x, pos.z) > VISIT_RANGE) throw new HttpError(400, 'jauh');
      if (realtime.baruPindah?.(p.id)) throw new HttpError(400, 'lompat');   // datang dengan pindah langsung, belum berjalan
      const r = missions.visit(p, m);
      return send(res, 200, { ...r, xp: realtime?.belajar?.(p.id, m.id, r.points) || 0 });
    }
    if (action === 'hasil') {
      needs(req, 'lihat_nilai');
      const m = missions.get(id);
      if (!m || !m.active) throw new HttpError(404, 'tidak_ada');
      return send(res, 200, { mission: { id: m.id, title: m.title, kind: m.kind }, results: missions.results(m.id) }, { 'cache-control': 'no-store' });
    }
    const p = needsAny(req, 'buat_misi', 'usul_misi'), me = meOf(p), full = me.can.includes('buat_misi');
    const m = missions.get(id);
    // Pengusul hanya menyentuh usulannya sendiri; usulan orang lain tidak diakui keberadaannya.
    if (!m || !m.active || (!full && m.created_by !== p.id)) throw new HttpError(404, 'tidak_ada');
    if (action === 'setujui' || action === 'tolak') {
      if (!full) throw new HttpError(403, 'tidak_boleh');
      const input = await body(req);
      if (m.status !== 'menunggu') throw new HttpError(409, 'sudah_diputuskan');
      const approve = action === 'setujui', note = typeof input.alasan === 'string' ? input.alasan.replace(/\s+/g, ' ').trim().slice(0, 200) : '';
      const done = missions.review(m.id, p.id, approve, note);
      if (m.created_by != null) realtime?.notify(m.created_by, { t: 'info', teks: approve ? `Misi usulanmu "${m.title}" disetujui ${p.name} dan sudah tampil di peta.` : `Misi usulanmu "${m.title}" belum disetujui ${p.name}${note ? `: ${note}` : '.'}` });
      return send(res, 200, done);
    }
    // Usulan yang sudah disetujui tampil ke pemain dan nilainya sudah dihitung, jadi hanya Asatidz atau Mudir yang boleh mengubah atau menghapusnya.
    if (!full && m.status === 'aktif') throw new HttpError(403, 'sudah_disetujui');
    if (action === 'ubah') {
      const v = validMission(await body(req), places());
      if (!full) limitProposal(me, v);
      // Usulan yang diubah pengusulnya (termasuk yang sempat ditolak) kembali menunggu diperiksa.
      return send(res, 200, missions.update(m.id, v, full ? null : 'menunggu'));
    }
    if (action === 'hapus') { await body(req); missions.retire(m.id); return send(res, 200, { ok: true }); }
  }

  async function setPlayer(req, res, id) {
    const me = needs(req, 'atur_peran');
    const input = await body(req);
    const target = db.player(id);
    if (!target) throw new HttpError(404, 'tidak_ada');
    const role = 'role' in input ? input.role : target.role_override, side = 'side' in input ? input.side : target.side_override;
    if (role !== null && !isRole(role)) throw new HttpError(400, 'peran');
    if (side !== null && side !== 'L' && side !== 'P') throw new HttpError(400, 'sisi');
    if (target.id === me.id && role !== target.role_override) throw new HttpError(400, 'peran_sendiri');
    db.setOverride(target.id, role, side);
    db.log(me.id, target.id, { role, side });
    // Yang sedang main langsung mengikuti: sambungannya ditutup dan klien masuk lagi dengan peran, izin, dan dunia yang baru.
    if (role !== target.role_override || side !== target.side_override) realtime?.refresh(target.id);
    send(res, 200, view(db.player(target.id), config.mudirUsernames));
  }

  return async function handle(req, res) {
    try {
      // Alamat yang rusak (misalnya "//") ditolak di sini. Tidak ada galat yang boleh lolos dari fungsi ini,
      // karena galat yang lolos menghentikan seluruh server.
      let url;
      try { url = new URL(req.url, 'http://x'); } catch { throw new HttpError(400, 'alamat'); }
      const route = routes[`${req.method} ${url.pathname}`];
      if (route) return await route(req, res, url);
      const m = /^\/api\/admin\/pemain\/(\d+)$/.exec(url.pathname);
      if (m && req.method === 'POST') return await setPlayer(req, res, Number(m[1]));
      const pd = /^\/api\/peta\/usulan\/(\d+)\/(setujui|tolak)$/.exec(url.pathname);
      if (pd && req.method === 'POST') return await decide(req, res, Number(pd[1]), pd[2] === 'setujui');
      const mm = /^\/api\/misi\/(\d+)\/(jawab|kunjungi)$/.exec(url.pathname) || /^\/api\/kelola\/misi\/(\d+)(?:\/(hasil|hapus|setujui|tolak))?$/.exec(url.pathname);
      if (mm) {
        const action = mm[2] || 'ubah';
        const method = action === 'hasil' ? 'GET' : 'POST';
        if (req.method === method) return await missionAction(req, res, Number(mm[1]), action);
      }
      if (req.method === 'GET' && url.pathname.startsWith('/web/')) {
        const base = join(config.root, 'web'), path = normalize(join(base, url.pathname.slice(5)));
        if (path.startsWith(base + sep)) return await file(res, path);
      }
      send(res, 404, { error: 'tidak_ada' });
    } catch (err) {
      try {
        const known = err instanceof HttpError || (Number.isInteger(err?.status) && typeof err?.code === 'string');
        if (!known) console.error(err);
        if (res.headersSent) { if (!res.writableEnded) res.destroy(); return; }
        send(res, known ? err.status : 500, { error: known ? err.code : 'server' });
      } catch (fatal) {
        console.error(fatal);
        try { res.destroy(); } catch {}
      }
    }
  };
}
