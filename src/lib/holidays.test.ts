import { describe, expect, it } from "vitest";
import { holidayName } from "./holidays";

describe("holidayName", () => {
  it("2026年の主な祝日", () => {
    expect(holidayName("2026-01-01")).toBe("元日");
    expect(holidayName("2026-01-12")).toBe("成人の日");
    expect(holidayName("2026-03-20")).toBe("春分の日");
    expect(holidayName("2026-07-20")).toBe("海の日");
    expect(holidayName("2026-09-21")).toBe("敬老の日");
    expect(holidayName("2026-09-23")).toBe("秋分の日");
    expect(holidayName("2026-10-12")).toBe("スポーツの日");
    expect(holidayName("2026-11-23")).toBe("勤労感謝の日");
  });
  it("振替休日: 日曜の祝日の翌日（2026-05-03は日曜 → 5/6が振替）", () => {
    expect(holidayName("2026-05-06")).toBe("振替休日");
  });
  it("国民の休日: 敬老の日と秋分の日にはさまれた日（2026-09-22）", () => {
    expect(holidayName("2026-09-22")).toBe("国民の休日");
  });
  it("祝日でない日は null", () => {
    expect(holidayName("2026-12-14")).toBeNull();
  });
  it("2027年", () => {
    expect(holidayName("2027-03-21")).toBe("春分の日");
    expect(holidayName("2027-03-22")).toBe("振替休日");
  });
});
