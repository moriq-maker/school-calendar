"use client";

import { useState } from "react";
import { EVENT_KINDS } from "@/lib/eventInput";
import { groupEventsByMonth, isRecentlyEdited } from "@/lib/events";
import { kindClass } from "@/lib/kinds";
import { todayJst } from "@/lib/today";
import type { ScheduleEvent } from "@/lib/types";

const DOW = ["日", "月", "火", "水", "木", "金", "土"];
const dow = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}（${DOW[dow(d)]}）`;

export function EventList({
  events,
  fiscalYear,
  now,
  currentMonth,
}: {
  events: ScheduleEvent[];
  fiscalYear: number;
  now: Date;
  currentMonth: string;
}) {
  const [kind, setKind] = useState<string | null>(null);
  const today = todayJst(now);
  const shown = kind ? events.filter((e) => e.kind === kind) : events;
  const count = (k: string) => events.filter((e) => e.kind === k).length;
  // 予定のない月は隠す（今月だけは見出しを残す）。絞り込み中は予定のある月だけ。
  const months = groupEventsByMonth(shown, fiscalYear).filter(
    (m) => m.events.length > 0 || (!kind && m.month === currentMonth),
  );

  return (
    <div>
      <div className="filter" role="group" aria-label="種類で絞り込む">
        <button type="button" className="chip" aria-pressed={kind === null} onClick={() => setKind(null)}>すべて</button>
        {EVENT_KINDS.filter((k) => count(k) > 0).map((k) => (
          <button key={k} type="button" className={`chip ${kindClass(k)}`} aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}>
            {k}<span>{count(k)}</span>
          </button>
        ))}
      </div>
      {months.length === 0 && <p className="month-empty">この種類の予定はありません</p>}
      {months.map(({ month, events: list }) => (
        <section key={month} id={`m-${month}`} className="month">
          <h2>
            {month.slice(0, 4)}年{Number(month.slice(5))}月
            {month === currentMonth && <span>今月</span>}
          </h2>
          {list.length === 0 ? (
            <p className="month-empty">予定はありません</p>
          ) : (
            list.map((e) => {
              const w = dow(e.startDate);
              return (
                <article key={e.id} className={`ev ${kindClass(e.kind)}${e.endDate < today ? " past" : ""}`}>
                  <div className="ev-date">
                    <div className="ev-day">{Number(e.startDate.slice(8, 10))}</div>
                    <div className={`ev-dow${w === 6 ? " sat" : w === 0 ? " sun" : ""}`}>{DOW[w]}</div>
                  </div>
                  <div>
                    <div className="ev-title">{e.title}</div>
                    {e.startDate !== e.endDate && <div className="ev-range">{md(e.startDate)} 〜 {md(e.endDate)}</div>}
                    {e.memo && <div className="ev-memo">{e.memo}</div>}
                    <div className="tags">
                      <span className="tag kind">{e.kind}</span>
                      {e.classId === null && <span className="tag school">全校</span>}
                      {isRecentlyEdited(e.createdAt, e.updatedAt, now) && <span className="tag changed">内容を変更</span>}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      ))}
    </div>
  );
}
