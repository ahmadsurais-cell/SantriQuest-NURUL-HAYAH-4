#!/usr/bin/env bash
# Memasang kembali sebuah cadangan basis data SantriQuest.
#
#   bash server/pulihkan.sh server/cadangan/santriquest-20261224-023000.db.gz
#   bash server/pulihkan.sh                      # tanpa berkas: menampilkan cadangan yang ada
#
# Server dimatikan dulu, cadangan diperiksa lalu dipasang, dan server dinyalakan lagi.
# Basis data yang sedang dipakai tidak dihapus: disimpan di sebelahnya dengan nama ...sebelum-pulih-<waktu>.
set -euo pipefail
NAMA="santriquest"
BERKAS=""; YAKIN=0
for arg in "$@"; do
  case "$arg" in
    --ya) YAKIN=1 ;;
    -*) echo "Pilihan tidak dikenal: $arg" >&2; exit 2 ;;
    *) BERKAS="$(realpath -- "$arg")" ;;
  esac
done
cd "$(dirname "$0")"
if [ -z "$BERKAS" ]; then
  echo "Sebutkan berkas cadangannya. Yang ada sekarang:"
  node --env-file-if-exists=.env alat/cadangan.mjs --daftar
  exit 2
fi
[ -f "$BERKAS" ] || { echo "GAGAL: berkas tidak ditemukan: $BERKAS" >&2; exit 1; }
if [ "$YAKIN" -ne 1 ]; then
  echo "Semua perubahan sesudah cadangan ini dibuat akan hilang dari permainan:"
  echo "  $BERKAS"
  printf 'Ketik PULIHKAN untuk melanjutkan: '
  read -r jawab
  [ "$jawab" = "PULIHKAN" ] || { echo "Dibatalkan. Tidak ada yang diubah."; exit 1; }
fi
LAYANAN=0
if command -v systemctl >/dev/null 2>&1 && systemctl is-active --quiet "$NAMA" 2>/dev/null; then
  LAYANAN=1
  sudo systemctl stop "$NAMA"
  echo "Server dimatikan."
fi
HASIL=0
node --env-file-if-exists=.env alat/cadangan.mjs --pulihkan "$BERKAS" || HASIL=$?
if [ "$LAYANAN" -eq 1 ]; then
  sudo systemctl start "$NAMA"
  echo "Server dinyalakan lagi."
else
  echo "Server tidak sedang berjalan sebagai layanan di mesin ini. Pastikan ia mati saat memulihkan, lalu nyalakan sendiri."
fi
exit "$HASIL"
