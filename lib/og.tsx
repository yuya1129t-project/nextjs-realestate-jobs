// OGP画像（1200×630）の共通レイアウト。opengraph-image.tsx から呼ぶ。
// 日本語は同梱のサブセットフォント（assets/fonts/og-subset.ttf）で描画する。
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_NAME, SITE_TAGLINE } from "./site";

export const OG_SIZE = { width: 1200, height: 630 };

let fontCache: Promise<Buffer> | undefined;
function loadFont() {
  fontCache ??= readFile(join(process.cwd(), "assets/fonts/og-subset.ttf"));
  return fontCache;
}

type OgProps = {
  kind: "property" | "job" | "site";
  badge: string;
  title: string;
  lines: string[];
  chips?: string[];
};

const THEME = {
  property: { accent: "#1f6f5c", soft: "#e3f1ec", label: "住まいを探す" },
  job: { accent: "#2f5fa7", soft: "#e4ecf8", label: "仕事を探す" },
  site: { accent: "#1f3a5f", soft: "#e8edf4", label: SITE_TAGLINE },
};

export async function renderOgImage({ kind, badge, title, lines, chips = [] }: OgProps) {
  const t = THEME[kind];
  const font = await loadFont();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          fontFamily: "OG",
          borderTop: `16px solid ${t.accent}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "56px 72px 40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "flex",
                background: t.soft,
                color: t.accent,
                fontSize: 30,
                padding: "8px 22px",
                borderRadius: 999,
              }}
            >
              {badge}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 34,
              fontSize: title.length > 22 ? 58 : 68,
              lineHeight: 1.25,
              color: "#14202e",
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 28, gap: 10 }}>
            {lines.map((l) => (
              <div key={l} style={{ display: "flex", fontSize: 34, color: "#3b4a5c" }}>
                {l}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 26 }}>
            {chips.slice(0, 4).map((c) => (
              <div
                key={c}
                style={{
                  display: "flex",
                  fontSize: 26,
                  color: t.accent,
                  border: `2px solid ${t.accent}`,
                  borderRadius: 10,
                  padding: "4px 14px",
                }}
              >
                {c}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: t.accent,
            color: "#ffffff",
            padding: "22px 72px",
            fontSize: 30,
          }}
        >
          <div style={{ display: "flex" }}>{`${SITE_NAME}｜${t.label}`}</div>
          <div style={{ display: "flex", fontSize: 24, opacity: 0.85 }}>デモサイト・掲載情報は架空です</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: "OG", data: font, weight: 700, style: "normal" }],
    },
  );
}
