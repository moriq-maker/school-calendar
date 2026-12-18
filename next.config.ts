import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // 一度開いた画面は短時間まとめて使い回し、タブを行き来するときにサーバーを待たないようにする
    staleTimes: { dynamic: 30, static: 60 },
  },
};

export default nextConfig;
