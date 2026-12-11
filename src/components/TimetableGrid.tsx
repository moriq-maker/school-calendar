import { buildTimetableGrid } from "@/lib/timetable";
import type { TimetableSlot, Weekday } from "@/lib/types";

const DAYS = ["月", "火", "水", "木", "金"];

export function TimetableGrid({ slots, today }: { slots: TimetableSlot[]; today: Weekday | null }) {
  if (slots.length === 0) {
    return (
      <div className="empty">
        <strong>この学期の時間割は、まだ登録されていません</strong>
        担任の先生が入力すると、ここに表示されます。
      </div>
    );
  }
  const periods = Math.max(...slots.map((s) => s.period));
  const grid = buildTimetableGrid(slots, periods);

  return (
    <table className="grid">
      <thead>
        <tr>
          <th className="rail" />
          {DAYS.map((d, i) => (
            <th key={d} className={today === i + 1 ? "is-today" : undefined}>{d}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grid.map((row, p) => (
          <tr key={p}>
            <th className="rail" scope="row">{p + 1}</th>
            {row.map((slot, d) => (
              <td key={d} className={today === d + 1 ? "is-today" : undefined}>
                {slot && (
                  <>
                    {slot.subject}
                    {(slot.teacher || slot.room) && <small>{[slot.teacher, slot.room].filter(Boolean).join(" ")}</small>}
                  </>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
