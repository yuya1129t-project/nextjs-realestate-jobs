// ダミーデータ（モックCMSの中身）を作るスクリプト。
// 地名・駅名・会社名はすべて架空。実在の会社名・住所・電話番号は使わない。
// 駅名は架空の「ほしぞら市」の名前を付けた形にして、実在の駅名と重ならないようにしている。
// 実行: node scripts/generate-data.mjs
import { writeFileSync } from "node:fs";

const CITY = "ほしぞら市";
const AREAS = [
  { name: "中央", station: "ほしぞら中央駅" },
  { name: "あおば町", station: "ほしぞら東駅" },
  { name: "さくら台", station: "ほしぞら西駅" },
  { name: "みなと町", station: "ほしぞら港駅" },
  { name: "ひばり丘", station: "ほしぞら北駅" },
  { name: "いずみ野", station: "ほしぞら南駅" },
];

// 決定的な疑似乱数（毎回同じデータになるように）
let seed = 20261202;
const rand = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max, step) => Math.round((min + rand() * (max - min)) / step) * step;
const pad = (n, w = 3) => String(n).padStart(w, "0");
const dateOf = (daysAgo) => {
  const d = new Date(Date.UTC(2026, 10, 30));
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

// ---------------- 物件 ----------------
const PROPERTY_FEATURES = ["ペット可", "駐車場あり", "オートロック", "バス・トイレ別", "南向き", "宅配ボックス", "角部屋", "インターネット無料"];
// 戸建てには付けない設備（共用部の設備・賃貸向けの条件）
const NOT_FOR_HOUSE = ["オートロック", "宅配ボックス", "角部屋", "インターネット無料", "ペット可"];
const BUILDING_NAMES = ["ステラ", "グランメゾン", "コート", "レジデンス", "ハイツ", "テラス", "ヴィラ", "パークサイド"];
const rentLayouts = [
  { layout: "1K", size: [20, 27], rent: [42000, 62000] },
  { layout: "1LDK", size: [32, 42], rent: [62000, 88000] },
  { layout: "2LDK", size: [50, 62], rent: [82000, 118000] },
  { layout: "3LDK", size: [64, 78], rent: [105000, 148000] },
];
const saleKinds = [
  { category: "中古マンション", layout: "3LDK", size: [62, 80], price: [18000000, 36000000] },
  { category: "新築戸建て", layout: "4LDK", size: [95, 115], price: [32000000, 46000000] },
  { category: "中古戸建て", layout: "4LDK", size: [88, 120], price: [14000000, 28000000] },
];
const WHO = { "1K": "一人暮らし", "1LDK": "一人暮らしや二人暮らし" };

const properties = [];
for (let i = 1; i <= 24; i++) {
  const area = AREAS[(i - 1) % AREAS.length];
  const isSale = i % 4 === 0;
  const base = isSale ? pick(saleKinds) : pick(rentLayouts);
  const size = Math.round((base.size[0] + rand() * (base.size[1] - base.size[0])) * 10) / 10;
  const price = isSale ? between(base.price[0], base.price[1], 100000) : between(base.rent[0], base.rent[1], 1000);
  const isNewHouse = isSale && base.category === "新築戸建て";
  const isHouse = isSale && base.category !== "中古マンション";
  const builtYear = isNewHouse ? 2026 : 1998 + Math.floor(rand() * 28);
  const features = PROPERTY_FEATURES.filter((f) => rand() < 0.38 && !(isHouse && NOT_FOR_HOUSE.includes(f)));
  if (builtYear >= 2021 && !isNewHouse) features.push("築浅");
  const category = isSale ? base.category : base.layout === "1K" ? "賃貸アパート" : "賃貸マンション";
  const chome = 1 + Math.floor(rand() * 5);
  // 建物名は (i mod 8, i mod 6) の組み合わせで24件すべて別の名前になる
  const building = `${BUILDING_NAMES[(i - 1) % BUILDING_NAMES.length]}${area.name.replace("町", "")}`;
  const floor = category === "賃貸アパート" ? 1 + Math.floor(rand() * 2) : 2 + Math.floor(rand() * 8);
  let title;
  if (isHouse) title = `${area.name}${chome}丁目 ${category} ${base.layout}`;
  else if (isSale) title = `${building} ${base.layout}`;
  else title = `${building} ${floor}階 ${base.layout}`;
  const walk = 2 + Math.floor(rand() * 16);
  properties.push({
    id: `p${pad(i)}`,
    title,
    deal: isSale ? "sale" : "rent",
    category,
    city: CITY,
    area: area.name,
    address: `${CITY}${area.name}${chome}丁目`,
    station: area.station,
    walkMinutes: walk,
    price,
    managementFee: isSale ? 0 : between(2000, 8000, 500),
    layout: base.layout,
    sizeSqm: size,
    builtYear,
    features,
    // 戸建ては家のイラスト（04・08）、それ以外は集合住宅のイラスト
    image: `/images/properties/p-${pad(isHouse ? [4, 8][(i / 4) % 2] : [1, 2, 3, 5, 6, 7][i % 6], 2)}.jpg`,
    description:
      `${area.station}から徒歩${walk}分の${category}です。` +
      (features.length ? `${features.slice(0, 3).join("・")}など、暮らしやすい条件がそろっています。` : "シンプルで使いやすい間取りです。") +
      `周辺にはスーパーや公園があり、${WHO[base.layout] ?? "ファミリー"}に向いています。（架空の物件です）`,
    publishedAt: dateOf(i * 2),
  });
}

// ---------------- 求人 ----------------
const COMPANIES = [
  { name: "株式会社サンプル精工", industry: "製造", image: 3 },
  { name: "サンプル運輸株式会社", industry: "物流", image: 2 },
  { name: "株式会社デモ商事", industry: "営業", image: 4 },
  { name: "サンプルケア株式会社", industry: "介護・福祉", image: 8 },
  { name: "株式会社サンプルシステムズ", industry: "IT・エンジニア", image: 1 },
  { name: "デモフーズ株式会社", industry: "販売・接客", image: 6 },
  { name: "株式会社デモ会計サービス", industry: "事務", image: 5 },
  { name: "サンプル建設株式会社", industry: "建築・施工管理", image: 7 },
];
const JOB_TITLES = {
  "製造": ["製造スタッフ（部品の組立・検査）", "品質管理スタッフ", "機械オペレーター"],
  "物流": ["配送ドライバー（ルート配送）", "倉庫内ピッキング・梱包", "配車・運行管理スタッフ"],
  "営業": ["法人営業（既存顧客中心）", "営業アシスタント", "インサイドセールス"],
  "介護・福祉": ["介護スタッフ（デイサービス）", "生活相談員", "訪問介護スタッフ"],
  "IT・エンジニア": ["Webエンジニア（Next.js / TypeScript）", "社内SE・ヘルプデスク", "QAエンジニア"],
  "販売・接客": ["店舗スタッフ（食品販売）", "店長候補", "キッチンスタッフ"],
  "事務": ["一般事務（経理補助）", "受付・事務スタッフ", "データ入力スタッフ"],
  "建築・施工管理": ["施工管理（住宅リフォーム）", "CADオペレーター", "現場作業スタッフ"],
};
// 職種ごとに自然な雇用形態だけを選ぶ
const EMPLOYMENT_BY_CATEGORY = {
  "製造": ["正社員", "契約社員", "パート・アルバイト"],
  "物流": ["正社員", "契約社員", "パート・アルバイト"],
  "営業": ["正社員", "正社員", "業務委託"],
  "介護・福祉": ["正社員", "パート・アルバイト"],
  "IT・エンジニア": ["正社員", "業務委託"],
  "販売・接客": ["正社員", "パート・アルバイト", "パート・アルバイト"],
  "事務": ["正社員", "契約社員", "パート・アルバイト", "業務委託"],
  "建築・施工管理": ["正社員", "契約社員"],
};
// 正社員の募集が普通の職種
const FULLTIME_TITLES = ["店長候補", "施工管理（住宅リフォーム）", "生活相談員"];
// 月給の下限の幅（職種ごと）
const MONTHLY_BY_CATEGORY = {
  "製造": [200000, 250000],
  "物流": [210000, 270000],
  "営業": [220000, 300000],
  "介護・福祉": [210000, 260000],
  "IT・エンジニア": [260000, 380000],
  "販売・接客": [200000, 240000],
  "事務": [180000, 220000],
  "建築・施工管理": [240000, 320000],
};
// 業務委託の月額の下限の幅
const CONTRACT_BY_CATEGORY = {
  "営業": [300000, 420000],
  "IT・エンジニア": [400000, 580000],
  "事務": [150000, 220000],
};
const OFFICE = ["営業", "IT・エンジニア", "事務"];
// 業務委託には付けない（雇用の場合だけの条件）
const EMPLOYEE_ONLY_TAGS = ["未経験歓迎", "残業少なめ", "交通費支給", "資格取得支援", "車通勤OK", "社会保険完備"];
const OPTIONAL_TAGS = ["未経験歓迎", "残業少なめ", "交通費支給", "資格取得支援", "車通勤OK", "週3日からOK"];

const jobs = [];
for (let i = 1; i <= 24; i++) {
  const company = COMPANIES[(i - 1) % COMPANIES.length];
  const area = AREAS[(i * 5) % AREAS.length];
  const title = JOB_TITLES[company.industry][Math.floor((i - 1) / COMPANIES.length) % 3];
  const employmentType = FULLTIME_TITLES.includes(title) ? "正社員" : pick(EMPLOYMENT_BY_CATEGORY[company.industry]);
  const isPart = employmentType === "パート・アルバイト";
  const isContract = employmentType === "業務委託";

  let salaryType, salaryMin, salaryMax;
  if (isPart) {
    salaryType = "時給";
    salaryMin = between(1180, 1350, 10);
    salaryMax = salaryMin + between(0, 200, 10);
  } else if (isContract) {
    salaryType = "月額";
    const [lo, hi] = CONTRACT_BY_CATEGORY[company.industry];
    salaryMin = between(lo, hi, 10000);
    salaryMax = salaryMin + between(50000, 150000, 10000);
  } else {
    salaryType = "月給";
    const [lo, hi] = MONTHLY_BY_CATEGORY[company.industry];
    salaryMin = between(lo, hi, 5000);
    salaryMax = salaryMin + between(20000, 80000, 5000);
  }

  const holidays = isContract
    ? "稼働日は相談（土日は原則休み）"
    : isPart
      ? "シフト制（週3日〜）"
      : pick(["土日祝", "土日祝・夏季・年末年始", "シフト制（月8日以上）"]);
  const remote = company.industry === "IT・エンジニア" || (company.industry === "事務" && i % 2 === 0) || (company.industry === "営業" && i % 3 === 0);

  // タグは条件の中身とそろえる（休日・雇用形態から決まるものは乱数で付けない）
  const tags = OPTIONAL_TAGS.filter(
    (t) => rand() < 0.4 && (t !== "週3日からOK" || isPart) && !(isContract && EMPLOYEE_ONLY_TAGS.includes(t)),
  );
  if (holidays.startsWith("土日")) tags.unshift("土日休み");
  if (!isContract && !isPart) tags.push("社会保険完備");
  if (remote) tags.unshift("リモート可");

  const benefits = isContract
    ? ["報酬は月末締め・翌月末払い", remote ? "リモート中心で稼働できます" : "稼働時間は相談できます"]
    : [
        tags.includes("交通費支給") ? "交通費支給（上限あり）" : null,
        tags.includes("社会保険完備") ? "各種社会保険完備" : "社会保険（条件を満たす方）",
        tags.includes("資格取得支援") ? "資格取得支援制度" : null,
        OFFICE.includes(company.industry) ? null : "制服貸与",
      ].filter(Boolean);
  const requirements = [
    isContract ? "同職種の実務経験2年以上" : tags.includes("未経験歓迎") ? "学歴・経験不問" : "同職種の経験1年以上",
    company.industry === "物流" ? "普通自動車免許（AT限定可）" : OFFICE.includes(company.industry) ? "基本的なPC操作ができる方" : "チームで協力して働ける方",
  ];

  jobs.push({
    id: `j${pad(i)}`,
    title,
    company: company.name,
    category: company.industry,
    employmentType,
    city: CITY,
    area: area.name,
    address: `${CITY}${area.name}${1 + Math.floor(rand() * 5)}丁目`,
    station: area.station,
    salaryType,
    salaryMin,
    salaryMax,
    remote,
    tags,
    workingHours: isPart ? "9:00〜15:00（シフト制）" : isContract ? "稼働時間は相談（目安：週30時間）" : "9:00〜18:00（休憩60分）",
    holidays,
    image: `/images/jobs/j-${pad(company.image, 2)}.jpg`,
    description:
      `${company.name}で「${title}」を${isContract ? "業務委託で" : ""}募集します。` +
      `${tags.includes("未経験歓迎") ? "未経験の方も先輩が丁寧に教えます。" : "これまでの経験を生かして活躍できます。"}` +
      `${remote ? "リモートでの勤務もできます。" : `勤務地は${area.station}の近くです。`}（架空の求人です）`,
    requirements,
    benefits,
    publishedAt: dateOf(i * 2 - 1),
  });
}

writeFileSync(new URL("../data/properties.json", import.meta.url), JSON.stringify(properties, null, 2) + "\n");
writeFileSync(new URL("../data/jobs.json", import.meta.url), JSON.stringify(jobs, null, 2) + "\n");
console.log(`properties: ${properties.length}, jobs: ${jobs.length}`);
