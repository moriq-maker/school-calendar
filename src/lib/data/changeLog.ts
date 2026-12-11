import { createServerSupabase } from "@/lib/supabase/server";
import { summarizeChange, type ChangeRow } from "@/lib/changeSummary";

export interface ChangeEntry {
  at: string;
  userEmail: string;
  action: "insert" | "update" | "delete";
  summary: string;
}

export async function listChangeLog(classId: string, limit = 50): Promise<ChangeEntry[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("change_log")
    .select("at, user_email, action, table_name, detail")
    .eq("class_id", classId)
    .order("at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as (ChangeRow & { at: string; user_email: string | null })[]).map((r) => ({
    at: r.at,
    userEmail: r.user_email ?? "不明",
    action: r.action,
    summary: summarizeChange(r),
  }));
}
