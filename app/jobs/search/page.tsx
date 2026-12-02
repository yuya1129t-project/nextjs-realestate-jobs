// 求人の検索結果：SSR（リクエストごとにクエリを読んで絞り込む）
import type { Metadata } from "next";
import Link from "next/link";
import { ActiveFilters, jobEntries } from "@/components/ActiveFilters";
import { JobCard } from "@/components/cards";
import { FilterPanel } from "@/components/FilterPanel";
import { JobSearchForm } from "@/components/SearchForms";
import { getJobs } from "@/lib/cms";
import { describeJobCriteria, filterJobs, hasJobFilters, parseJobCriteria, type RawParams } from "@/lib/search";

type Props = { searchParams: Promise<RawParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const c = parseJobCriteria(await searchParams);
  const label = describeJobCriteria(c);
  return {
    title: `${label}の検索結果`,
    description: `${label}を探した結果です。`,
    // 条件付きの検索結果は検索エンジンに登録させない（条件の組み合わせで重複ページが大量にできるため）。
    // 条件なしは一覧ページと同じ内容なので、一覧ページを正規URLにする
    ...(hasJobFilters(c) ? { robots: { index: false, follow: true } } : { alternates: { canonical: "/jobs" } }),
  };
}

export default async function JobSearchPage({ searchParams }: Props) {
  const c = parseJobCriteria(await searchParams);
  const results = filterJobs(await getJobs(), c);

  return (
    <div className="container page">
      <nav aria-label="パンくず" className="breadcrumb">
        <Link href="/">トップ</Link> / <Link href="/jobs">求人一覧</Link> / <span>検索結果</span>
      </nav>
      <div className="page-head">
        <h1>{describeJobCriteria(c)}</h1>
        <p className="result-count" aria-live="polite">
          <strong>{results.length}</strong>件見つかりました
        </p>
      </div>
      <ActiveFilters basePath="/jobs/search" entries={jobEntries(c)} sort={c.sort} />
      <h2 className="visually-hidden">検索結果の求人</h2>
      <div className="with-sidebar">
        <FilterPanel title="条件を変更する">
          {/* 条件が変わったらフォームを作り直す（チップで条件を外した時に古い選択が残らないように） */}
          <JobSearchForm key={JSON.stringify(c)} c={c} />
        </FilterPanel>
        {results.length > 0 ? (
          <div className="card-grid two">
            {results.map((j, i) => (
              <JobCard key={j.id} j={j} priority={i < 2} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>条件に合う求人が見つかりませんでした。</p>
            <p className="muted">条件を減らすか、キーワードを変えてお試しください。</p>
            <Link href="/jobs" className="button">
              求人一覧へ戻る
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
