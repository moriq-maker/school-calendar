/** 予定の種別 → CSSクラス（色は globals.css の --k-*）。 */
export function kindClass(kind: string): string {
  switch (kind) {
    case "試験": return "k-exam";
    case "休み": return "k-off";
    case "就職": return "k-job";
    case "行事": return "k-event";
    default: return "k-other";
  }
}
