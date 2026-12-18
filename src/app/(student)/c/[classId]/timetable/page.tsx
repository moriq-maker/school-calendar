import Link from "next/link";
import { TimetableGrid } from "@/components/TimetableGrid";
import { getClassTimetable, getSecondTermStart } from "@/lib/data/timetable";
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
  const [secondStart, allSlots, syllabi] = await Promise.all([
    getSecondTermStart(fiscalYearOf(today)),
    getClassTimetable(classId),
    listSyllabi(classId),
  ]);
  const current = termOf(today, secondStart);
  const term: Term = requested ?? current;
  const slots = allSlots.filter((s) => s.term === term);
  const base = `/c/${classId}/timetable`;

  return (
    <main>
      <div className="seg" role="group" aria-label="学期">
        <Link href={`${base}?term=first`} prefetch aria-current={term === "first"}>前期</Link>
        <Link href={`${base}?term=second`} prefetch aria-current={term === "second"}>後期</Link>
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
