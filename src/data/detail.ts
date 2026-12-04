/**
 * 상세 화면 4종 (스트리머 · 유튜브 채널 · 후원자 · 미션) 더미 데이터.
 *
 * - 이름 · 항목 · 문구는 기획서 프로토타입 v3 의 상세 화면(channel / donor / mission)에서 가져왔다. (디자인 제외, 내용만)
 * - 서버 없이 결정적으로 만든다: 같은 id 면 언제 · 어디서나 같은 값. 없는 id 도 id 로 시드를 잡아 같은 모양의 더미를 보여 준다.
 * - 기준일은 rand.ts 의 BASE_DATE(2026.11.30). 월 이동은 히스토리와 같은 6개월(HISTORY_DEPTH.month).
 * 실제 API 가 준비되면 get…Detail() 안쪽만 fetch 로 바꾸면 된다.
 */
import { fmt } from "@/lib/format";
import { getMissionRanking, type MissionKind } from "./mission";
import { BASE_DATE, HISTORY_DEPTH, hash, hashKey, historyLabel, seedOf } from "./rand";
import type { StatsKpi, StatsLabels } from "./stats";

/* ───────── 공통 타입 ───────── */

export type DetailPlatform = "soop" | "youtube";

/** 요약 지표 한 칸 (ranking/parts 의 Kpis 로 그린다) */
export interface DetailKpi {
  label: string;
  value: string;
  unit?: string;
  /** 아래 작은 줄 (지난달 대비 등) */
  sub?: string;
  /** sub 색 */
  tone?: "up" | "down";
}

/** MainChart(통계 차트)에 그대로 넣는 값 + 툴팁 머리 */
export interface DetailChart {
  chart: { balloons: number[]; viewers: number[]; broadcasts: number[]; xLabels: string[] };
  labels: StatsLabels;
  kpis: StatsKpi[];
  /** 구간마다 툴팁 머리 (11월 24일 (월) · 20시 – 21시 …) */
  slots: string[];
}

/** 팬(후원자) 순위 한 줄 */
export interface FanRow {
  id: string;
  name: string;
  avatar?: string;
  /** 후원자가 공개 범위를 제한함 → 이름 · 링크를 숨긴다 */
  private?: boolean;
  gifts: number;
  count: number;
  /** 비중 (%) */
  share: number;
}

/* ───────── 날짜 도우미 (UTC 로 계산해 기기 시간대와 상관없이 같다) ───────── */

const WD = ["일", "월", "화", "수", "목", "금", "토"];
const pad = (n: number) => String(n).padStart(2, "0");

/** 기준일에서 off 달 전의 연 · 월 · 일 수 (이번 달은 기준일까지만) */
function monthOf(off: number) {
  const idx = BASE_DATE.y * 12 + (BASE_DATE.m - 1) - off;
  const y = Math.floor(idx / 12);
  const m = (idx % 12) + 1;
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { y, m, dim, last: off === 0 ? BASE_DATE.d : dim, label: historyLabel("month", off) };
}

/** 기준일에서 back 일 전 */
function dayBack(back: number) {
  const d = new Date(Date.UTC(BASE_DATE.y, BASE_DATE.m - 1, BASE_DATE.d - back));
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay() };
}

const weekday = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();

/** 분 → "5시간 20분" */
export function fmtHm(minutes: number) {
  const m = Math.round(minutes);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h && r) return `${h}시간 ${r}분`;
  if (h) return `${h}시간`;
  return `${r}분`;
}

/** 시각(분, 0~) → "19:30" (24시 넘으면 다음 날 시각) */
const clock = (min: number) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;

/** 결정적 난수열: 같은 키면 같은 순서로 같은 값 */
function rng(key: string) {
  const seed = seedOf(key);
  let k = 0;
  return () => hash(seed, ++k);
}

/** "s16" → 16 (숫자가 없으면 문자열로 시드) */
function indexOf(id: string, size: number) {
  const n = Number(/\d+/.exec(id)?.[0]);
  return Number.isFinite(n) && n > 0 ? (n - 1) % size : seedOf(id) % size;
}

/** 데이터 기준 시각 (기준일 21:40) */
const NOW_MIN = 21 * 60 + 40;
const UPDATED_AT = `KST ${pad(BASE_DATE.m)}.${pad(BASE_DATE.d)} ${clock(NOW_MIN)} 기준`;

/** 축 글자: 첫 칸부터 고르게 n개 (겹치지 않게) */
function pickLabels(all: string[], n: number) {
  if (all.length <= n) return all;
  const step = (all.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => all[Math.round(i * step)]);
}

/* ───────── 기획서 이름 데이터 ───────── */

// 기획서 SOOP 스트리머 s1 ~ s40 [닉네임, 방송국 아이디, 카테고리]
const SOOP_HAND: [string, string, string][] = [
  ["예린♥", "whatcherry4", "토크/캠방"], ["쑤지", "2yenni", "버추얼"], ["차쯔키", "chachki", "토크/캠방"], ["윤세빈♥", "yuyu0929", "토크/캠방"], ["아프로", "apr7777", "스타크래프트"],
  ["으쒸..", "941021a", "서든어택"], ["오유민", "mb8987", "토크/캠방"], ["머더", "sksvkeh89", "리그 오브 레전드"], ["연초록", "callmeharuby", "버추얼"], ["하루비", "sksmsskdsl10", "먹방/쿡방"],
  ["하치_HACHI", "hachi97", "버추얼"], ["리화-ㅅ-", "rihwa_s", "토크/캠방"], ["설유이♥", "seolyui", "음악/노래"], ["전석탄", "jeonstan", "리그 오브 레전드"], ["초보유정", "chobo_yj", "토크/캠방"],
  ["김민교", "minkyo01", "서든어택"], ["봉준", "bongjun7", "스타크래프트"], ["수피", "soopi_", "먹방/쿡방"], ["더케이", "thek_", "리그 오브 레전드"], ["s시조새s", "superbsw123", "토크/캠방"],
  ["범프리카", "120510", "먹방/쿡방"], ["박진우[JINU]", "pyh3646", "토크/캠방"], ["뽀현욱", "jhw1729", "스타크래프트"], ["공탄이", "tmdwkdwkd2", "토크/분석"],
  ["『라온』", "raon_01", "토크/캠방"], ["라온짱", "raonjjang", "먹방/쿡방"], ["머루", "meoru77", "PUBG: 배틀그라운드"], ["[BJ]하늘", "sky_bj", "토크/캠방"], ["별빛노을", "starglow", "음악/노래"],
  ["보리밭", "boribat", "서든어택"], ["이룸", "ieum", "FC 온라인"], ["단비", "danbi_", "먹방/쿡방"], ["라온하제", "raon_haje", "그림/창작"], ["새벽달", "dawnmoon", "토크/캠방"],
  ["해랑", "haerang", "운동/헬스"], ["나래", "narae21", "버추얼"], ["소담", "sodam_", "먹방/쿡방"], ["가온누리", "gaonnuri", "시사/교양"], ["모아", "moa_moa", "음악/노래"], ["은솔", "eunsol", "토크/캠방"],
];
/** 기획서: 방송 중이 아닌 스트리머 번호 */
const SOOP_OFFLINE = new Set([5, 9, 11, 14, 22, 24, 31, 36]);
const SOOP_TITLES = ["오늘은 새로운 도전! 같이 해요", "밤샘 방송 3일차 (feat. 시청자 참여)", "랭킹전 결승 생중계", "수다 + 신청곡 받아요", "신작 게임 첫 플레이 후기", "먹방 ASMR 라이브", "팬들과 함께하는 월말 정산 방송", "아침 운동 같이 해요", "그림 그리면서 이야기해요", "시즌 최종화 직급전"];
/** 후원 티어 — 1티어 1~3위 · 2티어 4~12위 (기획서) · 3티어 13~30위 (기획서에 없어 추가) */
const SOOP_TIERS = ["후원 1티어 상위 0.1%", "후원 2티어 상위 1%", "후원 3티어 상위 5%"];
/** 기획서에서 파트너 배지가 붙은 스트리머 */
const SOOP_PARTNERS = new Set(["하치_HACHI", "s시조새s"]);

