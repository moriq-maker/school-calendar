import Link from "next/link";
import { TimetableGrid } from "@/components/TimetableGrid";
import { getSecondTermStart, getTimetable } from "@/lib/data/timetable";
import { listSyllabi } from "@/lib/data/syllabi";
import { fiscalYearOf, termOf } from "@/lib/term";
import { todayWeekday } from "@/lib/timetable";
import { todayJst } from "@/lib/today";
import type { Term } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TimetablePage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>;
  searchParams: Promise<{ term?: string }>;
}) {
  const { classId } = await params;
  const { term: termParam } = await searchParams;
  const today = todayJst();
  const requested: Term | null = termParam === "first" || termParam === "second" ? termParam : null;
  // 学期が指定されていれば2つの問い合わせを同時に行う（往復を1回に減らす）
  const [secondStart, requestedSlots] = await Promise.all([
    getSecondTermStart(fiscalYearOf(today)),
    requested ? getTimetable(classId, requested) : Promise.resolve(null),
  ]);
  const current = termOf(today, secondStart);
  const term: Term = requested ?? current;
  const [slots, syllabi] = await Promise.all([
    requestedSlots ?? getTimetable(classId, term),
    listSyllabi(classId),
  ]);
  const base = `/c/${classId}/timetable`;

  return (
    <main>
      <div className="seg" role="group" aria-label="学期">
        <Link href={`${base}?term=first`} aria-current={term === "first"}>前期</Link>
        <Link href={`${base}?term=second`} aria-current={term === "second"}>後期</Link>
      </div>
      <TimetableGrid
        slots={slots}
        today={term === current ? todayWeekday(today) : null}
        classId={classId}
        syllabi={syllabi.map((r) => ({ id: r.id, subject: r.subject }))}
      />
    </main>
  );
}
