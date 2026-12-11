import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { listClasses } from "@/lib/data/classes";
import { getStaffContext } from "@/lib/auth";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function StaffHome() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");

  const all = await listClasses(fiscalYearOf(todayJst()));
  const mine = ctx.role === "admin" ? all : all.filter((c) => ctx.classIds.includes(c.id));

  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <p>{ctx.email}（{ctx.role === "admin" ? "管理者" : "担任"}） <LogoutButton /></p>
      {ctx.role === "admin" && <p><Link href="/admin">管理者メニュー</Link></p>}
      <h1 style={{ fontSize: 20 }}>担当クラス</h1>
      {mine.length === 0 ? (
        <p>担当クラスが未設定です。管理者に連絡してください。</p>
      ) : (
        <ul style={{ padding: 0, listStyle: "none", display: "grid", gap: 12 }}>
          {mine.map((c) => (
            <li key={c.id}>
              <strong>{c.departmentName} {c.grade}年</strong>
              <div style={{ display: "flex", gap: 12 }}>
                <Link href={`/staff/c/${c.id}/events`}>年間スケジュール</Link>
                <Link href={`/staff/c/${c.id}/timetable`}>時間割</Link>
                <Link href={`/staff/c/${c.id}/history`}>変更履歴</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
