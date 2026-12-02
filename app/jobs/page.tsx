// 求人一覧：SSG＋ISR（1時間ごとに再生成）
import type { Metadata } from "next";
import Link from "next/link";
import { JobCard } from "@/components/cards";
import { FilterPanel } from "@/components/FilterPanel";
import { JobSearchForm } from "@/components/SearchForms";
import { getJobs } from "@/lib/cms";
import { BASE_OPEN_GRAPH } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "求人一覧",
  description: "ほしぞら市の正社員・契約社員・パート・業務委託の求人一覧です。職種・雇用形態・勤務地・給与・こだわり条件で絞り込めます。",
  alternates: { canonical: "/jobs" },
  openGraph: { ...BASE_OPEN_GRAPH, title: "求人一覧", url: "/jobs" },
};

export default async function JobsPage() {
  const jobs = await getJobs();
  return (
    <div className="container page">
      <nav aria-label="パンくず" className="breadcrumb">
        <Link href="/">トップ</Link> / <span>求人一覧</span>
      </nav>
      <div className="page-head">
        <h1>求人一覧</h1>
        <p className="muted">全{jobs.length}件（新着順）</p>
      </div>
      <h2 className="visually-hidden">求人の一覧</h2>
      <div className="with-sidebar">
        <FilterPanel title="条件で絞り込む">
          <JobSearchForm />
        </FilterPanel>
        <div className="card-grid two">
          {jobs.map((j, i) => (
            <JobCard key={j.id} j={j} priority={i < 2} />
          ))}
        </div>
      </div>
    </div>
  );
}
