import { createServerSupabase } from "@/lib/supabase/server";
import type { ScheduleEvent } from "@/lib/types";

interface EventRow {
  id: string;
  class_id: string | null;
  start_date: string;
  end_date: string;
  title: string;
  kind: string;
  memo: string | null;
  updated_at: string;
  created_at: string;
}

export const toEvent = (r: EventRow): ScheduleEvent => ({
  id: r.id,
  classId: r.class_id,
  startDate: r.start_date,
  endDate: r.end_date,
  title: r.title,
  kind: r.kind,
  memo: r.memo ?? undefined,
  updatedAt: r.updated_at,
  createdAt: r.created_at,
});

/** その年度（4月〜翌3月）にかかる、クラスの予定と全校共通行事。 */
export async function listEvents(
  classId: string,
  fiscalYear: number,
): Promise<{ classEvents: ScheduleEvent[]; schoolEvents: ScheduleEvent[] }> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("id, class_id, start_date, end_date, title, kind, memo, updated_at, created_at")
    .or(`class_id.eq.${classId},class_id.is.null`)
    .lte("start_date", `${fiscalYear + 1}-03-31`)
    .gte("end_date", `${fiscalYear}-04-01`)
    .order("start_date");
  if (error) throw new Error(error.message);
  const events = (data as EventRow[]).map(toEvent);
  return {
    classEvents: events.filter((e) => e.classId !== null),
    schoolEvents: events.filter((e) => e.classId === null),
  };
}
