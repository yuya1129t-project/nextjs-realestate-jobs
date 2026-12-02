// 絞り込みの選択肢。URLのクエリはこの一覧にある値だけを受け付ける。
export const AREAS = ["中央", "あおば町", "さくら台", "みなと町", "ひばり丘", "いずみ野"] as const;

export const DEALS = [
  { value: "rent", label: "賃貸" },
  { value: "sale", label: "売買" },
] as const;

export const LAYOUTS = ["1K", "1LDK", "2LDK", "3LDK", "4LDK"] as const;

export const PROPERTY_FEATURES = [
  "ペット可",
  "駐車場あり",
  "オートロック",
  "バス・トイレ別",
  "南向き",
  "宅配ボックス",
  "角部屋",
  "インターネット無料",
  "築浅",
] as const;

export const WALK_OPTIONS = [5, 10, 15] as const;

export const PROPERTY_SORTS = [
  { value: "new", label: "新着順" },
  { value: "price-asc", label: "賃料・価格が安い順" },
  { value: "price-desc", label: "賃料・価格が高い順" },
  { value: "walk", label: "駅から近い順" },
] as const;

export const JOB_CATEGORIES = [
  "IT・エンジニア",
  "事務",
  "営業",
  "販売・接客",
  "製造",
  "物流",
  "介護・福祉",
  "建築・施工管理",
] as const;

export const EMPLOYMENT_TYPES = ["正社員", "契約社員", "パート・アルバイト", "業務委託"] as const;

export const JOB_TAGS = [
  "リモート可",
  "未経験歓迎",
  "土日休み",
  "残業少なめ",
  "交通費支給",
  "資格取得支援",
  "車通勤OK",
  "週3日からOK",
  "社会保険完備",
] as const;

/** 給与の下限。m＝月給・月額（万円）、h＝時給（円）。提示額の下限で比べる */
export const PAY_OPTIONS = [
  { value: "m20", label: "月給・月額20万円以上" },
  { value: "m25", label: "月給・月額25万円以上" },
  { value: "m30", label: "月給・月額30万円以上" },
  { value: "h1100", label: "時給1,100円以上" },
  { value: "h1200", label: "時給1,200円以上" },
  { value: "h1300", label: "時給1,300円以上" },
] as const;

export const JOB_SORTS = [
  { value: "new", label: "新着順" },
  { value: "salary-desc", label: "給与が高い順" },
] as const;