// 기획서 유튜브 채널 y1 ~ y24
const YT_NAMES = ["카광", "YM상사 A팀", "도파민레이블", "레전드레이블", "HM크루[혁민]", "SM상사[화토]", "XM상사", "뮤직룸", "서울산책", "주말부엌", "지구한바퀴", "소리정원", "책읽는밤", "데일리랩", "플레이로그", "모닝커피", "별헤는밤", "코딩하는밤", "여행자의노트", "피아노살롱", "요리하는오후", "러닝메이트", "게임창고", "그림일기"];
const YT_CATS = ["게임", "음악", "토크", "엑셀 방송", "여행", "요리"];

// 기획서 후원자 닉네임 규칙 (모두 가상): 앞말 + 뒷말. 4 · 6 · 18번째는 비공개, 8번째는 '나'(김일주 — DUMMY_USER 와 같은 닉네임)
const D_ADJ = ["반짝", "포근", "든든", "느긋", "상큼", "고요", "따뜻한", "단단한", "푸른", "노란", "은빛", "작은"];
const D_NOUN = ["토끼", "고래", "다람쥐", "호랑이", "펭귄", "나무", "구름", "여우", "사슴", "별빛", "바다", "산책", "곰돌", "파도"];
const D_PRIVATE = new Set([4, 6, 18]);
const D_SELF = 8;
const DUMMY_SELF = { name: "김일주", handle: "soopuser" };

function donorName(k: number) {
  if (k + 1 === D_SELF) return DUMMY_SELF.name;
  const base = D_ADJ[k % 12] + D_NOUN[(k * 5 + Math.floor(k / 12)) % 14];
  return k >= 84 ? `${base}${(k % 90) + 10}` : base;
}

const avatarOf = (key: string, chance = 0.7) => (hash(seedOf(key), 1) < chance ? `/images/wind-${(seedOf(key) % 20) + 1}.jpg` : undefined);

/* ───────── 팬(후원자) 순위 ───────── */

/** 기획서 mkFans: 1위부터 0.92 배씩 줄어드는 후원 + 횟수 · 비중 */
function makeFans(key: string, base: number, perCount: number, size = 50): FanRow[] {
  const r = rng(key);
  const shift = Math.floor(r() * 40);
  const values = Array.from({ length: size }, (_, i) => Math.max(10, Math.round(base * Math.pow(0.92, i) * (0.9 + r() * 0.2)))).sort((a, b) => b - a);
  const total = values.reduce((a, b) => a + b, 0) || 1;
  return values.map((v, i) => {
    const k = (shift + i * 7) % 100;
    return {
      id: `d${k + 1}`,
      name: donorName(k),
      avatar: avatarOf(`fan${k}`),
      private: D_PRIVATE.has(k + 1) || undefined,
      gifts: v,
      count: Math.max(1, Math.round(v / perCount) + 1 + Math.floor(r() * 3)),
      share: Math.round((v / total) * 1000) / 10,
    };
  });
}

/* ───────── 스트리머 · 유튜브 채널 ───────── */

export interface BroadcastRecord {
  id: string;
  /** "11.29" */
  date: string;
  weekday: string;
  title: string;
  category: string;
  /** "19:30 ~ 02:10" */
  time: string;
  minutes: number;
  peakViewers: number;
  gifts: number;
  /** 지금 방송 중인 기록 */
  live?: boolean;
}

export interface RecordMonth {
  label: string;
  summary: DetailKpi[];
  rows: BroadcastRecord[];
  /** 한 달 방송 시간표 — 날마다 2시 ~ 다음 날 1시 24칸, 칸마다 방송한 비율 0 ~ 1 (새벽 2시 넘는 방송은 다음 날 줄로) */
  heat: { day: number; wd: string; cells: number[] }[];
}

export type StationMissionStatus = "ok" | "fail" | "live";

export interface StationMission {
  id: string;
  kind: MissionKind;
  name: string;
  status: StationMissionStatus;
  /** 대결 상대 */
  opponent?: string;
  participants: number;
  /** "2026.11.28 21:14" */
  date: string;
  gifts: number;
}

export interface MissionMonth {
  label: string;
  /** 그래프 축 글자 "26.11" */
  short: string;
  summary: DetailKpi[];
  rows: StationMission[];
}

/** 그래프 계열 하나 (막대 또는 선) — 범례 칩으로 켜고 끈다 */
export interface GraphSeries {
  name: string;
  type: "bar" | "line";
  values: number[];
  /** 처음에 켜져 있는지 */
  on: boolean;
  /** CSS 색 (토큰) — 막대는 그라데이션 위쪽 색 */
  color: string;
  /** 막대 그라데이션 아래쪽 색 (없으면 한 색) */
  color2?: string;
  unit: string;
  /** 선을 자기 최댓값 눈금으로 그린다 (횟수처럼 단위가 달라 같은 눈금이면 바닥에 붙는 계열) */
  own?: boolean;
}

/** 방송국 통계 그래프 2개 (기획서 17차) — 위: 후원, 아래: 시청자 · 즐겨찾기 · UP · 구독자 */
export interface StatGraphs {
  gift: GraphSeries[];
  metrics: { key: string; label: string; series: GraphSeries[] }[];
  xLabels: string[];
  slots: string[];
}

export interface StatPeriod {
  key: string;
  label: string;
  graphs: StatGraphs;
  summary: DetailKpi[];
  fans: FanRow[];
}

