import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import EditMode from "@/components/dev/EditMode";
import "./globals.css";

// 서체(본문 스포카 한 산스 네오 · 제목 학교안심 알림장)는 globals.css 에서 불러온다 — 펀네이션 v2.0 디자인 시스템

export const metadata: Metadata = {
  title: {
    default: "풍투데이 — 스트리머 후원 · 방송 통계",
    template: "%s | 풍투데이",
  },
  description: "SOOP · 유튜브 스트리머의 별풍선, 시청자, 방송 랭킹을 실시간으로 집계합니다.",
};

// 첫 화면이 그려지기 전에 저장된 테마를 적용해 깜빡임을 막는다.
const themeScript = `(function(){try{var t=localStorage.getItem('ptd-theme');if(t!=='light'&&t!=='dark'){t='dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <EditMode />
      </body>
    </html>
  );
}
