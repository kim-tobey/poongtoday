/**
 * 포인트 상점 더미 데이터 — 포인트 얻는 방법 · 활동 등급 · 퀵뷰 상품 · 교환 규칙
 * 내용은 개편 기획서(프로토타입 v3)의 CFG.missions · grades · products · exchange 값 그대로.
 * 서버 없이 화면만 만든다 (교환은 화면 상태로만).
 */
import { DUMMY_USER } from "@/lib/sitemap";

/** 활동 등급 Lv.1~7 — 누적 획득 포인트 구간 (max 는 다음 등급 min - 1, 마지막은 null) */
export interface Grade {
  level: number;
  name: string;
  min: number;
  max: number | null;
}

const GRADE_MINS = [0, 2001, 6001, 10001, 25001, 40001, 50001];

export const GRADES: Grade[] = GRADE_MINS.map((min, i) => ({
  level: i + 1,
  name: `Lv.${i + 1}`,
  min,
  max: i < GRADE_MINS.length - 1 ? GRADE_MINS[i + 1] - 1 : null,
}));

/** 누적 포인트 → 현재 등급 · 다음 등급까지 */
export function gradeOf(total: number) {
  let idx = 0;
  GRADES.forEach((g, i) => {
    if (total >= g.min) idx = i;
  });
  const cur = GRADES[idx];
  const next = GRADES[idx + 1] ?? null;
  const pct = next ? Math.round(((total - cur.min) / (next.min - cur.min)) * 100) : 100;
  return { cur, next, toNext: next ? next.min - total : 0, pct };
}

export type MissionKey = "attend" | "view" | "write" | "comment" | "profile";

/** 포인트 미션 (출석 50P, 나머지 4종은 각 일 최대 5회 · 매일 00:00 초기화) */
export interface PointMission {
  key: MissionKey;
  name: string;
  desc: string;
  pt: number;
  /** 하루 최대 횟수 */
  cap: number;
  /** 오늘 한 횟수 (더미) */
  done: number;
  /** 하러가기 주소 (출석은 화면 안 버튼) */
  href?: string;
  /** 하러가기 버튼 글자 */
  action: string;
}

export interface Product {
  id: string;
  name: string;
  short: string;
  /** 카드 위 영문 꼬리표 */
  label: string;
  days: number;
  price: number;
  plus: boolean;
}

/** 교환 규칙 — 한 달 1회 · 가입 7일 후 · 연동 72시간 후 · 신청 후 7일 안 취소 */
export const EXCHANGE_RULES = { monthlyLimit: 1, minJoinDays: 7, linkWaitHours: 72, cancelDays: 7 };

export interface ShopData {
  /** 보유(사용 가능) 포인트 */
  held: number;
  /** 누적 획득 포인트 (등급 기준) */
  total: number;
  /** 30일 안에 소멸 예정 */
  expiring: number;
  /** 이번 달 교환 횟수 */
  monthExchanges: number;
  /** SOOP 계정 연동 여부 (더미 회원은 아직 안 함) */
  soopLinked: boolean;
  missions: PointMission[];
  grades: Grade[];
  products: Product[];
  rules: typeof EXCHANGE_RULES;
}

/** 더미 회원의 누적 획득 포인트 (기획서 memberUser.total) */
export const DUMMY_TOTAL = 14970;

export async function getShopData(): Promise<ShopData> {
  return {
    held: DUMMY_USER.points,
    total: DUMMY_TOTAL,
    expiring: 120,
    monthExchanges: 0,
    soopLinked: false,
    missions: [
      { key: "attend", name: "출석체크", desc: "풍투데이에 방문하고 출석을 남겨보세요. 매일 00시 초기화", pt: 50, cap: 1, done: 0, action: "출석하기" },
      { key: "view", name: "게시글 조회", desc: "커뮤니티에서 서로 다른 글을 10초 이상 읽으면 적립돼요.", pt: 10, cap: 5, done: 2, href: "/community/live", action: "하러가기" },
      { key: "write", name: "게시글 작성", desc: "제목 2자 · 본문 10자 이상. 24시간 안에 삭제하면 회수돼요.", pt: 30, cap: 5, done: 0, href: "/community/write", action: "하러가기" },
      { key: "comment", name: "댓글 작성", desc: "서로 다른 글에 5자 이상. 내 글에 단 댓글은 적립되지 않아요.", pt: 20, cap: 5, done: 1, href: "/community/live", action: "하러가기" },
      { key: "profile", name: "스트리머 · 후원자 조회", desc: "스트리머 · 후원자 상세를 5초 이상 보면 적립돼요.", pt: 10, cap: 5, done: 3, href: "/soop/broadcast", action: "하러가기" },
    ],
    grades: GRADES,
    products: [
      { id: "G01", name: "SOOP 퀵뷰 7일", short: "퀵뷰 7일", label: "QUICK VIEW", days: 7, price: 4000, plus: false },
      { id: "G02", name: "SOOP 퀵뷰 플러스 7일", short: "퀵뷰 플러스 7일", label: "QUICK VIEW PLUS", days: 7, price: 5000, plus: true },
    ],
    rules: EXCHANGE_RULES,
  };
}
