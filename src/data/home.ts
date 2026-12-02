/**
 * 홈(/) · 추천 라이브(/live) 더미 데이터 — 개편 기획서 프로토타입 v3 의 항목 · 숫자를 옮겼다.
 * 서버가 없으므로 모두 고정값이며, 실제 API가 생기면 getHomeData() 안쪽만 바꾸면 된다.
 */

/* ───────── 타입 ───────── */

export type StatKind = "don" | "cum" | "view" | "live";

export interface StatCardData {
  kind: StatKind;
  label: string;
  value: number;
  unit: string;
  /** 증감률(%) */
  delta: number;
  /** 증감 옆 비교 기준 */
  note: string;
}

export interface WindEntry {
  name: string;
  value: number;
  live: boolean;
  avatar: string;
}

/** HOT 라이브 후보 (기획서: 9개 채널 중 10분마다 급증률 상위 3개) */
export interface HotLive {
  name: string;
  platform: "SOOP" | "YouTube" | "치지직" | "펀네이션";
  /** v = 시청자 급증, c = 채팅 급증 */
  kind: "v" | "c";
  /** 기준 급증률(%) — 10분 칸마다 이 값을 흔들어 순위를 다시 매긴다 */
  base: number;
  avatar: string;
}

export type RankPlatform = "soop" | "chzzk" | "funnation" | "panda" | "flex" | "youtube";

export interface RankItem {
  /** 사람 · 미션 · 카테고리 이름 */
  name: string;
  value: number;
  unit: "개" | "명";
  /** 이름 위 작은 라벨 (플랫폼 이름 · 후원자) */
  label: string;
  avatar?: string;
  live?: boolean;
  /** 비공개 후원자 — 이름 대신 "비공개 후원자", 링크 없음 */
  private?: boolean;
}

export type RankBoardKind = "streamer" | "donor";

export interface RankBoard {
  id: string;
  title: string;
  href: string;
  kind: RankBoardKind;
  items: RankItem[];
}

export interface PlatformRanking {
  platform: RankPlatform;
  label: string;
  boards: RankBoard[];
}

export type LivePlatform = "soop" | "funnation";

export interface LiveItem {
  id: string;
  platform: LivePlatform;
  title: string;
  channel: string;
  partner?: boolean;
  viewers: number;
  /** 펀네이션: 만 원 단위 문자열, SOOP: 별풍선 개수 문자열 */
  donation: string;
  elapsed: string;
  chats: number;
  tags: string[];
  thumb: string;
  avatar?: string;
}

export interface LatestPost {
  id: string;
  topic: string;
  title: string;
  comments: number;
  ago: string;
}

export interface PopularPost {
  id: string;
  title: string;
  topic: string;
  ago: string;
  views: number;
  comments: number;
  /** 오른쪽 1:1 썸네일 (sooplive.com 전체 라이브에서 가져온 예시) */
  thumb: string;
}

export interface GiftEvent {
  name: string;
  amount: string;
  avatar: string;
  /** 아바타 링 색: 1 = 밝은 파랑, 2 = 진한 파랑 */
  ring: 1 | 2;
}

export interface HomeData {
  hero: {
    /** 페이지 제목 (화면에는 안 보이고 화면 읽기 프로그램용) */
    title: string;
    hotSearch: string[];
  };
  stats: StatCardData[];
  wind: WindEntry[];
  hot: {
    lastUpdated: string;
    /** 첫 화면의 "다음 갱신까지" 남은 초 */
    secondsLeft: number;
    /** 갱신 주기(초) */
    cycleSeconds: number;
    items: HotLive[];
  };
  ranking: { updatedAt: string; platforms: PlatformRanking[] };
  funnation: LiveItem[];
  soop: LiveItem[];
  latestPosts: LatestPost[];
  popularPosts: PopularPost[];
  gifts: GiftEvent[];
}

/* ───────── 결정적 난수 · 곡선 ───────── */

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
}


/* ───────── 오늘의 지표 ───────── */

