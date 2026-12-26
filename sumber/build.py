"""Bangun peta NURUL HAYAH 4: layout.json, denah PNG, dan HTML 3D satu file.

Pemakaian: python3 build.py <folder_output> <path_three.min.js>
"""
import json, math, random, sys, os, copy
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout_src import LAYOUT, LAMA

OUT = sys.argv[1]
THREE = sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)

L = copy.deepcopy(LAYOUT)
L["streets"] = [{"w": 8, "name": "Jl. Prabu Siliwangi", "pts": [[-130, 82], [130, 82]]}]
for i, b in enumerate(L["buildings"]):
    b["no"] = i + 1


# ---------- geometri bantu ----------
def parts_world(b):
    """Daftar persegi (cx, cz, w, d, rot) dalam koordinat dunia."""
    rot = math.radians(b.get("rot", 0))
    c, s = math.cos(rot), math.sin(rot)
    out = []
    for p in b.get("parts") or [{"dx": 0, "dz": 0, "w": b["w"], "d": b["d"]}]:
        # rot searah jarum jam dilihat dari atas: x' = x c - z s ; z' = x s + z c
        wx = b["x"] + p["dx"] * c - p["dz"] * s
        wz = b["z"] + p["dx"] * s + p["dz"] * c
        out.append((wx, wz, p["w"], p["d"], rot))
    return out


def rect_corners(cx, cz, w, d, rot):
    c, s = math.cos(rot), math.sin(rot)
    pts = []
    for lx, lz in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)):
        pts.append((cx + lx * c - lz * s, cz + lx * s + lz * c))
    return pts


def dist_point_rect(x, z, cx, cz, w, d, rot):
    c, s = math.cos(-rot), math.sin(-rot)
    lx = (x - cx) * c - (z - cz) * s
    lz = (x - cx) * s + (z - cz) * c
    dx = max(abs(lx) - w / 2, 0)
    dz = max(abs(lz) - d / 2, 0)
    return math.hypot(dx, dz)


def dist_point_seg(px, pz, a, b):
    ax, az = a
    bx, bz = b
    vx, vz = bx - ax, bz - az
    l2 = vx * vx + vz * vz or 1e-9
    t = max(0, min(1, ((px - ax) * vx + (pz - az) * vz) / l2))
    return math.hypot(px - (ax + t * vx), pz - (az + t * vz))


# ---------- pohon (posisi tetap, dipakai 2D dan 3D) ----------
def gen_trees():
    rnd = random.Random(44)
    W = L["world"]
    rects = []
    flags = []
    for b in L["buildings"]:
        if b["type"] in ("area",):
            continue
        if b["type"] == "lampu":
            continue
        if b["type"] == "lapangan":
            if b.get("flag"):
                fa = b.get("flagAt", [0, 0])
                flags.append((b["x"] + fa[0], b["z"] + fa[1]))
            continue
        rects += parts_world(b)
    for p in L.get("plazas", []):
        rects.append((p["x"], p["z"], p["w"], p["d"], 0))
    segs = []
    for r in L["roads"] + L["streets"]:
        for i in range(len(r["pts"]) - 1):
            segs.append((r["pts"][i], r["pts"][i + 1], r["w"] / 2))
    fsegs = []
    for f in L["fences"]:
        for i in range(len(f["pts"]) - 1):
            fsegs.append((f["pts"][i], f["pts"][i + 1]))
    trees = []

    def ok(x, z, inside):
        for (cx, cz, w, d, rot) in rects:
            if dist_point_rect(x, z, cx, cz, w, d, rot) < 3.2:
                return False
        for a, b, hw in segs:
            if dist_point_seg(x, z, a, b) < hw + 2.2:
                return False
        for a, b in fsegs:
            if dist_point_seg(x, z, a, b) < 2.0:
                return False
        for t in trees:
            if math.hypot(t[0] - x, t[1] - z) < 5.0:
                return False
        for fx, fz in flags:
            if math.hypot(fx - x, fz - z) < 5:
                return False
        for bx, bz in L.get("banana", []):
            if math.hypot(bx - x, bz - z) < 4:
                return False
        return True

    # di dalam pondok
    tries = 0
    while len(trees) < 95 and tries < 8000:
        tries += 1
        x = rnd.uniform(W["minX"] + 4, W["maxX"] - 4)
        z = rnd.uniform(W["minZ"] + 4, W["maxZ"] - 4)
        if ok(x, z, True):
            trees.append([round(x, 1), round(z, 1), round(rnd.uniform(0.8, 1.35), 2), rnd.choice([0, 0, 1])])
    # di luar tembok (kebun, perbukitan)
    tries = 0
    while len(trees) < 285 and tries < 20000:
        tries += 1
        x = rnd.uniform(-150, 150)
        z = rnd.uniform(-130, 120)
        if W["minX"] - 2 < x < W["maxX"] + 2 and W["minZ"] - 2 < z < W["maxZ"] + 2:
            continue
        if ok(x, z, False):
            trees.append([round(x, 1), round(z, 1), round(rnd.uniform(0.9, 1.6), 2), rnd.choice([0, 1, 2])])
    return trees


