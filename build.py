"""Bangun dashboard Pantau Damkar (index.html + embedded.js) dari file Excel.

Pakai:  python build.py
Hasil:  index.html dan embedded.js (siap diunggah ke GitHub Pages)

Hanya kolom yang dipakai grafik yang dimasukkan ke dashboard. Kolom pribadi
(pelapor, alamat detail, anggota, dll) TIDAK pernah dibaca ke hasil.
"""
import json
import os
import re
import sys
from datetime import datetime

import pandas as pd

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "data")

# Folder master data (privat). Salinan cloud: Google Drive akun bojonegorodamkar,
# folder "Pantau Damkar - master data (PRIVAT)". Kalau build dijalankan di tempat lain
# (mis. sesi cloud), unduh isi folder itu lalu set PANTAU_MASTER=<folder unduhan>.
_DRIVE = r"G:\My Drive\Pantau Damkar - master data (PRIVAT)"   # Google Drive for Desktop (sinkron otomatis)
MASTER = os.environ.get("PANTAU_MASTER") or (_DRIVE if os.path.isdir(_DRIVE) else r"E:\python project\sumber data inti")

# Kebakaran dibaca langsung dari folder "sumber data inti" (data bersih, 9 Des 2026).
F_KEBAKARAN = os.path.join(MASTER, r"DATA-KEBAKARAN_FINAL_2018-2026.xlsx")
# Penyelamatan dibaca langsung dari Excel pusat (sheet "Kejadian").
# Kalau namanya berganti (mis. v3), ubah dua baris ini.
P_PENYELAMATAN = os.path.join(MASTER, r"Penyelamatan_2019-2026_v2.xlsx")
SHEET_PENYELAMATAN = "Kejadian"
F_INSPEKSI = os.path.join(MASTER, r"Inspeksi_2019-2026_v4.xlsx")
F_PEMBERDAYAAN = os.path.join(MASTER, r"Pemberdayaan_2022-2026_v2.xlsx")
# ODOD: ekspor SADAM (satu-satunya sumber), satu sheet per tahun. Kolom Petugas/Deskripsi/Lokasi/Gambar TIDAK dibaca.
F_ODOD = os.path.join(MASTER, r"ODOD_SADAM_2023-2026.xlsx")
F_HYDRANT = os.path.join(MASTER, r"Hydrant_2021-2026.xlsx")
F_POS = os.path.join(MASTER, r"Pos_Damkar_koordinat.csv")
# Redkar: hanya kecamatan, desa, tahun yang dibaca (nama relawan TIDAK).
F_REDKAR = os.path.join(MASTER, r"Redkar_2022-2025.xlsx")
# Nama pos baku (urutan tetap). Isian kolom "Pos" di Excel kebakaran dicocokkan ke sini.
POS = ["Kota", "Baureno", "Padangan", "Kedungadem", "Sekar", "Ngambon", "Temayang", "Ngraho", "Ngasem", "Sumberrejo"]
POS_KEC = {"Kota": "Bojonegoro"}


def pos_idx(v):
    t = re.sub(r"[^a-z ]", " ", clean(v).lower())
    t = re.sub(r"\b(pos|bantu|mako|damkar)\b", " ", t).split()
    if not t:
        return -1
    w = t[0]
    if w in ("kota", "bojonegoro"):
        return 0
    for i, p in enumerate(POS):
        if w == p.lower() or (w == "sumberejo" and p == "Sumberrejo"):
            return i
    return -1

