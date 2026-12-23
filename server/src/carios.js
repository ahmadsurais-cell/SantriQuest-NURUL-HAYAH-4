/* Masuk dengan Carios lewat OpenID Connect (kode otorisasi + PKCE), aplikasi yang sama dengan website dan APK.
   Server menukar kode sekali pakai langsung ke Carios, lalu menanyakan siapa orangnya. Kata sandi tidak pernah sampai ke sini.
   Alamat Carios: /oauth/authorize, /oauth/token, /oauth/userinfo (lihat CARIOS_URL/.well-known/openid-configuration). */
import { createHash } from 'node:crypto';

export class CariosError extends Error {
  constructor(code, status) { super(code); this.code = code; this.status = status; }
}

/** Tantangan PKCE (S256) untuk sebuah kata kunci acak. */
export const challengeOf = verifier => createHash('sha256').update(verifier).digest('base64url');

/** Alamat halaman izin Carios untuk orang yang mau masuk. */
export function authorizeUrl(config, state, verifier) {
  const url = new URL('/oauth/authorize', config.cariosUrl);
  url.search = new URLSearchParams({
    response_type: 'code', client_id: config.clientId, redirect_uri: config.redirect, scope: config.scope,
    state, code_challenge: challengeOf(verifier), code_challenge_method: 'S256'
  }).toString();
  return url.toString();
}

async function call(fetchImpl, url, options) {
  let res;
  try { res = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(15000) }); } catch { throw new CariosError('carios_unreachable', 502); }
  const body = await res.json().catch(() => null);
  return { res, body: body && typeof body === 'object' ? body : {} };
}

/**
 * Menukar kode dari Carios menjadi data orangnya.
 * `redirect` harus alamat kembali yang sama dengan saat meminta izin; `verifier` adalah kata kunci PKCE dari permintaan itu.
 * Kode hanya bisa ditukar oleh aplikasi dan kata kunci yang memintanya, jadi kode milik aplikasi lain tidak bisa dipakai di sini.
 */
export async function redeem(config, { code, verifier, redirect = config.redirect }, fetchImpl = fetch) {
  const form = new URLSearchParams({ grant_type: 'authorization_code', client_id: config.clientId, code, redirect_uri: redirect, code_verifier: verifier });
  if (config.clientSecret) form.set('client_secret', config.clientSecret);
  const token = await call(fetchImpl, `${config.cariosUrl}/oauth/token`, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' }, body: form.toString()
  });
  if (!token.res.ok || typeof token.body.access_token !== 'string' || !token.body.access_token) {
    const why = token.body.error;
    throw new CariosError(why === 'invalid_grant' || token.res.status === 400 ? 'code' : why === 'invalid_client' || why === 'unauthorized_client' || token.res.status === 401 ? 'app_secret' : 'carios', 502);
  }
  const info = await call(fetchImpl, `${config.cariosUrl}/oauth/userinfo`, { headers: { authorization: `Bearer ${token.body.access_token}`, accept: 'application/json' } });
  const p = info.body;
  const id = typeof p.sub === 'string' ? p.sub : Number.isFinite(p.sub) ? String(p.sub) : '';
  if (!info.res.ok || !id || id.length > 200) throw new CariosError('carios', 502);
  const text = v => (typeof v === 'string' && v.trim() ? v.trim() : null);
  const username = text(p.preferred_username);
  return {
    id, name: (text(p.name) || username || 'Pengguna Carios').slice(0, 100), username: username ? username.slice(0, 100) : null,
    // Peran dan putra/putri hanya ada bila Carios mengizinkan data sekolah (scope "school") untuk aplikasi ini.
    role: text(p.carios_role), side: p.carios_side === 'L' || p.carios_side === 'P' ? p.carios_side : null
  };
}
