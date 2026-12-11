import { createClient } from "@supabase/supabase-js";

/** サーバー専用。SUPABASE_SERVICE_ROLE_KEY は絶対にクライアントへ出さない。 */
export function createAdminSupabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY が設定されていません");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
