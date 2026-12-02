// トップページ：SSG＋ISR（1時間ごとに再生成）
import type { Metadata } from "next";
import Link from "next/link";
import { JobCard, PropertyCard } from "@/components/cards";
import { getJobs, getProperties } from "@/lib/cms";
import { AREAS, JOB_CATEGORIES } from "@/lib/options";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [properties, jobs] = await Promise.all([getProperties(), getJobs()]);
  const rentCount = properties.filter((p) => p.deal === "rent").length;
  const saleCount = properties.length - rentCount;

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>
            ほしぞら市で、
            <br className="sp-only" />
            住まいと仕事を探す。
          </h1>
          <p className="hero-lead">
            賃貸・売買あわせて{properties.length}件の物件と、{jobs.length}件の求人を掲載中。エリアや条件で絞り込めます。
          </p>
          <div className="hero-search">
            <form action="/properties/search" method="get" role="search" aria-label="物件をキーワードで探す" className="quick-search">
              <label htmlFor="hero-pq">住まいを探す</label>
              <div className="quick-row">
                <input id="hero-pq" name="q" type="search" placeholder="駅名・エリア・条件" />
                <button type="submit" className="button primary">
                  検索
                </button>
              </div>
            </form>
            <form action="/jobs/search" method="get" role="search" aria-label="求人をキーワードで探す" className="quick-search job">
              <label htmlFor="hero-jq">仕事を探す</label>
              <div className="quick-row">
                <input id="hero-jq" name="q" type="search" placeholder="職種・会社名・キーワード" />
                <button type="submit" className="button primary job">
                  検索
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>エリアから探す</h2>
        </div>
        <ul className="area-links">
          {AREAS.map((a) => (
            <li key={a}>
              <Link href={`/properties/search?area=${encodeURIComponent(a)}`}>
                <strong>{a}</strong>
                <span>{properties.filter((p) => p.area === a).length}件の物件</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>新着の物件</h2>
          <p className="muted">
            賃貸{rentCount}件・売買{saleCount}件
          </p>
          <Link href="/properties" className="more">
            物件をすべて見る →
          </Link>
        </div>
        <div className="card-grid">
          {properties.slice(0, 6).map((p, i) => (
            <PropertyCard key={p.id} p={p} priority={i < 3} />
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>新着の求人</h2>
          <Link href="/jobs" className="more">
            求人をすべて見る →
          </Link>
        </div>
        <ul className="chip-links">
          {JOB_CATEGORIES.map((c) => (
            <li key={c}>
              <Link href={`/jobs/search?category=${encodeURIComponent(c)}`}>{c}</Link>
            </li>
          ))}
        </ul>
        <div className="card-grid">
          {jobs.slice(0, 6).map((j) => (
            <JobCard key={j.id} j={j} />
          ))}
        </div>
      </section>
    </>
  );
}
