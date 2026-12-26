#!/bin/bash
# Uji di emulator: masuk dari APK dengan dan tanpa aplikasi Carios (tiruan).
APP=com.nurulhayah4.santriquest; S="adb shell"
atas() { $S dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity'; }
tumpuk() { $S dumpsys activity activities | grep -E '^\s*\* (Task|Hist)|Hist +#' | head -12; }
teks() { $S uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $S cat /sdcard/u.xml; }
tekan() { for i in $(seq 1 20); do b=$(teks | tr '>' '\n' | grep -m1 "$1" | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/'); [ -n "$b" ] && { set -- $b; $S input tap $((($1+$3)/2)) $((($2+$4)/2)); echo "ditekan $b"; return 0; }; sleep 3; done; echo "TIDAK KETEMU: $1"; teks | grep -oE 'text="[^"]+"' | head; return 1; }
adb install -r "$1"; adb install -r "$2"
$S getprop ro.build.version.release; $S dumpsys package com.android.chrome | grep -m1 versionName
$S pm set-app-links --package uji.carios 1 cariosin.com; $S pm set-app-links-user-selection --user 0 --package uji.carios true cariosin.com; sleep 2; $S pm get-app-links --user 0 uji.carios
$S 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'; $S am set-debug-app --persistent com.android.chrome
echo "== A. dengan aplikasi Carios"; adb logcat -c
$S am start -n $APP/.MainActivity; tekan 'Masuk dengan Carios"'; sleep 1; echo "saat izin: $(atas)"; sleep 9; echo "HASIL A: $(atas)"; tumpuk
adb logcat -d -s UJI ActivityTaskManager:I | grep -E 'UJI|START' | sed -E 's/code=[^& ]+/code=…/g; s/(state|code_challenge)=[^& ]+/\1=…/g' | tail -8
echo "== B. tanpa aplikasi Carios"; adb uninstall uji.carios; $S am force-stop $APP; adb logcat -c
$S am start -n $APP/.MainActivity; tekan 'Masuk dengan Carios"'; sleep 10; echo "saat izin: $(atas)"; tumpuk
$S am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "$APP:/callback?error=access_denied" ; sleep 4; echo "HASIL B: $(atas)"; tumpuk
adb logcat -d | grep -E 'FATAL|AndroidRuntime' | head
echo "== catatan B"; adb logcat -d | grep -E 'ActivityTaskManager: (START|Displayed)|cr_|chromium|NotificationService.*Toast|ActivityNotFound|santriquest' | grep -vE 'uiautomator' | sed -E 's/(state|code_challenge)=[^& ]+/\1=…/g' | cut -c1-260 | tail -45
echo "== B ulang"; $S am force-stop $APP; sleep 2; $S am start -n $APP/.MainActivity; sleep 8; tekan 'Masuk dengan Carios"'; for i in 1 2 3 4 5; do sleep 3; echo "$i: $(atas)"; done
