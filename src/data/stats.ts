/**
 * 플랫폼 통계 (/stats) 목업 데이터.
 * 숫자는 디자인 시안 "풍투데이 v2 플랫폼 통계"의 값을 그대로 옮겼다.
 * 실제 집계 API가 준비되면 getStatsData 안쪽만 fetch로 바꾸면 된다.
 */
import { PLATFORM_META, type DataPlatform } from "@/lib/platforms";
import type { Period } from "./types";

export type StatsPeriod = Extract<Period, "today" | "yesterday">;

/** 0 = 별풍선, 1 = 시청자, 2 = 방송 수 */
export type MetricKey = "balloon" | "viewer" | "broadcast";

export interface StatsKpi {
  key: MetricKey;
  label: string; // 전체 별풍선
  short: string; // 별풍선 (모바일)
  value: number;
  subLabel: string; // 오늘 누적 별풍선
  sub: number;
}

export interface StatsCard {
  key: MetricKey;
  title: string;
  mainLabel: string;
  main: number;
  subs: { label: string; short: string; value: number }[];
}

/** 24시간을 20분 단위로 나눈 72개 구간 */
export interface StatsChart {
  balloons: number[]; // 구간별 별풍선
  viewers: number[]; // 구간별 시청자
  broadcasts: number[]; // 구간별 방송 수
  xLabels: string[];
}

export interface CategoryStat {
  rank: number;
  name: string;
  balloon: number;
  viewer: number;
  broadcast: number;
}

/** 플랫폼별 지표 이름 (SOOP 별풍선 · 유튜브 후원 · 치지직 치즈) */
export interface StatsLabels {
  balloon: string;
  viewer: string;
  broadcast: string;
  /** 후원 단위 */
  unit: string;
}

export interface StatsData {
  platform: DataPlatform;
  labels: StatsLabels;
  period: StatsPeriod;
  updatedAt: string; // "08.31 21:40"
  kpis: StatsKpi[];
  cards: StatsCard[];
  chart: StatsChart;
  categories: CategoryStat[];
  totals: Record<MetricKey, number>;
  maxes: Record<MetricKey, number>;
}

// [이름, 별풍선, 시청자, 방송 수]
const CATS: [string, number, number, number][] = [
  ["버추얼", 47555, 2600, 85], ["종합게임", 10645, 5126, 38], ["토크/캠방", 7311, 14472, 106], ["PUBG: 배틀그라운드", 3997, 704, 70], ["스타크래프트", 2123, 519, 10],
  ["먹방/쿡방", 1070, 879, 20], ["서든어택", 574, 359, 43], ["마인크래프트", 198, 1264, 26], ["FC 온라인", 164, 3049, 14], ["취미", 131, 467, 56], ["낚시/아웃도어", 112, 22, 2], ["리그 오브 레전드", 102, 449, 42],
  ["여행", 67, 868, 28], ["음악/댄스", 29, 74, 12], ["수다", 23, 213, 19], ["이터널 리턴", 20, 113, 1], ["음악 스토리", 10, 1192, 33], ["발로란트", 10, 63, 3], ["라디오", 7, 275, 20],
  ["뷰티", 4, 1020, 1], ["메이플스토리 월드", 0, 877, 9], ["Arirang TV", 0, 941, 10], ["YTN LIVE", 0, 352, 7], ["메이플스토리", 0, 223, 9], ["시사", 0, 133, 1], ["정주행", 0, 331, 21],
  ["경제", 0, 177, 3], ["아프리카 리빙", 0, 106, 1], ["전국노래자랑", 0, 84, 7], ["연합뉴스", 0, 78, 4], ["세븐나이츠 리버스", 0, 45, 1], ["금융", 0, 50, 2], ["국내토론", 0, 35, 1],
  ["토크/좋아요", 0, 58, 7], ["그랜드 테프트 오토 V", 0, 37, 7], ["김정남부선", 0, 47, 5], ["별의커비", 0, 40, 4], ["MBN", 0, 24, 2], ["월드 오브 워크래프트", 0, 18, 1], ["배틀그라운드 모바일", 0, 25, 3],
];

