import Link from "next/link";
import { redirect } from "next/navigation";
import { TimetableEditor } from "@/components/SlotForm";
import { getStaffContext } from "@/lib/auth";
import { getClass } from "@/lib/data/classes";
import { getSecondTermStart, getTimetable } from "@/lib/data/timetable";
import { deptClass } from "@/lib/departments";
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
    return <main className="notice"><p>このクラスを編集する権限がありません。</p><p><Link href="/staff">担当クラスに戻る</Link></p></main>;
  }
  const cls = await getClass(classId);
  if (!cls) return <main className="notice"><p>クラスが見つかりません。</p><p><Link href="/staff">戻る</Link></p></main>;

  const today = todayJst();
  const term: Term =
    termParam === "first" || termParam === "second"
      ? termParam
      : termOf(today, await getSecondTermStart(fiscalYearOf(today)));
  const slots = await getTimetable(classId, term);
  const base = `/staff/c/${classId}/timetable`;

  return (
    <main className={deptClass(cls.departmentName)}>
      <Link className="back" href="/staff">← 担当クラスに戻る</Link>
      <h1 className="h1">{cls.departmentName} {cls.grade}年　時間割</h1>
      <div className="seg" role="group" aria-label="学期">
        <Link href={`${base}?term=first`} aria-current={term === "first"}>前期</Link>
        <Link href={`${base}?term=second`} aria-current={term === "second"}>後期</Link>
      </div>
      <TimetableEditor key={term} classId={classId} term={term} slots={slots} />
    </main>
  );
}
