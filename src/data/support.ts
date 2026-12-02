/**
 * 고객센터 · 공지사항 · 업데이트 · 서비스 상태 더미 데이터
 *
 * 문의 유형 6종 · 바로가기 · 서비스 상태 항목 · 첫 공지 문구는 개편 기획서(프로토타입 v3) 그대로.
 * 나머지 공지 · 업데이트 · 장애 기록 · 내 문의 내역은 화면 확인용 예시다.
 */

/* ───────── 고객센터 · 문의 ───────── */

export type InquiryType = "bug" | "data" | "account" | "idea" | "biz" | "privacy";

export interface InquiryTypeInfo {
  key: InquiryType;
  label: string;
  desc: string;
}

export const INQUIRY_TYPES: InquiryTypeInfo[] = [
  { key: "bug", label: "오류 제보", desc: "이용 중 발견한 오류나 깨진 화면을 알려 주세요." },
  { key: "data", label: "데이터 정정 요청", desc: "잘못 표시된 방송·후원 데이터의 정정을 요청해요." },
  { key: "account", label: "계정·로그인 문의", desc: "가입, 로그인, SOOP 계정 연동 관련 문의예요." },
  { key: "idea", label: "건의 사항", desc: "추가되었으면 하는 기능이나 개선 아이디어를 남겨 주세요." },
  { key: "biz", label: "광고·제휴 문의", desc: "광고 게재와 제휴·협업 관련 문의예요." },
  { key: "privacy", label: "개인정보·권리 관련 요청", desc: "열람·정정·삭제·처리정지 등 개인정보 권리 행사 요청이에요." },
];

export const SUPPORT_LINKS = [
  { href: "/health", label: "서비스 상태", desc: "지금 서비스가 정상인지 확인해요." },
  { href: "/support/notices", label: "공지사항", desc: "서비스 소식과 안내를 모았어요." },
  { href: "/support/updates", label: "업데이트", desc: "새 기능과 개선 내용을 알려 드려요." },
];

export interface MyInquiry {
  no: string;
  type: InquiryType;
  title: string;
  date: string;
  status: "received" | "answered";
}

const MY_INQUIRIES: MyInquiry[] = [
  { no: "Q20261128-002", type: "data", title: "어제 방송 시간이 실제보다 짧게 나와요", date: "2026.11.28", status: "received" },
  { no: "Q20261115-011", type: "account", title: "SOOP 계정 연동 코드가 확인되지 않아요", date: "2026.11.15", status: "answered" },
];

export async function getMyInquiries(): Promise<MyInquiry[]> {
  return MY_INQUIRIES;
}

/** 문의 입력 제한 (기획서) */
export const INQUIRY_RULES = { titleMin: 2, titleMax: 50, bodyMin: 10, bodyMax: 2000 };

/* ───────── 공지사항 ───────── */

export interface Notice {
  id: string;
  title: string;
  date: string;
  edited?: string;
  pinned?: boolean;
  body: string[];
}