# Penyelamatan: jenis kegiatan di Excel -> kategori di dashboard
PENYELAMATAN_KAT = {
    "Penanganan Ular": "Ular",
    "Penanganan Tawon": "Tawon",
    "Penanganan Pohon Tumbang": "Pohon Tumbang",
    "Penanganan Hewan Lain2": "Hewan Lain",
    "Penanganan Lain2": "Lain-lain",
    "Penyemprotan BBM/ Material Tumpah": "BBM / Material Tumpah",
    "Pelepasan Cincin": "Pelepasan Cincin",
    "Evakuasi Kecelakaan Lalu Lintas": "Laka Lantas",
    "Penanganan Kucing": "Kucing",
    "Evakuasi korban Tenggelam/ Laka Air": "Evakuasi Korban",
    "Evakuasi Kecelakaan Kerja/Vertical Rescue": "Evakuasi Korban",
    "Penanganan Korban Tersengat Listrik": "Evakuasi Korban",
    "Evakuasi Korban Bunuh Diri": "Evakuasi Korban",
}


def blank(v):
    return v is None or (isinstance(v, float) and pd.isna(v)) or v is pd.NaT or str(v).strip() in ("", "nan", "NaT")


PLAT = re.compile(r"(?:(?i:no\s?pol|no)\.?\s*:?\s*)?(?<![A-Za-z0-9])[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}(?![A-Za-z0-9])")
PLAT_KATA = re.compile(r"(?i:no\s?pol|no)\.?\s*:?\s*(?=\[nopol\])")
NIK = re.compile(r"(?<!\d)\d{16}(?!\d)")
HP = re.compile(r"(?<!\d)(?:\+62|62|0)8\d{8,11}(?!\d)")


def clean(v):
    return "" if blank(v) else " ".join(str(v).split())


def kec_luar(k):
    """Kecamatan di luar Kabupaten Bojonegoro digabung jadi satu: 'Luar kabupaten'."""
    return "Luar kabupaten" if k.lower().startswith("luar kab") else k


def sanitize(text):
    """Buang data pribadi dari teks bebas: plat nomor, NIK, nomor HP."""
    t = PLAT.sub("[nopol]", text)
    t = PLAT_KATA.sub("", t)
    t = NIK.sub("[nik]", t)
    t = HP.sub("[hp]", t)
    return t


def ymd(v):
    if blank(v):
        return 0
    if isinstance(v, (datetime, pd.Timestamp)):
        return v.year * 10000 + v.month * 100 + v.day
    d = pd.to_datetime(str(v), errors="coerce")
    return 0 if pd.isna(d) else d.year * 10000 + d.month * 100 + d.day


def num(v, default=0):
    if blank(v):
        return default
    try:
        f = float(v)
        return int(f) if f == int(f) else f
    except (TypeError, ValueError):
        return default


class Dict:
    """Daftar nilai unik; urutan lama dipertahankan, nilai baru ditambah di belakang."""

    def __init__(self, items):
        self.items = list(items)
        self.idx = {v: i for i, v in enumerate(self.items)}

    def get(self, v, empty=None):
        if v == "" and empty is not None:
            return empty
        if v not in self.idx:
            self.idx[v] = len(self.items)
            self.items.append(v)
        return self.idx[v]


def col(df, prefix):
    for c in df.columns:  # cocok persis huruf besar/kecil dulu
        if str(c).strip().startswith(prefix):
            return c
    for c in df.columns:
        if str(c).strip().lower().startswith(prefix.lower()):
            return c
    raise KeyError("Kolom '%s' tidak ada. Kolom tersedia: %s" % (prefix, list(df.columns)))


def read(name, sheet=0):
    path = os.path.join(DATA, name)
    if not os.path.exists(path):
        sys.exit("File tidak ditemukan: " + path)
    return pd.read_excel(path, sheet_name=sheet)