# Letak pohon diacak dengan tapak lama gedung-gedung yang sudah diperbarui dari video, beserta jalan dan pagar lamanya, supaya
# pohon lain tidak ikut berpindah; pohon yang tertimpa bangunan atau aset yang baru lalu dibuang.
_gedung = {b["id"]: b for b in L["buildings"]}
_baru = {k: {a: _gedung[k][a] for a in ("x", "z", "w", "d", "rot")} for k in LAMA["gedung"]}
_garis = {k: L[k] for k in ("roads", "fences")}
for _k, _v in LAMA["gedung"].items():
    _gedung[_k].update(_v)
L["roads"], L["fences"] = copy.deepcopy(LAMA["roads"]), copy.deepcopy(LAMA["fences"])
L["plazas"].insert(0, LAMA["plaza"])
L["trees"] = gen_trees()
L["plazas"].pop(0)
L.update(_garis)
for _k, _v in _baru.items():
    _gedung[_k].update(_v)


def _tertimpa(x, z):
    """Pohon acak yang jatuh di gedung baru, paving, jalan batu, bak tanaman, atau tanaman halaman."""
    return any(dist_point_rect(x, z, b["x"], b["z"], b["w"], b["d"], math.radians(b["rot"])) < (1.2 if b.get("solid") is False and b["type"] != "gazebo" else 2.6)
               for b in [_gedung[k] for k in _baru] + L["halaman"]) or any(
        dist_point_seg(x, z, r["pts"][i], r["pts"][i + 1]) < r["w"] / 2 + 1 for r in L["roads"] for i in range(len(r["pts"]) - 1))


L["trees"] = [t for t in L["trees"] if not _tertimpa(t[0], t[1])]

# ---------- ubah ke format versi 4 (semua aset bisa diedit) ----------
MAPCOL0 = {
    "gerbang": "#2B2B2B", "pos": "#3B4A8A", "papan": "#1F7A3A", "km_masjid": "#F2A79C", "wudhu": "#F2A79C",
    "masjid": "#F4D35E", "lap_depan": "#7CC466", "multimedia": "#7FB3D5", "robiah": "#F4B6C8",
    "taman_putri": "#8CCB70", "fatimah": "#F4B6C8", "tandon": "#2F6FD1", "kedai": "#C9A27A",
    "ghozaly": "#9FC5E8", "gazebo": "#E6E6E6", "lap_sekolah": "#6DBB5A", "lap_upacara": "#6DBB5A",
    "diniyah2": "#F0B37A", "sekolah": "#E8917A", "ruang_tamu": "#F5E6C8", "diniyah1": "#F0B37A",
    "hanafi": "#9FC5E8", "gudang": "#CCCCCC",
}
L["version"] = 4
for b in L["buildings"]:
    if b["id"] in MAPCOL0:
        b["mapColor"] = MAPCOL0[b["id"]]
for i, p in enumerate(L.pop("plazas", [])):
    if p.get("lama"):
        continue
    L["buildings"].append({"id": "area_%d" % (i + 1), "name": "Halaman Tanah" if p["kind"] == "tanah" else "Halaman Paving",
                           "type": "area", "kind": p["kind"], "x": p["x"], "z": p["z"], "w": p["w"], "d": p["d"],
                           "h": 0.1, "rot": 0, "solid": False, "label": False, "sure": True})
