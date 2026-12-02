// 求人一覧・求人検索のOGP画像
import { getJobs } from "@/lib/cms";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "求人一覧（ほしぞらナビ）";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image() {
  const jobs = await getJobs();
  return renderOgImage({
    kind: "job",
    badge: "求人一覧",
    title: "ほしぞら市の求人情報",
    lines: [`${jobs.length}件の求人を掲載中`, "職種・雇用形態・勤務地・給与で探せます"],
    chips: ["正社員", "契約社員", "パート・アルバイト", "業務委託"],
  });
}