export interface ChannelDetail {
  id: string;
  platform: DetailPlatform;
  name: string;
  /** @아이디 */
  handle: string;
  category: string;
  avatar: string;
  live: boolean;
  /** 머리 배지 (파트너 · 후원 티어 · 즐겨찾기 / 구독자) */
  badges: string[];
  /** 현재(또는 마지막) 방송 */
  broadcast: { title: string; category: string; viewers: number; elapsed: number; thumb: string; todayGifts: number; /** 방송 시작 "15:28" (방송 중일 때만) */ start: string };
  /** 플랫폼 내 순위 */
  ranks: { label: string; rank: number }[];
  info: { label: string; value: string }[];
  updatedAt: string;
  /** 팬 랭킹: 실시간 + 월별(이번 달부터 6개월) */
  fans: { live: FanRow[]; months: FanRow[][] };
  /** 방송국 통계 — 기간별(최근 7 · 14 · 30 · 90일) */
  stats: StatPeriod[];
  /** 방송국 통계 — 월별(이번 달부터 6개월) */
  statMonths: StatPeriod[];
  records: RecordMonth[];
  /** 플랫폼 방송국 · 채널 주소 (새 창) */
  url: string;
  /** SOOP 만: 이 방송국의 미션 (월별) */
  missions?: MissionMonth[];
}

interface ChannelBase {
  id: string;
  platform: DetailPlatform;
  idx: number;
  name: string;
  handle: string;
  category: string;
  live: boolean;
  title: string;
  /** 하루 후원 (SOOP 개 · 유튜브 원) */
  today: number;
  viewers: number;
  hours: number;
  /** 즐겨찾기(SOOP) · 구독자(유튜브) */
  fav: number;
}

function channelBase(id: string, platform: DetailPlatform): ChannelBase {
  if (platform === "soop") {
    const i = indexOf(id, 110);
    const r = rng(`st${i}`);
    const hand = SOOP_HAND[i];
    const name = hand?.[0] ?? `${["라온", "별빛", "새벽", "하늘", "달빛", "은하", "보라", "도담"][i % 8]}${["이", "짱", "♥", "TV", "님", "숲"][i % 6]}`;
    return {
      id,
      platform,
      idx: i,
      name,
      handle: hand?.[1] ?? `bj_${1000 + i * 7}`,
      category: hand?.[2] ?? "토크/캠방",
      live: !SOOP_OFFLINE.has(i + 1),
      title: SOOP_TITLES[i % SOOP_TITLES.length],
      today: Math.round(238072 * Math.pow(0.935, i) * (0.88 + r() * 0.24)),
      viewers: Math.max(12, Math.round(24406 * Math.pow(0.9, i * 0.85) * (0.8 + r() * 0.4))),
      hours: 1 + Math.floor(r() * 12),
      fav: Math.round(535198 * Math.pow(0.9, i * 0.6) * (0.8 + r() * 0.4)),
    };
  }
  const i = indexOf(id, YT_NAMES.length);
  const r = rng(`yt${i}`);
  return {
    id,
    platform,
    idx: i,
    name: YT_NAMES[i],
    handle: `UC${seedOf(YT_NAMES[i]) * 997}`,
    category: YT_CATS[i % YT_CATS.length],
    live: i < 14,
    title: `${YT_NAMES[i]} 라이브 — ${["시청자 참여 컨텐츠", "주말 특집 생방송", "구독자 감사 라이브", "신작 리뷰", "같이 이야기해요"][i % 5]}`,
    today: Math.round((18400000 * Math.pow(0.84, i) * (0.85 + r() * 0.3)) / 45),
    viewers: Math.max(20, Math.round(3464 * Math.pow(0.78, i) * (0.8 + r() * 0.4))),
    hours: 1 + Math.floor(r() * 8),
    fav: Math.round(1850000 * Math.pow(0.88, i) * (0.8 + r() * 0.4)),
  };
}

/** 하루 방송: 주 1~2일 휴방, 저녁 시작 → 새벽까지 (기획서 방송 기록 규칙) */
interface DayCast {
  on: boolean;
  start: number;
  minutes: number;
  peak: number;
  gifts: number;
  title: string;
  category: string;
  live: boolean;
}

/** 휴방일 — 기획서 규칙대로 월요일 시작 주마다 1일(60%) 또는 2일. 날마다 따로 주사위를 굴리면
    비슷한 시드끼리 몰려 엿새 연속 휴방 같은 빈 구간이 생겼다 */
function isRestDay(id: string, y: number, m: number, d: number) {
  const day = Math.floor(Date.UTC(y, m - 1, d) / 864e5); // 1970-01-01 = 목요일
  const mon = day - ((day + 3) % 7); // 그 주 월요일
  const rw = rng(`rw${id}-${mon}`);
  const n = rw() < 0.6 ? 1 : 2;
  const set = new Set<number>();
  while (set.size < n) set.add(Math.floor(rw() * 7));
  return set.has(day - mon);
}

function dayCast(b: ChannelBase, y: number, m: number, d: number, isToday: boolean): DayCast {
  const r = rng(`rec${b.id}-${y}${m}-${d}`);
  const wd = weekday(y, m, d);
  const weekend = wd === 5 || wd === 6;
  const seed = seedOf(b.id);
  const otherCats = b.platform === "soop" ? ["토크/캠방", "종합게임", "먹방/쿡방"] : YT_CATS;
  const title = r() < 0.5 ? b.title : SOOP_TITLES[Math.floor(r() * SOOP_TITLES.length)];
  const category = r() < 0.8 ? b.category : otherCats[Math.floor(r() * otherCats.length)];
  if (isToday) {
    if (!b.live) return { on: false, start: 0, minutes: 0, peak: 0, gifts: 0, title, category, live: false };
    const elapsed = b.hours * 60 + 12;
    return { on: true, start: Math.max(0, NOW_MIN - elapsed), minutes: elapsed, peak: Math.round(b.viewers * 1.1), gifts: b.today, title: b.title, category: b.category, live: true };
  }
  if (isRestDay(b.id, y, m, d)) return { on: false, start: 0, minutes: 0, peak: 0, gifts: 0, title, category, live: false };
  const start = (19 + (seed % 3)) * 60 + Math.round((r() * 2 - 1) * 60 / 10) * 10;
  const minutes = Math.round((6 + r() * 4) * 6) * 10;
  return {
    on: true,
    start,
    minutes,
    peak: Math.round(b.viewers * (0.75 + r() * 0.7) * (weekend ? 1.15 : 1)),
    gifts: Math.round(b.today * (0.45 + r() * 0.9) * (weekend ? 1.2 : 0.9)),
    title,
    category,
    live: false,
  };
}

const giftWord = (p: DetailPlatform) => (p === "soop" ? { gift: "별풍선", unit: "개" } : { gift: "후원", unit: "원" });

/** 방송국 통계: 최근 7 · 14 · 30 · 90일 (기획서 기간별 프리셋) */
const STAT_PERIODS = [7, 14, 30, 90];

