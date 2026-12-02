// 画面を撮る（Playwright）。先に本番ビルドを起動しておく:
//   npm run build && npx next start -p 3100
//   BASE_URL=http://localhost:3100 node scripts/screenshots.mjs
// そのあと python3 scripts/stamp.py で隅に「デモ画面（再現）」を入れる。
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const OUT = new URL("../shots/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const q = (o) => new URLSearchParams(o).toString();
const PROPERTY_FILTER = `/properties/search?${q([
  ["deal", "rent"],
  ["max", "10"],
  ["feature", "ペット可"],
])}`;
const JOB_FILTER = `/jobs/search?${q([
  ["type", "正社員"],
  ["tag", "土日休み"],
])}`;

const PC = [
  ["pc-01-top.png", "/"],
  ["pc-02-properties-list.png", "/properties"],
  ["pc-03-properties-filtered.png", PROPERTY_FILTER],
  ["pc-04-property-detail.png", "/properties/p003"],
  ["pc-05-jobs-list.png", "/jobs"],
  ["pc-06-jobs-filtered.png", JOB_FILTER],
  ["pc-07-job-detail.png", "/jobs/j005"],
];

const SP = [
  ["sp-01-top.png", "/", {}],
  ["sp-02-properties-list.png", "/properties", {}],
  ["sp-03-properties-filter-open.png", PROPERTY_FILTER, { openFilter: true }],
  ["sp-04-properties-filtered.png", PROPERTY_FILTER, { scrollTo: ".card-grid" }],
  ["sp-05-property-detail.png", "/properties/p003", {}],
  ["sp-06-jobs-filtered.png", JOB_FILTER, { scrollTo: ".active-filters" }],
  ["sp-07-job-detail.png", "/jobs/j005", {}],
];

async function settle(page) {
  await page.waitForLoadState("networkidle");
  // 遅延読み込みの画像も含めて読み込み完了を待つ
  // 画面内の画像の読み込みを待つ（画面外の遅延読み込み画像は待たない。最大5秒）
  await page.evaluate(async () => {
    const inView = [...document.images].filter((img) => img.getBoundingClientRect().top < window.innerHeight);
    const loads = inView.map((img) => (img.complete ? null : new Promise((r) => img.addEventListener("load", r, { once: true }))));
    await Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 5000))]);
  });
}

const browser = await chromium.launch();

// PC 1440px（ファーストビュー 1440×900）
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: "ja-JP" });
  const page = await ctx.newPage();
  for (const [file, path] of PC) {
    await page.goto(BASE + path);
    await settle(page);
    await page.screenshot({ path: OUT + file });
    console.log("saved", file);
  }
  // トップは全体も1枚
  await page.goto(BASE + "/");
  await settle(page);
  await page.evaluate(() => {
    // 全体撮影ではヘッダー固定を外す（途中にヘッダーが重ならないように）
    document.querySelector(".site-header").style.position = "static";
  });
  // 遅延読み込みの画像を読ませるため一度下までスクロール
  for (let y = 0; y < 6000; y += 600) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(150);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + "pc-08-top-full.png", fullPage: true });
  console.log("saved pc-08-top-full.png");
  await ctx.close();
}

// スマホ 390px（390×844、2倍で撮影）
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: "ja-JP",
  });
  const page = await ctx.newPage();
  for (const [file, path, opt] of SP) {
    await page.goto(BASE + path);
    await settle(page);
    if (opt.openFilter) {
      await page.click(".filter-toggle");
      await page.evaluate(() => document.querySelector(".filter-panel").scrollIntoView({ block: "start" }));
      await page.evaluate(() => window.scrollBy(0, -64));
    }
    if (opt.scrollTo) {
      await page.evaluate((sel) => {
        document.querySelector(sel).scrollIntoView({ block: "start" });
        window.scrollBy(0, -70);
      }, opt.scrollTo);
    }
    await page.waitForTimeout(200);
    await page.screenshot({ path: OUT + file });
    console.log("saved", file);
  }
  await ctx.close();
}

// OGP画像（そのまま保存）
for (const [file, path] of [
  ["og-01-property.png", "/properties/p003/opengraph-image"],
  ["og-02-job.png", "/jobs/j005/opengraph-image"],
  ["og-03-site.png", "/opengraph-image"],
]) {
  const res = await fetch(BASE + path);
  writeFileSync(OUT + file, Buffer.from(await res.arrayBuffer()));
  console.log("saved", file);
}

await browser.close();
