import type { ClassInfo } from "./types";

export const REMEMBERED_CLASS_KEY = "school-calendar:classId";
/** サーバー側で最初の画面を決めるために、同じIDをクッキーにも覚えておく。 */
export const REMEMBERED_CLASS_COOKIE = "sc-class";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** クッキーの値がクラスID（UUID）の形のときだけ返す。 */
export function parseRememberedCookie(value: string | undefined): string | null {
  return value && UUID.test(value) ? value : null;
}

/** 記憶したIDが一覧に無ければ null（年度切替などで消えたクラス）。 */
export function resolveRememberedClass(storedId: string | null, classes: ClassInfo[]): string | null {
  if (storedId === null) return null;
  return classes.some((c) => c.id === storedId) ? storedId : null;
}
