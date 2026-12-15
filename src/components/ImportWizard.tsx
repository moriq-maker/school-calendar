"use client";

import { useRef, useState } from "react";
import { TimetableGrid } from "@/components/TimetableGrid";
import { commitImport, type CommitResult } from "@/lib/data/import";
import { compareClasses } from "@/lib/departments";
import { EVENT_KINDS } from "@/lib/eventInput";
import { CsvError, decodeText, importFromCsvTexts, TEMPLATES } from "@/lib/import/csv";
import { guessClassId } from "@/lib/import/match";
import type { ImportEvent, ImportSlot, ImportSyllabus } from "@/lib/import/schema";
import type { ClassInfo, Term, TimetableSlot, Weekday } from "@/lib/types";

const DAYS = ["", "月", "火", "水", "木", "金"];
const label = (c: ClassInfo) => `${c.departmentName} ${c.grade}年`;

interface TtItem { include: boolean; classId: string; term: Term | ""; classLabel: string; slots: ImportSlot[] }
interface EvItem extends ImportEvent { include: boolean }
interface SyItem extends Omit<ImportSyllabus, "term"> { include: boolean; classId: string; term: Term | "" }

function ClassSelect({ classes, value, onChange, allowSchool }: { classes: ClassInfo[]; value: string; onChange: (v: string) => void; allowSchool?: boolean }) {
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value)} aria-label="登録先のクラス">
      <option value="">クラスを選ぶ</option>
      {allowSchool && <option value="school">全校共通</option>}
      {[...classes].sort(compareClasses).map((c) => <option key={c.id} value={c.id}>{label(c)}</option>)}
    </select>
  );
}
function TermSelect({ value, onChange }: { value: Term | ""; onChange: (v: Term | "") => void }) {
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value as Term | "")} aria-label="学期">
      <option value="">学期を選ぶ</option>
      <option value="first">前期</option>
      <option value="second">後期</option>
    </select>
  );
}