def build_pemadaman(seed):
    df = read(F_KEBAKARAN, "DATA FINAL")
    kec, desa, obj, peny, giat = (Dict(seed[k]) for k in ("kec", "desa", "obj", "peny", "giat"))
    c = dict(
        th=col(df, "Tahun"), tgl=col(df, "Tanggal"), kec=col(df, "Kecamatan"), desa=col(df, "Desa_Kelurahan"),
        obj=col(df, "kategori"), peny=col(df, "penyebab kebakaran"), giat=col(df, "Giat Kejadian"),
        rugi=col(df, "Jumlah Kerugian"), korban=col(df, "Jumlah Korban"), rt=col(df, "respontime (ya"),
        sel=col(df, "Nilai Aset yang Terselamatkan"), pos=col(df, "Pos"),
        luka=col(df, "Korban Luka"), jiwa=col(df, "Korban Jiwa"), sid=col(df, "id SADAM"),
    )
    rows, korban = [], {}
    for _, r in df.iterrows():
        if blank(r[c["th"]]):
            continue
        rt = clean(r[c["rt"]]).lower()
        rows.append([
            int(r[c["th"]]), ymd(r[c["tgl"]]),
            kec.get(clean(r[c["kec"]]).upper()), desa.get(clean(r[c["desa"]])),
            obj.get(clean(r[c["obj"]])), peny.get(clean(r[c["peny"]])), giat.get(clean(r[c["giat"]])),
            num(r[c["rugi"]]), num(r[c["korban"]]), 1 if rt == "ya" else 2 if rt == "tidak" else 0,
            round(num(r[c["sel"]])), pos_idx(r[c["pos"]]),
            # aturan user 17 Des 2026: korban yang tidak tercatat meninggal = luka
            max(num(r[c["luka"]]), num(r[c["korban"]]) - num(r[c["jiwa"]])), num(r[c["jiwa"]]),
        ])
        # SADAM belum punya isian korban: angka korban tetap dari Excel, dicocokkan lewat id SADAM (dipakai tools/sadam_pull.py).
        if not blank(r[c["sid"]]) and (num(r[c["korban"]]) or num(r[c["luka"]]) or num(r[c["jiwa"]])):
            korban[str(int(num(r[c["sid"]])))] = [num(r[c["korban"]]), num(r[c["luka"]]), num(r[c["jiwa"]])]
    with open(os.path.join(BASE, "tools", "korban_sadam.json"), "w", encoding="utf-8") as f:
        json.dump(korban, f, sort_keys=True)
    return dict(kec=kec.items, desa=desa.items, obj=obj.items, peny=peny.items, giat=giat.items, pos=POS, rows=rows)


def build_penyelamatan(seed):
    kats, kecs, desas, names = (Dict(seed[k]) for k in ("kats", "kecs", "desas", "names"))
    if not os.path.exists(P_PENYELAMATAN):
        sys.exit("File Excel pusat penyelamatan tidak ditemukan: " + P_PENYELAMATAN)
    rows = []
    sh = SHEET_PENYELAMATAN
    for df in [pd.read_excel(P_PENYELAMATAN, sheet_name=sh)]:
        c = dict(desa=col(df, "DESA"), kec=col(df, "kecamatan"), tgl=col(df, "tanggal"),
                 nama=col(df, "nama kegiatan"), jenis=col(df, "jenis kegiatan"))
        for _, r in df.iterrows():
            if blank(r[c["tgl"]]):
                continue
            jenis = clean(r[c["jenis"]])
            if jenis not in PENYELAMATAN_KAT:
                sys.exit("Jenis kegiatan baru di sheet %s: '%s'. Tambahkan ke PENYELAMATAN_KAT di build.py." % (sh, jenis))
            rows.append([
                ymd(r[c["tgl"]]), kats.get(PENYELAMATAN_KAT[jenis]),
                kecs.get(kec_luar(clean(r[c["kec"]])), -1), desas.get(clean(r[c["desa"]]), -1),
                names.get(sanitize(clean(r[c["nama"]]))),
            ])
    rows.sort(key=lambda x: x[0])
    return dict(kats=kats.items, kecs=kecs.items, desas=desas.items, names=names.items, rows=rows)


