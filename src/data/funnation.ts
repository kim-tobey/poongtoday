/**
 * 펀네이션 데이터 (/funnation/crew · /funnation/personal · /funnation/donor) 더미.
 * 이름 · 팔로워 · 방송 중 5건은 기획서 프로토타입 v3(16 · 18차, 2026.11.30 수집본) 그대로,
 * 후원 · 시청자 같은 수치는 기획서와 같은 규칙의 결정적 가상값이다.
 */
import { hash, hashKey, type HistoryView } from "./rand";

/** 기획서 17차: 오늘 · 어제 · 이번 달 · 지난 달 · 월별 보기(달 고르기) */
export type FunPeriod = "day" | "yday" | "month" | "lmonth" | "pick";
/** 미리 만들어 두는 고정 기간 (월별 보기는 byMonth) */
export type FunFixedPeriod = Exclude<FunPeriod, "pick">;

export const FUN_PERIODS: readonly { value: FunPeriod; label: string }[] = [
  { value: "day", label: "오늘" },
  { value: "yday", label: "어제" },
  { value: "month", label: "이번 달" },
  { value: "lmonth", label: "지난 달" },
  { value: "pick", label: "월별 보기" },
];

/** 기간 배율 (기획서: 오늘 1 · 어제 0.92 · 이번 달 14 · 지난 달 15.6) */
export const FUN_FACTOR: Record<FunFixedPeriod, number> = { day: 1, yday: 0.92, month: 14, lmonth: 15.6 };

/** 히스토리 단위 (기획서 17차: 일별 · 월별 · 연별) */
export const FUN_HISTORY_VIEWS: readonly HistoryView[] = ["day", "month", "year"];

/** 월별 보기: 몇 달 전(0 = 이번 달)까지 미리 만들지 — 히스토리 월별과 같은 6개월 */
const PICK_MONTHS = 6;

/** 기간별 행 + 월별 보기 행을 한 번에 만든다 (월별 보기 0 = 이번 달, 1 = 지난 달) */
function periodSet<T>(make: (f: number, salt: string) => T[]) {
  const byPeriod = Object.fromEntries(
    (Object.keys(FUN_FACTOR) as FunFixedPeriod[]).map((k) => [k, make(FUN_FACTOR[k], k)]),
  ) as Record<FunFixedPeriod, T[]>;
  const byMonth = Array.from({ length: PICK_MONTHS }, (_, off) =>
    off === 0 ? byPeriod.month : off === 1 ? byPeriod.lmonth : make(15.6 * (1 - off * 0.03), `m${off}`),
  );
  return { byPeriod, byMonth };
}

/** 랭킹 탭에서 고른 기간의 행 */
export function rowsFor<T>(set: { byPeriod: Record<FunFixedPeriod, T[]>; byMonth: T[][] }, period: FunPeriod, pickOff: number) {
  return period === "pick" ? (set.byMonth[pickOff] ?? set.byMonth[0]) : set.byPeriod[period];
}

export const FUN_STAMP = "펀네이션 공개 데이터 · 2026.11.30 수집";
export const FUN_NOTE = "통계는 펀네이션 공개 데이터를 집계한 것으로 공식 수치와 다를 수 있어요.";

/* ───────── 크루 ───────── */

export interface CrewRow {
  id: string;
  name: string;
  avatar: string;
  /** 송출 플랫폼 (SOOP · YouTube) */
  platforms: string;
  tag: "엑셀" | "토크";
  live: boolean;
  /** 지금 방송 제목 (실시간) */
  title: string;
  /** 후원 (원) */
  gifts: number;
  /** 최고 시청자 */
  maxViewers: number;
  /** 현재 시청자 (실시간) */
  viewers: number;
  /** 방송 수 */
  broadcasts: number;
  /** 방송 시간 (분) */
  minutes: number;
}

