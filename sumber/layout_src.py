# Sumber tata letak peta NURUL HAYAH 4 (SantriQuest), versi 3.
# Disusun dari folder Drive Ahmad (19 Des 2026): VIDEO 1 (3:54), VIDEO 2 (1:20), VIDEO 3 (8:21)
# dan 23 foto bernama. Satuan meter. x = timur (+) / barat (-), z = selatan (+) / utara (-).
# rot (derajat, searah jarum jam dari atas): sisi depan = +z lokal.
#   rot 0 = depan menghadap selatan, 90 = barat, 180 = utara, 270 = timur.
# "sure": nama pasti dari nama file foto Ahmad. "foto"/"src": sumber.

LAYOUT = {
    "title": "Peta NURUL HAYAH 4",
    "game": "SantriQuest",
    "version": 3,
    "status": "dari folder Drive",
    "note": "Nama gedung dari nama foto Ahmad; bentuk dari foto; letak dan urutan dari tiga video. Jarak dan arah utara masih perkiraan.",
    "world": {"minX": -95, "maxX": 95, "minZ": -84, "maxZ": 76},
    "spawn": {"x": 0, "z": 66},
    "buildings": [
        {"id": "gerbang", "name": "Gerbang Utama", "type": "gerbang", "sure": True, "src": "Video 1 0:00, Video 3 0:00",
         "x": 0, "z": 74, "w": 9, "d": 1.5, "h": 2.6, "rot": 0, "solid": False,
         "desc": "Gerbang besi hitam bermotif belah ketupat, menghadap Jl. Prabu Siliwangi."},
        {"id": "pos", "name": "Pos Security", "type": "pos", "sure": True, "src": "video Pos Security 26 Des 2026",
         "x": 10, "z": 68, "w": 5, "d": 4.5, "h": 3.2, "rot": 90,
         "desc": "Pos jaga panel bergaris, atas putih dan bawah biru kelabu, beratap seng. Kaca loketnya bertulisan POS SECURITY, pintunya di sisi utara."},
        {"id": "papan", "name": "Papan Nama NURUL HAYAH 4", "type": "papan", "sure": True, "src": "Video 3 0:12",
         "x": 15, "z": 71, "w": 3.2, "d": 0.4, "h": 3, "rot": 0,
         "desc": "Papan hijau berisi SMP, SMA, TPQ dan Madin NURUL HAYAH 4."},
        {"id": "km_masjid", "name": "Kamar Mandi Masjid", "type": "kamarmandi", "kind": "kiri", "sure": True, "src": "video kamar mandi dan tempat wudhu 26 Des 2026",
         "x": 31, "z": 66, "w": 7.6, "d": 9, "h": 3, "rot": 180,
         "desc": "Gedung kamar mandi di sisi timur: empat bilik WC berpintu hitam, tatakan berkeran, dan tong air. Pintunya di sisi timur."},
        {"id": "wudhu", "name": "Tempat Wudhu dan Kamar Mandi", "type": "kamarmandi", "kind": "kanan", "sure": True, "src": "video kamar mandi dan tempat wudhu 26 Des 2026",
         "x": 20.6, "z": 66, "w": 7.6, "d": 9, "h": 3, "rot": 180,
         "desc": "Gedung kembarannya di sisi barat: deretan keran wudhu di bawah tatakan cokelat dan empat bilik WC. Pintunya di sisi barat."},
        {"id": "masjid", "name": "Masjid NURUL HAYAH 4", "type": "masjid", "sure": True, "src": "video masjid 26 Des 2026",
         "x": 39.2, "z": 44, "w": 20, "d": 22.4, "h": 5.2, "rot": 90,
         "desc": "Masjid krem bertiang jingga dengan tiga pintu kaca berteras, roster bintang, atap genteng merah tua, dan kubah kecil di puncak."},
        {"id": "lap_depan", "name": "Lapangan Depan", "type": "lapangan", "sure": False, "src": "Video 1 0:12, Video 3 0:36-1:48",
         "x": -2, "z": 30, "w": 46, "d": 32, "h": 0.1, "rot": 0, "solid": False, "lines": False, "flag": False,
         "desc": "Lapangan rumput luas antara gerbang, masjid dan Gedung Multimedia."},
        {"id": "multimedia", "name": "Gedung Multimedia & Data Center", "type": "multimedia", "sure": True, "src": "foto Data Center 1 dan 2",
         "x": -40, "z": 43, "w": 24, "d": 13, "h": 4.2, "rot": 270,
         "desc": "Gedung krem berlist biru, kanopi datar ditopang dua pasang pipa biru berdasar batik; papan Workshop Keluarga Multimedia."},
        {"id": "robiah", "name": "Marhalah Robiah Adawiyah", "type": "gedung", "sure": True, "group": "putri", "src": "foto Robiah Adawiyah + bagian belakang",
         "x": -56, "z": 12, "w": 32, "d": 9, "h": 4.2, "rot": 180, "floors": 1,
         "style": {"wall": "#f3ead8", "trim": "#c46a52", "roof": "flat", "arch": True, "pillars": True, "backWindows": True},
         "desc": "Asrama Putri 1 lantai memanjang, pilaster merah bata, teras berlengkung; dinding belakang berjendela kecil berkanopi."},
        {"id": "taman_putri", "name": "Halaman Asrama Putri", "type": "lapangan", "sure": False, "src": "Video 2 0:06-0:22",
         "x": -56, "z": -4, "w": 30, "d": 17, "h": 0.1, "rot": 0, "solid": False, "lines": False, "flag": False, "cemara": True,
         "desc": "Halaman rumput dengan pohon cemara di antara dua asrama putri."},
        {"id": "fatimah", "name": "Marhalah Fatimah Az-Zahra", "type": "gedung", "sure": True, "group": "putri", "src": "foto Fatimah Az-Zahra, Video 2 0:30",
         "x": -56, "z": -20, "w": 26, "d": 10, "h": 7.2, "rot": 0, "floors": 2,
         "style": {"wall": "#f3e7d3", "trim": "#b5553a", "roof": "gable", "roofColor": "#7a6a63", "windowArch": True, "porch": True},
         "desc": "Asrama Putri 2 lantai, pilaster dan lengkung jendela merah bata, atap pelana genteng abu-coklat, teras pintu kecil."},
        {"id": "tandon", "name": "Tandon Air", "type": "tandon", "sure": False, "src": "foto Fatimah Az-Zahra",
         "x": -72, "z": -18, "w": 3, "d": 3, "h": 2.4, "rot": 0,
         "desc": "Tandon air biru di samping Fatimah Az-Zahra."},
        {"id": "kedai", "name": "Kedai Santri", "type": "rumah", "sure": True, "src": "foto Kedai Santri, Video 2 0:38",
         "x": -82, "z": -18, "w": 10, "d": 8, "h": 3.4, "rot": 270,
         "style": {"roofColor": "#8a5a42", "trim": "#e0902a", "banner": "KEDAI SANTRI"},
         "desc": "Kedai 1 lantai beratap genteng coklat dengan spanduk Kedai Santri dan pagar seng biru di depannya."},
        {"id": "ghozaly", "name": "Marhalah Al-Ghozaly", "type": "ghozaly", "sure": True, "group": "putra", "src": "video Marhalah Al Ghozaly 26 Des 2026",
         "x": 56, "z": 17, "w": 30, "d": 11, "h": 7.4, "rot": 0,
         "desc": "Asrama Putra 2 lantai bertiang jingga: teras keramik putih, balok bersudut, balkon roster cokelat, dan tangga berpegangan baja."},
        {"id": "gazebo", "name": "Gazebo", "type": "gazebo", "kind": "besar", "sure": True, "src": "video Gazebo 26 Des 2026",
         "x": 33.9, "z": 17, "w": 13, "d": 11, "h": 3.4, "rot": 0, "solid": False,
         "desc": "Atap logam lebar di atas rangka baja putih, di ujung barat Al-Ghozaly: panggung keramik untuk duduk dan lantai semen untuk parkir motor."},
        {"id": "lap_sekolah", "name": "Lapangan Sekolah SMP-SMA", "type": "lapangan", "sure": True, "src": "foto Lapangan Sekolah, Video 3 4:36",
         "x": -14, "z": -32, "w": 30, "d": 22, "h": 0.1, "rot": 0, "solid": False, "lines": False, "flag": False, "mango": True,
         "desc": "Lapangan rumput dengan deretan pohon mangga di depan gedung sekolah."},
        {"id": "lap_upacara", "name": "Lapangan Upacara", "type": "lapangan", "sure": True, "src": "foto Lapangan Upacara",
         "x": 16, "z": -32, "w": 26, "d": 22, "h": 0.1, "rot": 0, "solid": False, "lines": False, "flag": True, "flagAt": [10, 4],
         "desc": "Lapangan upacara SMP-SMA dengan tiang bendera putih tinggi berdasar beton."},
        {"id": "diniyah2", "name": "Ruang Kelas Diniyah 2", "type": "gedung", "sure": True, "src": "foto Ruang Kelas Diniyah 2, Video 3 6:12",
         "x": 40, "z": -36, "w": 22, "d": 9, "h": 4.2, "rot": 90, "floors": 1,
         "style": {"wall": "#f6efdc", "trim": "#e8742a", "roof": "flat", "arch": True, "pillars": True},
         "desc": "Ruang kelas diniyah 1 lantai, pilaster oranye, teras berlengkung, halaman paving."},
        {"id": "sekolah", "name": "Sekolah SMP-SMA & Kantor Guru", "type": "gedung", "sure": True, "src": "foto Kantor Guru SMP-SMA, Video 3 5:00",
         "x": -16, "z": -62, "w": 44, "d": 11, "h": 7.4, "rot": 0, "floors": 2,
         "style": {"wall": "#f6f0e2", "trim": "#b8452f", "roof": "gable", "roofColor": "#b5452f", "arch": True, "balcony": True, "pillars": True},
         "desc": "Gedung 2 lantai memanjang, tiang dan lengkung merah bata, balkon roster, atap genteng merah. Kantor guru di lantai dasar."},
        {"id": "ruang_tamu", "name": "Ruang Tamu NURUL HAYAH 4", "type": "gedung", "sure": True, "src": "foto Ruang Tamu, Video 3 5:24",
         "x": 15, "z": -64, "w": 12, "d": 8, "h": 3.8, "rot": 0, "floors": 1,
         "style": {"wall": "#f6f2e8", "trim": "#e0702a", "roof": "flat", "porch": True, "whiteDoor": True},
         "desc": "Bangunan tamu 1 lantai beratap datar berlist oranye, pintu ganda putih, pohon mangga di depan."},
        {"id": "diniyah1", "name": "Ruang Kelas Diniyah", "type": "gedung", "sure": True, "src": "foto Ruang Kelas Diniyah",
         "x": 40, "z": -68, "w": 22, "d": 9, "h": 4.2, "rot": 0, "floors": 1,
         "style": {"wall": "#f6efdc", "trim": "#e8742a", "roof": "flat", "arch": True, "pillars": True},
         "desc": "Ruang kelas diniyah bertiang oranye dengan papan pengumuman dan pohon mangga."},
        {"id": "hanafi", "name": "Marhalah Al-Hanafi", "type": "gedung", "sure": True, "group": "putra", "src": "foto Al-Hanafi a dan b, Video 1 2:40",
         "x": 78, "z": -46, "w": 34, "d": 11, "h": 7.4, "rot": 90, "floors": 2,
         "style": {"wall": "#ffffff", "trim": "#ff7a1a", "roof": "gable", "roofColor": "#7c6a8a", "arch": True, "balcony": True, "pillars": True},
         "desc": "Asrama Putra 2 lantai yang baru, oranye terang dan putih, atap genteng ungu keabuan, di tepi kebun."},
        {"id": "gudang", "name": "Gudang", "type": "gudang", "sure": True, "src": "foto Gudang, Video 1 2:32",
         "x": 84, "z": -76, "w": 5, "d": 4, "h": 2.6, "rot": 0,
         "desc": "Gudang seng di tepi kebun dan hutan, tanah merah di depannya."},
    ],
    "roads": [
        {"w": 6, "kind": "tanah", "pts": [[0, 84], [0, 60], [-6, 50], [-28, 48]]},
        {"w": 5, "kind": "tanah", "pts": [[0, 60], [5, 54], [7, 47], [7, 30], [4, 12]]},
        {"w": 5, "kind": "tanah", "pts": [[-28, 48], [-28, 12], [24, 12]]},
        {"w": 4, "kind": "paving", "pts": [[24, 12], [28, 5.5], [51, 5.5]]},
        {"w": 4, "kind": "paving", "pts": [[51, 5.5], [51, -21.5], [33, -21.5]]},
        {"w": 3, "kind": "paving", "pts": [[2, 12], [2, -52]]},
        {"w": 5, "kind": "tanah", "pts": [[-28, 12], [-38, 6], [-40, -4]]},
        {"w": 5, "kind": "tanah", "pts": [[-90, 22], [-40, 22], [-28, 30]]},
        {"w": 5, "kind": "tanah", "pts": [[-40, -4], [-36, -30], [-32, -50], [64, -50]]},
        {"w": 5, "kind": "tanah", "pts": [[64, -50], [66, -76], [78, -78]]},
        {"w": 4, "kind": "tanah", "pts": [[51, -21.5], [64, -50]]},
    ],
    "fences": [
        {"h": 2.2, "kind": "tembok", "pts": [[5, 74], [92, 74], [92, -82], [-92, -82], [-92, 74], [-5, 74]]},
        {"h": 2.0, "kind": "seng", "pts": [[-75, -24], [-75, -12]]},
        {"h": 1.9, "kind": "seng", "pts": [[40.6, 61], [40.6, 73.5]]},
    ],
    "plazas": [
        {"x": 33.5, "z": -36, "w": 4, "d": 22, "kind": "paving"},
        {"x": 47, "z": -16, "w": 10, "d": 7, "kind": "paving", "lama": True},  # tapak gazebo lama, tidak dipasang lagi
        {"x": -16, "z": -55, "w": 44, "d": 3, "kind": "paving"},
        {"x": 40, "z": -61.5, "w": 22, "d": 3, "kind": "paving"},
        {"x": 15, "z": -58.5, "w": 12, "d": 3, "kind": "paving"},
    ],
    "banana": [[74, -4], [78, 4], [84, 10], [76, 18], [86, 24], [80, 30], [88, -10],
               [88, -30], [90, -62], [72, -70], [-88, -40], [-86, -6]],
    "forest": [[-92, -84, 92, -76], [86, -84, 92, 74], [-92, -84, -86, 74]],
}

