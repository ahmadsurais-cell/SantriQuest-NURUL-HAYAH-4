/* Semua pengaturan datang dari variabel lingkungan (lihat .env.example). */
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));

export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const publicUrl = (env.PUBLIC_URL || `http://localhost:${env.PORT || 8080}`).replace(/\/+$/, '');
  const config = {
    production,
    port: Number(env.PORT || 8080),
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
    sessionDays: Number(env.SESSION_DAYS || 30),
    // Hapus otomatis data pemain yang tidak masuk selama sekian hari (0 = tidak pernah).
    retentionDays: Number(env.DATA_RETENTION_DAYS || 0)
  };
  config.redirect = `${publicUrl}/masuk`;
  if (production && !config.appSecret) throw new Error('CARIOS_APP_SECRET wajib diisi di production.');
  if (config.appSecret && config.appSecret.length < 32) throw new Error('CARIOS_APP_SECRET minimal 32 karakter, sama dengan LOGIN_APP_SANTRIQUEST_SECRET di server Carios.');
  if (!/^[a-z0-9-]{2,32}$/.test(config.appId)) throw new Error('CARIOS_APP_ID hanya huruf kecil, angka, dan tanda hubung.');
  if (production && !config.secure) throw new Error('PUBLIC_URL harus https di production.');
  return config;
}