/** 기획서 엑셀(크루) 목록: [이름, 이번 달 후원] */
const EXCEL: [string, string][] = [
  ["YM상사", "13억 5744만"], ["이노레이블", "10억 2710만"], ["라인업컴퍼니", "10억 463만"], ["더케이/쇼케이", "9억 4650만"], ["SM상사", "8억 9888만"],
  ["정선컴퍼니", "8억 175만"], ["판타지유", "7억 7766만"], ["광우상사/광우사관학교", "6억 7995만"], ["엠비크루", "6억 873만"], ["문에이", "5억 8271만"],
  ["771", "5억 736만"], ["노바레이블", "4억 8882만"], ["에비뉴에이치", "4억 7600만"], ["GO기릿", "4억 888만"], ["수니그룹", "3억 6317만"],
  ["삭컴퍼니", "3억 5079만"], ["HM크루", "3억 4192만"], ["퀸즈레이블", "3억 3146만"], ["더크라운레이블", "3억 2596만"], ["M&M", "3억 2211만"],
  ["팀진우", "3억 1504만"], ["페이스레이블", "3억 406만"], ["홍 홍엔터", "2억 8851만"], ["퀸셀", "2억 8176만"], ["[SoL]써밋오브레전드", "2억 7773만"],
  ["[앙엔터] 앙컴퍼니&앙스티보이즈", "2억 7344만"], ["kp컴퍼니", "2억 5513만"], ["더아이콘레이블", "2억 5499만"], ["도파민 레이블", "2억 5180만"], ["엑스레이블_엣지대표", "2억 4316만"],
];

const TITLES = ["시즌7 11화 직급전", "조기퇴근데이 본방", "뉴멤버 오디션 3차", "엽전쟁탈전 결승", "수다 토크 타임", "신입 환영 라이브", "월말 정산 방송", "팀 대항전 3라운드"];

/** "13억 5744만" → 1357440000 */
function krToWon(s: string) {
  const m = s.match(/(?:(\d+)억)?\s*(?:(\d+)만)?/);
  return (Number(m?.[1] ?? 0) * 1e8) + Number(m?.[2] ?? 0) * 1e4;
}

export const EXCEL_TEAMS = EXCEL.map(([name, won], i) => ({
  id: `x${i + 1}`,
  name,
  won: krToWon(won),
  platforms: i % 3 === 2 ? "YouTube" : i % 3 === 1 ? "SOOP" : "SOOP · YouTube",
  avatar: `/images/wind-${((i * 3 + 5) % 20) + 1}.jpg`,
}));

/** 기획서 funRows(): 같은 크루는 늘 같은 값. f = 기간 배율 */
function crewRows(f: number, live: boolean, salt: string): CrewRow[] {
  const rows = EXCEL_TEAMS.map((x, i) => {
    const r = (s: number) => hash(i + 300, s);
    const j = 0.9 + hashKey(x.id + salt) * 0.2;
    const maxBase = Math.max(18, Math.round(845 * Math.pow(0.86, i) * (0.85 + r(1) * 0.3)));
    const minutes = Math.max(35, Math.round((1240 - i * 31) * (0.8 + r(2) * 0.35) * (live ? 0.22 : f >= 14 ? 12 : f >= 6 ? 5 : 1)));
    const viewers = Math.max(9, Math.round(maxBase * (0.35 + r(3) * 0.45)));
    return {
      id: x.id,
      name: x.name,
      avatar: x.avatar,
      platforms: x.platforms,
      tag: i % 4 === 3 ? ("토크" as const) : ("엑셀" as const),
      live: i < 14 && i % 5 !== 3,
      title: `${x.name.split("/")[0]} ${TITLES[i % TITLES.length]}`,
      gifts: Math.round((x.won / 28) * f * j / 100) * 100,
      maxViewers: Math.round(maxBase * (f >= 14 ? 1.5 : f >= 6 ? 1.2 : 1)),
      viewers,
      broadcasts: Math.max(1, Math.round(minutes / 90)),
      minutes,
    };
  });
  return live ? rows.filter((r) => r.live) : rows;
}

export interface CrewRanking {
  byPeriod: Record<FunFixedPeriod, CrewRow[]>;
  byMonth: CrewRow[][];
  live: CrewRow[];
}

