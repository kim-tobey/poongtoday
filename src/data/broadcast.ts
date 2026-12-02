import type { DataPlatform } from "@/lib/platforms";
import { hash } from "./rand";
import type { Period } from "./types";

/** 방송(라이브) 랭킹 한 줄 (기간별 집계값) — SOOP · 유튜브 · 치지직 공통 */
export interface BroadcastRow {
  id: string;
  name: string;
  category: string;
  avatar: string;
  live: boolean;
  /** 후원 총합 (SOOP 별풍선 개 · 유튜브 원 · 치지직 치즈) */
  gifts: number;
  /** 시급 = 후원 / 방송 시간 */
  perHour: number;
  /** 평균 시청자 (명) */
  viewers: number;
  /** 누적 시청자 (명) */
  cumViewers: number;
  /** 방송 시간 (시간) */
  hours: number;
  /** 팔로워 (명) — 치지직 표에서 쓴다 */
  followers: number;
}

export interface BroadcastRanking {
  platform: DataPlatform;
  categories: string[];
  byPeriod: Record<Period, BroadcastRow[]>;
}

export const SOOP_CATEGORIES = ["전체", "토크/캠방", "음악/댄스", "먹방/쿡방", "종합게임", "FC 온라인", "서든어택"];
/** 기획서 catsFor() 의 유튜브 · 치지직 카테고리 */
export const YOUTUBE_CATEGORIES = ["전체", "게임", "음악", "토크", "엑셀 방송", "여행", "요리"];
export const CHZZK_CATEGORIES = ["전체", "게임", "버추얼", "토크", "음악", "스포츠", "먹방"];

// [이름, 카테고리, 후원(이번 달), 시급(미사용), 시청자, 누적 시청자, 방송 시간(h), LIVE]
type Seed = [string, string, number, number, number, number, number, boolean];

// SOOP — 디자인 시안 그대로
const SOOP_SEED: Seed[] = [
  ["커맨더지코", "토크/캠방", 21080436, 213048, 2997, 693710, 98, false],
  ["[BJ]케이", "토크/캠방", 13451201, 132406, 12984, 1705100, 101, false],
  ["[JS]박파니", "토크/캠방", 9855655, 72532, 8782, 1520063, 135, false],
  ["[FantaJ]지유", "토크/캠방", 9303815, 151571, 2880, 570382, 61, false],
  ["박가린님[♥]", "토크/캠방", 5969648, 60339, 2086, 368271, 98, false],
  ["킹기훈", "먹방/쿡방", 5228994, 73249, 1114, 188056, 71, false],
  ["남순", "토크/캠방", 4055718, 42829, 33339, 2420206, 94, false],
  ["『도아』", "토크/캠방", 3888497, 72110, 13079, 1115014, 53, false],
  ["박진우[JINU]", "토크/캠방", 3515770, 33686, 10722, 1299114, 104, false],
  ["s시조새s", "토크/캠방", 2851125, 23475, 12889, 1571265, 121, false],
  ["[M]메이", "음악/댄스", 2330083, 22623, 513, 188604, 102, false],
  ["박씨리", "토크/캠방", 2142447, 23918, 942, 350546, 89, false],
  ["미오쨩ㅋㅋ", "토크/캠방", 1968598, 30371, 3577, 658645, 64, false],
  ["송화양", "토크/캠방", 1483827, 13861, 969, 263496, 107, false],
  ["이은♥", "토크/캠방", 1309201, 12481, 423, 115766, 104, false],
  ["애지니♡", "토크/캠방", 1184749, 13133, 346, 78506, 90, false],
  ["#소유", "토크/캠방", 1146841, 8975, 110, 49192, 127, false],
  ["♡혜밍", "토크/캠방", 1037935, 8715, 890, 293341, 119, false],
  ["송채연", "토크/캠방", 969337, 10740, 196, 81162, 90, false],
  ["댄동단장태우", "음악/댄스", 951655, 18252, 613, 122214, 52, false],
  ["진혁", "메이플스토리 월드", 907470, 4182, 3107, 674623, 217, true],
  ["김영란", "서든어택", 901532, 17294, 101, 4555, 52, false],
  ["타요~", "종합게임", 890248, 5455, 13312, 1642393, 163, true],
  ["한경", "토크/캠방", 877326, 16252, 7514, 1005947, 53, false],
  ["최군형", "토크/캠방", 821487, 5062, 4410, 1075974, 162, false],
  ["임유아님♥", "토크/캠방", 795682, 14678, 716, 69906, 54, false],
  ["욱하는형", "토크/캠방", 732925, 8512, 723, 147105, 86, false],
  ["멍구*", "토크/캠방", 721918, 4105, 50, 11717, 175, false],
  ["붓청이", "토크/캠방", 715737, 5596, 217, 82067, 127, false],
  ["오션.", "토크/캠방", 689190, 5763, 13566, 155833, 119, false],
  ["인지연JIYEON", "토크/캠방", 661698, 7419, 3166, 370796, 89, false],
  ["화린짱", "토크/캠방", 648696, 5554, 723, 72548, 116, false],
  ["봉준", "FC 온라인", 643917, 3231, 79276, 8673997, 199, true],
];