def build_inspeksi(seed):
    df = read(F_INSPEKSI)
    kats, kecs = Dict(seed["kats"]), Dict(seed["kecs"])
    c = dict(th=col(df, "Tahun"), tgl=col(df, "Tanggal"), kat=col(df, "Kategori"),
             kec=col(df, "Kecamatan"), ket=col(df, "Keterangan"))
    rows = []
    for _, r in df.iterrows():
        if blank(r[c["th"]]):
            continue
        k = clean(r[c["ket"]]).lower()
        rows.append([int(r[c["th"]]), ymd(r[c["tgl"]]), kats.get(clean(r[c["kat"]])),
                     kecs.get(clean(r[c["kec"]]).title() or "Belum diisi"), "",
                     1 if k == "sesuai" else 2 if k == "tidak sesuai" else 0])
    return dict(kats=kats.items, kecs=kecs.items, rows=rows)


def build_pemberdayaan(seed):
    df = read(F_PEMBERDAYAAN, "Pemberdayaan")
    jenis, kel, kec = Dict(seed["jenis"]), Dict(seed["kel"]), Dict(seed["kec"])
    c = dict(th=col(df, "Tahun"), tgl=col(df, "Tanggal"), jenis=col(df, "Jenis Kegiatan"),
             kel=col(df, "Klasifikasi"), kec=col(df, "Kecamatan"), nama=col(df, "Nama Lembaga"),
             p=col(df, "Jumlah Peserta"), l=col(df, "Laki"), w=col(df, "Perempuan"))
    rows = []
    for _, r in df.iterrows():
        if blank(r[c["th"]]):
            continue
        rows.append([int(r[c["th"]]), ymd(r[c["tgl"]]), jenis.get(clean(r[c["jenis"]])),
                     kel.get(clean(r[c["kel"]])), kec.get(clean(r[c["kec"]]).title()),
                     str(r[c["nama"]]).strip() if not blank(r[c["nama"]]) else "", num(r[c["p"]]), num(r[c["l"]], -1), num(r[c["w"]], -1)])
    return dict(jenis=jenis.items, kel=kel.items, kec=kec.items, rows=rows)


def build_odod(seed):
    kec, desa = Dict(seed.get("kec", [])), Dict(seed.get("desa", []))
    x = pd.ExcelFile(F_ODOD)
    rows = []
    for sh in x.sheet_names:
        if not re.fullmatch(r"\d{4}", sh.strip()):
            continue
        df = x.parse(sh)
        c = dict(tgl=col(df, "Tanggal"), kec=col(df, "Kecamatan"), desa=col(df, "Desa"))
        for _, r in df.iterrows():
            t = pd.to_datetime(r[c["tgl"]], dayfirst=True, errors="coerce")
            if pd.isna(t) or blank(r[c["kec"]]) or t > pd.Timestamp.today():  # tanggal di masa depan = salah ketik
                continue
            rows.append([t.year, t.year * 10000 + t.month * 100 + t.day,
                         kec.get(clean(r[c["kec"]]).title()), desa.get(clean(r[c["desa"]]).title())])
    rows.sort(key=lambda r: r[1])
    return dict(kec=kec.items, desa=desa.items, rows=rows)