const STATS: StatCardData[] = [
  {
    kind: "don",
    label: "오늘의 후원",
    value: 5963462,
    unit: "개",
    delta: 19.5,
    note: "어제 동시간 대비",
  },
  {
    kind: "cum",
    label: "10월 누적 후원",
    value: 334322630,
    unit: "개",
    delta: -4.2,
    note: "지난달 같은 기간 대비",
  },
  {
    kind: "view",
    label: "전체 시청자 수",
    value: 86006,
    unit: "명",
    delta: -23.2,
    note: "어제 동시간 대비",
  },
  {
    kind: "live",
    label: "전체 방송자 수",
    value: 1899,
    unit: "명",
    delta: 5.2,
    note: "어제 동시간 대비",
  },
];

/* ───────── 1시간 풍력 TOP 10 ───────── */

const WIND: [string, number, boolean][] = [
  ["예린♥", 256000, true],
  ["쑤지", 219000, true],
  ["차쯔키", 187600, true],
  ["윤세빈♥", 164200, false],
  ["아프로", 142800, true],
  ["으쒸..", 125000, true],
  ["오유민", 107600, false],
  ["머더", 92400, true],
  ["연초록", 77800, true],
  ["하루비", 63000, false],
];

/* ───────── 오늘의 랭킹 ───────── */

type Row = [name: string, value: number, extra?: string];

const SOOP_DON: Row[] = [
  ["하치_HACHI", 1284520],
  ["리화-ㅅ-", 986340],
  ["설유이♥", 754820],
  ["전석탄", 628150],
  ["초보유정", 512700],
];
const SOOP_VIEW: Row[] = [
  ["전석탄", 24406],
  ["초보유정", 18740],
  ["김민교", 14342],
  ["봉준", 11935],
  ["수피", 9741],
];
/** 이름이 빈 문자열이면 비공개 후원자 */
const SOOP_DONOR: Row[] = [
  ["반짝토끼", 539498],
  ["포근나무", 414263],
  ["상큼구름", 317024],
  ["", 263823],
  ["", 215334],
];

/** 다른 플랫폼에 쓰는 이름 풀 */
const NAME_POOL = [
  "모카게임", "카광", "하루비", "연초록", "예린♥", "쑤지", "차쯔키", "윤세빈♥", "아프로", "오유민",
  "머더", "으쒸..", "공탄이", "범프리카", "뽀현욱", "박진우[JINU]", "s시조새s", "리화-ㅅ-", "수피", "김민교",
];
const DONOR_POOL = ["별빛소년", "냥냥펀치", "한결같이", "루다♥", "설영욱:)", "달빛고래", "초록우산", "바람결", "새벽별", "구름빵"];

const PLATFORMS: { platform: RankPlatform; label: string }[] = [
  { platform: "soop", label: "SOOP" },
  { platform: "chzzk", label: "치지직" },
  { platform: "funnation", label: "펀네이션" },
  { platform: "panda", label: "팬더TV" },
  { platform: "flex", label: "플렉스TV" },
  { platform: "youtube", label: "유튜브" },
];

/** 순서대로 사진 (스트리머) — 기존 홈 이미지 재사용 */
const PHOTO = (i: number) => `/images/wind-${(i % 20) + 1}.jpg`;

function pick<T>(pool: T[], r: () => number, n: number): T[] {
  const copy = [...pool];
  const out: T[] = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(r() * copy.length), 1)[0]);
  return out;
}

/** 큰 수부터 정렬되도록 값을 결정적으로 흔든다 */
function vary(values: number[], r: () => number, factor: number) {
  return values
    .map((v) => Math.max(1, Math.round((v * factor * (0.82 + r() * 0.36)) / 10) * 10))
    .sort((a, b) => b - a);
}

/** "전체 랭킹 보기" 주소 — 치지직 · 유튜브는 각 플랫폼 화면으로 */
function boardLinks(platform: RankPlatform) {
  if (platform === "chzzk" || platform === "youtube") {
    return { live: `/${platform}/live`, donor: `/${platform}/donor` };
  }
  return { live: "/soop/broadcast", donor: "/soop/donor" };
}

