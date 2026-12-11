import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext } from "@/lib/auth";
import { listChangeLog } from "@/lib/data/changeLog";

export const dynamic = "force-dynamic";

export default async function HistoryPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin" && !ctx.classIds.includes(classId)) {
    return <main className="notice"><p>このクラスの履歴を見る権限がありません。</p><p><Link href="/staff">担当クラスに戻る</Link></p></main>;
  }
  const entries = await listChangeLog(classId);
  return (
    <main>
      <Link className="back" href="/staff">← 担当クラスに戻る</Link>
      <h1 className="h1">変更履歴</h1>
      {entries.length === 0 ? (
        <div className="empty"><strong>履歴は、まだありません</strong>予定や時間割を直すと、ここに記録されます。</div>
      ) : (
        <ul className="list panel" style={{ padding: "0 16px" }}>
          {entries.map((e, i) => (
            <li key={i}>
              <div className="grow">
                <div className="t">{e.summary}</div>
                <div className="s">
                  {new Date(e.at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}　{e.userEmail}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
