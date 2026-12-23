/* Tombol "Masuk dengan Carios" di atas peta. Disisipkan oleh aplikasi Android SantriQuest. */
(function () {
  var A = window.SantriQuestAndroid;
  if (!A) return;
  var ROLE = { guru: 'Asatidz', santri: 'Santri', pegawai: 'Pegawai', ospen: 'OSPEN' };
  var SIDE = { L: 'Putra', P: 'Putri' };
  var st = document.createElement('style');
  st.id = 'carios-css';
  st.textContent =
    '#carios{position:fixed;left:max(10px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 64px);z-index:12;' +
    'display:flex;align-items:center;gap:8px;min-height:40px;max-width:70vw;padding:4px 14px 4px 6px;border-radius:22px;border:0;' +
    'background:#8a1c50;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 3px 8px rgba(0,0,0,.25);text-align:left}' +
    '#carios img,#carios .awal{width:30px;height:30px;border-radius:50%;object-fit:cover;flex:none}' +
    '#carios .awal{display:flex;align-items:center;justify-content:center;background:#0E7A4F;color:#fff;font-weight:800}' +
    '#carios.on{background:rgba(255,255,255,.95);color:#10231B}' +
    '#carios small{display:block;font-weight:500;font-size:11px;color:#4A5B52}' +
    '#carios b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#carios[disabled]{opacity:.7}' +
    '@media (max-height:430px){#carios{top:calc(max(10px,env(safe-area-inset-top)) + 52px);min-height:34px;font-size:12px}}';
  document.head.appendChild(st);
  var b = document.createElement('button');
  b.id = 'carios';
  b.type = 'button';
  document.body.appendChild(b);
  var me = null;

  function say(t) { if (window.SQ && SQ.toast) SQ.toast(t); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function render(p) {
    me = p || null;
    window.SantriQuestCarios = me;
    b.disabled = false;
    b.textContent = '';
    if (!me) {
      b.className = '';
      var ic = el('img'); ic.src = 'https://cariosin.com/icon.svg'; ic.alt = '';
      ic.style.background = 'transparent'; ic.style.width = '24px'; ic.style.height = '24px';
      ic.onerror = function () { ic.remove(); };
      b.appendChild(ic);
      b.appendChild(el('span', '', 'Masuk dengan Carios'));
      return;
    }
    b.className = 'on';
    var name = me.name || me.preferred_username || 'Pengguna Carios';
    if (me.picture) {
      var img = el('img'); img.src = me.picture; img.alt = '';
      img.onerror = function () { img.replaceWith(el('span', 'awal', name.charAt(0).toUpperCase())); };
      b.appendChild(img);
    } else b.appendChild(el('span', 'awal', name.charAt(0).toUpperCase()));
    var t = el('span');
    t.appendChild(el('b', '', name));
    var info = [ROLE[me.carios_role], SIDE[me.carios_side]].filter(Boolean).join(' · ');
    t.appendChild(el('small', '', info || (me.preferred_username ? '@' + me.preferred_username : 'Akun Carios')));
    b.appendChild(t);
  }

  b.onclick = function () {
    if (!me) { b.disabled = true; b.textContent = 'Membuka Carios…'; A.login(); setTimeout(function () { if (!me) render(null); }, 8000); return; }
    if (confirm('Keluar dari akun Carios di SantriQuest?')) { A.logout(); say('Sudah keluar dari akun Carios.'); }
  };

  window.onCariosProfile = function (p) { render(p); if (p) say('Masuk sebagai ' + (p.name || p.preferred_username || 'pengguna Carios')); };
  window.onCariosBusy = function (busy) { if (busy) { b.disabled = true; b.textContent = 'Masuk…'; } else render(me); };

  var saved = null;
  try { saved = JSON.parse(A.profile() || 'null'); } catch (e) { saved = null; }
  render(saved);
})();