/** 날짜 목록 하나로 통계 한 묶음 (그래프 2개 · 요약 4칸 · 후원 랭킹) */
function statOf(b: ChannelBase, key: string, label: string, days: { t: { y: number; m: number; d: number; wd: number }; c: DayCast }[]): StatPeriod {
  const w = giftWord(b.platform);
  const perCount = b.platform === "soop" ? 1900 : 40000;
  const n = days.length;
  // 그래프는 기획서처럼 빈 날 없이 채운다 — 휴방일(방송 기록에서 비는 날)도 그날 들어온 후원 · 시청자 값을
  // 방송한 날 평균의 45~135% 로 넣는다(기획서 그래프 계열 범위). 요약 칸 · 그래프가 같은 값을 쓴다
  const avgOf = (vs: number[]) => {
    const on = vs.filter((v) => v > 0);
    return on.length ? on.reduce((a, v) => a + v, 0) / on.length : 0;
  };
  const fill = (vs: number[], salt: string) => {
    const avg = avgOf(vs);
    return vs.map((v, j) => v || Math.max(1, Math.round(avg * (0.45 + hashKey(`${b.id}${salt}${key}`, j) * 0.9))));
  };
  const gifts = fill(days.map((x) => x.c.gifts), "fg");
  const peaks = fill(days.map((x) => x.c.peak), "fp");
  const sumG = gifts.reduce((a, v) => a + v, 0);
  const sumMin = days.reduce((a, x) => a + x.c.minutes, 0);
  const all = days.map((x) => `${x.t.m}/${x.t.d}`);
  return {
    key,
    label,
    // 기획서 방송국 통계 요약: 후원 · 시급 · 방송 시간 · 최고 시청자
    summary: [
      { label: w.gift, value: fmt(sumG), unit: w.unit },
      { label: "시급", value: fmt(sumMin ? (sumG / sumMin) * 60 : 0), unit: w.unit },
      { label: "방송 시간", value: sumMin ? fmtHm(sumMin) : "-" },
      { label: "최고 시청자", value: fmt(Math.max(0, ...peaks)), unit: "명" },
    ],
    fans: makeFans(`fs${b.id}${key}`, (sumG / 6.5) * 0.25, perCount),
    graphs: statGraphs(b, n, gifts, peaks, pickLabels(all, 7), days.map((x) => `${x.t.m}월 ${x.t.d}일 (${WD[x.t.wd]})`), key),
  };
}

function statPeriods(b: ChannelBase): StatPeriod[] {
  return STAT_PERIODS.map((n) => {
    const days = Array.from({ length: n }, (_, j) => {
      const back = n - 1 - j;
      const t = dayBack(back);
      return { t, c: dayCast(b, t.y, t.m, t.d, back === 0) };
    });
    return statOf(b, `d${n}`, `최근 ${n}일`, days);
  });
}

/** 월별: 이번 달(기준일까지)부터 6개월 */
function statMonths(b: ChannelBase): StatPeriod[] {
  return Array.from({ length: HISTORY_DEPTH.month }, (_, off) => {
    const mo = monthOf(off);
    const days = Array.from({ length: mo.last }, (_, j) => {
      const d = j + 1;
      const t = { y: mo.y, m: mo.m, d, wd: weekday(mo.y, mo.m, d) };
      return { t, c: dayCast(b, mo.y, mo.m, d, off === 0 && d === BASE_DATE.d) };
    });
    return statOf(b, `m${off}`, mo.label, days);
  });
}

/** 그래프 2개용 계열 — 같은 채널 · 기간이면 늘 같은 값 */
function statGraphs(b: ChannelBase, n: number, gifts: number[], peaks: number[], xLabels: string[], slots: string[], key = `${n}`): StatGraphs {
  const soop = b.platform === "soop";
  const w = giftWord(b.platform);
  const jit = (salt: string, j: number) => 0.8 + hashKey(`${b.id}${salt}${key}`, j) * 0.4;
  /** 누적 값(구독자)처럼 기간 끝으로 갈수록 조금씩 늘어난다 */
  const grow = (base: number, salt: string) =>
    Array.from({ length: n }, (_, j) => Math.round(base * (0.94 + (j / Math.max(1, n - 1)) * 0.06) * (0.995 + hashKey(`${b.id}${salt}`, j) * 0.01)));
  const daily = (base: number, salt: string) => Array.from({ length: n }, (_, j) => Math.max(0, Math.round(base * (0.45 + hashKey(`${b.id}${salt}${key}`, j) * 0.9))));
  const s = (name: string, type: GraphSeries["type"], values: number[], on: boolean, color: string, unit: string, color2?: string): GraphSeries => ({ name, type, values, on, color, unit, color2 });

  const gift: GraphSeries[] = soop
    ? [
        s("라이브 후원", "bar", gifts.map((v, j) => Math.round(v * 0.62 * jit("gl", j))), true, "var(--soop-bar-top)", w.unit, "var(--soop-bar-bottom)"),
        s("방송국 후원", "line", gifts.map((v, j) => Math.round(v * 0.24 * jit("gs", j))), true, "var(--chart-don)", w.unit),
        s("VOD 후원", "line", gifts.map((v, j) => Math.round(v * 0.08 * jit("gv", j))), false, "var(--ds-tertial)", w.unit),
        s("애드벌룬", "line", gifts.map((v, j) => Math.round(v * 0.06 * jit("ga", j))), false, "var(--chart-adb)", w.unit),
      ]
    : [s("후원", "bar", gifts, true, "var(--soop-bar-top)", w.unit, "var(--soop-bar-bottom)")];

  const viewers = {
    key: "view",
    label: "시청자",
    series: [
      s("최고 시청자", "bar", peaks, true, "var(--rate-live-top)", "명", "var(--rate-live-bottom)"),
      s("평균 시청자", "line", peaks.map((v, j) => Math.round(v * 0.5 * jit("va", j))), true, "var(--ds-info)", "명"),
    ],
  };
  const metrics = soop
    ? [
        viewers,
        { key: "fav", label: "즐겨찾기", series: [s("즐겨찾기", "bar", daily(Math.max(20, b.fav / 900), "fv"), true, "var(--chart-fav-top)", "명", "var(--chart-fav-bottom)")] },
        { key: "up", label: "UP", series: [s("UP", "bar", daily(Math.max(40, b.fav / 450), "up"), true, "var(--rate-fail-top)", "개", "var(--rate-fail-bottom)")] },
        {
          key: "sub",
          label: "구독자",
          series: [
            s("전체 구독자", "line", grow(b.fav / 40, "sa"), true, "var(--ds-info)", "명"),
            s("베이직", "line", grow((b.fav / 40) * 0.45, "sb"), true, "var(--ds-success)", "명"),
            s("플러스", "line", grow((b.fav / 40) * 0.1, "sp"), true, "var(--ds-secondary)", "명"),
          ],
        },
      ]
    : [viewers, { key: "sub", label: "구독자", series: [s("구독자", "line", grow(b.fav, "ys"), true, "var(--ds-info)", "명")] }];

  return { gift, metrics, xLabels, slots };
}

