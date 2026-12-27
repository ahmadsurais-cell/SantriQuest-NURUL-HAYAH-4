/* Main bareng: saluran WebSocket di /ws, satu dunia untuk putra (L) dan satu untuk putri (P).
   WebSocket ditulis sendiri (RFC 6455, hanya pesan teks pendek dan potongan suara) supaya server tetap tanpa paket tambahan. */
import { createHash } from 'node:crypto';
import { RANKS, ROLES, can, view } from './roles.js';
import { playerOf, sessionHash } from './session.js';
import { filterChat } from './privacy.js';
import { createBots, dayOf } from './bots.js';
import { buatPondok } from './pondok.js';
import { simpanPondok } from './pondok-simpan.js';
import { buatSuara } from './suara.js';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_FRAME = 2048, HISTORY = 40, TICK_MS = 100, IDLE_MS = 60_000, PING_MS = 25_000;
// Batas dunia sama dengan batas gerak di peta (collide): x sampai 170, z sampai 150.
const LIMIT_X = 170, LIMIT_Z = 150;
// Jatah pesan tiap sambungan: boleh menumpuk 300 pesan (misalnya setelah sinyal tersendat), terisi lagi 30 per detik.
const BURST = 300, REFILL_PER_MS = 0.03;
// Potongan suara (biner) punya jatah sendiri: 17 per detik selama berbicara. Yang berlebih dibuang, sambungannya tidak diputus.
const SUARA_BURST = 50, SUARA_PER_MS = 0.022;
// Kode tutup khusus SantriQuest: 4000 dibuka di tempat lain, 4002 peran berubah (klien menyambung ulang), 4003 sesi berakhir.
export const CLOSE = { replaced: 4000, role: 4002, gone: 4003 };
const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null);
const clean = s => String(s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();

function frame(text, opcode = 1) {
  const data = Buffer.from(text);
  const len = data.length;
  const head = len < 126 ? Buffer.from([0x80 | opcode, len])
    : len < 65536 ? Buffer.from([0x80 | opcode, 126, len >> 8, len & 255])
    : (() => { const b = Buffer.alloc(10); b[0] = 0x80 | opcode; b[1] = 127; b.writeBigUInt64BE(BigInt(len), 2); return b; })();
  return Buffer.concat([head, data]);
}

class Conn {
  constructor(socket, onText, onClose, onBiner) {
    this.onBiner = onBiner; this.jatahSuara = SUARA_BURST; this.suaraAt = performance.now();
    this.socket = socket; this.buf = Buffer.alloc(0); this.open = true; this.closing = false;
    this.seen = Date.now(); this.tokens = BURST; this.refilled = performance.now();
    socket.on('data', d => this.read(d));
    socket.on('close', () => { if (this.open) { this.open = false; onClose(this); } });
    socket.on('error', () => socket.destroy());
    this.onText = onText;
  }
  read(d) {
    if (this.closing) return;
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
    // Batas ukuran berlaku per bingkai, bukan untuk seluruh penyangga: beberapa pesan kecil yang tiba sekaligus
    // (sinyal HP tersendat, lalu tersambung lagi) tetap diterima satu per satu.
    while (this.buf.length >= 2) {
      const b0 = this.buf[0], b1 = this.buf[1], fin = b0 & 0x80, op = b0 & 0x0f, masked = b1 & 0x80;
      let len = b1 & 0x7f, off = 2;
      if (!masked || (b0 & 0x70)) return this.close(1002);
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) return this.close(1009);
      if (len > MAX_FRAME) return this.close(1009);
      if (this.buf.length < off + 4 + len) return;
      const mask = this.buf.subarray(off, off + 4), data = Buffer.from(this.buf.subarray(off + 4, off + 4 + len));
      for (let i = 0; i < len; i++) data[i] ^= mask[i & 3];
      this.buf = this.buf.subarray(off + 4 + len);
      // Jatah pesan dihitung dengan jam yang tidak bisa mundur, supaya perubahan jam server tidak memutus sambungan.
      const tick = performance.now();
      if (op === 2 && fin) { // suara: di luar jatah pesan teks
        this.seen = Date.now(); this.jatahSuara = Math.min(SUARA_BURST, this.jatahSuara + Math.max(0, tick - this.suaraAt) * SUARA_PER_MS); this.suaraAt = tick;
        if (this.jatahSuara >= 1) { this.jatahSuara--; try { this.onBiner(this, data); } catch (err) { console.error(err); return this.close(1011); } } continue;
      }
      this.tokens = Math.min(BURST, this.tokens + Math.max(0, tick - this.refilled) * REFILL_PER_MS) - 1; this.refilled = tick;
      if (this.tokens < 0) return this.close(1008);
      this.seen = Date.now();
      if (!fin || op === 0) return this.close(1003);
      if (op === 8) return this.close(1000);
      if (op === 9) { this.raw(frame(data, 10)); continue; }
      if (op === 10) continue;
      if (op !== 1) return this.close(1003);
      // Satu pesan yang bermasalah tidak boleh menjatuhkan server.
      try { this.onText(this, data.toString('utf8')); } catch (err) { console.error(err); return this.close(1011); }
      if (this.closing) return;
    }
  }
  raw(b) { if (this.open && this.socket.writable) this.socket.write(b); }
  send(obj) { this.raw(frame(JSON.stringify(obj))); }
  /** Potongan suara. Bila sinyal penerima tersendat, potongan baru dilewati supaya antreannya tidak menumpuk. */
  biner(buf) { if (this.socket.writableLength < 24_000) this.raw(frame(buf, 2)); }
  close(code = 1000) {
    if (this.closing) return;
    this.closing = true; this.buf = Buffer.alloc(0);
    if (!this.socket.destroyed) { const b = Buffer.alloc(2); b.writeUInt16BE(code); this.raw(frame(b, 8)); this.socket.end(); setTimeout(() => this.socket.destroy(), 1000).unref(); }
  }
}

