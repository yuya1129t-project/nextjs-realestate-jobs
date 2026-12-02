// サイト共通のOGP画像（トップページ用。物件・求人の配下はそれぞれの opengraph-image を使う）
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME}｜住まいと仕事の情報サイト`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOgImage({
    kind: "site",
    badge: "住まい・仕事の情報サイト",
    title: `${SITE_NAME}`,
    lines: ["ほしぞら市の賃貸・売買物件と求人情報", "エリア・間取り・雇用形態などの条件で探せます"],
    chips: ["賃貸", "売買", "正社員", "パート・アルバイト"],
  });
}
