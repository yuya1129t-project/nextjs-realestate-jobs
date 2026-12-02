// 物件ごとのOGP画像（ビルド時に生成）
import { getProperties, getProperty } from "@/lib/cms";
import { formatPropertyPrice } from "@/lib/format";
import { notFound } from "next/navigation";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "物件の概要（ほしぞらナビ）";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProperties()).map((p) => ({ id: p.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProperty(id);
  if (!p) notFound();
  return renderOgImage({
    kind: "property",
    badge: `${p.deal === "rent" ? "賃貸" : "売買"}・${p.category}`,
    title: p.title,
    lines: [`${formatPropertyPrice(p)}　${p.layout}・${p.sizeSqm}㎡`, `${p.station} 徒歩${p.walkMinutes}分（${p.area}）`],
    chips: p.features,
  });
}
