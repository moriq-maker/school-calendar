import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";

export interface StaffContext {
  userId: string;
  email: string;
  role: "admin" | "teacher";
  classIds: string[];
}

/**
 * 未ログイン、または先生・管理者として登録されていなければ null。
 * 同じリクエスト内（レイアウトとページ）では1回だけ実行する。
 * ログイン確認は署名の検証だけで済ませ、認証サーバーへの往復を省く。
 */
export const getStaffContext = cache(async (): Promise<StaffContext | null> => {
  const supabase = await createServerSupabase();
  const { data: auth } = await supabase.auth.getClaims();
  const claims = auth?.claims;
  if (!claims?.sub) return null;
  const userId = claims.sub;

  const [{ data: profile }, { data: rows }] = await Promise.all([
    supabase.from("profiles").select("role").eq("user_id", userId).maybeSingle(),
    supabase.from("teacher_classes").select("class_id").eq("user_id", userId),
  ]);
  if (!profile) return null;

  return {
    userId,
    email: typeof claims.email === "string" ? claims.email : "",
    role: profile.role as "admin" | "teacher",
    classIds: (rows ?? []).map((r) => r.class_id as string),
  };
});

export async function getAdminContext(): Promise<StaffContext | null> {
  const ctx = await getStaffContext();
  return ctx?.role === "admin" ? ctx : null;
}
