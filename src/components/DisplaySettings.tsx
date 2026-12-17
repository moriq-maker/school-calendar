"use client";

import { useEffect, useState } from "react";

const SIZES = [
  { value: "", label: "標準" },
  { value: "large", label: "大" },
  { value: "xlarge", label: "特大" },
];
const COLORS = [
  { value: "", label: "標準" },
  { value: "cb", label: "見分けやすい色" },
];

/** 文字サイズと配色の切り替え。この端末の localStorage に保存し、<html> の data 属性で反映する。 */
export function DisplaySettings() {
  const [fs, setFs] = useState("");
  const [cb, setCb] = useState("");

  useEffect(() => {
    setFs(localStorage.getItem("sc-fs") ?? "");
    setCb(localStorage.getItem("sc-cb") ?? "");
  }, []);

  function apply(key: "fs" | "cb", value: string) {
    const storageKey = key === "fs" ? "sc-fs" : "sc-cb";
    if (value) {
      localStorage.setItem(storageKey, value);
      document.documentElement.dataset[key] = value;
    } else {
      localStorage.removeItem(storageKey);
      delete document.documentElement.dataset[key];
    }
    if (key === "fs") setFs(value);
    else setCb(value);
  }

  return (
    <div className="display-settings">
      <div className="field">
        <span>文字の大きさ</span>
        <div className="seg" role="group" aria-label="文字の大きさ">
          {SIZES.map((o) => (
            <button key={o.value} type="button" aria-pressed={fs === o.value} onClick={() => apply("fs", o.value)}>{o.label}</button>
          ))}
        </div>
      </div>
      <div className="field">
        <span>色（予定の種類）</span>
        <div className="seg" role="group" aria-label="色">
          {COLORS.map((o) => (
            <button key={o.value} type="button" aria-pressed={cb === o.value} onClick={() => apply("cb", o.value)}>{o.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
