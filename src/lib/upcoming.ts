import type { ScheduleEvent } from "./types";

export function eventsOn(events: ScheduleEvent[], date: string): ScheduleEvent[] {
  return events.filter((e) => e.startDate <= date && date <= e.endDate);
}

function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** today から days 日間（今日を含む）のうち、予定がある日だけを日付順に返す。 */
export function groupUpcoming(
  events: ScheduleEvent[],
  today: string,
  days: number,
): { date: string; events: ScheduleEvent[] }[] {
  const out: { date: string; events: ScheduleEvent[] }[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const list = eventsOn(events, date);
    if (list.length > 0) out.push({ date, events: list });
  }
  return out;
}
