// 求人詳細：generateStaticParams でビルド時に全件を静的生成（SSG）し、ISR で1時間ごとに更新
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BASE_OPEN_GRAPH } from "@/lib/site";
import { JobCard } from "@/components/cards";
import { getJob, getJobs } from "@/lib/cms";
import { formatDate, formatSalary, jobSummary, metaDescription } from "@/lib/format";

export const revalidate = 3600;
// ビルド時に無かったIDは、CMSに追加された新着としてリクエスト時に生成してキャッシュする
export const dynamicParams = true;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getJobs()).map((j) => ({ id: j.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const j = await getJob(id);
  if (!j) return { title: "求人が見つかりません" };
  const title = `${j.title}｜${j.company}（${j.employmentType}・${j.area}）`;
  const description = metaDescription(`${jobSummary(j)}。${j.description}`);
  return {
    title,
    description,
    alternates: { canonical: `/jobs/${j.id}` },
    // og:image はこのフォルダの opengraph-image.tsx から自動で付く
    openGraph: { ...BASE_OPEN_GRAPH, title, description, url: `/jobs/${j.id}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function JobDetail({ params }: Props) {
  const { id } = await params;
  const j = await getJob(id);
  if (!j) notFound();
  const related = (await getJobs()).filter((x) => x.id !== j.id && x.category === j.category).slice(0, 3);

  const rows: [string, string][] = [
    ["会社名", j.company],
    ["職種", j.category],
    ["雇用形態", j.employmentType],
    ["給与", formatSalary(j)],
    ["勤務地", `${j.address}（${j.station}）${j.remote ? "／リモート可" : ""}`],
    ["勤務時間", j.workingHours],
    ["休日", j.holidays],
    ["掲載日", formatDate(j.publishedAt)],
  ];

  return (
    <div className="container page">
      <nav aria-label="パンくず" className="breadcrumb">
        <Link href="/">トップ</Link> / <Link href="/jobs">求人一覧</Link> /{" "}
        <Link href={`/jobs/search?category=${encodeURIComponent(j.category)}`}>{j.category}</Link> / <span>{j.title}</span>
      </nav>
      <article className="detail">
        <div className="detail-main">
          <div className="detail-media short">
            <Image src={j.image} alt={`${j.category}の仕事のイメージ`} fill priority sizes="(max-width: 1024px) 100vw, 760px" />
            <span className="type-badge">{j.employmentType}</span>
          </div>
          <p className="card-eyebrow">
            {j.category}・{j.area}
          </p>
          <h1 className="detail-title">{j.title}</h1>
          <p className="card-company">{j.company}</p>
          <p className="detail-price job">{formatSalary(j)}</p>
          {j.tags.length > 0 && (
            <ul className="tag-list large">
              {j.tags.map((t) => (
                <li key={t} className={t === "リモート可" ? "accent" : undefined}>
                  {t}
                </li>
              ))}
            </ul>
          )}
          <h2>仕事の内容</h2>
          <p className="detail-text">{j.description}</p>
          <h2>募集要項</h2>
          <table className="spec">
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">応募資格</th>
                <td>
                  <ul className="plain">
                    {j.requirements.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </td>
              </tr>
              <tr>
                <th scope="row">待遇・福利厚生</th>
                <td>
                  <ul className="plain">
                    {j.benefits.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <aside className="detail-side">
          <div className="contact-box">
            <p className="contact-price job">{formatSalary(j)}</p>
            <p className="muted">
              {j.company}／{j.employmentType}
            </p>
            <button type="button" className="button primary job block" disabled>
              この求人に応募する
            </button>
            <p className="muted small">※デモのため送信できません</p>
          </div>
        </aside>
      </article>
      {related.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>同じ職種の求人</h2>
          </div>
          <div className="card-grid">
            {related.map((r) => (
              <JobCard key={r.id} j={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
