// 物件詳細：generateStaticParams でビルド時に全件を静的生成（SSG）し、ISR で1時間ごとに更新
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BASE_OPEN_GRAPH } from "@/lib/site";
import { PropertyCard } from "@/components/cards";
import { getProperties, getProperty } from "@/lib/cms";
import { formatDate, formatPropertyPrice, metaDescription, propertyAge, propertySummary } from "@/lib/format";

export const revalidate = 3600;
// ビルド時に無かったIDは、CMSに追加された新着としてリクエスト時に生成してキャッシュする
export const dynamicParams = true;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getProperties()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await getProperty(id);
  if (!p) return { title: "物件が見つかりません" };
  const title = `${p.title}（${p.area}・${p.category}）`;
  const description = metaDescription(`${propertySummary(p)}。${p.description}`);
  return {
    title,
    description,
    alternates: { canonical: `/properties/${p.id}` },
    // og:image はこのフォルダの opengraph-image.tsx から自動で付く
    openGraph: { ...BASE_OPEN_GRAPH, title, description, url: `/properties/${p.id}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PropertyDetail({ params }: Props) {
  const { id } = await params;
  const p = await getProperty(id);
  if (!p) notFound();
  const related = (await getProperties()).filter((x) => x.id !== p.id && (x.area === p.area || x.layout === p.layout)).slice(0, 3);

  const rows: [string, string][] = [
    [p.deal === "rent" ? "賃料" : "価格", formatPropertyPrice(p)],
    ...(p.deal === "rent" ? ([["管理費・共益費", `${p.managementFee.toLocaleString("ja-JP")}円`]] as [string, string][]) : []),
    ["種別", p.category],
    ["所在地", p.address],
    ["交通", `${p.station} 徒歩${p.walkMinutes}分`],
    ["間取り", p.layout],
    [p.category.includes("戸建て") ? "建物面積" : "専有面積", `${p.sizeSqm}㎡`],
    ["築年", `${p.builtYear}年（${propertyAge(p)}）`],
    ["掲載日", formatDate(p.publishedAt)],
  ];

  return (
    <div className="container page">
      <nav aria-label="パンくず" className="breadcrumb">
        <Link href="/">トップ</Link> / <Link href="/properties">物件一覧</Link> /{" "}
        <Link href={`/properties/search?area=${encodeURIComponent(p.area)}`}>{p.area}</Link> / <span>{p.title}</span>
      </nav>
      <article className="detail">
        <div className="detail-main">
          <div className="detail-media">
            <Image src={p.image} alt={`${p.title}の外観イメージ`} fill priority sizes="(max-width: 1024px) 100vw, 760px" />
            <span className={`deal-badge ${p.deal}`}>{p.deal === "rent" ? "賃貸" : "売買"}</span>
          </div>
          <p className="card-eyebrow">
            {p.category}・{p.area}
          </p>
          <h1 className="detail-title">{p.title}</h1>
          <p className="detail-price">{formatPropertyPrice(p)}</p>
          {p.features.length > 0 && (
            <ul className="tag-list large">
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          <h2>物件の紹介</h2>
          <p className="detail-text">{p.description}</p>
          <h2>物件の概要</h2>
          <table className="spec">
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside className="detail-side">
          <div className="contact-box">
            <p className="contact-price">{formatPropertyPrice(p)}</p>
            <p className="muted">
              {p.layout}・{p.sizeSqm}㎡／{p.station} 徒歩{p.walkMinutes}分
            </p>
            <button type="button" className="button primary block" disabled>
              内見・お問い合わせ
            </button>
            <p className="muted small">※デモのため送信できません</p>
          </div>
        </aside>
      </article>
      {related.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>似た条件の物件</h2>
          </div>
          <div className="card-grid">
            {related.map((r) => (
              <PropertyCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
