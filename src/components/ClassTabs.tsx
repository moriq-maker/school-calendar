"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ClassTabs({ classId }: { classId: string }) {
  const path = usePathname();
  const items = [
    { href: `/c/${classId}/timetable`, label: "時間割" },
    { href: `/c/${classId}/schedule`, label: "年間スケジュール" },
    { href: `/c/${classId}/syllabus`, label: "授業計画" },
  ];
  return (
    <nav className="tabs" aria-label="表示の切り替え">
      {items.map((i) => (
        <Link key={i.href} href={i.href} className="tab" aria-current={path.startsWith(i.href) ? "page" : undefined}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
