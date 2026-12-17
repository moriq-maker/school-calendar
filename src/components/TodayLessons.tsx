import { currentPeriod, periodTime } from "@/lib/periods";
import { todayWeekday } from "@/lib/timetable";
import type { TimetableSlot } from "@/lib/types";

const DAYS = ["月", "火", "水", "木", "金"];

/** 今日の授業を時刻つきで縦に並べる。授業中の時限は強調する。now は "HH:MM"。 */
export function TodayLessons({ slots, today, now, dayOff, label = "今日" }: { slots: TimetableSlot[]; today: string; now: string | null; dayOff?: string | null; label?: string }) {
  const weekday = todayWeekday(today);

  // 年間予定に「休み」がある日は、時間割があっても授業なしとして表示する
  if (dayOff) {
    return (
      <section className="today" aria-label="今日の授業">
        <div className="empty" style={{ border: 0 }}>
          <strong>{label}は授業はありません</strong>
          {dayOff}
        </div>
      </section>
    );
  }

  if (weekday === null) {
    return (
      <section className="today" aria-label="今日の授業">
        <div className="empty" style={{ border: 0 }}>
          <strong>{label}は授業のない日です</strong>
          「時間割」タブで、来週の授業を確認できます。
        </div>
      </section>
    );
  }

  const mine = slots.filter((s) => s.weekday === weekday).sort((a, b) => a.period - b.period);
  // その日の最後の授業の時限まで表示する（2限で終わる日は2限まで）。間の空きコマは「なし」で表示。
  const last = Math.max(0, ...mine.map((s) => s.period));
  const periods = Array.from({ length: last }, (_, i) => i + 1);
  const nowPeriod = now === null ? null : currentPeriod(now);

  return (
    <section className="today" aria-label="今日の授業">
      <div className="today-head">
        <h2>{label}の授業</h2>
        <span>{DAYS[weekday - 1]}曜日</span>
      </div>
      {mine.length === 0 ? (
        <div className="empty" style={{ border: 0 }}><strong>{label}の授業は登録されていません</strong></div>
      ) : (
        periods.map((p) => {
          const s = mine.find((x) => x.period === p);
          const t = periodTime(p);
          const live = nowPeriod === p;
          return (
            <div key={p} className={`lesson${s ? "" : " free"}${live ? " live" : ""}`} aria-current={live ? "true" : undefined}>
              <div className="period">{p}<small>限</small></div>
              <div>
                <div className="lesson-subject">{s ? s.subject : "なし"}</div>
                {t && <div className="lesson-time">{t.start}–{t.end}{live && <b>授業中</b>}</div>}
                {s && (s.teacher || s.room) && (
                  <div className="lesson-sub">{[s.teacher, s.room].filter(Boolean).join("　")}</div>
                )}
                {s?.belongings && <div className="lesson-bring">持ち物：{s.belongings}</div>}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