/* 디자인 스크립트와 같은 의사난수 · 시계열 */
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
}

function series(n: number, seed: number, fn: (t: number) => number, noise: number) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => Math.max(0.02, fn(i / (n - 1)) + (r() - 0.5) * noise));
}

/** 정규화된 시계열을 [lo, hi] 범위 정수로 */
function toRange(values: number[], lo: number, hi: number) {
  const mn = Math.min(...values);
  const mx = Math.max(...values);
  const sp = mx - mn || 1;
  return values.map((v) => Math.round(lo + ((v - mn) / sp) * (hi - lo)));
}

function buildChart(period: StatsPeriod): StatsChart {
  const y = period === "yesterday";
  const bars = series(72, y ? 113 : 71, (t) => 0.35 + 0.5 * Math.pow(Math.sin(Math.PI * t), 3) + (t > 0.3 && t < 0.33 ? 1.2 : 0), 0.5);
  const view = series(72, y ? 57 : 29, (t) => Math.exp(-Math.pow((t - (y ? 0.5 : 0.45)) / 0.2, 2)), 0.04);
  const live = series(72, y ? 91 : 43, (t) => Math.exp(-Math.pow((t - (y ? 0.52 : 0.47)) / 0.22, 2)) * 0.92, 0.04);
  const bmx = Math.max(...bars);
  const peakSlot = y ? 3900 : 4200;
  return {
    balloons: bars.map((v) => Math.round((v / bmx) * peakSlot)),
    viewers: toRange(view, y ? 21400 : 22800, y ? 41288 : 38020),
    broadcasts: toRange(live, y ? 512 : 498, y ? 861 : 835),
    xLabels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00", y ? "24:00" : "지금"],
  };
}

const PERIOD = {
  today: {
    updatedAt: "08.31 21:40",
    kpis: [17165, 37702, 827],
    cards: [
      { title: "별풍선 통계", mainLabel: "누적 별풍선", main: 73621, subs: [["시간 당 평균", "시간 평균", 3068], ["방송 당 평균", "방송 평균", 91], ["시청자 당 평균", "1인 평균", 2]] },
      { title: "시청자 통계", mainLabel: "최고 시청자", main: 38020, subs: [["평균 시청자", "평균", 37314]] },
      { title: "방송 수 통계", mainLabel: "최고 방송 수", main: 835, subs: [["평균 방송 수", "평균", 818]] },
    ],
  },
  yesterday: {
    updatedAt: "08.31 21:40",
    kpis: [15872, 36902, 822],
    cards: [
      { title: "별풍선 통계", mainLabel: "누적 별풍선", main: 68904, subs: [["시간 당 평균", "시간 평균", 2871], ["방송 당 평균", "방송 평균", 84], ["시청자 당 평균", "1인 평균", 2]] },
      { title: "시청자 통계", mainLabel: "최고 시청자", main: 41288, subs: [["평균 시청자", "평균", 36902]] },
      { title: "방송 수 통계", mainLabel: "최고 방송 수", main: 861, subs: [["평균 방송 수", "평균", 822]] },
    ],
  },
} as const;

const KEYS: MetricKey[] = ["balloon", "viewer", "broadcast"];

/** 어제 데이터는 오늘 값에 결정적인 변동을 준 목업 */
function buildCategories(period: StatsPeriod, names: string[] | null, scale: Record<MetricKey, number>): CategoryStat[] {
  const r = rng(period === "yesterday" ? 7 : 1);
  const jitter = (v: number) => (period === "yesterday" ? Math.round(v * (0.82 + r() * 0.36)) : v);
  const src = names ? CATS.slice(0, names.length).map((c, i) => [names[i], c[1], c[2], c[3]] as const) : CATS;
  return src
    .map(([name, b, v, c]) => ({
      name,
      balloon: Math.round(jitter(b) * scale.balloon),
      viewer: Math.round(jitter(v) * scale.viewer),
      broadcast: Math.max(c ? 1 : 0, Math.round(jitter(c) * scale.broadcast)),
    }))
    .sort((a, b) => b.balloon - a.balloon || b.viewer - a.viewer)
    .map((c, i) => ({ ...c, rank: i + 1 }));
}

