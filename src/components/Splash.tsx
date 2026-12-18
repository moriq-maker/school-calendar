/**
 * 起動時のあいさつ画面。アプリを開いた最初の1回と、5分以上離れて戻ったときに、
 * layout の先頭スクリプトが html に data-splash を付けて出す。
 * 表示・消去とも CSS アニメーションのみ（JS 不要。モーション低減設定では動きを抑えて静かに表示）。
 */
export function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      <div className="splash-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-splash.webp" alt="" width={168} height={168} fetchPriority="high" />
        <i className="splash-eye" style={{ left: "40.7%" }} />
        <i className="splash-eye" style={{ left: "59.4%" }} />
      </div>
      <p className="splash-name">KRCスケジュール</p>
    </div>
  );
}
