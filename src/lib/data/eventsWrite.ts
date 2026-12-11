"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase/server";
import { checkEventInput, type EventInput } from "@/lib/eventInput";

export type WriteResult = { ok: true } | { ok: false; error: string };

export async function saveEvent(input: EventInput): Promise<WriteResult> {
  const invalid = checkEventInput(input);
  if (invalid) return { ok: false, error: invalid };

  const supabase = await createServerSupabase();
  const row = {
    class_id: input.classId,
    start_date: input.startDate,
    end_date: input.endDate,
    title: input.title.trim(),
    kind: input.kind,
    memo: input.memo?.trim() || null,
  };
  const { data, error } = input.id
    ? await supabase.from("events").update(row).eq("id", input.id).select("id")
    : await supabase.from("events").insert(row).select("id");
  if (error) return { ok: false, error: "保存できませんでした。権限を確認してください。" };
  if (!data || data.length === 0) return { ok: false, error: "権限がないか、予定が見つかりません。" };

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteEvent(id: string): Promise<WriteResult> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("events").delete().eq("id", id).select("id");
  if (error || !data || data.length === 0)
    return { ok: false, error: "削除できませんでした。権限を確認してください。" };
  revalidatePath("/", "layout");
  return { ok: true };
}
