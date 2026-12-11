import { describe, expect, it } from "vitest";
import { currentPeriod, periodTime } from "./periods";

describe("periods", () => {
  it("時限の時刻を返す", () => {
    expect(periodTime(1)).toEqual({ start: "09:15", end: "10:45" });
    expect(periodTime(4)).toEqual({ start: "15:05", end: "16:00" });
  });
  it("定義のない時限は null", () => {
    expect(periodTime(5)).toBeNull();
  });
  it("授業中の時限を返す", () => {
    expect(currentPeriod("09:15")).toBe(1);
    expect(currentPeriod("12:29")).toBe(2);
    expect(currentPeriod("15:30")).toBe(4);
  });
  it("休み時間・時間外は null", () => {
    expect(currentPeriod("10:45")).toBeNull();
    expect(currentPeriod("12:45")).toBeNull();
    expect(currentPeriod("08:00")).toBeNull();
    expect(currentPeriod("16:00")).toBeNull();
  });
});
