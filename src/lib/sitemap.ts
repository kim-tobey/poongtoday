/**
 * 풍투데이 개편 — 사이트 구조 한곳 정리
 *
 * 개편 기획서(프로토타입 v3)의 메뉴 · 화면 목록을 그대로 옮겼다. (디자인 제외, 내용만)
 * 메뉴(헤더 · 모바일 메뉴), 아직 안 만든 화면의 빈 틀, 푸터 링크가 모두 이 파일을 본다.
 * 화면을 하나 완성하면 그 화면의 `phase` 를 지우고(=완성), 실제 page.tsx 를 채우면 된다.
 *
 * 서버 없이 마크업만 한다 — 회원 · 커뮤니티 · 포인트 등도 화면과 더미 데이터로만.
 */

export type Phase = 2 | 3 | 4 | 5;

export interface PageInfo {
  /** 주소 (동적 주소는 :id 처럼 적는다) */
  path: string;
  title: string;
  /** 한 줄 설명 (기획서 문구) */
  desc: string;
  /** 이 화면에 들어갈 내용 (기획서 기준) */
  sections?: string[];
  /** 몇 단계에서 만드는지. 없으면 이미 만든 화면 */
  phase?: Phase;
  /** 소속 메뉴 이름 (헤더의 위치 표시용) */
  group?: string;
}

