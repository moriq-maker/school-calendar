"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteEvent, saveEvent } from "@/lib/data/eventsWrite";
import { EVENT_KINDS, type EventInput } from "@/lib/eventInput";
import type { ScheduleEvent } from "@/lib/types";

const empty = (classId: string | null): EventInput => ({
  classId, startDate: "", endDate: "", title: "", kind: EVENT_KINDS[0], memo: "",
});

const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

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
      <form onSubmit={submit} className="form panel">
        <h2 className="h2" style={{ margin: 0 }}>{form.id ? "予定を直す" : "予定を追加する"}</h2>
        <label className="field">
          <span>タイトル</span>
          <input className="input" value={form.title} onChange={(e) => set({ title: e.target.value })} />
        </label>
        <div className="row">
          <label className="field">
            <span>開始日</span>
            <input className="input" type="date" value={form.startDate}
              onChange={(e) => set({ startDate: e.target.value, endDate: form.endDate || e.target.value })} />
          </label>
          <label className="field">
            <span>終了日</span>
            <input className="input" type="date" value={form.endDate} onChange={(e) => set({ endDate: e.target.value })} />
          </label>
        </div>
        <label className="field">
          <span>種別</span>
          <select className="select" value={form.kind} onChange={(e) => set({ kind: e.target.value })}>
            {EVENT_KINDS.map((k) => <option key={k}>{k}</option>)}
          </select>
        </label>
        <label className="field">
          <span>メモ（任意）</span>
          <textarea className="textarea" value={form.memo ?? ""} onChange={(e) => set({ memo: e.target.value })} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="actions">
          <button type="submit" className="btn primary" disabled={busy}>保存する</button>
          {form.id && <button type="button" className="btn" onClick={() => setForm(empty(classId))}>やめる</button>}
        </div>
      </form>

      <h2 className="h2">登録済みの予定</h2>
      {events.length === 0 ? (
        <div className="empty"><strong>予定は、まだありません</strong>上のフォームから追加できます。</div>
      ) : (
        <ul className="list panel" style={{ padding: "0 16px" }}>
          {events.map((e) => (
            <li key={e.id}>
              <div className="grow">
                <div className="t">{e.title}</div>
                <div className="s">
                  {md(e.startDate)}{e.startDate !== e.endDate && ` 〜 ${md(e.endDate)}`}　{e.kind}
                </div>
              </div>
              <button className="btn small" onClick={() => { setForm({ id: e.id, classId: e.classId, startDate: e.startDate, endDate: e.endDate, title: e.title, kind: e.kind, memo: e.memo ?? "" }); window.scrollTo({ top: 0 }); }}>直す</button>
              <button className="btn small danger" onClick={() => remove(e.id)}>削除</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
