export default function Loading() {
  return (
    <main aria-busy="true" aria-label="読み込み中">
      <div className="skeleton" style={{ height: 44, width: 160, borderRadius: 999, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 120, marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 240 }} />
    </main>
  );
}
