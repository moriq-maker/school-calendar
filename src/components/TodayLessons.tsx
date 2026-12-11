import { todayWeekday } from "@/lib/timetable";
import type { TimetableSlot } from "@/lib/types";

const DAYS = ["月", "火", "水", "木", "金"];

/** 今日の授業を、時限の順に縦に並べる。土日・授業なしの日は案内を出す。 */
export function TodayLessons({ slots, today }: { slots: TimetableSlot[]; today: string }) {
  const weekday = todayWeekday(today);
  const m = Number(today.slice(5, 7));
  const d = Number(today.slice(8, 10));

  if (weekday === null) {
    return (
      <section className="today">
        <div className="today-head"><h2>今日の授業</h2><span>{m}/{d}（休み）</span></div>
        <div className="empty" style={{ border: 0 }}><strong>今日は授業のない日です</strong>下の週間表で、来週の授業を確認できます。</div>
      </section>
    );
  }

  const mine = slots.filter((s) => s.weekday === weekday).sort((a, b) => a.period - b.period);
  const last = Math.max(0, ...slots.map((s) => s.period));
  const periods = Array.from({ length: last }, (_, i) => i + 1);

  return (
    <section className="today" aria-label="今日の授業">
      <div className="today-head">
        <h2>今日の授業</h2>
        <span>{m}/{d}（{DAYS[weekday - 1]}）</span>
      </div>
      {mine.length === 0 ? (
        <div className="empty" style={{ border: 0 }}><strong>今日の授業は登録されていません</strong></div>
      ) : (
        periods.map((p) => {
          const s = mine.find((x) => x.period === p);
          return (
            <div key={p} className={`lesson${s ? "" : " free"}`}>
              <div className="period">{p}<small>限</small></div>
              <div>
                <div className="lesson-subject">{s ? s.subject : "なし"}</div>
                {s && (s.teacher || s.room) && (
                  <div className="lesson-sub">{[s.teacher, s.room].filter(Boolean).join("　")}</div>
                )}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
