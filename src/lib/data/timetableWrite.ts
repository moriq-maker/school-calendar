"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase/server";
import { checkSlotInput } from "@/lib/slotInput";
import type { Term, TimetableSlot, Weekday } from "@/lib/types";

export type WriteResult = { ok: true } | { ok: false; error: string };

/** 同じ (クラス, 学期, 曜日, 時限) があれば上書き。 */
export async function saveSlot(input: TimetableSlot): Promise<WriteResult> {
  const invalid = checkSlotInput(input);
  if (invalid) return { ok: false, error: invalid };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("timetable_slots")
    .upsert(
      {
        class_id: input.classId,
        term: input.term,
        weekday: input.weekday,
        period: input.period,
        subject: input.subject.trim(),
        teacher: input.teacher?.trim() || null,
        room: input.room?.trim() || null,
        belongings: input.belongings?.trim() || null,
      },
      { onConflict: "class_id,term,weekday,period" },
    )
    .select("id");
  if (error || !data || data.length === 0)
    return { ok: false, error: "保存できませんでした。権限を確認してください。" };

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteSlot(
  classId: string,
  term: Term,
  weekday: Weekday,
  period: number,
): Promise<WriteResult> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("timetable_slots")
    .delete()
    .eq("class_id", classId)
    .eq("term", term)
    .eq("weekday", weekday)
    .eq("period", period)
    .select("id");
  if (error || !data || data.length === 0)
    return { ok: false, error: "削除できませんでした。権限を確認してください。" };
  revalidatePath("/", "layout");
  return { ok: true };
}
