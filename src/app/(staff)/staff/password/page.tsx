import Link from "next/link";
import { PasswordForm } from "@/components/PasswordForm";
import { getStaffContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PasswordPage() {
  const ctx = await getStaffContext();
  if (!ctx) return null;
  return (
    <main>
      <Link href="/staff" className="back">← 担当クラスに戻る</Link>
      <h1 className="h1">パスワードを変更する</h1>
      <PasswordForm email={ctx.email} />
    </main>
  );
}
