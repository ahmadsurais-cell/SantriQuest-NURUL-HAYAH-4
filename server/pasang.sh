#!/usr/bin/env bash
# Memasang server game SantriQuest di mesin ini sebagai layanan yang selalu menyala.
#
# Pemakaian (dari folder mana pun, di mesin server):
#   bash server/pasang.sh                                  # alamat bawaan: https://semesta.nurulhayah.com
#   bash server/pasang.sh https://alamat-lain.example      # alamat lain
#   MUDIR=username_carios bash server/pasang.sh            # sekaligus menetapkan Mudir 'Aam
#   bash server/pasang.sh --tanpa-layanan                  # hanya menyiapkan dan memeriksa, tanpa systemd
#
# Yang dipasang: layanan server, cadangan basis data tiap hari, dan penjaga yang menyalakan ulang server bila ia macet.
# Aman dijalankan berulang kali: pengaturan yang sudah ada di .env tidak ditimpa.
set -euo pipefail

ALAMAT="https://semesta.nurulhayah.com"
LAYANAN=1
for arg in "$@"; do
  case "$arg" in
    --tanpa-layanan) LAYANAN=0 ;;
    http://*|https://*) ALAMAT="${arg%/}" ;;
    *) echo "Pilihan tidak dikenal: $arg" >&2; exit 2 ;;
  esac
done
PORT="${PORT:-8080}"
NAMA="santriquest"
cd "$(dirname "$0")"
FOLDER="$(pwd)"

langkah() { printf '\n== %s\n' "$1"; }
gagal() { printf '\nGAGAL: %s\n' "$1" >&2; exit 1; }

langkah "1. Memeriksa Node.js"
command -v node >/dev/null 2>&1 || gagal "Node.js belum terpasang. Pasang Node.js 24 dari https://nodejs.org lalu jalankan skrip ini lagi."
NODE="$(command -v node)"
MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$MAJOR" -ge 22 ] || gagal "Node.js $(node -v) terlalu lama. Dibutuhkan versi 24 (paling rendah 22)."
[ "$MAJOR" -ge 24 ] || echo "Catatan: Node.js $(node -v) bisa dipakai, tetapi versi 24 yang dianjurkan."
echo "Node.js $(node -v) di $NODE"

langkah "2. Menyiapkan pengaturan (.env)"
case "$ALAMAT" in https://*) ;; *) gagal "Alamat harus https (Carios dan cookie sesi membutuhkannya): $ALAMAT" ;; esac
if [ -f .env ]; then
  echo ".env sudah ada dan tidak diubah."
else
  umask 077
  cat > .env <<EOF
# Dibuat oleh pasang.sh. Penjelasan tiap baris ada di .env.example.
PUBLIC_URL=$ALAMAT
NODE_ENV=production
PORT=$PORT
HOST=0.0.0.0
# Username Carios yang menjadi Mudir 'Aam (pisahkan dengan koma). Tanpa ini tidak ada yang bisa mengatur peran.
MUDIR_USERNAMES=${MUDIR:-}
EOF
  echo ".env dibuat untuk $ALAMAT (port $PORT)."
fi
# Port yang berlaku adalah yang tertulis di .env, bukan yang diketik saat skrip ini dijalankan ulang.
DARI_ENV="$(grep -E '^PORT=' .env | tail -1 | cut -d= -f2- | tr -d '[:space:]' || true)"
PORT="${DARI_ENV:-8080}"
case "$PORT" in ''|*[!0-9]*) gagal "PORT di .env bukan angka: $PORT" ;; esac
node --env-file=.env --input-type=module -e "import('./src/config.js').then(m => { const c = m.loadConfig(); console.log('Pengaturan sah. Alamat kembali untuk Carios: ' + c.redirect); if (!c.mudirUsernames.size) console.log('PERHATIAN: MUDIR_USERNAMES masih kosong. Isi di .env, lalu jalankan skrip ini lagi.'); })" \
  || gagal "Pengaturan di .env tidak sah. Perbaiki sesuai pesan di atas."

langkah "3. Memeriksa bahwa server bisa menyala"
# Dinyalakan sebentar di port lain dengan basis data sementara, supaya data asli tidak tersentuh.
LOG="$(mktemp)"
PORT=18099 HOST=127.0.0.1 DB_PATH=":memory:" node --env-file=.env src/server.js >"$LOG" 2>&1 &
COBA=$!
OK=0
for _ in 1 2 3 4 5 6 7 8 9 10; do
  sleep 0.5
  if curl -fsS -m 3 "http://127.0.0.1:18099/api/config" 2>/dev/null | grep -q '"satuPintu":true'; then OK=1; break; fi
done
kill "$COBA" 2>/dev/null || true
wait "$COBA" 2>/dev/null || true
if [ "$OK" -ne 1 ]; then cat "$LOG" >&2; rm -f "$LOG"; gagal "Server tidak mau menyala. Pesannya ada di atas."; fi
rm -f "$LOG"
echo "Server menyala dan menjawab."

if [ "$LAYANAN" -eq 0 ]; then
  langkah "Selesai (tanpa layanan)"
  echo "Nyalakan sendiri dengan: cd $FOLDER && npm start"
  exit 0
fi

langkah "4. Memasang layanan systemd ($NAMA)"
command -v systemctl >/dev/null 2>&1 || gagal "systemd tidak ada di mesin ini. Jalankan dengan --tanpa-layanan, lalu nyalakan lewat pengelola layanan yang ada."
PEMILIK="$(id -un)"
UNIT="/etc/systemd/system/$NAMA.service"
sudo tee "$UNIT" >/dev/null <<EOF
[Unit]
Description=Server game SantriQuest - NURUL HAYAH 4
After=network-online.target
Wants=network-online.target

