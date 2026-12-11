"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const { error } = await createBrowserSupabase().auth.signInWithPassword({ email, password });
    if (error) {
      setError("メールアドレスまたはパスワードが違います。");
      return;
    }
    router.push("/staff");
    router.refresh();
  }

  return (
    <main style={{ padding: 16, maxWidth: 360, margin: "0 auto" }}>
      <h1 style={{ fontSize: 20 }}>先生ログイン</h1>
      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <input type="email" placeholder="メールアドレス" value={email} required
          onChange={(e) => setEmail(e.target.value)} style={{ padding: 10 }} />
        <input type="password" placeholder="パスワード" value={password} required
          onChange={(e) => setPassword(e.target.value)} style={{ padding: 10 }} />
        {error && <p role="alert" style={{ color: "#c00", margin: 0 }}>{error}</p>}
        <button type="submit" style={{ padding: 12 }}>ログイン</button>
      </form>
    </main>
  );
}
