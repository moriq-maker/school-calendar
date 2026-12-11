import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext } from "@/lib/auth";
import { listClasses } from "@/lib/data/classes";
import { compareClasses, deptClass } from "@/lib/departments";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function StaffHome() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");

  const all = await listClasses(fiscalYearOf(todayJst()));
  const mine = (ctx.role === "admin" ? all : all.filter((c) => ctx.classIds.includes(c.id))).sort(compareClasses);

  return (
    <main>
      <h1 className="h1">{ctx.role === "admin" ? "クラスの一覧" : "担当クラス"}</h1>
      {ctx.role === "admin" && (
        <div className="menu" style={{ marginBottom: 24 }}>
          <Link href="/admin">管理者メニュー（アカウント・全校行事・年度）</Link>
        </div>
      )}
      {mine.length === 0 ? (
        <div className="empty">
          <strong>担当クラスが、まだ設定されていません</strong>
          管理者に、担当クラスの設定を頼んでください。
        </div>
      ) : (
        <div className="staff-grid">{mine.map((c) => (
          <section key={c.id} className={`dept-card ${deptClass(c.departmentName)}`}>
            <h2>{c.departmentName} {c.grade}年</h2>
            <div className="actions">
              <Link className="btn small" href={`/staff/c/${c.id}/timetable`}>時間割を編集</Link>
              <Link className="btn small" href={`/staff/c/${c.id}/events`}>年間スケジュールを編集</Link>
              <Link className="btn small" href={`/staff/c/${c.id}/history`}>変更履歴</Link>
            </div>
          </section>
        ))}</div>
      )}
    </main>
  );
}
