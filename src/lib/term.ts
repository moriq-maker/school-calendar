import type { Term } from "./types";

/** 4月始まりの年度。日付は YYYY-MM-DD。 */
export function fiscalYearOf(date: string): number {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  return month >= 4 ? year : year - 1;
}

/** 切替日以降は後期。切替日が未登録なら前期。 */
export function termOf(date: string, secondTermStart: string | null): Term {
  if (secondTermStart === null) return "first";
  return date >= secondTermStart ? "second" : "first";
}
