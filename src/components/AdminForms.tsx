"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { assignClasses, createTeacher, deleteTeacher, resetTeacherPassword, rolloverYear, setSecondTermStart } from "@/lib/data/admin";
import { compareClasses } from "@/lib/departments";
import type { ClassInfo } from "@/lib/types";

const label = (c: ClassInfo) => `${c.departmentName} ${c.grade}年`;

function ClassChecks({ classes, value, onChange }: { classes: ClassInfo[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="chips">
      {[...classes].sort(compareClasses).map((c) => (
        <label key={c.id}>
          <input type="checkbox" checked={value.includes(c.id)}
            onChange={(e) => onChange(e.target.checked ? [...value, c.id] : value.filter((x) => x !== c.id))} />
          {label(c)}
        </label>
      ))}
    </div>
  );
}

export function CreateTeacherForm({ classes }: { classes: ClassInfo[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="form panel" onSubmit={async (e) => {
      e.preventDefault();
      const r = await createTeacher(email, password, ids);
      setMsg({ ok: r.ok, text: r.ok ? "先生のアカウントを作成しました。" : r.error });
      if (r.ok) { setEmail(""); setPassword(""); setIds([]); router.refresh(); }
    }}>
      <h2 className="h2" style={{ margin: 0 }}>先生のアカウントを作る</h2>
      <label className="field">
        <span>メールアドレス</span>
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="field">
        <span>最初のパスワード（8文字以上）</span>
        <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      <div className="field">
        <span>担当クラス</span>
        <ClassChecks classes={classes} value={ids} onChange={setIds} />
      </div>
      {msg && <p role="status" className={msg.ok ? "ok" : "error"}>{msg.text}</p>}
      <button type="submit" className="btn primary">アカウントを作る</button>
    </form>
  );
}

export function AssignForm({ userId, email, classes, current }: { userId: string; email: string; classes: ClassInfo[]; current: string[] }) {
  const router = useRouter();
  const [ids, setIds] = useState(current);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <details className="panel">
      <summary style={{ fontWeight: 800, cursor: "pointer", minHeight: 32 }}>
        {email}<span className="s">　{current.length}クラス担当</span>
      </summary>
      <div className="form" style={{ marginTop: 12 }}>
        <ClassChecks classes={classes} value={ids} onChange={setIds} />
        {msg && <p role="status" className={msg.ok ? "ok" : "error"}>{msg.text}</p>}
        <button className="btn primary" onClick={async () => {
          const r = await assignClasses(userId, ids);
          setMsg({ ok: r.ok, text: r.ok ? "担当クラスを保存しました。" : r.error });
          if (r.ok) router.refresh();
        }}>担当クラスを保存する</button>
        <TeacherDanger userId={userId} email={email} />
      </div>
    </details>
  );
}

export function TermForm({ fiscalYear, current }: { fiscalYear: number; current: string | null }) {
  const router = useRouter();
  const [date, setDate] = useState(current ?? "");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="form panel">
      <h2 className="h2" style={{ margin: 0 }}>{fiscalYear}年度　後期の開始日</h2>
      <p className="s" style={{ color: "var(--muted)", fontSize: 14 }}>この日から、生徒の時間割が後期になります。</p>
      <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="後期の開始日" />
      {msg && <p role="status" className={msg.ok ? "ok" : "error"}>{msg.text}</p>}
      <button className="btn primary" onClick={async () => {
        const r = await setSecondTermStart(fiscalYear, date);
        setMsg({ ok: r.ok, text: r.ok ? "後期の開始日を保存しました。" : r.error });
        if (r.ok) router.refresh();
      }}>保存する</button>
    </div>
  );
}

export function RolloverForm({ fromYear }: { fromYear: number }) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="form panel">
      <h2 className="h2" style={{ margin: 0 }}>{fromYear + 1}年度のクラスを作る</h2>
      <p style={{ color: "var(--muted)", fontSize: 14 }}>
        {fromYear}年度のクラスを1学年進め、各学科に1年生を加えます。時間割と予定は引き継ぎません。
      </p>
      {msg && <p role="status" className={msg.ok ? "ok" : "error"}>{msg.text}</p>}
      <button className="btn primary" onClick={async () => {
        if (!confirm(`${fromYear + 1}年度のクラスを作りますか？`)) return;
        const r = await rolloverYear(fromYear);
        setMsg({ ok: r.ok, text: r.ok ? `${r.created}クラスを作りました。` : r.error });
        if (r.ok) router.refresh();
      }}>クラスを作る</button>
    </div>
  );
}

function TeacherDanger({ userId, email }: { userId: string; email: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="form" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
      <label className="field">
        <span>新しいパスワード（8文字以上）</span>
        <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button className="btn" onClick={async () => {
        const r = await resetTeacherPassword(userId, password);
        setMsg({ ok: r.ok, text: r.ok ? "パスワードを変更しました。先生に新しいパスワードを伝えてください。" : r.error });
        if (r.ok) setPassword("");
      }}>パスワードを再設定する</button>
      {msg && <p role="status" className={msg.ok ? "ok" : "error"}>{msg.text}</p>}
      <button className="btn danger" onClick={async () => {
        if (!confirm(`${email} のアカウントを削除しますか？ この操作は元に戻せません。`)) return;
        const r = await deleteTeacher(userId);
        if (r.ok) router.refresh();
        else setMsg({ ok: false, text: r.error });
      }}>アカウントを削除する</button>
    </div>
  );
}