export async function getCrewRanking(): Promise<CrewRanking> {
  return {
    ...periodSet((f, salt) => crewRows(f, false, salt)),
    live: crewRows(0.35, true, "live"),
  };
}

/* ───────── 개인방송 ───────── */

export const FUN_CATEGORIES = ["전체", "엑셀", "음악/댄스", "토크", "ASMR", "버츄얼", "애니/서브컬처", "게임", "먹방", "스포츠", "운동/피트니스", "공부", "IT/개발", "요리", "그림/창작", "반려동물", "아웃도어/여행", "기타"];
const CAT_W = [30, 10, 18, 3, 5, 3, 8, 5, 3, 3, 2, 2, 2, 3, 1, 1, 1];

/** 기획서 개인 크리에이터(분류 p): [이름, 팔로워] */
const PERSONAL: [string, number][] = [
  ["카광", 2298], ["꽉꽉TV", 156], ["유아라", 80], ["해아", 64], ["아무도안볼거같은황춘냥티비", 63], ["형도니", 55], ["N", 48], ["누리", 47], ["청아", 47],
  ["맛좋아연", 42], ["노", 39], ["윤이서", 37], ["YuNu유누", 36], ["꽃부기", 35], ["하", 35], ["Y2양양이", 35], ["전영민", 34], ["LIVE", 33], ["디에르", 31],
  ["슈퍼스타_원이_v", 31], ["이지희", 28], ["조유정", 28], ["선하", 27], ["서랑", 26], ["B", 25], ["유이안", 24], ["이", 23], ["이예또", 23], ["유소다", 23],
  ["서예지", 21], ["도하나", 21], ["YM오은담", 21], ["우쥬", 20], ["차수아", 20], ["김태엽", 0], ["냥수니", 5], ["백사랑", 6],
];

/** 2026.11.30 수집 당시 방송 중이던 개인 크리에이터 (실제 카테고리 · 시청자) */
const PERSONAL_LIVE: Record<string, { title: string; cat: string; v: number }> = {
  김태엽: { title: "별빛단- 너의 김태엽💙", cat: "엑셀", v: 13 },
  냥수니: { title: "라이브 방송", cat: "음악/댄스", v: 2 },
  백사랑: { title: "라이브 방송", cat: "엑셀", v: 0 },
};

export interface PersonalRow {
  id: string;
  name: string;
  avatar: string;
  category: string;
  followers: number;
  live: boolean;
  title: string;
  /** 현재 시청자 (방송 중이 아니면 null) */
  viewers: number | null;
  maxViewers: number;
  /** 후원 (원) */
  gifts: number;
}

function pickCat(r: number) {
  let t = r * CAT_W.reduce((a, b) => a + b, 0);
  for (let i = 0; i < CAT_W.length; i++) {
    t -= CAT_W[i];
    if (t < 0) return FUN_CATEGORIES[i + 1];
  }
  return "기타";
}

const CREATORS = PERSONAL.map(([name, fol], i) => {
  const r = (s: number) => hash(i + 500, s);
  const lv = PERSONAL_LIVE[name];
  return {
    id: `fn${i + 1}`,
    name,
    fol,
    avatar: `/images/wind-${((i * 7 + 2) % 20) + 1}.jpg`,
    live: Boolean(lv),
    title: lv?.title ?? "",
    cat: lv?.cat ?? pickCat(r(1)),
    dayDon: Math.round((Math.pow(fol + 3, 1.12) * 240 * (0.45 + r(2) * 1.3)) / 100) * 100,
    peak: Math.max(lv?.v ?? 0, Math.round(Math.pow(fol + 3, 0.82) * 0.9 * (0.6 + r(3)))),
    cur: lv ? lv.v : null,
  };
});

function personalRows(f: number, salt: string, liveOnly: boolean): PersonalRow[] {
  return CREATORS.filter((c) => !liveOnly || c.live).map((c) => {
    const j = 0.85 + hashKey(c.id + salt) * 0.3;
    return {
      id: c.id,
      name: c.name,
      avatar: c.avatar,
      category: c.cat,
      followers: c.fol,
      live: c.live,
      title: c.title,
      viewers: c.cur,
      maxViewers: Math.max(c.cur ?? 0, Math.round(c.peak * (f >= 14 ? 1.5 : f >= 6 ? 1.25 : 1) * j)),
      gifts: Math.round((c.dayDon * f * j) / 100) * 100,
    };
  });
}

