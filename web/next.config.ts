import type { NextConfig } from "next";

// 교재용으로 설정을 최소로 유지합니다.
const nextConfig: NextConfig = {
  // 화면 가득 까는 첫머리 큰 사진만 85 로 조금 더 선명하게(나머지 사진은 기본 75). Next 16 은 허용한 값만 씁니다.
  images: {
    qualities: [75, 85],
  },
  // Tailwind CSS v4 를 Turbopack 에서 처리하는 설정 (create-next-app 이 만들어 준 그대로)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
