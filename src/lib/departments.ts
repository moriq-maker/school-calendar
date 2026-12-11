/** 学科ごとの修業年限（学校サイトより）。インテリアデザイン科は2027年度新設。表示順もこの並び。 */
export const DEPARTMENT_YEARS: Record<string, number> = {
  "ITエンジニア科": 3,
  "ITスペシャリスト科": 4,
  "情報システム科": 2,
  "ゲームクリエイター科": 3,
  "総合デザイン科": 3,
  "建築設計科": 2,
  "インテリアデザイン科": 2,
  "建築士専攻科": 1,
};

/** 募集を停止した学科。進級は続くが、新年度に1年生は作らない。 */
export const CLOSED_DEPARTMENTS: readonly string[] = ["ITスペシャリスト科"];

const COLOR_CLASS: Record<string, string> = {
  "ITエンジニア科": "dept-it",
  "ITスペシャリスト科": "dept-it",
  "情報システム科": "dept-is",
  "ゲームクリエイター科": "dept-game",
  "総合デザイン科": "dept-design",
  "建築設計科": "dept-arch",
  "インテリアデザイン科": "dept-interior",
  "建築士専攻科": "dept-senkou",
};

/** 学科の色を当てる CSS クラス（globals.css の .dept-*）。未知の学科は既定色。 */
export function deptClass(name: string): string {
  return COLOR_CLASS[name] ?? "";
}

/** 学科名を表示順に並べる。未知の学科は最後。 */
export function sortDepartments(names: string[]): string[] {
  const order = Object.keys(DEPARTMENT_YEARS);
  const rank = (n: string) => (order.indexOf(n) === -1 ? order.length : order.indexOf(n));
  return [...names].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

/** クラスを、学科の表示順 → 学年の順に並べる比較関数。 */
export function compareClasses(
  a: { departmentName: string; grade: number },
  b: { departmentName: string; grade: number },
): number {
  const order = sortDepartments([a.departmentName, b.departmentName]);
  const byDept = order.indexOf(a.departmentName) - order.indexOf(b.departmentName);
  return byDept || a.grade - b.grade;
}
