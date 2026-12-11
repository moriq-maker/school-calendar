import type { TimetableSlot, Weekday } from "./types";

/** grid[period-1][weekday-1]。空きは null。 */
export function buildTimetableGrid(
  slots: TimetableSlot[],
  periods: number,
): (TimetableSlot | null)[][] {
  const grid: (TimetableSlot | null)[][] = Array.from({ length: periods }, () =>
    Array<TimetableSlot | null>(5).fill(null),
  );
  for (const s of slots) {
    if (s.period >= 1 && s.period <= periods) grid[s.period - 1][s.weekday - 1] = s;
  }
  return grid;
}

/** 月〜金なら 1〜5、土日は null。date は YYYY-MM-DD。 */
export function todayWeekday(date: string): Weekday | null {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay(); // 0=日
  return day >= 1 && day <= 5 ? (day as Weekday) : null;
}
