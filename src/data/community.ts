/**
 * 커뮤니티 더미 데이터 — 개편 기획서(프로토타입 v3)의 게시판 · 글 · 회원 · 댓글 예시를 그대로 옮겼다.
 *
 * 글의 시간 · 조회 · 추천 · 댓글 수는 기획서와 같은 식으로 만든다.
 * 그래서 홈(src/data/home.ts)의 "커뮤니티 최신글 · 인기글" 과 같은 글 · 같은 숫자가 나온다.
 * (home.ts 는 글 목록을 직접 적어 두었다 — 나중에 이 파일의 getLatestPosts · getHotPosts 로 바꾸면 된다)
 *
 * 서버가 없으므로 글쓰기 · 댓글 · 추천은 화면 안에서만 바뀐다.
 */
import { FILE_BUILD } from "@/components/ui/AppLink";
import { SAMPLE_PARAMS } from "@/lib/sitemap";
import { seedOf } from "./rand";


/** 토픽 게시판 11개 (기획서 순서 그대로) */
export type TopicKey = "soop" | "youtube" | "chzzk" | "funnation" | "excel" | "star" | "lol" | "fconline" | "game" | "humor" | "sports";
/** 게시판 주소 값 — 맨 앞 "실시간 인기글"(live) + 토픽 11개 */
export type BoardKey = "live" | TopicKey;

export interface BoardInfo {
  key: BoardKey;
  /** 버튼 이름 */
  label: string;
  /** 게시판 제목 */
  title: string;
  desc: string;
}

export const LIVE_BOARD: BoardInfo = {
  key: "live",
  label: "실시간 인기글",
  title: "실시간 인기글",
  desc: "모든 게시판에서 지금 많이 읽히는 글을 모았어요. 10분마다 갱신돼요.",
};

export const TOPIC_BOARDS: (BoardInfo & { key: TopicKey; topic: string })[] = [
  { key: "soop", label: "SOOP", topic: "SOOP", title: "SOOP 게시판", desc: "SOOP 방송과 랭킹 이야기를 나눠요." },
  { key: "youtube", label: "유튜브", topic: "유튜브", title: "유튜브 게시판", desc: "유튜브 라이브와 채널 이야기를 나눠요." },
  { key: "chzzk", label: "치지직", topic: "치지직", title: "치지직 게시판", desc: "치지직 방송 이야기를 나눠요." },
  { key: "funnation", label: "펀네이션", topic: "펀네이션", title: "펀네이션 게시판", desc: "펀네이션 라이브와 랭킹 이야기를 나눠요." },
  { key: "excel", label: "엑셀", topic: "엑셀", title: "엑셀 게시판", desc: "엑셀 방송과 팀 순위 이야기를 나눠요." },
  { key: "star", label: "스타", topic: "스타", title: "스타 게시판", desc: "스타크래프트 방송 · 경기 이야기를 나눠요." },
  { key: "lol", label: "LOL", topic: "LOL", title: "LOL 게시판", desc: "리그 오브 레전드 이야기를 나눠요." },
  { key: "fconline", label: "FC온", topic: "FC온", title: "FC온 게시판", desc: "FC 온라인 이야기를 나눠요." },
  { key: "game", label: "게임", topic: "게임", title: "게임 게시판", desc: "여러 게임 이야기를 나눠요." },
  { key: "humor", label: "유머", topic: "유머", title: "유머 게시판", desc: "웃긴 이야기와 방송 에피소드를 나눠요." },
  { key: "sports", label: "스포츠", topic: "스포츠", title: "스포츠 게시판", desc: "스포츠 경기와 운동 이야기를 나눠요." },
];

export const ALL_BOARDS: BoardInfo[] = [LIVE_BOARD, ...TOPIC_BOARDS];

export function getBoardInfo(key: string): BoardInfo | undefined {
  return ALL_BOARDS.find((b) => b.key === key);
}

