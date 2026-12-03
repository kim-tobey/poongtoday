import type { NextConfig } from "next";

/**
 * FILE_BUILD=1 이면 서버 없이 폴더의 index.html을 더블클릭해 열 수 있는 정적 사이트를 만든다.
 * (scripts/build-file.mjs가 이 설정으로 빌드한 뒤 경로를 상대 경로로 바꾼다)
 */
const fileBuild = process.env.FILE_BUILD === "1";

// 정적 빌드에서 모든 파일 경로 앞에 붙는 임시 표시. 빌드 후 "./"로 바뀐다.
export const FILE_PREFIX = "https://ptd-file-build.invalid";

const nextConfig: NextConfig = fileBuild
  ? {
      output: "export",
      distDir: ".next-file", // 개발 서버(.next)와 겹치지 않게
      assetPrefix: FILE_PREFIX,
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_FILE_BUILD: "1" },
    }
  : {
      // 개발 서버 왼쪽 아래 Next.js 표시 버튼(N) 숨김 — 에디터 버튼과 겹쳐서
      devIndicators: false,
      // 예전 주소로 들어와도 개편된 주소로 보낸다
      async redirects() {
        return [
          { source: "/pages", destination: "/", permanent: false },
          { source: "/home", destination: "/", permanent: false },
          { source: "/stats", destination: "/soop/data", permanent: false },
          { source: "/soop/donors", destination: "/soop/donor", permanent: false },
          { source: "/youtube", destination: "/excel", permanent: false },
          { source: "/funnation", destination: "/excel", permanent: false },
          { source: "/shop/earn", destination: "/shop", permanent: false },
          { source: "/me", destination: "/me/summary", permanent: false },
        ];
      },
    };

export default nextConfig;
