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
    return <main style={{ padding: 16 }}><p>権限がありません。</p><Link href="/staff">戻る</Link></main>;
  }
  const entries = await listChangeLog(classId);
  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <Link href="/staff">← 戻る</Link>
      <h1 style={{ fontSize: 20 }}>変更履歴</h1>
      {entries.length === 0 ? (
        <p>履歴はありません。</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {entries.map((e, i) => (
            <li key={i} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
              <small>{new Date(e.at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })} ・ {e.userEmail}</small>
              <div>{e.summary}</div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
