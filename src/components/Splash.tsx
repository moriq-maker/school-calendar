/**
 * 起動時のあいさつ画面。1日1回だけ、layout の先頭スクリプトが html に data-splash を付けたときに出る。
 * 表示・消去とも CSS アニメーションのみ（JS 不要、モーション低減設定では出さない）。
 */
export function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      <div className="splash-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-512.png" alt="" width={168} height={168} />
        <i className="splash-eye" style={{ left: "40.7%" }} />
        <i className="splash-eye" style={{ left: "59.4%" }} />
      </div>
      <p className="splash-name">KRCスケジュール</p>
    </div>
  );
}
