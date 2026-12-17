import { currentPeriod, periodTime } from "./periods";
import type { TimetableSlot } from "./types";

export type NextLesson =
  | { kind: "now" | "next"; slot: TimetableSlot }
  | { kind: "done" }
  | { kind: "none" };

/** その日のコマ（todays）と現在時刻 now("HH:MM") から、いま／次の授業を決める。 */
export function nextLesson(todays: TimetableSlot[], now: string): NextLesson {
  if (todays.length === 0) return { kind: "none" };
  const sorted = [...todays].sort((a, b) => a.period - b.period);
  const cur = currentPeriod(now);
  const nowSlot = cur === null ? undefined : sorted.find((s) => s.period === cur);
  if (nowSlot) return { kind: "now", slot: nowSlot };
  const upcoming = sorted.find((s) => {
    const t = periodTime(s.period);
    return t !== null && t.start > now;
  });
  return upcoming ? { kind: "next", slot: upcoming } : { kind: "done" };
}

/** 時間割か予定が直近 days 日以内に「作成後に修正」されていれば、その最新の日時（なければ null）。 */
export function latestEdit(
  items: { createdAt?: string; updatedAt?: string }[],
  now: Date,
  days = 7,
): Date | null {
  let best: Date | null = null;
  for (const i of items) {
    if (!i.createdAt || !i.updatedAt) continue;
    const u = new Date(i.updatedAt);
    if (u.getTime() - new Date(i.createdAt).getTime() <= 60_000) continue; // 作成したてのもの
    if (now.getTime() - u.getTime() > days * 86_400_000) continue;
    if (!best || u > best) best = u;
  }
  return best;
}
