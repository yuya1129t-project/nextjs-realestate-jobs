import Link from "next/link";
import { DEALS, PAY_OPTIONS } from "@/lib/options";
import type { JobCriteria, PropertyCriteria } from "@/lib/search";

type Entry = { key: string; value: string; label: string };

export function propertyEntries(c: PropertyCriteria): Entry[] {
  const e: Entry[] = [];
  if (c.q.trim()) e.push({ key: "q", value: c.q, label: `「${c.q.trim()}」` });
  if (c.deal) e.push({ key: "deal", value: c.deal, label: DEALS.find((d) => d.value === c.deal)!.label });
  c.areas.forEach((v) => e.push({ key: "area", value: v, label: v }));
  c.layouts.forEach((v) => e.push({ key: "layout", value: v, label: v }));
  if (c.priceMin !== undefined) e.push({ key: "min", value: String(c.priceMin), label: `${c.priceMin}万円以上` });
  if (c.priceMax !== undefined) e.push({ key: "max", value: String(c.priceMax), label: `${c.priceMax}万円以下` });
  if (c.walkMax !== undefined) e.push({ key: "walk", value: String(c.walkMax), label: `駅徒歩${c.walkMax}分以内` });
  c.features.forEach((v) => e.push({ key: "feature", value: v, label: v }));
  return e;
}

export function jobEntries(c: JobCriteria): Entry[] {
  const e: Entry[] = [];
  if (c.q.trim()) e.push({ key: "q", value: c.q, label: `「${c.q.trim()}」` });
  c.categories.forEach((v) => e.push({ key: "category", value: v, label: v }));
  c.employmentTypes.forEach((v) => e.push({ key: "type", value: v, label: v }));
  c.areas.forEach((v) => e.push({ key: "area", value: v, label: v }));
  if (c.pay) e.push({ key: "pay", value: c.pay, label: PAY_OPTIONS.find((o) => o.value === c.pay)!.label });
  c.tags.forEach((v) => e.push({ key: "tag", value: v, label: v }));
  return e;
}

function hrefWithout(basePath: string, entries: Entry[], remove: Entry | null, sort: string): string {
  const qs = new URLSearchParams();
  for (const e of entries) {
    if (remove && e.key === remove.key && e.value === remove.value) continue;
    qs.append(e.key, e.value);
  }
  if (sort !== "new") qs.set("sort", sort);
  const s = qs.toString();
  return s ? `${basePath}?${s}` : basePath;
}

/** 選択中の条件をチップで表示し、×で1つずつ外せるようにする */
export function ActiveFilters({ basePath, entries, sort }: { basePath: string; entries: Entry[]; sort: string }) {
  if (entries.length === 0) return null;
  return (
    <div className="active-filters">
      <span className="muted">絞り込み中：</span>
      <ul>
        {entries.map((e) => (
          <li key={`${e.key}-${e.value}`}>
            <Link href={hrefWithout(basePath, entries, e, sort)} aria-label={`${e.label}の条件を外す`}>
              {e.label}
              <span aria-hidden="true">×</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href={hrefWithout(basePath, [], null, sort)} className="clear">
        すべて解除
      </Link>
    </div>
  );
}
