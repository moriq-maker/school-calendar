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
  if (ctx.role !== "admin") return <main style={{ padding: 16 }}><p>権限がありません。</p></main>;
  const classes = await listClasses(fiscalYearOf(todayJst()));
  const teachers = await listTeachers();
  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <Link href="/admin">← 戻る</Link>
      <h1 style={{ fontSize: 20 }}>先生アカウント</h1>
      <CreateTeacherForm classes={classes} />
      <h2 style={{ fontSize: 16, marginTop: 24 }}>登録済み</h2>
      {teachers.length === 0 && <p>まだいません。</p>}
      {teachers.map((t) => <AssignForm key={t.userId} userId={t.userId} email={t.email} classes={classes} current={t.classIds} />)}
    </main>
  );
}
