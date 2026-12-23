/* Cookie sesi, dipakai oleh halaman (app.js) dan saluran waktu nyata (realtime.js). */
import { createHash, randomBytes } from 'node:crypto';

export const SESSION = 'sq_sesi';
export const hash = token => createHash('sha256').update(token).digest('base64url');
export const token = () => randomBytes(32).toString('base64url');

export function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) { try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch {} }
  }
  return out;
}

/** Sidik sesi (hash token cookie) yang dibawa permintaan ini, atau null. */
export function sessionHash(req) {
  const t = cookies(req)[SESSION];
  return t ? hash(t) : null;
}

/** Pemain yang sesinya dibawa permintaan ini, atau null. */
export function playerOf(db, req) {
  const h = sessionHash(req);
  return h ? db.bySession(h) ?? null : null;
}
