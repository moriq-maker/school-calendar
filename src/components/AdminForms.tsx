"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { assignClasses, createTeacher, rolloverYear, setSecondTermStart } from "@/lib/data/admin";
import type { ClassInfo } from "@/lib/types";

const label = (c: ClassInfo) => `${c.departmentName} ${c.grade}年`;

function ClassChecks({ classes, value, onChange }: { classes: ClassInfo[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div style={{ display: "grid", gap: 4 }}>
      {classes.map((c) => (
        <label key={c.id}>
          <input type="checkbox" checked={value.includes(c.id)}
            onChange={(e) => onChange(e.target.checked ? [...value, c.id] : value.filter((x) => x !== c.id))} />
          {" "}{label(c)}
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
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      const r = await createTeacher(email, password, ids);
      setMsg(r.ok ? "作成しました。" : r.error);
      if (r.ok) { setEmail(""); setPassword(""); setIds([]); router.refresh(); }
    }} style={{ display: "grid", gap: 8 }}>
      <strong>先生アカウントを作成</strong>
      <input type="email" placeholder="メールアドレス" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: 10 }} />
      <input type="password" placeholder="初期パスワード（8文字以上）" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: 10 }} />
      <ClassChecks classes={classes} value={ids} onChange={setIds} />
      {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
      <button type="submit" style={{ padding: 12 }}>作成</button>
    </form>
  );
}

export function AssignForm({ userId, email, classes, current }: { userId: string; email: string; classes: ClassInfo[]; current: string[] }) {
  const router = useRouter();
  const [ids, setIds] = useState(current);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <details style={{ margin: "8px 0" }}>
      <summary>{email}（{current.length}クラス）</summary>
      <ClassChecks classes={classes} value={ids} onChange={setIds} />
      {msg && <p role="status">{msg}</p>}
      <button onClick={async () => {
        const r = await assignClasses(userId, ids);
        setMsg(r.ok ? "保存しました。" : r.error);
        if (r.ok) router.refresh();
      }}>担当クラスを保存</button>
    </details>
  );
}

export function TermForm({ fiscalYear, current }: { fiscalYear: number; current: string | null }) {
  const router = useRouter();
  const [date, setDate] = useState(current ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <strong>{fiscalYear}年度 後期の開始日</strong>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
      <button onClick={async () => {
        const r = await setSecondTermStart(fiscalYear, date);
        setMsg(r.ok ? "保存しました。" : r.error);
        if (r.ok) router.refresh();
      }}>保存</button>
    </div>
  );
}

export function RolloverForm({ fromYear }: { fromYear: number }) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <strong>{fromYear + 1}年度のクラスを作成</strong>
      <small>{fromYear}年度のクラスを1学年進め、各学科の1年生を追加します。時間割と予定は引き継ぎません。</small>
      {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
      <button onClick={async () => {
        if (!confirm(`${fromYear + 1}年度のクラスを作成しますか？`)) return;
        const r = await rolloverYear(fromYear);
        setMsg(r.ok ? `${r.created}クラスを作成しました。` : r.error);
        if (r.ok) router.refresh();
      }}>作成する</button>
    </div>
  );
}
