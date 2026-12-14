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
          <Link href="/classes" className="change-class">クラス変更</Link>
        </div>
      </header>
      </div>
      <div className="shell page">{children}</div>
      <ClassTabs classId={cls.id} />
    </div>
  );
}
