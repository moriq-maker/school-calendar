"use server";

import { revalidatePath } from "next/cache";
import { getAdminContext } from "@/lib/auth";
import { checkEventInput } from "@/lib/eventInput";
import type { ImportEvent, ImportSlot, ImportSyllabus } from "@/lib/import/schema";
import { checkSlotInput } from "@/lib/slotInput";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Term, Weekday } from "@/lib/types";

export interface CommitPayload {
  timetables: { classId: string; term: Term; slots: ImportSlot[] }[];
  events: (ImportEvent & { classId: string | null })[];
  syllabi: (ImportSyllabus & { classId: string; term: Term })[];
}
export type CommitResult =
  | { ok: true; slots: number; events: number; skippedEvents: number; syllabi: number }
  | { ok: false; error: string };

/** プレビューで確認された内容を登録する。時間割・シラバスは同じ枠を上書き、予定は同じものを重ねて登録しない。 */
export async function commitImport(payload: CommitPayload): Promise<CommitResult> {
  if (!(await getAdminContext())) return { ok: false, error: "管理者のみ実行できます。" };
  const supabase = await createServerSupabase();
  let slotCount = 0;
  let eventCount = 0;
  let skipped = 0;
  let syllabusCount = 0;

  for (const t of payload.timetables) {
    const rows = [];
    for (const s of t.slots) {
      const slot = {
        classId: t.classId, term: t.term, weekday: s.weekday as Weekday, period: s.period,
        subject: s.subject, teacher: s.teacher || undefined, room: s.room || undefined, belongings: s.belongings || undefined,
      };
      const bad = checkSlotInput(slot);
      if (bad) return { ok: false, error: `時間割: ${bad}（${s.subject}）` };
      rows.push({
        class_id: t.classId, term: t.term, weekday: s.weekday, period: s.period,
        subject: s.subject.trim(), teacher: s.teacher.trim() || null, room: s.room.trim() || null, belongings: s.belongings.trim() || null,
      });
    }
    if (rows.length === 0) continue;
    const { error } = await supabase.from("timetable_slots").upsert(rows, { onConflict: "class_id,term,weekday,period" });
    if (error) return { ok: false, error: "時間割を登録できませんでした。" };
    slotCount += rows.length;
  }

  for (const e of payload.events) {
    const bad = checkEventInput({ classId: e.classId, startDate: e.startDate, endDate: e.endDate, title: e.title, kind: e.kind });
    if (bad) return { ok: false, error: `予定: ${bad}（${e.title}）` };
    let q = supabase.from("events").select("id").eq("title", e.title.trim()).eq("start_date", e.startDate);
    q = e.classId ? q.eq("class_id", e.classId) : q.is("class_id", null);
    const { data: dup } = await q.limit(1);
    if (dup && dup.length > 0) { skipped++; continue; }
    const { error } = await supabase.from("events").insert({
      class_id: e.classId, start_date: e.startDate, end_date: e.endDate,
      title: e.title.trim(), kind: e.kind, memo: e.memo.trim() || null,
    });
    if (error) return { ok: false, error: "予定を登録できませんでした。" };
    eventCount++;
  }

  for (const s of payload.syllabi) {
    if (!s.subject.trim()) return { ok: false, error: "シラバス: 科目名がありません。" };
    const { error } = await supabase.from("syllabi").upsert({
      class_id: s.classId, subject: s.subject.trim(), term: s.term,
      teacher: s.teacher || null, class_label: s.classLabel || null,
      credits: s.credits, sessions_per_week: s.sessionsPerWeek, format: s.format || null,
      overview: s.overview || null, grading: s.grading, textbook: s.textbook || null,
      sub_materials: s.subMaterials || null, plan: s.plan,
    }, { onConflict: "class_id,subject,term" });
    if (error) return { ok: false, error: "シラバスを登録できませんでした。（データベースの更新が必要な場合があります）" };
    syllabusCount++;
  }

  revalidatePath("/", "layout");
  return { ok: true, slots: slotCount, events: eventCount, skippedEvents: skipped, syllabi: syllabusCount };
}
