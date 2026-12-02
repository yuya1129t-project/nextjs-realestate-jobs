import type { Job, Property } from "./types";

const yen = new Intl.NumberFormat("ja-JP");

/** 物件の賃料・価格の表示（賃貸は「6.9万円/月」、売買は「3,610万円」） */
export function formatPropertyPrice(p: Property): string {
  if (p.deal === "rent") {
    const man = Math.round((p.price / 10000) * 10) / 10;
    return `${man}万円/月`;
  }
  return `${yen.format(Math.round(p.price / 10000))}万円`;
}

export function formatSalary(j: Job): string {
  if (j.salaryType === "時給") {
    return `時給${yen.format(j.salaryMin)}〜${yen.format(j.salaryMax)}円`;
  }
  const min = Math.round(j.salaryMin / 1000) / 10;
  const max = Math.round(j.salaryMax / 1000) / 10;
  return `${j.salaryType}${min}〜${max}万円`;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

export function propertyAge(p: Property, now = new Date().getFullYear()): string {
  const age = now - p.builtYear;
  return age <= 0 ? "新築" : `築${age}年`;
}

export function propertySummary(p: Property): string {
  return `${p.station} 徒歩${p.walkMinutes}分／${p.layout}・${p.sizeSqm}㎡／${formatPropertyPrice(p)}`;
}

export function jobSummary(j: Job): string {
  return `${j.company}／${j.employmentType}／${formatSalary(j)}／${j.area}`;
}

/** meta description 用：末尾の注記（架空の〜）を外し、120文字以内で文の切れ目に合わせて切る */
export function metaDescription(text: string, max = 120): string {
  const t = text.replace(/（架空の[^）]*）/g, "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = cut.lastIndexOf("。");
  return end > max / 2 ? cut.slice(0, end + 1) : `${cut.slice(0, max - 1)}…`;
}
