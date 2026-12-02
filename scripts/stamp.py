# shots/*.png の右下に小さく「デモ画面（再現）」を入れる（2回入れないよう、未処理の画像だけ）。
# 実行: python3 scripts/stamp.py
import glob
import os

from PIL import Image, ImageDraw, ImageFont, PngImagePlugin

ROOT = os.path.join(os.path.dirname(__file__), "..")
FONT = os.path.join(ROOT, "assets", "fonts", "og-subset.ttf")
LABEL = "デモ画面（再現）"
MARK_KEY = "demo-stamp"

for path in sorted(glob.glob(os.path.join(ROOT, "shots", "*.png"))):
    img = Image.open(path)
    if img.info.get(MARK_KEY) == "1":
        continue
    img = img.convert("RGBA")
    w, h = img.size
    size = max(14, round(w * 0.011)) if w >= 1000 else max(14, round(w * 0.028))
    font = ImageFont.truetype(FONT, size)
    pad = round(size * 0.55)
    tw, th = font.getbbox(LABEL)[2:]
    box = [w - tw - pad * 3, h - th - pad * 3, w - pad, h - pad]
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.rounded_rectangle(box, radius=round(size * 0.4), fill=(20, 32, 46, 190))
    d.text((box[0] + pad, box[1] + pad * 0.7), LABEL, font=font, fill=(255, 255, 255, 255))
    out = Image.alpha_composite(img, overlay).convert("RGB")
    meta = PngImagePlugin.PngInfo()
    meta.add_text(MARK_KEY, "1")
    out.save(path, pnginfo=meta, optimize=True)
    print("stamped", os.path.basename(path), img.size)
