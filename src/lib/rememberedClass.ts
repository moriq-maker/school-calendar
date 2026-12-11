import type { ClassInfo } from "./types";

export const REMEMBERED_CLASS_KEY = "school-calendar:classId";

/** 記憶したIDが一覧に無ければ null（年度切替などで消えたクラス）。 */
export function resolveRememberedClass(storedId: string | null, classes: ClassInfo[]): string | null {
  if (storedId === null) return null;
  return classes.some((c) => c.id === storedId) ? storedId : null;
}
