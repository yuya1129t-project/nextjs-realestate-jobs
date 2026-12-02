import { describe, expect, it } from "vitest";
import jobsJson from "@/data/jobs.json";
import propertiesJson from "@/data/properties.json";
import {
  describeJobCriteria,
  describePropertyCriteria,
  filterJobs,
  filterProperties,
  hasJobFilters,
  hasPropertyFilters,
  matchesKeywords,
  matchesPay,
  normalizeText,
  parseJobCriteria,
  parsePropertyCriteria,
  tokenize,
} from "@/lib/search";
import { metaDescription, propertyAge } from "@/lib/format";
import type { Job, Property } from "@/lib/types";

const properties = propertiesJson as Property[];
const jobs = jobsJson as Job[];

function prop(over: Partial<Property>): Property {
  return {
    id: "x",
    title: "テスト物件",
    deal: "rent",
    category: "賃貸マンション",
    city: "ほしぞら市",
    area: "中央",
    address: "ほしぞら市中央1丁目",
    station: "ほしぞら中央駅",
    walkMinutes: 5,
    price: 70000,
    managementFee: 3000,
    layout: "1LDK",
    sizeSqm: 35,
    builtYear: 2015,
    features: [],
    image: "/x.jpg",
    description: "",
    publishedAt: "2026-11-01",
    ...over,
  };
}

function job(over: Partial<Job>): Job {
  return {
    id: "y",
    title: "テスト求人",
    company: "株式会社サンプル",
    category: "事務",
    employmentType: "正社員",
    city: "ほしぞら市",
    area: "中央",
    address: "ほしぞら市中央1丁目",
    station: "ほしぞら中央駅",
    salaryType: "月給",
    salaryMin: 200000,
    salaryMax: 250000,
    remote: false,
    tags: [],
    workingHours: "",
    holidays: "",
    image: "/y.jpg",
    description: "",
    requirements: [],
    benefits: [],
    publishedAt: "2026-11-01",
    ...over,
  };
}

describe("キーワードの正規化", () => {
  it("全角英数・カタカナの揺れを吸収する", () => {
    expect(normalizeText("ＬＤＫ　マンション")).toBe("ldk まんしょん");
    expect(matchesKeywords("賃貸マンション 2LDK", tokenize("まんしょん ２ｌｄｋ"))).toBe(true);
  });

  it("複数語はAND検索になる", () => {
    expect(matchesKeywords("ペット可 南向き", tokenize("ペット 南向き"))).toBe(true);
    expect(matchesKeywords("ペット可 北向き", tokenize("ペット 南向き"))).toBe(false);
  });

  it("空のキーワードはすべて一致、語数は5語まで", () => {
    expect(matchesKeywords("なんでも", tokenize("   "))).toBe(true);
    expect(tokenize("a b c d e f g")).toHaveLength(5);
  });
});

describe("物件の条件の読み取り", () => {
  it("一覧にない値・不正な数値は捨てる", () => {
    const c = parsePropertyCriteria({ area: ["中央", "存在しない町"], layout: "9LDK", min: "-3", max: "abc", walk: "7", deal: "lease", sort: "xxx" });
    expect(c.areas).toEqual(["中央"]);
    expect(c.layouts).toEqual([]);
    expect(c.priceMin).toBeUndefined();
    expect(c.priceMax).toBeUndefined();
    expect(c.walkMax).toBeUndefined();
    expect(c.deal).toBeUndefined();
    expect(c.sort).toBe("new");
  });

  it("全角数字・カンマ区切りの複数値も受け付ける", () => {
    const c = parsePropertyCriteria({ max: "８", area: "中央,さくら台", walk: "10" });
    expect(c.priceMax).toBe(8);
    expect(c.areas).toEqual(["中央", "さくら台"]);
    expect(c.walkMax).toBe(10);
  });
});

