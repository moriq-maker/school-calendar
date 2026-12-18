import Link from "next/link";
import { EventCalendar } from "@/components/EventCalendar";
import { EventList } from "@/components/EventList";
import { ScrollToMonth } from "@/components/ScrollToMonth";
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
  searchParams: Promise<{ view?: string; month?: string; changed?: string }>;
}) {
  const { classId } = await params;
  const { view, month, changed } = await searchParams;
  const today = todayJst();
  const fiscalYear = fiscalYearOf(today);
  const { classEvents, schoolEvents } = await listEvents(classId, fiscalYear);
  const events = mergeEvents(classEvents, schoolEvents);
  const base = `/c/${classId}/schedule`;
  const currentMonth = today.slice(0, 7);
  const shown = /^\d{4}-\d{2}$/.test(month ?? "") ? month! : currentMonth;
  const calendar = view === "calendar";

  return (
    <main>
      <div className="view-switch">
        <div className="seg" role="group" aria-label="表示">
          <Link href={base} prefetch aria-current={!calendar}>一覧</Link>
          <Link href={`${base}?view=calendar`} prefetch aria-current={calendar}>カレンダー</Link>
        </div>
      </div>
      {events.length === 0 && (
        <div className="empty" style={{ marginBottom: 16 }}>
          <strong>予定は、まだ登録されていません</strong>
          担任の先生が入力すると、ここに表示されます。
        </div>
      )}
      {calendar ? (
        <>
          <div className="cal-nav">
            <Link href={`${base}?view=calendar&month=${shiftMonth(shown, -1)}`} aria-label="前の月">＜</Link>
            <div className="cal-title">
              <h2>{shown.slice(0, 4)}年{Number(shown.slice(5))}月</h2>
              {shown !== currentMonth && <Link href={`${base}?view=calendar`} className="today-btn">今月へ戻る</Link>}
            </div>
            <Link href={`${base}?view=calendar&month=${shiftMonth(shown, 1)}`} aria-label="次の月">＞</Link>
          </div>
          <EventCalendar events={events} month={shown} today={today} />
        </>
      ) : (
        <>
          <ScrollToMonth month={currentMonth} />
          <EventList events={events} fiscalYear={fiscalYear} now={new Date()} currentMonth={currentMonth} initialChangedOnly={changed === "1"} />
        </>
      )}
    </main>
  );
}
