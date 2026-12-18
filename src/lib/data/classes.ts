import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";
import type { ClassInfo } from "@/lib/types";

interface ClassRow {
  id: string;
  grade: number;
  fiscal_year: number;
  departments: { name: string } | null;
}

const toInfo = (r: ClassRow): ClassInfo => ({
  id: r.id,
  departmentName: r.departments?.name ?? "",
  grade: r.grade,
  fiscalYear: r.fiscal_year,
});

export async function listClasses(fiscalYear: number): Promise<ClassInfo[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("classes")
    .select("id, grade, fiscal_year, departments(name)")
    .eq("fiscal_year", fiscalYear)
    .order("grade");
  if (error) throw new Error(error.message);
  return (data as unknown as ClassRow[]).map(toInfo);
}

export const getClass = cache(async (id: string): Promise<ClassInfo | null> => {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("classes")
    .select("id, grade, fiscal_year, departments(name)")
    .eq("id", id)
    .maybeSingle();
  if (error) return null; // 不正なID形式など
  return data ? toInfo(data as unknown as ClassRow) : null;
});
