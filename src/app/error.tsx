"use client";

/** 読み込みに失敗したときの案内。通信が不安定なときは、もう一度試すと直ることが多い。 */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="shell notice">
      <h1 className="h1">読み込めませんでした</h1>
      <p>通信が不安定かもしれません。電波のよい場所で、もう一度試してください。</p>
      <p style={{ marginTop: 16 }}>
        <button type="button" className="btn primary" onClick={reset}>もう一度読み込む</button>
      </p>
    </main>
  );
}
