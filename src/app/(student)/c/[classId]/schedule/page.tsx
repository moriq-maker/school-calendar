import Link from "next/link";
import { EventCalendar } from "@/components/EventCalendar";
import { EventList } from "@/components/EventList";
import { getClass } from "@/lib/data/classes";
import { listEvents } from "@/lib/data/events";
import { mergeEvents } from "@/lib/events";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

function shiftMonth(month: string, delta: number): string {
  const d = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export const dynamic = "force-dynamic";

export default async function SchedulePage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>;
  searchParams: Promise<{ view?: string; month?: string }>;
}) {
  const { classId } = await params;
  const { view, month } = await searchParams;
  const cls = await getClass(classId);
  if (!cls) return null; // レイアウトが案内を出す

  const fiscalYear = fiscalYearOf(todayJst());
  const { classEvents, schoolEvents } = await listEvents(classId, fiscalYear);
  const events = mergeEvents(classEvents, schoolEvents);
  const now = new Date();
  const base = `/c/${classId}/schedule`;
  const thisMonth = /^\d{4}-\d{2}$/.test(month ?? "") ? month! : todayJst().slice(0, 7);

  return (
    <main>
      <div style={{ display: "flex", gap: 12, margin: "8px 0" }}>
        <Link href={base}>一覧</Link>
        <Link href={`${base}?view=calendar`}>カレンダー</Link>
      </div>
      {events.length === 0 && <p>まだ登録されていません。</p>}
      {view === "calendar" ? (
        <>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Link href={`${base}?view=calendar&month=${shiftMonth(thisMonth, -1)}`}>＜</Link>
            <h2 style={{ fontSize: 16 }}>{thisMonth.slice(0, 4)}年{Number(thisMonth.slice(5))}月</h2>
            <Link href={`${base}?view=calendar&month=${shiftMonth(thisMonth, 1)}`}>＞</Link>
          </div>
          <EventCalendar events={events} month={thisMonth} />
        </>
      ) : (
        <EventList events={events} fiscalYear={fiscalYear} now={now} />
      )}
    </main>
  );
}
