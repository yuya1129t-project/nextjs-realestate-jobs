// CMSの更新Webhookを受けて、該当データのキャッシュを捨てる（オンデマンドISR）。
// 例: POST /api/revalidate  ヘッダー x-revalidate-secret: <REVALIDATE_SECRET>  本文 {"endpoint":"jobs"}
import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

function sameSecret(given: string | null, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !sameSecret(req.headers.get("x-revalidate-secret"), secret)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body: unknown = await req.json().catch(() => null);
  const endpoint = body && typeof body === "object" ? (body as { endpoint?: unknown }).endpoint : undefined;
  if (endpoint !== "properties" && endpoint !== "jobs") {
    return NextResponse.json({ message: "endpoint must be properties or jobs" }, { status: 400 });
  }
  // Webhook（外部からの呼び出し）なので、古いデータを一度も返さないよう即時に期限切れにする
  revalidateTag(endpoint, { expire: 0 });
  revalidatePath(`/${endpoint}`, "layout");
  revalidatePath("/");
  return NextResponse.json({ revalidated: endpoint });
}
