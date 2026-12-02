/**
 * 내 정보(마이) 더미 데이터 — 더미 로그인 회원 김일주 기준
 * 포인트 내역 · 교환 내역 · 즐겨찾기 · 내 활동 · 공개 설정.
 * 내용은 개편 기획서(프로토타입 v3)의 seedLedger · exch · memberUser 를 기준일 2026.11.30 에 맞춰 옮겼다.
 */
import { DUMMY_USER } from "@/lib/sitemap";
import { DUMMY_TOTAL } from "./shop";

export type MeTab = "summary" | "favorites" | "points" | "exchanges" | "activity" | "account" | "withdraw";

/** 내 정보 탭 7개 (순서 = 메뉴 순서) */
export const ME_TABS: { key: MeTab; label: string }[] = [
  { key: "summary", label: "내 정보" },
  { key: "favorites", label: "즐겨찾기" },
  { key: "points", label: "포인트 내역" },
  { key: "exchanges", label: "교환 내역" },
  { key: "activity", label: "내 활동" },
  { key: "account", label: "회원정보 수정" },
  { key: "withdraw", label: "회원 탈퇴" },
];

export function isMeTab(v: string): v is MeTab {
  return ME_TABS.some((t) => t.key === v);
}

export type LedgerType = "적립" | "사용" | "회수" | "소멸" | "환원" | "보류";

export interface LedgerRow {
  id: string;
  /** "11.30 09:05" */
  at: string;
  /** 며칠 전 (기간 필터용, 기준일 2026.11.30 = 0) */
  daysAgo: number;
  type: LedgerType;
  text: string;
  amount: number;
  /** 거래 뒤 잔액 (보류는 null) */
  balance: number | null;
}

export type ExchangeStatus = "REQUESTED" | "ISSUED" | "REVEALED" | "CANCELED" | "FAILED";

export const EXCHANGE_STATUS_LABEL: Record<ExchangeStatus, string> = {
  REQUESTED: "신청완료",
  ISSUED: "지급완료",
  REVEALED: "코드 확인됨",
  CANCELED: "취소됨",
  FAILED: "지급실패 · 환원됨",
};

export interface ExchangeRow {
  id: string;
  name: string;
  price: number;
  status: ExchangeStatus;
  /** 확인한 코드 (REVEALED 만) */
  code: string;
  at: string;
}

export interface FavoriteRow {
  id: string;
  kind: "streamer" | "donor";
  name: string;
  /** @아이디 또는 플랫폼 */
  handle: string;
  avatar?: string;
  live?: boolean;
  /** 비공개로 바뀐 후원자 */
  private?: boolean;
  href: string;
}

export interface ActivityRow {
  id: string;
  title: string;
  board: string;
  at: string;
  /** 댓글이면 댓글 내용 */
  quote?: string;
  href: string;
}

export interface PrivacyOption {
  key: string;
  label: string;
  desc: string;
  on: boolean;
}

export interface MemberData {
  nick: string;
  id: string;
  /** 가려진 이메일 */
  email: string;
  joined: string;
  level: number;
  held: number;
  total: number;
  expiring: number;
  unread: number;
  soopLinked: boolean;
  /** 닉네임은 30일에 한 번 */
  nickChangeDays: number;
  ledger: LedgerRow[];
  exchanges: ExchangeRow[];
  favorites: FavoriteRow[];
  activity: { posts: ActivityRow[]; comments: ActivityRow[]; likes: ActivityRow[] };
  privacy: PrivacyOption[];
  favMax: number;
}

const LEDGER: LedgerRow[] = [
  { id: "l1", at: "11.30 09:05", daysAgo: 0, type: "적립", text: "게시글 조회 · 후원 시급 계산법 정리", amount: 10, balance: 3260 },
  { id: "l2", at: "11.29 22:10", daysAgo: 1, type: "적립", text: "출석", amount: 50, balance: 3250 },
  { id: "l3", at: "11.27 09:10", daysAgo: 3, type: "회수", text: "게시글 삭제(24시간 내)", amount: -30, balance: 3200 },
  { id: "l4", at: "11.26 20:41", daysAgo: 4, type: "적립", text: "댓글 작성 · 신작 게임 같이 할 사람", amount: 20, balance: 3230 },
  { id: "l5", at: "11.23 10:00", daysAgo: 7, type: "보류", text: "게시글 조회 (확인 중인 적립)", amount: 10, balance: null },
  { id: "l6", at: "10.31 00:00", daysAgo: 30, type: "소멸", text: "유효기간 만료", amount: -80, balance: 3210 },
  { id: "l7", at: "10.15 08:30", daysAgo: 46, type: "사용", text: "SOOP 퀵뷰 7일 교환", amount: -4000, balance: 3290 },
  { id: "l8", at: "09.03 11:20", daysAgo: 88, type: "환원", text: "SOOP 퀵뷰 플러스 7일 지급 실패 환원", amount: 5000, balance: 7290 },
];