for i, (x, z) in enumerate([(-4.6, 58), (4.6, 58), (-4.6, 70), (4.6, 70)]):
    L["buildings"].append({"id": "lampu_%d" % i, "name": "Lampu Taman", "type": "lampu", "x": x, "z": z,
                           "w": 0.6, "d": 0.6, "h": 4, "rot": 0, "label": False, "sure": True})
L["buildings"] += L.pop("halaman")
for x, z in L.pop("banana", []):
    L["trees"].append([x, z, 1, 3])
for s in L.pop("streets", []):
    L["roads"].insert(0, {"name": s["name"], "kind": "aspal", "w": s["w"], "pts": s["pts"]})
L.pop("forest", None)

with open(os.path.join(OUT, "SantriQuest - NURUL HAYAH 4 - Tata Letak.json"), "w") as f:
    json.dump(L, f, ensure_ascii=False, indent=1)


# ---------- denah PNG ----------
MAPCOL = {
    "gerbang": "#2B2B2B", "pos": "#3B4A8A", "papan": "#1F7A3A", "km_masjid": "#F2A79C", "wudhu": "#F2A79C",
    "masjid": "#F4D35E", "lap_depan": "#7CC466", "multimedia": "#7FB3D5", "robiah": "#F4B6C8",
    "taman_putri": "#8CCB70", "fatimah": "#F4B6C8", "tandon": "#2F6FD1", "kedai": "#C9A27A",
    "ghozaly": "#9FC5E8", "gazebo": "#E6E6E6", "lap_sekolah": "#6DBB5A", "lap_upacara": "#6DBB5A",
    "diniyah2": "#F0B37A", "sekolah": "#E8917A", "ruang_tamu": "#F5E6C8", "diniyah1": "#F0B37A",
    "hanafi": "#9FC5E8", "gudang": "#CCCCCC",
}