function recordMonths(b: ChannelBase): RecordMonth[] {
  return Array.from({ length: HISTORY_DEPTH.month }, (_, off) => {
    const mo = monthOf(off);
    const rows: BroadcastRecord[] = [];
    const startHours: number[] = [];
    let total = 0;
    // 시간표: 칸 = 2시 ~ 다음 날 1시 (24칸). 새벽 2시를 넘긴 방송은 다음 날 줄의 첫 칸부터 이어진다
    const heatMin = Array.from({ length: mo.last + 1 }, () => new Array<number>(24).fill(0));
    for (let d = mo.last; d >= 1; d--) {
      const isToday = off === 0 && d === BASE_DATE.d;
      const c = dayCast(b, mo.y, mo.m, d, isToday);
      if (!c.on) continue;
      for (let t = c.start; t < c.start + c.minutes; t++) {
        const h = Math.floor(t / 60);
        const row = h >= 26 ? d + 1 : d;
        const col = h >= 26 ? h - 26 : h - 2;
        if (row <= mo.last && col >= 0 && col < 24) heatMin[row][col] += 1;
      }
      total += c.minutes;
      startHours.push(Math.floor(c.start / 60));
      rows.push({
        id: `${mo.m}-${d}`,
        date: `${pad(mo.m)}.${pad(d)}`,
        weekday: WD[weekday(mo.y, mo.m, d)],
        title: c.title,
        category: c.category,
        time: c.live ? `${clock(c.start)} ~ 방송 중` : `${clock(c.start)} ~ ${clock(c.start + c.minutes)}`,
        minutes: c.minutes,
        peakViewers: c.peak,
        gifts: c.gifts,
        live: c.live || undefined,
      });
    }
    // 가장 자주 시작한 시각부터 3시간
    const counts = new Map<number, number>();
    startHours.forEach((h) => counts.set(h, (counts.get(h) ?? 0) + 1));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
    return {
      label: mo.label,
      summary: [
        { label: "방송한 날", value: fmt(rows.length), unit: "일" },
        { label: "총 방송 시간", value: fmtHm(total) },
        { label: "하루 평균 방송", value: rows.length ? fmtHm(total / rows.length) : "-" },
        { label: "주 방송 시간대", value: top === undefined ? "-" : `${pad(top)}~${pad((top + 3) % 24)}시` },
      ],
      rows,
      heat: Array.from({ length: mo.last }, (_, j) => ({
        day: j + 1,
        wd: WD[weekday(mo.y, mo.m, j + 1)],
        cells: heatMin[j + 1].map((v) => Math.min(1, v / 60)),
      })),
    };
  });
}

// 기획서 방송국 미션 이름
const MS_CHALLENGE = ["월말결산 저금통", "노래 100곡 완창 도전", "24시간 방송 달성", "라면 10봉 먹방 도전", "구독자 감사 이벤트", "게임 랭크 승급전", "그림 100장 챌린지", "새벽 러닝 인증"];
const MS_BATTLE = ["팀 대항 노래 대결", "먹방 대결 (라면 vs 치킨)", "게임 1:1 대결", "댄스 배틀", "토크 대결", "랭킹전 한판 승부"];

function stationMissions(b: ChannelBase, off: number): StationMission[] {
  const mo = monthOf(off);
  const r = rng(`ms${b.id}-${off}`);
  const cnt = 12 + Math.floor(r() * 19);
  const base = Math.max(8000, b.today);
  const others = SOOP_HAND.map((h) => h[0]).filter((n) => n !== b.name);
  return Array.from({ length: cnt }, (_, i) => {
    const battle = r() < 0.35;
    const live = off === 0 && i === 0;
    const ok = r() < 0.68;
    const day = Math.max(1, mo.last - Math.floor((i * mo.last) / cnt));
    const names = battle ? MS_BATTLE : MS_CHALLENGE;
    return {
      id: `${off}-${i}`,
      kind: battle ? "battle" : "challenge",
      name: names[Math.floor(r() * names.length)],
      status: live ? "live" : ok ? "ok" : "fail",
      opponent: battle ? others[Math.floor(r() * 20)] : undefined,
      participants: live ? 0 : battle ? 8 + Math.floor(r() * 45) : 1 + Math.floor(r() * r() * 40),
      date: `${mo.y}.${pad(mo.m)}.${pad(day)} ${pad(12 + Math.floor(r() * 12))}:${pad(Math.floor(r() * 60))}`,
      gifts: live ? Math.round((base * 0.08) / 10) * 10 : Math.round((base * (0.02 + r() * 0.6)) / 10) * 10,
    };
  });
}

function deltaText(a: number, b: number) {
  if (!b) return { sub: "-", tone: undefined };
  const pct = Math.round(((a - b) / b) * 1000) / 10;
  return { sub: `${pct >= 0 ? "▲" : "▼"} ${Math.abs(pct)}% 지난달 대비`, tone: pct >= 0 ? ("up" as const) : ("down" as const) };
}

function missionMonths(b: ChannelBase): MissionMonth[] {
  return Array.from({ length: HISTORY_DEPTH.month }, (_, off) => {
    const rows = stationMissions(b, off);
    const prev = stationMissions(b, off + 1);
    const cnt = (s: StationMissionStatus) => rows.filter((x) => x.status === s).length;
    const sum = (list: StationMission[]) => list.reduce((a, x) => a + x.gifts, 0);
    const ok = cnt("ok");
    const fail = cnt("fail");
    const live = cnt("live");
    const n = deltaText(rows.length, prev.length);
    const g = deltaText(sum(rows), sum(prev));
    const mo = monthOf(off);
    return {
      label: mo.label,
      short: `${String(mo.y).slice(2)}.${pad(mo.m)}`,
      summary: [
        { label: "미션 수", value: fmt(rows.length), unit: "개", sub: n.sub, tone: n.tone },
        { label: "성공률", value: String(ok + fail ? Math.round((ok / (ok + fail)) * 100) : 0), unit: "%", sub: `성공 ${ok} · 실패 ${fail} · 진행 중 ${live}` },
        { label: "모금 · 정산 합계", value: fmt(sum(rows)), unit: "개", sub: g.sub, tone: g.tone },
        {
          label: "참여 인원(합)",
          value: fmt(rows.reduce((a, x) => a + x.participants, 0)),
          unit: "명",
          sub: `도전 ${rows.filter((x) => x.kind === "challenge").length} · 대결 ${rows.filter((x) => x.kind === "battle").length}`,
        },
      ],
      rows,
    };
  });
}

