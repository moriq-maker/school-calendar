"use client";

import { useEffect } from "react";

/** 一覧を開いたとき、今月の見出しまでスクロールする。 */
export function ScrollToMonth({ month }: { month: string }) {
  useEffect(() => {
    document.getElementById(`m-${month}`)?.scrollIntoView({ block: "start" });
  }, [month]);
  return null;
}
