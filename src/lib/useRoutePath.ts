"use client";

import { usePathname } from "next/navigation";
import { FILE_BUILD, toFileHref } from "@/components/ui/AppLink";
import { NAV, PAGES } from "./sitemap";

/** 파일 이름("soop-broadcast") → 원래 주소("/soop/broadcast"). 사이트 구조에 있는 주소를 먼저 찾고, 없으면 "-" 를 "/" 로 */
const FILE_TO_ROUTE = new Map<string, string>();
for (const href of [
  ...PAGES.map((p) => p.path).filter((p) => !p.includes(":")),
  ...NAV.flatMap((n) => [n.href, ...(n.children ?? []).map((c) => c.href)]),
]) {
  FILE_TO_ROUTE.set(toFileHref(href).slice(2, -5), href);
}

export function fileNameToRoute(name: string) {
  if (!name || name === "index") return "/";
  return FILE_TO_ROUTE.get(name) ?? `/${name.replace(/-/g, "/")}`;
}

/**
 * 지금 화면의 주소 ("/soop/broadcast").
 * 파일로 여는 빌드(GitHub Pages · 더블클릭)는 주소가 ".../soop-broadcast.html" 이라 usePathname 그대로 쓰면
 * 메뉴의 지금 위치(밑줄 · 하위 메뉴 줄)가 미리 그린 HTML 에만 보였다가 스크립트가 돌면서 사라진다 — 그래서 원래 주소로 바꿔 준다.
 */
export function useRoutePath() {
  const pathname = usePathname() ?? "/";
  if (!FILE_BUILD) return pathname;
  // 브라우저: ".../soop-broadcast.html" → "/soop/broadcast"
  if (pathname.endsWith(".html")) return fileNameToRoute(pathname.split("/").pop()!.replace(/\.html$/, ""));
  // 브라우저: 폴더 주소(".../poongtoday/")는 index.html
  if (pathname.length > 1 && pathname.endsWith("/")) return "/";
  // 미리 그릴 때(빌드)는 원래 주소 그대로 들어온다
  return pathname;
}
