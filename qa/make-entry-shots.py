#!/usr/bin/env python3
"""Build the 4 entry screenshots (<=262144 bytes each, kit cap) from QA PNGs,
plus a squint contact sheet (each frame at 160px wide, judge-thumbnail test)."""
from PIL import Image
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "qa", "shots-v2")
OUT = os.path.join(ROOT, "screenshots")
os.makedirs(OUT, exist_ok=True)

FRAMES = [
    ("road.png", "1-road.jpg"),
    ("midshift.png", "2-midshift.jpg"),
    ("maproad.png", "3-maproad.jpg"),
    ("finale-road.png", "4-finale-road.jpg"),
]

thumbs = []
for src_name, out_name in FRAMES:
    img = Image.open(os.path.join(SRC, src_name)).convert("RGB")
    assert img.size == (1280, 800), (src_name, img.size)
    out_path = os.path.join(OUT, out_name)
    for quality in (86, 80, 74, 68, 62):
        img.save(out_path, "JPEG", quality=quality, optimize=True)
        if os.path.getsize(out_path) <= 262144:
            break
    size = os.path.getsize(out_path)
    print(out_name, img.size, size, "bytes", "OK" if size <= 262144 else "OVER CAP")
    thumbs.append(img.resize((160, 100), Image.LANCZOS))

sheet = Image.new("RGB", (160 * 2 + 12, 100 * 2 + 12), (24, 24, 32))
for i, thumb in enumerate(thumbs):
    sheet.paste(thumb, (4 + (i % 2) * 164, 4 + (i // 2) * 104))
sheet_path = os.path.join(SRC, "squint-contact-sheet.png")
sheet.save(sheet_path)
print("squint sheet", sheet_path, sheet.size)
# also a 320px-wide version of frame 1 for a closer squint read
thumbs[0].resize((320, 200), Image.NEAREST).save(
    os.path.join(SRC, "squint-frame1-160.png"))
