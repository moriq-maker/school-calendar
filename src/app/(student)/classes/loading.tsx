export default function Loading() {
  return (
    <main className="shell" aria-busy="true" aria-label="読み込み中">
      <div className="skeleton" style={{ height: 36, width: 220, margin: "28px 0 16px" }} />
      <div className="skeleton" style={{ height: 110, marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 110, marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 110 }} />
    </main>
  );
}
