# Membuat desa_geo.js (batas 431 desa) dari batas_desa_sadam.json, proyeksi sama dengan kecmap_geo.js (600 x 394).
import json, math, os, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.environ.get("PANTAU_MASTER") or r"G:\My Drive\Pantau Damkar - master data (PRIVAT)", "batas_desa_sadam.json")
j = json.load(open(SRC, encoding="utf8"))
lo, la = [], []
def walk(c):
    if isinstance(c[0], (int, float)): lo.append(c[0]); la.append(c[1])
    else:
        for x in c: walk(x)
for f in j["features"]: walk(f["geometry"]["coordinates"])
LON0, LAT1 = min(lo), max(la)
COS = math.cos(math.radians((min(la) + max(la)) / 2))
S = 600 / ((max(lo) - LON0) * COS)
P = lambda p: ((p[0] - LON0) * COS * S, (LAT1 - p[1]) * S)

def dp(pts, eps):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 1e-9
    i, dm = 0, -1
    for k in range(1, len(pts)-1):
        d = abs(dy*(pts[k][0]-a[0]) - dx*(pts[k][1]-a[1])) / L
        if d > dm: i, dm = k, d
    if dm <= eps: return [a, b]
    return dp(pts[:i+1], eps)[:-1] + dp(pts[i:], eps)

def ring(r):
    q = [P(p) for p in r]
    m = max(range(len(q)), key=lambda k: (q[k][0]-q[0][0])**2 + (q[k][1]-q[0][1])**2)
    pts = dp(q[:m+1], 0.05)[:-1] + dp(q[m:], 0.05)
    if len(pts) < 3: return ""
    return "M" + "L".join(f"{x:.2f} {y:.2f}".replace(".00", "") for x, y in pts) + "Z"

out, lab = {}, {}
for f in j["features"]:
    pr, g = f["properties"], f["geometry"]
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    key = pr["kecamatan"].strip() + "|" + pr["desa"].strip()
    d = "".join(ring(r) for poly in polys for r in poly)
    out[key] = out.get(key, "") + d
    big = max((poly[0] for poly in polys), key=len)
    xs = [P(p) for p in big]
    lab[key] = [round(sum(x for x, _ in xs)/len(xs), 2), round(sum(y for _, y in xs)/len(xs), 2)]
geo = {"proj": [LON0, LAT1, COS, S], "d": out, "lab": lab}
open("desa_geo.js", "w", encoding="utf8").write(
    "// Batas desa Kabupaten Bojonegoro (431 desa) dari batas_desa_sadam.json. Dibuat oleh tools/make_desa_geo.py.\n"
    "window.DESA_GEO=" + json.dumps(geo, separators=(",", ":"), ensure_ascii=False) + ";\n")
print(len(out), "desa")
