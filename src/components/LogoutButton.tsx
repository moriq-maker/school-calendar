"use client";

import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      className="btn small"
      onClick={async () => {
        await createBrowserSupabase().auth.signOut();
        router.push("/login");
        router.refresh();
      }}
    >
      ログアウト
    </button>
  );
}
