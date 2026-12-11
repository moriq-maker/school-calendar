import type { ClassInfo } from "../types";

/** 資料に書かれたクラス表記（例: ITスペシャリスト科 3年A組 / 3A3B）から、登録済みクラスを推測する。決められなければ null。 */
export function guessClassId(label: string, classes: ClassInfo[]): string | null {
  if (!label.trim()) return null;
  const grade = /(\d)\s*年/.exec(label)?.[1] ?? /^\s*(\d)[A-Za-zＡ-Ｚ]/.exec(label)?.[1] ?? null;
  const byDept = classes.filter((c) => label.includes(c.departmentName));
  const pool = byDept.length > 0 ? byDept : [];
  if (pool.length === 0) return null;
  const hit = grade ? pool.filter((c) => String(c.grade) === grade) : pool;
  return hit.length === 1 ? hit[0].id : null;
}
