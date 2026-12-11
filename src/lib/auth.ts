import { createServerSupabase } from "@/lib/supabase/server";

export interface StaffContext {
  userId: string;
  email: string;
  role: "admin" | "teacher";
  classIds: string[];
}

/** 未ログイン、または先生・管理者として登録されていなければ null。 */
export async function getStaffContext(): Promise<StaffContext | null> {
  const supabase = await createServerSupabase();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!profile) return null;

  const { data: rows } = await supabase
    .from("teacher_classes")
    .select("class_id")
    .eq("user_id", user.id);

  return {
    userId: user.id,
    email: user.email ?? "",
    role: profile.role as "admin" | "teacher",
    classIds: (rows ?? []).map((r) => r.class_id as string),
  };
}

export async function getAdminContext(): Promise<StaffContext | null> {
  const ctx = await getStaffContext();
  return ctx?.role === "admin" ? ctx : null;
}