export interface PersonalRanking {
  byPeriod: Record<FunFixedPeriod, PersonalRow[]>;
  byMonth: PersonalRow[][];
  live: PersonalRow[];
  total: number;
}

export async function getPersonalRanking(): Promise<PersonalRanking> {
  return {
    ...periodSet((f, salt) => personalRows(f, salt, false)),
    live: personalRows(0.35, "live", true),
    total: CREATORS.length,
  };
}

/* ───────── 큰손 (후원자) ───────── */

export interface FunDonorRow {
  id: string;
  name: string;
  avatar?: string;
  /** 후원 금액 (원) */
  gifts: number;
  count: number;
  /** 1회 최대 후원 (원) */
  max: number;
  /** 닉네임 비공개 → 이름 · 상세 링크 숨김 */
  private: boolean;
  /** 금액 비공개 */
  hideAmount: boolean;
  /** 최다 후원 대상 */
  target: { name: string; kind: "크루" | "개인" };
}

const ADJ = ["달콤", "맑은", "씩씩", "수줍은", "용감한", "다정한", "느린", "빛나는", "귀여운", "조용한", "깜찍한", "든든한"];
const NOUN = ["감자", "고양이", "레몬", "마카롱", "바람", "소금", "우산", "제비", "참새", "코알라", "튤립", "해바라기", "호박", "복숭아"];

function buildDonors() {
  const byFol = [...CREATORS].sort((a, b) => b.fol - a.fol);
  const seen = new Set<string>();
  const out: { id: string; name: string; total: number; cnt: number; max: number; priv: boolean; hide: boolean; target: FunDonorRow["target"]; photo: boolean }[] = [];
  for (let i = 0; out.length < 56 && i < 2000; i++) {
    const name = ADJ[i % 12] + NOUN[(i * 5 + Math.floor(i / 12)) % 14];
    if (seen.has(name)) continue;
    seen.add(name);
    const k = out.length;
    const r = (s: number) => hash(k + 700, s);
    const total = Math.round((1150000 * Math.pow(0.94, k) * (0.9 + r(1) * 0.2)) / 100) * 100;
    const target: FunDonorRow["target"] =
      k % 3 === 0
        ? { name: EXCEL_TEAMS[Math.floor(r(2) * 12)].name, kind: "크루" }
        : { name: byFol[Math.floor(r(3) * Math.min(14, byFol.length))].name, kind: "개인" };
    out.push({
      id: `dfn${k + 1}`,
      name,
      total,
      cnt: 3 + Math.floor(r(4) * 40),
      max: Math.round(total * (0.12 + Math.floor(r(5) * 20) / 100)),
      priv: [3, 9, 20].includes(k),
      hide: [5, 14, 30].includes(k),
      target,
      photo: r(6) > 0.4,
    });
  }
  return out;
}

const DONORS = buildDonors();

function donorRows(f: number, salt: string): FunDonorRow[] {
  return DONORS.map((d, i) => {
    const j = 0.85 + hashKey(d.id + salt) * 0.3;
    return {
      id: d.id,
      name: d.name,
      avatar: d.photo ? `/images/wind-${((i * 11 + 4) % 20) + 1}.jpg` : undefined,
      gifts: Math.round((d.total * f * j) / 100) * 100,
      count: Math.max(1, Math.round(d.cnt * Math.sqrt(f))),
      max: Math.round(d.max * Math.sqrt(f)),
      private: d.priv,
      hideAmount: d.hide,
      target: d.target,
    };
  });
}

export interface FunDonorRanking {
  byPeriod: Record<FunFixedPeriod, FunDonorRow[]>;
  byMonth: FunDonorRow[][];
}

export async function getFunDonorRanking(): Promise<FunDonorRanking> {
  return periodSet((f, salt) => donorRows(f, salt));
}