# Keadaan sebelum masjid, kamar mandi, Al-Ghozaly, dan gazebo diperbarui (26 Des 2026), hanya untuk mengacak letak pohon
# yang sama seperti dulu (build.py).
LAMA = {
    "roads": [
        {"w": 6, "pts": [[0, 84], [0, 60], [-6, 50], [-28, 48]]}, {"w": 5, "pts": [[0, 60], [14, 56], [26, 50]]},
        {"w": 5, "pts": [[-28, 48], [-28, 12], [24, 12], [24, 34], [26, 44]]},
        {"w": 4, "pts": [[24, 12], [51, 12]]}, {"w": 4, "pts": [[51, 30], [51, -21.5], [33, -21.5]]},
    ] + LAYOUT["roads"][5:],
    "fences": LAYOUT["fences"][:2],
    "plaza": {"x": 26, "z": 44, "w": 6, "d": 18, "kind": "paving"},
    "gedung": {
        "km_masjid": {"x": 21, "z": 64, "w": 8, "d": 6.5, "rot": 90}, "wudhu": {"x": 31, "z": 64, "w": 9, "d": 6, "rot": 180},
        "ghozaly": {"x": 62, "z": 8, "w": 34, "d": 11, "rot": 90}, "gazebo": {"x": 47, "z": -16, "w": 10, "d": 7, "rot": 90},
        "masjid": {"x": 38, "z": 44, "w": 22, "d": 16, "rot": 90}, "multimedia": {"x": -38, "z": 40, "w": 18, "d": 9, "rot": 270},
    },
}