const EXCHANGES: ExchangeRow[] = [
  { id: "X1015", name: "SOOP 퀵뷰 7일", price: 4000, status: "REVEALED", code: "ABCD-EFGH-IJKL", at: "10.15 08:30" },
  { id: "X0903", name: "SOOP 퀵뷰 플러스 7일", price: 5000, status: "FAILED", code: "", at: "09.03 11:20" },
];

const FAVORITES: FavoriteRow[] = [
  { id: "f1", kind: "streamer", name: "커맨더지코", handle: "@commanderjico", avatar: "/images/avatar-1.jpg", live: true, href: "/streamer/s16" },
  { id: "f2", kind: "streamer", name: "[BJ]케이", handle: "@bjkay", avatar: "/images/avatar-2.jpg", href: "/streamer/s16" },
  { id: "f3", kind: "streamer", name: "남순", handle: "@namsoon", avatar: "/images/avatar-3.jpg", live: true, href: "/streamer/s16" },
  { id: "f4", kind: "streamer", name: "『도아』", handle: "@doa", avatar: "/images/avatar-4.jpg", href: "/streamer/s16" },
  { id: "f5", kind: "donor", name: "셀럽♡아왕츄", handle: "SOOP", avatar: "/images/don-1.jpg", href: "/donor/d1" },
  { id: "f6", kind: "donor", name: "꿀벙.", handle: "SOOP", avatar: "/images/don-2.jpg", href: "/donor/d1" },
  { id: "f7", kind: "donor", name: "", handle: "", private: true, href: "/donor/d1" },
];

const ACTIVITY: MemberData["activity"] = {
  posts: [
    { id: "a1", title: "퀵뷰 교환 후기 공유", board: "SOOP", at: "11.28 21:14", href: "/community/post/p1" },
    { id: "a2", title: "오늘 엑셀 대전 결과 공유", board: "엑셀", at: "11.24 23:02", href: "/community/post/p2" },
  ],
  comments: [
    { id: "c1", title: "후원 시급 계산법 정리", board: "SOOP", at: "11.30 09:12", quote: "오 정보 감사합니다!", href: "/community/post/p3" },
    { id: "c2", title: "신작 게임 같이 할 사람", board: "게임", at: "11.26 20:41", quote: "저도 그렇게 생각해요", href: "/community/post/p2" },
    { id: "c3", title: "이번 주 엑셀 일정 정리", board: "엑셀", at: "11.22 18:05", quote: "다음 방송도 기대되네요", href: "/community/post/p1" },
  ],
  likes: [
    { id: "k1", title: "대결 미션 승부 예측해봐요", board: "SOOP", at: "11.29 13:40", href: "/community/post/p1" },
    { id: "k2", title: "펀네이션 랭킹 보는 법 정리 (실시간·랭킹·히스토리)", board: "펀네이션", at: "11.25 10:22", href: "/community/post/p3" },
  ],
};

const PRIVACY: PrivacyOption[] = [
  { key: "nick", label: "닉네임 비공개", desc: "랭킹 · 검색 · 상세에서 닉네임이 숨겨져요", on: true },
  { key: "amount", label: "후원 금액 비공개", desc: "내 후원 금액이 다른 사람에게 보이지 않아요", on: true },
  { key: "history", label: "후원 기록 비공개", desc: "후원자 상세의 후원 기록 · 후원한 방송국이 숨겨져요", on: true },
  { key: "ai", label: "AI 분석 비공개", desc: "AI 요약을 나만 볼 수 있어요", on: true },
];

export async function getMemberData(): Promise<MemberData> {
  return {
    nick: DUMMY_USER.nickname,
    id: "poongtouser",
    email: "poo*****@example.com",
    joined: "2026.10.21",
    level: DUMMY_USER.level,
    held: DUMMY_USER.points,
    total: DUMMY_TOTAL,
    expiring: 120,
    unread: DUMMY_USER.unread,
    soopLinked: false,
    nickChangeDays: 30,
    ledger: LEDGER,
    exchanges: EXCHANGES,
    favorites: FAVORITES,
    activity: ACTIVITY,
    privacy: PRIVACY,
    favMax: 100,
  };
}