/** 말머리 (기획서 게시판 분류: 자유 · 정보 · 방송이야기) */
export type PostHead = "free" | "info" | "broadcast";
export const HEAD_LABEL: Record<PostHead, string> = { free: "자유", info: "정보", broadcast: "방송이야기" };
export const HEADS: PostHead[] = ["free", "info", "broadcast"];

export type PostMedia = "" | "image" | "video";

export interface Post {
  id: string;
  topic: TopicKey;
  /** 토픽 이름 (SOOP · 유튜브 …) */
  topicLabel: string;
  head: PostHead;
  title: string;
  author: string;
  level: number;
  /** 몇 분 전에 썼는지 (기준 2026.11.30) */
  minutes: number;
  views: number;
  up: number;
  down: number;
  comments: number;
  media: PostMedia;
  body: string[];
  /** 본문 이미지 (홈 인기글 썸네일과 같은 그림) */
  images: string[];
  /** 인기 점수 (추천×5 + 댓글×3 + 조회/20 + 미디어 가산) */
  score: number;
  /** 인기 점수 50 이상 → "인기글" 표시 */
  hot: boolean;
}

export interface PostComment {
  id: string;
  author: string;
  level: number;
  text: string;
  minutes: number;
  /** 답글처럼 들여 쓴 댓글 */
  reply: boolean;
}

/** 게시판 위에 고정되는 공지 (고객센터 공지사항으로 연결) */
export interface PinnedNotice {
  id: string;
  title: string;
  date: string;
  views: number;
}

/* ───────── 기획서 데이터 ───────── */

const USERS: { nick: string; level: number }[] = [
  { nick: "하늘토끼", level: 3 },
  { nick: "밤샘러", level: 2 },
  { nick: "고요한밤", level: 5 },
  { nick: "별헤는밤", level: 1 },
  { nick: "마루", level: 2 },
  { nick: "풍력발전소", level: 7 },
  { nick: "구름빵", level: 3 },
];

const PT0: [PostHead, string, string][] = [
  ["broadcast", "SOOP", "이번 달 팀 순위 1위 확정인가요?"], ["free", "SOOP", "오늘 라온 방송 보신 분 계세요?"], ["info", "SOOP", "후원 시급 계산법 정리"], ["free", "SOOP", "신작 게임 같이 할 사람"],
  ["broadcast", "유튜브", "엑셀 방송 입문 가이드"], ["info", "SOOP", "랭킹 보는 법 (초보용)"], ["free", "치지직", "다른 플랫폼 방송도 보시나요?"], ["broadcast", "SOOP", "어제 밤샘 방송 레전드였음"],
  ["free", "SOOP", "출석 연속 며칠째이신가요"], ["info", "SOOP", "퀵뷰 교환 후기 공유"], ["broadcast", "SOOP", "대결 미션 승부 예측해봐요"], ["free", "유튜브", "유튜브 방송 추천 부탁"],
  ["info", "SOOP", "액셀 랭킹 보는 방법"], ["free", "SOOP", "점심 메뉴 추천받아요"], ["broadcast", "치지직", "새벽 방송 분위기 좋네요"], ["info", "SOOP", "이번 시즌 공략 모음"],
  ["free", "SOOP", "비 오는 날 듣기 좋은 노래"], ["broadcast", "SOOP", "월말 정산 방송 후기"], ["free", "SOOP", "풍투데이 새 디자인 어때요?"], ["info", "SOOP", "비공개 설정 방법 정리"],
  ["free", "SOOP", "주말 같이 방송 볼 분"], ["broadcast", "치지직", "라온 오늘 치즈 신기록!"], ["info", "유튜브", "미션 랭킹 용어 설명"], ["free", "SOOP", "다들 몇 시에 주무세요"],
];

