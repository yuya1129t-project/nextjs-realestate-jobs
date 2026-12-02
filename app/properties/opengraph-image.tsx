// 物件一覧・物件検索のOGP画像
import { getProperties } from "@/lib/cms";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "物件一覧（ほしぞらナビ）";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image() {
  const properties = await getProperties();
  const rent = properties.filter((p) => p.deal === "rent").length;
  return renderOgImage({
    kind: "property",
    badge: "物件一覧",
    title: "ほしぞら市の賃貸・売買物件",
    lines: [`賃貸${rent}件・売買${properties.length - rent}件を掲載中`, "エリア・間取り・賃料・駅徒歩で探せます"],
    chips: ["賃貸マンション", "賃貸アパート", "新築戸建て", "中古戸建て"],
  });
}
