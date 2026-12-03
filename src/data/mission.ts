/**
 * SOOP 미션 랭킹 (/soop/mission) 더미 데이터.
 * 앞쪽 10개(도전) · 5개(대결)는 기획서 프로토타입 v3 의 MISSIONS 그대로, 그 아래는 같은 구조의 결정적 더미.
 */
import { hash } from "./rand";

export type MissionKind = "challenge" | "battle";

export interface MissionRow {
  id: string;
  kind: MissionKind;
  name: string;
  /** 진행 방송인 (대결은 2명) */
  streamers: string[];
  /** 대결 미션의 양쪽 후원 */
  split?: [number, number];
  /** 모인 별풍선 (개) */
  gifts: number;
  status: "live" | "end";
  /** "10.22 14:00" */
  start: string;
  /** 진행 중이면 "—" */
  end: string;
}

export interface MissionRanking {
  rows: MissionRow[];
  updatedAt: string;
}

/** 기획서 스트리머 id(s1~s35) → 이름 */
const S: Record<string, string> = {
  s1: "예린♥", s2: "쑤지", s3: "차쯔키", s4: "윤세빈♥", s5: "아프로", s6: "으쒸..", s8: "머더", s9: "연초록", s10: "하루비",
  s13: "설유이♥", s15: "초보유정", s16: "김민교", s20: "s시조새s", s24: "공탄이", s33: "라온하제", s35: "해랑",
};

// [미션, 스트리머, 별풍선, 상태, 시작]
const CHALLENGE: [string, string, number, "live" | "end", string][] = [
  ["이즈 화성 보내줄 오빠 없나용", "s20", 164000, "live", "10.22 14:00"], ["노래 100곡 완창 도전", "s5", 98000, "live", "10.22 12:00"],
  ["라면 10봉 먹방 도전", "s2", 54000, "live", "10.22 16:00"], ["월말결산 저금통", "s13", 51580, "live", "10.15 20:27"],
  ["차기 여왕유지비", "s9", 50993, "live", "10.12 02:44"], ["24시간 방송 달성", "s10", 310000, "end", "10.20 09:00"],
  ["그림 100장 챌린지", "s33", 88000, "end", "10.19 10:00"], ["새벽 러닝 인증", "s35", 41000, "end", "10.19 05:00"],
  ["게임 랭크 승급전", "s3", 120000, "end", "10.18 20:00"], ["구독자 감사 이벤트", "s1", 205000, "end", "10.17 18:00"],
];

// [미션, A, B, A 후원, B 후원, 상태, 시작]
const BATTLE: [string, string, string, number, number, "live" | "end", string][] = [
  ["팀 대항 노래 대결", "s5", "s15", 52000, 38000, "live", "10.22 15:00"], ["먹방 대결 (라면 vs 치킨)", "s2", "s8", 21000, 25500, "live", "10.22 17:00"],
  ["게임 1:1 대결", "s3", "s6", 90000, 70000, "end", "10.21 20:00"], ["댄스 배틀", "s15", "s24", 33000, 36000, "end", "10.20 19:00"],
  ["토크 대결", "s4", "s16", 12000, 15000, "end", "10.19 21:00"],
];

const EXTRA_CHALLENGE = ["노래 50곡 릴레이", "밤샘 방송 3일차", "게임 엔딩 보기", "팔굽혀펴기 1,000개", "요리 10가지 도전", "신청곡 완창", "랭크 다이아 달성", "방송국 리모델링", "정주행 마라톤", "새벽 6시 기상 인증", "커버곡 녹음", "팬아트 전시회", "한 달 개근 방송", "100만 별풍선 저금통", "생일 기념 이벤트"];
const EXTRA_BATTLE = ["1:1 피지컬 대결", "크루 퀴즈 대결", "먹방 스피드 대결", "댄스 배틀 결승", "랜덤 게임 맞대결", "엑셀 팀 대항전", "노래방 점수 대결", "스타 3판 2선승"];
const POOL = Object.values(S);


const pad = (n: number) => String(n).padStart(2, "0");
const when = (i: number, salt: number) => `10.${pad(10 + Math.floor(hash(i, salt) * 12))} ${pad(Math.floor(hash(i, salt + 1) * 24))}:${pad(Math.floor(hash(i, salt + 2) * 6) * 10)}`;

function build(): MissionRow[] {
  const rows: MissionRow[] = [];
  CHALLENGE.forEach(([name, sid, gifts, status, start], i) =>
    rows.push({ id: `m${i + 1}`, kind: "challenge", name, streamers: [S[sid]], gifts, status, start, end: status === "live" ? "—" : "10.21 03:27" }),
  );
  EXTRA_CHALLENGE.forEach((name, k) => {
    const i = k + 20;
    const status = hash(i, 1) > 0.7 ? "live" : "end";
    rows.push({
      id: `m${CHALLENGE.length + k + 1}`,
      kind: "challenge",
      name,
      streamers: [POOL[Math.floor(hash(i, 2) * POOL.length)]],
      gifts: Math.round((40000 * Math.pow(0.93, k) * (0.6 + hash(i, 3) * 0.8)) / 10) * 10,
      status,
      start: when(i, 4),
      end: status === "live" ? "—" : when(i, 8),
    });
  });
  BATTLE.forEach(([name, a, b, sa, sb, status, start], i) =>
    rows.push({ id: `v${i + 1}`, kind: "battle", name, streamers: [S[a], S[b]], split: [sa, sb], gifts: sa + sb, status, start, end: status === "live" ? "—" : "10.21 23:10" }),
  );
  EXTRA_BATTLE.forEach((name, k) => {
    const i = k + 60;
    const status = hash(i, 1) > 0.65 ? "live" : "end";
    const a = Math.floor(hash(i, 2) * POOL.length);
    const b = (a + 1 + Math.floor(hash(i, 3) * (POOL.length - 1))) % POOL.length;
    const sa = Math.round((14000 * (0.5 + hash(i, 5))) / 10) * 10;
    const sb = Math.round((14000 * (0.5 + hash(i, 6))) / 10) * 10;
    rows.push({ id: `v${BATTLE.length + k + 1}`, kind: "battle", name, streamers: [POOL[a], POOL[b]], split: [sa, sb], gifts: sa + sb, status, start: when(i, 4), end: status === "live" ? "—" : when(i, 8) });
  });
  return rows;
}

export async function getMissionRanking(): Promise<MissionRanking> {
  return { rows: build(), updatedAt: "KST 10.22 17:26 기준" };
}
