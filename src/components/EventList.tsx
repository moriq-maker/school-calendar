import { groupEventsByMonth, isRecentlyChanged } from "@/lib/events";
import { kindClass } from "@/lib/kinds";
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
  return (
    <div>
      {groupEventsByMonth(events, fiscalYear).map(({ month, events: list }) => (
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
                <article key={e.id} className={`ev ${kindClass(e.kind)}`}>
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
                      {isRecentlyChanged(e.updatedAt, now) && <span className="tag changed">変更あり</span>}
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
