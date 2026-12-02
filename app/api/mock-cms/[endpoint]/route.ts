// ヘッドレスCMSのリストAPIを模したモック（microCMS などと同じ contents / totalCount / offset / limit の形）。
// CMS_API_URL=http://localhost:3000/api/mock-cms で起動すると、ページはこのAPIを外部APIとして取得する。
import { NextResponse, type NextRequest } from "next/server";
import { getLocalContents } from "@/lib/cms";
import type { CmsEndpoint } from "@/lib/types";

const ENDPOINTS: CmsEndpoint[] = ["properties", "jobs"];

export async function GET(req: NextRequest, { params }: { params: Promise<{ endpoint: string }> }) {
  const { endpoint } = await params;
  if (!ENDPOINTS.includes(endpoint as CmsEndpoint)) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  const all = getLocalContents(endpoint as CmsEndpoint);
  const sp = req.nextUrl.searchParams;
  const limit = Math.min(Math.max(Number(sp.get("limit") ?? 10) || 10, 1), 100);
  const offset = Math.max(Number(sp.get("offset") ?? 0) || 0, 0);
  return NextResponse.json({
    contents: all.slice(offset, offset + limit),
    totalCount: all.length,
    offset,
    limit,
  });
}
