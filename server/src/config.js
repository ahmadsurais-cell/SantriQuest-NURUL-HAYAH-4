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
    // Aplikasi "SantriQuest" di Carios (cariosin.com/developers/apps), sama dengan yang dipakai website dan APK.
    // Client ID boleh terlihat: masuk memakai PKCE, tanpa client secret. Secret hanya diisi bila aplikasinya dibuat rahasia di Carios.
    clientId: env.CARIOS_CLIENT_ID || '7xkjs6yu88xsxyffvbcjteo7',
    clientSecret: env.CARIOS_CLIENT_SECRET || '',
    // "school" membawa peran dan putra/putri. Bila Carios belum mengizinkannya untuk aplikasi ini, semua yang masuk menjadi Tamu.
    scope: (env.CARIOS_SCOPE || 'openid profile username school').trim().split(/\s+/).join(' '),
    // Alamat kembali milik aplikasi terpasang (APK) yang boleh menukar kodenya lewat server ini.
    appRedirects: (env.CARIOS_APP_REDIRECTS || 'com.nurulhayah4.santriquest:/callback').split(/[\s,]+/).filter(Boolean),
    mudirUsernames: new Set((env.MUDIR_USERNAMES || '').split(/[\s,]+/).filter(Boolean).map(u => u.toLowerCase().replace(/^@/, ''))),
    dbPath: env.DB_PATH || fileURLToPath(new URL('../data/santriquest.db', import.meta.url)),
    devLogin: !production && env.DEV_LOGIN === '1',
    root,
    // Setengah hari: cukup untuk memuat ulang dan menyambung lagi selama bermain. Membuka game selalu lewat layar masuk Carios.
    sessionDays: number('SESSION_DAYS', 0.5, v => Number.isFinite(v) && v > 0 && v <= 3650),
    // Hari sekolah (0 = Ahad … 6 = Sabtu): hadiah kerja pondok berhenti pada jam sekolah. Kosongkan dengan "-" saat libur panjang.
    hariSekolah: env.HARI_SEKOLAH === '-' ? [] : (env.HARI_SEKOLAH || '1,2,3,4,5,6').split(',').map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6),
    // Hapus otomatis data pemain yang tidak masuk selama sekian hari (0 = tidak pernah).
    retentionDays: number('DATA_RETENTION_DAYS', 0, v => Number.isFinite(v) && v >= 0),
    // Karakter pemain yang sedang tidak bermain: paling banyak sekian per dunia (0 = dimatikan), dari yang masuk dalam sekian hari terakhir.
    // Letak pondok dipakai untuk menghitung waktu shalat (karakter menuju masjid). Bawaan: letak NURUL HAYAH 4 dari Ahmad Surais (26 Des 2026).
    bots: {
      max: number('BOT_MAX_PER_WORLD', 20, v => Number.isInteger(v) && v >= 0 && v <= 100),
      days: number('BOT_DAYS', 7, v => Number.isFinite(v) && v > 0 && v <= 365),
      lat: number('PONDOK_LAT', -7.030996, v => Number.isFinite(v) && Math.abs(v) <= 66),
      lon: number('PONDOK_LON', 108.631725, v => Number.isFinite(v) && Math.abs(v) <= 180)
    }
  };
  config.redirect = `${publicUrl}/masuk`;
  try { if (!/^https?:$/.test(new URL(publicUrl).protocol)) throw new Error(); } catch { throw new Error(`PUBLIC_URL tidak sah: "${publicUrl}". Contoh: https://santriquest.nurulhayah.com`); }
  try { new URL(config.cariosUrl); } catch { throw new Error(`CARIOS_URL tidak sah: "${config.cariosUrl}".`); }
  if (!/^[A-Za-z0-9._-]{3,100}$/.test(config.clientId)) throw new Error(`CARIOS_CLIENT_ID tidak sah: "${config.clientId}".`);
  if (!/^openid( [a-z_]{2,30}){0,10}$/.test(config.scope)) throw new Error(`CARIOS_SCOPE tidak sah: "${config.scope}". Contoh: openid profile username school`);
  if (production && !config.secure) throw new Error('PUBLIC_URL harus https di production.');
  return config;
}
