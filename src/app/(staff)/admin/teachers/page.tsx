import Link from "next/link";
import { redirect } from "next/navigation";
import { AssignForm, CreateTeacherForm } from "@/components/AdminForms";
import { getStaffContext } from "@/lib/auth";
import { listClasses } from "@/lib/data/classes";
import { listTeachers } from "@/lib/data/admin";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function TeachersPage() {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  if (ctx.role !== "admin") return <main className="notice"><p>管理者だけが開けるページです。</p></main>;
  const [classes, teachers] = await Promise.all([listClasses(fiscalYearOf(todayJst())), listTeachers()]);
  return (
    <main>
      <Link className="back" href="/admin">← 管理者メニューに戻る</Link>
      <h1 className="h1">先生のアカウント</h1>
      <CreateTeacherForm classes={classes} />
      <h2 className="h2">登録済みの先生</h2>
      {teachers.length === 0 && <div className="empty"><strong>先生は、まだ登録されていません</strong>上のフォームから作れます。</div>}
      {teachers.map((t) => <AssignForm key={t.userId} userId={t.userId} email={t.email} classes={classes} current={t.classIds} />)}
    </main>
  );
}
