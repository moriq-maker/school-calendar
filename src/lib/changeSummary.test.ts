import { describe, expect, it } from "vitest";
import { summarizeChange } from "./changeSummary";

describe("summarizeChange", () => {
  it("describes an added event", () => {
    expect(summarizeChange({ table_name: "events", action: "insert", detail: { title: "遠足" } })).toBe("予定を追加: 遠足");
  });
  it("describes an updated event", () => {
    expect(summarizeChange({ table_name: "events", action: "update", detail: { title: "遠足" } })).toBe("予定を変更: 遠足");
  });
  it("describes a deleted timetable slot", () => {
    expect(
      summarizeChange({ table_name: "timetable_slots", action: "delete", detail: { weekday: 1, period: 2, subject: "数学", term: "first" } }),
    ).toBe("時間割を削除: 前期 月曜2限 数学");
  });
});
