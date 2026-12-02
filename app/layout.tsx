import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}｜${SITE_TAGLINE}`,
    template: `%s｜${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: { ...BASE_OPEN_GRAPH },
  twitter: { card: "summary_large_image" },
  // 機能再現デモのため、全ページを検索エンジンに登録させない
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1f3a5f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="demo-ribbon" role="note">
          <strong>デモ（ダミーデータで再現・実際の納品物ではありません）</strong>
          <span>掲載している物件・求人・会社名はすべて架空です</span>
        </div>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="logo">
              <span className="logo-mark" aria-hidden="true">
                ★
              </span>
              <span>
                {SITE_NAME}
                <small>{SITE_TAGLINE}</small>
              </span>
            </Link>
            <nav aria-label="メイン" className="global-nav">
              <Link href="/properties">住まいを探す</Link>
              <Link href="/jobs">仕事を探す</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container">
            <p>
              <strong>{SITE_NAME}</strong>（デモ）
            </p>
            <p className="muted">このサイトは、Next.jsで作る不動産・求人情報サイトの機能を再現したデモです。掲載情報はすべて架空のダミーデータです。</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
