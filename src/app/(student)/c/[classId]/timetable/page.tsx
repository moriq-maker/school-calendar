import Link from "next/link";
import { TimetableGrid } from "@/components/TimetableGrid";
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
  const term: Term =
    termParam === "first" || termParam === "second" ? termParam : termOf(today, secondStart);
  const slots = await getTimetable(classId, term);
  const base = `/c/${classId}/timetable`;

  return (
    <main>
      <div style={{ display: "flex", gap: 12, margin: "8px 0" }}>
        <Link href={`${base}?term=first`} style={{ fontWeight: term === "first" ? "bold" : "normal" }}>前期</Link>
        <Link href={`${base}?term=second`} style={{ fontWeight: term === "second" ? "bold" : "normal" }}>後期</Link>
      </div>
      <TimetableGrid slots={slots} today={todayWeekday(today)} />
    </main>
  );
}
