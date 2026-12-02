import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container page empty">
      <h1>ページが見つかりません</h1>
      <p className="muted">掲載が終了したか、URLが間違っている可能性があります。</p>
      <p>
        <Link href="/properties" className="button">
          物件一覧へ
        </Link>{" "}
        <Link href="/jobs" className="button">
          求人一覧へ
        </Link>
      </p>
    </div>
  );
}
