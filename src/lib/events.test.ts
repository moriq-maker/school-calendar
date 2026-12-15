import { describe, expect, it } from "vitest";
import { groupEventsByMonth, isRecentlyChanged, mergeEvents, validateEventRange } from "./events";
import type { ScheduleEvent } from "./types";

const ev = (id: string, start: string, end: string, classId: string | null = "c1", title = id): ScheduleEvent => ({
  id, classId, startDate: start, endDate: end, title, kind: "行事", updatedAt: "2026-04-01T00:00:00Z", createdAt: "2026-04-01T00:00:00Z",
});

describe("groupEventsByMonth", () => {
  it("always returns 12 months, April to March", () => {
    const months = groupEventsByMonth([], 2026).map((m) => m.month);
    expect(months).toHaveLength(12);
    expect(months[0]).toBe("2026-04");
    expect(months[11]).toBe("2027-03");
  });
  it("puts an event spanning a month boundary in both months", () => {
    const g = groupEventsByMonth([ev("a", "2026-03-28", "2026-04-02")], 2025);
    const byMonth = Object.fromEntries(g.map((m) => [m.month, m.events.map((e) => e.id)]));
    expect(byMonth["2026-03"]).toEqual(["a"]);
    const g2 = groupEventsByMonth([ev("a", "2027-03-28", "2027-04-02")], 2026);
    expect(g2.find((m) => m.month === "2027-03")!.events).toHaveLength(1);
  });
});

describe("mergeEvents", () => {
  it("sorts by start date then title", () => {
    const merged = mergeEvents(
      [ev("b", "2026-05-01", "2026-05-01", "c1", "B")],
      [ev("a", "2026-05-01", "2026-05-01", null, "A"), ev("z", "2026-04-01", "2026-04-01", null)],
    );
    expect(merged.map((e) => e.id)).toEqual(["z", "a", "b"]);
  });
});

describe("isRecentlyChanged", () => {
  const now = new Date("2026-12-10T00:00:00Z");
  it("is true exactly 7 days ago, false 8 days ago", () => {
    expect(isRecentlyChanged("2026-12-03T00:00:00Z", now)).toBe(true);
    expect(isRecentlyChanged("2026-12-02T00:00:00Z", now)).toBe(false);
  });
});

describe("validateEventRange", () => {
  it("rejects an end date before the start date", () => {
    expect(validateEventRange("2026-04-02", "2026-04-01")).toBe(false);
    expect(validateEventRange("2026-04-01", "2026-04-01")).toBe(true);
  });
});

import { isRecentlyEdited } from "./events";
describe("isRecentlyEdited", () => {
  const now = new Date("2026-12-14T00:00:00Z");
  it("作成したて（更新=作成）は変更ではない", () => {
    expect(isRecentlyEdited("2026-12-13T00:00:00Z", "2026-12-13T00:00:10Z", now)).toBe(false);
  });
  it("作成後に直近で修正されていれば変更あり", () => {
    expect(isRecentlyEdited("2026-11-01T00:00:00Z", "2026-12-13T00:00:00Z", now)).toBe(true);
  });
  it("修正が古ければ変更なし", () => {
    expect(isRecentlyEdited("2026-10-01T00:00:00Z", "2026-11-01T00:00:00Z", now)).toBe(false);
  });
});