const NOTICES: Notice[] = [
  {
    id: "1",
    title: "SOOP 계정 연동·정보 공개 설정 안내",
    date: "2026.10.20",
    edited: "2026.10.21",
    pinned: true,
    body: [
      "풍투데이에서 내 SOOP 계정을 연동하면 포인트 교환 상품(SOOP 퀵뷰)을 받을 수 있어요. 연동과 공개 설정은 로그인 후 내 정보에서 할 수 있어요.",
      "내 정보 > SOOP 연동: 연동 코드를 방송국 소개에 입력해 본인 계정임을 확인해요. 연동 후 72시간이 지나면 교환할 수 있어요.",
      "내 정보 > 공개 설정: 닉네임·후원 금액·후원한 스트리머·후원 내역·AI 분석 공개 여부를 항목별로 정해요. 비공개로 바꾸면 랭킹과 상세에서 “비공개 후원자”로 표시돼요.",
    ],
  },
  {
    id: "2",
    title: "커뮤니티 운영정책 및 포인트 적립 기준 안내",
    date: "2026.11.29",
    pinned: true,
    body: [
      "커뮤니티 운영정책을 안내드립니다. 욕설·비하, 스팸·광고, 개인정보 노출은 금지돼요.",
      "포인트: 출석 50P, 게시글 조회 10P(일 최대 5회), 게시글 작성 30P(일 최대 5회), 댓글 20P(일 최대 5회), 스트리머·후원자 조회 10P(일 최대 5회). 하루 최대 400P까지 적립돼요.",
      "본인 글에 단 댓글은 적립되지 않아요.",
    ],
  },
  {
    id: "3",
    title: "미니게임(beta) 주간 랭킹 오픈",
    date: "2026.11.24",
    body: [
      "사이트에 머무는 동안 즐길 수 있는 미니게임 ‘풍투 러너’를 시범 공개했어요.",
      "주간 랭킹은 매주 월요일 00:00에 초기화돼요. 랭킹 등록은 로그인 회원만 할 수 있고, 미니게임으로는 포인트가 적립되지 않아요.",
    ],
  },
  {
    id: "4",
    title: "12월 2일(화) 새벽 서버 점검 안내",
    date: "2026.11.27",
    body: [
      "더 안정적인 서비스를 위해 12월 2일(화) 04:00~05:00 서버 점검을 진행해요.",
      "점검 중에는 통계·랭킹 갱신이 잠시 멈추고, 로그인과 커뮤니티 글쓰기를 이용할 수 없어요. 점검 상황은 서비스 상태 화면에서 확인할 수 있어요.",
    ],
  },
  {
    id: "5",
    title: "풍투데이 새 디자인 적용 안내",
    date: "2026.11.30",
    body: [
      "풍투데이 화면이 새 디자인으로 바뀌었어요. 메뉴가 SOOP 데이터 · 펀네이션 데이터 · 엑셀 랭킹 · 커뮤니티 · 포인트 상점 · 미니게임으로 정리됐어요.",
      "예전 주소로 들어와도 새 주소로 이동해요. 불편한 점은 고객센터 문의하기로 알려 주세요.",
    ],
  },
];

export async function getNotices(): Promise<Notice[]> {
  return [...NOTICES].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date));
}

/* ───────── 업데이트 ───────── */

export interface UpdateNote {
  version: string;
  date: string;
  title: string;
  items: { kind: "new" | "improve" | "fix"; text: string }[];
}

const UPDATES: UpdateNote[] = [
  {
    version: "v2.4",
    date: "2026.12.01",
    title: "회원 기능 · 커뮤니티 · 고객센터",
    items: [
      { kind: "new", text: "커뮤니티 게시판 11개와 실시간 인기글을 열었어요." },
      { kind: "new", text: "포인트 상점 · 미니게임(beta) · 내 정보 화면을 추가했어요." },
      { kind: "new", text: "알림 · 검색 · 고객센터 · 서비스 상태 화면을 추가했어요." },
    ],
  },
  {
    version: "v2.3",
    date: "2026.12.01",
    title: "상세 화면",
    items: [
      { kind: "new", text: "스트리머 · 유튜브 채널 · 후원자 · 미션 상세 화면을 추가했어요." },
      { kind: "improve", text: "팬 랭킹을 실시간 / 월별로 볼 수 있어요." },
    ],
  },
  {
    version: "v2.2",
    date: "2026.12.01",
    title: "랭킹 화면 개편",
    items: [
      { kind: "improve", text: "SOOP · 유튜브 · 치지직 방송 · 큰손 랭킹을 같은 화면 구성으로 맞췄어요." },
      { kind: "new", text: "펀네이션 크루 · 개인방송 · 큰손 랭킹과 엑셀 랭킹을 추가했어요." },
      { kind: "fix", text: "순위 변동이 실제보다 크게 보이던 문제를 고쳤어요." },
    ],
  },
  {
    version: "v2.1",
    date: "2026.12.01",
    title: "홈 · 추천 라이브",
    items: [
      { kind: "new", text: "홈에 오늘의 지표, 1시간 풍력 TOP 10, HOT 라이브를 넣었어요." },
      { kind: "new", text: "추천 라이브 화면을 추가했어요." },
    ],
  },
  {
    version: "v2.0",
    date: "2026.11.30",
    title: "새 디자인 · 메뉴 구조",
    items: [
      { kind: "improve", text: "펀네이션 v2.0 디자인 시스템을 적용하고 라이트 테마를 추가했어요." },
      { kind: "improve", text: "메뉴를 SOOP 데이터 · 펀네이션 데이터 · 엑셀 랭킹 · 커뮤니티 · 포인트 상점 · 미니게임으로 정리했어요." },
    ],
  },
];

