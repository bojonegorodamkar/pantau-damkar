"""Tarik data SADAM (API) ke dashboard Pantau Damkar: kebakaran, penyelamatan, inspeksi.

Dipakai GitHub Actions (workflow "Tarik data SADAM"). Menulis ulang bagian modul itu di embedded.js
dan penanda versi embedded.js di index.html. Modul lain (ODOD, pemberdayaan, pos, hydrant) tidak disentuh.

Log repo publik: yang dicetak HANYA jumlah baris dan nama kategori baru. Tidak ada nama, alamat, keterangan.
Yang TIDAK diambil: pelapor, alamat, foto, koordinat, kendala, keterangan panjang.

Pakai:  SADAM_TOKEN=... python tools/sadam_pull.py kebakaran penyelamatan inspeksi [--coba]
        --coba = hanya hitung dan bandingkan, tidak menulis file.
"""
import json, os, re, sys, urllib.request
from datetime import datetime, timezone, timedelta

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://sadam.bojonegorokab.go.id/api/v1/"
WIB = timezone(timedelta(hours=7))

POS = ["Kota", "Baureno", "Padangan", "Kedungadem", "Sekar", "Ngambon", "Temayang", "Ngraho", "Ngasem", "Sumberrejo"]
PENYELAMATAN_KAT = {  # sama dengan build.py
    "Penanganan Ular": "Ular", "Penanganan Tawon": "Tawon", "Penanganan Pohon Tumbang": "Pohon Tumbang",
    "Penanganan Hewan Lain2": "Hewan Lain", "Penanganan Lain2": "Lain-lain",
    "Penyemprotan BBM/ Material Tumpah": "BBM / Material Tumpah", "Pelepasan Cincin": "Pelepasan Cincin",
    "Evakuasi Kecelakaan Lalu Lintas": "Laka Lantas", "Penanganan Kucing": "Kucing",
    "Evakuasi korban Tenggelam/ Laka Air": "Evakuasi Korban",
    "Evakuasi Kecelakaan Kerja/Vertical Rescue": "Evakuasi Korban",
    "Penanganan Korban Tersengat Listrik": "Evakuasi Korban", "Evakuasi Korban Bunuh Diri": "Evakuasi Korban",
}

# Id jenis di data SADAM yang tidak ada di daftar /jenis-penyelamatan (dicatat untuk diperbaiki di SADAM, 18 Des 2026).
# Sementara ditebak dari kecocokan dengan data Excel lama: 16, 17 = Tawon; 5 = Hewan Lain; 11 = Evakuasi Korban; lainnya Lain-lain.
JENIS_TANPA_NAMA = {"16": "Tawon", "17": "Tawon", "5": "Hewan Lain", "11": "Evakuasi Korban"}

PLAT = re.compile(r"(?:(?i:no\s?pol|no)\.?\s*:?\s*)?(?<![A-Za-z0-9])[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}(?![A-Za-z0-9])")
PLAT_KATA = re.compile(r"(?i:no\s?pol|no)\.?\s*:?\s*(?=\[nopol\])")
NIK = re.compile(r"(?<!\d)\d{16}(?!\d)")
HP = re.compile(r"(?<!\d)(?:\+62|62|0)8\d{8,11}(?!\d)")
# Keterangan yang berbau laporan WA utuh / data orang: jangan dipakai sebagai judul kegiatan.
PRIBADI = re.compile(r"(?i)nama\s*:|pelapor|usia|identitas|melaporkan|\bumur\b|\bhp\b|telp|kronologi|\d{1,2}[.:]\d{2}\s*wib")


def sanitize(t):
    t = PLAT.sub("[nopol]", t)
    t = PLAT_KATA.sub("", t)
    return HP.sub("[hp]", NIK.sub("[nik]", t))


def clean(v):
    return "" if v is None else " ".join(str(v).split())


def num(v):
    try:
        f = float(v)
        return int(f) if f == int(f) else f
    except (TypeError, ValueError):
        return 0


def ymd(v):
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", str(v or ""))
    return int(m.group(1)) * 10000 + int(m.group(2)) * 100 + int(m.group(3)) if m else 0


def nama(v, *keys):
    """Ambil nama dari kolom relasi (dict) atau teks biasa."""
    if isinstance(v, dict):
        for k in keys:
            if clean(v.get(k)):
                return clean(v.get(k))
        for k, x in v.items():
            if isinstance(x, str) and ("nama" in k or k in keys) and clean(x):
                return clean(x)
        return ""
    return clean(v)


