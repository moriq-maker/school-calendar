"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error } = await createBrowserSupabase().auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      setError("メールアドレスかパスワードが違います。もう一度入力してください。");
      return;
    }
    router.push("/staff");
    router.refresh();
  }

  // 元の画面に戻る。?from= で来た画面（同じサイト内のパスのみ）があればそこへ、なければ生徒用のトップへ。
  function goBack() {
    const from = new URLSearchParams(window.location.search).get("from");
    router.push(from && from.startsWith("/") && !from.startsWith("//") ? from : "/");
  }

  return (
    <main className="login">
      <button type="button" className="back back-btn" onClick={goBack}>← 戻る</button>
      <h1 className="h1">先生ログイン</h1>
      <form onSubmit={submit} className="form panel">
        <label className="field">
          <span>メールアドレス</span>
          <input className="input" type="email" autoComplete="email" value={email} required onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>パスワード</span>
          <input className="input" type="password" autoComplete="current-password" value={password} required onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit" className="btn primary" disabled={busy}>ログイン</button>
      </form>
    </main>
  );
}