export const PAGES: PageInfo[] = [
  // ── 홈 ─────────────────────────────
  {
    path: "/",
    title: "홈",
    desc: "오늘의 흐름부터 지금 뜨는 라이브, 커뮤니티 이야기까지.",
    sections: ["오늘의 지표 4개", "시간 풍력 랭킹 10", "라이브 랭킹 3", "오늘의 랭킹 (플랫폼 탭 6개)", "펀네이션 라이브", "SOOP 추천 라이브", "커뮤니티 최신글 · 인기글"],
  },
  {
    path: "/live",
    title: "추천 라이브",
    desc: "지금 방송 중인 추천 라이브를 모아 봐요.",
    sections: ["플랫폼 탭 (전체 · SOOP · 펀네이션)", "라이브 카드 목록"],
  },
  {
    path: "/search",
    title: "검색",
    desc: "스트리머와 후원자를 한 번에 찾아요.",
    sections: ["탭: 전체 · 스트리머 · 후원자", "결과 없음 안내 · 추천 검색어"],
  },

  // ── SOOP 데이터 ─────────────────────
  {
    path: "/soop/data",
    title: "SOOP 통계",
    group: "SOOP 데이터",
    desc: "지금의 후원 · 시청자 · 방송 흐름을 5분 단위로 확인하세요.",
    sections: ["오늘 / 어제", "5분 단위 통합 차트", "후원 · 시청자 · 방송 수 통계", "카테고리 랭킹 (점유율)"],
  },
  {
    path: "/soop/broadcast",
    title: "SOOP 방송 랭킹",
    group: "SOOP 데이터",
    desc: "오늘 가장 주목받는 방송인을 만나보세요.",
    sections: ["실시간 · 랭킹 · 히스토리 탭", "기간 · 카테고리 필터", "TOP 3 (후원 · 시청자 · 시급)", "목록: 후원, 시급, 최고 시청자, 방송 시간, 후원 횟수"],
  },
  {
    path: "/soop/donor",
    title: "SOOP 큰손 랭킹",
    group: "SOOP 데이터",
    desc: "후원 흐름과 큰손의 활동을 한눈에.",
    sections: ["랭킹 · 히스토리 · AI 분석 탭", "목록: 총 후원, 후원 횟수, 후원을 보낸 방송 수, 최대 한방, 가장 많이 보낸 스트리머", "비공개 후원자 표시"],
  },
  {
    path: "/soop/mission",
    title: "SOOP 미션 랭킹",
    group: "SOOP 데이터",
    desc: "진행 중인 도전과 대결의 순간.",
    sections: ["실시간 · 랭킹 · 히스토리 탭", "도전 미션 / 대결 미션", "목록: 미션, 후원, 상태, 시작, 종료"],
  },

  // ── 펀네이션 데이터 ──────────────────
  {
    path: "/funnation/crew",
    title: "크루 랭킹",
    group: "펀네이션 데이터",
    desc: "방송국 · 레이블 · 상사 등 크루 단위로 후원과 시청자를 비교해요.",
    sections: ["실시간 · 랭킹 · 히스토리 탭", "오늘 · 어제 · 이번 달 · 지난 달 · 월별 보기", "목록: 방송 수, 최고 시청자, 후원, 변동"],
  },
  {
    path: "/funnation/personal",
    title: "개인방송 랭킹",
    group: "펀네이션 데이터",
    desc: "크루에 속하지 않은 개인 크리에이터만 모아 후원 · 시청자 · 팔로워로 비교해요.",
    sections: ["오늘 · 어제 · 이번 달 · 지난 달 · 월별 보기 · 정렬 기준", "카테고리 필터", "목록: 카테고리, 팔로워, 시청자(현재/최고), 후원, 변동"],
  },
  {
    path: "/funnation/donor",
    title: "큰손 랭킹",
    group: "펀네이션 데이터",
    desc: "펀네이션 후원자 랭킹이에요.",
    sections: ["랭킹 · 히스토리 탭", "오늘 · 어제 · 이번 달 · 지난 달 · 월별 보기", "목록: 후원 금액, 후원 횟수, 최다 후원 대상, 변동"],
  },

  // ── 엑셀 랭킹 ───────────────────────
  {
    path: "/excel",
    title: "엑셀 랭킹",
    desc: "SOOP · 펀네이션 · 유튜브 엑셀 방송 팀 순위.",
    sections: ["SOOP · 펀네이션 · 유튜브 탭", "일별 · 월별", "진행 중인 엑셀 방송 안내", "팀 순위 · 방송 플랫폼 · 후원"],
  },

  // ── 다른 플랫폼 (메뉴에는 없음 · 플랫폼 탭으로 들어감) ──
  { path: "/youtube/stats", title: "유튜브 통계", desc: "유튜브 후원 · 시청자 · 방송 흐름.", sections: ["SOOP 통계와 같은 구성"] },
  { path: "/youtube/live", title: "유튜브 라이브 랭킹", desc: "유튜브 라이브 방송 순위.", sections: ["SOOP 방송 랭킹과 같은 구성"] },
  { path: "/youtube/donor", title: "유튜브 후원자 랭킹", desc: "유튜브 후원자 순위.", sections: ["SOOP 큰손 랭킹과 같은 구성"] },
  {
    path: "/youtube/channel",
    title: "유튜브 채널 랭킹",
    desc: "구독자 · 조회수 · 후원 기준으로 채널을 비교해요.",
    sections: ["어제 · 이번 달 · 지난 달", "정렬: 구독자 · 조회수 · 후원 · 구독자 증가", "목록: 구독자, 구독자 증감(주), 조회수, 후원"],
  },
  { path: "/chzzk/stats", title: "치지직 통계", desc: "치지직 후원 · 시청자 · 방송 흐름.", sections: ["SOOP 통계와 같은 구성"] },
  { path: "/chzzk/live", title: "치지직 라이브 랭킹", desc: "치지직 라이브 방송 순위.", sections: ["SOOP 방송 랭킹과 같은 구성"] },
  { path: "/chzzk/donor", title: "치지직 후원자 랭킹", desc: "치지직 후원자 순위.", sections: ["SOOP 큰손 랭킹과 같은 구성"] },

  // ── 상세 ───────────────────────────
  {
    path: "/streamer/:id",
    title: "스트리머 상세",
    desc: "방송국 정보와 순위, 팬 랭킹.",
    sections: ["방송국 정보 · 방송국 통계 · 방송 기록 · 미션 탭", "현재 방송 상태 · SOOP 내 순위", "방송국 정보 (개설일, 구독 · 팬클럽 · 서포터, 누적 기록)", "팬 랭킹 (실시간 / 월별)"],
  },
  {
    path: "/ch/:id",
    title: "유튜브 채널 상세",
    desc: "채널 정보와 순위, 팬 랭킹.",
    sections: ["채널 정보 · 채널 통계 · 방송 기록 탭", "구독자 · YouTube 내 순위", "팬 랭킹"],
  },
  {
    path: "/donor/:id",
    title: "후원자 상세",
    desc: "후원 기록과 패턴.",
    sections: ["후원 기록 · 시간대별 후원 · 후원한 방송국 · 구독 · 보낸 선물 · 받은 선물 탭", "AI 요약 · 후원 요약 · 일별 그래프"],
  },
  {
    path: "/mission/:id",
    title: "미션 상세",
    desc: "미션 정보와 참여자.",
    sections: ["미션 정보 (종류, 상태, 모금액, 시작 · 종료)", "참여 방송국 · 후원 참여자"],
  },

  // ── 커뮤니티 ───────────────────────
  {
    path: "/community",
    title: "커뮤니티",
    desc: "기획서대로 따로 홈 없이 실시간 인기글 게시판(/community/live)을 보여 준다.",
    sections: ["실시간 인기글 (= /community/live)"],
  },
  { path: "/community/:board", title: "게시판", desc: "토픽별 게시판.", sections: ["전체 · 인기글", "글 목록"], group: "커뮤니티" },
  { path: "/community/post/:id", title: "게시글", desc: "게시글 보기.", sections: ["본문 · 추천 · 비추천 · 공유 · 신고", "댓글", "이전 · 다음 글"], group: "커뮤니티" },
  { path: "/community/write", title: "글쓰기", desc: "새 글을 써요.", sections: ["게시판 선택 · 제목 · 본문 · 이미지"], group: "커뮤니티" },

  // ── 포인트 · 미니게임 ────────────────
  {
    path: "/shop",
    title: "포인트 상점",
    desc: "라이브를 즐기는 활동이, 더 즐거운 혜택으로.",
    sections: ["포인트 얻는 방법 (출석, 글 조회 · 작성, 댓글, 스트리머 · 후원자 조회)", "활동 등급"],
  },
  {
    path: "/shop/store",
    title: "포인트 사용하기",
    desc: "모은 포인트로 SOOP 퀵뷰를 교환해요.",
    sections: ["퀵뷰 7일 · 퀵뷰 플러스 7일", "이용 안내 (SOOP 계정 연동 필요, 한 달 1회)"],
    group: "포인트 상점",
  },
  {
    path: "/minigame",
    title: "미니게임",
    desc: "사이트에 머무른 유저끼리 소소하게 경쟁하는 미니게임이에요.",
    sections: ["풍투 러너 게임", "주간 랭킹 TOP 10 (매주 월요일 초기화)"],
  },

  // ── 내 정보 · 알림 ───────────────────
  {
    path: "/me/:tab",
    title: "내 정보",
    desc: "등급 · 포인트 · 계정 설정.",
    sections: ["내 정보 · 포인트 내역 · 교환 내역 · 즐겨찾기 · 내 활동 · 회원정보 수정 · 탈퇴", "SOOP 계정 연동 · 공개 설정"],
  },
  { path: "/notifications", title: "알림", desc: "댓글 · 등급 · 인기글 · 운영 조치 소식을 모아 봐요.", sections: ["알림 목록 · 모두 읽음"] },

  // ── 계정 ───────────────────────────
  { path: "/login", title: "로그인", desc: "풍투데이에 로그인해요.", sections: ["아이디 · 비밀번호", "아이디 · 비밀번호 찾기, 회원가입 링크"] },
  { path: "/signup", title: "회원가입", desc: "풍투데이 회원이 되어요.", sections: ["가입 정보 입력 · 약관 동의"] },
  { path: "/login/find-id", title: "아이디 찾기", desc: "가입한 아이디를 찾아요." },
  { path: "/login/reset", title: "비밀번호 찾기", desc: "비밀번호를 다시 설정해요." },

  // ── 고객센터 · 약관 ──────────────────
  {
    path: "/support",
    title: "고객센터",
    desc: "서비스 이용 중 궁금한 점이나 불편한 점을 알려 주세요.",
    sections: ["서비스 상태 · 공지사항 · 업데이트 바로가기", "문의 6종 (오류 제보, 데이터 정정, 계정 · 로그인, 건의, 광고 · 제휴, 개인정보 권리)", "내 문의 내역"],
  },
  { path: "/support/inquiry", title: "문의하기", desc: "유형을 골라 문의를 남겨요.", group: "고객센터" },
  { path: "/support/notices", title: "공지사항", desc: "서비스 소식과 안내를 모았어요.", group: "고객센터" },
  { path: "/support/updates", title: "업데이트", desc: "새 기능과 개선 내용을 알려 드려요.", group: "고객센터" },
  { path: "/health", title: "서비스 상태", desc: "지금 서비스가 정상인지 확인해요.", sections: ["웹사이트 · 통계 · 랭킹 · 계정 · 커뮤니티 · 실시간 후원 알림 · 고객센터 · 외부 조회 API · SOOP 데이터 수집"] },
  { path: "/terms", title: "이용약관", desc: "풍투데이 서비스 이용약관." },
  { path: "/privacy", title: "개인정보처리방침", desc: "개인정보를 어떻게 다루는지 알려 드려요." },
  { path: "/policy", title: "운영정책", desc: "커뮤니티 · 서비스 운영 기준." },
];