export async function getUpdates(): Promise<UpdateNote[]> {
  return UPDATES;
}

/* ───────── 서비스 상태 ───────── */

export type HealthStatus = "ok" | "maint" | "check" | "na";

export const HEALTH_LABEL: Record<HealthStatus, string> = { ok: "정상", maint: "점검 중", check: "확인 중", na: "미제공" };

export interface HealthItem {
  name: string;
  desc: string;
  status: HealthStatus;
}

export interface Incident {
  date: string;
  title: string;
  target: string;
  duration: string;
  status: "resolved" | "planned";
  desc: string;
}

export interface HealthData {
  checkedAt: string;
  items: HealthItem[];
  incidents: Incident[];
}

const SERVICES: HealthItem[] = [
  { name: "웹사이트", desc: "화면과 페이지 로딩", status: "ok" },
  { name: "통계", desc: "SOOP·YouTube·치지직 통계 집계", status: "ok" },
  { name: "랭킹", desc: "방송·후원자·미션·엑셀(펀네이션) 랭킹", status: "ok" },
  { name: "계정·로그인", desc: "가입과 로그인, 계정 연동", status: "ok" },
  { name: "커뮤니티", desc: "게시글·댓글·갤러리", status: "ok" },
  { name: "실시간 후원 알림", desc: "후원 관측과 알림 전달", status: "ok" },
  { name: "고객센터", desc: "문의 접수와 공지", status: "ok" },
  { name: "외부 조회 API", desc: "외부 서비스에서 데이터를 조회하는 기능", status: "na" },
  { name: "SOOP 데이터 수집", desc: "방송·후원 공개 데이터 수집", status: "maint" },
];

const INCIDENTS: Incident[] = [
  { date: "2026.11.30 03:00", title: "SOOP 데이터 수집 정기 점검", target: "SOOP 데이터 수집", duration: "진행 중", status: "planned", desc: "수집 서버 정기 점검 중이에요. 점검이 끝나면 빠진 구간을 다시 채워요." },
  { date: "2026.11.28 21:40", title: "통계 집계 지연", target: "통계", duration: "22분", status: "resolved", desc: "방송이 몰린 시간대에 5분 단위 통계 갱신이 늦어졌어요. 집계 서버를 늘려 해결했어요." },
  { date: "2026.11.21 14:05", title: "로그인 일시 오류", target: "계정·로그인", duration: "9분", status: "resolved", desc: "일부 이용자의 로그인이 실패했어요. 인증 설정을 되돌려 해결했어요." },
  { date: "2026.11.12 02:00", title: "커뮤니티 이미지 업로드 지연", target: "커뮤니티", duration: "35분", status: "resolved", desc: "이미지 첨부가 늦게 올라가는 문제가 있었어요. 저장소 연결을 바꿔 해결했어요." },
];

export async function getHealth(): Promise<HealthData> {
  return { checkedAt: "2026.11.30 17:30", items: SERVICES.map((s) => ({ ...s })), incidents: INCIDENTS };
}
