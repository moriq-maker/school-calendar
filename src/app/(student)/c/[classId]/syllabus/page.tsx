import { SyllabusList } from "@/components/SyllabusList";
import { listSyllabi } from "@/lib/data/syllabi";

export const dynamic = "force-dynamic";

export default async function SyllabusPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const rows = await listSyllabi(classId);
  if (rows.length === 0) {
    return (
      <main>
        <div className="empty">
          <strong>シラバスは、まだ登録されていません</strong>
          登録されると、科目ごとのシラバスをここで見られます。
        </div>
      </main>
    );
  }
  return (
    <main>
      <SyllabusList rows={rows} />
    </main>
  );
}