/** 스트리머(SOOP 방송국) · 유튜브 채널 상세 */
export async function getChannelDetail(id: string, platform: DetailPlatform): Promise<ChannelDetail> {
  const b = channelBase(id, platform);
  const r = rng(`ch${id}${platform}`);
  const soop = platform === "soop";
  const perCount = soop ? 1900 : 40000;
  const opened = `${2014 + (seedOf(id) % 8)}.${pad(1 + (seedOf(id) % 12))}.${pad(1 + (seedOf(id) % 28))}`;
  const last = b.live ? `${pad(BASE_DATE.m)}.${pad(BASE_DATE.d)} (방송 중)` : `${pad(BASE_DATE.m)}.${pad(BASE_DATE.d - 1)}`;
  const rankNear = (k: number) => Math.max(1, Math.round((b.idx + 1) * (0.6 + r() * 0.9) + k));

  const info = soop
    ? [
        { label: "방송국 개설일", value: opened },
        { label: "최근 방송일", value: last },
        { label: "즐겨찾기", value: fmt(b.fav) },
        { label: "전체 구독자", value: fmt(b.fav / 40) },
        { label: "팬클럽", value: fmt(b.fav / 300) },
        { label: "서포터", value: fmt(b.fav / 700) },
        { label: "누적 시청자", value: fmt(b.viewers * 3800) },
        { label: "누적 UP", value: fmt(b.fav * 1.4) },
        { label: "누적 방송 시간", value: `${fmt(b.hours * 3100)}시간` },
      ]
    : [
        { label: "채널 개설일", value: opened },
        { label: "최근 방송일", value: last },
        { label: "구독자", value: fmt(b.fav) },
        { label: "누적 조회수", value: fmt(b.fav * 23) },
        { label: "누적 시청자", value: fmt(b.viewers * 3800) },
        { label: "누적 방송 시간", value: `${fmt(b.hours * 3100)}시간` },
      ];

  const badges = soop
    ? [...(SOOP_PARTNERS.has(b.name) ? ["파트너"] : []), ...(b.idx < 3 ? [SOOP_TIERS[0]] : b.idx < 12 ? [SOOP_TIERS[1]] : b.idx < 30 ? [SOOP_TIERS[2]] : []), `즐겨찾기 ${fmt(b.fav)}`]
    : [`구독자 ${fmt(b.fav)}`, b.category];

  return {
    id,
    platform,
    name: b.name,
    handle: b.handle,
    category: b.category,
    avatar: `/images/wind-${(b.idx % 20) + 1}.jpg`,
    live: b.live,
    badges,
    broadcast: {
      title: b.title,
      category: b.category,
      viewers: b.live ? b.viewers : 0,
      elapsed: b.live ? b.hours * 60 + 12 : 0,
      start: b.live ? clock((NOW_MIN - (b.hours * 60 + 12) + 1440 * 2) % 1440) : "",
      thumb: `/images/thumb-${(b.idx % 8) + 1}.jpeg`,
      todayGifts: b.today,
    },
    ranks: [
      { label: soop ? "별풍선" : "후원", rank: b.idx + 1 },
      { label: "시청자", rank: rankNear(0) },
      { label: soop ? "즐겨찾기" : "구독자", rank: rankNear(1) },
    ],
    info,
    updatedAt: UPDATED_AT,
    fans: {
      live: makeFans(`fl${id}live`, b.today * 0.16, perCount),
      months: Array.from({ length: HISTORY_DEPTH.month }, (_, off) => makeFans(`fl${id}m${off}`, b.today * 1.4 * (1 - off * 0.04), perCount)),
    },
    stats: statPeriods(b),
    statMonths: statMonths(b),
    records: recordMonths(b),
    url: soop ? `https://ch.sooplive.co.kr/${b.handle}` : `https://www.youtube.com/channel/${b.handle}`,
    missions: soop ? missionMonths(b) : undefined,
  };
}

/* ───────── 후원자 ───────── */

export type DonorPrivacy = "public" | "private" | "self";

export interface StationRow {
  id: string;
  name: string;
  avatar: string;
  category: string;
  live: boolean;
  gifts: number;
  count: number;
  share: number;
}

/** 그래프 한 벌 — 켜고 끄는 계열 + 아래 라벨 + 칸마다 툴팁 머리 */
export interface SeriesSet {
  series: GraphSeries[];
  xLabels: string[];
  slots: string[];
}

export interface DonorMonth {
  label: string;
  /** 별풍선 합계 · 횟수 · 보낸 날 · 보낸 방송국 수 — 모든 탭이 같은 후원 건에서 센다 */
  total: number;
  count: number;
  sentDays: number;
  stationCount: number;
  summary: DetailKpi[];
  /** 후원 기록: 일별 후원 · VOD 후원 · 애드벌룬 · 횟수 */
  daily: SeriesSet;
  /** 시간대별 후원: 후원 · 횟수 */
  hourly: SeriesSet;
  stations: StationRow[];
  /** 후원 기록 맨 위 AI 요약 한 문단 */
  ai: { summary: string };
}

export interface DonorDetail {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  privacy: DonorPrivacy;
  /** SOOP 큰손 순위 (이번 달) */
  rank: number;
  monthGifts: number;
  totalGifts: number;
  updatedAt: string;
  /** SOOP 방송국(후원자 개인 방송국) 주소 */
  url: string;
  months: DonorMonth[];
}

/** 24칸 중 연속 4시간 합이 가장 큰 구간 → "20:00 ~ 24:00" */
function band(values: number[]) {
  let bi = 0;
  let bs = -1;
  for (let h = 0; h < 24; h++) {
    const s = values[h] + values[(h + 1) % 24] + values[(h + 2) % 24] + values[(h + 3) % 24];
    if (s > bs) {
      bs = s;
      bi = h;
    }
  }
  return `${pad(bi)}:00 ~ ${pad((bi + 4) % 24 || 24)}:00`;
}

/** 가중치 배열에서 하나 고르기 */
function pick(weights: number[], u: number) {
  const sum = weights.reduce((a, v) => a + v, 0) || 1;
  let t = u * sum;
  for (let i = 0; i < weights.length; i++) {
    t -= weights[i];
    if (t <= 0) return i;
  }
  return weights.length - 1;
}

type GiftKind = "live" | "vod" | "adb";
interface GiftEvent {
  day: number;
  hour: number;
  st: number;
  amount: number;
  kind: GiftKind;
}

/**
 * 한 달 후원 — 후원 한 건 한 건(날 · 시각 · 방송국 · 개수 · 종류)을 먼저 만들고,
 * 요약 칸 · 일별 그래프 · 시간대별 · 후원한 방송국 · AI 요약을 모두 여기서 센다 (탭마다 숫자가 맞는다).
 */
