# OGP画像用の日本語フォントを、使う文字だけに絞って assets/fonts/og-subset.ttf に書き出す。
# 元フォント: IBM Plex Sans JP Bold（Copyright 2018 IBM Corp.・SIL Open Font License 1.1）
# OFL の予約フォント名に当たらないよう、書き出すフォントの名前は HoshizoraOG に変える。
# データ（data/*.json）や OGP の文言を変えたら再実行する。
# 実行: python3 scripts/subset-font.py [元フォントのパス]
import glob
import os
import sys

from fontTools import subset

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Library/Fonts/IBMPlexSansJP-Bold.ttf")
OUT = os.path.join(ROOT, "assets", "fonts", "og-subset.ttf")

chars = set()
for path in glob.glob(os.path.join(ROOT, "data", "*.json")) + [
    os.path.join(ROOT, "lib", "og.tsx"),
    os.path.join(ROOT, "lib", "site.ts"),
    os.path.join(ROOT, "lib", "format.ts"),
    os.path.join(ROOT, "lib", "options.ts"),
    os.path.join(ROOT, "scripts", "stamp.py"),  # 画像の隅に入れる「デモ画面（再現）」
] + glob.glob(os.path.join(ROOT, "app", "**", "opengraph-image.tsx"), recursive=True):
    with open(path, encoding="utf-8") as f:
        chars.update(f.read())
# 英数字・記号はすべて入れる
chars.update(chr(c) for c in range(0x20, 0x7F))
chars.update("０１２３４５６７８９〜・／｜「」（）、。㎡万円徒歩分築年新")

opts = subset.Options()
opts.layout_features = ["*"]
opts.name_IDs = ["*"]
opts.notdef_outline = True
font = subset.load_font(SRC, opts)
s = subset.Subsetter(opts)
s.populate(text="".join(sorted(chars)))
s.subset(font)
# 改変版（サブセット）なので、元のフォント名（予約フォント名「Plex」を含む）を使わない名前に変える。
# 著作権表示（nameID 0）とライセンス（13・14）はそのまま残す。
NEW_NAMES = {1: "HoshizoraOG", 3: "HoshizoraOG-Bold-subset", 4: "HoshizoraOG Bold", 6: "HoshizoraOG-Bold", 16: "HoshizoraOG", 17: "Bold"}
name_table = font["name"]
name_table.names = [r for r in name_table.names if r.nameID not in NEW_NAMES]
for name_id, value in NEW_NAMES.items():
    name_table.setName(value, name_id, 3, 1, 0x409)
    name_table.setName(value, name_id, 1, 0, 0)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
subset.save_font(font, OUT, opts)
print(f"{len(chars)} chars -> {OUT} ({os.path.getsize(OUT) // 1024} KB)")
