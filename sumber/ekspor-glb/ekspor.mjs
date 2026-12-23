// Ekspor asset kit .glb dari peta 3D asli (index.html). Jalankan: cd sumber/ekspor-glb && npm install && npm run ekspor
// Ekspor asset kit .glb dari peta 3D asli memakai pembangun gedung yang sama dengan peta.
// Peta dijalankan di jsdom; kanvas tekstur digambar dengan @napi-rs/canvas; GLTFExporter dijalankan di dalam jsdom.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
const { JSDOM, VirtualConsole } = require('jsdom');
const { createCanvas } = require('@napi-rs/canvas');
const REPO = new URL('../..', import.meta.url).pathname;
const OUT = join(REPO, 'asset-kit');

const html = readFileSync(join(REPO, 'index.html'), 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(e.message); });
const dom = new JSDOM(html, {
  url: 'http://localhost/peta', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w) {
    w.matchMedia = () => ({ matches: false, addEventListener() {} });
    const real = el => {
      const W = el.width || 300, H = el.height || 150;
      if (!el._nc || el._nc.width !== W || el._nc.height !== H) el._nc = createCanvas(W, H);
      return el._nc;
    };
    w.HTMLCanvasElement.prototype.getContext = function (kind) {
      if (kind !== '2d') return null;
      const ctx = real(this).getContext('2d'), self = this;
      return new Proxy(ctx, {
        get(t, k) {
          if (k === 'canvas') return self;
          if (k === 'drawImage') return (img, ...a) => t.drawImage(img && img._nc ? img._nc : img, ...a);
          const v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
        },
        set(t, k, v) { t[k] = v; return true; }
      });
    };
    w.HTMLCanvasElement.prototype.toDataURL = function (type) { return real(this).toDataURL(type || 'image/png'); };
    w.HTMLCanvasElement.prototype.toBlob = function (cb, type) { cb(new w.Blob([real(this).toBuffer(type || 'image/png')], { type: type || 'image/png' })); };
    class Stub { constructor() { this.shadowMap = {}; this.domElement = w.document.createElement('canvas'); } setPixelRatio() {} setSize() {} render(s) { s.updateMatrixWorld(); } }
    let T;
    Object.defineProperty(w, 'THREE', { configurable: true, get: () => T, set(v) { T = v; Object.defineProperty(v, 'WebGLRenderer', { get: () => Stub, set() {}, configurable: true }); } });
  }
});
const w = dom.window;
await new Promise(r => setTimeout(r, 500));
if (!w.SQ) throw new Error('peta tidak memasang window.SQ: ' + errors.join(' | '));

// GLTFExporter dijalankan di dunia jsdom supaya tipe datanya sama dengan peta.
let src = readFileSync(require.resolve('three/examples/jsm/exporters/GLTFExporter.js'), 'utf8');
src = src.replace(/^import \{([\s\S]*?)\} from 'three';/m, (_, names) => `const {${names}} = THREE;`)
  .replace(/^import \{ decompress \} from .*$/m, 'const decompress = t => t;')
  .replace(/^export \{[^}]*\};?\s*$/m, 'window.GLTFExporter = GLTFExporter;');
