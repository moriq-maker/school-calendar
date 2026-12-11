import { validateEventRange } from "./events";

export const EVENT_KINDS = ["行事", "試験", "休み", "就職", "その他"] as const;

export interface EventInput {
  id?: string;
  classId: string | null;
  startDate: string;
  endDate: string;
  title: string;
  kind: string;
  memo?: string;
}

/** 問題があればエラーメッセージ、なければ null。 */
export function checkEventInput(input: EventInput): string | null {
  if (input.title.trim() === "") return "タイトルを入力してください。";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(input.endDate))
    return "日付を入力してください。";
  if (!validateEventRange(input.startDate, input.endDate))
    return "終了日は開始日より後の日付にしてください。";
  if (!(EVENT_KINDS as readonly string[]).includes(input.kind)) return "種別を選んでください。";
  return null;
}