function donorMonth(id: string, k: number, monthly: number, cnt: number, pool: number[], off: number): DonorMonth {
  const mo = monthOf(off);
  const r = rng(`dn${id}-${off}`);
  const mf = 1 - off * 0.05;
  const days = mo.last;
  const total = Math.round(monthly * mf);
  const n = Math.max(pool.length, Math.round(cnt * mf));

  // 날: 금 · 토에 몰리고 쉬는 날이 있다 / 시각: 저녁 7시 ~ 새벽 2시에 몰린다 / 방송국: 1위부터 0.62 배씩
  const dw = Array.from({ length: days }, (_, j) => {
    const wd = weekday(mo.y, mo.m, j + 1);
    return r() < 0.06 ? 0 : (0.35 + r()) * (wd === 5 || wd === 6 ? 1.5 : 1);
  });
  const hw = Array.from({ length: 24 }, (_, h) => (h >= 19 || h < 2 ? 0.7 + r() : h < 5 || h >= 15 ? 0.08 + r() * 0.12 : 0.02 * r()));
  const sw = pool.map((_, i) => Math.pow(0.62, i));

  const raw: Omit<GiftEvent, "amount">[] = Array.from({ length: n }, (_, i) => {
    const u = r();
    return {
      day: pick(dw, r()),
      hour: pick(hw, r()),
      // 방송국마다 최소 1건
      st: i < pool.length ? i : pick(sw, r()),
      kind: u < 0.84 ? "live" : u < 0.93 ? "vod" : "adb",
    };
  });
  // 한 건 크기 — 큰 건이 가끔 섞이지만 한 건이 그래프를 다 차지하지는 않게
  const weights = raw.map(() => 0.4 + Math.pow(r(), 3) * 2.2);
  const ws = weights.reduce((a, v) => a + v, 0);
  const events: GiftEvent[] = raw.map((e, i) => ({ ...e, amount: Math.max(1, Math.round((total * weights[i]) / ws)) }));
  // 반올림 차이는 가장 큰 건에 더해 합계를 맞춘다
  const diff = total - events.reduce((a, e) => a + e.amount, 0);
  events.reduce((m, e) => (e.amount > m.amount ? e : m), events[0]).amount += diff;

  const sumBy = <K extends string | number>(key: (e: GiftEvent) => K, val: (e: GiftEvent) => number) => {
    const m = new Map<K, number>();
    events.forEach((e) => m.set(key(e), (m.get(key(e)) ?? 0) + val(e)));
    return m;
  };
  const arr = <T,>(len: number, f: (i: number) => T): T[] => Array.from({ length: len }, (_, i) => f(i));
  const dayKind = (kind: GiftKind) => {
    const m = sumBy((e) => (e.kind === kind ? e.day : -1), (e) => e.amount);
    return arr(days, (j) => m.get(j) ?? 0);
  };
  const dayCount = sumBy((e) => e.day, () => 1);
  const hourGift = sumBy((e) => e.hour, (e) => e.amount);
  const hourCount = sumBy((e) => e.hour, () => 1);
  const stGift = sumBy((e) => e.st, (e) => e.amount);
  const stCount = sumBy((e) => e.st, () => 1);

  const count = events.length;
  const sentDays = new Set(events.map((e) => e.day)).size;
  const stationCount = new Set(events.map((e) => e.st)).size;

  const stations: StationRow[] = pool
    .map((si, i) => ({
      id: `s${si + 1}`,
      name: SOOP_HAND[si][0],
      avatar: `/images/wind-${(si % 20) + 1}.jpg`,
      category: SOOP_HAND[si][2],
      live: !SOOP_OFFLINE.has(si + 1),
      gifts: stGift.get(i) ?? 0,
      count: stCount.get(i) ?? 0,
      share: Math.round(((stGift.get(i) ?? 0) / total) * 1000) / 10,
    }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.gifts - a.gifts);

  const biggest = events.reduce((m, e) => (e.amount > m.amount ? e : m), events[0]);
  const stName = (i: number) => SOOP_HAND[pool[i]][0];

  const allDays = arr(days, (j) => `${j + 1}일`);
  const s = (name: string, type: GraphSeries["type"], values: number[], on: boolean, color: string, unit: string, color2?: string, own?: boolean): GraphSeries => ({ name, type, values, on, color, unit, color2, own });

  const wdGift = arr(7, (w) => events.filter((e) => weekday(mo.y, mo.m, e.day + 1) === w).reduce((a, e) => a + e.amount, 0));
  const topWd = wdGift
    .map((v, w) => [v, w] as const)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 2)
    .map(([, w]) => WD[w])
    .sort((a, b) => WD.indexOf(a) - WD.indexOf(b));
  const donationBand = band(arr(24, (h) => hourGift.get(h) ?? 0));
  const [b0, b1] = donationBand.split(" ~ ").map((t) => Number(t.slice(0, 2)));
  const clock12 = (h: number) => (h === 0 || h === 24 ? "자정" : h < 6 ? `새벽 ${h}시` : h < 12 ? `오전 ${h}시` : h === 12 ? "낮 12시" : h < 18 ? `오후 ${h - 12}시` : `저녁 ${h - 12}시`);
  const topShare = stations[0] ? Math.round((stations[0].gifts / total) * 100) : 0;

  return {
    label: mo.label,
    total,
    count,
    sentDays,
    stationCount,
    summary: [
      { label: "후원", value: fmt(total), unit: "개" },
      { label: "후원 횟수", value: fmt(count), unit: "회" },
      { label: "후원을 보낸 방송국", value: fmt(stationCount), unit: "곳" },
      { label: "후원을 보낸 날", value: fmt(sentDays), unit: "일" },
      { label: "가장 큰 후원", value: fmt(biggest.amount), unit: "개", sub: `${stName(biggest.st)} · ${mo.m}월 ${biggest.day + 1}일` },
    ],
    daily: {
      series: [
        s("후원", "bar", dayKind("live"), true, "var(--soop-bar-top)", "개", "var(--soop-bar-bottom)"),
        s("VOD 후원", "line", dayKind("vod"), false, "var(--ds-tertial)", "개", undefined, true),
        s("애드벌룬", "line", dayKind("adb"), false, "var(--chart-adb)", "개", undefined, true),
        s("횟수", "line", arr(days, (j) => dayCount.get(j) ?? 0), false, "var(--chart-don)", "회", undefined, true),
      ],
      xLabels: pickLabels(allDays, 8),
      slots: allDays.map((d, j) => `${mo.m}월 ${d} (${WD[weekday(mo.y, mo.m, j + 1)]})`),
    },
    hourly: {
      series: [
        s("후원", "bar", arr(24, (h) => hourGift.get(h) ?? 0), true, "var(--soop-bar-top)", "개", "var(--soop-bar-bottom)"),
        s("횟수", "line", arr(24, (h) => hourCount.get(h) ?? 0), true, "var(--chart-don)", "회", undefined, true),
      ],
      xLabels: ["0시", "3시", "6시", "9시", "12시", "15시", "18시", "21시"],
      slots: arr(24, (h) => `${h}시 – ${(h + 1) % 24}시`),
    },
    stations,
    ai: {
      summary: `주로 ${clock12(b0)}~${clock12(b1)} 사이, ${topWd.join(" · ")}요일에 후원이 집중됐어요. ${
        topShare >= 35 ? `후원의 ${topShare}%를 ${stations[0].name} 방송에 보낼 만큼 한 곳에 오래 머무는 편이에요.` : "여러 방송을 돌며 고르게 후원하는 편이에요."
      } 가장 큰 후원은 ${mo.m}월 ${biggest.day + 1}일 ${stName(biggest.st)} 방송이었어요.`,
    },
  };
}

