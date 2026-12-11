import { describe, expect, it } from "vitest";
import { checkEventInput } from "./eventInput";

const ok = { classId: "c1", startDate: "2026-05-01", endDate: "2026-05-02", title: "遠足", kind: "行事" };

describe("checkEventInput", () => {
  it("accepts a valid event", () => {
    expect(checkEventInput(ok)).toBeNull();
  });
  it("rejects an empty or blank title", () => {
    expect(checkEventInput({ ...ok, title: "  " })).not.toBeNull();
  });
  it("rejects an end date before the start date", () => {
    expect(checkEventInput({ ...ok, startDate: "2026-05-02", endDate: "2026-05-01" })).not.toBeNull();
  });
  it("rejects an unknown kind", () => {
    expect(checkEventInput({ ...ok, kind: "なぞ" })).not.toBeNull();
  });
});
