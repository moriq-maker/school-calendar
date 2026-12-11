import { describe, expect, it } from "vitest";
import { checkSlotInput } from "./slotInput";

const ok = { classId: "c1", term: "first" as const, weekday: 1 as const, period: 1, subject: "数学" };

describe("checkSlotInput", () => {
  it("accepts a valid slot", () => {
    expect(checkSlotInput(ok)).toBeNull();
  });
  it("rejects a blank subject", () => {
    expect(checkSlotInput({ ...ok, subject: " " })).not.toBeNull();
  });
  it("rejects period below 1", () => {
    expect(checkSlotInput({ ...ok, period: 0 })).not.toBeNull();
  });
  it("rejects weekday out of range", () => {
    expect(checkSlotInput({ ...ok, weekday: 6 as never })).not.toBeNull();
  });
});
