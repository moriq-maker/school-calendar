import type { TimetableSlot } from "./types";

/** 問題があればエラーメッセージ、なければ null。 */
export function checkSlotInput(input: TimetableSlot): string | null {
  if (input.subject.trim() === "") return "科目名を入力してください。";
  if (!Number.isInteger(input.period) || input.period < 1) return "時限は1以上にしてください。";
  if (![1, 2, 3, 4, 5].includes(input.weekday)) return "曜日が正しくありません。";
  return null;
}
