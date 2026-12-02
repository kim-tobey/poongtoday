/**
 * 더미 데이터용 결정적 의사난수 · 기간 도우미.
 * 같은 입력이면 서버 · 브라우저 어디서나 같은 값이 나온다 (하이드레이션 불일치 방지).
 */

/** 0~1 사이 결정적 값 (디자인 시안 스크립트와 같은 식) */
export function hash(i: number, s: number) {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** 문자열 → 정수 시드 */
export function seedOf(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100000;
}

/** 문자열 키로 0~1 값 */
export function hashKey(key: string, s = 0) {
  return hash(seedOf(key), s);
}

/** 데이터 기준일 — 기획서 수집일(2026.11.30). 날짜는 고정이라 화면마다 같다. */
export const BASE_DATE = { y: 2026, m: 11, d: 30 };

export type HistoryView = "day" | "month" | "year";

/** 히스토리에서 앞으로 몇 칸까지 볼 수 있는지 */
export const HISTORY_DEPTH: Record<HistoryView, number> = { day: 7, month: 6, year: 3 };

/** 히스토리 칸 이름: 일별 "11월 30일", 월별 "2026년 11월", 연별 "2026년" */
export function historyLabel(view: HistoryView, off: number) {
  if (view === "year") return `${BASE_DATE.y - off}년`;
  if (view === "month") {
    const idx = BASE_DATE.y * 12 + (BASE_DATE.m - 1) - off;
    return `${Math.floor(idx / 12)}년 ${(idx % 12) + 1}월`;
  }
  const t = Date.UTC(BASE_DATE.y, BASE_DATE.m - 1, BASE_DATE.d - off);
  const d = new Date(t);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
}

/** 히스토리 배율: 일별 1, 월별 15.6 (기획서 periodFactor 와 같은 기준), 연별 180, 칸이 멀수록 조금씩 작아진다 */
export function historyFactor(view: HistoryView, off: number) {
  return (view === "day" ? 1 : view === "month" ? 15.6 : 180) * (1 - off * 0.04);
}

/** "day:0" 같은 히스토리 키 */
export const historyKey = (view: HistoryView, off: number) => `${view}:${off}`;

/** 모든 히스토리 키 */
export function historyKeys() {
  const out: { view: HistoryView; off: number; key: string }[] = [];
  (["day", "month"] as const).forEach((view) => {
    for (let off = 0; off < HISTORY_DEPTH[view]; off++) out.push({ view, off, key: historyKey(view, off) });
  });
  return out;
}

/**
 * 순위 변동 (기획서 규칙): 같은 키면 늘 같은 값, -5 ~ +5.
 * 지금 순위보다 더 위에서 내려온 것으로 계산되지 않게 하한을 둔다. NEW 는 null.
 */
export function rankChange(key: string, rank: number): number | null {
  const r = hashKey(key, 3);
  if (r > 0.93) return null;
  const v = Math.round((hashKey(key, 5) - 0.5) * 10);
  return Math.max(v, 1 - rank);
}