/** 주소로 화면 정보 찾기 (동적 주소 `:id` 도 맞춘다) */
export function findPage(path: string): PageInfo | undefined {
  const clean = path.replace(/\/$/, "") || "/";
  return (
    PAGES.find((p) => p.path === clean) ??
    PAGES.find((p) => {
      if (!p.path.includes(":")) return false;
      const re = new RegExp(`^${p.path.replace(/:[a-z]+/g, "[^/]+")}$`);
      return re.test(clean);
    })
  );
}

// ── 메뉴 ─────────────────────────────

export interface NavItem {
  label: string;
  href: string;
  badge?: string;
  /** 하위 메뉴 (있으면 드롭다운) */
  children?: { label: string; href: string; badge?: string }[];
  /** 하위 메뉴가 있어도 상단 메뉴는 드롭다운(▾) 없이 href 로 바로 이동 — 하위 메뉴는 아래 하위 메뉴 줄에만 (커뮤니티) */
  direct?: boolean;
  /** 이 메뉴가 켜져 보일 주소들 (앞부분 일치) */
  match?: string[];
}

/** 상단 메뉴 7개 — 기획서 GNB 그대로 */
export const NAV: NavItem[] = [
  { label: "홈", href: "/" },
  {
    label: "SOOP 데이터",
    href: "/soop/data",
    match: ["/soop"],
    children: [
      { label: "SOOP 통계", href: "/soop/data" },
      { label: "방송 랭킹", href: "/soop/broadcast" },
      { label: "큰손 랭킹", href: "/soop/donor", badge: "AI" },
      { label: "미션 랭킹", href: "/soop/mission" },
    ],
  },
  {
    label: "펀네이션 데이터",
    href: "/funnation/crew",
    match: ["/funnation"],
    children: [
      { label: "크루 랭킹", href: "/funnation/crew" },
      { label: "개인방송 랭킹", href: "/funnation/personal" },
      { label: "큰손 랭킹", href: "/funnation/donor" },
    ],
  },
  { label: "엑셀 랭킹", href: "/excel" },
  {
    label: "커뮤니티",
    href: "/community/live",
    match: ["/community"],
    badge: "NEW",
    direct: true,
    // 게시판 12개 (실시간 인기글 + 토픽 11개) — data/community 의 ALL_BOARDS 와 같은 순서 · 이름 (그 파일이 이 파일을 불러서 여기선 직접 적음)
    children: [
      { label: "실시간 인기글", href: "/community/live" },
      { label: "SOOP", href: "/community/soop" },
      { label: "유튜브", href: "/community/youtube" },
      { label: "치지직", href: "/community/chzzk" },
      { label: "펀네이션", href: "/community/funnation" },
      { label: "엑셀", href: "/community/excel" },
      { label: "스타", href: "/community/star" },
      { label: "LOL", href: "/community/lol" },
      { label: "FC온", href: "/community/fconline" },
      { label: "게임", href: "/community/game" },
      { label: "유머", href: "/community/humor" },
      { label: "스포츠", href: "/community/sports" },
    ],
  },
  { label: "포인트 상점", href: "/shop" },
  { label: "미니게임", href: "/minigame", badge: "BETA" },
];

