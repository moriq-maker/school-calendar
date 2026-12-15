import Link from "next/link";
import { BrandBar } from "@/components/BrandBar";
import { ClassTabs } from "@/components/ClassTabs";
import { RememberClass } from "@/components/RememberClass";
import { getClass } from "@/lib/data/classes";
import { deptClass } from "@/lib/departments";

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
      <main className="shell notice">
        <p>クラスが見つかりません。</p>
        <p><Link href="/classes">クラスを選びなおす</Link></p>
      </main>
    );
  }

  return (
    <div className={`${deptClass(cls.departmentName)} with-tabbar`}>
      <RememberClass classId={cls.id} />
      <div className="site-head">
      <BrandBar />
      <header className="app-head">
        <div className="app-head-inner">
          <div className="class-name">
            <h1>{cls.departmentName} {cls.grade}年</h1>
          </div>
          <Link href={`/c/${cls.id}/settings`} className="gear" aria-label="設定">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
          </Link>
        </div>
      </header>
      </div>
      <div className="shell page">{children}</div>
      <ClassTabs classId={cls.id} />
    </div>
  );
}
