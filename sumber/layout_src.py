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
        {"id": "pos", "name": "Pos Security", "type": "pos", "sure": True, "src": "foto Pos Security",
         "x": 10, "z": 68, "w": 5, "d": 4.5, "h": 3.2, "rot": 90,
         "desc": "Pos jaga putih berdinding bawah biru tua, ada bangku di depannya."},
        {"id": "papan", "name": "Papan Nama NURUL HAYAH 4", "type": "papan", "sure": True, "src": "Video 3 0:12",
         "x": 15, "z": 71, "w": 3.2, "d": 0.4, "h": 3, "rot": 0,
         "desc": "Papan hijau berisi SMP, SMA, TPQ dan Madin NURUL HAYAH 4."},
        {"id": "km_masjid", "name": "Kamar Mandi Masjid", "type": "rumah", "sure": True, "src": "foto Kamar Mandi Masjid",
         "x": 21, "z": 64, "w": 8, "d": 6.5, "h": 3.2, "rot": 90,
         "style": {"roofColor": "#d9736e", "trim": "#e0902a", "roster": True},
         "desc": "Dua bangunan kecil beratap genteng merah muda dengan lubang angin roster."},
        {"id": "wudhu", "name": "Tempat Wudhu", "type": "rumah", "sure": True, "src": "foto Tempat Wudhu",
         "x": 31, "z": 64, "w": 9, "d": 6, "h": 3.2, "rot": 180,
         "style": {"roofColor": "#d9736e", "trim": "#e0902a", "open": True},
         "desc": "Tempat wudhu terbuka berlantai keramik dengan keran berderet."},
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
        {"id": "ghozaly", "name": "Marhalah Al-Ghozaly", "type": "gedung", "sure": True, "group": "putra", "src": "foto Al-Ghozaly 1 dan 2, Video 1 0:52-1:32",
         "x": 62, "z": 8, "w": 34, "d": 11, "h": 7.4, "rot": 90, "floors": 2,
         "style": {"wall": "#f6f0e2", "trim": "#e0902a", "roof": "gable", "roofColor": "#8a5a4a", "arch": True, "balcony": True, "pillars": True},
         "desc": "Asrama Putra 2 lantai, tiang oranye, lengkung, balkon roster, tangga di tengah; kebun pisang di sampingnya."},
        {"id": "gazebo", "name": "Gazebo", "type": "gazebo", "sure": True, "src": "foto Gazebo, Video 3 4:12",
         "x": 47, "z": -16, "w": 10, "d": 7, "h": 3, "rot": 90, "solid": False,
         "desc": "Kanopi baja putih berlantai keramik, dipakai untuk duduk dan parkir motor."},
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
        {"w": 4, "kind": "paving", "pts": [[24, 12], [51, 12]]},
        {"w": 4, "kind": "paving", "pts": [[51, 30], [51, -21.5], [33, -21.5]]},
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
    ],
    "plazas": [
        {"x": 33.5, "z": -36, "w": 4, "d": 22, "kind": "paving"},
        {"x": 47, "z": -16, "w": 10, "d": 7, "kind": "paving"},
        {"x": -16, "z": -55, "w": 44, "d": 3, "kind": "paving"},
        {"x": 40, "z": -61.5, "w": 22, "d": 3, "kind": "paving"},
        {"x": 15, "z": -58.5, "w": 12, "d": 3, "kind": "paving"},
    ],
    "banana": [[74, -4], [78, 4], [84, 10], [76, 18], [86, 24], [80, 30], [88, -10],
               [88, -30], [90, -62], [72, -70], [-88, -40], [-86, -6]],
    "forest": [[-92, -84, 92, -76], [86, -84, 92, 74], [-92, -84, -86, 74]],
}

# Keadaan sebelum masjid diperbarui, hanya untuk mengacak letak pohon yang sama seperti dulu (build.py).
LAMA = {
    "roads": [
        {"w": 6, "pts": [[0, 84], [0, 60], [-6, 50], [-28, 48]]}, {"w": 5, "pts": [[0, 60], [14, 56], [26, 50]]},
        {"w": 5, "pts": [[-28, 48], [-28, 12], [24, 12], [24, 34], [26, 44]]},
    ] + LAYOUT["roads"][3:],
    "plaza": {"x": 26, "z": 44, "w": 6, "d": 18, "kind": "paving"},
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
    taruh("mejaair", "Meja Air Minum", 14.6, -2.4, 1.3, 0.6, 0.8, 90)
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
    # sandal di depan ketiga teras
    taruh("sandal", "Sandal", 1.6, 13.95, 2.2, 0.9, 0.1, **lantai)
    taruh("sandal", "Sandal", 13.1, 2, 1.8, 0.9, 0.1, -90, **lantai)
    taruh("sandal", "Sandal", -12.75, 0.6, 1.6, 0.9, 0.1, 90, **lantai)
    return out


LAYOUT["halaman"] = _halaman()
