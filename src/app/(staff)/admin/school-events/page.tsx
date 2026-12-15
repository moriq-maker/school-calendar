import Link from "next/link";
import { redirect } from "next/navigation";
import { EventEditor } from "@/components/EventForm";
import { getStaffContext } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { toEvent } from "@/lib/data/events";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function SchoolEventsPage() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin") return <main className="notice"><p>管理者だけが開けるページです。</p></main>;
  const fy = fiscalYearOf(todayJst());
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("events")
    .select("id, class_id, start_date, end_date, title, kind, memo, updated_at, created_at")
    .is("class_id", null)
    .gte("end_date", `${fy}-04-01`)
    .lte("start_date", `${fy + 1}-03-31`)
    .order("start_date");
  return (
    <main>
      <Link className="back" href="/admin">← 管理者メニューに戻る</Link>
      <h1 className="h1">全校共通の行事</h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 12 }}>ここに入れた予定は、すべてのクラスの年間スケジュールに表示されます。</p>
      <EventEditor classId={null} events={(data ?? []).map(toEvent)} />
    </main>
  );
}
