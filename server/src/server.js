/* Menjalankan server: npm start (lihat README server). */
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { openDb } from './db.js';

const config = loadConfig();
const db = openDb(config.dbPath);
const server = createServer(createApp(config, db));
setInterval(() => db.purge(), 3600e3).unref();
server.listen(config.port, config.host, () => {
  console.log(`SantriQuest berjalan di ${config.publicUrl} (Carios: ${config.cariosUrl}${config.devLogin ? ', login coba aktif' : ''})`);
});
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => server.close(() => { db.close(); process.exit(0); }));
