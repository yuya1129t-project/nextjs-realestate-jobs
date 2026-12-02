// Lighthouse の HTML レポート（lighthouse/*.report.html）のスコア部分を撮って shots/ に保存する。
// 先に scripts/lighthouse.sh を実行しておく。
import { chromium } from "playwright";

const DIR = new URL("../", import.meta.url).pathname;
const TARGETS = [
  ["lh-01-top-mobile.png", "top-mobile"],
  ["lh-02-property-detail-mobile.png", "property-detail-mobile"],
  ["lh-03-top-desktop.png", "top-desktop"],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
for (const [file, name] of TARGETS) {
  await page.goto(`file://${DIR}lighthouse/${name}.report.html`);
  await page.waitForSelector(".lh-scores-header .lh-gauge__percentage");
  // 明るい表示にし、全項目100点のときの花火の演出を消す
  await page.evaluate(() => {
    document.querySelectorAll(".lh-dark").forEach((el) => el.classList.remove("lh-dark"));
    document.querySelectorAll(".lh-score100").forEach((el) => el.classList.remove("lh-score100"));
  });
  await page.waitForTimeout(1500); // ゲージのアニメーションを待つ
  // 上部のスコア4つと、Performance の指標（LCP・CLS など）まで撮る
  const metrics = await page.$(".lh-category .lh-metrics-container");
  const box = await metrics.boundingBox();
  await page.screenshot({ path: `${DIR}shots/${file}`, fullPage: true, clip: { x: 0, y: 0, width: 1000, height: Math.ceil(box.y + box.height + 24) } });
  console.log("saved", file);
}
await browser.close();
