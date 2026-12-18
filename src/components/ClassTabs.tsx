"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  today: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>,
  timetable: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M10 10v10" /></svg>,
  calendar: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M8 3.5v4M16 3.5v4M4 10.5h16" /></svg>,
  syllabus: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v15H6.5A1.5 1.5 0 0 0 5 20.5zM5 18.5V5.5M9 8.5h6M9 12h6" /></svg>,
};

/** 画面下の4つのタブ。 */
export function ClassTabs({ classId }: { classId: string }) {
  const path = usePathname();
  const base = `/c/${classId}`;
  const items = [
    { key: "today", href: base, label: "今日", active: path === base },
    { key: "timetable", href: `${base}/timetable`, label: "時間割", active: path.startsWith(`${base}/timetable`) },
    { key: "calendar", href: `${base}/schedule`, label: "カレンダー", active: path.startsWith(`${base}/schedule`) },
    { key: "syllabus", href: `${base}/syllabus`, label: "シラバス", active: path.startsWith(`${base}/syllabus`) },
  ];
  return (
    <nav className="tabbar" aria-label="表示の切り替え">
      <div className="tabbar-inner">
        {items.map((i) => (
          <Link key={i.key} href={i.href} prefetch className="tab" aria-current={i.active ? "page" : undefined}>
            {ICONS[i.key]}
            {i.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
