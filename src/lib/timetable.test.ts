import { describe, expect, it } from "vitest";
import { buildTimetableGrid, todayWeekday } from "./timetable";
import type { TimetableSlot } from "./types";

const slot = (weekday: 1 | 2 | 3 | 4 | 5, period: number): TimetableSlot => ({
  classId: "c1", term: "first", weekday, period, subject: "数学",
});

describe("buildTimetableGrid", () => {
  it("places a slot at grid[period-1][weekday-1]", () => {
    const s = slot(3, 2);
    const grid = buildTimetableGrid([s], 4);
    expect(grid).toHaveLength(4);
    expect(grid[1][2]).toBe(s);
  });
  it("fills empty cells with null", () => {
    const grid = buildTimetableGrid([], 3);
    expect(grid.every((row) => row.length === 5 && row.every((c) => c === null))).toBe(true);
  });
});

describe("todayWeekday", () => {
  it("returns null on weekends", () => {
    expect(todayWeekday("2026-12-12")).toBeNull();
    expect(todayWeekday("2026-12-13")).toBeNull();
  });
  it("returns 1 for Monday and 5 for Friday", () => {
    expect(todayWeekday("2026-12-14")).toBe(1);
    expect(todayWeekday("2026-12-18")).toBe(5);
  });
});
