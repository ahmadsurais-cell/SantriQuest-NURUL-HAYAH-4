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
    purge: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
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
    /** Menghapus pemain beserta sesi, nilai, dan usulannya (ikut terhapus lewat kunci asing). */
    removePlayer(id) { q.removeLog.run(id); q.remove.run(id); },
    /** Pemain yang tidak masuk sejak waktu itu, untuk batas penyimpanan data. */
    staleSince: t => q.stale.all(t).map(r => r.id),
    newSession(hash, playerId, expiresAt) { q.newSession.run(hash, playerId, expiresAt); },
    bySession: (hash, now = Date.now()) => q.session.get(hash, now),
    endSession(hash) { q.endSession.run(hash); },
    purge(now = Date.now()) { return q.purge.run(now).changes; },
    log(by, playerId, change) { q.log.run(by, playerId, JSON.stringify(change), Date.now()); },
    close() { db.close(); }
  };
}
