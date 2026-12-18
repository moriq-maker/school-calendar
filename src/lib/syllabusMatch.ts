/** 時間割の科目名とシラバスの科目名を、全角半角・空白・大文字小文字の違いを無視して照合する。 */
const norm = (s: string) => s.normalize("NFKC").replace(/\s+/g, "").toLowerCase();

export function findSyllabus<T extends { subject: string }>(subject: string, rows: T[]): T | undefined {
  const key = norm(subject);
  return key ? rows.find((r) => norm(r.subject) === key) : undefined;
}
