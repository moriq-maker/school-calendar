import Link from "next/link";
import { RememberClass } from "@/components/RememberClass";
import { getClass } from "@/lib/data/classes";

export const dynamic = "force-dynamic";

export default async function ClassLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const cls = await getClass(classId);

  if (!cls) {
    return (
      <main style={{ padding: 16 }}>
        <p>クラスが見つかりません。</p>
        <Link href="/classes">クラスを選びなおす</Link>
      </main>
    );
  }

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "0 12px" }}>
      <RememberClass classId={cls.id} />
      <header style={{ padding: "12px 0" }}>
        <strong>
          {cls.departmentName} {cls.grade}年
        </strong>{" "}
        <Link href="/classes" style={{ fontSize: 13 }}>クラスを変更</Link>
        <nav style={{ display: "flex", gap: 16, marginTop: 8 }}>
          <Link href={`/c/${cls.id}/schedule`}>年間スケジュール</Link>
          <Link href={`/c/${cls.id}/timetable`}>時間割</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