function buildBoards(platformIndex: number, label: string, platform: RankPlatform): RankBoard[] {
  const links = boardLinks(platform);
  const generated = platformIndex > 0;
  const r = rng(7919 * (platformIndex + 1));
  const factor = generated ? [1, 0.62, 0.38, 0.21, 0.14, 0.3][platformIndex] : 1;

  const people = (src: Row[], unit: "개" | "명", photoOffset: number): RankItem[] => {
    const names = generated ? pick(NAME_POOL, r, src.length) : src.map((s) => s[0]);
    const values = generated ? vary(src.map((s) => s[1]), r, factor) : src.map((s) => s[1]);
    return src.map((_, i) => ({
      name: names[i],
      value: values[i],
      unit,
      label,
      avatar: PHOTO(photoOffset + i + platformIndex * 3),
      live: (i + platformIndex) % 3 !== 0,
    }));
  };

  const donors: RankItem[] = (() => {
    const names = generated ? pick(DONOR_POOL, r, 3) : SOOP_DONOR.slice(0, 3).map((s) => s[0]);
    const values = generated ? vary(SOOP_DONOR.map((s) => s[1]), r, factor) : SOOP_DONOR.map((s) => s[1]);
    return SOOP_DONOR.map((_, i) => ({
      name: i < 3 ? names[i] : "",
      value: values[i],
      unit: "개" as const,
      label: "후원자",
      private: i >= 3,
    }));
  })();


  return [
    { id: "don", title: "오늘의 후원 랭킹", href: links.live, kind: "streamer", items: people(SOOP_DON, "개", 0) },
    { id: "view", title: "오늘의 시청자수 랭킹", href: links.live, kind: "streamer", items: people(SOOP_VIEW, "명", 5) },
    { id: "donor", title: "오늘의 큰손 랭킹", href: links.donor, kind: "donor", items: donors },
  ];
}

/* ───────── 라이브 ───────── */

type FunRow = [title: string, channel: string, viewers: number, donation: string, elapsed: string, chats: number, cat: "excel" | "talk"];

const FUNNATION: FunRow[] = [
  ["YM상사 시즌7 11화 직급전", "YM상사", 570, "1,687만", "3시간 50분", 1520, "excel"],
  ["이노레이블 조기퇴근데이 본방", "이노레이블", 502, "1,399만", "4시간 58분", 1890, "excel"],
  ["SM상사 수다 토크 타임", "SM상사", 347, "1,195만", "4시간 7분", 1011, "excel"],
  ["라인업컴퍼니 뉴멤버 오디션 3차", "라인업컴퍼니", 344, "1,331만", "4시간 29분", 1286, "excel"],
  ["정선컴퍼니 신입 환영 라이브", "정선컴퍼니", 310, "1,013만", "3시간 16분", 954, "excel"],
  ["판타지유 월말 정산 방송", "판타지유", 217, "1,016만", "4시간 0분", 702, "excel"],
  ["광우상사 팀 대항전 3라운드", "광우상사/광우사관학교", 171, "825만", "3시간 38분", 425, "talk"],
  ["문에이 조기퇴근데이 본방", "문에이", 167, "679만", "3시간 52분", 525, "excel"],
  ["771 뉴멤버 오디션 3차", "771", 97, "630만", "2시간 50분", 279, "excel"],
  ["노바레이블 엽전쟁탈전 결승", "노바레이블", 82, "562만", "3시간 34분", 295, "talk"],
  ["에비뉴에이치 수다 토크 타임", "에비뉴에이치", 72, "621만", "3시간 38분", 254, "excel"],
];

/** 펀네이션 카테고리 태그 표시 이름 */

type SoopRow = [title: string, channel: string, partner: boolean, viewers: number, donation: string, elapsed: string, chats: number, tags: string[]];