const TOPIC_POSTS: [string, string[]][] = [
  ["엑셀", ["이번 시즌 엑셀 방송 팀 순위 예측", "엑셀 랭킹 일간·월간 차이가 뭔가요", "팀 후원 합산 기준 정리해봤어요", "엑셀 방송 처음 보는데 추천 팀 있나요", "오늘 엑셀 대전 결과 공유", "벌칙데이 레전드 장면 모음", "엑셀 입문자를 위한 용어 사전", "이번 주 엑셀 일정 정리", "팀 응원 문구 같이 정해요", "엑셀 방송 시청 팁 공유합니다", "월간 엑셀 랭킹 1위 팀 소감", "엑셀 방송 보면서 하는 소소한 습관"]],
  ["스타", ["스타 래더 요즘 메타 어떤가요", "오늘 스타 빅매치 같이 보실 분", "옛날 스타 명경기 다시 보기 추천", "저그 vs 테란 밸런스 이야기", "스타 방송 BJ 추천 부탁드려요", "맵 추천 받습니다 (1:1)", "아마추어 대회 후기", "빌드오더 정리글 공유", "스타 리마스터 업데이트 소식", "프로게이머 은퇴 경기 감상", "초보 탈출 연습 방법 있을까요", "스타 하는 사람 몇 명이나 될까"]],
  ["LOL", ["이번 패치 챔피언 티어 정리", "오늘 LCK 경기 예측해봐요", "솔랭 승급전 후기", "서포터 입문 가이드 공유", "시즌 초반 미드 메타 이야기", "정글 동선 질문 있어요", "월즈 우승 후보 이야기", "듀오 구해요 (골드~플래)", "스트리머 랭크 도전 같이 보기", "롤 방송 하이라이트 모음", "패치노트 요약 (변경 챔피언 위주)", "탑 라인 상대법 정리", "밤샘 랭크 후기"]],
  ["FC온", ["FC온 신규 시즌 선수 카드 평가", "이번 주 이벤트 보상 정리", "스쿼드 추천 받아요 (중저가)", "선수 영입 타이밍 언제가 좋을까요", "랭크 매치 포메이션 공유", "프리킥 연습 팁", "오늘 FC온 방송 보신 분", "구단 가치 올리는 방법", "골키퍼 고르는 기준", "업데이트 후 체감 변화 이야기", "친선전 같이 하실 분", "핵심 스킬 설정 정리"]],
  ["게임", ["이번 주 신작 게임 모아보기", "스팀 할인 추천작 공유", "방송 보다가 사고 싶어진 게임", "인디 게임 숨은 명작 추천", "모바일 게임 요즘 뭐 하세요", "콘솔 vs PC 어디서 하세요", "협동 게임 같이 할 사람", "올해의 게임 후보 이야기", "공포 게임 방송 후기", "게임 사운드트랙 추천", "엔딩 보고 나서 여운이 남는 게임", "가성비 게이밍 장비 질문"]],
  ["유머", ["오늘 방송 중 터진 웃음 포인트", "채팅창 레전드 모음", "친구가 보낸 웃긴 짤 공유", "방송 하다 생긴 황당 에피소드", "웃참 챌린지 도전 후기", "이름 때문에 생긴 오해 썰", "출근길에 본 웃긴 간판", "짧은 유머 한 줄 공유", "방송인 말실수 모음", "아재개그 한 번만 들어주세요", "어제 꿈 얘기 들어보세요", "고양이가 방송에 난입한 사연"]],
  ["스포츠", ["이번 주말 경기 일정 정리", "오늘 야구 하이라이트 이야기", "축구 이적 시장 소식 공유", "러닝 시작한 지 한 달 후기", "농구 시즌 개막 기대평", "직관 후기 사진 없이 글만", "운동 루틴 공유해요", "응원하는 팀 있으세요", "올림픽 종목 중 좋아하는 것", "스포츠 방송 같이 볼 분", "골프 입문 장비 질문", "경기 결과 예측 내기 (포인트 없음)"]],
  ["펀네이션", ["펀네이션 라이브 오늘 방송 일정 공유", "펀네이션 랭킹 보는 법 정리 (실시간·랭킹·히스토리)", "방송국별 후원 막대 해석이 궁금해요", "펀네이션 라이브 처음 보는데 추천 방송국 있나요", "실시간 탭 시청자 수 기준이 뭔가요", "이번 주 최고 시청자 기록 정리해봤어요", "펀네이션 라이브에서 본 명장면 모음", "방송 시간 긴 방송국 순위 같이 봐요", "오늘 펀네이션 TOP 5 어떻게 보셨나요", "히스토리 탭 월별 비교 팁", "excel 방송과 talk 방송 차이 정리", "펀네이션 라이브 알림 설정 후기"]],
];

