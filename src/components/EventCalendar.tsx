import type { ScheduleEvent } from "@/lib/types";

/** month は YYYY-MM。日曜始まりの月カレンダー。期間予定は各日に出す。 */
export function EventCalendar({ events, month }: { events: ScheduleEvent[]; month: string }) {
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const first = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);

  const on = (day: number) => {
    const d = `${month}-${String(day).padStart(2, "0")}`;
    return events.filter((e) => e.startDate <= d && d <= e.endDate);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, fontSize: 11 }}>
      {["日", "月", "火", "水", "木", "金", "土"].map((w) => (
        <div key={w} style={{ textAlign: "center", fontWeight: "bold" }}>{w}</div>
      ))}
      {cells.map((day, i) => (
        <div key={i} style={{ minHeight: 56, border: "1px solid #eee", padding: 2, overflow: "hidden" }}>
          {day && (
            <>
              <div>{day}</div>
              {on(day).map((e) => (
                <div key={e.id} style={{ background: e.classId === null ? "#cde" : "#fec", marginTop: 1, padding: "0 2px" }}>
                  {e.title}
                </div>
              ))}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
