import Image from "next/image";
import Link from "next/link";
import { formatPropertyPrice, formatSalary, propertyAge } from "@/lib/format";
import type { Job, Property } from "@/lib/types";

/** 一覧のカード画像（見出しと同じ内容を読み上げないよう、飾りとして alt は空）。カードの幅（PC 3列・タブレット2列・スマホ1列）に合わせて sizes を指定 */
const CARD_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px";

export function PropertyCard({ p, priority = false }: { p: Property; priority?: boolean }) {
  return (
    <article className="card">
      <Link href={`/properties/${p.id}`} className="card-link">
        <div className="card-media">
          <Image src={p.image} alt="" fill sizes={CARD_SIZES} priority={priority} />
          <span className={`deal-badge ${p.deal}`}>{p.deal === "rent" ? "賃貸" : "売買"}</span>
        </div>
        <div className="card-body">
          <p className="card-eyebrow">
            {p.category}・{p.area}
          </p>
          <h3 className="card-title">{p.title}</h3>
          <p className="card-price">{formatPropertyPrice(p)}</p>
          <ul className="card-meta">
            <li>
              {p.station} 徒歩{p.walkMinutes}分
            </li>
            <li>
              {p.layout}・{p.sizeSqm}㎡・{propertyAge(p)}
            </li>
          </ul>
          {p.features.length > 0 && (
            <ul className="tag-list">
              {p.features.slice(0, 3).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </article>
  );
}

export function JobCard({ j, priority = false }: { j: Job; priority?: boolean }) {
  return (
    <article className="card">
      <Link href={`/jobs/${j.id}`} className="card-link">
        <div className="card-media short">
          <Image src={j.image} alt="" fill sizes={CARD_SIZES} priority={priority} />
          <span className="type-badge">{j.employmentType}</span>
        </div>
        <div className="card-body">
          <p className="card-eyebrow">
            {j.category}・{j.area}
          </p>
          <h3 className="card-title">{j.title}</h3>
          <p className="card-company">{j.company}</p>
          <p className="card-price job">{formatSalary(j)}</p>
          {j.tags.length > 0 && (
            <ul className="tag-list">
              {j.tags.slice(0, 3).map((t) => (
                <li key={t} className={t === "リモート可" ? "accent" : undefined}>
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </article>
  );
}
