import Link from "next/link";
import { NextLessonCard } from "@/components/NextLessonCard";
import { TodayLessons } from "@/components/TodayLessons";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { listEvents } from "@/lib/data/events";
import { getClassTimetable, getSecondTermStart } from "@/lib/data/timetable";
import { mergeEvents } from "@/lib/events";
import { latestEdit, nextLesson } from "@/lib/lessons";
import { nowHhmmJst } from "@/lib/periods";
import { fiscalYearOf, termOf } from "@/lib/term";
import { todayWeekday } from "@/lib/timetable";
import { todayJst } from "@/lib/today";
import { addDays, dayOffOn, groupUpcoming } from "@/lib/upcoming";

export const dynamic = "force-dynamic";

export default async function TodayPage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>;
  searchParams: Promise<{ day?: string }>;
}) {
  const { classId } = await params;
  const { day } = await searchParams;
  const tomorrow = day === "tomorrow";
  const today = todayJst();
  const target = tomorrow ? addDays(today, 1) : today;
  const fiscalYear = fiscalYearOf(target);
  // 3つの問い合わせを同時に行う（学期は結果が揃ってから選ぶ）
  const [secondStart, allSlots, { classEvents, schoolEvents }] = await Promise.all([
    getSecondTermStart(fiscalYear),
    getClassTimetable(classId),
    listEvents(classId, fiscalYearOf(today)),
  ]);
  const term = termOf(target, secondStart);
  const slots = allSlots.filter((s) => s.term === term);
  const events = mergeEvents(classEvents, schoolEvents);
  const groups = groupUpcoming(events, today, 14);
  const dayOff = dayOffOn(events, target);
  const weekday = todayWeekday(target);
  const todays = weekday === null || dayOff ? [] : slots.filter((s) => s.weekday === weekday);
  const now = nowHhmmJst();
  const base = `/c/${classId}`;

  const nowDate = new Date();
  const slotEdit = latestEdit(slots, nowDate);
  const eventEdit = latestEdit(events, nowDate);
  return (
    <main>
      <div className="seg" role="group" aria-label="表示する日">
        <Link href={base} replace prefetch aria-current={!tomorrow}>今日</Link>
        <Link href={`${base}?day=tomorrow`} replace prefetch aria-current={tomorrow}>明日</Link>
      </div>
      {(slotEdit || eventEdit) && !tomorrow && (
        <p className="update-notice" role="status">
          {slotEdit && <Link href={`${base}/timetable`}>時間割</Link>}
          {slotEdit && eventEdit && "・"}
          {eventEdit && <Link href={`${base}/schedule?changed=1`}>予定</Link>}
          が更新されました（タップで確認）
        </p>
      )}
      {!tomorrow && <NextLessonCard next={nextLesson(todays, now)} />}
      <div className="today-grid">
        <TodayLessons slots={slots} today={target} now={tomorrow ? null : now} dayOff={dayOff?.title ?? null} label={tomorrow ? "明日" : "今日"} />
        <UpcomingEvents groups={groups} today={today} moreHref={`${base}/schedule?view=calendar`} />
      </div>
    </main>
  );
}
