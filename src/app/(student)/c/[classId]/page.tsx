import { TodayLessons } from "@/components/TodayLessons";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { listEvents } from "@/lib/data/events";
import { getSecondTermStart, getTimetable } from "@/lib/data/timetable";
import { mergeEvents } from "@/lib/events";
import { nowHhmmJst } from "@/lib/periods";
import { fiscalYearOf, termOf } from "@/lib/term";
import { todayJst } from "@/lib/today";
import { dayOffOn, groupUpcoming } from "@/lib/upcoming";

export const dynamic = "force-dynamic";

export default async function TodayPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const today = todayJst();
  const fiscalYear = fiscalYearOf(today);
  const secondStart = await getSecondTermStart(fiscalYear);
  const term = termOf(today, secondStart);
  const [slots, { classEvents, schoolEvents }] = await Promise.all([
    getTimetable(classId, term),
    listEvents(classId, fiscalYear),
  ]);
  const events = mergeEvents(classEvents, schoolEvents);
  const groups = groupUpcoming(events, today, 14);
  const dayOff = dayOffOn(events, today);

  return (
    <main className="today-grid">
      <TodayLessons slots={slots} today={today} now={nowHhmmJst()} dayOff={dayOff?.title ?? null} />
      <UpcomingEvents groups={groups} today={today} moreHref={`/c/${classId}/schedule?view=calendar`} />
    </main>
  );
}
