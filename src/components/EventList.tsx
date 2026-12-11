import { groupEventsByMonth, isRecentlyChanged } from "@/lib/events";
import type { ScheduleEvent } from "@/lib/types";

const fmt = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

export function EventList({
  events,
  fiscalYear,
  now,
}: {
  events: ScheduleEvent[];
  fiscalYear: number;
  now: Date;
}) {
  return (
    <div>
      {groupEventsByMonth(events, fiscalYear).map(({ month, events: list }) => (
        <section key={month} style={{ margin: "16px 0" }}>
          <h2 style={{ fontSize: 16, margin: "0 0 6px" }}>
            {month.slice(0, 4)}年{Number(month.slice(5))}月
          </h2>
          {list.length === 0 ? (
            <p style={{ color: "#888", margin: 0 }}>予定なし</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {list.map((e) => (
                <li key={e.id} style={{ padding: "6px 0", borderBottom: "1px solid #eee" }}>
                  <span style={{ color: "#555" }}>
                    {e.startDate === e.endDate ? fmt(e.startDate) : `${fmt(e.startDate)}〜${fmt(e.endDate)}`}
                  </span>{" "}
                  {e.title}
                  <small style={{ color: "#888" }}> {e.kind}</small>
                  {e.classId === null && <Badge text="全校" />}
                  {isRecentlyChanged(e.updatedAt, now) && <Badge text="変更あり" strong />}
                  {e.memo && <div style={{ fontSize: 13, color: "#555" }}>{e.memo}</div>}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function Badge({ text, strong }: { text: string; strong?: boolean }) {
  return (
    <span
      style={{
        marginLeft: 6,
        fontSize: 11,
        padding: "1px 6px",
        borderRadius: 8,
        background: strong ? "#d33" : "#468",
        color: "#fff",
      }}
    >
      {text}
    </span>
  );
}
