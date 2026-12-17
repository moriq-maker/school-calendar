import { periodTime } from "@/lib/periods";
import type { NextLesson } from "@/lib/lessons";

/** 「今日」タブの最上部。いま必要な1コマだけを大きく出す。 */
export function NextLessonCard({ next }: { next: NextLesson }) {
  if (next.kind === "none") return null;
  if (next.kind === "done") {
    return (
      <section className="next-card done" aria-label="次の授業">
        <div className="next-label">今日の授業は終わりました</div>
        <div className="next-sub">おつかれさまでした。</div>
      </section>
    );
  }
  const s = next.slot;
  const t = periodTime(s.period);
  return (
    <section className={`next-card${next.kind === "now" ? " live" : ""}`} aria-label="次の授業">
      <div className="next-label">{next.kind === "now" ? "いま" : "次は"}　{s.period}限</div>
      <div className="next-subject">{s.subject}</div>
      <div className="next-sub">
        {[t && (next.kind === "now" ? `〜${t.end}` : `${t.start}〜`), s.room, s.teacher].filter(Boolean).join("・")}
      </div>
      {s.belongings && <div className="next-bring">持ち物：{s.belongings}</div>}
    </section>
  );
}
