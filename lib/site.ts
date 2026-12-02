export const SITE_NAME = "ほしぞらナビ";
export const SITE_TAGLINE = "住まいと仕事の情報サイト";
export const SITE_DESCRIPTION =
  "ほしぞら市の賃貸・売買物件と求人情報を、エリア・間取り・雇用形態などの条件で探せる情報サイトです（機能再現デモ・掲載情報はすべて架空）。";

/** 本番ドメイン。OGP・canonical の絶対URLに使う（Vercel ではプロジェクトの本番ドメインを自動で使う） */
export const SITE_URL =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

/** ページごとに openGraph を書くと共通設定が丸ごと置き換わるため、各ページでこれを展開して使う */
export const BASE_OPEN_GRAPH = {
  siteName: SITE_NAME,
  locale: "ja_JP",
  type: "website",
} as const;
