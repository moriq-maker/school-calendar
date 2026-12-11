"use client";

import { useState } from "react";
import { validateNewPassword } from "@/lib/passwordInput";
import { createBrowserSupabase } from "@/lib/supabase/client";

export function PasswordForm({ email }: { email: string }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);
    const problem = validateNewPassword(current, next, confirm);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    const supabase = createBrowserSupabase();
    // 今のパスワードが合っているか確認してから変更する
    const check = await supabase.auth.signInWithPassword({ email, password: current });
    if (check.error) {
      setBusy(false);
      setError("今のパスワードが違います。");
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ password: next });
    setBusy(false);
    if (updateError) {
      setError("パスワードを変更できませんでした。もう一度試してください。");
      return;
    }
    setCurrent("");
    setNext("");
    setConfirm("");
    setDone(true);
  }

  return (
    <form onSubmit={submit} className="form panel">
      <label className="field">
        <span>今のパスワード</span>
        <input className="input" type="password" autoComplete="current-password" value={current} required onChange={(e) => setCurrent(e.target.value)} />
      </label>
      <label className="field">
        <span>新しいパスワード（8文字以上）</span>
        <input className="input" type="password" autoComplete="new-password" value={next} required onChange={(e) => setNext(e.target.value)} />
      </label>
      <label className="field">
        <span>新しいパスワード（もう一度）</span>
        <input className="input" type="password" autoComplete="new-password" value={confirm} required onChange={(e) => setConfirm(e.target.value)} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      {done && <p role="status" className="ok">パスワードを変更しました。</p>}
      <button type="submit" className="btn primary" disabled={busy}>パスワードを変更する</button>
    </form>
  );
}
