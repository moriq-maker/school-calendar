import { LoadingMark } from "@/components/LoadingMark";

export default function Loading() {
  return (
    <main aria-busy="true" aria-label="読み込み中">
      <LoadingMark />
    </main>
  );
}
