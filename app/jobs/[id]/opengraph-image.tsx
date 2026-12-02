// 求人ごとのOGP画像（ビルド時に生成）
import { getJob, getJobs } from "@/lib/cms";
import { formatSalary } from "@/lib/format";
import { notFound } from "next/navigation";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "求人の概要（ほしぞらナビ）";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getJobs()).map((j) => ({ id: j.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const j = await getJob(id);
  if (!j) notFound();
  return renderOgImage({
    kind: "job",
    badge: `${j.employmentType}・${j.category}`,
    title: j.title,
    lines: [j.company, `${formatSalary(j)}　勤務地：${j.area}`],
    chips: j.tags,
  });
}