describe("物件の絞り込み", () => {
  const items = [
    prop({ id: "a", area: "中央", price: 60000, walkMinutes: 3, features: ["ペット可"], publishedAt: "2026-11-03" }),
    prop({ id: "b", area: "さくら台", price: 90000, walkMinutes: 12, layout: "2LDK", publishedAt: "2026-11-02" }),
    prop({ id: "c", area: "中央", deal: "sale", price: 25000000, walkMinutes: 8, layout: "3LDK", features: ["ペット可", "南向き"], publishedAt: "2026-11-01" }),
  ];

  it("エリア・種別・価格帯で絞る", () => {
    const c = parsePropertyCriteria({ area: "中央", deal: "rent", max: "7" });
    expect(filterProperties(items, c).map((p) => p.id)).toEqual(["a"]);
  });

  it("こだわり条件はすべて満たすものだけ", () => {
    const c = parsePropertyCriteria({ feature: ["ペット可", "南向き"] });
    expect(filterProperties(items, c).map((p) => p.id)).toEqual(["c"]);
  });

  it("駅徒歩と並び順", () => {
    expect(filterProperties(items, parsePropertyCriteria({ walk: "10" })).map((p) => p.id)).toEqual(["a", "c"]);
    expect(filterProperties(items, parsePropertyCriteria({ sort: "price-desc" })).map((p) => p.id)).toEqual(["c", "b", "a"]);
    expect(filterProperties(items, parsePropertyCriteria({ sort: "walk" })).map((p) => p.id)).toEqual(["a", "c", "b"]);
    expect(filterProperties(items, parsePropertyCriteria({})).map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("同梱データでも、条件に合うものだけが返る", () => {
    const c = parsePropertyCriteria({ deal: "rent", layout: ["2LDK", "3LDK"], max: "12" });
    const result = filterProperties(properties, c);
    expect(result.length).toBeGreaterThan(0);
    for (const p of result) {
      expect(p.deal).toBe("rent");
      expect(["2LDK", "3LDK"]).toContain(p.layout);
      expect(p.price).toBeLessThanOrEqual(120000);
    }
  });

  it("キーワード「賃貸」「売買」で区分が引ける", () => {
    expect(filterProperties(properties, parsePropertyCriteria({ q: "売買" })).every((p) => p.deal === "sale")).toBe(true);
    expect(filterProperties(properties, parsePropertyCriteria({ q: "売買" })).length).toBe(properties.filter((p) => p.deal === "sale").length);
  });

  it("入力欄の例文（ペット可 2LDK／事務 土日休み）で結果が出る", () => {
    expect(filterProperties(properties, parsePropertyCriteria({ q: "ペット可 2LDK" })).length).toBeGreaterThan(0);
    expect(filterJobs(jobs, parseJobCriteria({ q: "事務 土日休み" })).length).toBeGreaterThan(0);
  });

  it("条件の要約と、検索結果を noindex にする判定", () => {
    const c = parsePropertyCriteria({ area: "中央", layout: "1LDK", deal: "rent", feature: "ペット可" });
    expect(describePropertyCriteria(c)).toBe("中央・1LDK・ペット可の賃貸物件");
    expect(describePropertyCriteria(parsePropertyCriteria({ max: "12" }))).toBe("12万円以下の物件");
    expect(describePropertyCriteria(parsePropertyCriteria({ min: "5", max: "8" }))).toBe("5〜8万円の物件");
    expect(hasPropertyFilters(c)).toBe(true);
    expect(hasPropertyFilters(parsePropertyCriteria({ sort: "walk" }))).toBe(false);
  });
});

describe("求人の絞り込み", () => {
  it("給与の下限：提示額の下限で比べ、月給と時給を混ぜない", () => {
    const monthly = job({ salaryType: "月給", salaryMin: 250000, salaryMax: 330000 });
    const hourly = job({ salaryType: "時給", salaryMin: 1200, salaryMax: 1250 });
    expect(matchesPay(monthly, "m25")).toBe(true);
    // 上限は33万円でも、下限が25万円なので「30万円以上」には出さない
    expect(matchesPay(monthly, "m30")).toBe(false);
    expect(matchesPay(hourly, "m20")).toBe(false);
    expect(matchesPay(hourly, "h1200")).toBe(true);
    expect(matchesPay(hourly, "h1300")).toBe(false);
    expect(matchesPay(monthly, "h1100")).toBe(false);
    expect(matchesPay(hourly, undefined)).toBe(true);
  });

  it("職種・雇用形態・タグ・キーワード（会社名）で絞る", () => {
    const items = [
      job({ id: "1", category: "IT・エンジニア", tags: ["リモート可"], company: "株式会社サンプルシステムズ" }),
      job({ id: "2", category: "事務", employmentType: "パート・アルバイト", salaryType: "時給", salaryMin: 1100, salaryMax: 1200 }),
      job({ id: "3", category: "IT・エンジニア", employmentType: "業務委託", salaryType: "月額", salaryMin: 400000, salaryMax: 450000 }),
    ];
    expect(filterJobs(items, parseJobCriteria({ category: "IT・エンジニア", tag: "リモート可" })).map((j) => j.id)).toEqual(["1"]);
    expect(filterJobs(items, parseJobCriteria({ type: "パート・アルバイト" })).map((j) => j.id)).toEqual(["2"]);
    expect(filterJobs(items, parseJobCriteria({ q: "システムズ" })).map((j) => j.id)).toEqual(["1"]);
    // 給与が高い順：時給は160時間で月額に換算して比べる（1,200円×160＝19.2万円）
    expect(filterJobs(items, parseJobCriteria({ sort: "salary-desc" })).map((j) => j.id)).toEqual(["3", "1", "2"]);
  });

  it("同梱データでも、条件に合うものだけが返る", () => {
    const c = parseJobCriteria({ type: "正社員", pay: "m30" });
    const result = filterJobs(jobs, c);
    expect(result.length).toBeGreaterThan(0);
    for (const j of result) {
      expect(j.employmentType).toBe("正社員");
      expect(j.salaryMin).toBeGreaterThanOrEqual(300000);
    }
    expect(describeJobCriteria(c)).toBe("正社員・月給・月額30万円以上の求人");
    expect(hasJobFilters(c)).toBe(true);
  });
});

describe("メタ情報の文", () => {
  it("注記を外し、長い文は文の切れ目で切る", () => {
    expect(metaDescription("駅から近い物件です。（架空の物件です）")).toBe("駅から近い物件です。");
    const long = "あ".repeat(80) + "。" + "い".repeat(80) + "。";
    expect(metaDescription(long)).toBe("あ".repeat(80) + "。");
    expect(metaDescription("う".repeat(200))).toHaveLength(120);
  });

  it("築年数の表示", () => {
    expect(propertyAge(prop({ builtYear: 2026 }), 2026)).toBe("新築");
    expect(propertyAge(prop({ builtYear: 2016 }), 2026)).toBe("築10年");
  });
});