const CMT_TXT = ["공감합니다 ㅎㅎ", "저도 그렇게 생각해요", "오 정보 감사합니다!", "이거 몰랐는데 도움됐어요", "다음 방송도 기대되네요", "좋은 글이네요 추천 누르고 갑니다", "ㅋㅋㅋ 레전드"];

/**
 * 홈(최신글 · 인기글)에 나오는 글 — 제목에 맞는 본문 · 이미지.
 * 이미지는 sooplive.com 전체 라이브에서 가져온 예시 (홈 인기글 오른쪽 썸네일과 같은 그림).
 */
const HOME_POST_EXTRA: Record<string, { body: string[]; images?: string[] }> = {
  "후원 시급 계산법 정리": {
    body: [
      "방송 보다 보면 \"이 방송 시급 얼마야?\" 궁금할 때가 많죠. 제가 쓰는 계산법 정리해 봤어요.",
      "① 하루 받은 별풍선 수 × 1개당 금액(약 100원) = 하루 후원 금액",
      "② 하루 후원 금액 ÷ 방송한 시간 = 후원 시급",
      "예를 들어 8시간 방송에 별풍선 4만 개를 받았다면 4만 × 100원 ÷ 8 = 시간당 약 50만 원이에요. 수수료는 플랫폼 · 계약마다 달라서 빼고 계산했어요.",
      "풍투데이 시간 풍력 랭킹을 같이 보면 시간대별로 후원이 언제 몰리는지도 알 수 있어요.",
    ],
    images: ["/images/post-img-1.jpg"],
  },
  "랭킹 보는 법 (초보용)": {
    body: [
      "풍투데이 처음 오신 분들을 위해 랭킹 보는 법 간단히 정리해요.",
      "· 시간 풍력 랭킹: 최근 1시간 동안 후원을 가장 많이 받은 스트리머예요. 매 정각에 다시 집계돼요.",
      "· 오늘의 랭킹: 플랫폼 탭(SOOP · 치지직 …)을 고르면 후원 · 시청자수 · 큰손 순위를 따로 볼 수 있어요.",
      "· 라이브 랭킹: 평소보다 시청자나 채팅이 갑자기 늘어난 방송을 10분마다 골라 줘요.",
      "숫자 옆 초록 · 빨강 표시는 어제 같은 시간과 비교한 증감이에요.",
    ],
    images: ["/images/post-img-2.jpg"],
  },
  "이번 주 최고 시청자 기록 정리해봤어요": {
    body: [
      "이번 주 펀네이션 라이브에서 동시 시청자 기록이 가장 높았던 방송을 모아 봤어요.",
      "주말 저녁 합동 방송이 역시 강했고, 평일에는 새벽 토크 방송이 의외로 순위에 많이 올라왔어요.",
      "실시간 탭에서 시청자 수 기준으로 정렬하면 같은 순서로 볼 수 있어요. 빠진 기록 있으면 댓글로 알려 주세요!",
    ],
    images: ["/images/post-img-3.jpg"],
  },
  "엑셀 방송 입문 가이드": {
    body: [
      "엑셀 방송이 처음이신 분들을 위한 짧은 가이드예요.",
      "엑셀 방송은 여러 방송인이 팀을 나눠 받은 후원을 표(엑셀)처럼 실시간으로 합산해 순위를 겨루는 방송이에요.",
      "처음엔 팀 하나를 정해서 응원하면서 보면 훨씬 재밌어요. 순위가 바뀌는 순간 채팅이 제일 뜨거워요.",
      "풍투데이 엑셀 랭킹 메뉴에서 일간 · 월간 팀 순위도 확인해 보세요.",
    ],
    images: ["/images/post-img-4.jpg"],
  },
  "직관 후기 사진 없이 글만": {
    body: [
      "어제 경기장 다녀왔는데 사진을 거의 못 찍어서 글로만 남겨요. (방송 화면 캡처 한 장만 붙여요)",
      "경기 시작 전부터 응원 소리가 대단했고, 후반에 역전골 나왔을 때는 옆 사람이랑 하이파이브까지 했어요.",
      "같은 경기 중계한 방송도 나중에 다시 봤는데 현장 분위기가 그대로 느껴지더라고요. 다음엔 같이 가실 분 구해요!",
    ],
    images: ["/images/post-img-5.jpg"],
  },
  "이번 달 팀 순위 1위 확정인가요?": {
    body: [
      "월말까지 며칠 안 남았는데 지금 1위 팀이랑 2위 팀 차이가 꽤 벌어졌더라고요.",
      "남은 기간에 큰 이벤트 방송이 없으면 이대로 확정일 것 같은데, 다들 어떻게 보세요?",
    ],
  },
  "이번 시즌 엑셀 방송 팀 순위 예측": {
    body: [
      "이번 시즌 새로 꾸려진 팀들 보니까 상위권 싸움이 치열할 것 같아요.",
      "저는 작년 우승 팀이 그래도 1위, 새로 합류한 팀이 깜짝 3위 안에 들 거라고 예상해요. 여러분 예측도 댓글로 남겨 주세요!",
    ],
  },
  "스타 래더 요즘 메타 어떤가요": {
    body: [
      "오랜만에 래더 돌려 보는데 예전이랑 빌드가 많이 달라졌네요.",
      "요즘 많이 쓰는 빌드나 맵별로 조심해야 할 점 알려 주시면 감사하겠습니다.",
    ],
  },
  "이번 패치 챔피언 티어 정리": {
    body: [
      "이번 패치 노트랑 솔랭 승률 기준으로 라인별 티어를 정리해 봤어요.",
      "상향 받은 정글 챔피언들이 확실히 많이 보이고, 미드는 아직 지난 패치 메타가 그대로예요. 개인 의견이라 참고만 해 주세요!",
    ],
  },
  "오늘 라온 방송 보신 분 계세요?": {
    body: [
      "오늘 라온 방송 마지막 30분 진짜 레전드였어요.",
      "다시보기 올라오면 꼭 보세요. 채팅창도 역대급으로 빨랐어요 ㅋㅋ",
    ],
  },
  "FC온 신규 시즌 선수 카드 평가": {
    body: [
      "이번 신규 시즌 카드 몇 장 직접 써 봤어요.",
      "공격수 카드는 체감이 좋은데 수비수는 가격 대비 아쉬운 느낌이에요. 쓰고 계신 분들 후기도 궁금해요.",
    ],
  },
  "이번 주 신작 게임 모아보기": {
    body: [
      "이번 주에 나온 신작 게임들 정리해 봤어요.",
      "방송에서도 벌써 여러 분이 플레이 중이라, 사기 전에 방송으로 먼저 보고 고르는 것도 방법이에요.",
    ],
  },
};

