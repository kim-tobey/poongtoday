/**
 * 엑셀 랭킹 (/excel) 더미 데이터 — SOOP · 펀네이션 · 유튜브 탭
 * - 유튜브 탭: 예전 유튜브(엑셀) 랭킹 화면의 팀 · 금액 그대로 (디자인 원본: design-source/풍투데이 v2 유튜브 랭킹.dc.html)
 * - SOOP · 펀네이션 탭: 기획서 프로토타입 v3 의 엑셀 팀 목록과 수치 규칙
 * - 맨 위 영상 배너: 기획서 엑셀 배너의 유튜브 영상 3개
 * SOOP · 유튜브 값은 "이번 달" 기준이고, 일별 · 지난 달들은 화면에서 결정적으로 만든다.
 * 펀네이션은 크루 랭킹(/funnation/crew)과 같은 수치를 쓴다.
 */
import { EXCEL_TEAMS, getCrewRanking, type CrewRow, type FunFixedPeriod } from "./funnation";
import { hash } from "./rand";

export type ExcelTab = "soop" | "funnation" | "youtube";

export const EXCEL_TABS: readonly { value: ExcelTab; label: string }[] = [
  { value: "soop", label: "SOOP" },
  { value: "funnation", label: "펀네이션" },
  { value: "youtube", label: "유튜브" },
];

export interface ExcelTeamRow {
  id: string;
  name: string;
  avatar: string;
  /** 방송 플랫폼 (SOOP · YouTube · 펀네이션) */
  platforms: string;
  /** 후원 — SOOP 별풍선 개, 그 밖은 원 (이번 달) */
  gifts: number;
}

/** 펀네이션 탭 행: 시청자 · 방송 시간 · 방송 제목까지 */
export interface ExcelFunRow extends ExcelTeamRow {
  maxViewers: number;
  minutes: number;
  /** 현재 시청자 (실시간) */
  viewers: number;
  /** 지금 방송 제목 (실시간) */
  title: string;
  tag: "엑셀" | "토크";
  live: boolean;
}

/** 맨 위 영상 배너 슬라이드 (유튜브 영상 id · 고정 제목 · 채널명) */
export interface ExcelHeroSlide {
  vid: string;
  title: string;
  channel: string;
}

export interface ExcelRanking {
  /** SOOP · 유튜브 탭 (이번 달 기준) */
  teams: Record<Exclude<ExcelTab, "funnation">, ExcelTeamRow[]>;
  /** 펀네이션 탭: 기간별 · 실시간 */
  fun: { byPeriod: Record<FunFixedPeriod, ExcelFunRow[]>; byMonth: ExcelFunRow[][]; live: ExcelFunRow[] };
  hero: { slides: ExcelHeroSlide[]; url: string };
}

/** 유튜브: 엑셀별 YouTube 슈퍼챗 합계 (이번 달, 원) — 예전 유튜브 랭킹 화면 그대로 */
const YOUTUBE_BASE: [string, number][] = [
  ["YM상사", 1940813768], ["라인업컴퍼니", 1467642252], ["홍앤터", 784390665], ["[유엔터] 모험컴퍼니", 776449418], ["콘텐", 767613403],
  ["지노에이블", 703245580], ["석원하니", 607303239], ["드래곤 에이블", 598161449], ["노블엔스테이블", 507660762], ["로얄골레스 (왕,수,고)", 491093591],
  ["스타피데이블", 490618223], ["SM상사", 440299431], ["어썸스쿨 AWESOME SCHOOL", 396119810], ["kp컴퍼니", 382773682], ["하나트렌드스 하하", 374416389],
  ["에스에이블", 352419317], ["아랜엑스테이블", 348158231], ["YC에이블", 336500177], ["NU컴퍼니", 283005800], ["케이에이블", 255015200],
  ["슬리밍", 237818569], ["HM엔터", 191436145], ["더크의로테이블", 180573218], ["리치에이블", 177214206], ["원투까롱_랜딩", 167072000],
  ["한성에이블", 166066682], ["엑스에이블_917", 154466822], ["떠나스테이블", 136495700], ["해혼이컴퍼니 라온에이블", 134673992], ["대리그데이블", 112408139],
  ["CH상사", 97727934], ["엠비크루", 97310800], ["지스본", 95487600], ["메가스테이블", 77688669], ["정화P엔테이블", 65161300],
  ["윈즈에이블", 62775416], ["하이킨스", 45413100], ["트리오스테이블", 44182994], ["YJ엔터테인먼트", 43199111], ["스타일크루 STYLE CREW", 39077000],
  ["[SoL]족장크리에이트", 33032200], ["HM크루", 33003300], ["루가상사", 31073300], ["신체케어이블", 27227158], ["온보인컴퍼니", 12711500],
  ["YS컴퍼니", 10119100], ["퍼퓸스쿨", 8414250], ["러브이크루", 5703800], ["골드에이블", 524000], ["[DE엔터] 은정은", 0],
];

/** 기획서 엑셀 배너 영상 3개 (제목은 유튜브 원제 대신 고정 문구) */
const HERO_SLIDES: ExcelHeroSlide[] = [
  { vid: "bcA0LNHAhLo", title: "YM상사 시즌7 11화 조기퇴근데이 (11.21 15:51)", channel: "엑셀방송" },
  { vid: "MPyvBYaCoLc", title: "김인호x이노레이블 시즌3 1화 뉴멤버데이", channel: "엑셀방송" },
  { vid: "H8Gu1XYh_BE", title: "방앗간 4화 엽전쟁탈전 다우닝x혜루찡x이나x지니x하온x유누x미도x선하x핵찌x유이...", channel: "엑셀방송" },
];

const funRow = (c: CrewRow): ExcelFunRow => ({
  id: `ex-f-${c.id}`,
  name: c.name,
  avatar: c.avatar,
  platforms: `펀네이션 · ${c.platforms}`,
  gifts: c.gifts,
  maxViewers: c.maxViewers,
  minutes: c.minutes,
  viewers: c.viewers,
  title: c.title,
  tag: c.tag,
  live: c.live,
});

export async function getExcelRanking(): Promise<ExcelRanking> {
  const crew = await getCrewRanking();

  // SOOP: SOOP 에서 송출하는 팀만, 후원 개수 (기획서: 10,680,284 × 0.9^순위)
  const soop = EXCEL_TEAMS.filter((x) => x.platforms.includes("SOOP")).map((x, i) => ({
    id: `ex-s-${x.id}`,
    name: x.name,
    avatar: x.avatar,
    platforms: x.platforms,
    gifts: Math.round(10680284 * Math.pow(0.9, i) * (0.95 + hash(i, 210) * 0.1)),
  }));

  const youtube = YOUTUBE_BASE.map(([name, amount], i) => ({
    id: `ex-y-${i}`,
    name,
    avatar: `/images/wind-${((i * 3) % 20) + 1}.jpg`,
    platforms: "YouTube",
    gifts: amount,
  }));

  return {
    teams: { soop, youtube },
    fun: {
      byPeriod: {
        day: crew.byPeriod.day.map(funRow),
        yday: crew.byPeriod.yday.map(funRow),
        month: crew.byPeriod.month.map(funRow),
        lmonth: crew.byPeriod.lmonth.map(funRow),
      },
      byMonth: crew.byMonth.map((rows) => rows.map(funRow)),
      live: crew.live.map(funRow),
    },
    hero: { slides: HERO_SLIDES, url: "https://www.funnation.co.kr/lives/funnation" },
  };
}