const TOTAL_ROWS = 150;

const NAME_A = ["하늘", "별빛", "도토리", "유나", "민트", "초코", "라온", "새벽", "바다", "모모", "루나", "지니", "해솔", "다온", "소이", "하린", "서아", "윤슬", "나래", "가온"];
const NAME_B = ["", "♥", "님", "_", "TV", "쨩", "♡", "s"];
const EXTRA_CATS = ["토크/캠방", "토크/캠방", "토크/캠방", "음악/댄스", "먹방/쿡방", "종합게임", "FC 온라인", "서든어택"];

/** 시안의 33명 아래로 이어지는 순위를 결정적으로 만든다 (더보기용) */
function buildSoopSeed(): Seed[] {
  const out = [...SOOP_SEED];
  let don = SOOP_SEED[SOOP_SEED.length - 1][2];
  for (let i = SOOP_SEED.length; i < TOTAL_ROWS; i++) {
    don = Math.round(don * (0.965 + hash(i, 2) * 0.03));
    const b = NAME_B[Math.floor(i / NAME_A.length) % NAME_B.length];
    const a = NAME_A[i % NAME_A.length];
    const name = b === "s" ? `s${a}s` : `${a}${b}`;
    const cat = EXTRA_CATS[Math.floor(hash(i, 3) * EXTRA_CATS.length)];
    const hours = 40 + Math.round(hash(i, 4) * 150);
    const viewers = Math.round(80 + Math.pow(hash(i, 5), 3) * 9000);
    const cum = Math.round(viewers * (40 + hash(i, 6) * 160));
    out.push([name, cat, don, 0, viewers, cum, hours, hash(i, 7) > 0.88]);
  }
  return out;
}

/* ── 유튜브 · 치지직: 기획서 채널 이름(24곳) + 같은 구조의 결정적 더미 ── */

const YT_NAMES = ["카광", "YM상사 A팀", "도파민레이블", "레전드레이블", "HM크루[혁민]", "SM상사[화토]", "XM상사", "뮤직룸", "서울산책", "주말부엌", "지구한바퀴", "소리정원", "책읽는밤", "데일리랩", "플레이로그", "모닝커피", "별헤는밤", "코딩하는밤", "여행자의노트", "피아노살롱", "요리하는오후", "러닝메이트", "게임창고", "그림일기"];
const CZ_NAMES = ["초록구름", "모카게임", "밤의도서관", "치즈냥", "라온플레이", "오후네시", "미도리", "코코랜드", "우주산책", "달의정원", "하늘캠프", "오로라TV", "말랑스튜디오", "해든", "콩나물게임", "새싹방송", "나비의정원", "파도소리", "단풍길", "노을커피", "북극곰방", "용감한토끼", "꿈꾸는고래", "솜사탕"];

