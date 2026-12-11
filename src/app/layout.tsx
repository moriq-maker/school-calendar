import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "school-calendar" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#18212f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