def build_sarana(seed):
    p = pd.read_csv(F_POS)
    pos = []
    for n in POS:
        m = p[p["pos"].str.strip().str.lower() == n.lower()]
        r = m.iloc[0] if len(m) else None
        pos.append([n, POS_KEC.get(n, n), None if r is None else round(float(r["lat"]), 6),
                    None if r is None else round(float(r["long"]), 6), None if r is None else int(r["aktif_sejak"]),
                    None if r is None or blank(r.get("maps")) else clean(r["maps"]),
                    None if r is None or blank(r.get("petugas")) else int(num(r["petugas"])),
                    None if r is None or blank(r.get("regu")) else int(num(r["regu"])),
                    None if r is None or blank(r.get("per_regu")) else clean(r["per_regu"])])
    h = pd.read_excel(F_HYDRANT)
    norm = lambda s: re.sub(r"\b(hidran|hydrant|depan|jl|raya)\b|[^a-z ]", " ", str(s).lower()).split()
    known = []
    for _, r in h.iterrows():
        if not blank(r["latitude"]):
            known.append((clean(r["kecamatan"]), set(norm(r["lokasi"])), float(r["latitude"]), float(r["longitude"])))
    rows = []
    for _, r in h.iterrows():
        lat, lon = (None, None) if blank(r["latitude"]) else (float(r["latitude"]), float(r["longitude"]))
        if lat is None:  # koordinat tahun ini kosong: ambil dari lokasi sama di tahun lain
            w = set(norm(r["lokasi"])); best = (0, None)
            for k, kw, la, lo in known:
                sc = len(w & kw) / max(1, len(w | kw))
                if k == clean(r["kecamatan"]) and sc > best[0]:
                    best = (sc, (la, lo))
            if best[0] >= 0.5:
                lat, lon = best[1]
        ket = clean(r["keterangan"]).lower()
        rows.append([int(r["tahun"]), clean(r["kecamatan"]), clean(r["lokasi"]),
                     None if lat is None else round(lat, 6), None if lon is None else round(lon, 6),
                     2 if ket == "rusak" else 1 if ket == "tidak rusak" else 0, int(num(r["jumlah"], 1))])
    return dict(pos=pos, rows=rows)


# ---------------- Indeks Siap Siaga ----------------
# Per kecamatan, 0-100. Bobot (22 Des 2026): Pos 30, Redkar 20, Layanan 20, ODOD 15, Sosialisasi 15 (Sumber air 0).
# Layanan = kejadian kebakaran + penyelamatan yang dilayani dalam 12 bulan per desa; makin banyak makin baik
# (tanda warga tahu dan percaya melapor ke damkar). LAYANAN_PENUH kejadian per desa = nilai penuh.
# 22 Des 2026 (opsi A): Pos 30, Layanan 20; Sumber air 0 sampai data sumber air (sungai/embung/sumur) masuk.
BOBOT = dict(redkar=20, odod=15, sos=15, layanan=20, pos=30, air=0)
LAYANAN_PENUH = 5
JANGKAU_KM = 7.5  # Permendagri 62/2008 (dari Kepmen PU 11/KPTS/2000): radius layanan WMK


def _nk(s):
    k = re.sub(r"^(kec|kecamatan)\.?\s+", "", str(s).lower())
    k = re.sub(r"[^a-z]", "", k)
    return {"sumberrejo": "sumberejo"}.get(k, k)


def _nd(s):
    k = re.sub(r"[^a-z]", "", str(s).lower())
    k2 = re.sub(r"^(kelurahan|desa|kel|ds)", "", k)
    k = k2 if len(k2) > 3 else k
    return k.replace("rejo", "rjo").replace("rr", "r")


