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
  if (!db.prepare('PRAGMA table_info(players)').all().some(c => c.name === 'avatar')) db.exec('ALTER TABLE players ADD COLUMN avatar TEXT');
  const q = {
    setAvatar: db.prepare('UPDATE players SET avatar = ? WHERE id = ?'),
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
    newSession(hash, playerId, expiresAt) { q.newSession.run(hash, playerId, expiresAt); },
    bySession: (hash, now = Date.now()) => q.session.get(hash, now),
    endSession(hash) { q.endSession.run(hash); },
    purge(now = Date.now()) { return q.purge.run(now).changes; },
    log(by, playerId, change) { q.log.run(by, playerId, JSON.stringify(change), Date.now()); },
    close() { db.close(); }
  };
}