def _halaman():
    """Halaman masjid dari video 26 Des 2026. u = ke kanan (dilihat dari halaman menghadap pintu depan) dan n = menjauhi masjid,
    dihitung dari tengah masjid. Dinding depan di n = 11,2 dan teras sampai n = 13,1."""
    out, nomor = [], {}

    def taruh(jenis, nama, u, n, w, d, h, putar=0, **lain):
        nomor[jenis] = nomor.get(jenis, 0) + 1
        out.append({"id": "hm_%s_%d" % (jenis, nomor[jenis]), "name": nama, "type": jenis, "x": round(39.2 - n, 2), "z": round(44 + u, 2),
                    "w": w, "d": d, "h": h, "rot": (90 + putar) % 360, "label": False, "sure": True, **lain})

    def tanam(kind, nama, u, n, w, h, putar=0, **lain):
        taruh("tanaman", nama, u, n, w, w, h, putar, kind=kind, **lain)

    lantai = {"solid": False}
    # paving balok di muka, di kanan, dan di kiri masjid, lalu jalan batu berkerikil yang lurus ke pintu
    taruh("pavingblok", "Paving Depan Masjid", 0, 14.4, 27, 6.4, 0.1, **lantai)
    taruh("pavingblok", "Paving Kanan Masjid", 12.7, 0.2, 5.4, 22, 0.1, **lantai)
    taruh("pavingblok", "Paving Kiri Masjid", -12.2, 0.2, 4.4, 22, 0.1, **lantai)
    taruh("pavingblok", "Jalan Paving ke Asrama Putra", -21.9, 14.4, 16.8, 3.6, 0.1, **lantai)
    taruh("jalanbatu", "Jalan Batu Masjid", 0, 23.6, 5.4, 12, 0.1, **lantai)
    # bak tanaman menempel di dinding masjid
    for s, isi in ((1, "bunga"), (-1, "campur")):
        taruh("bak", "Bak Bunga Depan", s * 6.65, 11.95, 6.6, 1, 0.5, kind=isi)
        taruh("bak", "Bak Bunga Samping", s * 10.7, 7.75, 6.4, 0.95, 0.5, 90, kind="bunga" if s < 0 else "campur")
        taruh("bak", "Bak Tanaman Samping", s * 10.7, -5.35, 6.4, 0.95, 0.5, 90, kind="semak")
    # bak dan tanaman di kanan jalan batu
    taruh("bak", "Bak Batu", 4.3, 18.8, 1.7, 1.7, 0.55, kind="tanah")
    tanam("kerucut", "Beringin Kerucut", 4.3, 18.8, 1.5, 3.4)
    taruh("bak", "Bak Batu", 7.4, 19.4, 1.7, 1.7, 0.5, kind="tanah")
    tanam("sikas", "Sikas", 7.4, 19.4, 1.9, 1.7)
    taruh("bak", "Bak Batu", 4.3, 21.5, 1.7, 2.4, 0.5, kind="semak")
    tanam("yucca", "Yucca", 4.3, 21.6, 1.8, 3.6)
    taruh("bak", "Bak Panjang", 3.65, 26.6, 6.6, 1.1, 0.55, 90, kind="semak")
    tanam("andong", "Andong Merah", 3.65, 24.4, 1.3, 1.9)
    tanam("kembangsepatu", "Kembang Sepatu", 4.9, 26, 2.2, 2.4)
    taruh("bak", "Bak Panjang", 6.4, 29.5, 4.4, 1, 0.5, kind="campur")
    tanam("varigata", "Beringin Varigata", 7.6, 23.6, 1.7, 2.7)
    # bak dan tanaman di kiri jalan batu
    taruh("bak", "Bak Batu", -4.2, 18.8, 1.8, 1.8, 0.55, kind="tanah")
    tanam("varigata", "Beringin Varigata", -4.2, 18.8, 1.8, 2.8)
    taruh("bak", "Bak Panjang", -3.65, 25.6, 8.2, 1.1, 0.55, 90, kind="semak")
    tanam("rambat", "Tanaman Rambat", -4.9, 23.2, 2, 1.3)
    tanam("semak", "Semak Hijau", -4.8, 27.6, 1.6, 1.5)
    tanam("kelapa", "Kelapa Kecil", -7, 20.4, 3.2, 2.9)
    tanam("rindang", "Mangga Bulat", -10.4, 22.4, 4, 3.7)
    # ujung kiri paving: dua bak batu, dan pohon di rumput
    taruh("bak", "Bak Batu", -12.4, 18.2, 2.8, 1.1, 0.5, kind="semak")
    taruh("bak", "Bak Batu", -14.4, 17.4, 1.5, 1.5, 0.5, kind="tanah")
    tanam("sikas", "Sikas", -14.4, 17.4, 1.7, 1.5)
    tanam("rindang", "Mangga Bulat", -16.8, 21.5, 3.6, 3.4)
    # ujung kanan paving: kelapa, semak bunga, papan tegak, dan kursi di dekat dinding
    tanam("kelapa", "Kelapa Kecil", 10.4, 21.6, 2.8, 2.5)
    tanam("kembangsepatu", "Kembang Sepatu", 14.2, 17.2, 2, 2.1)
    taruh("bak", "Bak Batu", 12.2, 18.1, 2.6, 1.1, 0.5, kind="bunga")
    taruh("papantegak", "Papan Tegak", 14.6, 20.2, 0.9, 0.3, 4.6, style={"text": "NURUL HAYAH 4"})
    taruh("kursi", "Kursi", 8.9, 13.2, 0.46, 0.48, 0.9, -25)
    # sisi kanan: meja air minum di dekat pintu samping, tangga, dan semak di depan tempat wudhu
    taruh("mejaair", "Meja Air Minum", 17.2, 2.2, 1.3, 0.6, 0.8, 90)
    taruh("tangga", "Tangga", 11.0, -1.9 - 0.55, 0.6, 0.9, 3.4, 90)
    tanam("tapakdara", "Tapak Dara", 16.1, 3.4, 1.3, 0.9)
    tanam("tapakdara", "Tapak Dara", 16.1, 5, 1.2, 0.8)
    tanam("kembangsepatu", "Kembang Sepatu", 16.4, 7.6, 2, 2.1)
    # sisi kiri dan belakang: tempat sampah, pucuk merah, dan tanaman rambat di dinding belakang
    taruh("tongsampah", "Tempat Sampah", -14.1, 13.2, 0.6, 0.7, 1.05, 180)
    tanam("pucukmerah", "Pucuk Merah", -15.4, 9.5, 1.3, 2.6)
    tanam("pucukmerah", "Pucuk Merah", -15.4, 6, 1.3, 2.4)
    for u in (-8.2, -5.2, 5.4, 8.4):
        tanam("rambat", "Tanaman Rambat", u, -10, 2.4 if abs(u) < 7 else 2, 1.7)
    # sandal di luar Batas Suci: di ujung jalan batu, dan di tepi luar halaman kanan dan kiri
    taruh("sandal", "Sandal", 1.1, 18.2, 2.2, 0.9, 0.1, **lantai)
    taruh("sandal", "Sandal", 15.95, 1, 1.8, 0.9, 0.1, -90, **lantai)
    taruh("sandal", "Sandal", -14.9, 0.6, 1.6, 0.9, 0.1, 90, **lantai)
    return out


