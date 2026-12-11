export const MIN_PASSWORD_LENGTH = 8;

/** 新しいパスワードの入力チェック。問題がなければ null、あれば画面に出す文言を返す。 */
export function validateNewPassword(current: string, next: string, confirm: string): string | null {
  if (next.length < MIN_PASSWORD_LENGTH) return `新しいパスワードは${MIN_PASSWORD_LENGTH}文字以上にしてください。`;
  if (next !== confirm) return "確認用のパスワードが一致しません。";
  if (next === current) return "今のパスワードと同じです。別のパスワードにしてください。";
  return null;
}
