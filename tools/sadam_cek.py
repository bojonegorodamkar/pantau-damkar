"""Diagnosa API SADAM untuk Pantau. Log repo publik: cetak HANYA jumlah, meta, dan nilai kategori
(kecamatan, objek, penyebab, jenis, dst. yang memang tampil di dashboard). Tidak ada teks bebas, nama, alamat."""
import json, os, re, ssl, urllib.request, collections
TOK = os.environ["SADAM_TOKEN"]
BASE = "https://sadam.bojonegorokab.go.id/api/v1/"

def get(ep, **q):
    url = BASE + ep + ("?" + "&".join(f"{k}={v}" for k, v in q.items()) if q else "")
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + TOK, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)

def pola(v):
    return re.sub(r"[A-Za-z]", "a", re.sub(r"\d", "9", str(v)))[:30]

for ep, cat in [("kebakaran", ["tahun", "kecamatan", "objek_kebakaran", "penyebab", "status_response_time", "pos"]),
                ("non-kebakaran", ["tahun", "kecamatan", "jenis"]),
                ("inspeksi", ["inspeksi_tahun", "kecamatan", "inspeksi_kecamatan", "jenis", "modul_damkar", "inspeksi_keterangan"])]:
    j = get(ep, limit=2)
    print(f"\n### {ep} meta={j.get('meta')}")
    for q in ({"limit": 100000}, {"per_page": 100000}, {"limit": 100000, "page": 1}):
        j = get(ep, **q); n = len(j.get("data") or [])
        print(f"  {q} -> {n} baris, meta={j.get('meta')}")
        if n > 100: break
    D = j.get("data") or []
    if not D: continue
    print("  pola nilai:", {k: pola(D[-1].get(k)) for k in D[-1] if k in ("tgl_kejadian", "menerima_laporan", "tiba_dilokasi", "jarak", "respon_time", "taksiran_kerugian", "aset_terselamatkan", "inspeksi_tanggal", "id", "id_desa", "id_kecamatan", "pos", "pelaksanaan", "selesai")})
    for c in cat:
        if c in D[0]:
            cnt = collections.Counter(str(d.get(c)) for d in D)
            print(f"  [{c}] {len(cnt)} nilai:", dict(cnt.most_common(70)))
    for c in ("uraian", "keterangan", "inspeksi_nama", "desa", "kendala"):
        if c in D[0]:
            L = [len(str(d.get(c) or "")) for d in D]
            print(f"  [{c}] panjang teks (tidak dicetak): kosong={sum(1 for x in L if x == 0)} median={sorted(L)[len(L)//2]} maks={max(L)}")

# Keterangan penyelamatan yang panjang: cetak id, tanggal, panjang saja (isi tidak dicetak).
D = get("non-kebakaran", limit=100000)["data"]
pj = sorted(((len(str(d.get("keterangan") or "")), d.get("id"), d.get("tgl_kejadian")) for d in D), reverse=True)
print("\n### keterangan non-kebakaran > 150 karakter:", sum(1 for x in pj if x[0] > 150))
for n, i, t in pj[:25]:
    if n > 150: print(f"  id={i} tgl={t} panjang={n}")
