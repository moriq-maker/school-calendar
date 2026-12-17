"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteSlot, saveSlot } from "@/lib/data/timetableWrite";
import { buildTimetableGrid } from "@/lib/timetable";
import type { Term, TimetableSlot, Weekday } from "@/lib/types";

const DAYS = ["月", "火", "水", "木", "金"];
const MIN_PERIODS = 4;
const key = (w: number, p: number) => `${w}-${p}`;

/** 表のマスに科目名を直接入力して保存する。先生・教室・持ち物は、マスを選ぶと下に出る欄で入れる。 */
export function TimetableEditor({ classId, term, slots }: { classId: string; term: Term; slots: TimetableSlot[] }) {
  const router = useRouter();
  const periods = Math.max(MIN_PERIODS, ...slots.map((s) => s.period)) + 1; // 末尾に空き行を1つ足す
  const grid = buildTimetableGrid(slots, periods);
  const [sel, setSel] = useState<{ weekday: Weekday; period: number } | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [teacher, setTeacher] = useState("");
  const [room, setRoom] = useState("");
  const [belongings, setBelongings] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const existing = (w: number, p: number) => grid[p - 1][w - 1];

  function pick(weekday: Weekday, period: number) {
    if (sel?.weekday === weekday && sel.period === period) return;
    const s = existing(weekday, period);
    setSel({ weekday, period });
    setTeacher(s?.teacher ?? "");
    setRoom(s?.room ?? "");
    setBelongings(s?.belongings ?? "");
    setError(null);
    setSaved(null);
  }

  /** マスから出たとき、科目名が変わっていれば保存（空にしたら削除）する。 */
  async function commitSubject(weekday: Weekday, period: number) {
    const k = key(weekday, period);
    const value = draft[k];
    if (value === undefined) return;
    const s = existing(weekday, period);
    const next = value.trim();
    if (next === (s?.subject ?? "")) {
      setDraft(({ [k]: _drop, ...rest }) => rest);
      return;
    }
    setBusy(true);
    const res = next === ""
      ? await deleteSlot(classId, term, weekday, period)
      : await saveSlot({ classId, term, weekday, period, subject: next, teacher: s?.teacher, room: s?.room, belongings: s?.belongings });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setDraft(({ [k]: _drop, ...rest }) => rest);
    setError(null);
    setSaved(`${DAYS[weekday - 1]}曜 ${period}限を保存しました`);
    router.refresh();
  }

  async function saveDetails() {
    if (!sel) return;
    const s = existing(sel.weekday, sel.period);
    if (!s) return setError("先に、表のマスに科目名を入力してください。");
    setBusy(true);
    const res = await saveSlot({ classId, term, ...sel, subject: s.subject, teacher, room, belongings });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setError(null);
    setSaved("保存しました");
    router.refresh();
  }

  async function clear() {
    if (!sel) return;
    const res = await deleteSlot(classId, term, sel.weekday, sel.period);
    if (!res.ok) return setError(res.error);
    setSel(null);
    router.refresh();
  }

  const selSlot = sel ? existing(sel.weekday, sel.period) : null;

  return (
    <div>
      <p className="picker-lead" style={{ marginBottom: 8 }}>
        表のマスに、科目名を直接入力できます。入力したら、ほかのマスへ移ると保存されます（空にすると削除）。
      </p>
      <table className="grid slot-grid">
        <thead>
          <tr><th className="rail" />{DAYS.map((d) => <th key={d}>{d}</th>)}</tr>
        </thead>
        <tbody>
          {grid.map((row, p) => (
            <tr key={p}>
              <th className="rail" scope="row">{p + 1}</th>
              {row.map((s, d) => {
                const w = (d + 1) as Weekday;
                const k = key(w, p + 1);
                const on = sel?.weekday === w && sel.period === p + 1;
                return (
                  <td key={d} className={on ? "sel" : undefined}>
                    <textarea
                      className="cell-input"
                      rows={3}
                      value={draft[k] ?? s?.subject ?? ""}
                      aria-label={`${DAYS[d]}曜 ${p + 1}限の科目`}
                      disabled={busy && on}
                      onFocus={() => pick(w, p + 1)}
                      onChange={(e) => setDraft((x) => ({ ...x, [k]: e.target.value }))}
                      onBlur={() => commitSubject(w, p + 1)}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.target as HTMLTextAreaElement).blur(); } }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {saved && !error && <p role="status" className="ok" style={{ marginTop: 8 }}>{saved}</p>}
      {error && <p role="alert" className="error" style={{ marginTop: 8 }}>{error}</p>}

      {sel && (
        <div className="form panel" style={{ marginTop: 16 }}>
          <h2 className="h2" style={{ margin: 0 }}>
            {DAYS[sel.weekday - 1]}曜日　{sel.period}限{selSlot ? `　${selSlot.subject}` : ""}
          </h2>
          {!selSlot && <p className="settings-note">科目名を表のマスに入力すると、ここで先生・教室・持ち物も入れられます。</p>}
          <div className="row">
            <label className="field">
              <span>先生（任意）</span>
              <input className="input" value={teacher} disabled={!selSlot} onChange={(e) => setTeacher(e.target.value)} />
            </label>
            <label className="field">
              <span>教室（任意）</span>
              <input className="input" value={room} disabled={!selSlot} onChange={(e) => setRoom(e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>持ち物（任意）</span>
            <input className="input" value={belongings} disabled={!selSlot} onChange={(e) => setBelongings(e.target.value)} placeholder="例: ノートPC、教科書" />
          </label>
          <div className="actions">
            <button className="btn primary" onClick={saveDetails} disabled={busy || !selSlot}>保存する</button>
            <button className="btn danger" onClick={clear} disabled={!selSlot}>このコマを空にする</button>
            <button className="btn" onClick={() => setSel(null)}>閉じる</button>
          </div>
        </div>
      )}
    </div>
  );
}