def render_png(path):
    S = 12  # px per meter
    vminX, vmaxX, vminZ, vmaxZ = -100, 100, -86, 88
    mapW, mapH = int((vmaxX - vminX) * S), int((vmaxZ - vminZ) * S)
    top, side = 230, 760
    img = Image.new("RGB", (mapW + side + 60, mapH + top + 50), "#FBF8F0")
    dr = ImageDraw.Draw(img)
    # Huruf Inter bila terpasang; kalau tidak, DejaVu atau huruf bawaan Pillow, supaya build jalan di komputer mana pun.
    def font(names):
        def make(sz):
            for path in names:
                try:
                    return ImageFont.truetype(path, sz)
                except OSError:
                    pass
            try:
                return ImageFont.load_default(sz)
            except TypeError:  # Pillow lama: huruf bawaan tanpa ukuran
                return ImageFont.load_default()
        return make

    fdir = "/usr/share/fonts/opentype/inter/"
    fB = font([fdir + "Inter-Bold.otf", "Inter-Bold.otf", "DejaVuSans-Bold.ttf", "arialbd.ttf"])
    fR = font([fdir + "Inter-Regular.otf", "Inter-Regular.otf", "DejaVuSans.ttf", "arial.ttf"])
    fM = font([fdir + "Inter-SemiBold.otf", "Inter-SemiBold.otf", "DejaVuSans-Bold.ttf", "arialbd.ttf"])
    ox, oy = 30, top

    def P(x, z):
        return (ox + (x - vminX) * S, oy + (z - vminZ) * S)

    dr.rectangle([ox, oy, ox + mapW, oy + mapH], fill="#C9DEAA")
    W = L["world"]
    dr.rectangle([*P(W["minX"], W["minZ"]), *P(W["maxX"], W["maxZ"])], fill="#DDE9C6")
    for r in L["roads"]:
        if r.get("kind") == "aspal":
            dr.line([P(*p) for p in r["pts"]], fill="#8E8E8E", width=int(r["w"] * S))
    AREA = {"tanah": "#C4A884", "paving": "#C9C3B8", "rumput": "#8CC46E", "aspal": "#8E8E8E", "keramik": "#E6E1D6", "pasir": "#E3D3A6"}
    for b in L["buildings"]:
        if b["type"] in ("area", "jalanbatu", "pavingblok"):
            for (cx, cz, w, d, rot) in parts_world(b):
                dr.polygon([P(*c) for c in rect_corners(cx, cz, w, d, rot)], fill=b.get("mapColor") or AREA.get(b.get("kind"), "#C9C3B8"))
    # lapangan / halaman dulu (di bawah jalan)
    for b in L["buildings"]:
        if b["type"] != "lapangan":
            continue
        for (cx, cz, w, d, rot) in parts_world(b):
            dr.polygon([P(*c) for c in rect_corners(cx, cz, w, d, rot)], fill=MAPCOL.get(b["id"], "#6DBB5A"))
    for kind, col in (("tanah", "#C4A884"), ("paving", "#B9B2A6")):
        for r in L["roads"]:
            if r.get("kind") == "aspal" or (r.get("kind", "tanah") == "paving") != (kind == "paving"):
                continue
            pts = [P(*p) for p in r["pts"]]
            wpx = int(r["w"] * S)
            dr.line(pts, fill=col, width=wpx, joint="curve")
            for p in pts:
                rr = wpx / 2
                dr.ellipse([p[0] - rr, p[1] - rr, p[0] + rr, p[1] + rr], fill=col)
    for t in L["trees"]:
        x, z, sc, kind = t
        if not (vminX < x < vmaxX and vminZ < z < vmaxZ):
            continue
        cx, cy = P(x, z)
        if kind == 3:
            for k in range(6):
                a = k / 6 * math.tau
                dr.line([cx, cy, cx + math.cos(a) * 22, cy + math.sin(a) * 22], fill="#7DBA48", width=7)
            continue
        r = 1.7 * sc * S
        dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#5E9E4A" if kind != 1 else "#4C8A3E", outline="#3E7032")
    for bx, bz in []:
        cx, cy = P(bx, bz)
        for k in range(6):
            a = k / 6 * math.tau
            dr.line([cx, cy, cx + math.cos(a) * 22, cy + math.sin(a) * 22], fill="#7DBA48", width=7)
    for b in L["buildings"]:
        if b["type"] == "lapangan":
            if b.get("flag"):
                fa = b.get("flagAt", [0, 0])
                fx, fy = P(b["x"] + fa[0], b["z"] + fa[1])
                dr.rectangle([fx - 9, fy - 9, fx + 9, fy + 9], fill="#9AA3AD", outline="#444444", width=2)
                dr.rectangle([fx + 4, fy - 30, fx + 30, fy - 20], fill="#D62828")
                dr.rectangle([fx + 4, fy - 20, fx + 30, fy - 10], fill="#FFFFFF", outline="#999999")
                dr.line([fx, fy, fx, fy - 32], fill="#333333", width=3)
            continue
        if b["type"] in ("jalanbatu", "pavingblok"):
            for (cx, cz, w, d, rot) in parts_world(b):
                dr.polygon([P(*c) for c in rect_corners(cx, cz, w, d, rot)], fill={"jalanbatu": "#9C988F", "pavingblok": "#B3ABA2"}[b["type"]])
            continue
        if b["type"] == "sandal":
            continue
        if b["type"] == "tanaman":
            tx, ty = P(b["x"], b["z"])
            rr = b["w"] / 2 * S
            dr.ellipse([tx - rr, ty - rr, tx + rr, ty + rr], fill="#3F8A3A", outline="#2C5E25")
            continue
        for (cx, cz, w, d, rot) in parts_world(b):
            poly = [P(*c) for c in rect_corners(cx, cz, w, d, rot)]
            if b["type"] == "bak":
                dr.polygon(poly, fill="#7FA36A", outline="#77777A", width=3)
                continue
            if b["type"] == "gerbang":
                dr.line([poly[0], poly[1]], fill="#1E1E1E", width=8)
                continue
            if b["type"] == "taman":
                dr.polygon(poly, fill="#8CC46E", outline="#B5704B", width=5)
                n = max(2, round(w / 5))
                for i in range(n):
                    x = cx - w / 2 + 2.5 + i * (w - 5) / max(1, n - 1)
                    z = cz + (1 if i % 2 else -1) * d * 0.2
                    tx, ty = P(x, z)
                    dr.ellipse([tx - 22, ty - 22, tx + 22, ty + 22], fill="#3F7F35", outline="#2C5E25")
                continue
            if b["type"] == "proyek":
                dr.polygon(poly, fill="#E4ECF7", outline="#2F6FD1", width=6)
                continue
            sh = [(px + 6, py + 6) for px, py in poly]
            dr.polygon(sh, fill="#B3BC9F")
            dr.polygon(poly, fill=MAPCOL.get(b["id"], "#EED9B5"), outline="#4A4A4A", width=3)
            st = b.get("style", {})
            if st.get("pillars"):
                # tandai sisi depan (teras) dengan garis tebal oranye
                c = rect_corners(cx, cz, w, d + 4.8, rot)
                dr.line([P(*c[2]), P(*c[3])], fill="#E0702A", width=5)
    for f in L["fences"]:
        pts = [P(*p) for p in f["pts"]]
        dr.line(pts, fill="#2F6FD1" if f["kind"] == "seng" else "#8A8A82", width=6)
    # nomor + nama
    for b in L["buildings"]:
        if b.get("label") is False or not b.get("no"):
            continue
        x, z = b["x"], b["z"]
        if b["type"] == "gerbang":
            z += 5
        if b["type"] == "lapangan" and b.get("flag"):
            z += 8
        cx, cy = P(x, z)
        num = str(b["no"])
        rr = 19
        dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill="#0E7A4F" if b.get("sure") else "#555555", outline="#FFFFFF", width=3)
        tw = dr.textlength(num, font=fB(22))
        dr.text((cx - tw / 2, cy - 13), num, font=fB(22), fill="#FFFFFF")
        area = b["w"] * b["d"]
        if area < 70 and b["type"] not in ("gerbang",):
            continue
        name = b["name"]
        font = fB(19)
        maxw = max(150, min(b["w"], b["d"]) * S * 1.6) if b["type"] != "lapangan" else 360
        words, lines, cur = name.split(" "), [], ""
        for wd in words:
            t = (cur + " " + wd).strip()
            if dr.textlength(t, font=font) > maxw and cur:
                lines.append(cur)
                cur = wd
            else:
                cur = t
        lines.append(cur)
        y0 = cy + rr + 4
        for i, ln in enumerate(lines):
            tw = dr.textlength(ln, font=font)
            dr.text((cx - tw / 2, y0 + i * 24), ln, font=font, fill="#1B1B1B", stroke_width=4, stroke_fill="#FFFFFF")
    sx, sy = P(-60, 82)
    dr.text((sx, sy - 13), "Jl. Prabu Siliwangi", font=fM(22), fill="#FFFFFF")
    # potong di luar bingkai peta
    bg = "#FBF8F0"
    dr.rectangle([0, oy, ox - 1, img.height], fill=bg)
    dr.rectangle([ox + mapW + 1, oy, img.width, img.height], fill=bg)
    dr.rectangle([0, oy + mapH + 1, img.width, img.height], fill=bg)
    dr.rectangle([ox, oy, ox + mapW, oy + mapH], outline="#555555", width=3)
    # judul
    dr.rectangle([0, 0, img.width, top - 30], fill="#0E7A4F")
    dr.text((40, 30), "DENAH PETA NURUL HAYAH 4", font=fB(64), fill="#FFFFFF")
    dr.text((40, 112), "SantriQuest  ·  Pondok Pesantren NURUL HAYAH 4, Cigedang, Luragung, Kuningan", font=fM(30), fill="#F5B301")
    dr.text((40, 154), "Nama dari foto Ahmad, bentuk dari foto, letak dari 3 video keliling pondok. Jarak dan arah utara masih perkiraan.", font=fR(25), fill="#E8F3EC")
    # panel
    px0 = ox + mapW + 30
    y = top
    dr.text((px0, y), "Bangunan dan tempat", font=fB(30), fill="#1B1B1B")
    y += 46
    for b in L["buildings"]:
        if b.get("label") is False or not b.get("no"):
            continue
        col = "#0E7A4F" if b.get("sure") else "#555555"
        dr.ellipse([px0, y, px0 + 28, y + 28], fill=col)
        num = str(b["no"])
        tw = dr.textlength(num, font=fB(16))
        dr.text((px0 + 14 - tw / 2, y + 4), num, font=fB(16), fill="#FFFFFF")
        dr.text((px0 + 38, y + 1), b["name"], font=fR(21), fill="#222222")
        src = str(b.get("src", "")).split(",")[0]
        dr.text((px0 + 470, y + 3), src[:30], font=fR(17), fill="#777777")
        y += 34
    y += 10
    dr.ellipse([px0, y, px0 + 22, y + 22], fill="#0E7A4F")
    dr.text((px0 + 32, y - 1), "nama pasti", font=fR(20), fill="#333")
    dr.ellipse([px0 + 190, y, px0 + 212, y + 22], fill="#555555")
    dr.text((px0 + 222, y - 1), "nama belum pasti", font=fR(20), fill="#333")
    dr.text((px0 + 470, y - 1), "abu-abu kecil = sumber", font=fR(18), fill="#777")
    y += 46
    dr.text((px0, y), "Keterangan", font=fB(26), fill="#1B1B1B")
    y += 38
    items = [("Jalan tanah", "#C4A884"), ("Jalan / halaman paving", "#B9B2A6"), ("Rumput / lapangan", "#6DBB5A"),
             ("Asrama putri", "#F4B6C8"), ("Asrama putra", "#9FC5E8"), ("Multimedia & Data Center", "#7FB3D5")]
    for i, (name, c) in enumerate(items):
        xx = px0 + (i % 2) * 360
        yy = y + (i // 2) * 36
        dr.rectangle([xx, yy, xx + 34, yy + 26], fill=c, outline="#4A4A4A", width=2)
        dr.text((xx + 44, yy), name, font=fR(20), fill="#222")
    y += 3 * 36 + 6
    dr.line([px0, y + 13, px0 + 34, y + 13], fill="#E0702A", width=5)
    dr.text((px0 + 44, y), "Sisi depan bertiang (teras)", font=fR(20), fill="#222")
    dr.line([px0 + 360, y + 13, px0 + 394, y + 13], fill="#8A8A82", width=6)
    dr.text((px0 + 404, y), "Tembok", font=fR(20), fill="#222")
    dr.line([px0 + 500, y + 13, px0 + 534, y + 13], fill="#2F6FD1", width=6)
    dr.text((px0 + 544, y), "Seng biru", font=fR(20), fill="#222")
    y += 52
    cx, cy = px0 + 70, y + 70
    dr.ellipse([cx - 56, cy - 56, cx + 56, cy + 56], outline="#333333", width=3)
    dr.polygon([(cx, cy - 50), (cx - 14, cy + 6), (cx + 14, cy + 6)], fill="#D62828")
    dr.polygon([(cx, cy + 50), (cx - 14, cy - 6), (cx + 14, cy - 6)], fill="#999999")
    dr.text((cx - 10, cy - 92), "U", font=fB(28), fill="#D62828")
    dr.text((px0 + 150, y + 30), "Arah utara perkiraan", font=fR(20), fill="#333")
    dr.text((px0 + 150, y + 70), "Skala", font=fB(22), fill="#1B1B1B")
    for i in range(4):
        dr.rectangle([px0 + 150 + i * 10 * S, y + 102, px0 + 150 + (i + 1) * 10 * S, y + 116],
                     fill="#333333" if i % 2 == 0 else "#FFFFFF", outline="#333333")
    dr.text((px0 + 150 + 40 * S + 10, y + 96), "40 m", font=fR(20), fill="#333")
    img.save(path, optimize=True)
    return img.size


size = render_png(os.path.join(OUT, "SantriQuest - NURUL HAYAH 4 - Denah 2D.png"))
print("PNG", size)

# ---------- HTML satu file ----------
tpl = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()
three = open(THREE, encoding="utf-8").read()
karakter = "".join(open(os.path.join(HERE, n), encoding="utf-8").read() for n in ("karakter.js", "tokoh.js", "bentuk.js", "ghozaly.js", "pos.js", "ruangan.js", "aset.js", "kompleks.js"))
html = tpl.replace("/*__THREE__*/", three).replace("/*__KARAKTER__*/", karakter).replace("/*__LAYOUT__*/", json.dumps(L, ensure_ascii=False).replace("<", "\\u003c"))
outhtml = os.path.join(OUT, "SantriQuest - NURUL HAYAH 4.html")
# index.html (dipakai website, server game, dan APK) selalu sama persis dengan file bernama lengkap.
for path in (outhtml, os.path.join(OUT, "index.html")):
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
print("HTML", os.path.getsize(outhtml))
