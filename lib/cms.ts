// ヘッドレスCMS・外部APIとの連携層。
// - 環境変数 CMS_API_URL があれば、そのAPI（microCMS などのリストAPIと同じ形）から取得する
//   例: CMS_API_URL=http://localhost:3000/api/mock-cms （このデモに入っているモックAPI）
// - 無ければ同梱のJSON（data/*.json）を読む。ビルドはこちらで通る
// 外部APIから取得した結果には cache tag を付け、/api/revalidate（CMSのWebhook想定）で捨てて再生成できる。
// （同梱JSONはビルド時に取り込むため、JSONを変えた時は再ビルドが必要）
// CMS_API_URL を付けて next build する場合は、ビルド中にそのAPIへ届く必要がある。
import "server-only";
import propertiesJson from "@/data/properties.json";
import jobsJson from "@/data/jobs.json";
import type { CmsEndpoint, CmsListResponse, Job, Property } from "./types";

/** ISR の再生成間隔（秒）。一覧・詳細ページの revalidate と合わせる */
export const REVALIDATE_SECONDS = 3600;

const LOCAL: { properties: Property[]; jobs: Job[] } = {
  properties: propertiesJson as Property[],
  jobs: jobsJson as Job[],
};

async function fetchList<T>(endpoint: CmsEndpoint): Promise<T[]> {
  const base = process.env.CMS_API_URL;
  if (!base) {
    return LOCAL[endpoint] as T[];
  }
  const res = await fetch(`${base.replace(/\/$/, "")}/${endpoint}?limit=100`, {
    headers: process.env.CMS_API_KEY ? { "X-API-KEY": process.env.CMS_API_KEY } : undefined,
    next: { revalidate: REVALIDATE_SECONDS, tags: [endpoint] },
  });
  if (!res.ok) {
    throw new Error(`CMS API error: ${endpoint} ${res.status}`);
  }
  const body = (await res.json()) as CmsListResponse<T>;
  return body.contents;
}

const byNewest = <T extends { publishedAt: string; id: string }>(a: T, b: T) =>
  b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id);

export async function getProperties(): Promise<Property[]> {
  return [...(await fetchList<Property>("properties"))].sort(byNewest);
}

export async function getProperty(id: string): Promise<Property | undefined> {
  return (await getProperties()).find((p) => p.id === id);
}

export async function getJobs(): Promise<Job[]> {
  return [...(await fetchList<Job>("jobs"))].sort(byNewest);
}

export async function getJob(id: string): Promise<Job | undefined> {
  return (await getJobs()).find((j) => j.id === id);
}

/** モックAPI（/api/mock-cms）用。CMS_API_URL を見ずに同梱データを返す */
export function getLocalContents(endpoint: CmsEndpoint): Property[] | Job[] {
  return LOCAL[endpoint];
}
