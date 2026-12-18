"use client";

import { useEffect, useState } from "react";
import type { SyllabusRow } from "@/lib/data/syllabi";

const TERM = { first: "前期", second: "後期" } as const;

function Syllabus({ s, autoOpen }: { s: SyllabusRow; autoOpen: boolean }) {
  const meta = [
    s.teacher && `担当 ${s.teacher}`,
    s.format,
    s.credits !== null && `${s.credits}単位`,
    s.sessionsPerWeek !== null && `週${s.sessionsPerWeek}コマ`,
  ].filter(Boolean);
  // 時間割から開いたときは、その科目を開いて見える位置までスクロールする
  useEffect(() => {
    if (!autoOpen) return;
    const el = document.getElementById(`syl-${s.id}`) as HTMLDetailsElement | null;
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: "start" });
  }, [autoOpen, s.id]);
  return (
    <details id={`syl-${s.id}`} className="panel syllabus">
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

/** 科目名・担当で絞り込める、学期ごとのシラバス一覧。 */
export function SyllabusList({ rows, openId }: { rows: SyllabusRow[]; openId?: string }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = needle
    ? rows.filter((r) => `${r.subject} ${r.teacher ?? ""}`.toLowerCase().includes(needle))
    : rows;
  return (
    <>
      <input
        className="input syl-search"
        type="search"
        placeholder="科目名・担当で探す"
        aria-label="シラバスを検索"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {shown.length === 0 && <p className="month-empty">「{q}」に合うシラバスはありません</p>}
      {(["first", "second"] as const).map((t) => {
        const list = shown.filter((r) => r.term === t);
        if (list.length === 0) return null;
        return (
          <section key={t}>
            <h2 className="h2">{TERM[t]}</h2>
            {list.map((s) => <Syllabus key={s.id} s={s} autoOpen={s.id === openId} />)}
          </section>
        );
      })}
    </>
  );
}
