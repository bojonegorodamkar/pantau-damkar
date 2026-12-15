# Perkecil peta HD (16384 px) jadi 3000 px untuk web: img/peta/<kecamatan>.jpg
import os, re, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
SRC = r"E:\desain dan publikasi damkar\MAP BOJONEGORO HD"
for f in sorted(os.listdir(SRC)):
    m = re.match(r"\d+\.\s*(.+)\.jpg$", f, re.I)
    if not m: continue
    name = m.group(1).strip().lower().replace(" kabupaten", "-kabupaten").replace(" ", "-")
    out = os.path.join("img", "peta", name + ".jpg")
    if os.path.exists(out): continue
    im = Image.open(os.path.join(SRC, f)); im.draft("RGB", (3000, 3000))
    im = im.convert("RGB"); im.thumbnail((3000, 3000), Image.LANCZOS)
    im.save(out, quality=78, optimize=True, progressive=True)
    print(out, im.size, os.path.getsize(out) // 1024, "KB", flush=True)
