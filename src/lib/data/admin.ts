"use server";

import { revalidatePath } from "next/cache";
import { getAdminContext } from "@/lib/auth";
import { CLOSED_DEPARTMENTS, DEPARTMENT_YEARS } from "@/lib/departments";
import { nextYearClasses } from "@/lib/rollover";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import type { ClassInfo } from "@/lib/types";

export type AdminResult = { ok: true } | { ok: false; error: string };
const denied = { ok: false as const, error: "管理者のみ実行できます。" };

export async function createTeacher(email: string, password: string, classIds: string[]): Promise<AdminResult> {
  if (!(await getAdminContext())) return denied;
  if (!email.includes("@") || password.length < 8)
    return { ok: false, error: "メールアドレスと8文字以上のパスワードを入力してください。" };

  const admin = createAdminSupabase();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) return { ok: false, error: "アカウントを作成できませんでした。" };

  const { error: pe } = await admin.from("profiles").insert({ user_id: data.user.id, role: "teacher" });
  if (pe) return { ok: false, error: "権限の登録に失敗しました。" };
  return assignClasses(data.user.id, classIds);
}

export async function assignClasses(userId: string, classIds: string[]): Promise<AdminResult> {
  if (!(await getAdminContext())) return denied;
  const supabase = await createServerSupabase();
  const del = await supabase.from("teacher_classes").delete().eq("user_id", userId);
  if (del.error) return { ok: false, error: "更新に失敗しました。" };
  if (classIds.length > 0) {
    const ins = await supabase
      .from("teacher_classes")
      .insert(classIds.map((class_id) => ({ user_id: userId, class_id })));
    if (ins.error) return { ok: false, error: "更新に失敗しました。" };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setSecondTermStart(fiscalYear: number, date: string): Promise<AdminResult> {
  if (!(await getAdminContext())) return denied;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "日付を入力してください。" };
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("terms")
    .upsert({ fiscal_year: fiscalYear, second_term_start: date }, { onConflict: "fiscal_year" });
  if (error) return { ok: false, error: "保存できませんでした。" };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** 前年度のクラスから次年度のクラスを作る。時間割と予定は複製しない。 */
export async function rolloverYear(fromYear: number): Promise<{ ok: true; created: number } | { ok: false; error: string }> {
  if (!(await getAdminContext())) return denied;
  const supabase = await createServerSupabase();
  const { data: rows, error } = await supabase
    .from("classes")
    .select("id, grade, fiscal_year, departments(name)")
    .eq("fiscal_year", fromYear);
  if (error) return { ok: false, error: "クラスを取得できませんでした。" };

  const prev = (rows as unknown as { id: string; grade: number; fiscal_year: number; departments: { name: string } }[]).map(
    (r): ClassInfo => ({ id: r.id, departmentName: r.departments.name, grade: r.grade, fiscalYear: r.fiscal_year }),
  );
  const next = nextYearClasses(prev, DEPARTMENT_YEARS, CLOSED_DEPARTMENTS);

  const { data: deps } = await supabase.from("departments").select("id, name");
  const idByName = new Map((deps ?? []).map((d) => [d.name as string, d.id as string]));
  const toInsert = next
    .filter((n) => idByName.has(n.departmentName))
    .map((n) => ({ department_id: idByName.get(n.departmentName)!, grade: n.grade, fiscal_year: fromYear + 1 }));

  const { data: created, error: ie } = await supabase
    .from("classes")
    .upsert(toInsert, { onConflict: "department_id,grade,fiscal_year", ignoreDuplicates: true })
    .select("id");
  if (ie) return { ok: false, error: "クラスを作成できませんでした。" };
  revalidatePath("/", "layout");
  return { ok: true, created: created?.length ?? 0 };
}

export async function listTeachers(): Promise<{ userId: string; email: string; classIds: string[] }[]> {
  if (!(await getAdminContext())) return [];
  const admin = createAdminSupabase();
  const [{ data: profiles }, { data: tc }, { data: users }] = await Promise.all([
    admin.from("profiles").select("user_id").eq("role", "teacher"),
    admin.from("teacher_classes").select("user_id, class_id"),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  const email = new Map((users?.users ?? []).map((u) => [u.id, u.email ?? ""]));
  return (profiles ?? []).map((p) => ({
    userId: p.user_id as string,
    email: email.get(p.user_id as string) ?? "",
    classIds: (tc ?? []).filter((r) => r.user_id === p.user_id).map((r) => r.class_id as string),
  }));
}

/** 対象が「先生」であることを確かめる（管理者自身や他の管理者は操作させない）。 */
async function isTeacher(userId: string): Promise<boolean> {
  const admin = createAdminSupabase();
  const { data } = await admin.from("profiles").select("role").eq("user_id", userId).maybeSingle();
  return data?.role === "teacher";
}

export async function resetTeacherPassword(userId: string, password: string): Promise<AdminResult> {
  if (!(await getAdminContext())) return denied;
  if (password.length < 8) return { ok: false, error: "パスワードは8文字以上にしてください。" };
  if (!(await isTeacher(userId))) return { ok: false, error: "先生のアカウントではありません。" };
  const { error } = await createAdminSupabase().auth.admin.updateUserById(userId, { password });
  if (error) return { ok: false, error: "パスワードを変更できませんでした。" };
  return { ok: true };
}

export async function deleteTeacher(userId: string): Promise<AdminResult> {
  if (!(await getAdminContext())) return denied;
  if (!(await isTeacher(userId))) return { ok: false, error: "先生のアカウントではありません。" };
  const admin = createAdminSupabase();
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return { ok: false, error: "アカウントを削除できませんでした。" };
  await admin.from("profiles").delete().eq("user_id", userId); // 念のため（通常は連動して消える）
  revalidatePath("/", "layout");
  return { ok: true };
}
