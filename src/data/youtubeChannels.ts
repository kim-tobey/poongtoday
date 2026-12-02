/**
 * 유튜브 채널 랭킹 (/youtube/channel) 더미 데이터.
 * 채널 이름 24곳 · 카테고리 · 수치 규칙은 기획서 프로토타입 v3 의 ytch 그대로, 그 아래는 같은 구조의 결정적 더미.
 * 데이터는 어제까지 수집된다(기획서 안내 문구).
 */
import { YOUTUBE_CATEGORIES } from "./broadcast";
import { hash } from "./rand";

export type ChannelPeriod = "yesterday" | "month" | "lastMonth";

export const CHANNEL_PERIODS: readonly { value: ChannelPeriod; label: string }[] = [
  { value: "yesterday", label: "어제" },
  { value: "month", label: "이번 달" },
  { value: "lastMonth", label: "지난 달" },
];

export interface ChannelRow {
  id: string;
  name: string;
  avatar: string;
  category: string;
  /** 구독자 */
  subscribers: number;
  /** 구독자 증감 (최근 1주) */
  growth: number;
  /** 조회수 (기간) */
  views: number;
  /** 후원 (원, 기간) */
  gifts: number;
}

export interface ChannelRanking {
  categories: string[];
  byPeriod: Record<ChannelPeriod, ChannelRow[]>;
}

const NAMES = ["카광", "YM상사 A팀", "도파민레이블", "레전드레이블", "HM크루[혁민]", "SM상사[화토]", "XM상사", "뮤직룸", "서울산책", "주말부엌", "지구한바퀴", "소리정원", "책읽는밤", "데일리랩", "플레이로그", "모닝커피", "별헤는밤", "코딩하는밤", "여행자의노트", "피아노살롱", "요리하는오후", "러닝메이트", "게임창고", "그림일기"];
const EXTRA_A = ["오늘", "우리", "작은", "느린", "반짝", "초록", "파란", "따뜻한", "주말", "새벽"];
const EXTRA_B = ["기록", "상자", "부엌", "여행", "음악실", "게임방", "산책", "공방"];
const CATS = YOUTUBE_CATEGORIES.slice(1);
const TOTAL = 60;

const SCALE: Record<ChannelPeriod, number> = { yesterday: 1 / 30, month: 1, lastMonth: 1.08 };

export async function getChannelRanking(): Promise<ChannelRanking> {
  const base = Array.from({ length: TOTAL }, (_, i) => {
    const r = (s: number) => hash(i + 900, s);
    return {
      id: `yc${i + 1}`,
      name: i < NAMES.length ? NAMES[i] : `${EXTRA_A[i % EXTRA_A.length]}${EXTRA_B[Math.floor(i / EXTRA_A.length) % EXTRA_B.length]}`,
      avatar: `/images/wind-${((i * 3 + 3) % 20) + 1}.jpg`,
      category: CATS[i % CATS.length],
      subscribers: Math.round(1850000 * Math.pow(0.88, i) * (0.8 + r(1) * 0.4)),
      views: Math.round(42000000 * Math.pow(0.86, i) * (0.8 + r(2) * 0.4)),
      gifts: Math.round(18400000 * Math.pow(0.84, i) * (0.85 + r(3) * 0.3)),
      growth: Math.round((r(4) * 9000 - 1500) * Math.pow(0.95, i)),
    };
  });
  const byPeriod = Object.fromEntries(
    CHANNEL_PERIODS.map(({ value: p }, pi) => [
      p,
      base.map((c, i) => {
        const j = p === "month" ? 1 : 0.8 + hash(i, 950 + pi) * 0.4;
        return {
          ...c,
          views: Math.round(c.views * SCALE[p] * j),
          gifts: Math.round((c.gifts * SCALE[p] * j) / 100) * 100,
          growth: p === "month" ? c.growth : Math.round(c.growth * (0.7 + hash(i, 960 + pi) * 0.6)),
        };
      }),
    ]),
  ) as Record<ChannelPeriod, ChannelRow[]>;
  return { categories: YOUTUBE_CATEGORIES, byPeriod };
}
