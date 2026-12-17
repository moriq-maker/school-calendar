import Link from "next/link";
import { DisplaySettings } from "@/components/DisplaySettings";
import { InstallGuide } from "@/components/InstallGuide";
import { getClass } from "@/lib/data/classes";

export const dynamic = "force-dynamic";

export default async function SettingsPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const cls = await getClass(classId);

  return (
    <main>
      <h1 className="h1">設定</h1>
      <section className="panel">
        <h2 className="h2" style={{ marginTop: 0 }}>表示するクラス</h2>
        <p className="settings-class">{cls ? `${cls.departmentName} ${cls.grade}年` : "不明なクラス"}</p>
        <p className="settings-note">選んだクラスは、この端末に覚えておきます。</p>
        <Link href="/classes" className="btn primary" style={{ marginTop: 12 }}>クラスを変更する</Link>
      </section>
      <section className="panel">
        <h2 className="h2" style={{ marginTop: 0 }}>見やすさ</h2>
        <DisplaySettings />
      </section>
      <section className="panel">
        <h2 className="h2" style={{ marginTop: 0 }}>ホーム画面に追加</h2>
        <InstallGuide />
      </section>
      <section className="panel">
        <h2 className="h2" style={{ marginTop: 0 }}>先生・管理者の方</h2>
        <p className="settings-note">時間割や予定を編集するには、ログインしてください。</p>
        <Link href={`/login?from=/c/${classId}/settings`} className="btn" style={{ marginTop: 12 }}>先生ログイン</Link>
      </section>
    </main>
  );
}
