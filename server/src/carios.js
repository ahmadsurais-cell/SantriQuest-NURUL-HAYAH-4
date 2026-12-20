/* Bicara dengan server Carios: tukar kode sekali pakai menjadi data orang (POST /api/connect/redeem). */

export class CariosError extends Error {
  constructor(code, status) { super(code); this.code = code; this.status = status; }
}

/** Alamat halaman izin Carios untuk orang yang mau masuk. */
export function connectUrl(config, state) {
  const url = new URL('/connect', config.cariosUrl);
  url.search = new URLSearchParams({ app: config.appId, redirect: config.redirect, state }).toString();
  return url.toString();
}

/** Kode dari Carios ditukar langsung antarserver; rahasia aplikasi tidak pernah sampai ke peramban. */
export async function redeem(config, code, fetchImpl = fetch) {
  let res;
  try {
    res = await fetchImpl(`${config.cariosUrl}/api/connect/redeem`, {
      method: 'POST',
      headers: { authorization: `Bearer ${config.appId}.${config.appSecret}`, 'content-type': 'application/json' },
      body: JSON.stringify({ code, redirect: config.redirect }),
      signal: AbortSignal.timeout(15000)
    });
  } catch { throw new CariosError('carios_unreachable', 502); }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new CariosError(res.status === 400 ? 'code' : res.status === 401 ? 'app_secret' : 'carios', 502);
  const p = body.person;
  if (!p || typeof p.id !== 'string' || typeof p.name !== 'string') throw new CariosError('carios', 502);
  return {
    id: p.id, name: p.name.slice(0, 100), username: typeof p.username === 'string' ? p.username : null,
    role: typeof p.role === 'string' ? p.role : null, side: p.side === 'L' || p.side === 'P' ? p.side : null
  };
}
