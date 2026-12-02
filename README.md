# 不動産・求人情報サイト（Next.js）

Next.js（App Router）で、SEOを考慮した不動産・求人情報サイトの主要機能を再現したデモです。SSG・ISR・SSRを使い分け、検索・絞り込み、動的なメタ情報・OGP画像、外部CMS連携を備えています。

## デモ

https://nextjs-realestate-jobs-demo.vercel.app/ （Vercelで公開。全ページ`noindex`）

## スクリーンショット

![トップ](shots/pc-01-top.png)

![物件詳細（スマホ）](shots/sp-05-property-detail.png)

## このリポジトリについて

受託開発で担当した機能を、ダミーデータで再現したデモです。実際の納品物のコード・画面・社名は含みません。掲載の会社名・人名・商品・数値はすべて架空です（物件・求人・地名・駅名の「ほしぞら市」「ほしぞら中央駅」なども架空）。全ページ上部に「デモ（ダミーデータで再現・実際の納品物ではありません）」と表示しています。

- 技術: Next.js 16（App Router）／React 19／TypeScript／Vitest／Playwright（撮影）／Lighthouse 13（計測）

## 再現した機能

| 機能 | このデモでの実装 |
| --- | --- |
| 物件・求人情報の一覧ページ | `/properties`・`/jobs`。カード表示（画像・価格／給与・条件タグ） |
| 動的な詳細ページの生成 | `/properties/[id]`・`/jobs/[id]`。`generateStaticParams`で全件をビルド時に生成 |
| キーワード検索・条件絞り込み | `/properties/search`・`/jobs/search`。複数語のAND検索（全角・半角、カタカナ・ひらがなの揺れを吸収）、エリア・間取り・賃料・駅徒歩・こだわり条件／職種・雇用形態・勤務地・給与（提示額の下限で比べる）・こだわり条件、並べ替え、選択中の条件をチップで表示し1つずつ外せる。キーワードは「賃貸」「売買」の区分にも当たる |
| 外部API・ヘッドレスCMSとの連携 | `lib/cms.ts`。環境変数`CMS_API_URL`があれば外部API（microCMSなどと同じ`contents / totalCount / offset / limit`の形）から取得、無ければ同梱JSONを読む。モックAPI `/api/mock-cms/[endpoint]`を同梱。CMSの更新Webhookを受ける`/api/revalidate`（オンデマンド再生成） |
| SSR・SSGによるページ生成 | 下の表のとおり |
| メタ情報・OGPの動的生成 | `generateMetadata`でページごとのtitle・description・canonical・OGP・Twitterカード。`opengraph-image.tsx`で物件・求人ごと、一覧ごとのOGP画像（1200×630）を生成 |
| レスポンシブ対応 | PC（3列／サイドバー）・タブレット（2列）・スマホ（1列・絞り込みは開閉式） |
| 表示速度の最適化 | `next/image`（AVIF／WebP変換・`sizes`指定・ファーストビューだけ`priority`）、一覧・詳細の静的生成、日本語Webフォントを読み込まない、クライアントJSは絞り込みの開閉ボタンだけ |

## ページごとの生成方式

| ページ | 方式 | 理由 |
| --- | --- | --- |
| `/`（トップ） | SSG＋ISR（1時間） | 新着の入れ替わりは1時間遅れで十分。毎回の計算をなくす |
| `/properties`・`/jobs`（一覧） | SSG＋ISR（1時間） | 検索エンジンに登録させたい入口。静的で速く返す |
| `/properties/[id]`・`/jobs/[id]`（詳細） | SSG（`generateStaticParams`で全件）＋ISR（1時間） | 詳細は件数が多く、更新頻度は低い。ビルド後にCMSへ追加された新着IDはリクエスト時に生成してキャッシュ（`dynamicParams = true`） |
| `/properties/search`・`/jobs/search`（検索結果） | SSR（リクエストごと） | 条件の組み合わせが無数にあるため事前生成しない |
| 各`opengraph-image` | ビルド時に生成＋ISR（存在しないIDは404） | SNSのクローラーに静的なPNGを返す |
| `/api/mock-cms/*`・`/api/revalidate` | 動的（Route Handler） | APIのため |

`npm run build`の結果（抜粋）:

```
Route (app)                             Revalidate  Expire
┌ ○ /                                           1h      1y
├ ○ /jobs                                       1h      1y
├   /jobs/[id]
│ ├ ● /jobs/j001                                1h      1y
│ └ ● [+23 more paths]
├ ƒ /jobs/search
├ ○ /properties                                 1h      1y
├   /properties/[id]
│ ├ ● /properties/p001                          1h      1y
│ └ ● [+23 more paths]
├ ƒ /properties/search
○ (Static)  ● (SSG)  ƒ (Dynamic)
```

## メタ情報の作り方

- 共通: `app/layout.tsx`の`metadata`で`metadataBase`（環境変数`SITE_URL`。Vercelでは本番ドメインを自動で使う）、タイトルのテンプレート`%s｜ほしぞらナビ`、OGPの`siteName`・`locale`を決める。ページで`openGraph`を書くと共通設定が丸ごと置き換わるため、各ページは`BASE_OPEN_GRAPH`を展開して使う
- 一覧: ページごとの固定`metadata`（title・description・canonical）と、一覧用のOGP画像
- 詳細: `generateMetadata`でCMSのデータから組み立てる
  - title: `物件名（エリア・種別）`／`職種｜会社名（雇用形態・勤務地）`
  - description: 駅徒歩・間取り・面積・賃料（求人は会社名・雇用形態・給与）＋紹介文。120文字以内に文の切れ目で切る
  - canonical・`og:url`・`og:type=article`・Twitterカード`summary_large_image`
  - `og:image`は同じフォルダの`opengraph-image.tsx`から自動で付く（`next/og`の`ImageResponse`。日本語は使う文字だけに絞ったフォントを同梱）
