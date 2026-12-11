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
  if (ctx.role !== "admin") return <main style={{ padding: 16 }}><p>権限がありません。</p></main>;
  const fy = fiscalYearOf(todayJst());
  const current = await getSecondTermStart(fy);
  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto", display: "grid", gap: 32 }}>
      <Link href="/admin">← 戻る</Link>
      <h1 style={{ fontSize: 20, margin: 0 }}>年度と学期</h1>
      <TermForm fiscalYear={fy} current={current} />
      <RolloverForm fromYear={fy} />
    </main>
  );
}
