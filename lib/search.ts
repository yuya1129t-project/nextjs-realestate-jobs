// キーワード検索・条件絞り込み（純粋関数。ページからもテストからも使う）
import {
  AREAS,
  DEALS,
  EMPLOYMENT_TYPES,
  JOB_CATEGORIES,
  JOB_SORTS,
  JOB_TAGS,
  LAYOUTS,
  PAY_OPTIONS,
  PROPERTY_FEATURES,
  PROPERTY_SORTS,
  WALK_OPTIONS,
} from "./options";
import type { Job, Property } from "./types";

export type RawParams = Record<string, string | string[] | undefined>;

// ---------- 共通 ----------

/** 全角英数・半角カナの揺れを吸収し、カタカナはひらがなに寄せて小文字化する */
export function normalizeText(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** 空白（全角含む）で区切った語の配列。最大5語・各40文字まで */
export function tokenize(q: string): string[] {
  return normalizeText(q)
    .split(/\s+/)
    .map((t) => t.slice(0, 40))
    .filter(Boolean)
    .slice(0, 5);
}

/** すべての語が対象の文字列のどこかに含まれていれば一致（AND検索） */
export function matchesKeywords(haystack: string, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  const h = normalizeText(haystack);
  return tokens.every((t) => h.includes(t));
}

function first(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

function many<T extends string>(v: string | string[] | undefined, allowed: readonly T[]): T[] {
  const values = (Array.isArray(v) ? v : v ? [v] : []).flatMap((x) => x.split(","));
  return allowed.filter((a) => values.includes(a));
}

function oneOf<T extends string>(v: string | string[] | undefined, allowed: readonly T[], fallback: T): T {
  const s = first(v);
  return (allowed as readonly string[]).includes(s) ? (s as T) : fallback;
}

/** 0以上の数値だけ受け付ける（空・不正値は undefined） */
function num(v: string | string[] | undefined): number | undefined {
  const s = first(v).normalize("NFKC").trim();
  if (s === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

// ---------- 物件 ----------

export type PropertySort = (typeof PROPERTY_SORTS)[number]["value"];
export type Deal = (typeof DEALS)[number]["value"];

export type PropertyCriteria = {
  q: string;
  deal?: Deal;
  areas: string[];
  layouts: string[];
  /** 万円（賃料は月額、売買は価格） */
  priceMin?: number;
  priceMax?: number;
  /** 駅徒歩（分）以内 */
  walkMax?: number;
  features: string[];
  sort: PropertySort;
};

export function parsePropertyCriteria(p: RawParams): PropertyCriteria {
  const dealValues = DEALS.map((d) => d.value);
  const deal = oneOf<Deal | "">(p.deal, [...dealValues, ""], "");
  const walk = num(p.walk);
  return {
    q: first(p.q).slice(0, 100),
    deal: deal || undefined,
    areas: many(p.area, AREAS),
    layouts: many(p.layout, LAYOUTS),
    priceMin: num(p.min),
    priceMax: num(p.max),
    walkMax: walk !== undefined && (WALK_OPTIONS as readonly number[]).includes(walk) ? walk : undefined,
    features: many(p.feature, PROPERTY_FEATURES),
    sort: oneOf(p.sort, PROPERTY_SORTS.map((s) => s.value), "new"),
  };
}

export function filterProperties(items: Property[], c: PropertyCriteria): Property[] {
  const tokens = tokenize(c.q);
  const result = items.filter((p) => {
    if (c.deal && p.deal !== c.deal) return false;
    if (c.areas.length && !c.areas.includes(p.area)) return false;
    if (c.layouts.length && !c.layouts.includes(p.layout)) return false;
    const man = p.price / 10000;
    if (c.priceMin !== undefined && man < c.priceMin) return false;
    if (c.priceMax !== undefined && man > c.priceMax) return false;
    if (c.walkMax !== undefined && p.walkMinutes > c.walkMax) return false;
    if (c.features.length && !c.features.every((f) => p.features.includes(f))) return false;
    const haystack = [p.deal === "rent" ? "賃貸" : "売買", p.title, p.category, p.area, p.address, p.station, p.layout, p.description, ...p.features].join(" ");
    return matchesKeywords(haystack, tokens);
  });
  return sortProperties(result, c.sort);
}

export function sortProperties(items: Property[], sort: PropertySort): Property[] {
  const arr = [...items];
  const tie = (a: Property, b: Property) => a.id.localeCompare(b.id);
  switch (sort) {
    case "price-asc":
      return arr.sort((a, b) => a.price - b.price || tie(a, b));
    case "price-desc":
      return arr.sort((a, b) => b.price - a.price || tie(a, b));
    case "walk":
      return arr.sort((a, b) => a.walkMinutes - b.walkMinutes || tie(a, b));
    default:
      return arr.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || tie(a, b));
  }
}

// ---------- 求人 ----------

export type JobSort = (typeof JOB_SORTS)[number]["value"];
export type Pay = (typeof PAY_OPTIONS)[number]["value"];

export type JobCriteria = {
  q: string;
  categories: string[];
  employmentTypes: string[];
  areas: string[];
  pay?: Pay;
  tags: string[];
  sort: JobSort;
};

export function parseJobCriteria(p: RawParams): JobCriteria {
  const pay = oneOf<Pay | "">(p.pay, [...PAY_OPTIONS.map((o) => o.value), ""], "");
  return {
    q: first(p.q).slice(0, 100),
    categories: many(p.category, JOB_CATEGORIES),
    employmentTypes: many(p.type, EMPLOYMENT_TYPES),
    areas: many(p.area, AREAS),
    pay: pay || undefined,
    tags: many(p.tag, JOB_TAGS),
    sort: oneOf(p.sort, JOB_SORTS.map((s) => s.value), "new"),
  };
}

/**
 * 給与の下限で絞る。月給・月額の条件なら時給の求人は対象外、時給の条件なら月給・月額の求人は対象外。
 * 提示額の下限が条件以上の求人だけを出す（「月給25万円以上」なら、最低でも25万円の求人）。
 */
export function matchesPay(job: Job, pay: Pay | undefined): boolean {
  if (!pay) return true;
  const kind = pay[0];
  const amount = Number(pay.slice(1));
  if (kind === "m") {
    return job.salaryType !== "時給" && job.salaryMin >= amount * 10000;
  }
  return job.salaryType === "時給" && job.salaryMin >= amount;
}

/** 並べ替え用の月額換算（時給は160時間で換算） */
export function monthlyEquivalent(job: Job): number {
  return job.salaryType === "時給" ? job.salaryMax * 160 : job.salaryMax;
}

export function filterJobs(items: Job[], c: JobCriteria): Job[] {
  const tokens = tokenize(c.q);
  const result = items.filter((j) => {
    if (c.categories.length && !c.categories.includes(j.category)) return false;
    if (c.employmentTypes.length && !c.employmentTypes.includes(j.employmentType)) return false;
    if (c.areas.length && !c.areas.includes(j.area)) return false;
    if (!matchesPay(j, c.pay)) return false;
    if (c.tags.length && !c.tags.every((t) => j.tags.includes(t))) return false;
    const haystack = [j.title, j.company, j.category, j.employmentType, j.area, j.station, j.description, ...j.tags].join(" ");
    return matchesKeywords(haystack, tokens);
  });
  const tie = (a: Job, b: Job) => a.id.localeCompare(b.id);
  if (c.sort === "salary-desc") {
    return result.sort((a, b) => monthlyEquivalent(b) - monthlyEquivalent(a) || tie(a, b));
  }
  return result.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || tie(a, b));
}

// ---------- 条件の要約（ページタイトル・見出し用） ----------

export function describePropertyCriteria(c: PropertyCriteria): string {
  const parts: string[] = [];
  if (c.q.trim()) parts.push(`「${c.q.trim()}」`);
  parts.push(...c.areas, ...c.layouts);
  if (c.priceMin !== undefined && c.priceMax !== undefined) parts.push(`${c.priceMin}〜${c.priceMax}万円`);
  else if (c.priceMin !== undefined) parts.push(`${c.priceMin}万円以上`);
  else if (c.priceMax !== undefined) parts.push(`${c.priceMax}万円以下`);
  if (c.walkMax !== undefined) parts.push(`駅徒歩${c.walkMax}分以内`);
  parts.push(...c.features);
  const deal = c.deal === "rent" ? "賃貸物件" : c.deal === "sale" ? "売買物件" : "物件";
  return parts.length ? `${parts.join("・")}の${deal}` : `すべての${deal}`;
}

export function describeJobCriteria(c: JobCriteria): string {
  const parts: string[] = [];
  if (c.q.trim()) parts.push(`「${c.q.trim()}」`);
  parts.push(...c.areas, ...c.categories, ...c.employmentTypes);
  if (c.pay) parts.push(PAY_OPTIONS.find((o) => o.value === c.pay)!.label);
  parts.push(...c.tags);
  return parts.length ? `${parts.join("・")}の求人` : "すべての求人";
}

/** 条件が1つでも付いているか（検索結果ページを noindex にする判定に使う） */
export function hasPropertyFilters(c: PropertyCriteria): boolean {
  return Boolean(
    c.q.trim() || c.deal || c.areas.length || c.layouts.length || c.priceMin !== undefined || c.priceMax !== undefined || c.walkMax !== undefined || c.features.length,
  );
}

export function hasJobFilters(c: JobCriteria): boolean {
  return Boolean(c.q.trim() || c.categories.length || c.employmentTypes.length || c.areas.length || c.pay || c.tags.length);
}
