import Link from "next/link";
import { TimetableGrid } from "@/components/TimetableGrid";
import { TodayLessons } from "@/components/TodayLessons";
import { getClass } from "@/lib/data/classes";
import { getSecondTermStart, getTimetable } from "@/lib/data/timetable";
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
  const cls = await getClass(classId);
  if (!cls) return null;

  const today = todayJst();
  const secondStart = await getSecondTermStart(fiscalYearOf(today));
  const current = termOf(today, secondStart);
  const term: Term = termParam === "first" || termParam === "second" ? termParam : current;
  const slots = await getTimetable(classId, term);
  const base = `/c/${classId}/timetable`;

  return (
    <main>
      {term === current && slots.length > 0 && <TodayLessons slots={slots} today={today} />}
      <div className="seg" role="group" aria-label="学期">
        <Link href={`${base}?term=first`} aria-current={term === "first"}>前期</Link>
        <Link href={`${base}?term=second`} aria-current={term === "second"}>後期</Link>
      </div>
      <TimetableGrid slots={slots} today={term === current ? todayWeekday(today) : null} />
    </main>
  );
}
