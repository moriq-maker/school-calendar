import Link from "next/link";
import { redirect } from "next/navigation";
import { TimetableEditor } from "@/components/SlotForm";
import { getStaffContext } from "@/lib/auth";
import { getClass } from "@/lib/data/classes";
import { getSecondTermStart, getTimetable } from "@/lib/data/timetable";
import { fiscalYearOf, termOf } from "@/lib/term";
import { todayJst } from "@/lib/today";
import type { Term } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function StaffTimetable({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>;
  searchParams: Promise<{ term?: string }>;
}) {
  const { classId } = await params;
  const { term: termParam } = await searchParams;
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin" && !ctx.classIds.includes(classId)) {
    return <main style={{ padding: 16 }}><p>権限がありません。</p><Link href="/staff">戻る</Link></main>;
  }
  const cls = await getClass(classId);
  if (!cls) return <main style={{ padding: 16 }}><p>クラスが見つかりません。</p></main>;

  const today = todayJst();
  const term: Term =
    termParam === "first" || termParam === "second"
      ? termParam
      : termOf(today, await getSecondTermStart(fiscalYearOf(today)));
  const slots = await getTimetable(classId, term);
  const base = `/staff/c/${classId}/timetable`;

  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <Link href="/staff">← 戻る</Link>
      <h1 style={{ fontSize: 20 }}>{cls.departmentName} {cls.grade}年 時間割</h1>
      <div style={{ display: "flex", gap: 12, margin: "8px 0" }}>
        <Link href={`${base}?term=first`} style={{ fontWeight: term === "first" ? "bold" : "normal" }}>前期</Link>
        <Link href={`${base}?term=second`} style={{ fontWeight: term === "second" ? "bold" : "normal" }}>後期</Link>
      </div>
      <TimetableEditor key={term} classId={classId} term={term} slots={slots} />
    </main>
  );
}