const GEN = {
  youtube: { names: YT_NAMES, cats: YOUTUBE_CATEGORIES.slice(1), top: 184000000, viewers: 3464, liveUntil: 14, salt: 21, followers: 1850000 },
  chzzk: { names: CZ_NAMES, cats: CHZZK_CATEGORIES.slice(1), top: 7600000, viewers: 12840, liveUntil: 16, salt: 37, followers: 920000 },
} as const;

const GEN_ROWS = 90;

function buildGenSeed(platform: "youtube" | "chzzk"): { seed: Seed[]; followers: number[] } {
  const g = GEN[platform];
  const seed: Seed[] = [];
  const followers: number[] = [];
  for (let i = 0; i < GEN_ROWS; i++) {
    const h = (s: number) => hash(i + g.salt * 7, s);
    const name =
      i < g.names.length
        ? g.names[i]
        : `${NAME_A[(i * 3 + g.salt) % NAME_A.length]}${["TV", "채널", "로그", "튜브", "", "랩"][Math.floor(i / NAME_A.length) % 6]}`;
    const gifts = Math.round(g.top * Math.pow(0.9, i) * (0.85 + h(1) * 0.3));
    const viewers = Math.max(20, Math.round(g.viewers * Math.pow(0.86, i * 0.8) * (0.8 + h(2) * 0.4)));
    const hours = 30 + Math.round(h(3) * 140);
    const cum = Math.round(viewers * (40 + h(4) * 160));
    seed.push([name, g.cats[i % g.cats.length], gifts, 0, viewers, cum, hours, i < g.liveUntil ? i % 4 !== 3 : h(5) > 0.85]);
    followers.push(Math.round(g.followers * Math.pow(0.88, i * 0.9) * (0.8 + h(6) * 0.4)));
  }
  return { seed, followers };
}

const PERIODS: [Period, number][] = [
  ["today", 0.042],
  ["yesterday", 0.047],
  ["month", 1],
  ["lastMonth", 1.14],
];

function forPeriod(platform: DataPlatform, seed: Seed[], followers: number[], period: Period, pi: number, scale: number): BroadcastRow[] {
  const month = period === "month";
  const prefix = platform === "soop" ? "soop-b" : `${platform}-b`;
  return seed.map((b, i) => {
    const j = month ? 1 : 1 + (hash(i, pi + 1) - 0.5) * 0.7;
    const hours =
      period === "today" || period === "yesterday"
        ? Math.max(1, Math.round((b[6] / 30) * j))
        : Math.round(b[6] * (period === "lastMonth" ? 1.08 : 1));
    const gifts = Math.round(b[2] * scale * j);
    return {
      id: `${prefix}-${i}`,
      name: b[0],
      category: b[1],
      avatar: `/images/wind-${((i + (platform === "soop" ? 0 : platform === "youtube" ? 3 : 7)) % 20) + 1}.jpg`,
      live: b[7],
      gifts,
      perHour: Math.round(gifts / hours),
      viewers: Math.round(b[4] * (month ? 1 : 0.7 + hash(i, 9) * 0.6)),
      cumViewers: Math.round(b[5] * scale * j),
      hours,
      followers: followers[i] ?? Math.round(b[5] / 12),
    };
  });
}

export async function getBroadcastRanking(platform: DataPlatform): Promise<BroadcastRanking> {
  const { seed, followers } = platform === "soop" ? { seed: buildSoopSeed(), followers: [] } : buildGenSeed(platform);
  const byPeriod = Object.fromEntries(
    PERIODS.map(([p, scale], pi) => [p, forPeriod(platform, seed, followers, p, pi, scale)]),
  ) as Record<Period, BroadcastRow[]>;
  const categories = platform === "soop" ? SOOP_CATEGORIES : platform === "youtube" ? YOUTUBE_CATEGORIES : CHZZK_CATEGORIES;
  return { platform, categories, byPeriod };
}
