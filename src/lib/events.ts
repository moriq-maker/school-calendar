import type { ScheduleEvent } from "./types";

export function mergeEvents(
  classEvents: ScheduleEvent[],
  schoolEvents: ScheduleEvent[],
): ScheduleEvent[] {
  return [...classEvents, ...schoolEvents].sort(
    (a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title),
  );
}

/** 4月〜翌3月の12か月を必ず返す。月をまたぐ予定は両方の月に入る。 */
export function groupEventsByMonth(
  events: ScheduleEvent[],
  fiscalYear: number,
): { month: string; events: ScheduleEvent[] }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const m = ((3 + i) % 12) + 1;
    const y = m >= 4 ? fiscalYear : fiscalYear + 1;
    const month = `${y}-${String(m).padStart(2, "0")}`;
    return {
      month,
      events: events.filter(
        (e) => e.startDate.slice(0, 7) <= month && e.endDate.slice(0, 7) >= month,
      ),
    };
  });
}

export function isRecentlyChanged(updatedAt: string, now: Date, days = 7): boolean {
  return now.getTime() - new Date(updatedAt).getTime() <= days * 24 * 60 * 60 * 1000;
}

export function validateEventRange(startDate: string, endDate: string): boolean {
  return endDate >= startDate;
}
