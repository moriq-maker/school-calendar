import Link from "next/link";
import { redirect } from "next/navigation";
import { RolloverForm, TermForm } from "@/components/AdminForms";
import { getStaffContext } from "@/lib/auth";
import { getSecondTermStart } from "@/lib/data/timetable";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function YearPage() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin") return <main className="notice"><p>管理者だけが開けるページです。</p></main>;
  const fy = fiscalYearOf(todayJst());
  const current = await getSecondTermStart(fy);
  return (
    <main>
      <Link className="back" href="/admin">← 管理者メニューに戻る</Link>
      <h1 className="h1">年度と学期</h1>
      <TermForm fiscalYear={fy} current={current} />
      <RolloverForm fromYear={fy} />
    </main>
  );
}
