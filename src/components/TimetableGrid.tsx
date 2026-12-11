import { buildTimetableGrid } from "@/lib/timetable";
import type { TimetableSlot, Weekday } from "@/lib/types";

const DAYS = ["月", "火", "水", "木", "金"];

export function TimetableGrid({ slots, today }: { slots: TimetableSlot[]; today: Weekday | null }) {
  if (slots.length === 0) return <p>まだ登録されていません。</p>;
  const periods = Math.max(...slots.map((s) => s.period));
  const grid = buildTimetableGrid(slots, periods);

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", fontSize: 12 }}>
      <thead>
        <tr>
          <th style={{ width: 28 }} />
          {DAYS.map((d, i) => (
            <th key={d} style={{ padding: 4, background: today === i + 1 ? "#ffe9a8" : undefined }}>
              {d}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grid.map((row, p) => (
          <tr key={p}>
            <th style={{ border: "1px solid #ddd" }}>{p + 1}</th>
            {row.map((slot, d) => (
              <td
                key={d}
                style={{
                  border: "1px solid #ddd",
                  padding: 4,
                  verticalAlign: "top",
                  wordBreak: "break-all",
                  background: today === d + 1 ? "#fff6d8" : undefined,
                }}
              >
                {slot && (
                  <>
                    <div>{slot.subject}</div>
                    {(slot.teacher || slot.room) && (
                      <div style={{ color: "#666", fontSize: 10 }}>
                        {[slot.teacher, slot.room].filter(Boolean).join(" / ")}
                      </div>
                    )}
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
