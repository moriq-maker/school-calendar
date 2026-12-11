export interface ChangeRow {
  table_name: string;
  action: "insert" | "update" | "delete";
  detail: Record<string, unknown> | null;
}

const VERB = { insert: "追加", update: "変更", delete: "削除" } as const;
const DAYS = ["月", "火", "水", "木", "金"];

export function summarizeChange(row: ChangeRow): string {
  const d = row.detail ?? {};
  const verb = VERB[row.action];
  if (row.table_name === "events") return `予定を${verb}: ${String(d.title ?? "")}`;
  const term = d.term === "second" ? "後期" : "前期";
  const day = DAYS[Number(d.weekday) - 1] ?? "?";
  return `時間割を${verb}: ${term} ${day}曜${String(d.period)}限 ${String(d.subject ?? "")}`;
}
