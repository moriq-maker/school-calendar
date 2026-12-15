import { createServerSupabase } from "@/lib/supabase/server";
import type { Term, TimetableSlot, Weekday } from "@/lib/types";

interface SlotRow {
  class_id: string;
  term: Term;
  weekday: number;
  period: number;
  subject: string;
  teacher: string | null;
  room: string | null;
  belongings: string | null;
}

export const toSlot = (r: SlotRow): TimetableSlot => ({
  classId: r.class_id,
  term: r.term,
  weekday: r.weekday as Weekday,
  period: r.period,
  subject: r.subject,
  teacher: r.teacher ?? undefined,
  room: r.room ?? undefined,
  belongings: r.belongings ?? undefined,
});

export async function getTimetable(classId: string, term: Term): Promise<TimetableSlot[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("timetable_slots")
    .select("class_id, term, weekday, period, subject, teacher, room, belongings")
    .eq("class_id", classId)
    .eq("term", term);
  if (error) throw new Error(error.message);
  return (data as SlotRow[]).map(toSlot);
}

export async function getSecondTermStart(fiscalYear: number): Promise<string | null> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("terms")
    .select("second_term_start")
    .eq("fiscal_year", fiscalYear)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.second_term_start ?? null;
}
