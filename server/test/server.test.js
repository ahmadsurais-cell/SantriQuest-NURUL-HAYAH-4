import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

test('npm start benar-benar menyalakan server dan berhenti dengan rapi', async () => {
  const child = spawn(process.execPath, ['src/server.js'], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, PORT: '0', DB_PATH: ':memory:', NODE_ENV: 'test' } });
  let out = '';
  const started = await new Promise(resolve => {
    child.stdout.on('data', d => { out += d; if (/SantriQuest berjalan/.test(out)) resolve(true); });
    child.stderr.on('data', d => { out += d; });
    child.on('exit', () => resolve(false));
    setTimeout(() => resolve(false), 5000);
  });
  assert.ok(started, out);
  const code = await new Promise(r => { child.on('exit', c => r(c)); child.kill('SIGTERM'); });
  assert.equal(code, 0);
});
