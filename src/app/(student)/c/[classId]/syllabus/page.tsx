import { listSyllabi, type SyllabusRow } from "@/lib/data/syllabi";

export const dynamic = "force-dynamic";

const TERM = { first: "前期", second: "後期" } as const;

function Syllabus({ s }: { s: SyllabusRow }) {
  const meta = [
    s.teacher && `担当 ${s.teacher}`,
    s.format,
    s.credits !== null && `${s.credits}単位`,
    s.sessionsPerWeek !== null && `週${s.sessionsPerWeek}コマ`,
  ].filter(Boolean);
  return (
    <details className="panel syllabus">
      <summary>
        <span className="syl-title">{s.subject}</span>
        {meta.length > 0 && <span className="syl-meta">{meta.join("　")}</span>}
      </summary>
      <div className="syl-body">
        {s.overview && <p>{s.overview}</p>}
        {s.grading && Object.keys(s.grading).length > 0 && (
          <dl className="syl-grading">
            {Object.entries(s.grading).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}%</dd></div>
            ))}
          </dl>
        )}
        {(s.textbook || s.subMaterials) && (
          <p className="syl-sub">
            {s.textbook && <>教科書: {s.textbook}<br /></>}
            {s.subMaterials && <>副教材・参考文献: {s.subMaterials}</>}
          </p>
        )}
        {s.plan.length > 0 && (
          <ol className="syl-plan">
            {s.plan.map((p) => (
              <li key={p.n}>
                <span className="n">第{p.n}回</span>
                <span><strong>{p.topic}</strong>{p.detail && <><br />{p.detail}</>}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </details>
  );
}

export default async function SyllabusPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const rows = await listSyllabi(classId);
  if (rows.length === 0) {
    return (
      <main>
        <div className="empty">
          <strong>授業計画は、まだ登録されていません</strong>
          登録されると、科目ごとの授業計画をここで見られます。
        </div>
      </main>
    );
  }
  return (
    <main>
      {(["first", "second"] as const).map((t) => {
        const list = rows.filter((r) => r.term === t);
        if (list.length === 0) return null;
        return (
          <section key={t}>
            <h2 className="h2">{TERM[t]}</h2>
            {list.map((s) => <Syllabus key={s.id} s={s} />)}
          </section>
        );
      })}
    </main>
  );
}