const SOOP_LIVE: SoopRow[] = [
  ["[와우포에버즈] 일단 생일인데요 ..", "하치_HACHI", true, 589, "9,770개", "7시간 8분", 2238, ["버추얼"]],
  ["JUP)택배깡 경매 컨텐츠", "s시조새s", true, 3111, "25,615개", "2시간 17분", 8089, ["토크/캠방", "JSA"]],
  ["족구 범프팀승리의 회식 먹방 범프리카", "범프리카", false, 1555, "12,480개", "3시간 54분", 4665, ["먹방/쿡방"]],
  ["팀진우vs수니그룹 드디어 복수의 날입니다", "박진우[JINU]", false, 1199, "18,890개", "5시간 31분", 4077, ["토크/캠방", "팀진우"]],
  ["[BGM] MT왔습니다.", "뽀현욱", false, 435, "4,120개", "1시간 45분", 957, ["스타크래프트", "뽀현욱"]],
  ["아내가 집을 떠났다. 공쪽이의 삶", "공탄이", false, 59, "860개", "3시간 22분", 153, ["토크/분석"]],
];

/** 라이브 카드 아래 태그 — sooplive.com 메인 방송 카드에 붙어 있던 태그들에서 카드마다 고정된 무작위 2~3개 */
const SOOP_TAGS = [
  "리그 오브 레전드", "발로란트", "버추얼", "노래", "먹방/쿡방", "토크/캠방", "스타크래프트", "메이플스토리",
  "FC 온라인", "배틀그라운드", "마인크래프트", "소통", "게임", "음악", "뮤직/댄스", "여행", "운동", "축구 콘텐츠",
  "서브컬쳐", "종겜", "정글", "서폿", "멸망전", "롤드컵", "LCK", "신입", "델타포스", "농구", "배구", "타로", "팟캐스트",
];
function soopTags(seed: number) {
  const r = (k: number) => {
    const x = Math.sin(seed * 91.7 + k * 37.3) * 10000;
    return x - Math.floor(x);
  };
  const picked = new Set<string>();
  const n = 1 + Math.floor(r(0) * 2); // 한국어 + 1~2개
  for (let k = 1; picked.size < n && k < 20; k++) picked.add(SOOP_TAGS[Math.floor(r(k) * SOOP_TAGS.length)]);
  return ["한국어", ...picked];
}

const funnationLive: LiveItem[] = FUNNATION.map(([title, channel, viewers, donation, elapsed, chats], i) => ({
  id: `fun-${i + 1}`,
  platform: "funnation",
  title,
  channel,
  viewers,
  donation,
  elapsed,
  chats,
  tags: soopTags(i),
  thumb: `/images/live-${(i % 11) + 1}.jpg`,
  avatar: `/images/soop-av-${(i % 11) + 1}.jpg`,
}));

const soopLive: LiveItem[] = SOOP_LIVE.map(([title, channel, partner, viewers, donation, elapsed, chats], i) => ({
  id: `soop-${i + 1}`,
  platform: "soop",
  title,
  channel,
  partner,
  viewers,
  donation,
  elapsed,
  chats,
  tags: soopTags(i + 11),
  thumb: `/images/live-${(i % 6) + 12}.jpg`,
  avatar: `/images/soop-av-${(i % 6) + 12}.jpg`,
}));

/* ───────── 커뮤니티 ───────── */

const LATEST: [topic: string, title: string, comments: number, ago: string][] = [
  ["SOOP", "이번 달 팀 순위 1위 확정인가요?", 0, "5분 전"],
  ["엑셀", "이번 시즌 엑셀 방송 팀 순위 예측", 0, "15분 전"],
  ["스타", "스타 래더 요즘 메타 어떤가요", 1, "58분 전"],
  ["LOL", "이번 패치 챔피언 티어 정리", 2, "1시간 전"],
  ["SOOP", "오늘 라온 방송 보신 분 계세요?", 5, "2시간 전"],
  ["FC온", "FC온 신규 시즌 선수 카드 평가", 3, "2시간 전"],
  ["게임", "이번 주 신작 게임 모아보기", 4, "3시간 전"],
];

