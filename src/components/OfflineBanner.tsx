"use client";

import { useEffect, useState } from "react";

/** 端末がオフラインのときだけ、画面の上に案内を出す。 */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return <div className="offline-banner" role="status">オフラインです。表示している内容は最新でない場合があります。</div>;
}
