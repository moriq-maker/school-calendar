import { describe, expect, it } from "vitest";
import { fiscalYearOf, termOf } from "./term";

describe("fiscalYearOf", () => {
  it("treats April 1 as the start of the fiscal year", () => {
    expect(fiscalYearOf("2027-03-31")).toBe(2026);
    expect(fiscalYearOf("2027-04-01")).toBe(2027);
  });
});

describe("termOf", () => {
  it("is first term before the switch date", () => {
    expect(termOf("2026-09-30", "2026-10-01")).toBe("first");
  });
  it("is second term on the switch date", () => {
    expect(termOf("2026-10-01", "2026-10-01")).toBe("second");
  });
  it("without a switch date: April to August is first term (summer break included)", () => {
    expect(termOf("2026-04-01", null)).toBe("first");
    expect(termOf("2026-08-31", null)).toBe("first");
  });
  it("without a switch date: September to March is second term", () => {
    expect(termOf("2026-09-01", null)).toBe("second");
    expect(termOf("2026-12-14", null)).toBe("second");
    expect(termOf("2027-03-31", null)).toBe("second");
  });
});
