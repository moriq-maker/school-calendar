import type { Metadata, Viewport } from "next";
import { OfflineBanner } from "@/components/OfflineBanner";
import "./globals.css";

export const metadata: Metadata = { title: "KRCスケジュール", appleWebApp: { capable: true, title: "KRCスケジュール", statusBarStyle: "default" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#d32d26" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        {/* 保存済みの表示設定（文字サイズ・配色）を、描画前に反映してちらつきを防ぐ */}
        <script dangerouslySetInnerHTML={{ __html: `try{var d=document.documentElement,s=localStorage;var a=s.getItem("sc-fs"),b=s.getItem("sc-cb");if(a)d.dataset.fs=a;if(b)d.dataset.cb=b}catch(e){}` }} />
      </head>
      <body>
        <OfflineBanner />
        {children}
      </body>
    </html>
  );
}