def build_siaga(out):
    import math
    t = open(os.path.join(BASE, "desa_geo.js"), encoding="utf-8").read()
    G = json.loads(t[t.index("{"):t.rindex("}") + 1])
    lon0, lat1, cs, S = G["proj"]
    desa, cen, nama, dpt = {}, {}, {}, {}
    for key, (x, y) in G["lab"].items():
        kc, d = key.split("|")
        k = _nk(kc); nama[k] = {"Sumberejo": "Sumberrejo"}.get(kc, kc)
        desa.setdefault(k, set()).add(_nd(d)); cen.setdefault(k, []).append((x, y)); dpt.setdefault(k, []).append((x, y))
    cen = {k: (sum(a for a, _ in v) / len(v), sum(b for _, b in v) / len(v)) for k, v in cen.items()}
    km = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1]) / S * 111.32
    O, Pm, Sa, P, Y = out["odod"], out["pemberdayaan"], out["sarana"], out["pemadaman"], out["penyelamatan"]
    rk = pd.read_excel(F_REDKAR, header=None, usecols=[5, 6, 7])
    rk.columns = ["kec", "desa", "th"]
    rk = rk.dropna(subset=["kec", "desa"])
    today = int(pd.Timestamp.today().strftime("%Y%m%d"))
    years = sorted({r[0] for r in O["rows"]})
    # Periode: tahunan (q=0) + triwulan I-IV (q=1..4) yang sudah dimulai.
    # Tiap periode memakai jendela 12 bulan yang berakhir di akhir periode (atau hari ini).
    QS, QE = [101, 401, 701, 1001], [331, 630, 930, 1231]
    per = []
    for y in years:
        per.append((y, 0))
        per += [(y, q) for q in range(1, 5) if y * 10000 + QS[q - 1] <= today]
    rows, tw = [], []
    for y, q in per:
        end = min(y * 10000 + QE[(q or 4) - 1], today); start = end - 10000
        qs = y * 10000 + (QS[q - 1] if q else 101)
        vis = {}
        for r in O["rows"]:
            if start < r[1] <= end and r[2] is not None and r[3] is not None:
                vis.setdefault(_nk(O["kec"][r[2]]), set()).add(_nd(O["desa"][r[3]]))
        sos = {}
        for r in Pm["rows"]:
            if start < r[1] <= end and r[4] is not None:
                k = _nk(Pm["kec"][r[4]]); sos[k] = sos.get(k, 0) + 1
        red = {}
        for a, b, th in zip(rk.kec, rk.desa, rk.th):
            if pd.isna(th) or int(th) <= y:
                red.setdefault(_nk(a), set()).add(_nd(b))
        pos = [(_nk(p[1]), ((p[3] - lon0) * cs * S, (lat1 - p[2]) * S)) for p in Sa["pos"] if p[2] is not None and (not p[4] or p[4] <= y)]
        hy_years = [r[0] for r in Sa["rows"] if r[0] <= y]
        hyy = max(hy_years) if hy_years else None
        hyd = {}
        for r in Sa["rows"]:
            if r[0] == hyy and r[5] != 2:
                k = _nk(r[1]); hyd[k] = hyd.get(k, 0) + r[6]
        kej = {}
        for r in P["rows"]:
            if (r[0] == y) if not q else (r[1] and qs <= r[1] <= end):
                k = _nk(P["kec"][r[2]]); kej[k] = kej.get(k, 0) + 1
        lay = {}
        for r in P["rows"]:
            if start < r[1] <= end and r[2] is not None and r[2] >= 0:
                k = _nk(P["kec"][r[2]]); lay[k] = lay.get(k, 0) + 1
        for r in Y["rows"]:
            if start < r[0] <= end and r[2] is not None and r[2] >= 0:
                k = _nk(Y["kecs"][r[2]]); lay[k] = lay.get(k, 0) + 1
        for k in sorted(desa):
            n = len(desa[k])
            od = len(vis.get(k, set()) & desa[k]); rd = len(red.get(k, set()) & desa[k]); so = sos.get(k, 0)
            dist = min([km(cen[k], c) for _, c in pos] or [99])
            ada = any(pk == k for pk, _ in pos)
            # syarat dilonggarkan 17 Des 2026: ODOD 80% desa dan 0,8 sosialisasi/desa sudah nilai penuh
            s1 = min(100, od / n * 100 / 0.8); s2 = min(100, so / n * 100 / 0.8); s3 = min(100, rd / n * 100)
            # 22 Des 2026: nilai Pos = persen desa yang pusatnya <= 7,5 km dari pos terdekat
            # (Permendagri 62/2008: daerah layanan WMK maks. radius 7,5 km, waktu tanggap 15 menit)
            tj = sum(1 for q in dpt[k] if min([km(q, c) for _, c in pos] or [99]) <= JANGKAU_KM)
            s4 = round(tj / len(dpt[k]) * 100) if dpt[k] else 0
            h = hyd.get(k, 0); s5 = 20 if h == 0 else 60 if h == 1 else 80 if h < 4 else 100
            ly = lay.get(k, 0); s6 = min(100, ly / n / LAYANAN_PENUH * 100)
            iss = (BOBOT["odod"] * s1 + BOBOT["sos"] * s2 + BOBOT["redkar"] * s3 + BOBOT["pos"] * s4 + BOBOT["air"] * s5 + BOBOT["layanan"] * s6) / 100
            (tw if q else rows).append([y * 10 + q if q else y, nama[k], n, round(s1), round(s2), round(s3), s4, s5, round(iss),
                         kej.get(k, 0), od, so, rd, 0 if ada else round(dist, 1), h, round(s6), ly, tj, len(dpt[k])])
    return dict(bobot=BOBOT, penuh=LAYANAN_PENUH, jangkau=JANGKAU_KM, rows=rows, tw=tw)


