/**
 * 미니게임(풍투 러너) 더미 데이터 — 주간 랭킹 TOP 10
 * 닉네임 · 점수는 개편 기획서 미니게임 랭킹 예시 그대로. 기준 주는 2026.11.30(월) ~ 12.06(일).
 */

export interface RunnerRankRow {
  rank: number;
  nick: string;
  score: number;
}

export interface MinigameData {
  /** 이번 주 범위 표시 */
  weekLabel: string;
  /** 다음 초기화 시각 표시 */
  resetLabel: string;
  top: RunnerRankRow[];
}

const SEED: [string, number][] = [
  ["하늘토끼", 3942],
  ["풍력발전소", 3276],
  ["고요한밤", 2890],
  ["바람개비", 2415],
  ["구름빵", 2101],
  ["솜사탕", 1788],
  ["밤샘러", 1536],
  ["민트초코", 1210],
  ["달빛산책", 984],
  ["별헤는밤", 760],
];

export async function getMinigameData(): Promise<MinigameData> {
  return {
    weekLabel: "11.30(월) ~ 12.06(일)",
    resetLabel: "12.07(월) 00:00",
    top: SEED.map(([nick, score], i) => ({ rank: i + 1, nick, score })),
  };
}
