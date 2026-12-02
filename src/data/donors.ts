import type { DataPlatform } from "@/lib/platforms";
import { CHZZK_CATEGORIES, SOOP_CATEGORIES, YOUTUBE_CATEGORIES } from "./broadcast";
import { hash } from "./rand";
import type { Period } from "./types";

/** 큰손(후원자) 랭킹 한 줄 (기간별 집계값) — SOOP · 유튜브 · 치지직 공통 */
export interface DonorRow {
  id: string;
  name: string;
  category: string;
  /** 프로필 사진이 없으면 undefined (아이콘으로 대체) */
  avatar?: string;
  /** 총 후원 (SOOP 별풍선 개 · 유튜브 원 · 치지직 치즈) */
  gifts: number;
  /** 후원 횟수 */
  count: number;
  /** 후원한 방송 수 */
  streams: number;
  /** 가장 많이 후원한 방송인 · 채널 */
  topBj: { name: string; avatar?: string; live: boolean };
  /** 후원자가 공개 범위를 제한함 → 이름 · 상세 링크를 숨긴다 */
  private?: boolean;
}

export interface DonorRanking {
  platform: DataPlatform;
  categories: string[];
  byPeriod: Record<Period, DonorRow[]>;
}

// [닉네임, 총 선물 개수(이번 달), 선물 횟수, 선물한 방송 수, 최다 선물 BJ, 사진 유무] — 디자인 시안 그대로
type Seed = [string, number, number, number, string, 0 | 1];

const SOOP_SEED: Seed[] = [
  ["셀럽♡아왕츄", 4449354, 335, 26, "커맨더지코", 1], ["앙여", 3896146, 504, 21, "커맨더지코", 0], ["꿀벙.", 2174390, 263, 33, "[JS]박파니", 0],
  ["알수없", 1713773, 566, 4, "박세라", 1], ["서울클럽브리", 1477163, 143, 8, "박가린님[♥]", 0], ["앙-여", 1470999, 179, 18, "커맨더지코", 0],
  ["포카온수위트", 1260044, 123, 3, "커맨더지코", 1], ["[天]바람민민", 1258716, 493, 22, "[BJ]케이", 1], ["쥐빠라라", 1173953, 136, 20, "찬해", 0],
  ["ㅗ법규형ㅗ", 972705, 207, 22, "커맨더지코", 1], ["냥이강쥐조아", 966197, 275, 18, "[FantaJ]지유", 1], ["R-I-P", 945223, 82, 10, "커맨더지코", 0],
  ["지나보니귀인", 935038, 152, 18, "[FantaJ]지유", 1], ["베베살인마", 867973, 340, 17, "박가린님[♥]", 1], ["링리노", 860517, 245, 9, "커맨더지코", 1],
  ["코블러스", 828400, 214, 32, "[JS]박파니", 1], ["Loro_piana", 821979, 322, 11, "[M]메이", 1], ["J지휘자J", 809930, 49, 8, "임쥬아님♥", 1],
  ["실버요이", 789556, 5344, 83, "지훈동", 1], ["이시카와유이", 786566, 407, 30, "[FantaJ]지유", 1], ["범죄자홍커져", 781646, 431, 7, "[FantaJ]지유", 1],
  ["BCIGAR", 757175, 139, 15, "댄동단장태우", 0], ["윤수CCTV중", 740506, 481, 42, "[JS]박파니", 1], ["[치]로도", 713484, 66, 3, "[BJ]케이", 1],
  ["옐도리", 686980, 134, 3, "커맨더지코", 1], ["양치기물소", 664566, 194, 17, "커맨더지코", 1], ["ritual", 661378, 222, 17, "#소유", 1],
  ["뚱띵이.", 648122, 247, 44, "[BJ]케이", 1], ["아바타사랑꾼", 635372, 37, 2, "[BJ]케이", 1], ["J___.", 618077, 236, 15, "[BJ]케이", 1],
  ["호랑이는어흥", 609098, 86, 7, "[BJ]케이", 1], ["라빈♡명꿍", 604803, 154, 15, "[G]지혜♥", 1], ["빈_잉여", 600000, 2, 1, "커맨더지코", 0],
  ["retun", 591462, 1627, 35, "S2라봉", 0], ["야미이", 586238, 232, 7, "링글_", 1], ["핑크공디채안", 583659, 148, 16, "[JS]박파니", 1],
  ["고요한하루◎", 577599, 288, 5, "커맨더지코", 1], ["트러블메이커", 570000, 7, 1, "커맨더지코", 0], ["only이빈", 549988, 9, 2, "커맨더지코", 0],
  ["zozo20", 547930, 457, 38, "[FantaJ]지유", 0], ["정왕동응삼이", 541818, 64, 11, "[BJ]케이", 1], ["흑우개미", 537267, 1846, 10, "타요~", 1],
];

const SOOP_LIVE_BJ = ["찬해", "타요~"];
const SOOP_BJ_LIST = ["커맨더지코", "[JS]박파니", "박세라", "박가린님[♥]", "[BJ]케이", "찬해", "[FantaJ]지유", "[M]메이", "임쥬아님♥", "지훈동", "댄동단장태우", "#소유", "[G]지혜♥", "S2라봉", "링글_", "타요~"];

const soopCatOf = (i: number) => (i % 9 === 4 ? "음악/댄스" : i % 11 === 7 ? "종합게임" : i % 13 === 5 ? "먹방/쿡방" : "토크/캠방");

const TOTAL_ROWS = 150;

