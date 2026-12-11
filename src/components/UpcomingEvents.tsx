import Link from "next/link";
import { kindClass } from "@/lib/kinds";
import type { ScheduleEvent } from "@/lib/types";

const DOW = ["日", "月", "火", "水", "木", "金", "土"];

function label(date: string, today: string): string {
  const dow = DOW[new Date(`${date}T00:00:00Z`).getUTCDay()];
  const md = `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}（${dow}）`;
  return date === today ? `今日　${md}` : md;
}

/** これからの予定を日付ごとにまとめて表示する。 */
export function UpcomingEvents({
  groups,
  today,
  moreHref,
}: {
  groups: { date: string; events: ScheduleEvent[] }[];
  today: string;
  moreHref: string;
}) {
  return (
    <section className="upcoming" aria-label="これからの予定">
      <div className="today-head plain">
        <h2>これからの予定</h2>
        <Link href={moreHref}>カレンダーを見る</Link>
      </div>
      {groups.length === 0 ? (
        <p className="month-empty">2週間以内の予定はありません</p>
      ) : (
        groups.map((g) => (
          <div key={g.date} className="up-day">
            <div className={`up-date${g.date === today ? " is-today" : ""}`}>{label(g.date, today)}</div>
            {g.events.map((e) => (
              <div key={e.id} className={`up-ev ${kindClass(e.kind)}`}>
                <span className="up-title">{e.title}</span>
                <span className="up-meta">{e.kind}{e.classId === null && "・全校"}</span>
              </div>
            ))}
          </div>
        ))
      )}
    </section>
  );
}
