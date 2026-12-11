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

export interface AllChangeEntry extends ChangeEntry {
  classLabel: string;
}

/** 全クラスの変更履歴（管理者向け）。全校共通行事の変更は「全校」と表示する。 */
export async function listAllChangeLog(limit = 100): Promise<AllChangeEntry[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("change_log")
    .select("at, user_email, action, table_name, detail, class_id, classes(grade, departments(name))")
    .order("at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  type Row = ChangeRow & {
    at: string;
    user_email: string | null;
    class_id: string | null;
    classes: { grade: number; departments: { name: string } | null } | null;
  };
  return (data as unknown as Row[]).map((r) => ({
    at: r.at,
    userEmail: r.user_email ?? "不明",
    action: r.action,
    summary: summarizeChange(r),
    classLabel: r.classes ? `${r.classes.departments?.name ?? ""} ${r.classes.grade}年` : "全校",
  }));
}
