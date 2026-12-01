import type { NextConfig } from "next";

// 교재용으로 설정을 최소로 유지합니다.
const nextConfig: NextConfig = {
  // Tailwind CSS v4 를 Turbopack 에서 처리하는 설정 (create-next-app 이 만들어 준 그대로)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 첫 화면(/)으로 들어오면 내 주제 화면(/foreigner)을 바로 보여 줍니다.
  // 도메인에는 경로를 넣을 수 없어서, 주소 대신 여기서 옮겨 줍니다. 되돌리려면 이 함수만 지우면 됩니다.
  // permanent: false (307) — 나중에 첫 화면을 되살릴 수 있게 브라우저가 기억하지 않는 임시 이동으로 둡니다.
  async redirects() {
    return [{ source: "/", destination: "/foreigner", permanent: false }];
  },
};

export default nextConfig;