w.eval(src);
w.eval(readFileSync(join(REPO, 'web/avatar.js'), 'utf8'));
const { THREE, scene, L } = w.SQ;
const exporter = new w.GLTFExporter();
// Ekspor sebagai glTF JSON (gambar dan data tertanam), lalu dikemas menjadi satu file .glb di sini.
const fromDataUri = u => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64');
function packGlb(json) {
  const chunks = []; let size = 0;
  const add = buf => { const off = size; chunks.push(buf); size += buf.length; const pad = (4 - (size % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); size += pad; } return off; };
  const views = json.bufferViews || (json.bufferViews = []);
  if (json.buffers && json.buffers[0] && json.buffers[0].uri) add(fromDataUri(json.buffers[0].uri));
  for (const img of json.images || []) {
    if (!img.uri || !img.uri.startsWith('data:')) continue;
    const mime = img.uri.slice(5, img.uri.indexOf(';')), data = fromDataUri(img.uri), off = add(data);
    views.push({ buffer: 0, byteOffset: off, byteLength: data.length });
    img.bufferView = views.length - 1; img.mimeType = mime; delete img.uri;
  }
  const bin = Buffer.concat(chunks);
  json.buffers = [{ byteLength: bin.length }];
  if (!views.length) delete json.bufferViews;
  let js = Buffer.from(JSON.stringify(json));
  if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - (js.length % 4), 0x20)]);
  const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
  head.writeUInt32LE(0x46546C67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
  jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4E4F534A, 4);
  bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004E4942, 4);
  return Buffer.concat([head, jh, js, bh, bin]);
}
const glb = obj => new Promise((res, rej) => exporter.parse(obj, j => { try { res(packGlb(JSON.parse(JSON.stringify(j)))); } catch (e) { rej(e); } }, rej, { binary: false, onlyVisible: true, maxTextureSize: 1024 }));
const slug = s => s.toLowerCase().replace(/['’]/g, '').replace(/&/g, 'dan').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const groupOf = id => scene.children.find(o => o.userData && o.userData.id === id);
function centered(g, name) {
  const c = g.clone(true);
  c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.name = name;
  return c;
}
rmSync(OUT, { recursive: true, force: true });
for (const d of ['gedung', 'jenis', 'avatar']) mkdirSync(join(OUT, d), { recursive: true });
const list = { gedung: [], jenis: [], avatar: [], peta: null };
const kb = b => Math.round(b.length / 1024);

// 1. Gedung dan tempat NURUL HAYAH 4 (bernomor), titik nol di tengah tapak, belum diputar.
for (const b of L.buildings.filter(b => b.no)) {
  const g = groupOf(b.id); if (!g) { errors.push('tidak ada grup ' + b.id); continue; }
  const file = `${String(b.no).padStart(2, '0')}-${slug(b.name)}.glb`;
  const data = await glb(centered(g, b.name));
  writeFileSync(join(OUT, 'gedung', file), data);
  list.gedung.push({ file, name: b.name, type: b.type, w: b.w, d: b.d, kb: kb(data) });
}

// 2. Setiap jenis aset di palet Mode Edit, dengan ukuran bawaannya.
const PALETTE = w.eval('(' + readFileSync(join(REPO, 'sumber/template.html'), 'utf8').match(/^const PALETTE = (\[[\s\S]*?\n\]);/m)[1] + ')');
PALETTE.forEach((p, i) => {
  L.buildings.push(Object.assign(JSON.parse(JSON.stringify(p.b)), { id: 'kit_' + i, name: p.n, x: 300 + i * 40, z: 300, rot: 0, sure: true, style: JSON.parse(JSON.stringify(p.b.style || {})) }));
});
w.SQ.rebuildEverything();
for (const [i, p] of PALETTE.entries()) {
  const g = groupOf('kit_' + i); if (!g) { errors.push('tidak ada jenis ' + p.n); continue; }
  const file = `${slug(p.n)}.glb`;
  const data = await glb(centered(g, p.n));
  writeFileSync(join(OUT, 'jenis', file), data);
  list.jenis.push({ file, name: p.n, note: p.s, type: p.b.type, w: p.b.w, d: p.b.d, kb: kb(data) });
}
L.buildings.splice(L.buildings.length - PALETTE.length);
w.SQ.rebuildEverything();

// 3. Avatar 6 peran, putra dan putri.
const ROLE = { mudir: "Mudir 'Aam", asatidz: 'Asatidz', ospen: 'OSPEN', santri: 'Santri', pegawai: 'Pegawai', tamu: 'Tamu' };
for (const [role, label] of Object.entries(ROLE)) for (const [female, side] of [[false, 'putra'], [true, 'putri']]) {
  const g = w.makeAvatar(role, female, { kulit: 0 });
  g.traverse(o => { if (o.geometry && o.geometry.type === 'RingGeometry') o.visible = false; });
  g.name = `${label} ${side}`;
  const file = `${role}-${side}.glb`;
  const data = await glb(g);
  writeFileSync(join(OUT, 'avatar', file), data);
  list.avatar.push({ file, name: `${label} (${side})`, kb: kb(data) });
}

// 4. Seluruh peta: tanah, jalan, pagar, pohon, dan semua gedung, tanpa lampu, kamera, dan tokoh pemain.
const parts = scene.children.filter(o => !o.isLight && !o.isCamera && o !== w.SQ.charObj && !(o.isMesh && o.material && o.material.opacity === 0) && !(o.isGroup && o.children.length === 0));
const root = new THREE.Group(); root.name = 'SantriQuest - NURUL HAYAH 4';
for (const o of parts) root.add(o.clone(true));
const data = await glb(root);
writeFileSync(join(OUT, 'SantriQuest - NURUL HAYAH 4.glb'), data);
list.peta = { file: 'SantriQuest - NURUL HAYAH 4.glb', kb: kb(data), parts: parts.length };

writeFileSync(join(OUT, 'daftar.json'), JSON.stringify(list, null, 1));
console.log(JSON.stringify({ gedung: list.gedung.length, jenis: list.jenis.length, avatar: list.avatar.length, peta: list.peta, errors }, null, 1));
w.close();
