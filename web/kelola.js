/* Kelola misi dan kuis untuk Asatidz dan Mudir: buat, ubah, hapus, dan lihat hasil santri. */
const box = document.querySelector('#kelola');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const WORLD = { semua: 'Putra dan putri', L: 'Putra', P: 'Putri' };
const ERR = { gedung: 'Pilih tempat.', judul: 'Judul 3 sampai 80 huruf.', jenis: 'Pilih jenis misi.', poin: 'Poin 1 sampai 100.', dunia: 'Pilih untuk siapa.',
  soal: 'Kuis perlu 1 sampai 20 soal, tiap soal 2 sampai 5 pilihan.', pilihan: 'Setiap pilihan jawaban harus diisi (maksimal 120 huruf).', kunci: 'Tandai jawaban yang benar di setiap soal.' };
let me, places = [];

async function api(method, path, body) {
  const res = await fetch(`/api${path}`, { method, headers: { 'x-santriquest': '1', ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'server'), { code: data.error || 'server' });
  return data;
}

async function daftar() {
  let missions;
  try { ({ missions } = await api('GET', '/kelola/misi')); } catch { box.innerHTML = '<p class="salah">Daftar misi tidak bisa dimuat.</p>'; return; }
  box.innerHTML = `<h2 id="kelola-judul">Kelola misi dan kuis</h2>
    <p class="muted">Misi muncul di peta saat pemain berada di dekat tempatnya. Poin terbaik setiap misi yang dihitung.</p>
    <button class="btn" type="button" data-baru>Tambah misi</button>
    <div style="margin-top:12px">${missions.map(m => `<div class="misi" data-id="${m.id}"><b>${esc(m.title)}</b>
      <small>${esc(m.place)} · ${m.kind === 'kuis' ? `Kuis ${m.questions.length} soal` : 'Kunjungan'} · ${m.points} poin · ${esc(WORLD[m.world])}${m.created_by == null ? ' · contoh' : ''}</small>
      <div><button class="btn soft kecil" type="button" data-ubah>Ubah</button>${me.can.includes('lihat_nilai') ? '<button class="btn soft kecil" type="button" data-hasil>Hasil</button>' : ''}<button class="btn soft kecil" type="button" data-hapus>Hapus</button></div></div>`).join('') || '<p class="muted">Belum ada misi.</p>'}</div>`;
  box.querySelector('[data-baru]').onclick = () => form(null);
  for (const row of box.querySelectorAll('.misi')) {
    const m = missions.find(x => x.id === Number(row.dataset.id));
    row.querySelector('[data-ubah]').onclick = () => form(m);
    row.querySelector('[data-hasil]')?.addEventListener('click', () => hasil(m));
    const del = row.querySelector('[data-hapus]');
    del.onclick = async () => {
      if (!del.dataset.yakin) { del.dataset.yakin = '1'; del.textContent = 'Tekan lagi untuk menghapus'; setTimeout(() => { delete del.dataset.yakin; del.textContent = 'Hapus'; }, 4000); return; }
      try { await api('POST', `/kelola/misi/${m.id}/hapus`, {}); daftar(); } catch { del.textContent = 'Gagal, coba lagi'; }
    };
  }
}

function form(m) {
  const data = m ? JSON.parse(JSON.stringify({ building: m.building, title: m.title, kind: m.kind, points: m.points, world: m.world, questions: m.questions }))
    : { building: places[0]?.id, title: '', kind: 'kuis', points: 10, world: 'semua', questions: [{ q: '', options: ['', ''], answer: 0 }] };
  if (!data.questions.length) data.questions = [{ q: '', options: ['', ''], answer: 0 }];
  // Tempat misi ini sudah tidak ada di peta resmi: pilihan yang tampil (tempat pertama) juga yang akan disimpan.
  if (!places.some(p => p.id === data.building)) data.building = places[0]?.id;
  function draw() {
    box.innerHTML = `<h2>${m ? 'Ubah misi' : 'Misi baru'}</h2><div class="form">
      <label>Tempat</label><select data-f="building">${places.map(p => `<option value="${esc(p.id)}"${p.id === data.building ? ' selected' : ''}>${p.no}. ${esc(p.name)}</option>`).join('')}</select>
      <label>Judul</label><input data-f="title" maxlength="80" value="${esc(data.title)}">
      <div class="baris"><div><label>Jenis</label><select data-f="kind"><option value="kuis"${data.kind === 'kuis' ? ' selected' : ''}>Kuis pilihan ganda</option><option value="kunjungi"${data.kind === 'kunjungi' ? ' selected' : ''}>Kunjungi tempat</option></select></div>
      <div><label>Poin</label><input data-f="points" type="number" min="1" max="100" value="${data.points}"></div>
      <div><label>Untuk</label><select data-f="world">${Object.entries(WORLD).map(([k, v]) => `<option value="${k}"${k === data.world ? ' selected' : ''}>${v}</option>`).join('')}</select></div></div>
      <div data-soal${data.kind === 'kuis' ? '' : ' hidden'}>${data.questions.map((q, i) => `<div class="soal" data-i="${i}">
        <label>Soal ${i + 1}</label><textarea data-q maxlength="300">${esc(q.q)}</textarea>
        <label>Pilihan jawaban (tandai yang benar)</label>
        ${q.options.map((o, j) => `<div class="opsi"><input type="radio" name="k${i}" data-k="${j}"${q.answer === j ? ' checked' : ''} aria-label="Jawaban benar"><input type="text" data-o="${j}" maxlength="120" value="${esc(o)}" placeholder="Pilihan ${j + 1}">${q.options.length > 2 ? `<button class="btn soft kecil" type="button" data-hapus-o="${j}">Hapus</button>` : ''}</div>`).join('')}
        <div>${q.options.length < 5 ? '<button class="btn soft kecil" type="button" data-tambah-o>Tambah pilihan</button>' : ''}${data.questions.length > 1 ? '<button class="btn soft kecil" type="button" data-hapus-s>Hapus soal</button>' : ''}</div></div>`).join('')}
        ${data.questions.length < 20 ? '<button class="btn soft" type="button" data-tambah-s>Tambah soal</button>' : ''}</div>
      <p class="salah" hidden></p>
      <button class="btn" type="button" data-simpan>Simpan</button><button class="btn soft" type="button" data-batal>Batal</button></div>`;
    const f = box.querySelector('.form');
    f.querySelectorAll('[data-f]').forEach(i => i.oninput = i.onchange = () => {
      data[i.dataset.f] = i.dataset.f === 'points' ? Number(i.value) : i.value;
      if (i.dataset.f === 'kind') box.querySelector('[data-soal]').hidden = data.kind !== 'kuis';
    });
    f.querySelectorAll('.soal').forEach(s => {
      const q = data.questions[Number(s.dataset.i)];
      s.querySelector('[data-q]').oninput = e => { q.q = e.target.value; };
      s.querySelectorAll('[data-o]').forEach(i => i.oninput = () => { q.options[Number(i.dataset.o)] = i.value; });
      s.querySelectorAll('[data-k]').forEach(r => r.onchange = () => { q.answer = Number(r.dataset.k); });
      s.querySelectorAll('[data-hapus-o]').forEach(b => b.onclick = () => { const j = Number(b.dataset.hapusO); q.options.splice(j, 1); if (q.answer === j) q.answer = 0; else if (q.answer > j) q.answer--; draw(); });
      s.querySelector('[data-tambah-o]')?.addEventListener('click', () => { q.options.push(''); draw(); });
      s.querySelector('[data-hapus-s]')?.addEventListener('click', () => { data.questions.splice(Number(s.dataset.i), 1); draw(); });
    });
    f.querySelector('[data-tambah-s]')?.addEventListener('click', () => { data.questions.push({ q: '', options: ['', ''], answer: 0 }); draw(); });
    f.querySelector('[data-batal]').onclick = daftar;
    f.querySelector('[data-simpan]').onclick = async e => {
      const err = f.querySelector('.salah'); err.hidden = true; e.target.disabled = true;
      const out = { ...data, questions: data.kind === 'kuis' ? data.questions : [] };
      try { await api('POST', m ? `/kelola/misi/${m.id}` : '/kelola/misi', out); daftar(); }
      catch (x) { err.textContent = ERR[x.code] || 'Belum tersimpan. Coba lagi.'; err.hidden = false; e.target.disabled = false; }
    };
  }
  draw();
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function hasil(m) {
  box.innerHTML = `<h2>Hasil: ${esc(m.title)}</h2><p class="muted">Memuat…</p>`;
  let r;
  try { r = await api('GET', `/kelola/misi/${m.id}/hasil`); } catch { box.innerHTML += '<p class="salah">Hasil tidak bisa dimuat.</p>'; return; }
  const waktu = t => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
  box.innerHTML = `<h2>Hasil: ${esc(m.title)}</h2>
    <p class="muted">${r.results.length} pemain mengerjakan. Nilai dan poin adalah yang terbaik.</p>
    <div class="tabel"><table><thead><tr><th>Nama</th><th>${m.kind === 'kuis' ? 'Benar' : 'Status'}</th><th>Poin</th><th>Coba</th><th>Terakhir</th></tr></thead><tbody>
    ${r.results.map(x => `<tr><td>${esc(x.name)}</td><td>${m.kind === 'kuis' ? `${x.correct}/${x.total}` : 'Sudah'}</td><td>${x.points}</td><td>${x.tries}</td><td>${esc(waktu(x.last))}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Belum ada.</td></tr>'}
    </tbody></table></div><button class="btn soft" type="button" data-kembali>Kembali</button>`;
  box.querySelector('[data-kembali]').onclick = daftar;
}

(async () => {
  try { me = await api('GET', '/saya'); } catch { return; }
  if (!me.can.includes('buat_misi')) return;
  try { ({ places } = await api('GET', '/gedung')); } catch {}
  box.hidden = false;
  await daftar();
  if (location.hash === '#kelola') box.scrollIntoView();
})();
