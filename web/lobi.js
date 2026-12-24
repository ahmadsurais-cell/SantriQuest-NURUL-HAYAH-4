/* Lobi SantriQuest: masuk dengan Carios, lihat peran, dan panel Mudir untuk mengatur peran pemain. */
const lobi = document.querySelector('#lobi'), panel = document.querySelector('#panel');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const GAGAL = {
  state: 'Sesi masuk kedaluwarsa. Silakan coba lagi.', batal: 'Masuk dibatalkan di Carios.',
  code: 'Kode dari Carios tidak berlaku lagi. Silakan coba lagi.', carios_unreachable: 'Server Carios tidak bisa dihubungi.',
  app_secret: 'SantriQuest belum terdaftar dengan benar di Carios. Hubungi pengelola.', carios: 'Carios menolak permintaan masuk.'
};
const IZIN = { jelajah: 'Jelajah peta', main: 'Bermain', obrolan: 'Obrolan', misi: 'Kerjakan misi', buat_misi: 'Buat misi & kuis', usul_misi: 'Usul misi & kuis',
  lihat_nilai: 'Lihat nilai', umumkan: 'Pengumuman', moderasi: 'Moderasi obrolan', setujui_bangunan: 'Setujui bangunan',
  usul_bangunan: 'Usul bangunan', atur_peran: 'Atur peran', semua_sisi: 'Masuk putra & putri' };

/* PATEN: alamat utama selalu menampilkan layar "Masuk dengan Carios", juga bila sesi lama masih berlaku (lihat CLAUDE.md).
   `sudahMasuk` benar hanya di jendela yang pemainnya sudah masuk lewat Carios sejak game dibuka. */
const PINTU = location.pathname === '/';
if (location.hash === '#masuk') { sessionStorage.setItem('sq_main', '1'); history.replaceState(null, '', location.pathname); }
const sudahMasuk = sessionStorage.getItem('sq_main') === '1';
const KE_PETA = sudahMasuk ? '<a class="btn soft" href="/peta">Kembali ke peta</a>' : '';
document.body.classList.toggle('pintu', PINTU);
const OFFLINE = `<h1>SantriQuest - NURUL HAYAH 4</h1><p class="salah">Server tidak bisa dihubungi.</p>
  <p class="muted">Masuk dengan Carios perlu sambungan internet. Periksa sambunganmu, lalu coba lagi.</p><a class="btn" href="${location.pathname}">Coba lagi</a>${KE_PETA}`;
