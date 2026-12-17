import type { MetadataRoute } from "next";

/** ホーム画面に追加したときの名前・アイコン・起動時の見た目。 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "国際理工カレッジ 時間割・スケジュール",
    short_name: "時間割",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f6f9",
    theme_color: "#d32d26",
    lang: "ja",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
