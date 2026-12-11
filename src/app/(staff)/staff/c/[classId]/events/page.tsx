import Link from "next/link";
import { redirect } from "next/navigation";
import { EventEditor } from "@/components/EventForm";
import { getStaffContext } from "@/lib/auth";
import { getClass } from "@/lib/data/classes";
import { listEvents } from "@/lib/data/events";
import { deptClass } from "@/lib/departments";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function StaffEvents({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin" && !ctx.classIds.includes(classId)) {
    return <main className="notice"><p>このクラスを編集する権限がありません。</p><p><Link href="/staff">担当クラスに戻る</Link></p></main>;
  }
  const [cls, events] = await Promise.all([getClass(classId), listEvents(classId, fiscalYearOf(todayJst()))]);
  if (!cls) return <main className="notice"><p>クラスが見つかりません。</p><p><Link href="/staff">戻る</Link></p></main>;

  const { classEvents } = events;
  return (
    <main className={deptClass(cls.departmentName)}>
      <Link className="back" href="/staff">← 担当クラスに戻る</Link>
      <h1 className="h1">{cls.departmentName} {cls.grade}年　年間スケジュール</h1>
      <EventEditor classId={classId} events={classEvents} />
    </main>
  );
}
