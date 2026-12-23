/* Semua pengaturan datang dari variabel lingkungan (lihat .env.example). */
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));

export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const number = (name, fallback, ok) => {
    const raw = env[name], v = raw === undefined || raw === '' ? fallback : Number(raw);
    if (!ok(v)) throw new Error(`${name} tidak sah: "${raw}".`);
    return v;
  };
  const publicUrl = (env.PUBLIC_URL || `http://localhost:${env.PORT || 8080}`).replace(/\/+$/, '');
  const config = {
    production,
    port: number('PORT', 8080, v => Number.isInteger(v) && v >= 0 && v <= 65535),
    host: env.HOST || '0.0.0.0',
    publicUrl,
    secure: publicUrl.startsWith('https://'),
    cariosUrl: (env.CARIOS_URL || 'https://cariosin.com').replace(/\/+$/, ''),
    appId: env.CARIOS_APP_ID || 'santriquest',
    appSecret: env.CARIOS_APP_SECRET || '',
    mudirUsernames: new Set((env.MUDIR_USERNAMES || '').split(/[\s,]+/).filter(Boolean).map(u => u.toLowerCase().replace(/^@/, ''))),
    dbPath: env.DB_PATH || fileURLToPath(new URL('../data/santriquest.db', import.meta.url)),
    devLogin: !production && env.DEV_LOGIN === '1',
    root,
    sessionDays: number('SESSION_DAYS', 30, v => Number.isFinite(v) && v > 0 && v <= 3650),
    // Hapus otomatis data pemain yang tidak masuk selama sekian hari (0 = tidak pernah).
    retentionDays: number('DATA_RETENTION_DAYS', 0, v => Number.isFinite(v) && v >= 0),
    // Karakter pemain yang sedang tidak bermain: paling banyak sekian per dunia (0 = dimatikan), dari yang masuk dalam sekian hari terakhir.
    // Letak pondok dipakai untuk menghitung waktu shalat (karakter menuju masjid). Bawaan: Luragung, Kuningan.
    bots: {
      max: number('BOT_MAX_PER_WORLD', 20, v => Number.isInteger(v) && v >= 0 && v <= 100),
      days: number('BOT_DAYS', 7, v => Number.isFinite(v) && v > 0 && v <= 365),
      lat: number('PONDOK_LAT', -6.99, v => Number.isFinite(v) && Math.abs(v) <= 66),
      lon: number('PONDOK_LON', 108.63, v => Number.isFinite(v) && Math.abs(v) <= 180)
    }
  };
  config.redirect = `${publicUrl}/masuk`;
  try { if (!/^https?:$/.test(new URL(publicUrl).protocol)) throw new Error(); } catch { throw new Error(`PUBLIC_URL tidak sah: "${publicUrl}". Contoh: https://santriquest.nurulhayah.com`); }
  try { new URL(config.cariosUrl); } catch { throw new Error(`CARIOS_URL tidak sah: "${config.cariosUrl}".`); }
  if (production && !config.appSecret) throw new Error('CARIOS_APP_SECRET wajib diisi di production.');
  if (config.appSecret && config.appSecret.length < 32) throw new Error('CARIOS_APP_SECRET minimal 32 karakter, sama dengan LOGIN_APP_SANTRIQUEST_SECRET di server Carios.');
  if (!/^[a-z0-9-]{2,32}$/.test(config.appId)) throw new Error('CARIOS_APP_ID hanya huruf kecil, angka, dan tanda hubung.');
  if (production && !config.secure) throw new Error('PUBLIC_URL harus https di production.');
  return config;
}
