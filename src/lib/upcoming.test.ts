import { describe, expect, it } from "vitest";
import { eventsOn, groupUpcoming } from "./upcoming";
import type { ScheduleEvent } from "./types";

const ev = (id: string, s: string, e = s): ScheduleEvent => ({
  id, classId: null, startDate: s, endDate: e, title: id, kind: "行事", updatedAt: "2026-01-01T00:00:00Z", createdAt: "2026-01-01T00:00:00Z",
});

describe("upcoming", () => {
  it("期間予定は期間内の各日に含まれる", () => {
    const list = [ev("a", "2026-12-20", "2026-12-22")];
    expect(eventsOn(list, "2026-12-21")).toHaveLength(1);
    expect(eventsOn(list, "2026-12-23")).toHaveLength(0);
  });
  it("予定のある日だけを日付順に返す（今日を含む・月またぎ）", () => {
    const list = [ev("b", "2027-01-02"), ev("a", "2026-12-31", "2027-01-01"), ev("far", "2027-03-01")];
    const g = groupUpcoming(list, "2026-12-30", 14);
    expect(g.map((x) => x.date)).toEqual(["2026-12-31", "2027-01-01", "2027-01-02"]);
  });
  it("予定0件なら空", () => {
    expect(groupUpcoming([], "2026-12-11", 14)).toEqual([]);
  });
});
