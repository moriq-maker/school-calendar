import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin") return <main style={{ padding: 16 }}><p>権限がありません。</p><Link href="/staff">戻る</Link></main>;
  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <Link href="/staff">← 戻る</Link>
      <h1 style={{ fontSize: 20 }}>管理者メニュー</h1>
      <ul style={{ display: "grid", gap: 12, padding: 0, listStyle: "none" }}>
        <li><Link href="/admin/teachers">先生アカウントと担当クラス</Link></li>
        <li><Link href="/admin/school-events">全校共通行事</Link></li>
        <li><Link href="/admin/year">年度と学期の設定</Link></li>
      </ul>
    </main>
  );
}