class Daftar:
    """Daftar nilai unik yang memakai ulang urutan & ejaan lama di embedded.js (cocok tanpa peduli huruf besar)."""

    def __init__(self, items, gaya=None):
        self.items = list(items)
        self.gaya = gaya
        self.idx = {self.k(v): i for i, v in enumerate(self.items)}
        self.baru = []

    @staticmethod
    def k(v):
        return re.sub(r"[^a-z0-9]", "", str(v).lower())

    def get(self, v, kosong=None):
        if not v:
            return kosong
        key = self.k(v)
        if key not in self.idx:
            v = v.upper() if self.gaya == "upper" else v.title() if self.gaya == "title" else v
            self.idx[key] = len(self.items)
            self.items.append(v)
            self.baru.append(v)
        return self.idx[key]


def get(ep):
    req = urllib.request.Request(API + ep + "?limit=100000",
                                 headers={"Authorization": "Bearer " + os.environ["SADAM_TOKEN"], "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        j = json.load(r)
    d = j.get("data")
    if not isinstance(d, list):
        raise SystemExit(f"{ep}: format jawaban API tidak dikenal")
    tot = (j.get("meta") or {}).get("total")
    if tot is not None and tot != len(d):
        raise SystemExit(f"{ep}: API mengirim {len(d)} dari {tot} baris (tidak lengkap), dibatalkan")
    return d


def pos_idx(lst):
    for p in lst or []:
        n = re.sub(r"(?i)^pos\s+", "", clean(p.get("pos_nama") if isinstance(p, dict) else p))
        n = {"Sumberejo": "Sumberrejo", "Bojonegoro": "Kota"}.get(n, n)
        if n in POS:
            return POS.index(n)
    return -1


def tarik_kebakaran(old):
    korban = json.load(open(os.path.join(BASE, "tools", "korban_sadam.json"), encoding="utf-8"))
    kec, desa = Daftar(old["kec"], "upper"), Daftar(old["desa"], "upper")
    obj, peny, giat = Daftar(old["obj"]), Daftar(old["peny"]), Daftar(old["giat"])
    rows = []
    for d in get("kebakaran"):
        t = ymd(d.get("tgl_kejadian"))
        th = num(d.get("tahun")) or t // 10000
        k = korban.get(str(d.get("id")), [0, 0, 0])  # [jumlah korban, luka, meninggal] dari Excel
        st = clean(d.get("status_response_time")).lower()
        rows.append([
            th, t, kec.get(nama(d.get("kecamatan"), "kecamatan").upper()), desa.get(nama(d.get("desa"), "desa", "nama_desa", "desa_nama").upper()),
            obj.get(clean(d.get("objek_kebakaran"))), peny.get(clean(d.get("penyebab"))),
            giat.get(sanitize(clean(d.get("uraian")))[:120]),
            num(d.get("taksiran_kerugian")), k[0], 1 if st == "ya" else 2 if st == "tidak" else 0,
            round(num(d.get("aset_terselamatkan"))), pos_idx(d.get("pos")),
            max(k[1], k[0] - k[2]), k[2],
        ])
    rows.sort(key=lambda r: (r[0], r[1]))
    baru = {"kecamatan": kec.baru, "objek": obj.baru, "penyebab": peny.baru}
    return dict(kec=kec.items, desa=desa.items, obj=obj.items, peny=peny.items, giat=giat.items, pos=POS, rows=rows), baru


def tarik_penyelamatan(old):
    jenis = {str(j.get("mdl_id")): clean(j.get("mdl_nama")) for j in get("jenis-penyelamatan")}
    kats, kecs, desas, names = Daftar(old["kats"]), Daftar(old["kecs"], "title"), Daftar(old["desas"], "title"), Daftar(old["names"])
    tak_dikenal, rows = set(), []
    kats_desa = {v: i for i, v in enumerate(old["desas"])}
    DATA = get("non-kebakaran")
    for d in DATA:
        j = jenis.get(str(d.get("jenis")), "")
        kat = PENYELAMATAN_KAT.get(j) or JENIS_TANPA_NAMA.get(str(d.get("jenis")))
        if not kat:
            tak_dikenal.add(j or "(id %s tanpa nama)" % d.get("jenis"))
            kat = "Lain-lain"
        ket = clean(d.get("keterangan"))
        # judul kegiatan: keterangan pendek saja; yang panjang/berisi data orang diganti nama jenisnya
        judul = sanitize(ket) if ket and len(ket) <= 80 and not PRIBADI.search(ket) else (j or kat)
        rows.append([ymd(d.get("tgl_kejadian")), kats.get(kat),
                     kecs.get(nama(d.get("kecamatan"), "kecamatan").title(), -1),
                     desas.get(nama(d.get("desa"), "desa", "nama_desa", "desa_nama").title(), -1),
                     names.get(judul)])
    if "--coba" in sys.argv:  # tebak nama jenis tanpa nama: cocokkan tanggal+kecamatan+desa ke data lama
        lama = {}
        for r in old["rows"]:
            lama.setdefault((r[0], r[2], r[3]), []).append(old["kats"][r[1]])
        tebak = {}
        for d in DATA:
            j = str(d.get("jenis"))
            if j in jenis and jenis[j] in PENYELAMATAN_KAT:
                continue
            key = (ymd(d.get("tgl_kejadian")), old["kecs"].index(nama(d.get("kecamatan"), "kecamatan").title()) if nama(d.get("kecamatan"), "kecamatan").title() in old["kecs"] else -1,
                   kats_desa.get(nama(d.get("desa"), "desa", "nama_desa", "desa_nama").title(), -1))
            for k in lama.get(key, ["?"]):
                tebak.setdefault(j, {}); tebak[j][k] = tebak[j].get(k, 0) + 1
        ids = {}
        for d in DATA:
            j = str(d.get("jenis"))
            if not (j in jenis and jenis[j] in PENYELAMATAN_KAT):
                ids.setdefault(j, []).append(f'{d.get("id")}:{ymd(d.get("tgl_kejadian"))}')
        for j, v in sorted(ids.items()):
            print(f"   ID_JENIS {j}: " + " ".join(sorted(v, key=lambda x: x.split(":")[1])))
        for j, c in sorted(tebak.items()):
            print(f"   jenis id {j} ({jenis.get(j) or 'tanpa nama'}): cocok ke data lama {dict(sorted(c.items(), key=lambda x: -x[1])[:4])}")
    rows.sort(key=lambda x: x[0])
    return dict(kats=kats.items, kecs=kecs.items, desas=desas.items, names=names.items, rows=rows), \
        {"jenis tidak dikenal (masuk Lain-lain)": sorted(tak_dikenal), "kecamatan": kecs.baru}


def tarik_inspeksi(old):
    kats, kecs = Daftar(old["kats"]), Daftar(old["kecs"], "title")
    rows = []
    for d in get("inspeksi"):
        t = ymd(d.get("inspeksi_tanggal"))
        k = clean(d.get("inspeksi_keterangan")).lower()
        rows.append([num(d.get("inspeksi_tahun")) or t // 10000, t, kats.get(nama(d.get("jenis"), "modul_nama")),
                     kecs.get(nama(d.get("kecamatan"), "kecamatan").title() or "Belum diisi"), "",
                     1 if k == "sesuai" else 2 if k == "tidak sesuai" else 0])
    rows.sort(key=lambda r: (r[0], r[1]))
    return dict(kats=kats.items, kecs=kecs.items, rows=rows), {"kategori": kats.baru, "kecamatan": kecs.baru}


def tarik_odod(old):
    # Hanya tanggal, kecamatan, desa. Nama petugas, deskripsi, foto, koordinat TIDAK diambil.
    kec, desa = Daftar(old["kec"], "title"), Daftar(old["desa"], "title")
    hari_ini = int(datetime.now(WIB).strftime("%Y%m%d"))
    rows = []
    for d in get("odod"):
        t = ymd(d.get("odod_date"))
        k = nama(d.get("kecamatan"), "kecamatan")
        if d.get("deleted_at") or not t or t > hari_ini or not k:  # terhapus / tanggal masa depan = salah ketik
            continue
        rows.append([t // 10000, t, kec.get(k.title()), desa.get(nama(d.get("desa"), "desa", "nama_desa", "desa_nama").title())])
    rows.sort(key=lambda r: r[1])
    return dict(kec=kec.items, desa=desa.items, rows=rows), {"kecamatan": kec.baru}


MODUL = {"odod": ("odod", tarik_odod), "kebakaran": ("pemadaman", tarik_kebakaran), "penyelamatan": ("penyelamatan", tarik_penyelamatan),
         "inspeksi": ("inspeksi", tarik_inspeksi)}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    coba = "--coba" in sys.argv
    p = os.path.join(BASE, "embedded.js")
    s = open(p, encoding="utf-8").read()
    head = s[:s.index("window.__EMB=")]
    E = json.loads(s[s.index("{"):s.rindex("}") + 1])
    now = datetime.now(WIB).strftime("%Y-%m-%d %H:%M WIB")
    for a in args:
        key, fn = MODUL[a]
        old = E[key]
        new, baru = fn(old)
        n0, n1 = len(old["rows"]), len(new["rows"])
        th0, th1 = {}, {}
        for r in old["rows"]:
            y = r[0] if key != "penyelamatan" else r[0] // 10000; th0[y] = th0.get(y, 0) + 1
        for r in new["rows"]:
            y = r[0] if key != "penyelamatan" else r[0] // 10000; th1[y] = th1.get(y, 0) + 1
        beda = {y: f"{th0.get(y, 0)}->{th1.get(y, 0)}" for y in sorted(set(th0) | set(th1)) if th0.get(y, 0) != th1.get(y, 0)}
        print(f"{a}: {n0} -> {n1} baris. Beda per tahun: {beda or 'tidak ada'}")
        if coba:  # sebaran kategori lama -> baru (angka saja)
            ci = {"odod": (2, "kec"), "pemadaman": (4, "obj"), "penyelamatan": (1, "kats"), "inspeksi": (2, "kats")}[key]
            def sebar(D):
                c = {}
                for r in D["rows"]:
                    n = D[ci[1]][r[ci[0]]] if r[ci[0]] is not None else "-"; c[n] = c.get(n, 0) + 1
                return c
            a0, a1 = sebar(old), sebar(new)
            print("   kategori:", {n: f"{a0.get(n, 0)}->{a1.get(n, 0)}" for n in sorted(set(a0) | set(a1)) if a0.get(n, 0) != a1.get(n, 0)})
            kc = 2 if key != "penyelamatan" else 2
            print("   tanpa kecamatan:", sum(1 for r in old["rows"] if r[kc] in (None, -1)), "->", sum(1 for r in new["rows"] if r[kc] in (None, -1)),
                  "| desa baru:", len(new.get("desa", new.get("desas", []))) - len(old.get("desa", old.get("desas", []))) if key != "inspeksi" else "-")
        for k, v in baru.items():
            if v:
                print(f"   nilai baru {k}: {v}")
        # Pengaman: jangan timpa data kalau API tiba-tiba jauh lebih sedikit (server bermasalah).
        if n1 < n0 * 0.9:
            raise SystemExit(f"{a}: jumlah turun lebih dari 10% ({n0} -> {n1}). Dibatalkan, data lama dipertahankan.")
        new.update(sumber="SADAM", ditarik=now)
        E[key] = new
    if {"pemadaman", "penyelamatan"} & {MODUL[a][0] for a in args} and "siaga" in E:
        # Indeks siaga: kebakaran per kecamatan (r[9]) dan komponen Layanan (r[15] skor, r[16] jumlah
        # kebakaran + penyelamatan 12 bulan) ikut data baru, lalu indeks (r[8]) dihitung ulang.
        # Rumus sama dengan build_siaga di build.py.
        P, Y, S = E["pemadaman"], E["penyelamatan"], E["siaga"]; B = S["bobot"]; penuh = S.get("penuh", 5)
        nk = lambda x: re.sub(r"[^a-z]", "", str(x).lower()).replace("sumberejo", "sumberrejo")
        kej = {}
        for r in P["rows"]:
            if r[2] is not None:
                kej[(r[0], nk(P["kec"][r[2]]))] = kej.get((r[0], nk(P["kec"][r[2]])), 0) + 1
        today = int(datetime.now(WIB).strftime("%Y%m%d"))
        QS, QE = [101, 401, 701, 1001], [331, 630, 930, 1231]
        for r in S["rows"] + S.get("tw", []):
            tri = r[0] > 9999  # baris triwulan: r[0] = tahun*10 + triwulan
            y, q = (r[0] // 10, r[0] % 10) if tri else (r[0], 0)
            end = min(y * 10000 + QE[(q or 4) - 1], today); start = end - 10000; k = nk(r[1])
            if tri:
                qs = y * 10000 + QS[q - 1]
                r[9] = sum(1 for x in P["rows"] if x[1] and qs <= x[1] <= end and x[2] is not None and nk(P["kec"][x[2]]) == k)
            else:
                r[9] = kej.get((r[0], k), 0)
            if len(r) < 17 or "layanan" not in B:
                continue
            ly = sum(1 for q in P["rows"] if start < q[1] <= end and q[2] is not None and q[2] >= 0 and nk(P["kec"][q[2]]) == k)
            ly += sum(1 for q in Y["rows"] if start < q[0] <= end and q[2] is not None and q[2] >= 0 and nk(Y["kecs"][q[2]]) == k)
            r[16] = ly; r[15] = round(min(100, ly / r[2] / penuh * 100))
            r[8] = round((B["odod"] * r[3] + B["sos"] * r[4] + B["redkar"] * r[5] + B["pos"] * r[6] + B["air"] * r[7] + B["layanan"] * r[15]) / 100)
    if coba:
        print("Mode coba: tidak ada file yang ditulis.")
        return
    with open(p, "w", encoding="utf-8") as f:
        f.write(head + "window.__EMB=" + json.dumps(E, ensure_ascii=False, separators=(",", ":")) + ";\n")
    ih = os.path.join(BASE, "index.html")
    h = open(ih, encoding="utf-8").read()
    h = re.sub(r'embedded\.js\?v=\d+', "embedded.js?v=" + datetime.now(WIB).strftime("%Y%m%d%H%M"), h)
    open(ih, "w", encoding="utf-8").write(h)
    print("Tersimpan:", now)


if __name__ == "__main__":
    main()
