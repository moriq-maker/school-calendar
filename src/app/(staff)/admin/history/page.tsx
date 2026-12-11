import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext } from "@/lib/auth";
import { listAllChangeLog } from "@/lib/data/changeLog";

export const dynamic = "force-dynamic";

export default async function AllHistoryPage() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin") return <main className="notice"><p>管理者だけが開けるページです。</p></main>;
  const entries = await listAllChangeLog();
  return (
    <main>
      <Link className="back" href="/admin">← 管理者メニューに戻る</Link>
      <h1 className="h1">全クラスの変更履歴</h1>
      {entries.length === 0 ? (
        <div className="empty"><strong>履歴は、まだありません</strong>予定や時間割を直すと、ここに記録されます。</div>
      ) : (
        <>
          <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 8 }}>新しい順に、最新{entries.length}件を表示しています。</p>
          <ul className="list panel" style={{ padding: "0 16px" }}>
            {entries.map((e, i) => (
              <li key={i}>
                <div className="grow">
                  <div className="t">{e.summary}</div>
                  <div className="s">
                    {e.classLabel}　
                    {new Date(e.at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}　{e.userEmail}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
