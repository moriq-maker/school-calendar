import { describe, expect, it } from "vitest";
import { nextYearClasses } from "./rollover";
import type { ClassInfo } from "./types";

const c = (departmentName: string, grade: number): ClassInfo => ({ id: `${departmentName}${grade}`, departmentName, grade, fiscalYear: 2026 });
const years = { A科: 3, B科: 2 };

describe("nextYearClasses", () => {
  const next = nextYearClasses([c("A科", 1), c("A科", 2), c("A科", 3), c("B科", 1), c("B科", 2)], years);
  const has = (d: string, g: number) => next.some((x) => x.departmentName === d && x.grade === g);

  it("promotes a 2nd-year class to 3rd year", () => expect(has("A科", 3)).toBe(true));
  it("drops the final-year class", () => expect(has("B科", 3)).toBe(false));
  it("creates a new 1st-year class in every department", () => {
    expect(has("A科", 1)).toBe(true);
    expect(has("B科", 1)).toBe(true);
  });
  it("creates a 1st-year class even for a department with no previous classes", () => {
    expect(nextYearClasses([], years).filter((x) => x.grade === 1)).toHaveLength(2);
  });
  it("does not create a 1st-year class for a closed department, but still promotes it", () => {
    const n = nextYearClasses([c("A科", 2)], years, ["A科"]);
    expect(n.some((x) => x.departmentName === "A科" && x.grade === 1)).toBe(false);
    expect(n.some((x) => x.departmentName === "A科" && x.grade === 3)).toBe(true);
  });
  it("has no duplicates", () => expect(new Set(next.map((x) => `${x.departmentName}${x.grade}`)).size).toBe(next.length));
});
