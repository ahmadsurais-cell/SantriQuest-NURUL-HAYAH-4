/* Data pemain dan sesi masuk, disimpan di SQLite bawaan Node (node:sqlite). */
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function openDb(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY,
      carios_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      username TEXT,
      carios_role TEXT,
      side TEXT CHECK (side IN ('L', 'P')),
      role_override TEXT,
      side_override TEXT CHECK (side_override IN ('L', 'P')),
      created_at INTEGER NOT NULL,
      last_seen INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions (expires_at);
    CREATE TABLE IF NOT EXISTS role_log (
      id INTEGER PRIMARY KEY,
      by_player INTEGER NOT NULL,
      player_id INTEGER NOT NULL,
      change TEXT NOT NULL,
      at INTEGER NOT NULL
    );
    -- Pola main: berapa detik pemain berada di tiap tempat, berjalan, dan di tiap dunia, dijumlah per hari.
    -- Bukan jejak posisi: tidak ada urutan, jam, atau koordinat. Dipakai karakternya saat ia tidak bermain.
    CREATE TABLE IF NOT EXISTS habits (
      player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
      day INTEGER NOT NULL,
      key TEXT NOT NULL,
      seconds REAL NOT NULL,
      PRIMARY KEY (player_id, day, key)
    ) WITHOUT ROWID;
  `);
  // Kolom tambahan untuk data lama: avatar (pilihan warna kulit, JSON).
  const cols = db.prepare('PRAGMA table_info(players)').all().map(c => c.name);
  if (!cols.includes('avatar')) db.exec('ALTER TABLE players ADD COLUMN avatar TEXT');
  // Pemain bisa menyembunyikan namanya dari papan peringkat.
  if (!cols.includes('hide_rank')) db.exec('ALTER TABLE players ADD COLUMN hide_rank INTEGER NOT NULL DEFAULT 0');
  // Pemain bisa memilih karakternya tidak ditampilkan di peta saat ia tidak bermain.
  if (!cols.includes('hide_away')) db.exec('ALTER TABLE players ADD COLUMN hide_away INTEGER NOT NULL DEFAULT 0');
  const q = {
    setAvatar: db.prepare('UPDATE players SET avatar = ? WHERE id = ?'),
    setHide: db.prepare('UPDATE players SET hide_rank = ? WHERE id = ?'),
    setAway: db.prepare('UPDATE players SET hide_away = ? WHERE id = ?'),
    recent: db.prepare('SELECT * FROM players WHERE last_seen >= ? ORDER BY last_seen DESC, id LIMIT ?'),
    touch: db.prepare('UPDATE players SET last_seen = ? WHERE id = ?'),
    addHabit: db.prepare('INSERT INTO habits (player_id, day, key, seconds) VALUES (?, ?, ?, ?) ON CONFLICT (player_id, day, key) DO UPDATE SET seconds = seconds + excluded.seconds'),
    habitsOf: db.prepare('SELECT key, SUM(seconds) AS seconds FROM habits WHERE player_id = ? AND day >= ? GROUP BY key ORDER BY key'),
    worldTimes: db.prepare("SELECT player_id, key, SUM(seconds) AS seconds FROM habits WHERE day >= ? AND key IN ('#dunia:L', '#dunia:P') GROUP BY player_id, key"),
    clearHabits: db.prepare('DELETE FROM habits WHERE player_id = ?'),
    pruneHabits: db.prepare('DELETE FROM habits WHERE day < ?'),
    remove: db.prepare('DELETE FROM players WHERE id = ?'),
    removeLog: db.prepare('DELETE FROM role_log WHERE player_id = ?'),
    stale: db.prepare('SELECT id FROM players WHERE last_seen < ?'),
    upsert: db.prepare(`INSERT INTO players (carios_id, name, username, carios_role, side, created_at, last_seen)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (carios_id) DO UPDATE SET name = excluded.name, username = excluded.username,
        carios_role = excluded.carios_role, side = excluded.side, last_seen = excluded.last_seen
      RETURNING *`),
    player: db.prepare('SELECT * FROM players WHERE id = ?'),
    players: db.prepare('SELECT * FROM players ORDER BY lower(name), id'),
    setOverride: db.prepare('UPDATE players SET role_override = ?, side_override = ? WHERE id = ?'),
    newSession: db.prepare('INSERT INTO sessions (token_hash, player_id, expires_at) VALUES (?, ?, ?)'),
    session: db.prepare(`SELECT p.* FROM sessions s JOIN players p ON p.id = s.player_id WHERE s.token_hash = ? AND s.expires_at > ?`),
    endSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
    purge: db.prepare('DELETE FROM sessions WHERE expires_at <= ? OR expires_at > ?'),
    log: db.prepare('INSERT INTO role_log (by_player, player_id, change, at) VALUES (?, ?, ?, ?)')
  };
  return {
    raw: db,
    savePerson(p, now = Date.now()) { return q.upsert.get(p.id, p.name, p.username ?? null, p.role ?? null, p.side ?? null, now, now); },
    player: id => q.player.get(id),
    players: () => q.players.all(),
    setOverride(id, role, side) { q.setOverride.run(role, side, id); },
    setAvatar(id, avatar) { q.setAvatar.run(JSON.stringify(avatar), id); },
    setHideRank(id, hide) { q.setHide.run(hide ? 1 : 0, id); },
    setHideAway(id, hide) { q.setAway.run(hide ? 1 : 0, id); },
    /** Pemain yang masuk sejak waktu itu, yang terbaru lebih dulu: calon karakter yang tetap tampil saat pemiliknya tidak bermain. */
    recentPlayers: (since, limit = 400) => q.recent.all(since, limit),
    touch(id) { q.touch.run(Date.now(), id); },
    /** Menambah pola main satu hari: { kunci: detik }. Kunci berupa id tempat, '#gerak' (berjalan), atau '#dunia:L' / '#dunia:P'. */
    addHabits(id, day, seconds) {
      if (!Number.isInteger(day) || !q.player.get(id)) return 0;
      let n = 0;
      for (const [key, value] of Object.entries(seconds || {}).slice(0, 80)) {
        if (typeof key !== 'string' || !key || key.length > 64 || !Number.isFinite(value) || value <= 0) continue;
        q.addHabit.run(id, day, key, Math.min(value, 86400)); n++;
      }
      return n;
    },
    /** Pola main seorang pemain sejak hari itu: [{ key, seconds }]. */
    habitsOf: (id, sinceDay) => q.habitsOf.all(id, sinceDay),
    /** Lama bermain tiap pemain di tiap dunia sejak hari itu: [{ player_id, key, seconds }]. */
    worldTimes: sinceDay => q.worldTimes.all(sinceDay),
    /** Status, XP, Koin, isi Tas, dan hitungan kegiatan pondok seorang pemain, untuk Unduh dataku. */
    kegiatanPondok(id) {
      const ada = t => db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(t);
      if (!ada('pondok')) return { status: null, hitungan: [], izinMotor: [] };
      const r = db.prepare('SELECT data FROM pondok WHERE player_id = ?').get(id);
      return { status: r ? JSON.parse(r.data) : null, hitungan: db.prepare('SELECT hari, jenis, n FROM kegiatan WHERE player_id = ? ORDER BY hari, jenis').all(id).map(k => ({ tanggal: k.hari ? new Date(k.hari * 86400e3).toISOString().slice(0, 10) : 'sekali', jenis: k.jenis, jumlah: k.n })),
        izinMotor: db.prepare('SELECT at, alasan, status, sampai FROM izin WHERE player_id = ? ORDER BY no').all(id).map(i => ({ waktu: new Date(i.at).toISOString(), keperluan: i.alasan, status: i.status, sampai: i.sampai ? new Date(i.sampai).toISOString() : null })) };
    },
    clearHabits(id) { return q.clearHabits.run(id).changes; },
    pruneHabits(beforeDay) { return q.pruneHabits.run(beforeDay).changes; },
    /** Menghapus pemain beserta sesi, nilai, dan usulannya (ikut terhapus lewat kunci asing). */
    removePlayer(id) { q.removeLog.run(id); q.remove.run(id); },
    /** Pemain yang tidak masuk sejak waktu itu, untuk batas penyimpanan data. */
    staleSince: t => q.stale.all(t).map(r => r.id),
    newSession(hash, playerId, expiresAt) { q.newSession.run(hash, playerId, expiresAt); },
    bySession: (hash, now = Date.now()) => q.session.get(hash, now),
    endSession(hash) { q.endSession.run(hash); },
    /** Membuang sesi yang habis, dan sesi yang masih berlaku melebihi `maxMs` (dibuat saat batasnya dulu lebih panjang). */
    purge(now = Date.now(), maxMs = null) { return q.purge.run(now, maxMs === null ? Number.MAX_SAFE_INTEGER : now + maxMs).changes; },
    log(by, playerId, change) { q.log.run(by, playerId, JSON.stringify(change), Date.now()); },
    close() { db.close(); }
  };
}
