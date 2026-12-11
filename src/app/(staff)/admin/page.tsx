import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin") return <main className="notice"><p>管理者だけが開けるページです。</p><p><Link href="/staff">担当クラスに戻る</Link></p></main>;
  return (
    <main>
      <Link className="back" href="/staff">← クラスの一覧に戻る</Link>
      <h1 className="h1">管理者メニュー</h1>
      <div className="menu">
        <Link href="/admin/import">ファイルから取り込む（時間割・予定・授業計画）</Link>
        <Link href="/admin/teachers">先生のアカウントと担当クラス</Link>
        <Link href="/admin/history">全クラスの変更履歴</Link>
        <Link href="/admin/school-events">全校共通の行事</Link>
        <Link href="/admin/year">年度と学期の設定</Link>
      </div>
    </main>
  );
}
