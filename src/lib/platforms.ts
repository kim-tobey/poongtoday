/**
 * 데이터 화면을 가진 플랫폼(SOOP · 유튜브 · 치지직)의 이름 · 단위 · 주소.
 * 통계 · 라이브(방송) 랭킹 · 후원자(큰손) 랭킹 화면은 같은 컴포넌트를 쓰고, 플랫폼마다 다른 글자만 여기서 바꾼다.
 * (기획서 프로토타입 v3 의 PL 표 내용 기준)
 */

export type DataPlatform = "soop" | "youtube" | "chzzk";

export interface PlatformMeta {
  key: DataPlatform;
  /** 화면에 쓰는 이름 */
  name: string;
  /** 후원 이름 (별풍선 · 후원 · 치즈) */
  gift: string;
  /** 후원 단위 (개 · 원 · 치즈) */
  unit: string;
  /** 방송 주체를 부르는 말 (방송인 · 채널) */
  channelLabel: string;
  /** 후원자를 부르는 말 (큰손 · 후원자) */
  donorLabel: string;
  /** 방송 수를 부르는 말 (방송 수 · 라이브 수) */
  broadcastLabel: string;
  /** 시청자 지표 이름 (시청자 · 동시 시청자) */
  viewerLabel: string;
  statsTitle: string;
  liveTitle: string;
  donorTitle: string;
  /** 방송인 · 채널 상세 (예시 주소) */
  detailHref: string;
  href: { stats: string; live: string; donor: string };
}

export const PLATFORM_META: Record<DataPlatform, PlatformMeta> = {
  soop: {
    key: "soop",
    name: "SOOP",
    gift: "별풍선",
    unit: "개",
    channelLabel: "방송인",
    donorLabel: "큰손",
    broadcastLabel: "방송 수",
    viewerLabel: "시청자",
    statsTitle: "SOOP 통계",
    liveTitle: "SOOP 방송 랭킹",
    donorTitle: "SOOP 큰손 랭킹",
    detailHref: "/streamer/s16",
    href: { stats: "/soop/data", live: "/soop/broadcast", donor: "/soop/donor" },
  },
  youtube: {
    key: "youtube",
    name: "유튜브",
    gift: "후원",
    unit: "원",
    channelLabel: "채널",
    donorLabel: "후원자",
    broadcastLabel: "라이브 수",
    viewerLabel: "동시 시청자",
    statsTitle: "유튜브 통계",
    liveTitle: "유튜브 라이브 랭킹",
    donorTitle: "유튜브 후원자 랭킹",
    detailHref: "/ch/y1",
    href: { stats: "/youtube/stats", live: "/youtube/live", donor: "/youtube/donor" },
  },
  chzzk: {
    key: "chzzk",
    name: "치지직",
    gift: "치즈",
    unit: "치즈",
    channelLabel: "채널",
    donorLabel: "후원자",
    broadcastLabel: "라이브 수",
    viewerLabel: "시청자",
    statsTitle: "치지직 통계",
    liveTitle: "치지직 라이브 랭킹",
    donorTitle: "치지직 후원자 랭킹",
    detailHref: "/ch/y1",
    href: { stats: "/chzzk/stats", live: "/chzzk/live", donor: "/chzzk/donor" },
  },
};

/** 유튜브 · 치지직 화면 위의 작은 하위 탭 (서로 오가기) */
export function platformSubNav(platform: Exclude<DataPlatform, "soop">) {
  const m = PLATFORM_META[platform];
  const items = [
    { key: "stats", label: "통계", href: m.href.stats },
    { key: "live", label: "라이브 랭킹", href: m.href.live },
    { key: "donor", label: "후원자 랭킹", href: m.href.donor },
  ];
  if (platform === "youtube") items.push({ key: "channel", label: "채널 랭킹", href: "/youtube/channel" });
  return items;
}
