import type { Term } from "./types";

/** 4月始まりの年度。日付は YYYY-MM-DD。 */
export function fiscalYearOf(date: string): number {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  return month >= 4 ? year : year - 1;
}

/**
 * 切替日以降は後期。切替日が未登録のときは月で決める
 * （前期=4〜8月、後期=9月〜翌3月。夏休みは前期に含む）。
 */
export function termOf(date: string, secondTermStart: string | null): Term {
  if (secondTermStart === null) {
    const month = Number(date.slice(5, 7));
    return month >= 4 && month <= 8 ? "first" : "second";
  }
  return date >= secondTermStart ? "second" : "first";
}
