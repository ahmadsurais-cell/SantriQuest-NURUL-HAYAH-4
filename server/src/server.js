/* Menjalankan server: npm start (lihat README server). */
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { openDb } from './db.js';
import { createRealtime } from './realtime.js';

const config = loadConfig();
const db = openDb(config.dbPath);
const realtime = createRealtime(config, db);
const server = createServer(createApp(config, db, { realtime }));
server.on('upgrade', realtime.upgrade);
function cleanup() {
  db.purge(Date.now(), config.sessionDays * 86400e3 + 60e3);
  if (config.retentionDays > 0) for (const id of db.staleSince(Date.now() - config.retentionDays * 86400e3)) { db.removePlayer(id); realtime.drop(id); }
}
cleanup();
setInterval(cleanup, 3600e3).unref();
server.listen(config.port, config.host, () => {
  console.log(`SantriQuest berjalan di ${config.publicUrl} (Carios: ${config.cariosUrl}${config.devLogin ? ', login coba aktif' : ''})`);
});
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { realtime.close(); server.close(() => { db.close(); process.exit(0); }); });
