import type { ScheduleEvent } from "@/lib/types";

/** month は YYYY-MM。日曜始まりの月カレンダー。期間予定は各日に出す。today は YYYY-MM-DD。 */
export function EventCalendar({ events, month, today }: { events: ScheduleEvent[]; month: string; today: string }) {
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const first = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);

  const dateOf = (day: number) => `${month}-${String(day).padStart(2, "0")}`;
  const on = (day: number) => events.filter((e) => e.startDate <= dateOf(day) && dateOf(day) <= e.endDate);

  return (
    <div className="cal">
      {["日", "月", "火", "水", "木", "金", "土"].map((w) => (
        <div key={w} className="cal-dow">{w}</div>
      ))}
      {cells.map((day, i) => (
        <div key={i} className={`cal-cell${day === null ? " blank" : ""}${day && dateOf(day) === today ? " today" : ""}`}>
          {day && (
            <>
              <span className="cal-num">{day}</span>
              {on(day).map((e) => (
                <span key={e.id} className={`cal-ev${e.classId === null ? " school" : ""}`}>{e.title}</span>
              ))}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
