import type { ClassInfo } from "./types";

/** 前年度のクラス一覧から次年度のクラスを決める。最終学年は消え、1年は全学科で作る。 */
export function nextYearClasses(
  classes: ClassInfo[],
  departmentYears: Record<string, number>,
  closed: readonly string[] = [],
): { departmentName: string; grade: number }[] {
  const out = new Map<string, { departmentName: string; grade: number }>();
  const add = (departmentName: string, grade: number) =>
    out.set(`${departmentName}|${grade}`, { departmentName, grade });

  for (const name of Object.keys(departmentYears)) if (!closed.includes(name)) add(name, 1);
  for (const c of classes) {
    const years = departmentYears[c.departmentName];
    if (years !== undefined && c.grade < years) add(c.departmentName, c.grade + 1);
  }
  return [...out.values()];
}
