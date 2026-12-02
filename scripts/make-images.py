# デモ用のイラスト画像（写真の代わり）を作る。実在の建物・人物は描かない。
# 実行: python3 scripts/make-images.py
import os
import random
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "images")
W, H = 1200, 800


def gradient(top, bottom):
    img = Image.new("RGB", (W, H), top)
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)
    return img


SKIES = [
    ((150, 200, 235), (230, 242, 250)),
    ((250, 200, 160), (252, 235, 215)),
    ((170, 215, 220), (235, 245, 240)),
    ((190, 190, 230), (240, 236, 250)),
]
WALLS = [(236, 232, 222), (205, 215, 225), (225, 205, 190), (200, 215, 200), (240, 240, 240), (215, 200, 215)]


def building_scene(idx):
    rnd = random.Random(idx * 7 + 3)
    img = gradient(*SKIES[idx % len(SKIES)])
    d = ImageDraw.Draw(img)
    # 遠景
    for _ in range(8):
        x = rnd.randint(-50, W)
        w = rnd.randint(80, 160)
        h = rnd.randint(150, 320)
        d.rectangle([x, H - 160 - h, x + w, H - 160], fill=(185, 196, 208))
    house = idx in (3, 7)
    if house:
        # 戸建て
        wall = WALLS[idx % len(WALLS)]
        d.rectangle([330, 360, 870, 660], fill=wall, outline=(120, 110, 100), width=3)
        d.polygon([(290, 370), (600, 170), (910, 370)], fill=(110, 80, 70))
        d.rectangle([550, 520, 640, 660], fill=(140, 100, 70))
        for x in (380, 700):
            d.rectangle([x, 420, x + 120, 500], fill=(170, 205, 230), outline=(255, 255, 255), width=6)
    else:
        # マンション
        wall = WALLS[idx % len(WALLS)]
        floors = rnd.randint(6, 10)
        top = H - 160 - floors * 52
        d.rectangle([300, top, 900, H - 150], fill=wall, outline=(150, 150, 150), width=2)
        for f in range(floors):
            y = top + 16 + f * 52
            for c in range(6):
                x = 330 + c * 95
                lit = rnd.random() < 0.25
                d.rectangle([x, y, x + 62, y + 30], fill=(250, 230, 160) if lit else (150, 190, 220))
            d.line([(300, y + 40), (900, y + 40)], fill=(180, 180, 180), width=3)
    # 地面と木
    d.rectangle([0, H - 160, W, H], fill=(150, 190, 140))
    d.rectangle([0, H - 110, W, H - 70], fill=(200, 200, 195))
    for x in (120, 1040, 220):
        d.rectangle([x - 8, H - 230, x + 8, H - 150], fill=(120, 90, 60))
        d.ellipse([x - 70, H - 360, x + 70, H - 200], fill=(90, 150, 100))
    return img.filter(ImageFilter.SMOOTH)


JOB_COLORS = [
    ((60, 110, 170), (210, 225, 240)),
    ((40, 140, 120), (215, 240, 232)),
    ((200, 110, 60), (250, 230, 210)),
    ((150, 90, 160), (238, 225, 242)),
    ((70, 90, 120), (220, 228, 240)),
    ((200, 150, 40), (252, 240, 205)),
    ((90, 130, 90), (225, 238, 222)),
    ((170, 80, 80), (245, 222, 222)),
]


def job_scene(idx):
    rnd = random.Random(idx * 13 + 5)
    main, bg = JOB_COLORS[idx % len(JOB_COLORS)]
    img = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(img)
    for _ in range(14):
        r = rnd.randint(30, 140)
        x, y = rnd.randint(0, W), rnd.randint(0, H)
        light = tuple(min(255, c + 40) for c in bg)
        d.ellipse([x - r, y - r, x + r, y + r], fill=light)
    # 机と画面・書類（職場の抽象イラスト）
    d.rounded_rectangle([200, 520, 1000, 560], radius=10, fill=main)
    d.rectangle([260, 560, 290, 720], fill=main)
    d.rectangle([910, 560, 940, 720], fill=main)
    kind = idx % 4
    if kind == 0:
        d.rounded_rectangle([420, 250, 780, 480], radius=14, fill=(40, 45, 55))
        d.rectangle([440, 270, 760, 460], fill=(235, 242, 250))
        for i in range(5):
            d.rectangle([460, 290 + i * 32, 460 + rnd.randint(120, 280), 306 + i * 32], fill=main)
        d.rectangle([585, 480, 615, 520], fill=(40, 45, 55))
    elif kind == 1:
        for i in range(3):
            d.rounded_rectangle([330 + i * 190, 300 - i * 20, 490 + i * 190, 520], radius=8, fill=(205 - i * 20, 160 - i * 10, 110))
            d.line([(330 + i * 190, 390 - i * 10), (490 + i * 190, 390 - i * 10)], fill=(150, 110, 70), width=5)
    elif kind == 2:
        d.ellipse([480, 260, 720, 500], fill=main)
        d.ellipse([540, 320, 660, 440], fill=bg)
        for a in range(8):
            import math
            ang = a * math.pi / 4
            cx, cy = 600 + math.cos(ang) * 140, 380 + math.sin(ang) * 140
            d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=main)
    else:
        d.rounded_rectangle([430, 280, 770, 510], radius=12, fill=(255, 255, 255), outline=main, width=6)
        for i in range(4):
            d.rectangle([470, 320 + i * 44, 730 - rnd.randint(0, 120), 336 + i * 44], fill=(200, 205, 215))
        d.ellipse([650, 230, 750, 330], fill=main)
    return img.filter(ImageFilter.SMOOTH)


def main():
    os.makedirs(os.path.join(ROOT, "properties"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "jobs"), exist_ok=True)
    for i in range(8):
        building_scene(i).save(os.path.join(ROOT, "properties", f"p-{i + 1:02d}.jpg"), quality=82, optimize=True, progressive=True)
        job_scene(i).save(os.path.join(ROOT, "jobs", f"j-{i + 1:02d}.jpg"), quality=82, optimize=True, progressive=True)
    print("ok")


if __name__ == "__main__":
    main()
