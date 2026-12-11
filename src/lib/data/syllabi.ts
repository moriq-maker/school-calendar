import { createServerSupabase } from "@/lib/supabase/server";
import type { Term } from "@/lib/types";

export interface SyllabusRow {
  id: string;
  subject: string;
  term: Term;
  teacher: string | null;
  classLabel: string | null;
  credits: number | null;
  sessionsPerWeek: number | null;
  format: string | null;
  overview: string | null;
  grading: Record<string, number> | null;
  textbook: string | null;
  subMaterials: string | null;
  plan: { n: number; topic: string; detail: string }[];
}

export async function listSyllabi(classId: string): Promise<SyllabusRow[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("syllabi")
    .select("id, subject, term, teacher, class_label, credits, sessions_per_week, format, overview, grading, textbook, sub_materials, plan")
    .eq("class_id", classId)
    .order("subject");
  if (error) return []; // 表の準備前でも画面は落とさない
  return (data ?? []).map((r) => ({
    id: r.id as string, subject: r.subject as string, term: r.term as Term,
    teacher: r.teacher as string | null, classLabel: r.class_label as string | null,
    credits: r.credits as number | null, sessionsPerWeek: r.sessions_per_week as number | null,
    format: r.format as string | null, overview: r.overview as string | null,
    grading: r.grading as Record<string, number> | null, textbook: r.textbook as string | null,
    subMaterials: r.sub_materials as string | null,
    plan: (r.plan as SyllabusRow["plan"]) ?? [],
  }));
}