def _sekitar():
    """Aset di sekitar gazebo, Marhalah Al-Ghozaly, serta kamar mandi dan tempat wudhu, dari tiga video 26 Des 2026.
    Yang berada di atas teras atau panggung otomatis naik setinggi lantainya."""
    out, nomor = [], {}

    def taruh(jenis, nama, x, z, w, d, h, rot=0, **lain):
        nomor[jenis] = nomor.get(jenis, 0) + 1
        out.append({"id": "gz_%s_%d" % (jenis, nomor[jenis]), "name": nama, "type": jenis, "x": x, "z": z, "w": w, "d": d, "h": h,
                    "rot": rot % 360, "label": False, "sure": True, **lain})

    def tanam(kind, nama, x, z, w, h, rot=0, **lain):
        taruh("tanaman", nama, x, z, w, w, h, rot, kind=kind, **lain)

    lantai = {"solid": False}
    # Al-Ghozaly: paving gelap di depan teras, bak tanaman, pagar roster dan bugenvil di pojok barat daya
    taruh("pavingblok", "Paving Depan Al-Ghozaly", 48.9, 25.4, 44.2, 4.2, 0.1, style={"wall": "#77736f"}, **lantai)
    taruh("bak", "Bak Tanaman Teras", 52.3, 23.15, 6.8, 0.95, 0.4, kind="tanah", style={"wall": "#b7b3ab"})
    tanam("pucukmerah", "Pucuk Merah", 50.6, 23.15, 1.7, 2.6)
    tanam("palemkipas", "Palem Kipas", 53.9, 23.15, 1.9, 1.9)
    taruh("bak", "Bak Tanaman Asrama 1", 69, 23.15, 3.4, 0.95, 0.4, kind="tanah", style={"wall": "#b7b3ab"})
    tanam("semak", "Semak Hijau", 69, 23.15, 1.6, 1)
    taruh("pagarroster", "Pagar Roster", 40.85, 24.2, 2.8, 0.3, 1.3, 90)
    tanam("bugenvil", "Bugenvil", 39.7, 24.4, 2.1, 2.2)
    taruh("tongsampah", "Tempat Sampah", 55.4, 24.1, 0.6, 0.7, 1.05, 0)
    taruh("sandal", "Sandal", 60.4, 23.75, 2.4, 0.8, 0.1, **lantai)
    taruh("sandal", "Sandal", 64.6, 23.75, 2.2, 0.8, 0.1, **lantai)
    taruh("raksepatu", "Rak Sepatu", 66.0, 19.86, 1.3, 0.34, 0.8)
    taruh("raksepatu", "Rak Sepatu", 68.4, 19.86, 1.4, 0.34, 0.8)
    taruh("jemuran", "Jemuran", 67.0, 21.4, 1.7, 0.7, 1.4)
    taruh("jemuran", "Jemuran", 69.4, 21.4, 1.6, 0.7, 1.4)
    for x, z, w in ((60.5, 31.5, 3.4), (65, 34.5, 3.6), (70.5, 30.5, 3.2), (58.5, 37.5, 3.2)):
        tanam("pisang", "Pisang", x, z, w, 3.7, int(x * 37) % 360)
    tanam("semak", "Semak Hijau", 54.2, 30.6, 1.6, 1.1)
    # gazebo: empat motor di lantai semen, gerobak dan rak sepatu di panggung keramik, bambu di belakang dinding
    taruh("motor", "Motor Matic Putih", 28.4, 16.5, 0.75, 1.9, 1.1, 172, kind="matic", style={"wall": "#ffffff", "trim": "#1d1f22"})
    taruh("motor", "Motor Matic Merah", 29.5, 16.6, 0.75, 1.9, 1.1, 175, kind="matic", style={"wall": "#b9141a", "trim": "#1d1f22"})
    taruh("motor", "Motor Bebek Hitam Merah", 30.6, 16.5, 0.75, 1.9, 1.1, 172, kind="bebek", style={"wall": "#17181b", "trim": "#c4161c"})
    taruh("motor", "Motor Bebek Hitam", 31.7, 16.6, 0.75, 1.9, 1.1, 175, kind="bebek", style={"wall": "#141517", "trim": "#2b2e33"})
    taruh("gerobak", "Gerobak Makanan", 38.4, 13.3, 1.5, 0.75, 1.95, 0)
    taruh("raksepatu", "Rak Sepatu", 36.3, 12.35, 1.2, 0.34, 1.1)
    taruh("raksepatu", "Rak Sepatu", 34.8, 12.35, 1.2, 0.34, 1.1)
    tanam("bambu", "Rumpun Bambu", 30.4, 9.9, 3, 6.2)
    tanam("bambu", "Rumpun Bambu", 34.6, 9.8, 3.2, 6.8, 120)
    tanam("bambu", "Rumpun Bambu", 38.4, 10, 2.8, 5.8, 240)
    # Pos Security: paving di sekelilingnya, bak tanaman bata berisi kembang sepatu dan andong, serta lembaran triplek di rumput (id ps_)
    awal = len(out)
    taruh("pavingblok", "Paving Pos Security", 9.2, 66.6, 9.6, 9.4, 0.1, style={"wall": "#8a8580"}, **lantai)
    taruh("bak", "Bak Tanaman Pos Security", 9.6, 62.4, 4.6, 0.9, 0.45, kind="tanah", style={"wall": "#a8644a"})
    tanam("kembangsepatu", "Kembang Sepatu", 8.3, 62.4, 1.6, 1.7)
    tanam("andong", "Andong Ungu", 9.8, 62.4, 1, 1.5)
    tanam("kembangsepatu", "Kembang Sepatu", 11.2, 62.4, 1.5, 1.5, 90)
    for i, b in enumerate(out[awal:]):
        nomor[b["type"]] -= 1
        b["id"] = "ps_%s_%d" % (b["type"], i + 1)
    # kamar mandi: jalan paving ke kedua pintu, semak bunga di muka gedung, dan toren merah di belakang di antara keduanya
    taruh("pavingblok", "Paving Kamar Mandi", 21.4, 58.9, 13.4, 2.2, 0.1, **lantai)
    taruh("pavingblok", "Jalan Paving Tempat Wudhu", 15.6, 63.6, 1.9, 7.2, 0.1, **lantai)
    taruh("pavingblok", "Jalan Paving Kamar Mandi", 37.1, 64.4, 2.6, 10, 0.1, **lantai)
    taruh("toren", "Toren Air", 25.8, 69.6, 1.8, 1.8, 2.9)
    tanam("tapakdara", "Tapak Dara", 18.2, 60.6, 1.2, 0.9)
    tanam("kembangsepatu", "Kembang Sepatu", 20.4, 60.6, 1.7, 1.7)
    tanam("semak", "Semak Hijau", 22.5, 60.6, 1.4, 1)
    tanam("tapakdara", "Tapak Dara", 28.7, 60.7, 1.3, 0.9)
    tanam("lidahmertua", "Lidah Mertua", 25.8, 61.2, 1, 0.95)
    taruh("kursi", "Kursi", 38.3, 60.9, 0.46, 0.48, 0.9, 150)
    taruh("sandal", "Sandal", 15.6, 61.4, 1.3, 0.8, 0.1, **lantai)
    return out


LAYOUT["halaman"] = _halaman() + _sekitar()
