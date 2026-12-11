import Link from "next/link";
import { redirect } from "next/navigation";
import { ImportWizard } from "@/components/ImportWizard";
import { getStaffContext } from "@/lib/auth";
import { listClasses } from "@/lib/data/classes";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin") return <main className="notice"><p>管理者だけが開けるページです。</p></main>;
  const classes = await listClasses(fiscalYearOf(todayJst()));
  return (
    <main>
      <Link className="back" href="/admin">← 管理者メニューに戻る</Link>
      <h1 className="h1">ファイルから取り込む</h1>
      <p style={{ color: "var(--muted)", marginBottom: 16 }}>
        時間割・年間スケジュール・授業計画（シラバス）のCSVを読み込んで、登録します。
      </p>
      <ImportWizard classes={classes} />
    </main>
  );
}
