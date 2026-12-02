#!/bin/zsh
# Lighthouse を本番ビルド（next start）に対して実行し、lighthouse/ に結果を書き出す。
# 先に: npm run build && npx next start -p 3100
# Lighthouse 13 は Node 22.19 以上が必要（npx で一時的に取得する）。
set -e
cd "$(dirname "$0")/.."
BASE=${BASE_URL:-http://localhost:3100}
mkdir -p lighthouse
run() {
  local name=$1 url=$2 preset=$3
  local extra=()
  [[ $preset == desktop ]] && extra=(--preset=desktop)
  npx -y lighthouse@13.6.0 "$BASE$url" $extra \
    --only-categories=performance,accessibility,best-practices,seo \
    --output=html --output=json --output-path="lighthouse/$name" \
    --chrome-flags="--headless=new" --quiet
}
run top-mobile / mobile
run top-desktop / desktop
run properties-mobile /properties mobile
run property-detail-mobile /properties/p003 mobile
run property-detail-desktop /properties/p003 desktop
run job-search-mobile "/jobs/search?type=%E6%AD%A3%E7%A4%BE%E5%93%A1&pay=m25" mobile
node -e '
const fs = require("fs");
const rows = [];
for (const f of fs.readdirSync("lighthouse").filter((f) => f.endsWith(".report.json")).sort()) {
  const r = JSON.parse(fs.readFileSync("lighthouse/" + f, "utf8"));
  const c = r.categories, a = r.audits;
  rows.push({
    page: f.replace(".report.json", ""),
    url: r.finalDisplayedUrl.replace(/^https?:\/\/[^/]+/, ""),
    performance: Math.round(c.performance.score * 100),
    accessibility: Math.round(c.accessibility.score * 100),
    bestPractices: Math.round(c["best-practices"].score * 100),
    seo: Math.round(c.seo.score * 100),
    LCP: a["largest-contentful-paint"].displayValue,
    CLS: a["cumulative-layout-shift"].displayValue,
    TBT: a["total-blocking-time"].displayValue,
  });
}
fs.writeFileSync("lighthouse/summary.json", JSON.stringify({ measuredAt: new Date().toISOString(), lighthouse: "13.6.0", target: "next start（本番ビルド・ローカル）", rows }, null, 2) + "\n");
console.table(rows);
'
