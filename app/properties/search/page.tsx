// 物件の検索結果：SSR（リクエストごとにクエリを読んで絞り込む）
import type { Metadata } from "next";
import Link from "next/link";
import { ActiveFilters, propertyEntries } from "@/components/ActiveFilters";
import { PropertyCard } from "@/components/cards";
import { FilterPanel } from "@/components/FilterPanel";
import { PropertySearchForm } from "@/components/SearchForms";
import { getProperties } from "@/lib/cms";
import { describePropertyCriteria, filterProperties, hasPropertyFilters, parsePropertyCriteria, type RawParams } from "@/lib/search";

type Props = { searchParams: Promise<RawParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const c = parsePropertyCriteria(await searchParams);
  const label = describePropertyCriteria(c);
  return {
    title: `${label}の検索結果`,
    description: `${label}を探した結果です。`,
    // 条件付きの検索結果は検索エンジンに登録させない（条件の組み合わせで重複ページが大量にできるため）。
    // 条件なしは一覧ページと同じ内容なので、一覧ページを正規URLにする
    ...(hasPropertyFilters(c) ? { robots: { index: false, follow: true } } : { alternates: { canonical: "/properties" } }),
  };
}

export default async function PropertySearchPage({ searchParams }: Props) {
  const c = parsePropertyCriteria(await searchParams);
  const results = filterProperties(await getProperties(), c);
  const entries = propertyEntries(c);

  return (
    <div className="container page">
      <nav aria-label="パンくず" className="breadcrumb">
        <Link href="/">トップ</Link> / <Link href="/properties">物件一覧</Link> / <span>検索結果</span>
      </nav>
      <div className="page-head">
        <h1>{describePropertyCriteria(c)}</h1>
        <p className="result-count" aria-live="polite">
          <strong>{results.length}</strong>件見つかりました
        </p>
      </div>
      <ActiveFilters basePath="/properties/search" entries={entries} sort={c.sort} />
      <h2 className="visually-hidden">検索結果の物件</h2>
      <div className="with-sidebar">
        <FilterPanel title="条件を変更する">
          {/* 条件が変わったらフォームを作り直す（チップで条件を外した時に古い選択が残らないように） */}
          <PropertySearchForm key={JSON.stringify(c)} c={c} />
        </FilterPanel>
        {results.length > 0 ? (
          <div className="card-grid two">
            {results.map((p, i) => (
              <PropertyCard key={p.id} p={p} priority={i < 2} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>条件に合う物件が見つかりませんでした。</p>
            <p className="muted">条件を減らすか、キーワードを変えてお試しください。</p>
            <Link href="/properties" className="button">
              物件一覧へ戻る
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
