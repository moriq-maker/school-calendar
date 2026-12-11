"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteEvent, saveEvent } from "@/lib/data/eventsWrite";
import { EVENT_KINDS, type EventInput } from "@/lib/eventInput";
import type { ScheduleEvent } from "@/lib/types";

const empty = (classId: string | null): EventInput => ({
  classId, startDate: "", endDate: "", title: "", kind: EVENT_KINDS[0], memo: "",
});

export function EventEditor({ classId, events }: { classId: string | null; events: ScheduleEvent[] }) {
  const router = useRouter();
  const [form, setForm] = useState<EventInput>(empty(classId));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await saveEvent(form);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setForm(empty(classId));
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("この予定を削除しますか？")) return;
    const res = await deleteEvent(id);
    if (!res.ok) return setError(res.error);
    router.refresh();
  }

  const set = (patch: Partial<EventInput>) => setForm({ ...form, ...patch });

  return (
    <div>
      <form onSubmit={submit} style={{ display: "grid", gap: 8, margin: "12px 0" }}>
        <strong>{form.id ? "予定を編集" : "予定を追加"}</strong>
        <input placeholder="タイトル" value={form.title} onChange={(e) => set({ title: e.target.value })} style={{ padding: 10 }} />
        <label>開始日 <input type="date" value={form.startDate}
          onChange={(e) => set({ startDate: e.target.value, endDate: form.endDate || e.target.value })} /></label>
        <label>終了日 <input type="date" value={form.endDate} onChange={(e) => set({ endDate: e.target.value })} /></label>
        <select value={form.kind} onChange={(e) => set({ kind: e.target.value })} style={{ padding: 10 }}>
          {EVENT_KINDS.map((k) => <option key={k}>{k}</option>)}
        </select>
        <textarea placeholder="メモ（任意）" value={form.memo ?? ""} onChange={(e) => set({ memo: e.target.value })} />
        {error && <p role="alert" style={{ color: "#c00", margin: 0 }}>{error}</p>}
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={busy} style={{ padding: 12, flex: 1 }}>保存</button>
          {form.id && <button type="button" onClick={() => setForm(empty(classId))}>キャンセル</button>}
        </div>
      </form>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {events.map((e) => (
          <li key={e.id} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
            {e.startDate}{e.startDate !== e.endDate && `〜${e.endDate}`} {e.title} <small>{e.kind}</small>{" "}
            <button onClick={() => setForm({ id: e.id, classId: e.classId, startDate: e.startDate, endDate: e.endDate, title: e.title, kind: e.kind, memo: e.memo ?? "" })}>編集</button>{" "}
            <button onClick={() => remove(e.id)}>削除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
