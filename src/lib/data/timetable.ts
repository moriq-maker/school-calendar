import { cache } from "react";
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
  created_at: string;
  updated_at: string;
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
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export async function getTimetable(classId: string, term: Term): Promise<TimetableSlot[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("timetable_slots")
    .select("class_id, term, weekday, period, subject, teacher, room, belongings, created_at, updated_at")
    .eq("class_id", classId)
    .eq("term", term);
  if (error) throw new Error(error.message);
  return (data as SlotRow[]).map(toSlot);
}

/** そのクラスの時間割（前期・後期の両方）を1回の問い合わせで取る。 */
export async function getClassTimetable(classId: string): Promise<TimetableSlot[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("timetable_slots")
    .select("class_id, term, weekday, period, subject, teacher, room, belongings, created_at, updated_at")
    .eq("class_id", classId);
  if (error) throw new Error(error.message);
  return (data as SlotRow[]).map(toSlot);
}

export const getSecondTermStart = cache(async (fiscalYear: number): Promise<string | null> => {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("terms")
    .select("second_term_start")
    .eq("fiscal_year", fiscalYear)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.second_term_start ?? null;
});