export function createRealtime(config, db) {
  const worlds = { L: new Map(), P: new Map() };   // dunia -> id pemain -> Conn
  const history = { L: [], P: [] };
  const muted = new Map();                          // id pemain -> sampai kapan (ms)
  let pendingReports = [];                          // laporan saat tidak ada moderator, disampaikan saat moderator masuk
  const dirty = { L: new Set(), P: new Set() };
  const origin = new URL(config.publicUrl).origin;
  const WORLDS = ['L', 'P'];

  const card = c => ({ id: c.me.id, name: c.me.name, role: c.me.role, roleLabel: c.me.roleLabel, side: c.me.side, avatar: c.me.avatar, x: c.x, z: c.z, d: c.d, ...(c.l ? { l: c.l } : {}) });
  const everyone = (w, obj, except) => { const f = frame(JSON.stringify(obj)); for (const c of worlds[w].values()) if (c !== except) c.raw(f); };
  const info = (w, teks) => everyone(w, { t: 'info', teks });
  const rankOf = role => ROLES[role]?.rank ?? 0;
  const connsOf = id => WORLDS.map(w => worlds[w].get(id)).filter(Boolean);
  // Karakter pemain yang sedang tidak bermain (lihat bots.js). Mereka bukan sambungan: tidak mengobrol dan tidak punya posisi untuk misi.
  const bots = createBots({ db, config, emit: (w, obj) => everyone(w, obj), online: id => connsOf(id).length > 0 });

  // Status, XP, Koin, Tas, kunci benda, dan alas kaki (Tahap 1 aturan game, lihat pondok.js).
  const pondok = buatPondok({ simpan: simpanPondok(db.raw), kirim: (c, obj) => c.send(obj), siar: (w, obj) => everyone(w, obj), pemain: w => worlds[w].values(),
    bolehMain: role => can(role, 'main'), atur: role => can(role, 'buat_misi'), motor: role => (role === 'santri' || role === 'ospen' ? 'izin' : can(role, 'main') ? 'bebas' : null),
    semua: () => WORLDS.flatMap(w => [...worlds[w].values()]), hariSekolah: config.hariSekolah, bolehToa: c => suara.bolehToa(c), toa: (w, x) => suara.toa(w, x) });
  // Obrolan suara jarak dekat: diteruskan ke pemain yang berdekatan, tidak pernah disimpan (lihat suara.js).
  const suara = buatSuara({ raw: db.raw, pemain: w => worlds[w].values(), bisuSampai: id => muted.get(id) || 0, diMasjid: c => pondok.diHalamanMasjid(c), padam: () => { for (const w of WORLDS) pondok.lepasToa(w); } });
  // Al-Qur'an digital di masjid: teksnya baru tampil di game setelah Mudir menyalakannya. Diingat setelah server dimulai ulang.
  const setelan = { baca: db.raw.prepare('SELECT nilai FROM setelan WHERE kunci = ?'), tulis: db.raw.prepare('INSERT INTO setelan (kunci, nilai) VALUES (?, ?) ON CONFLICT (kunci) DO UPDATE SET nilai = excluded.nilai') };
  let mushaf = setelan.baca.get('mushaf')?.nilai === '1'; const kabarMushaf = c => c.send({ t: 'mushaf', nyala: mushaf, atur: can(c.me.role, 'atur_peran') });
  const pondokTimer = setInterval(() => { try { pondok.detak(); } catch (err) { console.error(err); } }, 1000);
  pondokTimer.unref?.();

  // ----- Pola main: ringkasan yang dipakai karakter pemain saat ia tidak bermain (lihat bots.js) -----
  // Tiap HABIT_MS dicatat: pemain berada di dunia mana, sedang berjalan atau tidak, dan di tempat mana.
  // Yang disimpan hanya jumlah detik per hari, bukan jejak posisi. Pemain yang mematikan karakternya tidak dicatat.
  const HABIT_MS = 2000, HABIT_FLUSH_MS = 60_000;
  let habitFlushedAt = Date.now();
  function sampleHabits(seconds) {
    const t = Date.now();
    for (const w of WORLDS) for (const c of worlds[w].values()) {
      const dt = seconds ?? Math.min(5, (t - (c.habitAt ?? t)) / 1000);
      // Berjalan atau tidak dilihat dari jarak yang benar-benar ditempuh sejak catatan terakhir (dijumlah saat pesan gerak tiba),
      // bukan dari selisih dua posisi, supaya bolak-balik di tempat yang sama tetap terhitung berjalan.
      const moved = (c.walked || 0) > 0.5;
      Object.assign(c, { habitAt: t, walked: 0 });
      if (c.me.hideAway || c.gone || !(dt > 0)) continue;
      const acc = c.habit ??= {}, add = (k, v) => { acc[k] = (acc[k] || 0) + v; };
      add('#dunia:' + w, dt);
      if (moved) add('#gerak', dt);
      const place = bots.placeAt(c.x, c.z);
      if (place) add(place, dt);
    }
  }
  function flushHabits(c) {
    const acc = c.habit;
    c.habit = null;
    if (!acc || c.me.hideAway || c.gone || typeof db.addHabits !== 'function') return;
    try { db.addHabits(c.me.id, dayOf(Date.now()), acc); } catch (err) { console.error(err); }
  }
  function flushAllHabits() {
    habitFlushedAt = Date.now();
    for (const w of WORLDS) for (const c of worlds[w].values()) flushHabits(c);
    // Pola yang lebih lama dari rentang karakter tidak dipakai lagi, jadi dihapus.
    try { db.pruneHabits?.(dayOf(Date.now()) - config.bots.days - 1); } catch (err) { console.error(err); }
  }
  const habitTimer = setInterval(() => {
    try { sampleHabits(); if (Date.now() - habitFlushedAt >= HABIT_FLUSH_MS) flushAllHabits(); } catch (err) { console.error(err); }
  }, HABIT_MS);
  habitTimer.unref?.();

  function onText(c, text) {
    let m; try { m = JSON.parse(text); } catch { return c.close(1007); }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'gerak') {
      const x = num(m.x, -LIMIT_X, LIMIT_X), z = num(m.z, -LIMIT_Z, LIMIT_Z), d = num(m.d, -1e3, 1e3);
      if (x === null || z === null || d === null) return;
      const jarak = Math.hypot(x - c.x, z - c.z), jauh = Math.min(10, jarak); pondok.gerak(c, m, jauh);
      // Pindah lewat Daftar Tempat terlihat sebagai lompatan; misi kunjungan baru dihitung setelah berjalan lagi 15 meter.
      if (jarak > 12) c.lompat = 15; else if (c.lompat > 0) c.lompat -= jarak;
      c.walked = (c.walked || 0) + jauh;   // lompatan jauh tidak dihitung sebagai berjalan jauh
      c.x = Math.round(x * 100) / 100; c.z = Math.round(z * 100) / 100; c.d = Math.round(d * 100) / 100; c.m = m.m ? 1 : 0;
      c.l = m.l === 1 || m.l === 2 || (m.l === 3 && c.atap) ? m.l : 0;   // tingkat di gedung bertangga: 0 lantai bawah, 1 lantai atas, 2 di tangga; 3 = atap masjid, hanya setelah memanjat tangganya
      dirty[c.world].add(c.me.id);
    } else if (m.t === 'aksi') pondok.pesan(c, m);
    else if (m.t === 'suara-atur') suara.atur(c, m);
    else if (m.t === 'lapor-suara') suara.lapor(c, m);
    else if (m.t === 'mushaf-atur') {
      if (!can(c.me.role, 'atur_peran')) return c.send({ t: 'tolak', alasan: "Hanya Mudir yang bisa mengatur Al-Qur'an digital." });
      mushaf = m.nyala === true; setelan.tulis.run('mushaf', mushaf ? '1' : '0'); for (const w of WORLDS) for (const o of worlds[w].values()) kabarMushaf(o);
    }
    else if (m.t === 'obrol') {
      if (!can(c.me.role, 'obrolan')) return c.send({ t: 'tolak', alasan: 'Peranmu belum bisa mengobrol.' });
      const until = muted.get(c.me.id) || 0, now = Date.now();
      if (until > now) return c.send({ t: 'tolak', alasan: `Kamu dibisukan sampai ${new Date(until).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })}.` });
      c.chat = (c.chat || []).filter(at => now - at < 10_000);
      if (c.chat.length >= 5 || now - (c.chat.at(-1) || 0) < 800) return c.send({ t: 'tolak', alasan: 'Terlalu cepat. Tunggu sebentar.' });
      const raw = typeof m.teks === 'string' ? clean(m.teks).slice(0, 200) : '';
      if (!raw) return;
      const { text: teks, changed } = filterChat(raw, rankOf(c.me.role));
      if (changed) c.send({ t: 'info', teks: 'Sebagian pesanmu disamarkan: kata kasar, nomor HP, email, dan tautan tidak ditampilkan.' });
      c.chat.push(now);
      const msg = { t: 'obrol', id: c.me.id, name: c.me.name, role: c.me.role, roleLabel: c.me.roleLabel, teks, at: now };
      history[c.world].push(msg); if (history[c.world].length > HISTORY) history[c.world].shift();
      everyone(c.world, msg);
    } else if (m.t === 'bisukan') {
      if (!can(c.me.role, 'moderasi')) return c.send({ t: 'tolak', alasan: 'Hanya moderator yang bisa membisukan.' });
      const target = worlds[c.world].get(m.id), menit = num(m.menit, 0, 60);
      if (!target || menit === null) return;
      if (rankOf(target.me.role) >= rankOf(c.me.role)) return c.send({ t: 'tolak', alasan: 'Tidak bisa membisukan peran yang setara atau lebih tinggi.' });
      if (menit === 0) { muted.delete(target.me.id); info(c.world, `${target.me.name} boleh mengobrol lagi.`); return; }
      muted.set(target.me.id, Date.now() + menit * 60_000); if (pondok.pegang[c.world].get('toa')?.id === target.me.id) pondok.lepasToa(c.world);
      info(c.world, `${target.me.name} dibisukan ${menit} menit oleh ${c.me.name}.`);
    } else if (m.t === 'lapor') {
      // Siapa saja boleh melaporkan pesan; laporan dikirim ke moderator yang sedang di dunia yang sama.
      const msg = history[c.world].find(h => h.at === m.at && h.id === m.id);
      if (!msg || msg.id === c.me.id) return;
      const now = Date.now();
      if (now - (c.lastReport || 0) < 5000) return c.send({ t: 'tolak', alasan: 'Tunggu sebentar sebelum melapor lagi.' });
      c.lastReport = now;
      const report = { id: msg.id, at: msg.at, name: msg.name, role: msg.role, teks: msg.teks, ...(msg.suara && { suara: msg.suara, detik: msg.detik }), oleh: c.me.name };
      let sent = 0;
      for (const x of worlds[c.world].values()) if (x !== c && can(x.me.role, 'moderasi')) { x.send({ t: 'laporan', ...report }); sent++; }
      c.send({ t: 'info', teks: sent ? 'Laporan terkirim ke moderator.' : 'Laporan dicatat, tetapi belum ada moderator yang sedang masuk.' });
      if (!sent) pendingReports.push({ world: c.world, ...report });
      if (pendingReports.length > 50) pendingReports.shift();
    } else if (m.t === 'hapus') {
      // Moderator menghapus pesan dari riwayat dan layar semua orang: pesannya sendiri, atau pesan peran di bawahnya.
      if (!can(c.me.role, 'moderasi')) return c.send({ t: 'tolak', alasan: 'Hanya moderator yang bisa menghapus pesan.' });
      const i = history[c.world].findIndex(h => h.at === m.at && h.id === m.id);
      if (i < 0) return;
      const msg = history[c.world][i];
      if (msg.id !== c.me.id && rankOf(msg.role) >= rankOf(c.me.role)) return c.send({ t: 'tolak', alasan: 'Tidak bisa menghapus pesan peran yang setara atau lebih tinggi.' });
      history[c.world].splice(i, 1); if (msg.suara) suara.hapus(msg.suara);
      everyone(c.world, { t: 'hapus', id: msg.id, at: msg.at });
    }
  }

  /** Melepas sambungan dari dunianya dan memberi tahu pemain lain. Aman dipanggil lebih dari sekali. */
  function leave(c) {
    if (worlds[c.world].get(c.me.id) !== c) return;
    worlds[c.world].delete(c.me.id); dirty[c.world].delete(c.me.id);
    pondok.keluar(c);   // benda yang dibawa langsung kembali ke tempatnya
    everyone(c.world, { t: 'keluar', id: c.me.id });
    // Dunia yang kosong tidak perlu karakter; kalau masih ada pemain lain, karakter pemain ini menyusul setelah jeda singkat.
    if (!worlds[c.world].size) bots.deactivate(c.world);
    flushHabits(c);   // sebelum karakternya dibuat, supaya ia memakai pola main yang terbaru
    if (!c.gone) bots.left(c.world, c.me.id, { x: c.x, z: c.z, d: c.d });
  }
  /** Menutup sambungan dari sisi server dengan pesan penjelas. Pemain langsung hilang dari layar pemain lain. */
  function kick(c, code, teks) {
    if (teks) c.send({ t: 'info', teks });
    leave(c); c.close(code);
  }

  const tick = setInterval(() => {
    for (const w of WORLDS) {
      if (!dirty[w].size) continue;
      const d = [...dirty[w]].map(id => worlds[w].get(id)).filter(Boolean).map(c => [c.me.id, c.x, c.z, c.d, c.m, ...(c.l ? [c.l] : [])]);
      dirty[w].clear();
      if (d.length) everyone(w, { t: 'posisi', d });
    }
  }, TICK_MS);
  const ping = setInterval(() => {
    const now = Date.now(), f = frame('', 9);
    for (const w of WORLDS) for (const c of worlds[w].values()) { if (now - c.seen > IDLE_MS) c.socket.destroy(); else c.raw(f); }
    for (const [id, until] of muted) if (until < now) muted.delete(id);
  }, PING_MS);
  tick.unref(); ping.unref();

  /** Menolak permintaan sambungan. Soket benar-benar ditutup, bukan hanya diakhiri dari sisi server, supaya tidak menumpuk. */
  function refuse(socket, status, text) {
    socket.end(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
    socket.destroySoon?.();
    setTimeout(() => socket.destroy(), 2000).unref();
  }

  function accept(req, socket) {
    let url;
    try { url = new URL(req.url, 'http://x'); } catch { return refuse(socket, 400, 'Bad Request'); }
    if (url.pathname !== '/ws') return refuse(socket, 404, 'Not Found');
    const o = req.headers.origin;
    if (o && o !== origin && (config.production || o !== `http://${req.headers.host}`)) return refuse(socket, 403, 'Forbidden');
    const key = req.headers['sec-websocket-key'];
    if (req.headers.upgrade?.toLowerCase() !== 'websocket' || !key || req.headers['sec-websocket-version'] !== '13') return refuse(socket, 400, 'Bad Request');
    const player = playerOf(db, req);
    if (!player) return refuse(socket, 401, 'Unauthorized');
    const me = view(player, config.mudirUsernames);
    const w = url.searchParams.get('dunia') || me.worlds[0];
    if (!me.worlds.includes(w) || !can(me.role, 'jelajah')) return refuse(socket, 403, 'Forbidden');
    const hash = createHash('sha1').update(key + GUID).digest('base64');
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${hash}\r\n\r\n`);
    socket.setNoDelay(true);
    // Pemain sungguhan menggantikan karakternya sendiri, dan dunia yang baru berpenghuni menyiapkan karakter pemain lain.
    bots.enter(me.id);
    const c = new Conn(socket, onText, leave, (x, data) => { if (worlds[x.world]?.get(x.me.id) === x) suara.terima(x, data); });
    Object.assign(c, { me, world: w, session: sessionHash(req), x: num(Number(url.searchParams.get('x')), -LIMIT_X, LIMIT_X) ?? 0, z: num(Number(url.searchParams.get('z')), -LIMIT_Z, LIMIT_Z) ?? 0, d: 0, m: 0 });
    const old = worlds[w].get(me.id);
    worlds[w].set(me.id, c);
    bots.activate(w);   // setelah pemain ini tercatat tersambung, supaya ia tidak ikut dibuatkan karakter
    if (old) { pondok.keluar(old); flushHabits(old); old.send({ t: 'info', teks: 'Akunmu dibuka di tempat lain.' }); old.close(CLOSE.replaced); }
    c.send({ t: 'halo', saya: me, dunia: w, tingkat: RANKS, pemain: [...[...worlds[w].values()].filter(x => x !== c).map(card), ...bots.cards(w)], obrolan: history[w] });
    pondok.masuk(c); suara.masuk(c); kabarMushaf(c);
    db.touch?.(me.id);
    if (can(me.role, 'moderasi')) for (let i = pendingReports.length - 1; i >= 0; i--) {
      const r = pendingReports[i];
      if (r.world === w && history[w].some(h => h.at === r.at && h.id === r.id)) { c.send({ t: 'laporan', ...r }); pendingReports.splice(i, 1); }
    }
    // Pemain lain selalu diberi kartu terbaru: sambungan lama bisa membawa peran atau avatar yang sudah berubah.
    everyone(w, old ? { t: 'ubah', p: card(c) } : { t: 'masuk', p: card(c) }, c);
  }

  /** Dipasang di server.on('upgrade'). Galat apa pun hanya memutus sambungan itu, tidak pernah menjatuhkan server. */
  function upgrade(req, socket) {
    socket.on('error', () => socket.destroy());
    try { accept(req, socket); } catch (err) { console.error(err); socket.destroy(); }
  }

  return {
    upgrade,
    /** Pesan ke semua pemain di kedua dunia, misalnya saat peta resmi berubah. */
    broadcast(obj) { for (const w of WORLDS) everyone(w, obj); if (obj.t === 'layout') pondok.petaBerganti(); },
    /** Pesan ke satu pemain bila sedang tersambung. */
    notify(id, obj) { for (const c of connsOf(id)) c.send(obj); },
    /** Pesan ke pemain yang punya izin tertentu, misalnya Mudir saat ada usulan baru. */
    notifyCan(what, obj) { for (const w of WORLDS) for (const c of worlds[w].values()) if (can(c.me.role, what)) c.send(obj); },
    /** Posisi terakhir pemain yang sedang tersambung, untuk memeriksa misi kunjungan. */
    positionOf(id) { for (const w of WORLDS) { const c = worlds[w].get(id); if (c) return { x: c.x, z: c.z, world: w }; } return null; },
    /** Pemain baru saja pindah langsung lewat Daftar Tempat dan belum berjalan lagi. */
    baruPindah(id) { return connsOf(id).some(c => c.lompat > 0); },
    /** Peran atau sisi pemain diubah Mudir: sambungannya ditutup supaya klien masuk lagi dengan peran, izin, dan dunia yang baru. */
    refresh(id) { for (const c of connsOf(id)) kick(c, CLOSE.role, 'Peran atau sisimu diubah Mudir. Menyambung ulang…'); bots.refresh(); },
    /** Pemain dihapus (hapus data sendiri atau batas penyimpanan): sambungan ditutup dan pesannya dibuang dari riwayat di memori. */
    drop(id, teks = 'Akunmu sudah tidak ada di SantriQuest.') {
      for (const c of connsOf(id)) { c.gone = true; kick(c, CLOSE.gone, teks); }
      bots.forget(id);
      for (const w of WORLDS) history[w] = history[w].filter(h => h.id !== id);
      pendingReports = pendingReports.filter(r => r.id !== id);
      muted.delete(id); suara.lupakan(id);
    },
    /** Sesi diakhiri (keluar): hanya sambungan yang dibuka dengan sesi itu yang ditutup; perangkat lain tetap tersambung. */
    dropSession(hash) {
      if (!hash) return;
      for (const w of WORLDS) for (const c of [...worlds[w].values()]) if (c.session === hash) kick(c, CLOSE.gone, 'Kamu sudah keluar dari SantriQuest.');
    },
    count: w => worlds[w].size,
    /** Pesan suara di Obrol: rekaman dikirim lewat HTTP, lalu diumumkan sebagai baris obrolan. Mengembalikan alasan bila ditolak. */
    kirimSuara(id, isi) {
      const c = connsOf(id)[0]; if (!c) return 'Sambungkan dulu gamenya.'; const r = suara.simpan(c, isi); if (r.alasan) return r.alasan;
      const msg = { t: 'obrol', id: c.me.id, name: c.me.name, role: c.me.role, roleLabel: c.me.roleLabel, teks: 'Pesan suara', suara: r.no, detik: r.detik, at: Date.now() };
      history[c.world].push(msg); if (history[c.world].length > HISTORY) { const lama = history[c.world].shift(); if (lama.suara) suara.hapus(lama.suara); } everyone(c.world, msg); return null;
    },
    dengarSuara(id, no) { for (const c of connsOf(id)) { const k = suara.ambil(c, no); if (k) return k; } return null; },
    /** Sumber peta resmi untuk karakter: { rev(), current() }. Dipasang oleh app.js. */
    useLayout(source) { bots.useLayout(source); pondok.pakaiPeta(source.current); },
    pondok, suara,
    /** XP dari misi yang baru lulus; Poinnya sudah dihitung missions.js. */
    belajar(id, misi, poin) { return pondok.belajar(id, misi, poin, connsOf(id)[0]); },
    /** Pemain memilih karakternya tidak ditampilkan lagi saat ia tidak bermain (atau sebaliknya). */
    awayChanged(id, hidden) {
      // Pilihan ini juga menentukan apakah pola mainnya dicatat, jadi sambungan yang sedang terbuka ikut diberi tahu.
      for (const c of connsOf(id)) { c.me = { ...c.me, hideAway: !!hidden }; if (hidden) c.habit = null; }
      if (hidden) bots.forget(id); else bots.refresh();
    },
    /** Pencatat pola main; dibuka untuk uji dan untuk menyimpan sebelum server berhenti. */
    habits: { sample: sampleHabits, flush: flushAllHabits },
    bots,
    close() { clearInterval(pondokTimer); for (const w of WORLDS) for (const c of worlds[w].values()) try { pondok.keluar(c); } catch (err) { console.error(err); } clearInterval(habitTimer); try { flushAllHabits(); } catch (err) { console.error(err); } bots.close(); clearInterval(tick); clearInterval(ping); for (const w of WORLDS) for (const c of worlds[w].values()) c.close(1001); }
  };
}