/** Pilihan busana di peta, sesuai peran dan putra atau putri (daftarnya di avatar.js). */
function busana(me) {
  const list = (window.BUSANA?.[me.role] || {})[me.side] || [];
  if (list.length < 2) return list.length ? `<p class="muted">Pakaianmu di peta: ${esc(list[0].nama)}, sesuai peranmu.</p>` : '';
  const kini = list[me.avatar?.busana] ? me.avatar.busana : 0;
  return `<label class="kulit"><span class="muted">Busana di peta:</span><select data-busana>${list.map((b, i) => `<option value="${i}"${i === kini ? ' selected' : ''}>${esc(b.nama)}</option>`).join('')}</select></label>
    <p class="muted">Busana dan warna kulit baru terlihat saat kamu masuk peta berikutnya.</p>`;
}
const KULIT = ['#f1c7a0', '#d9a77c', '#a8714c'];
async function api(method, path, body) {
  const res = await fetch(`/api${path}`, { method, headers: { 'x-santriquest': '1', ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'server'), { status: res.status });
  return data;
}

function coba(config) {
  if (!config.devLogin) return '';
  const opts = Object.entries(config.roles).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('');
  return `<form class="coba" action="/masuk/coba" method="get">
    <p class="muted">Login coba (hanya di komputer pengembang, tanpa Carios):</p>
    <input name="nama" placeholder="Nama" maxlength="60" required>
    <select name="peran">${opts}</select>
    <select name="sisi"><option value="L">Putra</option><option value="P">Putri</option><option value="">Belum ada</option></select>
    <button class="btn soft">Masuk coba</button></form>`;
}

function keluar() {
  return api('POST', '/keluar', {}).then(() => { sessionStorage.removeItem('sq_main'); location.replace('/'); });
}

async function tampilPanel(config, me) {
  panel.hidden = false;
  panel.innerHTML = '<h2>Panel Mudir: peran pemain</h2><p class="muted">Memuat…</p>';
  let players;
  try { ({ players } = await api('GET', '/admin/pemain')); } catch { panel.innerHTML = '<p class="salah">Daftar pemain tidak bisa dimuat.</p>'; return; }
  const roleOpts = sel => `<option value="">Dari Carios</option>` + Object.entries(config.roles).map(([k, v]) => `<option value="${k}"${sel === k ? ' selected' : ''}>${esc(v.label)}</option>`).join('');
  const sideOpts = sel => `<option value="">Dari Carios</option><option value="L"${sel === 'L' ? ' selected' : ''}>Putra</option><option value="P"${sel === 'P' ? ' selected' : ''}>Putri</option>`;
  panel.innerHTML = `<h2>Panel Mudir: peran pemain</h2>
    <p class="muted">"Dari Carios" memakai peran dan sisi akun Carios. Pilih yang lain untuk menetapkan sendiri.</p>
    <input type="search" placeholder="Cari nama atau username" aria-label="Cari pemain">
    <div class="tabel"><table><thead><tr><th>Nama</th><th>Peran</th><th>Sisi</th></tr></thead><tbody>
    ${players.map(p => `<tr data-id="${p.id}" data-cari="${esc((p.name + ' ' + (p.username || '')).toLowerCase())}">
      <td>${esc(p.name)}<br><small class="muted">${p.username ? '@' + esc(p.username) : ''} · berlaku: ${esc(p.roleLabel)}${p.sideLabel ? ', ' + esc(p.sideLabel) : ''}</small></td>
      <td><select data-f="role" ${p.lockedMudir || p.id === me.id ? 'disabled title="Tidak bisa diubah di sini"' : ''}>${roleOpts(p.roleOverride)}</select></td>
      <td><select data-f="side">${sideOpts(p.sideOverride)}</select></td></tr>`).join('')}
    </tbody></table></div><p class="salah" hidden></p>`;
  const err = panel.querySelector('.salah');
  panel.querySelector('input[type=search]').oninput = e => {
    const q = e.target.value.trim().toLowerCase();
    for (const tr of panel.querySelectorAll('tbody tr')) tr.hidden = q && !tr.dataset.cari.includes(q);
  };
  panel.querySelectorAll('select').forEach(s => s.onchange = async () => {
    const tr = s.closest('tr'); err.hidden = true; s.disabled = true;
    try {
      const p = await api('POST', `/admin/pemain/${tr.dataset.id}`, { [s.dataset.f]: s.value || null });
      tr.querySelector('small').textContent = `${p.username ? '@' + p.username : ''} · berlaku: ${p.roleLabel}${p.sideLabel ? ', ' + p.sideLabel : ''}`;
    } catch (e) { err.textContent = 'Perubahan tidak tersimpan. Coba lagi.'; err.hidden = false; }
    s.disabled = false;
  });
}

async function mulai() {
  const config = await api('GET', '/config');
  const q = new URLSearchParams(location.search), gagal = q.get('gagal'), dihapus = q.has('dihapus');
  if (gagal || dihapus) history.replaceState(null, '', location.pathname);
  let me = null;
  try { me = await api('GET', '/saya'); } catch (e) { if (e.status !== 401) { lobi.innerHTML = OFFLINE; return; } }
  // Lobi yang dibuka langsung tanpa melewati layar masuk diantar ke sana dulu.
  if (me && !PINTU && !sudahMasuk) { location.replace('/'); return; }
  if (!me || PINTU) {
    lobi.innerHTML = `<h1>SantriQuest - NURUL HAYAH 4</h1>
      <p>Masuk dengan akun Carios untuk mulai bermain.</p>
      ${gagal ? `<p class="salah">${esc(Object.hasOwn(GAGAL, gagal) ? GAGAL[gagal] : 'Gagal masuk. Silakan coba lagi.')}</p>` : ''}
      ${dihapus ? '<p class="muted">Datamu di SantriQuest sudah dihapus.</p>' : ''}
      <a class="btn carios" href="/masuk/carios">Masuk dengan Carios</a>${me ? KE_PETA : ''}
      <p class="muted">Kata sandi tetap di Carios. SantriQuest hanya menerima nama, username, peran, dan putra atau putri. <a href="/privasi">Kebijakan privasi</a>.</p>${coba(config)}`;
    return;
  }
  const bisaMain = me.worlds.length > 0;
  lobi.innerHTML = `<h1>Assalamu'alaikum, ${esc(me.name)}</h1>
    <p><span class="badge emas">${esc(me.roleLabel)}</span>${me.sideLabel ? `<span class="badge">${esc(me.sideLabel)}</span>` : ''}${me.username ? `<span class="muted">@${esc(me.username)}</span>` : ''}</p>
    <ul class="izin">${me.can.map(c => `<li>${esc(IZIN[c] || c)}</li>`).join('')}</ul>
    ${bisaMain ? `<a class="btn" href="/peta">Masuk ke SantriQuest - NURUL HAYAH 4</a>` : `<p class="muted">Akunmu belum tercatat sebagai putra atau putri. Mudir 'Aam bisa menetapkannya.</p>`}
    ${me.role === 'tamu' ? `<p class="muted">Akunmu belum tersambung ke data pondok di Carios, jadi kamu masuk sebagai tamu.</p>` : ''}
    <div class="kulit"><span class="muted">Warna kulit avatar:</span>${KULIT.map((c, i) => `<button type="button" data-kulit="${i}" aria-label="Warna kulit ${i + 1}" aria-pressed="${me.avatar?.kulit === i}" style="background:${c}"></button>`).join('')}</div>
    ${busana(me)}
    <details class="privasi"><summary>Privasi dan dataku</summary>
      <p class="muted">Obrolan dan jejak posisimu di peta tidak disimpan. Yang disimpan: nama, peran, nilai misi, usulan misi dan bangunan, pilihan avatar, dan ringkasan pola bermainmu selama 7 hari. <a href="/privasi">Baca kebijakan privasi</a>.</p>
      ${me.role === 'santri' || me.role === 'ospen' ? `<label class="cek"><input type="checkbox" data-sembunyi${me.hideRank ? ' checked' : ''}> Sembunyikan namaku dari papan peringkat</label>` : ''}
      <label class="cek"><input type="checkbox" data-tampil${me.hideAway ? '' : ' checked'}> Tampilkan karakterku di peta saat aku tidak bermain (meniru pola bermainku, ditandai tidak aktif). Bila dimatikan, pola bermainku dihapus dan tidak dicatat lagi.</label>
      <a class="btn soft kecil" href="/api/saya/data" download="data-santriquest.json">Unduh dataku</a>
      <button class="btn soft kecil" type="button" data-hapus-data>Hapus dataku dari SantriQuest</button>
      <p class="salah" data-hapus-ket hidden></p>
    </details>
    <button class="btn soft" type="button" data-keluar>Keluar</button>`;
  lobi.querySelector('[data-keluar]').onclick = keluar;
  const sembunyi = lobi.querySelector('[data-sembunyi]');
  if (sembunyi) sembunyi.onchange = async () => {
    try { await api('POST', '/saya/privasi', { sembunyikanPeringkat: sembunyi.checked }); } catch { sembunyi.checked = !sembunyi.checked; }
  };
  const tampil = lobi.querySelector('[data-tampil]');
  if (tampil) tampil.onchange = async () => {
    try { await api('POST', '/saya/privasi', { sembunyikanKarakter: !tampil.checked }); } catch { tampil.checked = !tampil.checked; }
  };
  const hapus = lobi.querySelector('[data-hapus-data]'), ket = lobi.querySelector('[data-hapus-ket]');
  hapus.onclick = async () => {
    if (!hapus.dataset.yakin) {
      hapus.dataset.yakin = '1'; hapus.textContent = 'Tekan lagi: hapus permanen';
      ket.textContent = 'Nilai misi, poin, lencana, usulan, dan pilihan avatarmu akan dihapus dan tidak bisa dikembalikan. Akun Carios-mu tetap ada.'; ket.hidden = false;
      setTimeout(() => { delete hapus.dataset.yakin; hapus.textContent = 'Hapus dataku dari SantriQuest'; ket.hidden = true; }, 8000);
      return;
    }
    hapus.disabled = true;
    try { await api('POST', '/saya/hapus', { konfirmasi: 'HAPUS' }); sessionStorage.removeItem('sq_main'); location.replace('/?dihapus=1'); }
    catch { hapus.disabled = false; ket.textContent = 'Belum terhapus. Coba lagi.'; }
  };
  lobi.querySelectorAll('[data-kulit]').forEach(b => b.onclick = async () => {
    try {
      const r = await api('POST', '/saya/avatar', { kulit: Number(b.dataset.kulit) });
      me.avatar = r.avatar;
      lobi.querySelectorAll('[data-kulit]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.kulit) === r.avatar.kulit)));
    } catch {}
  });
  const pilihan = lobi.querySelector('[data-busana]');
  if (pilihan) pilihan.onchange = async () => {
    const lama = me.avatar.busana || 0;
    try { me.avatar = (await api('POST', '/saya/avatar', { kulit: me.avatar.kulit, busana: Number(pilihan.value) })).avatar; } catch { pilihan.value = String(lama); }
  };
  if (me.can.includes('atur_peran')) tampilPanel(config, me);
}

mulai().catch(() => { lobi.innerHTML = OFFLINE; });
