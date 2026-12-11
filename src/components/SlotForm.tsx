"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteSlot, saveSlot } from "@/lib/data/timetableWrite";
import { buildTimetableGrid } from "@/lib/timetable";
import type { Term, TimetableSlot, Weekday } from "@/lib/types";

const DAYS = ["月", "火", "水", "木", "金"];
const MIN_PERIODS = 4;

export function TimetableEditor({ classId, term, slots }: { classId: string; term: Term; slots: TimetableSlot[] }) {
  const router = useRouter();
  const periods = Math.max(MIN_PERIODS, ...slots.map((s) => s.period)) + 1; // 末尾に空き行を1つ足す
  const grid = buildTimetableGrid(slots, periods);
  const [sel, setSel] = useState<{ weekday: Weekday; period: number } | null>(null);
  const [subject, setSubject] = useState("");
  const [teacher, setTeacher] = useState("");
  const [room, setRoom] = useState("");
  const [error, setError] = useState<string | null>(null);

  function pick(weekday: Weekday, period: number) {
    const s = grid[period - 1][weekday - 1];
    setSel({ weekday, period });
    setSubject(s?.subject ?? "");
    setTeacher(s?.teacher ?? "");
    setRoom(s?.room ?? "");
    setError(null);
  }

  async function save() {
    if (!sel) return;
    const res = await saveSlot({ classId, term, ...sel, subject, teacher, room });
    if (!res.ok) return setError(res.error);
    setSel(null);
    router.refresh();
  }

  async function clear() {
    if (!sel) return;
    const res = await deleteSlot(classId, term, sel.weekday, sel.period);
    if (!res.ok) return setError(res.error);
    setSel(null);
    router.refresh();
  }

  return (
    <div>
      <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", fontSize: 12 }}>
        <thead><tr><th style={{ width: 28 }} />{DAYS.map((d) => <th key={d}>{d}</th>)}</tr></thead>
        <tbody>
          {grid.map((row, p) => (
            <tr key={p}>
              <th>{p + 1}</th>
              {row.map((s, d) => (
                <td key={d} onClick={() => pick((d + 1) as Weekday, p + 1)}
                  style={{ border: "1px solid #ddd", height: 44, cursor: "pointer", wordBreak: "break-all",
                    background: sel?.weekday === d + 1 && sel.period === p + 1 ? "#cfe" : undefined }}>
                  {s?.subject}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {sel && (
        <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
          <strong>{DAYS[sel.weekday - 1]}曜 {sel.period}限</strong>
          <input placeholder="科目名" value={subject} onChange={(e) => setSubject(e.target.value)} style={{ padding: 10 }} />
          <input placeholder="先生名（任意）" value={teacher} onChange={(e) => setTeacher(e.target.value)} style={{ padding: 10 }} />
          <input placeholder="教室（任意）" value={room} onChange={(e) => setRoom(e.target.value)} style={{ padding: 10 }} />
          {error && <p role="alert" style={{ color: "#c00", margin: 0 }}>{error}</p>}
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={save} style={{ padding: 12, flex: 1 }}>保存</button>
            <button onClick={clear}>このコマを空にする</button>
          </div>
        </div>
      )}
    </div>
  );
}
