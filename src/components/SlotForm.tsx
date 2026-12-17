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
  const [belongings, setBelongings] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function pick(weekday: Weekday, period: number) {
    const s = grid[period - 1][weekday - 1];
    setSel({ weekday, period });
    setSubject(s?.subject ?? "");
    setTeacher(s?.teacher ?? "");
    setRoom(s?.room ?? "");
    setBelongings(s?.belongings ?? "");
    setError(null);
  }

  async function save() {
    if (!sel) return;
    setBusy(true);
    const res = await saveSlot({ classId, term, ...sel, subject, teacher, room, belongings });
    setBusy(false);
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
      <p className="picker-lead" style={{ marginBottom: 8 }}>直したいコマを押してください。</p>
      <table className="grid slot-grid">
        <thead>
          <tr><th className="rail" />{DAYS.map((d) => <th key={d}>{d}</th>)}</tr>
        </thead>
        <tbody>
          {grid.map((row, p) => (
            <tr key={p}>
              <th className="rail" scope="row">{p + 1}</th>
              {row.map((s, d) => {
                const on = sel?.weekday === d + 1 && sel.period === p + 1;
                return (
                  <td key={d} className={on ? "sel" : undefined} tabIndex={0}
                    onClick={() => pick((d + 1) as Weekday, p + 1)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick((d + 1) as Weekday, p + 1); } }}>
                    {s?.subject}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {sel && (
        <div className="form panel" style={{ marginTop: 16 }}>
          <h2 className="h2" style={{ margin: 0 }}>{DAYS[sel.weekday - 1]}曜日　{sel.period}限</h2>
          <label className="field">
            <span>科目名</span>
            <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </label>
          <div className="row">
            <label className="field">
              <span>先生（任意）</span>
              <input className="input" value={teacher} onChange={(e) => setTeacher(e.target.value)} />
            </label>
            <label className="field">
              <span>教室（任意）</span>
              <input className="input" value={room} onChange={(e) => setRoom(e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>持ち物（任意）</span>
            <input className="input" value={belongings} onChange={(e) => setBelongings(e.target.value)} placeholder="例: ノートPC、教科書" />
          </label>
          {error && <p role="alert" className="error">{error}</p>}
          <div className="actions">
            <button className="btn primary" onClick={save} disabled={busy}>保存する</button>
            <button className="btn danger" onClick={clear}>このコマを空にする</button>
            <button className="btn" onClick={() => setSel(null)}>やめる</button>
          </div>
        </div>
      )}
    </div>
  );
}
