export const PERIOD_TIMES: Record<number, { start: string; end: string }> = {
  1: { start: "09:15", end: "10:45" },
  2: { start: "11:00", end: "12:30" },
  3: { start: "13:20", end: "14:50" },
  4: { start: "15:05", end: "16:00" },
};

/** 時限の開始・終了時刻。定義のない時限は null。 */
export function periodTime(p: number): { start: string; end: string } | null {
  return PERIOD_TIMES[p] ?? null;
}

/** hhmm（"HH:MM"）に授業中の時限。休み時間・時間外は null。 */
export function currentPeriod(hhmm: string): number | null {
  for (const [p, t] of Object.entries(PERIOD_TIMES)) {
    if (hhmm >= t.start && hhmm < t.end) return Number(p);
  }
  return null;
}

/** 日本時間の現在時刻 "HH:MM"。 */
export function nowHhmmJst(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
}
