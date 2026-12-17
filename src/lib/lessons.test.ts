import { describe, expect, it } from "vitest";
import { latestEdit, nextLesson } from "./lessons";
import type { TimetableSlot } from "./types";

const slot = (period: number, subject = `科目${period}`): TimetableSlot => ({ classId: "c", term: "second", weekday: 1, period, subject });

describe("nextLesson", () => {
  const day = [slot(1), slot(2), slot(4)];
  it("授業中ならその授業", () => expect(nextLesson(day, "11:30")).toEqual({ kind: "now", slot: slot(2) }));
  it("授業前なら最初の授業", () => expect(nextLesson(day, "08:00")).toEqual({ kind: "next", slot: slot(1) }));
  it("休み時間は次の授業（空きコマは飛ばす）", () => expect(nextLesson(day, "14:55")).toEqual({ kind: "next", slot: slot(4) }));
  it("最後の授業のあとは done", () => expect(nextLesson(day, "16:30")).toEqual({ kind: "done" }));
  it("授業なしの日は none", () => expect(nextLesson([], "10:00")).toEqual({ kind: "none" }));
  it("授業中でも、その時限が空きコマなら次の授業", () => expect(nextLesson([slot(1), slot(4)], "13:30")).toEqual({ kind: "next", slot: slot(4) }));
});

describe("latestEdit", () => {
  const now = new Date("2026-12-17T00:00:00Z");
  it("作成したては対象外", () => expect(latestEdit([{ createdAt: "2026-12-16T00:00:00Z", updatedAt: "2026-12-16T00:00:10Z" }], now)).toBeNull());
  it("直近に修正されたものの最新日時を返す", () => {
    const r = latestEdit([
      { createdAt: "2026-11-01T00:00:00Z", updatedAt: "2026-12-15T00:00:00Z" },
      { createdAt: "2026-11-01T00:00:00Z", updatedAt: "2026-12-16T00:00:00Z" },
    ], now);
    expect(r?.toISOString()).toBe("2026-12-16T00:00:00.000Z");
  });
  it("7日より古い修正は対象外", () => expect(latestEdit([{ createdAt: "2026-10-01T00:00:00Z", updatedAt: "2026-12-01T00:00:00Z" }], now)).toBeNull());
});