/** 후원자 상세 (SOOP 큰손) */
export async function getDonorDetail(id: string): Promise<DonorDetail> {
  const k = indexOf(id, 100);
  const r = rng(`dn${k}`);
  const privacy: DonorPrivacy = k + 1 === D_SELF ? "self" : D_PRIVATE.has(k + 1) ? "private" : "public";
  // 기획서 total(하루 기준) × 15 = 이번 달
  const monthly = Math.round(99691 * Math.pow(0.955, k) * (0.9 + r() * 0.2) * 15);
  // 한 달 후원 횟수 (기획서 58회 · 31일 — 거의 매일 보낸다)
  const cnt = 60 + Math.floor(r() * 50);
  // 후원하는 방송국 6 ~ 14곳 (기획서 14곳)
  const poolSize = 6 + Math.floor(r() * 9);
  const pool = Array.from({ length: poolSize }, (_, i) => (k * 3 + i * 7) % SOOP_HAND.length);
  const months = Array.from({ length: HISTORY_DEPTH.month }, (_, off) => donorMonth(id, k, monthly, cnt, pool, off));
  const handle = privacy === "self" ? DUMMY_SELF.handle : `fan_${100 + k * 3}`;
  return {
    id,
    name: privacy === "self" ? DUMMY_SELF.name : donorName(k),
    handle,
    avatar: avatarOf(`fan${k}`, 1),
    privacy,
    rank: k + 1,
    monthGifts: months[0].total,
    totalGifts: months.reduce((a, m) => a + m.total, 0),
    updatedAt: UPDATED_AT,
    url: `https://ch.sooplive.co.kr/${handle}`,
    months,
  };
}

/* ───────── 미션 ───────── */

export interface MissionDetail {
  id: string;
  kind: MissionKind;
  name: string;
  status: "live" | "end";
  gifts: number;
  start: string;
  end: string;
  updatedAt: string;
  summary: DetailKpi[];
  /** 참여 방송국 (대결은 2곳) */
  streamers: { name: string; avatar: string; live: boolean; gifts: number; share: number }[];
  /** 후원 참여자 */
  donors: FanRow[];
}

/** 미션 상세 — 미션 랭킹(/soop/mission) 데이터에서 찾고, 없는 id 면 첫 미션을 보여 준다 */
export async function getMissionDetail(id: string): Promise<MissionDetail> {
  const { rows, updatedAt } = await getMissionRanking();
  const m = rows.find((x) => x.id === id) ?? rows[0];
  const split = m.split ?? [m.gifts];
  const streamers = m.streamers.map((name, i) => {
    const si = SOOP_HAND.findIndex((h) => h[0] === name);
    return {
      name,
      avatar: `/images/wind-${((si < 0 ? seedOf(name) : si) % 20) + 1}.jpg`,
      live: si >= 0 ? !SOOP_OFFLINE.has(si + 1) : false,
      gifts: split[i] ?? 0,
      share: Math.round(((split[i] ?? 0) / (m.gifts || 1)) * 1000) / 10,
    };
  });
  const donors = makeFans(`mi${m.id}`, m.gifts * 0.18, 1000, 20);
  const r = rng(`mi${m.id}`);
  const participants = donors.length + Math.floor(r() * 60);
  return {
    id: m.id,
    kind: m.kind,
    name: m.name,
    status: m.status,
    gifts: m.gifts,
    start: m.start,
    end: m.end,
    updatedAt,
    summary: [
      { label: m.status === "live" ? "모금액" : "모금 · 정산액", value: fmt(m.gifts), unit: "개" },
      { label: "참여 방송국", value: fmt(streamers.length), unit: "곳" },
      { label: "후원 참여자", value: fmt(participants), unit: "명" },
      { label: "후원 횟수", value: fmt(donors.reduce((a, d) => a + d.count, 0) + participants), unit: "회" },
    ],
    streamers,
    donors,
  };
}

/* ───────── 방송 리스트 › 방송 상세 (기획서 18차) ───────── */

export interface BroadcastGift {
  id: string;
  name: string;
  avatar?: string;
  private?: boolean;
  amount: number;
  /** "11.29 21:14" */
  at: string;
}

export interface BroadcastDetail {
  /** "11.29 19:30 — 11.30 02:10 (토)" */
  span: string;
  peak: number;
  avg: number;
  /** 시청자 추이 (30분 단위) */
  viewers: number[];
  labels: string[];
  gifts: BroadcastGift[];
}

const hm = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;

/**
 * 방송 한 건의 상세 (끝난 방송만). 같은 채널 · 같은 기록이면 늘 같은 값.
 * 시청자 추이는 30분 단위로 최고 시청자 시점을 중심에 두고, 후원 내역은 합계를 건수로 나눠 최신순으로 정렬한다.
 */
export function broadcastDetail(channelId: string, rec: BroadcastRecord, perCount: number): BroadcastDetail {
  const r = rng(`bd${channelId}${rec.id}`);
  const [mm, dd] = rec.date.split(".").map(Number);
  const startText = rec.time.split("~")[0].trim();
  const [sh, sm] = startText.split(":").map(Number);
  const start = sh * 60 + sm;
  const end = start + rec.minutes;
  const nextDay = end >= 24 * 60;
  const endDate = nextDay ? (() => {
    const t = new Date(Date.UTC(BASE_DATE.y, mm - 1, dd + 1));
    return `${pad(t.getUTCMonth() + 1)}.${pad(t.getUTCDate())}`;
  })() : rec.date;
  const span = `${rec.date} ${hm(start)} — ${endDate} ${hm(end)} (${rec.weekday})`;

  // 시청자 추이: 30분마다
  const n = Math.max(2, Math.round(rec.minutes / 30));
  const peakAt = Math.floor(n * (0.3 + r() * 0.4));
  const viewers = Array.from({ length: n }, (_, i) =>
    Math.max(1, Math.round(rec.peakViewers * (i === peakAt ? 1 : Math.max(0.25, 1 - (Math.abs(i - peakAt) / n) * 1.1)) * (i === peakAt ? 1 : 0.88 + r() * 0.12))),
  );
  const labels = viewers.map((_, i) => hm(start + i * 30));
  const avg = Math.round(viewers.reduce((a, v) => a + v, 0) / n);

  // 후원 내역: 12 ~ 40건, 합계 = 기록의 후원
  const cnt = Math.max(12, Math.min(40, Math.round((rec.minutes / 60) * 5)));
  const fans = makeFans(`bdf${channelId}${rec.id}`, rec.gifts / 6, perCount, cnt);
  const sum = fans.reduce((a, f) => a + f.gifts, 0) || 1;
  const gifts = fans
    .map((f, k) => {
      const at = start + Math.floor(r() * Math.max(1, rec.minutes));
      const day = at >= 24 * 60 ? endDate : rec.date;
      return {
        id: `${f.id}-${k}`,
        name: f.name,
        avatar: f.avatar,
        private: f.private,
        amount: Math.max(1, Math.round((rec.gifts * f.gifts) / sum)),
        at: `${day} ${hm(at)}`,
        sortKey: at,
      };
    })
    .sort((a, b) => b.sortKey - a.sortKey)
    .map((g) => ({ id: g.id, name: g.name, avatar: g.avatar, private: g.private, amount: g.amount, at: g.at }));

  return { span, peak: rec.peakViewers, avg, viewers, labels, gifts };
}