export function ImportWizard({ classes }: { classes: ClassInfo[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState<"read" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [tts, setTts] = useState<TtItem[] | null>(null);
  const [evs, setEvs] = useState<EvItem[]>([]);
  const [evClass, setEvClass] = useState("");
  const [syl, setSyl] = useState<SyItem[]>([]);
  const [done, setDone] = useState<Extract<CommitResult, { ok: true }> | null>(null);

  function addFiles(list: FileList | File[]) {
    setFiles((prev) => [...prev, ...Array.from(list)].slice(0, 10));
    setError(null);
  }

  async function read() {
    setBusy("read");
    setError(null);
    try {
      const texts = await Promise.all(files.map(async (f) => ({ name: f.name, text: decodeText(await f.arrayBuffer()) })));
      const r = importFromCsvTexts(texts);
      setNotes(r.notes);
      setTts(r.timetables.map((t) => ({
        include: true, classId: guessClassId(t.classLabel, classes) ?? "", term: t.term ?? "", classLabel: t.classLabel, slots: t.slots,
      })));
      setEvs(r.events.map((e) => ({ ...e, include: true })));
      setEvClass("");
      setSyl(r.syllabi.map((s) => ({
        ...s, include: true, classId: guessClassId(s.classLabel, classes) ?? "", term: s.term ?? "",
      })));
    } catch (e) {
      setError(e instanceof CsvError ? e.message : "ファイルを読み取れませんでした。CSV ファイルを選んでください。");
    } finally {
      setBusy(null);
    }
  }

  const ttOk = (tts ?? []).every((t) => !t.include || (t.classId && t.term));
  const evOk = evs.every((e) => !e.include) || evClass !== "";
  const syOk = syl.every((s) => !s.include || (s.classId && s.term));
  const count =
    (tts ?? []).filter((t) => t.include).length + evs.filter((e) => e.include).length + syl.filter((s) => s.include).length;

  async function save() {
    setBusy("save");
    setError(null);
    const r = await commitImport({
      timetables: (tts ?? []).filter((t) => t.include).map((t) => ({ classId: t.classId, term: t.term as Term, slots: t.slots })),
      events: evs.filter((e) => e.include).map(({ include: _i, ...e }) => ({ ...e, classId: evClass === "school" ? null : evClass })),
      syllabi: syl.filter((s) => s.include).map(({ include: _i, ...s }) => ({ ...s, classId: s.classId, term: s.term as Term })),
    });
    setBusy(null);
    if (!r.ok) { setError(r.error); return; }
    setDone(r);
    setTts(null); setEvs([]); setSyl([]); setFiles([]);
  }

  if (done) {
    return (
      <div className="panel">
        <h2 className="h2" style={{ marginTop: 0 }}>登録しました</h2>
        <ul style={{ margin: "0 0 16px", paddingLeft: 20 }}>
          {done.slots > 0 && <li>時間割: {done.slots}コマ</li>}
          {done.events > 0 && <li>予定: {done.events}件{done.skippedEvents > 0 && `（同じ予定が既にあるため ${done.skippedEvents}件は登録しませんでした）`}</li>}
          {done.syllabi > 0 && <li>シラバス: {done.syllabi}科目</li>}
        </ul>
        <button className="btn primary" onClick={() => setDone(null)}>続けて取り込む</button>
      </div>
    );
  }

  if (tts === null) {
    return (
      <div className="form">
        <div
          className={`drop${over ? " over" : ""}`}
          role="button" tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") input.current?.click(); }}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); }}
        >
          <strong>CSVファイルを選ぶ（またはここにドロップ）</strong>
          <span>時間割・年間予定・シラバスのCSV。複数まとめて選べます</span>
        </div>
        <input ref={input} type="file" accept=".csv,text/csv" multiple hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
        {files.length > 0 && (
          <ul className="files">
            {files.map((f, i) => (
              <li key={i}>
                {f.name}（{Math.max(1, Math.round(f.size / 1024))}KB）{" "}
                <button className="btn small" onClick={() => setFiles(files.filter((_, j) => j !== i))}>外す</button>
              </li>
            ))}
          </ul>
        )}
        {error && <p role="alert" className="error">{error}</p>}
        <button className="btn primary" disabled={files.length === 0 || busy !== null} onClick={read}>
          読み取る
        </button>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>読み取ったあと、登録する前に内容を確認・修正できます。</p>
        <div className="panel">
          <h2 className="h2" style={{ marginTop: 0 }}>CSVのひな形</h2>
          <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 8 }}>
            ひな形をダウンロードして Excel などで編集し、CSV で保存してください。1行目の見出しは変えないでください。
          </p>
          <div className="actions">
            {TEMPLATES.map((t) => (
              <a key={t.name} className="btn small" download={t.name} href={`data:text/csv;charset=utf-8,${encodeURIComponent(t.text)}`}>{t.label}</a>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const upTt = (i: number, patch: Partial<TtItem>) => setTts(tts.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  const upEv = (i: number, patch: Partial<EvItem>) => setEvs(evs.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const upSy = (i: number, patch: Partial<SyItem>) => setSyl(syl.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  return (
    <div>
      <p style={{ marginBottom: 12 }}>読み取った内容です。直すところがあれば直して、問題なければ一番下の「この内容で登録する」を押してください。</p>
      {notes && <p className="note" style={{ marginBottom: 12 }}>読み取りのメモ: {notes}</p>}

      {tts.map((t, i) => (
        <section key={`tt${i}`} className={`panel${t.include ? "" : " imp-excluded"}`}>
          <div className="imp-head">
            <h2 className="h2">時間割{t.classLabel && `（資料の表記: ${t.classLabel}）`}</h2>
            <label className="imp-check"><input type="checkbox" checked={t.include} onChange={(e) => upTt(i, { include: e.target.checked })} />登録する</label>
          </div>
          <div className="imp-sel" style={{ margin: "8px 0 12px" }}>
            <ClassSelect classes={classes} value={t.classId} onChange={(v) => upTt(i, { classId: v })} />
            <TermSelect value={t.term} onChange={(v) => upTt(i, { term: v })} />
          </div>
          <TimetableGrid slots={t.slots.map((s): TimetableSlot => ({ ...s, classId: t.classId, term: (t.term || "first") as Term, weekday: s.weekday as Weekday, teacher: s.teacher || undefined, room: s.room || undefined }))} today={null} />
          <div className="imp-scroll" style={{ marginTop: 12 }}>
            <table className="imp-table">
              <thead><tr><th>曜日</th><th>時限</th><th>科目</th><th>先生</th><th>教室</th><th>持ち物</th><th /></tr></thead>
              <tbody>
                {t.slots.map((s, k) => {
                  const up = (patch: Partial<ImportSlot>) => upTt(i, { slots: t.slots.map((x, j) => (j === k ? { ...x, ...patch } : x)) });
                  return (
                    <tr key={k}>
                      <td><select className="select" value={s.weekday} onChange={(e) => up({ weekday: Number(e.target.value) })} aria-label="曜日">{[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>{DAYS[d]}</option>)}</select></td>
                      <td><input className="input" type="number" min={1} value={s.period} onChange={(e) => up({ period: Number(e.target.value) })} aria-label="時限" style={{ width: 64 }} /></td>
                      <td><input className="input" value={s.subject} onChange={(e) => up({ subject: e.target.value })} aria-label="科目" /></td>
                      <td><input className="input" value={s.teacher} onChange={(e) => up({ teacher: e.target.value })} aria-label="先生" /></td>
                      <td><input className="input" value={s.room} onChange={(e) => up({ room: e.target.value })} aria-label="教室" /></td>
                      <td><input className="input" value={s.belongings} onChange={(e) => up({ belongings: e.target.value })} aria-label="持ち物" /></td>
                      <td><button className="btn small danger" onClick={() => upTt(i, { slots: t.slots.filter((_, j) => j !== k) })}>削除</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {evs.length > 0 && (
        <section className="panel">
          <div className="imp-head">
            <h2 className="h2">カレンダー（年間スケジュール）{evs.length}件</h2>
          </div>
          <div style={{ margin: "8px 0 12px" }}>
            <ClassSelect classes={classes} value={evClass} onChange={setEvClass} allowSchool />
          </div>
          <div className="imp-scroll">
            <table className="imp-table">
              <thead><tr><th /><th>タイトル</th><th>開始日</th><th>終了日</th><th>種別</th><th /></tr></thead>
              <tbody>
                {evs.map((e, k) => (
                  <tr key={k} className={e.include ? "" : "imp-excluded"}>
                    <td><input type="checkbox" checked={e.include} onChange={(ev) => upEv(k, { include: ev.target.checked })} aria-label="登録する" style={{ width: 22, height: 22 }} /></td>
                    <td><input className="input" value={e.title} onChange={(ev) => upEv(k, { title: ev.target.value })} aria-label="タイトル" /></td>
                    <td><input className="input" type="date" value={e.startDate} onChange={(ev) => upEv(k, { startDate: ev.target.value })} aria-label="開始日" /></td>
                    <td><input className="input" type="date" value={e.endDate} onChange={(ev) => upEv(k, { endDate: ev.target.value })} aria-label="終了日" /></td>
                    <td><select className="select" value={e.kind} onChange={(ev) => upEv(k, { kind: ev.target.value })} aria-label="種別">{EVENT_KINDS.map((x) => <option key={x}>{x}</option>)}</select></td>
                    <td><button className="btn small danger" onClick={() => setEvs(evs.filter((_, j) => j !== k))}>削除</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {syl.map((s, i) => (
        <section key={`sy${i}`} className={`panel${s.include ? "" : " imp-excluded"}`}>
          <div className="imp-head">
            <h2 className="h2">シラバス: {s.subject}</h2>
            <label className="imp-check"><input type="checkbox" checked={s.include} onChange={(e) => upSy(i, { include: e.target.checked })} />登録する</label>
          </div>
          <div className="form" style={{ marginTop: 8 }}>
            <div className="imp-sel">
              <ClassSelect classes={classes} value={s.classId} onChange={(v) => upSy(i, { classId: v })} />
              <TermSelect value={s.term} onChange={(v) => upSy(i, { term: v })} />
            </div>
            {s.classLabel && <p style={{ color: "var(--muted)", fontSize: 13 }}>資料のクラス表記: {s.classLabel}（登録先は上で選んだクラスです）</p>}
            <div className="imp-sel">
              <label className="field"><span>科目</span><input className="input" value={s.subject} onChange={(e) => upSy(i, { subject: e.target.value })} /></label>
              <label className="field"><span>担当</span><input className="input" value={s.teacher} onChange={(e) => upSy(i, { teacher: e.target.value })} /></label>
            </div>
            <label className="field"><span>授業概要</span><textarea className="textarea" value={s.overview} onChange={(e) => upSy(i, { overview: e.target.value })} /></label>
            <p style={{ fontSize: 14, color: "var(--muted)" }}>
              {[s.format, s.credits !== null && `${s.credits}単位`, s.sessionsPerWeek !== null && `週${s.sessionsPerWeek}コマ`, Object.keys(s.grading).length > 0 && `評価: ${Object.entries(s.grading).map(([k, v]) => `${k}${v}%`).join(" ")}`, s.textbook && `教科書: ${s.textbook}`].filter(Boolean).join("　／　")}
            </p>
            <details>
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>講義計画（{s.plan.length}回）を確認する</summary>
              <ol className="syl-plan" style={{ marginTop: 8 }}>
                {s.plan.map((p, k) => (
                  <li key={k}><span className="n">第{p.n}回</span><span><strong>{p.topic}</strong>{p.detail && <><br />{p.detail}</>}</span></li>
                ))}
              </ol>
            </details>
          </div>
        </section>
      ))}

      <div className="imp-bar">
        {error && <p role="alert" className="error">{error}</p>}
        {(!ttOk || !evOk || !syOk) && (
          <p className="error">
            選んでいない項目があります:{" "}
            {[!ttOk && "時間割のクラス・学期", !evOk && "カレンダーの登録先", !syOk && "シラバスのクラス・学期"].filter(Boolean).join("、")}
          </p>
        )}
        <div className="actions">
          <button className="btn primary" disabled={busy !== null || count === 0 || !ttOk || !evOk || !syOk} onClick={save}>
            {busy === "save" ? "登録中…" : "この内容で登録する"}
          </button>
          <button className="btn" disabled={busy !== null} onClick={() => { setTts(null); setEvs([]); setSyl([]); setError(null); }}>やり直す</button>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>同じクラス・学期・曜日・時限の時間割と、同じ科目のシラバスは上書きされます。予定は、同じものが既にあれば重ねて登録しません。</p>
      </div>
    </div>
  );
}
