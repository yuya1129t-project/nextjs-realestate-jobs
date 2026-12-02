// 物件一覧：SSG＋ISR（1時間ごとに再生成）
import type { Metadata } from "next";
import Link from "next/link";
import { PropertyCard } from "@/components/cards";
import { FilterPanel } from "@/components/FilterPanel";
import { PropertySearchForm } from "@/components/SearchForms";
import { getProperties } from "@/lib/cms";
import { BASE_OPEN_GRAPH } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "物件一覧（賃貸・売買）",
  description: "ほしぞら市の賃貸マンション・アパート、中古マンション・戸建ての一覧です。エリア・間取り・賃料・駅徒歩・こだわり条件で絞り込めます。",
  alternates: { canonical: "/properties" },
  openGraph: { ...BASE_OPEN_GRAPH, title: "物件一覧（賃貸・売買）", url: "/properties" },
};

export default async function PropertiesPage() {
  const properties = await getProperties();
  return (
    <div className="container page">
      <nav aria-label="パンくず" className="breadcrumb">
        <Link href="/">トップ</Link> / <span>物件一覧</span>
      </nav>
      <div className="page-head">
        <h1>物件一覧</h1>
        <p className="muted">全{properties.length}件（新着順）</p>
      </div>
      <h2 className="visually-hidden">物件の一覧</h2>
      <div className="with-sidebar">
        <FilterPanel title="条件で絞り込む">
          <PropertySearchForm />
        </FilterPanel>
        <div className="card-grid two">
          {properties.map((p, i) => (
            <PropertyCard key={p.id} p={p} priority={i < 2} />
          ))}
        </div>
      </div>
    </div>
  );
}
