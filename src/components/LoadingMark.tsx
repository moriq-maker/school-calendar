/** 読み込み中の表示。アイコンの周りを輪が回る。 */
export function LoadingMark({ label = "読み込み中" }: { label?: string }) {
  return (
    <div className="loadmark" role="status" aria-live="polite">
      <div className="loadmark-icon">
        <span className="loadmark-ring" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-loading.webp" alt="" width={64} height={64} />
      </div>
      <p>{label}…</p>
    </div>
  );
}