/**
 * 유튜브 · 치지직은 SOOP 통계 틀에 플랫폼 지표를 대입한 더미 (기획서: "SOOP 통계 틀을 플랫폼 지표로 교체").
 * 배율은 기획서 statsPage() 의 계열 최대값 비율을 따랐다.
 */
const PLATFORM_STATS: Record<DataPlatform, { scale: Record<MetricKey, number>; categories: string[] | null }> = {
  soop: { scale: { balloon: 1, viewer: 1, broadcast: 1 }, categories: null },
  youtube: {
    scale: { balloon: 1200, viewer: 0.42, broadcast: 0.29 },
    categories: ["게임", "음악", "토크", "엑셀 방송", "여행", "요리", "스타크래프트2", "운동", "독서", "코딩", "반려동물", "낚시", "패션/뷰티", "영화"],
  },
  chzzk: {
    scale: { balloon: 90, viewer: 0.27, broadcast: 0.19 },
    categories: ["게임", "버추얼", "토크", "음악", "스포츠", "먹방", "스타크래프트2", "운동", "요리", "독서", "코딩", "여행", "반려동물", "낚시", "패션/뷰티", "영화"],
  },
};

export async function getStatsData(period: StatsPeriod, platform: DataPlatform = "soop"): Promise<StatsData> {
  const p = PERIOD[period];
  const meta = PLATFORM_META[platform];
  const { scale, categories: catNames } = PLATFORM_STATS[platform];
  const labels: StatsLabels = { balloon: meta.gift, viewer: meta.viewerLabel, broadcast: meta.broadcastLabel, unit: meta.unit };
  const sc = (k: MetricKey, v: number) => (k === "balloon" && scale.balloon >= 100 ? Math.round((v * scale[k]) / 100) * 100 : Math.round(v * scale[k]));
  const dayWord = period === "today" ? "오늘" : "어제";
  const categories = buildCategories(period, catNames, scale);
  const totals = { balloon: 0, viewer: 0, broadcast: 0 };
  const maxes = { balloon: 0, viewer: 0, broadcast: 0 };
  for (const c of categories) {
    for (const k of KEYS) {
      totals[k] += c[k];
      maxes[k] = Math.max(maxes[k], c[k]);
    }
  }
  const kpiLabels: Record<MetricKey, [string, string, string]> = {
    balloon: [`전체 ${labels.balloon}`, labels.balloon, `누적 ${labels.balloon}`],
    viewer: [`전체 ${labels.viewer}`, labels.viewer, `최고 ${labels.viewer}`],
    broadcast: [`전체 ${labels.broadcast}`, labels.broadcast, `최고 ${labels.broadcast}`],
  };
  const chart = buildChart(period);
  return {
    platform,
    labels,
    period,
    updatedAt: p.updatedAt,
    kpis: KEYS.map((key, i) => ({
      key,
      label: kpiLabels[key][0],
      short: kpiLabels[key][1],
      value: sc(key, p.kpis[i]),
      subLabel: `${dayWord} ${kpiLabels[key][2]}`,
      sub: sc(key, p.cards[i].main),
    })),
    cards: p.cards.map((c, i) => {
      const key = KEYS[i];
      return {
        key,
        title: `${labels[key]} 통계`,
        mainLabel: kpiLabels[key][2],
        main: sc(key, c.main),
        subs: c.subs.map(([label, short, value]) => ({
          label: label.replace("시청자", labels.viewer).replace("방송 수", labels.broadcast),
          short,
          value: sc(key, value),
        })),
      };
    }),
    chart: {
      ...chart,
      balloons: chart.balloons.map((v) => sc("balloon", v)),
      viewers: chart.viewers.map((v) => sc("viewer", v)),
      broadcasts: chart.broadcasts.map((v) => sc("broadcast", v)),
    },
    categories,
    totals,
    maxes,
  };
}