const POPULAR: [title: string, topic: string, ago: string, views: number, comments: number][] = [
  ["후원 시급 계산법 정리", "SOOP", "4시간 전", 1086, 10],
  ["랭킹 보는 법 (초보용)", "SOOP", "11시간 전", 1245, 11],
  ["이번 주 최고 시청자 기록 정리해봤어요", "펀네이션", "21시간 전", 722, 10],
  ["엑셀 방송 입문 가이드", "유튜브", "9시간 전", 1192, 6],
  ["직관 후기 사진 없이 글만", "스포츠", "20시간 전", 711, 9],
];

/* ───────── 공개 함수 ───────── */

/** /live 화면용 (SOOP 6 + 펀네이션 11) */
export function getLiveData() {
  return { soop: soopLive, funnation: funnationLive };
}

export async function getHomeData(): Promise<HomeData> {
  return {
    hero: {
      title: "라이브의 모든 순간, 한눈에.",
      hotSearch: ["봉준", "하치_HACHI", "전석탄", "YM상사", "s시조새s"],
    },
    stats: STATS,
    wind: WIND.map(([name, value, live], i) => ({ name, value, live, avatar: `/images/wind-${i + 1}.jpg` })),
    hot: {
      lastUpdated: "10:50",
      secondsLeft: 4 * 60 + 12,
      cycleSeconds: 10 * 60,
      items: [
        { name: "하치_HACHI", platform: "SOOP", kind: "v", base: 52, avatar: "/images/wind-1.jpg" },
        { name: "설유이♥", platform: "SOOP", kind: "c", base: 66, avatar: "/images/wind-4.jpg" },
        { name: "카광", platform: "YouTube", kind: "v", base: 71, avatar: "/images/avatar-7.jpg" },
        { name: "YM상사 A팀", platform: "YouTube", kind: "c", base: 58, avatar: "/images/avatar-5.jpg" },
        { name: "초록구름", platform: "치지직", kind: "v", base: 44, avatar: "/images/avatar-3.jpg" },
        { name: "모카게임", platform: "치지직", kind: "c", base: 69, avatar: "/images/avatar-2.jpg" },
        { name: "리화-ㅅ-", platform: "SOOP", kind: "v", base: 39, avatar: "/images/wind-6.jpg" },
        { name: "YM상사", platform: "펀네이션", kind: "v", base: 63, avatar: "/images/avatar-1.jpg" },
        { name: "라인업컴퍼니", platform: "펀네이션", kind: "c", base: 47, avatar: "/images/avatar-8.jpg" },
      ],
    },
    ranking: {
      updatedAt: "10.22 17:26 기준",
      platforms: PLATFORMS.map((p, i) => ({ ...p, boards: buildBoards(i, p.label, p.platform) })),
    },
    funnation: funnationLive,
    soop: soopLive,
    latestPosts: LATEST.map(([topic, title, comments, ago], i) => ({ id: `latest-${i + 1}`, topic, title, comments, ago })),
    popularPosts: POPULAR.map(([title, topic, ago, views, comments], i) => ({ id: `popular-${i + 1}`, title, topic, ago, views, comments, thumb: `/images/post-thumb-${i + 1}.jpg` })),
    gifts: [
      { name: "루다♥", amount: "1,190", avatar: "/images/wind-3.jpg", ring: 1 },
      { name: "설영욱:)", amount: "5,000", avatar: "/images/wind-9.jpg", ring: 2 },
      { name: "별빛소년", amount: "500", avatar: "/images/wind-12.jpg", ring: 1 },
      { name: "냥냥펀치", amount: "10,000", avatar: "/images/wind-14.jpg", ring: 2 },
      { name: "한결같이", amount: "300", avatar: "/images/wind-17.jpg", ring: 1 },
    ],
  };
}