/** 인기글 기준 (기획서 CFG.community) */
export const COMMUNITY_RULES = {
  pageSize: 10,
  titleMin: 2,
  titleMax: 50,
  bodyMin: 10,
  bodyMax: 10000,
  commentMax: 500,
  imgMax: 10,
  imgMaxMB: 10,
  hotMin: 50,
  hotTop: 30,
  /** 글 작성 포인트 (하루 최대 5회) */
  writePoint: 30,
  commentPoint: 20,
};

const TOPIC_BY_LABEL = new Map(TOPIC_BOARDS.map((b) => [b.topic, b]));

/** 기획서 미디어 표식 규칙 (글 id 해시) */
function mediaOf(id: string): PostMedia {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  if (h % 4 === 2) return "";
  return h % 11 === 0 || h % 11 === 5 ? "video" : "image";
}

function makePost(id: string, head: PostHead, topicLabel: string, title: string, user: { nick: string; level: number }, n: Omit<Post, "id" | "topic" | "topicLabel" | "head" | "title" | "author" | "level" | "media" | "score" | "hot" | "body" | "images">, body: string[]): Post {
  const board = TOPIC_BY_LABEL.get(topicLabel)!;
  const extra = HOME_POST_EXTRA[title];
  if (extra) body = extra.body;
  const images = extra?.images ?? [];
  const media: PostMedia = images.length ? "image" : extra ? "" : mediaOf(id);
  const score = n.up * 5 + n.comments * 3 + n.views / 20 + (media === "video" ? 20 : media === "image" ? 10 : 0);
  return { id, topic: board.key, topicLabel, head, title, author: user.nick, level: user.level, media, body, images, score, hot: score >= COMMUNITY_RULES.hotMin, ...n };
}

