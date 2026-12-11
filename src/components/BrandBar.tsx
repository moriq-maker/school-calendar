/** 学校ロゴの帯。ロゴ画像の背景色と同じ赤で、画面幅いっぱいに敷く。 */
export function BrandBar() {
  return (
    <div className="brand-bar">
      <div className="brand-bar-inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="専門学校 国際理工カレッジ" width={323} height={61} className="brand-logo" />
      </div>
    </div>
  );
}
