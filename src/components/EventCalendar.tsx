"use client";

import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { holidayName } from "@/lib/holidays";
import { kindClass } from "@/lib/kinds";
import { eventsOn } from "@/lib/upcoming";
import type { ScheduleEvent } from "@/lib/types";

const DOW = ["日", "月", "火", "水", "木", "金", "土"];

/** month は YYYY-MM。日曜始まりの月カレンダー。期間予定は各日に出す。日をタップするとその日の予定を表示。 */
export function EventCalendar({ events, month, today }: { events: ScheduleEvent[]; month: string; today: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const first = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);
  const dateOf = (day: number) => `${month}-${String(day).padStart(2, "0")}`;

  const pickedEvents = picked ? eventsOn(events, picked) : [];
  const pickedHoliday = picked ? holidayName(picked) : null;
  const pickedTitle = picked
    ? `${Number(picked.slice(5, 7))}月${Number(picked.slice(8, 10))}日（${DOW[new Date(`${picked}T00:00:00Z`).getUTCDay()]}）`
    : "";

  return (
    <>
      <div className="cal">
        {DOW.map((w, i) => (
          <div key={w} className={`cal-dow${i === 0 ? " sun" : i === 6 ? " sat" : ""}`}>{w}</div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={i} className="cal-cell blank" />;
          const date = dateOf(day);
          const list = eventsOn(events, date);
          const holiday = holidayName(date);
          const col = i % 7;
          return (
            <button
              key={i}
              type="button"
              className={`cal-cell${date === today ? " today" : ""}${holiday || col === 0 ? " sun" : col === 6 ? " sat" : ""}`}
              onClick={() => setPicked(date)}
              aria-label={`${m}月${day}日${holiday ? `、${holiday}` : ""}${list.length ? `、予定${list.length}件` : ""}`}
            >
              <span className="cal-num">{day}</span>
              {holiday && <span className="cal-holiday">{holiday}</span>}
              <span className="cal-dots" aria-hidden="true">
                {list.slice(0, 4).map((e) => <i key={e.id} className={kindClass(e.kind)} />)}
              </span>
              {list.slice(0, 2).map((e) => (
                <span key={e.id} className={`cal-ev ${kindClass(e.kind)}`}>{e.title}</span>
              ))}
              {list.length > 2 && <span className="cal-more">+{list.length - 2}</span>}
            </button>
          );
        })}
      </div>
      <Sheet open={picked !== null} onClose={() => setPicked(null)} title={pickedTitle}>
        {pickedHoliday && <p className="holiday-line">祝日：{pickedHoliday}</p>}
        {pickedEvents.length === 0 ? (
          <p className="month-empty">{pickedHoliday ? "学校の予定はありません" : "この日の予定はありません"}</p>
        ) : (
          pickedEvents.map((e) => (
            <div key={e.id} className={`up-ev ${kindClass(e.kind)}`}>
              <div>
                <div className="up-title">{e.title}</div>
                {e.startDate !== e.endDate && (
                  <div className="up-meta">{Number(e.startDate.slice(5, 7))}/{Number(e.startDate.slice(8))} 〜 {Number(e.endDate.slice(5, 7))}/{Number(e.endDate.slice(8))}</div>
                )}
                {e.memo && <div className="ev-memo">{e.memo}</div>}
              </div>
              <span className="up-meta">{e.kind}{e.classId === null && "・全校"}</span>
            </div>
          ))
        )}
      </Sheet>
      <ul className="legend" aria-label="色の見方">
        {(["行事", "試験", "休み", "就職", "その他"] as const).map((k) => (
          <li key={k}><i className={kindClass(k)} />{k}</li>
        ))}
        <li><b className="legend-red">赤い日付</b>祝日・日曜</li>
        <li><span className="tag school">全校</span>全校共通</li>
      </ul>
    </>
  );
}