- 検索結果: 条件を要約したタイトル（例「中央・1LDK・ペット可の賃貸物件の検索結果」）。条件付きのページは`noindex, follow`（条件の組み合わせで重複ページが大量にできるのを防ぐ）。条件なしのページだけcanonicalを一覧ページに向ける（実際のサイトではnoindexとcanonicalを同時に出さない設計。このデモは全ページnoindexのため、条件なしの検索ページだけは両方が出る）

## Lighthouseの結果

本番ビルドを手元で`next start`して計測（Lighthouse 13.6.0、モバイルは既定のスロットリングあり）。

| ページ | 端末 | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| トップ`/` | モバイル | 100 | 100 | 100 | 66 | 0.8秒 | 0 |
| トップ`/` | デスクトップ | 100 | 100 | 100 | 66 | 0.3秒 | 0 |
| 物件一覧`/properties` | モバイル | 97 | 100 | 100 | 66 | 2.5秒 | 0 |
| 物件詳細`/properties/p003` | モバイル | 100 | 100 | 100 | 66 | 1.1秒 | 0 |
| 物件詳細`/properties/p003` | デスクトップ | 100 | 100 | 100 | 66 | 0.5秒 | 0 |
| 求人検索結果（SSR） | モバイル | 100 | 100 | 100 | 63 | 1.2秒 | 0 |

SEOが66・63なのは、このデモを検索エンジンに登録させないよう、全ページを`noindex`にしているためです（減点は「インデックス登録をブロック」の1項目だけ）。全ページ`noindex`は`app/layout.tsx`の`robots` 1か所で、実際のサイトではここを外します。外して測った時のSEOは、トップ・一覧・詳細とも100でした（検索結果ページは条件付きの時だけ`noindex`のまま）。

## 画面イメージ（shots/）

| ファイル | 内容 |
| --- | --- |
| `pc-01-top.png`・`pc-08-top-full.png` | トップ（ファーストビュー・全体） |
| `pc-02-properties-list.png` | 物件一覧 |
| `pc-03-properties-filtered.png` | 物件の絞り込み中（賃貸・10万円以下・ペット可） |
| `pc-04-property-detail.png` | 物件詳細 |
| `pc-05-jobs-list.png` | 求人一覧 |
| `pc-06-jobs-filtered.png` | 求人の絞り込み中（正社員・土日休み） |
| `pc-07-job-detail.png` | 求人詳細 |
| `sp-01`〜`sp-07` | スマホ（390px）：トップ・物件一覧・絞り込み条件を開いたところ・絞り込み結果・物件詳細・求人絞り込み・求人詳細 |
| `og-01`〜`og-03` | OGP画像（物件・求人・サイト共通） |
| `lh-01`〜`lh-03` | Lighthouseのスコア画面 |

PCは1440×900、スマホは390×844（2倍の解像度）で撮影。

## このデモに入れていないもの

再現の対象を上の機能に絞ったため、次は入れていません: サイトマップ（`sitemap.ts`）・`robots.ts`・構造化データ（JobPostingのJSON-LDなど）、お問い合わせ・応募の送信、ページ送り、地図表示、会員機能。

## 動かし方（ローカル）

Node.js 20.9以上。

```bash
npm ci
npm run dev          # 開発サーバー http://localhost:3000
npm run build && npm start   # 本番ビルドで起動
```

環境変数は`.env.example`を`.env.local`にコピーして設定します（すべて任意）。

外部APIとして取得する動きを試す場合（モックAPIを外部APIに見立てる）:

```bash
npm run build && npm start -- -p 3000 &
CMS_API_URL=http://localhost:3000/api/mock-cms npm run dev -- -p 3001
```

| 環境変数 | 用途 |
| --- | --- |
| `SITE_URL` | 本番ドメイン（canonical・OGPの絶対URL）。既定`http://localhost:3000` |
| `CMS_API_URL` | ヘッドレスCMS・外部APIのURL。未設定なら同梱JSON |
| `CMS_API_KEY` | 外部APIのキー（`X-API-KEY`ヘッダーで送る） |
| `REVALIDATE_SECRET` | `/api/revalidate`の合言葉（未設定なら常に401）。受けたら該当データを即時に期限切れにする |

## テスト

```bash
npm test             # 検索・絞り込みロジックのテスト（Vitest）
npm run typecheck    # 型チェック
```

## 撮影・計測のやり直し

```bash
npm run build && npx next start -p 3100 &
BASE_URL=http://localhost:3100 node scripts/screenshots.mjs   # 画面とOGP画像
zsh scripts/lighthouse.sh                                     # Lighthouse（Node 22.19以上が必要・lighthouse/ に出力）
node scripts/lighthouse-shots.mjs                             # スコア画面
python3 scripts/stamp.py                                      # 右下に「デモ画面（再現）」
```

## フォルダ構成

```
app/            ページ・OGP画像・API（App Router）
components/     カード・絞り込みフォーム・条件チップ
lib/            CMS連携（cms.ts）・検索（search.ts）・表示用の整形・OGPの描画
data/           ダミーデータ（scripts/generate-data.mjsで生成）
public/images/  ダミーのイラスト画像（scripts/make-images.pyで生成）
assets/fonts/   OGP画像用の日本語フォント（IBM Plex Sans JPを使う文字だけに絞ったもの・SIL OFL 1.1）
tests/          Vitest
shots/          画面イメージ
```