function buildPosts(): Post[] {
  const out: Post[] = PT0.map(([head, topic, title], i) =>
    makePost(
      `p${i + 1}`,
      head,
      topic,
      title,
      USERS[i % 7],
      { minutes: 5 + i * 137, views: 80 + ((i * 53) % 400) + (i < 6 ? 900 : 0), up: ((i * 7) % 18) + (i < 4 ? 8 : 0), down: i % 3, comments: (i * 5) % 14 },
      ["안녕하세요, 편하게 이야기 나눠봐요. 의견 있으시면 댓글 남겨주세요.", "방송 보다가 생각나서 적어봅니다. 같이 이야기해요!"],
    ),
  );
  TOPIC_POSTS.forEach(([topic, titles], ti) =>
    titles.forEach((title, j) => {
      const hotOne = j % 4 === 1;
      out.push(
        makePost(
          `q${ti}_${j + 1}`,
          HEADS[(j + ti) % 3],
          topic,
          title,
          USERS[(j + ti * 2) % 7],
          {
            minutes: 15 + j * 191 + ti * 43,
            views: 60 + ((j * 37 + ti * 11) % 300) + (hotOne ? 400 : 0),
            up: hotOne ? 11 + ((j + ti) % 7) : (j * 3 + ti) % 8,
            down: j % 3,
            comments: (j * 3 + ti) % 12,
          },
          [`안녕하세요, ${topic} 이야기 편하게 나눠봐요. 의견 있으시면 댓글 남겨주세요.`, "읽어 주셔서 고마워요. 다른 분들 생각도 궁금해요!"],
        ),
      );
    }),
  );
  return out.sort((a, b) => a.minutes - b.minutes);
}

const POSTS = buildPosts();

/** 홈에 나오는 글의 주소 — 파일로 여는 빌드에도 이 글들은 제 화면을 만든다 (제목이 겹치면 첫 글) */
export const HOME_POST_IDS: string[] = Object.keys(HOME_POST_EXTRA)
  .map((title) => POSTS.find((p) => p.title === title)?.id)
  .filter((id): id is string => !!id);

const NOTICES: PinnedNotice[] = [
  { id: "n1", title: "SOOP 계정 연동 및 정보 공개·비공개 설정 안내", date: "11.28", views: 1200 },
  { id: "n2", title: "커뮤니티 운영정책 및 포인트 적립 기준 안내", date: "11.29", views: 980 },
];

