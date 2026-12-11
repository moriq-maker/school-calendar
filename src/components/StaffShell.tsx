import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { getStaffContext } from "@/lib/auth";

/** 先生・管理者の画面の共通枠。未ログインはログインへ。 */
export async function StaffShell({ children }: { children: React.ReactNode }) {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/login");
  return (
    <>
      <header className="staff-bar">
        <div className="staff-bar-inner">
          <span className="who">{ctx.email}（{ctx.role === "admin" ? "管理者" : "担任"}）</span>
          <span className="bar-actions">
            <Link href="/staff/password" className="bar-link">パスワード変更</Link>
            <LogoutButton />
          </span>
        </div>
      </header>
      <div className="shell page">{children}</div>
    </>
  );
}
