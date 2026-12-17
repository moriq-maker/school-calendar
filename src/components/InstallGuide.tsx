/** ホーム画面への追加手順。アプリのように1タップで開けるようになる。 */
export function InstallGuide() {
  return (
    <div className="install">
      <p className="settings-note">ホーム画面に追加すると、アプリのように1タップで開けます。</p>
      <details>
        <summary>iPhone（Safari）</summary>
        <ol>
          <li>Safari でこのページを開く</li>
          <li>下の共有ボタン（□に↑）を押す</li>
          <li>「ホーム画面に追加」を選び、右上の「追加」を押す</li>
        </ol>
      </details>
      <details>
        <summary>Android（Chrome）</summary>
        <ol>
          <li>Chrome でこのページを開く</li>
          <li>右上のメニュー（︙）を押す</li>
          <li>「ホーム画面に追加」（または「アプリをインストール」）を選ぶ</li>
        </ol>
      </details>
    </div>
  );
}