/* ───────── 내보내는 함수 ───────── */

/** "5분 전" · "2시간 전" · "3일 전" (기획서 PT.rel) */
export function relTime(minutes: number) {
  if (minutes < 60) return `${Math.max(1, minutes)}분 전`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / 1440)}일 전`;
}

/** 인기 점수 순 (동점이면 최신 글) */
function byScore(a: Post, b: Post) {
  return b.score - a.score || a.minutes - b.minutes;
}

/** 최신글 (모든 게시판, 공지 제외) */
export function getLatestPosts(limit = 10): Post[] {
  return POSTS.slice(0, limit);
}

/** 실시간 인기글 (모든 게시판, 인기 점수 순 상위 30) */
export function getHotPosts(limit = COMMUNITY_RULES.hotTop): Post[] {
  return [...POSTS].sort(byScore).slice(0, limit);
}

export interface CommunityHome {
  hot: Post[];
  latest: Post[];
  boards: { board: BoardInfo & { key: TopicKey }; count: number; latest: Post | undefined }[];
}

export async function getCommunityHome(): Promise<CommunityHome> {
  return {
    hot: getHotPosts(10),
    latest: getLatestPosts(10),
    boards: TOPIC_BOARDS.map((board) => {
      const list = POSTS.filter((p) => p.topic === board.key);
      return { board, count: list.length, latest: list[0] };
    }),
  };
}

export interface BoardData {
  board: BoardInfo;
  /** 전체 (최신순) — live 게시판은 비어 있다 */
  all: Post[];
  /** 인기글 (점수순) */
  hot: Post[];
  notices: PinnedNotice[];
}

export async function getBoard(key: string): Promise<BoardData | null> {
  const board = getBoardInfo(key);
  if (!board) return null;
  if (board.key === "live") return { board, all: [], hot: getHotPosts(), notices: [] };
  const list = POSTS.filter((p) => p.topic === board.key);
  return { board, all: list, hot: [...list].sort(byScore).slice(0, COMMUNITY_RULES.hotTop), notices: NOTICES };
}

export interface PostData {
  post: Post;
  comments: PostComment[];
  /** 같은 게시판에서 더 최근 글 / 더 이전 글 */
  newer: Post | null;
  older: Post | null;
}

function commentsOf(post: Post): PostComment[] {
  const n = post.comments;
  return Array.from({ length: n }, (_, i) => {
    const u = USERS[(i + 2) % 7];
    return {
      id: `${post.id}-c${i + 1}`,
      author: u.nick,
      level: u.level,
      text: CMT_TXT[i % CMT_TXT.length],
      minutes: Math.max(1, Math.round(post.minutes * (1 - (i + 1) / (n + 1)))),
      reply: i % 3 === 2,
    };
  });
}

export async function getPost(id: string): Promise<PostData | null> {
  const post = POSTS.find((p) => p.id === id);
  if (!post) return null;
  const list = POSTS.filter((p) => p.topic === post.topic);
  const ix = list.indexOf(post);
  return { post, comments: commentsOf(post), newer: list[ix - 1] ?? null, older: list[ix + 1] ?? null };
}

/**
 * 게시글 주소. 개발 서버에서는 글마다 제 주소로,
 * 파일로 여는 빌드에는 예시 글(p1 · p2 · p3) 화면만 있으므로 그중 하나로 보낸다.
 */
export function postPath(id: string) {
  const samples = SAMPLE_PARAMS.post;
  if (!FILE_BUILD || samples.includes(id) || HOME_POST_IDS.includes(id)) return `/community/post/${id}`;
  return `/community/post/${samples[seedOf(id) % samples.length]}`;
}

/** 제목으로 글 주소 찾기 (홈 최신글 · 인기글 링크용) */
export function postPathByTitle(title: string) {
  const post = POSTS.find((x) => x.title === title);
  return post ? postPath(post.id) : "/community";
}
