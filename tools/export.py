"""Buat file export dari Excel master (PRIVAT, berisi data lengkap) untuk dibalas ke peminta.

Contoh:
  python tools/export.py --modul "Pemadaman, ODOD" --tahun "2024-2025"
  python tools/export.py --modul "Penyelamatan"            (semua tahun)

Hasil: <folder master>/export/export_<tanggal>_<modul>.xlsx  (tidak pernah masuk GitHub).
"""
import argparse, os, re, sys
from datetime import datetime
import pandas as pd

sys.stdout.reconfigure(encoding="utf-8")
_DRIVE = r"G:\My Drive\Pantau Damkar - master data (PRIVAT)"
MASTER = os.environ.get("PANTAU_MASTER") or (_DRIVE if os.path.isdir(_DRIVE) else r"E:\python project\sumber data inti")

# modul -> (file, [sheet data utama])
MODUL = {
    "pemadaman": ("DATA-KEBAKARAN_FINAL_2018-2026.xlsx", ["DATA FINAL"]),
    "penyelamatan": ("Penyelamatan_2019-2026_v2.xlsx", ["Kejadian"]),
    "inspeksi": ("Inspeksi_2019-2026_v4.xlsx", ["Inspeksi"]),
    "pemberdayaan": ("Pemberdayaan_2022-2026_v2.xlsx", ["Pemberdayaan"]),
    "odod": ("ODOD_SADAM_2023-2026.xlsx", ["2023", "2024", "2025", "2026"]),
    "hydrant": ("Hydrant_2021-2026.xlsx", ["hydrant"]),
}


def tahun_set(t):
    t = (t or "").strip()
    if not t or t.lower() in ("semua", "-"):
        return None
    ys = set()
    for a, b in re.findall(r"(\d{4})\s*(?:-|s\.?d\.?|sampai)\s*(\d{4})", t):
        ys.update(range(int(a), int(b) + 1))
    ys.update(int(y) for y in re.findall(r"\d{4}", t))
    return ys or None


def tahun_kolom(df):
    for c in df.columns:
        if str(c).strip().lower() == "tahun":
            return pd.to_numeric(df[c], errors="coerce")
    for c in df.columns:
        if str(c).strip().lower() == "tanggal":
            return pd.to_datetime(df[c], errors="coerce", dayfirst=True).dt.year
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modul", required=True, help='mis. "Pemadaman, ODOD"')
    ap.add_argument("--tahun", default="", help='mis. "2024-2025"; kosong = semua')
    a = ap.parse_args()
    mods = [m.strip().lower() for m in a.modul.split(",") if m.strip()]
    bad = [m for m in mods if m not in MODUL]
    if bad:
        sys.exit("Modul tidak dikenal: %s. Pilihan: %s" % (", ".join(bad), ", ".join(MODUL)))
    ys = tahun_set(a.tahun)
    outdir = os.path.join(MASTER, "export")
    os.makedirs(outdir, exist_ok=True)
    nama = "export_%s_%s.xlsx" % (datetime.now().strftime("%Y%m%d_%H%M"), "_".join(mods))
    out = os.path.join(outdir, nama)
    with pd.ExcelWriter(out, engine="openpyxl") as w:
        for m in mods:
            f, sheets = MODUL[m]
            for sh in sheets:
                df = pd.read_excel(os.path.join(MASTER, f), sheet_name=sh)
                if ys:
                    y = tahun_kolom(df)
                    if y is None and sh.isdigit():
                        df = df if int(sh) in ys else df.iloc[0:0]
                    elif y is not None:
                        df = df[y.isin(ys)]
                if m == "odod" and df.empty:
                    continue
                tab = (m.capitalize() if len(sheets) == 1 else "%s %s" % (m.upper(), sh))[:31]
                df.to_excel(w, sheet_name=tab, index=False)
                print("%-22s %6d baris" % (tab, len(df)))
        info = pd.DataFrame({"Keterangan": [
            "Sumber: Damkar Kabupaten Bojonegoro (Pantau Damkar), diekspor %s." % datetime.now().strftime("%d-%m-%Y"),
            "Tahun: %s" % (a.tahun or "semua"),
            "Data berisi informasi pribadi. Hanya untuk keperluan yang disebutkan dalam permintaan; jangan disebarluaskan.",
        ]})
        info.to_excel(w, sheet_name="Keterangan", index=False)
    print("\nFile:", out)


if __name__ == "__main__":
    main()
