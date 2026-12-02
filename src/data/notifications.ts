/**
 * 알림 더미 데이터 — 개편 기획서(프로토타입 v3)의 알림 센터 문구 형식을 그대로 썼다.
 * ("○○님이 내 글 '…'에 댓글을 남겼어요", "내 글 '…'이 인기글로 올라갔어요" …)
 *
 * 더미 로그인 회원(김일주)의 안 읽은 알림은 2개 — sitemap.ts 의 DUMMY_USER.unread 와 맞춘다.
 * 읽음 · 삭제는 화면 안에서만 바뀐다.
 */

export type NotiType = "comment" | "like" | "point" | "grade" | "hot" | "notice" | "blind";

export const NOTI_TYPE_LABEL: Record<NotiType, string> = {
  comment: "댓글",
  like: "추천",
  point: "포인트",
  grade: "등급",
  hot: "인기글",
  notice: "공지",
  blind: "운영 조치",
};

export interface Notification {
  id: string;
  type: NotiType;
  text: string;
  href: string;
  /** 몇 분 전 (기준 2026.11.30) */
  minutes: number;
  read: boolean;
}

/** 보관 기준 (기획서: 최근 30일 · 최대 50건) */
export const NOTI_KEEP = { days: 30, max: 50 };

const LIST: Notification[] = [
  { id: "nt1", type: "comment", text: "하늘토끼님이 내 글 '퀵뷰 교환 후기 공유'에 댓글을 남겼어요", href: "/community/post/p1", minutes: 12, read: false },
  { id: "nt2", type: "like", text: "내 글 '퀵뷰 교환 후기 공유'가 추천을 10개 받았어요", href: "/community/post/p1", minutes: 48, read: false },
  { id: "nt3", type: "point", text: "출석 체크로 50P가 적립됐어요", href: "/me/points", minutes: 190, read: true },
  { id: "nt4", type: "hot", text: "내 글 '퀵뷰 교환 후기 공유'이 인기글로 올라갔어요", href: "/community/post/p1", minutes: 420, read: true },
  { id: "nt5", type: "comment", text: "구름빵님이 내 글 '출석 연속 며칠째이신가요'에 댓글을 남겼어요", href: "/community/post/p2", minutes: 1210, read: true },
  { id: "nt6", type: "grade", text: "활동 등급이 Lv.2로 올랐어요", href: "/me/summary", minutes: 1640, read: true },
  { id: "nt7", type: "notice", text: "커뮤니티 운영정책 및 포인트 적립 기준 안내", href: "/support/notices", minutes: 2880, read: true },
  { id: "nt8", type: "point", text: "댓글 작성으로 20P가 적립됐어요", href: "/me/points", minutes: 3020, read: true },
  { id: "nt9", type: "like", text: "내 댓글이 추천을 5개 받았어요", href: "/community/post/p3", minutes: 4100, read: true },
  { id: "nt10", type: "notice", text: "SOOP 계정 연동 및 정보 공개·비공개 설정 안내", href: "/support/notices", minutes: 5760, read: true },
  { id: "nt11", type: "blind", text: "내 글 '점심 메뉴 추천받아요'이 신고 누적으로 블라인드 처리됐어요", href: "/policy", minutes: 8640, read: true },
  { id: "nt12", type: "point", text: "게시글 작성으로 30P가 적립됐어요", href: "/me/points", minutes: 10080, read: true },
];

export async function getNotifications(): Promise<Notification[]> {
  return LIST.map((n) => ({ ...n }));
}