BUILDERS = dict(pemadaman=build_pemadaman, penyelamatan=build_penyelamatan,
                inspeksi=build_inspeksi, pemberdayaan=build_pemberdayaan,
                odod=build_odod, sarana=build_sarana)


def build_all():
    seed = json.load(open(os.path.join(BASE, "tools", "seed.json"), encoding="utf-8"))
    out = {k: fn(seed.get(k, {})) for k, fn in BUILDERS.items()}
    # Modul yang sudah ditarik dari API SADAM (tools/sadam_pull.py) tidak ditimpa Excel,
    # kecuali dipaksa: set PANTAU_EXCEL=1.
    p = os.path.join(BASE, "embedded.js")
    if os.path.exists(p) and not os.environ.get("PANTAU_EXCEL"):
        s = open(p, encoding="utf-8").read()
        old = json.loads(s[s.index("{"):s.rindex("}") + 1])
        for k, d in old.items():
            if isinstance(d, dict) and d.get("sumber") == "SADAM":
                out[k] = d
                print("%-13s dari SADAM (ditarik %s)" % (k, d.get("ditarik")))
    out["siaga"] = build_siaga(out)
    return out


def main():
    print("Master data:", MASTER)
    out = build_all()
    html = open(os.path.join(BASE, "template.html"), encoding="utf-8").read()
    for k, d in out.items():
        marker = "/*@@DATA:%s@@*/" % k
        if marker not in html:
            sys.exit("Penanda %s tidak ada di template.html" % marker)
        # Data server (window.__LIVE, dari admin) dipakai bila ada; kalau tidak, data bawaan di embedded.js.
        html = html.replace(marker, "const D=(window.__LIVE&&window.__LIVE['%s'])||window.__EMB['%s'];" % (k, k))
        print("%-13s %6d baris" % (k, len(d["rows"])))
    with open(os.path.join(BASE, "embedded.js"), "w", encoding="utf-8") as f:
        f.write("// Data bawaan dashboard (dibuat build.py dari Excel). Cadangan bila server tidak terjangkau.\n")
        f.write("window.__EMB=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
    # Tema soft gradient (soft.css + soft.js) dipakai sebagai tampilan utama sejak 14 Des 2026.
    chart = '<script src="lib/chart.umd.min.js"></script>'
    assert chart in html, "tag Chart.js tidak ditemukan di template"
    html = html.replace(chart, chart + '\n<link rel="stylesheet" href="soft.css">\n<script src="soft.js"></script>', 1)
    # Penanda versi supaya browser tidak memakai JS/CSS lama dari cache setelah terbit.
    ver = datetime.now().strftime("%Y%m%d%H%M")
    for fn in ("config.js", "embedded.js", "entries.js", "kecmap_geo.js", "kecmap.js", "desa_geo.js", "wilayah.js", "icons.js", "soft.css", "soft.js"):
        html = html.replace('"%s"' % fn, '"%s?v=%s"' % (fn, ver))
    with open(os.path.join(BASE, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    print("Selesai -> index.html + embedded.js")


if __name__ == "__main__":
    main()