const NAME_A = ["별사냥꾼", "풍선부자", "밤하늘", "큰손", "달빛", "골드", "회장님", "사장님", "열혈", "고래", "무지개", "은하수", "황금", "의리", "든든", "명예", "푸른", "행운", "천사", "왕국"];
const NAME_B = ["", "1004", "♡", "_", "^^", "777", ".", "ㅋ"];

function buildSoopSeed(): Seed[] {
  const out = [...SOOP_SEED];
  let gifts = SOOP_SEED[SOOP_SEED.length - 1][1];
  for (let i = SOOP_SEED.length; i < TOTAL_ROWS; i++) {
    gifts = Math.round(gifts * (0.968 + hash(i, 2) * 0.028));
    const name = NAME_A[i % NAME_A.length] + NAME_B[Math.floor(i / NAME_A.length) % NAME_B.length];
    const count = Math.max(1, Math.round(Math.pow(hash(i, 3), 2) * 600));
    const streams = Math.max(1, Math.round(hash(i, 4) * 40));
    const bj = SOOP_BJ_LIST[Math.floor(hash(i, 6) * SOOP_BJ_LIST.length)];
    out.push([name, gifts, count, streams, bj, hash(i, 7) > 0.3 ? 1 : 0]);
  }
  return out;
}

/* ── 유튜브 · 치지직: 기획서 ytdonors · czdonors 규칙(닉네임 = 앞말 + 뒷말, 7번째 · 5번째 비공개) ── */

const GEN = {
  youtube: {
    a: ["슈퍼", "응원", "새벽", "구독", "포근", "반짝"],
    b: ["팬", "러버", "요정", "파도", "나무"],
    top: 5400000,
    priv: [6, 23, 41],
    channels: ["카광", "YM상사 A팀", "도파민레이블", "레전드레이블", "HM크루[혁민]", "SM상사[화토]", "XM상사", "뮤직룸", "서울산책", "주말부엌", "지구한바퀴", "소리정원"],
    liveUntil: 8,
    cats: YOUTUBE_CATEGORIES,
    salt: 51,
  },
  chzzk: {
    a: ["치즈", "노을", "새벽", "바람", "구슬", "초원"],
    b: ["팬", "지기", "러버", "대장", "요정"],
    top: 1250000,
    priv: [4, 19, 36],
    channels: ["초록구름", "모카게임", "밤의도서관", "치즈냥", "라온플레이", "오후네시", "미도리", "코코랜드", "우주산책", "달의정원", "하늘캠프", "오로라TV"],
    liveUntil: 10,
    cats: CHZZK_CATEGORIES,
    salt: 67,
  },
} as const;

const GEN_ROWS = 100;

function buildGen(platform: "youtube" | "chzzk"): { seed: Seed[]; priv: Set<number>; live: string[]; channels: readonly string[]; cats: readonly string[] } {
  const g = GEN[platform];
  const seed: Seed[] = [];
  for (let i = 0; i < GEN_ROWS; i++) {
    const h = (s: number) => hash(i + g.salt * 5, s);
    const name = g.a[i % g.a.length] + g.b[(i * 3) % g.b.length] + (i > 9 ? String(i) : "");
    const gifts = Math.round(g.top * Math.pow(0.94, i) * (0.9 + h(1) * 0.2));
    const count = 4 + Math.floor(h(2) * 60);
    const streams = 1 + Math.floor(h(3) * 7);
    const top = g.channels[Math.floor(h(4) * g.channels.length)];
    seed.push([name, gifts, count, streams, top, h(5) > 0.35 ? 1 : 0]);
  }
  return { seed, priv: new Set(g.priv), live: g.channels.slice(0, g.liveUntil).filter((_, i) => i % 3 !== 2), channels: g.channels, cats: g.cats };
}

const PERIODS: [Period, number][] = [
  ["today", 0.05],
  ["yesterday", 0.055],
  ["month", 1],
  ["lastMonth", 1.1],
];

export async function getDonorRanking(platform: DataPlatform): Promise<DonorRanking> {
  const g =
    platform === "soop"
      ? { seed: buildSoopSeed(), priv: new Set<number>(), live: SOOP_LIVE_BJ, channels: SOOP_BJ_LIST, cats: SOOP_CATEGORIES }
      : buildGen(platform);
  const live = new Set<string>(g.live);
  const img = Object.fromEntries(g.channels.map((n, i) => [n, `/images/wind-${((i * 3) % 20) + 1}.jpg`]));
  const realCats = g.cats.slice(1);
  const catOf = (i: number) => (platform === "soop" ? soopCatOf(i) : realCats[(i * 7 + 3) % realCats.length]);
  const prefix = platform === "soop" ? "soop-d" : `${platform}-d`;

  const byPeriod = Object.fromEntries(
    PERIODS.map(([p, scale], pi) => {
      const month = p === "month";
      const rows: DonorRow[] = g.seed.map((k, i) => {
        const j = month ? 1 : 1 + (hash(i, pi + 3) - 0.5) * 0.8;
        return {
          id: `${prefix}-${i}`,
          name: k[0],
          category: catOf(i),
          avatar: k[5] ? `/images/wind-${((i * 7) % 20) + 1}.jpg` : undefined,
          gifts: Math.round(k[1] * scale * j),
          count: Math.max(1, Math.round(k[2] * (month ? 1 : scale * 3 * j))),
          streams: Math.max(1, Math.round(k[3] * (month ? 1 : 0.2 + hash(i, 5) * 0.2))),
          topBj: { name: k[4], avatar: img[k[4]], live: live.has(k[4]) },
          private: g.priv.has(i) || undefined,
        };
      });
      return [p, rows];
    }),
  ) as Record<Period, DonorRow[]>;
  return { platform, categories: [...g.cats], byPeriod };
}
