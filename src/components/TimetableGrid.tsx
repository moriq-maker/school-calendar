"use client";

import Link from "next/link";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { periodTime } from "@/lib/periods";
import { findSyllabus } from "@/lib/syllabusMatch";
import { buildTimetableGrid } from "@/lib/timetable";
import type { TimetableSlot, Weekday } from "@/lib/types";

const DAYS = ["月", "火", "水", "木", "金"];

export function TimetableGrid({
  slots,
  today,
  classId,
  syllabi,
}: {
  slots: TimetableSlot[];
  today: Weekday | null;
  /** 指定すると、コマの詳細からシラバスへ移動できる（取り込みの確認画面などでは省略） */
  classId?: string;
  syllabi?: { id: string; subject: string }[];
}) {
  const [picked, setPicked] = useState<TimetableSlot | null>(null);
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
  const t = picked ? periodTime(picked.period) : null;
  const syllabus = picked && syllabi ? findSyllabus(picked.subject, syllabi) : undefined;

  return (
    <>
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
          {grid.map((row, p) => {
            const pt = periodTime(p + 1);
            return (
              <tr key={p}>
                <th className="rail" scope="row">
                  {p + 1}
                  {pt && <small>{pt.start.replace(/^0/, "")}<span className="tilde" aria-hidden="true">〜</span>{pt.end.replace(/^0/, "")}</small>}
                </th>
                {row.map((slot, d) => (
                  <td key={d} className={today === d + 1 ? "is-today" : undefined}>
                    {slot && (
                      <button type="button" className="cell" onClick={() => setPicked(slot)}>
                        {slot.subject}
                        {slot.room && <small>{slot.room}</small>}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <Sheet open={picked !== null} onClose={() => setPicked(null)} title={picked?.subject ?? ""}>
        {picked && (
          <dl className="detail">
            <div><dt>曜日・時限</dt><dd>{DAYS[picked.weekday - 1]}曜 {picked.period}限{t && `（${t.start}–${t.end}）`}</dd></div>
            {picked.teacher && <div><dt>担当</dt><dd>{picked.teacher}</dd></div>}
            {picked.room && <div><dt>教室</dt><dd>{picked.room}</dd></div>}
            {picked.belongings && <div><dt>持ち物</dt><dd>{picked.belongings}</dd></div>}
          </dl>
        )}
        {picked && classId && syllabi && (
          syllabus ? (
            <Link className="btn" href={`/c/${classId}/syllabus?open=${syllabus.id}`}>この科目のシラバスを見る</Link>
          ) : (
            <p className="month-empty">この科目のシラバスは、まだ登録されていません</p>
          )
        )}
      </Sheet>
    </>
  );
}