/** 상단 계정 메뉴 (로그인한 더미 회원 기준) */
export const ACCOUNT_MENU = [
  { label: "내 정보", href: "/me/summary" },
  { label: "즐겨찾기", href: "/me/favorites" },
  { label: "포인트 내역", href: "/me/points" },
  { label: "교환 내역", href: "/me/exchanges" },
  { label: "내 활동", href: "/me/activity" },
  { label: "회원정보 수정", href: "/me/account" },
];

/** 푸터 링크 — 기획서 푸터 그대로 */
export const FOOTER_LINKS = [
  { label: "이용약관", href: "/terms" },
  { label: "개인정보처리방침", href: "/privacy" },
  { label: "운영정책", href: "/policy" },
  { label: "공지사항", href: "/support/notices" },
  { label: "업데이트", href: "/support/updates" },
  { label: "서비스 상태", href: "/health" },
  { label: "문의", href: "/support/inquiry" },
  { label: "추천 라이브", href: "/live" },
];

/** 더미 로그인 회원 */
export const DUMMY_USER = { nickname: "김일주", level: 4, points: 3260, unread: 2 };

export function navActive(pathname: string, item: { href: string; match?: string[] }) {
  if (item.href === "/") return pathname === "/";
  const keys = item.match ?? [item.href];
  return keys.some((k) => pathname === k || pathname.startsWith(`${k}/`));
}

/** 동적 주소의 예시 값 — 정적 빌드(파일로 열기)에서 미리 만들 화면 */
export const SAMPLE_PARAMS = {
  streamer: ["s16"],
  ch: ["y1"],
  donor: ["d1"],
  mission: ["m1"],
  board: ["live", "soop", "youtube", "chzzk", "funnation", "excel", "star", "lol", "fconline", "game", "humor", "sports"],
  post: ["p1", "p2", "p3"],
  me: ["summary", "favorites", "points", "exchanges", "activity", "account", "withdraw"],
};