[Service]
User=$PEMILIK
WorkingDirectory=$FOLDER
ExecStart=$NODE --env-file=.env src/server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable "$NAMA" >/dev/null
sudo systemctl restart "$NAMA"
OK=0
for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
  sleep 0.5
  if curl -fsS -m 3 "http://127.0.0.1:$PORT/api/config" 2>/dev/null | grep -q '"satuPintu":true'; then OK=1; break; fi
done
[ "$OK" -eq 1 ] || { sudo journalctl -u "$NAMA" -n 30 --no-pager >&2 || true; gagal "Layanan terpasang tetapi belum menjawab di port $PORT. Catatannya ada di atas."; }
echo "Layanan $NAMA menyala di port $PORT dan akan menyala sendiri setiap mesin dinyalakan."

langkah "5. Memasang cadangan harian dan penjaga"
# Cadangan: tiap hari pukul 02.30 WIB (atau begitu mesin menyala bila saat itu mati), disimpan di $FOLDER/cadangan.
# Zona waktunya disebut langsung, karena jam mesin server belum tentu WIB (Ubuntu bawaannya UTC).
sudo tee "/etc/systemd/system/$NAMA-cadangan.service" >/dev/null <<EOF
[Unit]
Description=Cadangan basis data SantriQuest

[Service]
Type=oneshot
User=$PEMILIK
WorkingDirectory=$FOLDER
ExecStart=$NODE --env-file-if-exists=.env alat/cadangan.mjs
EOF
sudo tee "/etc/systemd/system/$NAMA-cadangan.timer" >/dev/null <<EOF
[Unit]
Description=Cadangan harian basis data SantriQuest

[Timer]
OnCalendar=*-*-* 02:30:00 Asia/Jakarta
Persistent=true
RandomizedDelaySec=300

[Install]
WantedBy=timers.target
EOF
# Penjaga: tiap 5 menit. Hanya bertindak bila layanan sedang berjalan tetapi dua kali tidak menjawab (macet).
# Server yang sengaja dimatikan (systemctl stop) dibiarkan mati.
sudo tee "/etc/systemd/system/$NAMA-penjaga.service" >/dev/null <<EOF
[Unit]
Description=Penjaga server SantriQuest (menyalakan ulang bila macet)

[Service]
Type=oneshot
ExecStart=/bin/sh -c 'systemctl is-active --quiet $NAMA || exit 0; ok() { curl -fsS -m 8 http://127.0.0.1:$PORT/api/config 2>/dev/null | grep -q satuPintu; }; ok && exit 0; sleep 20; ok && exit 0; echo "SantriQuest tidak menjawab dua kali di port $PORT: dinyalakan ulang"; systemctl restart $NAMA'
EOF
sudo tee "/etc/systemd/system/$NAMA-penjaga.timer" >/dev/null <<EOF
[Unit]
Description=Penjaga server SantriQuest tiap 5 menit

[Timer]
OnBootSec=5min
OnUnitActiveSec=5min

[Install]
WantedBy=timers.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now "$NAMA-cadangan.timer" "$NAMA-penjaga.timer" >/dev/null
# Cadangan pertama dibuat sekarang, sekaligus membuktikan bahwa layanannya bekerja.
if sudo systemctl start "$NAMA-cadangan.service"; then
  node --env-file-if-exists=.env alat/cadangan.mjs --daftar | tail -3
  echo "Cadangan harian terpasang (pukul 02.30 WIB), dan penjaga memeriksa server tiap 5 menit."
else
  sudo journalctl -u "$NAMA-cadangan" -n 20 --no-pager >&2 || true
  gagal "Cadangan pertama gagal dibuat. Catatannya ada di atas."
fi

langkah "6. Yang masih perlu dilakukan di luar mesin ini"
cat <<EOF
a. Arahkan $ALAMAT ke mesin ini:
   - Cloudflare Tunnel: layanan tujuannya http://localhost:$PORT
   - atau perantara lain (nginx, Caddy): teruskan ke http://127.0.0.1:$PORT, termasuk sambungan WebSocket di /ws
b. Di Carios (halaman pengembang, aplikasi SantriQuest):
   - tambahkan alamat kembali: $ALAMAT/masuk
   - izinkan data sekolah (scope "school"), supaya peran dan putra/putri ikut terbawa
c. Periksa dari luar:  curl $ALAMAT/api/config   (harus berisi "satuPintu":true)

Perintah sehari-hari:
   sudo systemctl status $NAMA        # keadaan server
   sudo journalctl -u $NAMA -f        # catatan yang berjalan
   git pull && sudo systemctl restart $NAMA   # memperbarui
   (cd $FOLDER && npm run cadangan -- --daftar)       # cadangan yang ada
   bash $FOLDER/pulihkan.sh <berkas cadangan>          # memasang kembali sebuah cadangan
Data pemain ada di $FOLDER/data/santriquest.db, dan cadangannya di $FOLDER/cadangan (14 hari terakhir).
Cadangan itu berada di disk yang sama. Supaya selamat bila disk rusak, salin folder cadangan ke tempat lain secara berkala,
atau arahkan ke disk lain dengan menambah BACKUP_DIR=/jalur/lain di .env lalu menjalankan skrip ini lagi.
EOF
