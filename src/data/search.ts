/**
 * 검색 대상 목록 — 랭킹 더미 데이터(방송 · 큰손)에서 이름만 모은다.
 * 서버가 없으므로 검색은 화면 안에서 이 목록을 걸러서 한다.
 * 상세 화면은 예시 주소 하나씩만 있으므로 스트리머는 /streamer/s16, 후원자는 /donor/d1 로 간다.
 */

import { getBroadcastRanking } from "./broadcast";
import { getDonorRanking } from "./donors";

export type SearchKind = "streamer" | "donor";

export interface SearchItem {
  key: string;
  kind: SearchKind;
  name: string;
  /** 플랫폼 이름 (SOOP · 유튜브 · 치지직) */
  platform: string;
  /** 보조 줄 (카테고리 · 가장 많이 후원한 스트리머) */
  sub: string;
  avatar?: string;
  live: boolean;
  href: string;
}

/** 추천 검색어 — 더미 데이터에 실제로 있는 이름 */
export const SUGGESTED_KEYWORDS = ["봉준", "커맨더지코", "s시조새s", "라온", "별빛", "셀럽♡아왕츄"];

const PLATFORM_LABEL = { soop: "SOOP", youtube: "유튜브", chzzk: "치지직" } as const;

export async function getSearchIndex(): Promise<SearchItem[]> {
  const out: SearchItem[] = [];
  for (const platform of ["soop", "youtube", "chzzk"] as const) {
    const { byPeriod } = await getBroadcastRanking(platform);
    byPeriod.month.forEach((r) =>
      out.push({
        key: `s-${platform}-${r.id}`,
        kind: "streamer",
        name: r.name,
        platform: PLATFORM_LABEL[platform],
        sub: r.category,
        avatar: r.avatar,
        live: r.live,
        href: "/streamer/s16",
      }),
    );
  }
  const donors = await getDonorRanking("soop");
  donors.byPeriod.month
    .filter((r) => !r.private)
    .forEach((r) =>
      out.push({
        key: `d-soop-${r.id}`,
        kind: "donor",
        name: r.name,
        platform: "SOOP",
        sub: `가장 많이 후원한 스트리머 · ${r.topBj.name}`,
        avatar: r.avatar,
        live: false,
        href: "/donor/d1",
      }),
    );
  return out;
}
