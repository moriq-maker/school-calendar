import Link from "next/link";
import { redirect } from "next/navigation";
import { EventEditor } from "@/components/EventForm";
import { getStaffContext } from "@/lib/auth";
import { getClass } from "@/lib/data/classes";
import { listEvents } from "@/lib/data/events";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function StaffEvents({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin" && !ctx.classIds.includes(classId)) {
    return <main style={{ padding: 16 }}><p>権限がありません。</p><Link href="/staff">戻る</Link></main>;
  }
  const cls = await getClass(classId);
  if (!cls) return <main style={{ padding: 16 }}><p>クラスが見つかりません。</p></main>;

  const { classEvents } = await listEvents(classId, fiscalYearOf(todayJst()));
  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <Link href="/staff">← 戻る</Link>
      <h1 style={{ fontSize: 20 }}>{cls.departmentName} {cls.grade}年 年間スケジュール</h1>
      <EventEditor classId={classId} events={classEvents} />
    </main>
  );
}
