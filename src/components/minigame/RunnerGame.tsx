"use client";

/**
 * 풍투 러너 — 풍투데이 전용 단순 캔버스 러너 (독자 디자인)
 * - 주인공: 2등신 사람 캐릭터(파란 머리 · 큰 파란 눈 · 하늘색 헤드폰). 바닥 위를 달리며 점프만 한다.
 * - 그림: 만화 러너 풍(겹겹 배경 · 굵은 외곽선), 어두운 화면은 밤 · 밝은 화면은 낮.
 * - 장애물: 풀 덮인 흙 언덕 1~2개(겹치면 한 덩어리) · 땅이 끊긴 구멍. 공중의 별풍선을 먹으면 보너스 +20점.
 * - 화면은 16:9(높이 240~560px), 게임 세계(높이 300)를 화면 높이에 맞춰 키운다.
 * - 점수 = 이동 거리(m) + 별풍선 보너스. 속도는 조금씩 빨라진다.
 * - 조작: Space · ↑ · 화면 탭 = 점프/시작/다시 하기, P = 일시정지. 창을 벗어나면 자동 일시정지.
 * - "동작 줄이기"를 켜면 배경 · 바닥 눈금 흐름, 찌그러짐, 별 반짝임을 끄고 최고 속도를 낮춘다.
 * - 최고 점수는 이 브라우저(localStorage)에만 저장 (막혀 있으면 이번 방문 동안만 기억).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { fmt } from "@/lib/format";
import f from "@/components/member/form.module.css";
import s from "./minigame.module.css";

const BEST_KEY = "poongtoday.runner.best";
/** 게임 세계 높이(논리 px). 화면은 16:9 로 그리고, 세계를 화면 높이에 맞춰 키우거나 줄인다 */
const H = 300;
const GROUND = H - 52;
const RATIO = 9 / 16;
const MIN_PX_H = 240; // 좁은 화면(모바일)에서도 이 높이는 지킨다
const MAX_PX_H = 560;
const PX = 72; // 풍선 x
const R = 16; // 주인공 판정 반지름 (발끝 = 가운데 + R)
const GRAVITY = 2300;
const JUMP_V = -780;
const HERO_H = 60; // 주인공 그림 높이(게임 세계 단위)
const START_SPEED = 300;
const PX_PER_M = 30;

type Phase = "ready" | "run" | "pause" | "over";

interface Bar {
  x: number;
  w: number;
  h: number;
}

interface Star {
  x: number;
  y: number;
  got: boolean;
}

/** 도로 구멍 (바닥이 비어 있어 풍선이 빠진다) */
interface Pit {
  x: number;
  w: number;
}

interface World {
  y: number; // 풍선 바닥 기준 높이 (0 = 바닥, 음수 = 위)
  vy: number;
  speed: number;
  dist: number;
  bonus: number;
  bars: Bar[];
  stars: Star[];
  pits: Pit[]; // 도로 구멍
  nextGap: number;
  scroll: number;
  t: number;
  pops: { x: number; y: number; t: number }[];
}

/** 색은 모두 globals.css 의 --game-* 토큰 (만화 러너 풍: 겹겹 배경 + 굵은 외곽선, 밤 / 낮) */
const PAL_KEYS = {
  skyTop: ["--game-sky-top", "#121838"],
  skyBottom: ["--game-sky-bottom", "#2d2f63"],
  cloud: ["--game-cloud", "rgba(255,255,255,0.08)"],
  sun: ["--game-sun", "#f6efcf"],
  sunGlow: ["--game-sun-glow", "rgba(246,239,207,0.12)"],
  night: ["--game-night", "1"],
  nightTint: ["--game-night-tint", "rgba(16, 18, 52, 0.38)"],
  hillFar: ["--game-hill-far", "#262c5c"],
  hillNear: ["--game-hill-near", "#1d3a46"],
  leafTop: ["--game-leaf-top", "#3d8a63"],
  leafBottom: ["--game-leaf-bottom", "#1f5a42"],
  trunk: ["--game-trunk", "#4a3430"],
  grassTop: ["--game-grass-top", "#4cb06c"],
  grassBottom: ["--game-grass-bottom", "#2e8a4e"],
  soilTop: ["--game-soil-top", "#5a4038"],
  soilBottom: ["--game-soil-bottom", "#33231f"],
  soilDot: ["--game-soil-dot", "rgba(255,255,255,0.07)"],
  shadow: ["--game-shadow", "rgba(0,0,0,0.3)"],
  outline: ["--game-outline", "rgba(8,10,24,0.55)"],
  skin: ["--game-skin", "#ffe4d6"],
  hairTop: ["--game-hair-top", "#4f6dff"],
  hairBottom: ["--game-hair-bottom", "#2a3fd6"],
  phones: ["--game-phones", "#9becf5"],
  irisTop: ["--game-iris-top", "#9cc8ff"],
  irisBottom: ["--game-iris-bottom", "#2f6cf0"],
  pants: ["--game-pants", "#252a44"],
  shoe: ["--game-shoe", "#14172a"],
  mouth: ["--game-mouth", "#8a2335"],
  tongue: ["--game-tongue", "#ff8fa3"],
  ink: ["--game-ink", "#15131d"],
  jacket: ["--game-jacket", "#2b2a33"],
  hairShine: ["--game-hair-shine", "#8fb0ff"],
  phonesInner: ["--game-phones-inner", "#d9fbfc"],
  blushLine: ["--game-blush-line", "#ff6f8e"],
  face: ["--game-face", "#16204a"],
  blush: ["--game-blush", "rgba(255,128,160,0.6)"],
  barTop: ["--game-bar-top", "#ffc56e"],
  barBottom: ["--game-bar-bottom", "#f07f1a"],
  pitTop: ["--game-pit-top", "#05060b"],
  pitBottom: ["--game-pit-bottom", "#0b0d18"],
  pop: ["--gold-text", "#f7df4e"],
  string: ["--text-3", "#7c8594"],
  white: ["--on-accent", "#ffffff"],
} as const;

type Palette = Record<keyof typeof PAL_KEYS, string>;

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  const out = {} as Palette;
  for (const [key, [name, fb]] of Object.entries(PAL_KEYS)) {
    out[key as keyof Palette] = cs.getPropertyValue(name).trim() || fb;
  }
  return out;
}

/** 밤하늘 작은 별 (x 는 화면 폭 비율) */
const NIGHT_STARS = [
  { x: 0.06, y: 28, r: 1.2 },
  { x: 0.18, y: 70, r: 0.9 },
  { x: 0.29, y: 22, r: 1.4 },
  { x: 0.44, y: 58, r: 1 },
  { x: 0.53, y: 18, r: 1.1 },
  { x: 0.66, y: 96, r: 0.9 },
  { x: 0.93, y: 30, r: 1.2 },
];

/** 구름 자리 (x 는 한 바퀴 폭 안의 비율, y · 크기는 px) */
const CLOUDS = [
  { x: 0.08, y: 46, s: 1 },
  { x: 0.36, y: 82, s: 0.7 },
  { x: 0.62, y: 38, s: 0.85 },
  { x: 0.86, y: 96, s: 0.6 },
];

function freshWorld(): World {
  return { y: 0, vy: 0, speed: START_SPEED, dist: 0, bonus: 0, bars: [], stars: [], pits: [], nextGap: 420, scroll: 0, t: 0, pops: [] };
}

function scoreOf(w: World) {
  return Math.floor(w.dist / PX_PER_M) + w.bonus;
}

function loadBest(): number {
  try {
    const v = Number(window.localStorage.getItem(BEST_KEY));
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

function saveBest(v: number) {
  try {
    window.localStorage.setItem(BEST_KEY, String(v));
  } catch {
    /* 저장이 막힌 브라우저는 이번 방문 동안만 기억 */
  }
}

export default function RunnerGame({ onBest }: { onBest?: (best: number) => void }) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const world = useRef<World>(freshWorld());
  const phaseRef = useRef<Phase>("ready");
  const sizeRef = useRef({ w: 640, dpr: 1, k: 1 });
  const palRef = useRef<Palette | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);
  const bestRef = useRef(0);
  const reduceRef = useRef(reduce);

  const [phase, setPhaseState] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const [speedX, setSpeedX] = useState(1);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  /* ── 그리기 ── */
  const draw = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const pal = palRef.current ?? (palRef.current = readPalette());
    const { w: W, dpr, k } = sizeRef.current;
    const wd = world.current;
    const rm = reduceRef.current;
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 하늘 바탕 (위 → 아래 그라데이션)
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND);

    // 해(낮) · 초승달 + 작은 별들(밤) — 테두리 고리 없이 은은하게 번지는 빛
    const sunX = W * 0.8;
    const night = pal.night === "1";
    const glow = ctx.createRadialGradient(sunX, 62, 10, sunX, 62, 58);
    glow.addColorStop(0, pal.sunGlow);
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 60, 2, 120, 120);
    ctx.fillStyle = pal.sun;
    if (night) {
      // 초승달: 동그라미에서 오른쪽 위로 비킨 동그라미를 빼낸 모양
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, GROUND);
      ctx.arc(sunX + 9, 55, 19, 0, Math.PI * 2);
      ctx.clip("evenodd");
      ctx.beginPath();
      ctx.arc(sunX, 62, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      for (const st of NIGHT_STARS) {
        ctx.globalAlpha = rm ? 0.7 : 0.45 + 0.4 * Math.abs(Math.sin(wd.t * 1.5 + st.x * 9));
        ctx.beginPath();
        ctx.arc(st.x * W, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.beginPath();
      ctx.arc(sunX, 62, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // 구름 (천천히 흐름 — 동작 줄이기면 고정)
    const loopW = W + 160;
    ctx.fillStyle = pal.cloud;
    for (const cl of CLOUDS) {
      const base = cl.x * loopW - (rm ? 0 : wd.scroll * 0.06 * (0.6 + cl.s * 0.4));
      const cx = (((base % loopW) + loopW) % loopW) - 80;
      drawCloud(ctx, cx, cl.y, cl.s);
    }

    // 겹겹 배경 — 먼 산(느리게) → 가까운 언덕 + 동그란 나무(조금 빠르게). 동작 줄이기면 고정
    const farOff = rm ? 0 : wd.scroll * 0.12;
    const nearOff = rm ? 0 : wd.scroll * 0.35;
    const farY = (x: number) => hillY(x + farOff, GROUND - 46, 38, 300);
    const nearY = (x: number) => hillY(x + nearOff, GROUND - 10, 22, 210);
    ctx.fillStyle = pal.hillFar;
    fillHill(ctx, W, farY);
    // 나무는 언덕 뒤에서 솟게 먼저 그린다 (언덕과 같은 빠르기로 흘러 제자리에 박혀 있다 — 위아래로 움직이지 않음)
    const TREE_GAP = 170;
    const tOff = nearOff % TREE_GAP;
    const tIdx = Math.floor(nearOff / TREE_GAP);
    for (let i = -1; i * TREE_GAP - tOff < W + TREE_GAP; i++) {
      const seed = (tIdx + i) * 7919;
      const tx = i * TREE_GAP - tOff + (seed % 60);
      const ts = 0.75 + ((seed >> 3) % 40) / 100;
      drawTree(ctx, tx, nearY(tx) + 6, ts, pal);
    }
    ctx.fillStyle = pal.hillNear;
    fillHill(ctx, W, nearY);

    // 땅 — 피그마 AI로 그린 땅 띠 그림(풀 + 흙 + 돌, 이어 붙게 다듬음)을 가로로 이어 흐르게. 밤이면 어둡게 물들임.
    // 그림이 아직 안 불러졌으면 코드로 그린 땅(흙 그라데이션 + 돌 점 + 풀 한 줄)
    const gImg = art("ground");
    if (ready(gImg)) {
      const tile = tinted(gImg, pal.nightTint);
      const th = 60; // 풀 꼭대기가 GROUND - 2 에 오도록 (그림 위 8% 는 풀잎 · 빈 곳)
      const tw = (th * gImg.naturalWidth) / gImg.naturalHeight;
      const gy = GROUND - 2 - th * 0.082;
      const go = rm ? 0 : wd.scroll % tw;
      for (let x = -go; x < W; x += tw) ctx.drawImage(tile, x, gy, tw + 0.5, th);
    } else {
      const soil = ctx.createLinearGradient(0, GROUND, 0, H);
      soil.addColorStop(0, pal.soilTop);
      soil.addColorStop(1, pal.soilBottom);
      ctx.fillStyle = soil;
      ctx.fillRect(0, GROUND, W, H - GROUND);
      const off = rm ? 0 : wd.scroll % 48;
      ctx.fillStyle = pal.soilDot;
      for (let x = -off; x < W + 48; x += 48) {
        roundRect(ctx, x + 10, GROUND + 24, 8, 5, 2.5);
        ctx.fill();
        roundRect(ctx, x + 32, GROUND + 38, 6, 4, 2);
        ctx.fill();
      }
      const grass = ctx.createLinearGradient(0, GROUND - 2, 0, GROUND + 12);
      grass.addColorStop(0, pal.grassTop);
      grass.addColorStop(1, pal.grassBottom);
      ctx.fillStyle = grass;
      ctx.fillRect(0, GROUND - 2, W, 9);
      const gOff = rm ? 0 : wd.scroll % 12;
      ctx.beginPath();
      for (let x = -gOff; x < W + 12; x += 12) {
        ctx.moveTo(x + 6, GROUND + 7);
        ctx.arc(x + 6, GROUND + 7, 6, 0, Math.PI);
      }
      ctx.fill();
      ctx.strokeStyle = pal.outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND - 2);
      ctx.lineTo(W, GROUND - 2);
      ctx.stroke();
    }

    // 땅이 끊긴 구덩이 — 어두운 속(위 → 아래 그라데이션) + 흙벽(층 줄 · 매달린 뿌리) + 둥글게 말린 풀 가장자리
    for (const p of wd.pits) {
      const L = p.x;
      const Rt = p.x + p.w;
      const top = GROUND - 3;
      const g = ctx.createLinearGradient(0, GROUND, 0, H);
      g.addColorStop(0, pal.pitTop);
      g.addColorStop(1, pal.pitBottom);
      ctx.fillStyle = g;
      ctx.fillRect(L, top, p.w, H - top);
      // 흙벽 — 아래로 갈수록 안쪽으로 살짝 좁아짐
      const wall = ctx.createLinearGradient(0, GROUND, 0, H);
      wall.addColorStop(0, pal.soilTop);
      wall.addColorStop(1, pal.soilBottom);
      ctx.fillStyle = wall;
      for (const [x0, dir] of [[L, 1], [Rt, -1]] as const) {
        ctx.beginPath();
        ctx.moveTo(x0, top);
        ctx.lineTo(x0 + dir * 8, top);
        ctx.quadraticCurveTo(x0 + dir * 7, GROUND + 22, x0 + dir * 11, H);
        ctx.lineTo(x0, H);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0 + dir * 8, GROUND + 6);
        ctx.quadraticCurveTo(x0 + dir * 7, GROUND + 22, x0 + dir * 11, H);
        ctx.stroke();
        // 흙 층 줄 · 안쪽 그늘
        ctx.fillStyle = pal.soilDot;
        roundRect(ctx, x0 + (dir > 0 ? 1 : -6), GROUND + 20, 5, 3, 1.5);
        ctx.fill();
        roundRect(ctx, x0 + (dir > 0 ? 2 : -8), GROUND + 34, 6, 3, 1.5);
        ctx.fill();
        ctx.fillStyle = wall;
      }
      // 벽에서 삐져나온 뿌리 두 가닥
      ctx.strokeStyle = pal.trunk;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(L + 8, GROUND + 9);
      ctx.quadraticCurveTo(L + 14, GROUND + 13, L + 12, GROUND + 21);
      ctx.moveTo(Rt - 8, GROUND + 13);
      ctx.quadraticCurveTo(Rt - 15, GROUND + 18, Rt - 12, GROUND + 27);
      ctx.stroke();
      ctx.lineCap = "butt";
      // 둥글게 말린 풀 가장자리 (구덩이 쪽으로 살짝 덮음)
      const lip = ctx.createLinearGradient(0, GROUND - 2, 0, GROUND + 10);
      lip.addColorStop(0, pal.grassTop);
      lip.addColorStop(1, pal.grassBottom);
      for (const [x0, dir] of [[L, 1], [Rt, -1]] as const) {
        ctx.beginPath();
        ctx.moveTo(x0 - dir * 3, GROUND - 2);
        ctx.lineTo(x0 + dir * 5, GROUND - 2);
        ctx.quadraticCurveTo(x0 + dir * 11, GROUND - 2, x0 + dir * 11, GROUND + 3.5);
        ctx.quadraticCurveTo(x0 + dir * 11, GROUND + 9, x0 + dir * 5, GROUND + 9);
        ctx.lineTo(x0 - dir * 3, GROUND + 9);
        ctx.fillStyle = lip;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x0 - dir * 3, GROUND - 2);
        ctx.lineTo(x0 + dir * 5, GROUND - 2);
        ctx.quadraticCurveTo(x0 + dir * 11, GROUND - 2, x0 + dir * 11, GROUND + 3.5);
        ctx.quadraticCurveTo(x0 + dir * 11, GROUND + 9, x0 + dir * 5, GROUND + 9);
        ctx.lineTo(x0, GROUND + 9);
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // 언덕 장애물 — 피그마 AI로 그린 풀 덮인 흙 둔덕 그림(꼭대기 꽃은 판정 위로 살짝 삐져나옴), 밤이면 어둡게.
    // 그림이 아직 안 불러졌으면 코드로 그린 둔덕(흙 + 풀 덮개 + 외곽선). 바닥 그림자는 둘 다
    const mImg = art("mound");
    for (const b of wd.bars) {
      const cx = b.x + b.w / 2;
      const rx = b.w / 2;
      const top = GROUND - b.h;
      ctx.fillStyle = pal.shadow;
      ctx.beginPath();
      ctx.ellipse(cx, GROUND + 1, rx + 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      if (ready(mImg)) {
        const mh = b.h / 0.86 + 3;
        ctx.drawImage(tinted(mImg, pal.nightTint), b.x - 4, GROUND + 3 - mh, b.w + 8, mh);
        continue;
      }
      const mound = () => {
        ctx.beginPath();
        ctx.ellipse(cx, GROUND, rx, b.h, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
      };
      const soilG = ctx.createLinearGradient(0, top, 0, GROUND);
      soilG.addColorStop(0, pal.soilTop);
      soilG.addColorStop(1, pal.soilBottom);
      ctx.fillStyle = soilG;
      mound();
      ctx.fill();
      ctx.save();
      mound();
      ctx.clip();
      const capH = Math.max(8, b.h * 0.32);
      const grassG = ctx.createLinearGradient(0, top, 0, top + capH + 5);
      grassG.addColorStop(0, pal.grassTop);
      grassG.addColorStop(1, pal.grassBottom);
      ctx.fillStyle = grassG;
      ctx.fillRect(b.x, top, b.w, capH);
      ctx.beginPath();
      for (let gx = b.x; gx < b.x + b.w + 10; gx += 10) {
        ctx.moveTo(gx + 5, top + capH);
        ctx.arc(gx + 5, top + capH, 5, 0, Math.PI);
      }
      ctx.fill();
      ctx.fillStyle = pal.soilDot;
      roundRect(ctx, cx - rx * 0.3, GROUND - b.h * 0.3, 6, 4, 2);
      ctx.fill();
      roundRect(ctx, cx + rx * 0.25, GROUND - b.h * 0.18, 5, 3.5, 1.75);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = pal.outline;
      ctx.lineWidth = 2;
      mound();
      ctx.stroke();
    }

    // 별풍선 — 피그마 AI로 그린 별 그려진 하늘색 풍선(시작 화면 아이콘과 같은 그림), 둥실둥실
    const img = balloonImage();
    for (const st of wd.stars) {
      if (st.got) continue;
      const bobY = rm ? 0 : Math.sin(wd.t * 4 + st.x * 0.03) * 3;
      if (img?.complete && img.naturalWidth) ctx.drawImage(img, st.x - 10, st.y - 13 + bobY, 20, 31);
    }

    // 별풍선 먹은 자리 +20
    ctx.font = "700 13px 'Spoqa Han Sans Neo', sans-serif";
    ctx.textAlign = "center";
    for (const p of wd.pops) {
      const a = Math.max(0, 1 - p.t / 0.7);
      ctx.globalAlpha = a;
      ctx.fillStyle = pal.pop;
      ctx.fillText("+20", p.x, p.y - (rm ? 0 : p.t * 30));
    }
    ctx.globalAlpha = 1;

    // 주인공 풍이 — 그림자 · 흙먼지 · 구멍 빠짐 처리
    const onGround = Math.abs(wd.y) <= 0.5;
    const running = phaseRef.current === "run";
    const bob = !rm && onGround && running ? Math.sin(wd.t * 18) * 1.2 : 0; // 달릴 때 통통
    const cy = GROUND - R + wd.y + bob;
    const air = wd.y < -1;
    const sx = !rm && air ? 0.94 : 1;
    const sy = !rm && air ? 1.06 : 1;
    // 바닥 그림자 (높이 오를수록 작고 옅게, 구멍 위에서는 없음)
    const lift = Math.max(0, Math.min(1, -wd.y / 140));
    ctx.globalAlpha = overPit(wd.pits) ? 0 : 1 - lift * 0.7;
    ctx.fillStyle = pal.shadow;
    ctx.beginPath();
    ctx.ellipse(PX, GROUND + 2, R * (1 - lift * 0.5), 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // 달릴 때 뒤로 날리는 흙먼지
    if (!rm && onGround && running) {
      ctx.fillStyle = pal.white;
      for (let i = 0; i < 3; i++) {
        const ph = (wd.t * 3.2 + i / 3) % 1;
        ctx.globalAlpha = (1 - ph) * 0.35;
        ctx.beginPath();
        ctx.arc(PX - 12 - ph * 24, GROUND - 3 - ph * 7, 2.5 + ph * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // 구멍에 빠지는 중이면 땅 위로는 그리지 않는다 (하늘 + 구멍 안만 보이게)
    const sinking = wd.y > 0.5;
    if (sinking) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, GROUND - 3);
      for (const p of wd.pits) ctx.rect(p.x + 4, GROUND - 3, p.w - 8, H - GROUND + 3);
      ctx.clip();
    }
    // 주인공 — 피그마 AI로 만든 B안 그림을 머리 · 몸통 두 조각으로 잘라 쓰고, 다리는 같은 색으로 코드로 그려 번갈아 딛게 함.
    // 그림이 아직 안 불러졌으면 코드로 그린 캐릭터로 대신
    const stride = !rm && onGround && running ? Math.sin(wd.t * 20) : 0; // 발 번갈아 딛기
    const over = phaseRef.current === "over";
    const parts = runnerParts();
    ctx.save();
    ctx.translate(PX, cy);
    if (parts && parts.head.complete && parts.body.complete && parts.head.naturalWidth > 0) {
      // 발끝을 축으로 몸 전체 기울임: 달릴 땐 앞으로 살짝 + 통통, 오를 땐 뒤로 · 내려올 땐 앞으로, 끝나면 뒤로 넘어짐
      let tilt = 0;
      let bob = 0;
      if (over) tilt = -0.42;
      else if (air) tilt = wd.vy < 0 ? -0.1 : 0.08;
      else if (!rm && running) {
        tilt = 0.04;
        bob = -Math.abs(Math.sin(wd.t * 20)) * 2;
      }
      ctx.translate(0, R + bob);
      ctx.rotate(tilt);
      ctx.scale(sx, sy);
      ctx.translate(0, -R); // 다시 판정 원 가운데 기준 (발끝 = y R)
      const sc = HERO_H / (HERO.foot - HERO.head.t);
      const px = (x: number) => (x - HERO.ax) * sc;
      const py = (y: number) => (y - HERO.foot) * sc + R;
      // 다리 — 엉덩이를 축으로 앞뒤로 흔듦 (뒷다리 먼저, 몸통 아래)
      const swing = over ? 0.3 : air ? 0.5 : stride * 0.6;
      drawLeg(ctx, pal, px(HERO.hipBack), py(HERO.hipY), sc, -swing);
      drawLeg(ctx, pal, px(HERO.hipFront), py(HERO.hipY), sc, swing);
      const piece = (img: HTMLImageElement, b: { l: number; t: number; w: number; h: number }) =>
        ctx.drawImage(img, px(b.l), py(b.t), b.w * sc, b.h * sc);
      piece(parts.body, HERO.body);
      // 머리 — 목을 축으로 걸음에 맞춰 살짝 까딱 (몸보다 한 박자 늦게), 끝나면 고개 뒤로
      const nod = over ? -0.12 : !rm && running && onGround ? Math.sin(wd.t * 20 - 0.9) * 0.045 : air ? -0.04 : 0;
      ctx.save();
      ctx.translate(px(HERO.neck.x), py(HERO.neck.y));
      ctx.rotate(nod);
      ctx.translate(-px(HERO.neck.x), -py(HERO.neck.y));
      piece(parts.head, HERO.head);
      ctx.restore();
    } else {
      ctx.scale(sx, sy);
      drawRunner(ctx, pal, { stride, air, over, blink: !rm && wd.t % 3.2 > 3.08 });
    }
    ctx.restore();
    if (sinking) ctx.restore();
  }, []);

  /* ── 한 프레임 진행 ── */
  const step = useCallback(
    (dt: number) => {
      const wd = world.current;
      const { w: W } = sizeRef.current;
      const maxSpeed = reduceRef.current ? 560 : 740;
      wd.t += dt;
      wd.speed = Math.min(maxSpeed, wd.speed + 9 * dt);
      const dx = wd.speed * dt;
      wd.dist += dx;
      wd.scroll += dx;

      // 점프 물리 — 도로 구멍 위에서는 바닥이 없어 빠진다 (구멍 벽에 걸려도 빠짐)
      const pitHere = overPit(wd.pits);
      const sinking = wd.y > 0.5; // 이미 구멍 안으로 내려간 상태
      wd.vy += GRAVITY * dt;
      wd.y += wd.vy * dt;
      if (wd.y > 0 && !pitHere && !sinking) {
        wd.y = 0;
        wd.vy = 0;
      }

      // 이동
      for (const b of wd.bars) b.x -= dx;
      for (const st of wd.stars) st.x -= dx;
      for (const p of wd.pits) p.x -= dx;
      wd.pits = wd.pits.filter((p) => p.x + p.w > -20);
      wd.bars = wd.bars.filter((b) => b.x + b.w > -20);
      wd.stars = wd.stars.filter((st) => st.x > -20);
      wd.pops = wd.pops.map((p) => ({ ...p, t: p.t + dt })).filter((p) => p.t < 0.7);

      // 새 장애물
      wd.nextGap -= dx;
      if (wd.nextGap <= 0) {
        let x = W + 10;
        if (wd.dist > 600 && Math.random() < 0.35) {
          // 도로 구멍 (조금 달린 뒤부터) — 폭은 점프로 넘을 수 있는 만큼, 빨라지면 조금 넓게
          const pw = 44 + Math.floor(Math.random() * (wd.speed > 450 ? 40 : 24));
          wd.pits.push({ x, w: pw });
          x += pw;
        } else {
          const n = 1 + Math.floor(Math.random() * (wd.speed > 450 ? 2 : 1.4));
          for (let i = 0; i < n; i++) {
            // 언덕 1~2개 (두 개면 겹쳐 한 덩어리 둔덕)
            const bw = 36 + Math.floor(Math.random() * 22);
            const bh = 22 + Math.floor(Math.random() * (wd.speed > 420 ? 28 : 18));
            wd.bars.push({ x, w: bw, h: bh });
            x += Math.round(bw * (i < n - 1 ? 0.6 : 1));
          }
        }
        wd.nextGap = wd.speed * (0.85 + Math.random() * 0.8) + 120;
        // 별풍선 무리 — 언덕 · 구덩이 위로 점프 궤적 따라 무지개 줄 + 다음 장애물 전까지 땅 위 한 줄 (우르르 먹게)
        const mid = (W + 10 + x) / 2;
        if (Math.random() < 0.75) {
          for (let i = -2; i <= 2; i++) {
            wd.stars.push({ x: mid + i * 26, y: GROUND - 112 + i * i * 13, got: false });
          }
        }
        if (Math.random() < 0.7) {
          const from = x + 70;
          const to = W + 10 + wd.nextGap - 70;
          const n = Math.min(7, Math.floor((to - from) / 26) + 1);
          for (let i = 0; i < n; i++) wd.stars.push({ x: from + i * 26, y: GROUND - 24, got: false });
        }
      }

      // 충돌 (원 vs 반타원 언덕 — 풍선 둘레만큼 언덕을 부풀려 가운데가 들어가면 부딪힘, 조금 너그럽게)
      const cy = GROUND - R + wd.y;
      for (const b of wd.bars) {
        const ex = (PX - (b.x + b.w / 2)) / (b.w / 2 + R - 4);
        const ey = (cy - GROUND) / (b.h + R - 4);
        if (cy < GROUND + R && ex * ex + ey * ey < 1) return true;
      }
      for (const st of wd.stars) {
        if (!st.got && (PX - st.x) ** 2 + (cy - st.y) ** 2 < (R + 10) ** 2) {
          st.got = true;
          wd.bonus += 20;
          wd.pops.push({ x: st.x, y: st.y - 12, t: 0 });
        }
      }
      if (wd.y > R * 2.2) return true; // 구멍에 빠짐
      return false;
    },
    [],
  );

  const stopLoop = () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const gameOver = useCallback(() => {
    stopLoop();
    const sc = scoreOf(world.current);
    setScore(sc);
    if (sc > bestRef.current) {
      bestRef.current = sc;
      setBest(sc);
      setNewBest(true);
      saveBest(sc);
      onBest?.(sc);
    }
    setPhase("over");
    draw();
  }, [draw, onBest, setPhase]);

  const loop = useCallback(
    (now: number) => {
      const dt = Math.min(0.05, (now - lastRef.current) / 1000 || 0);
      lastRef.current = now;
      const hit = step(dt);
      draw();
      if (hit) {
        gameOver();
        return;
      }
      const wd = world.current;
      setScore(scoreOf(wd));
      setSpeedX(Math.round((wd.speed / START_SPEED) * 10) / 10);
      rafRef.current = requestAnimationFrame(loop);
    },
    [draw, gameOver, step],
  );

  const startLoop = useCallback(() => {
    stopLoop();
    lastRef.current = performance.now();
    rafRef.current = requestAnimationFrame(loop);
  }, [loop]);

  const start = useCallback(() => {
    balloonImage();
    runnerParts();
    art("ground");
    art("mound");
    world.current = freshWorld();
    palRef.current = readPalette();
    setScore(0);
    setNewBest(false);
    setSpeedX(1);
    setPhase("run");
    startLoop();
  }, [setPhase, startLoop]);

  const jump = useCallback(() => {
    const wd = world.current;
    if (Math.abs(wd.y) <= 0.5) wd.vy = JUMP_V; // 바닥에 있을 때만 (구멍에 빠지는 중엔 못 뜀)
  }, []);

  /** 점프 · 시작 · 다시 하기 · 계속하기 한 버튼 */
  const act = useCallback(() => {
    const p = phaseRef.current;
    if (p === "run") jump();
    else if (p === "pause") {
      setPhase("run");
      startLoop();
    } else start();
  }, [jump, setPhase, start, startLoop]);

  const togglePause = useCallback(() => {
    const p = phaseRef.current;
    if (p === "run") {
      stopLoop();
      setPhase("pause");
    } else if (p === "pause") {
      setPhase("run");
      startLoop();
    }
  }, [setPhase, startLoop]);

  /* 최고 점수 불러오기 */
  useEffect(() => {
    const b = loadBest();
    bestRef.current = b;
    setBest(b);
    if (b) onBest?.(b);
  }, [onBest]);

  /* 크기 맞추기 (부모 폭 따라) */
  useEffect(() => {
    const wrap = wrapRef.current;
    const c = canvasRef.current;
    if (!wrap || !c) return;
    const fit = () => {
      const w = Math.max(280, Math.floor(wrap.clientWidth));
      const h = Math.round(Math.min(MAX_PX_H, Math.max(MIN_PX_H, w * RATIO)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const k = h / H; // 세계 1px = 화면 k px
      sizeRef.current = { w: w / k, dpr, k };
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      draw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [draw]);

  /* 테마가 바뀌면 색 다시 읽기 */
  useEffect(() => {
    const mo = new MutationObserver(() => {
      palRef.current = readPalette();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    return () => mo.disconnect();
  }, [draw]);

  /* 키보드 · 창 숨김 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const wrap = wrapRef.current;
      const focusedHere = !!wrap && wrap.contains(document.activeElement);
      const running = phaseRef.current === "run";
      if (!focusedHere && !running) return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (!running && (tag === "BUTTON" || tag === "A") && (e.code === "Space" || e.key === "Enter")) return; // 버튼 자체 동작에 맡김
      if (e.code === "Space" || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (!e.repeat) act();
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        togglePause();
      }
    };
    const onVis = () => {
      if (document.hidden && phaseRef.current === "run") {
        stopLoop();
        setPhase("pause");
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVis);
      stopLoop();
    };
  }, [act, setPhase, togglePause]);

  // blur 는 document.hidden 이 아니어도 일시정지
  useEffect(() => {
    const onBlur = () => {
      if (phaseRef.current === "run") {
        stopLoop();
        setPhase("pause");
      }
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [setPhase]);

  /* 동작 줄이기 설정이 바뀌면 화면만 다시 그림 */
  useEffect(() => {
    reduceRef.current = reduce;
    draw();
  }, [reduce, draw]);

  return (
    <div className={s.game}>
      <div className={s.hud}>
        <span>
          점수 <b>{fmt(score)}</b>
        </span>
        <span>
          최고 <b>{fmt(best)}</b>
        </span>
        <span>
          속도 <b>x{speedX.toFixed(1)}</b>
        </span>
        <button
          type="button"
          className={`${f.btn} ${f.btnSm} ${s.pauseBtn}`}
          onClick={togglePause}
          disabled={phase !== "run" && phase !== "pause"}
        >
          {phase === "pause" ? "계속하기" : "일시정지"}
        </button>
      </div>

      <div
        ref={wrapRef}
        className={s.stage}
        tabIndex={0}
        role="application"
        aria-label="풍투 러너 게임 화면. 스페이스바나 위쪽 화살표, 화면 탭으로 점프해요."
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          e.preventDefault();
          wrapRef.current?.focus({ preventScroll: true });
          act();
        }}
      >
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />

        {phase !== "run" ? (
          <div className={s.overlay}>
            {phase === "ready" ? (
              <>
                <Image className={s.ovIcon} src="/images/game/balloon.png" alt="" width={24} height={37} priority />
                <p className={s.ovTitle}>풍투 러너</p>
                <p className={s.ovText}>언덕과 구멍은 점프로 넘고, 별풍선을 모으면 +20점이에요.</p>
                <button type="button" className={`${f.btn} ${f.btnPrimary}`} onClick={start}>
                  시작하기
                </button>
                <p className={s.ovHint}>Space / ↑ / 탭</p>
              </>
            ) : phase === "pause" ? (
              <>
                <p className={s.ovTitle}>일시정지</p>
                <button type="button" className={`${f.btn} ${f.btnPrimary}`} onClick={togglePause}>
                  계속하기
                </button>
                <p className={s.ovHint}>P 키로도 다시 시작해요</p>
              </>
            ) : (
              <>
                <p className={s.ovTitle}>게임 끝</p>
                <p className={s.ovScore}>
                  {fmt(score)}
                  <small>점</small>
                </p>
                {newBest ? <p className={s.ovBest}>최고 기록을 새로 세웠어요!</p> : <p className={s.ovText}>최고 기록 {fmt(best)}점</p>}
                <button type="button" className={`${f.btn} ${f.btnPrimary}`} onClick={start}>
                  다시 하기
                </button>
              </>
            )}
          </div>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {phase === "over" ? `게임이 끝났어요. 점수 ${score}점${newBest ? ", 최고 기록" : ""}` : phase === "pause" ? "일시정지" : ""}
      </p>

      <ul className={s.keys}>
        <li>
          <kbd>Space</kbd> <kbd>↑</kbd> 점프 · 시작 · 다시 하기
        </li>
        <li>
          <kbd>P</kbd> 일시정지
        </li>
        <li>모바일: 화면 탭 = 점프</li>
        <li>창을 벗어나면 자동으로 멈춰요</li>
        {reduce ? <li>동작 줄이기 설정에 맞춰 배경 움직임과 최고 속도를 줄였어요</li> : null}
      </ul>
    </div>
  );
}

/** 구름: 동그라미 세 개를 겹친 꽉 찬 모양 */
function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x + 14 * s, y);
  ctx.arc(x, y, 14 * s, 0, Math.PI * 2);
  ctx.moveTo(x + 36 * s, y - 8 * s);
  ctx.arc(x + 18 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.moveTo(x + 51 * s, y);
  ctx.arc(x + 38 * s, y, 13 * s, 0, Math.PI * 2);
  ctx.rect(x, y, 38 * s, 14 * s);
  ctx.fill("nonzero");
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** 풍선 가운데가 도로 구멍 위인지 (가장자리는 조금 너그럽게) */
function overPit(pits: { x: number; w: number }[]) {
  return pits.some((p) => PX > p.x + R * 0.5 && PX < p.x + p.w - R * 0.5);
}

/** 언덕 높이: 사인 두 개를 겹쳐 둥글둥글한 능선 */
function hillY(x: number, base: number, amp: number, wave: number) {
  const u = (x / wave) * Math.PI * 2;
  return base - amp * (0.55 + 0.3 * Math.sin(u) + 0.15 * Math.sin(u * 2.3 + 1));
}

function fillHill(ctx: CanvasRenderingContext2D, W: number, yAt: (x: number) => number) {
  ctx.beginPath();
  ctx.moveTo(0, GROUND);
  for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, yAt(x));
  ctx.lineTo(W + 8, GROUND);
  ctx.closePath();
  ctx.fill();
}

/** 동그란 나무: 줄기 + 잎 동그라미 셋(위 → 아래 그라데이션) + 외곽선 */
function drawTree(ctx: CanvasRenderingContext2D, x: number, baseY: number, s: number, pal: Palette) {
  ctx.fillStyle = pal.trunk;
  ctx.fillRect(x - 3 * s, baseY - 26 * s, 6 * s, 26 * s);
  const top = baseY - 52 * s;
  const g = ctx.createLinearGradient(0, top, 0, baseY - 16 * s);
  g.addColorStop(0, pal.leafTop);
  g.addColorStop(1, pal.leafBottom);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x - 9 * s, baseY - 30 * s, 12 * s, 0, Math.PI * 2);
  ctx.moveTo(x + 21 * s, baseY - 30 * s);
  ctx.arc(x + 9 * s, baseY - 30 * s, 12 * s, 0, Math.PI * 2);
  ctx.moveTo(x + 15 * s, baseY - 40 * s);
  ctx.arc(x, baseY - 40 * s, 15 * s, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 주인공 그림 조각(피그마 AI로 만든 B안을 머리 · 몸통으로 자름, 배경 투명, 원본의 0.3배) — 처음 부를 때 한 번 불러 둔다.
 * 자리 값은 원본 1024 그림 기준 px: 조각 왼쪽 위 · 크기, 발끝 높이, 가운데 x, 목 · 엉덩이 축.
 */
const HERO = {
  head: { l: 142, t: 22, w: 720, h: 560 },
  body: { l: 252, t: 548, w: 484, h: 246 },
  foot: 989,
  ax: 500,
  neck: { x: 560, y: 560 },
  hipBack: 445,
  hipFront: 555,
  hipY: 786,
};
let runnerImgs: { head: HTMLImageElement; body: HTMLImageElement } | null = null;
function runnerParts() {
  if (!runnerImgs && typeof window !== "undefined") {
    const load = (src: string) => {
      const im = new window.Image();
      im.src = src;
      return im;
    };
    runnerImgs = { head: load("/images/game/runner-head.png"), body: load("/images/game/runner-body.png") };
  }
  return runnerImgs;
}

/**
 * 다리 하나 — B안 그림 결(검정 반바지 · 살색 종아리 · 흰 양말 · 검정 운동화 + 흰 밑창, 굵은 외곽선).
 * (x, y) = 엉덩이 축, 길이 단위는 원본 px × sc.
 */
function drawLeg(ctx: CanvasRenderingContext2D, pal: Palette, x: number, y: number, sc: number, ang: number) {
  const u = sc * 10; // 원본 10px
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = u * 0.55;
  ctx.lineJoin = "round";
  const box = (bx: number, by: number, bw: number, bh: number, r: number, fill: string, stroke = true) => {
    roundRect(ctx, bx * u, by * u, bw * u, bh * u, r * u);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) ctx.stroke();
  };
  box(-2.4, 5, 4.8, 9.6, 2, pal.skin); // 종아리
  box(-2.6, 12.6, 5.2, 2.8, 0.8, pal.white); // 양말
  box(-3.6, 14.4, 11, 5.6, 2.8, pal.shoe); // 운동화
  box(-3, 18.6, 9.8, 1.4, 0.7, pal.white, false); // 밑창
  box(-5, -1.5, 10, 8.2, 2.6, pal.pants); // 반바지
  ctx.restore();
}

/** 먹는 별풍선 그림 (시작 화면과 같은 아이콘) — 처음 부를 때 한 번 불러 둔다 */
let balloonImg: HTMLImageElement | null = null;
function balloonImage() {
  if (!balloonImg && typeof window !== "undefined") {
    balloonImg = new window.Image();
    balloonImg.src = "/images/game/balloon.png";
  }
  return balloonImg;
}

/**
 * 주인공 그리기 — 오른쪽(달리는 쪽)을 보는 옆모습(3/4), 가운데(0,0) 기준, 발끝이 y = R.
 * 샘플 결: 큰 머리(2등신) · 헝클어진 파란 머리 · 큰 파란 눈(반짝임 큼) · 하늘색 헤드폰 · 진한 분홍 볼 · ":3" 벌린 입,
 * 검은 재킷 + 흰 티 · 검은 바지. 굵은 검은 외곽선.
 */
function drawRunner(
  ctx: CanvasRenderingContext2D,
  pal: Palette,
  o: { stride: number; air: boolean; over: boolean; blink: boolean },
) {
  const ink = (w = 1.9) => {
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = w;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  };
  const fs = () => {
    ctx.fill();
    ctx.stroke();
  };
  const ellipse = (x: number, y: number, rx: number, ry: number, rot = 0) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  };
  ink();

  // 다리 — 옆모습으로 앞뒤로 내딛음 (먼 다리 먼저, 조금 어둡게)
  const sw = o.air ? 0.6 : o.stride;
  const leg = (dir: number, far: boolean) => {
    ctx.save();
    ctx.translate(0, 5);
    ctx.rotate(dir * 0.5);
    ctx.fillStyle = far ? pal.shoe : pal.pants;
    roundRect(ctx, -2.4, 0, 4.8, 8, 2);
    fs();
    ctx.fillStyle = pal.shoe;
    roundRect(ctx, -2.6, 6.5, 6.4, 4, 2);
    fs();
    ctx.restore();
  };
  leg(-sw, true);

  // 먼 팔 (몸 뒤)
  ctx.fillStyle = pal.jacket;
  ellipse(-1 - sw * 3, 2.5, 2.4, 3.2);
  fs();

  // 몸 — 검은 재킷 + 앞쪽 흰 티
  ctx.fillStyle = pal.jacket;
  roundRect(ctx, -6.5, -4.5, 13, 12, 4);
  fs();
  ctx.fillStyle = pal.white;
  ctx.beginPath();
  ctx.moveTo(2.2, -4);
  ctx.lineTo(6, -4);
  ctx.quadraticCurveTo(6.4, 2, 5.6, 7);
  ctx.lineTo(2.6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2.2, -4);
  ctx.lineTo(2.6, 7);
  ctx.stroke();

  leg(sw, false);

  // 가까운 팔 — 소매 + 손 (다리와 반대로 흔듦)
  ctx.fillStyle = pal.jacket;
  ellipse(1 + sw * 3.5, 2, 2.6, 3.6, -sw * 0.4);
  fs();
  ctx.fillStyle = pal.skin;
  ellipse(1.5 + sw * 5, 5.2, 2.2, 2.2);
  fs();

  // ── 머리 (오른쪽을 보는 3/4 옆모습) ──
  const HX = 1;
  const HY = -17;
  const HR = 13.5;

  // 얼굴 — 둥근 머리 + 오른쪽 아래 볼살. 외곽선을 먼저 굵게 긋고 위에 채워 겉선만 남김
  const face = () => {
    ellipse(HX + 0.5, HY + 0.5, HR, HR * 0.94);
    ctx.ellipse(HX + 7, HY + 6.5, 7, 6, 0, 0, Math.PI * 2);
  };
  face();
  ctx.lineWidth = 3.8;
  ctx.stroke();
  ctx.fillStyle = pal.skin;
  face();
  ctx.fill();
  ink();

  // 눈 — 앞 눈 크게 · 먼 눈 좁게. 진한 윗속눈썹 + 눈동자 + 반짝임. 끝나면 X 눈, 가끔 감음
  const EY = HY + 4.5;
  const eyes = [
    { x: HX + 11.2, rx: 1.6, ry: 4.5, far: true },
    { x: HX + 5.6, rx: 3.7, ry: 5.3, far: false },
  ];
  if (o.over || o.blink) {
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    for (const e of eyes) {
      ctx.beginPath();
      if (o.over) {
        ctx.moveTo(e.x - e.rx * 0.7, EY - 2.2);
        ctx.lineTo(e.x + e.rx * 0.7, EY + 2.2);
        ctx.moveTo(e.x + e.rx * 0.7, EY - 2.2);
        ctx.lineTo(e.x - e.rx * 0.7, EY + 2.2);
      } else {
        ctx.moveTo(e.x - e.rx, EY + 1);
        ctx.quadraticCurveTo(e.x, EY + 3, e.x + e.rx, EY + 1);
      }
      ctx.stroke();
    }
  } else {
    for (const e of eyes) {
      ctx.fillStyle = pal.white;
      ellipse(e.x, EY, e.rx, e.ry);
      ctx.fill();
      const iris = ctx.createLinearGradient(0, EY - e.ry, 0, EY + e.ry);
      iris.addColorStop(0, pal.irisBottom);
      iris.addColorStop(1, pal.irisTop);
      ctx.fillStyle = iris;
      ellipse(e.x + e.rx * 0.1, EY + 0.5, e.rx * 0.85, e.ry * 0.86);
      ctx.fill();
      ctx.fillStyle = pal.ink;
      ellipse(e.x + e.rx * 0.15, EY + 0.3, e.rx * 0.38, e.ry * 0.4);
      ctx.fill();
      // 윗속눈썹 — 굵게, 앞 눈은 바깥 끝을 살짝 올림
      ctx.lineWidth = e.far ? 1.8 : 2.4;
      ctx.beginPath();
      ctx.ellipse(e.x, EY, e.rx + 0.2, e.ry + 0.2, 0, 1.08 * Math.PI, 1.92 * Math.PI);
      if (!e.far) ctx.lineTo(e.x + e.rx + 1.3, EY - e.ry + 0.6);
      ctx.stroke();
      // 반짝임 큰 것 · 작은 것
      ctx.fillStyle = pal.white;
      ellipse(e.x - e.rx * 0.3, EY - 1.9, e.rx * 0.4, e.ry * 0.3);
      ctx.fill();
      ellipse(e.x + e.rx * 0.35, EY + 2.6, e.rx * 0.2, e.ry * 0.13);
      ctx.fill();
    }
  }
  ink();

  // 볼 (분홍 + 빗금 셋)
  ctx.fillStyle = pal.blush;
  ellipse(HX + 4.6, EY + 6.6, 3.4, 2);
  ctx.fill();
  ctx.strokeStyle = pal.blushLine;
  ctx.lineWidth = 0.8;
  for (const dx of [-1.5, 0, 1.5]) {
    ctx.beginPath();
    ctx.moveTo(HX + 4.6 + dx - 0.5, EY + 7.4);
    ctx.lineTo(HX + 4.6 + dx + 0.5, EY + 5.8);
    ctx.stroke();
  }

  // 입 — ":3" 고양이 입 + 아래로 벌린 입 · 혀 (끝나면 물결 입)
  const MX = HX + 11.2;
  const MY = EY + 7;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.2;
  if (o.over) {
    ctx.beginPath();
    ctx.moveTo(MX - 2.2, MY + 1);
    ctx.quadraticCurveTo(MX - 1.1, MY - 0.4, MX, MY + 1);
    ctx.quadraticCurveTo(MX + 1.1, MY + 2.4, MX + 2.2, MY + 1);
    ctx.stroke();
  } else {
    ctx.fillStyle = pal.mouth;
    ctx.beginPath();
    ctx.moveTo(MX - 1.8, MY);
    ctx.quadraticCurveTo(MX, MY + 0.7, MX + 1.8, MY);
    ctx.quadraticCurveTo(MX + 1.5, MY + 3.4, MX, MY + 3.4);
    ctx.quadraticCurveTo(MX - 1.5, MY + 3.4, MX - 1.8, MY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.tongue;
    ellipse(MX, MY + 2.6, 1.1, 0.75);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(MX - 2.4, MY - 0.7);
    ctx.quadraticCurveTo(MX - 1.2, MY + 0.7, MX, MY - 0.3);
    ctx.quadraticCurveTo(MX + 1.2, MY + 0.7, MX + 2.4, MY - 0.7);
    ctx.stroke();
  }
  ink();

  // 머리카락 — 정수리 · 뒤통수를 감싸고, 뒤로 말린 끝 + 이마에 부드럽게 뾰족한 앞머리(눈 위를 살짝 덮음)
  const hair = ctx.createLinearGradient(0, HY - HR - 3, 0, HY + 10);
  hair.addColorStop(0, pal.hairTop);
  hair.addColorStop(1, pal.hairBottom);
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(HX, HY - 0.5, HR + 2, -0.07 * Math.PI, 0.64 * Math.PI, true);
  // 뒷머리 끝 — 둥글게 뻗친 세 가닥
  ctx.quadraticCurveTo(HX - 9, HY + 13.5, HX - 10.5, HY + 13.5);
  ctx.quadraticCurveTo(HX - 8, HY + 12, HX - 6.5, HY + 12);
  ctx.quadraticCurveTo(HX - 5, HY + 14.5, HX - 3, HY + 14.5);
  ctx.quadraticCurveTo(HX - 3.5, HY + 10, HX - 2, HY + 6);
  // 귀 앞을 지나 이마로
  ctx.quadraticCurveTo(HX - 1.5, HY + 1, HX - 0.5, HY - 2.5);
  // 앞머리 — 세 가닥, 끝은 부드러운 뾰족
  ctx.quadraticCurveTo(HX + 1.5, HY + 0.5, HX + 2.6, HY + 3.4);
  ctx.quadraticCurveTo(HX + 3.6, HY - 1, HX + 5, HY - 2.6);
  ctx.quadraticCurveTo(HX + 7, HY + 0.5, HX + 8.6, HY + 2.8);
  ctx.quadraticCurveTo(HX + 9.2, HY - 1.5, HX + 10.6, HY - 2.8);
  ctx.quadraticCurveTo(HX + 12.2, HY - 0.8, HX + 14.2, HY + 0.8);
  ctx.closePath();
  fs();
  // 윤기 — 머리 둘레 따라 밝은 줄 두 개 + 앞머리 결 하나
  ctx.strokeStyle = pal.hairShine;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(HX, HY - 0.5, HR - 2.4, -0.9 * Math.PI, -0.7 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(HX, HY - 0.5, HR - 2.4, -0.6 * Math.PI, -0.47 * Math.PI);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(HX + 6.5, HY - 6);
  ctx.quadraticCurveTo(HX + 7.5, HY - 3.5, HX + 7.8, HY - 1.5);
  ctx.stroke();
  ink();

  // 헤드폰 — 귀 자리 덮개 + 머리 위로 머리선 따라 넘어가는 띠
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.moveTo(HX - 5, HY - 3);
  ctx.quadraticCurveTo(HX - 5.5, HY - HR + 2, HX - 3, HY - HR - 0.6);
  ctx.arc(HX, HY - 0.5, HR + 0.4, -0.57 * Math.PI, -0.3 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = pal.phones;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ink();
  ctx.fillStyle = pal.phones;
  roundRect(ctx, HX - 8.6, HY - 4.2, 7.6, 12, 3.8);
  fs();
  ctx.fillStyle = pal.phonesInner;
  ellipse(HX - 4.8, HY + 1.8, 2, 3.6);
  ctx.fill();
}

/** 피그마 AI로 그린 게임 그림(public/images/game/<이름>.png) — 처음 부를 때 한 번 불러 둔다 */
const artCache: Record<string, HTMLImageElement> = {};
function art(name: string) {
  if (typeof window === "undefined") return null;
  if (!artCache[name]) {
    const im = new window.Image();
    im.src = `/images/game/${name}.png`;
    artCache[name] = im;
  }
  return artCache[name];
}
function ready(im: HTMLImageElement | null): im is HTMLImageElement {
  return !!im && im.complete && im.naturalWidth > 0;
}
/** 그림 위에 색을 덮어 물들인 복사본(밤 = 남색 반투명, 낮 = 투명) — 그림 · 색마다 한 번만 만든다 */
const tintCache = new Map<string, HTMLCanvasElement | HTMLImageElement>();
function tinted(im: HTMLImageElement, color: string) {
  const key = `${im.src}|${color}`;
  let c = tintCache.get(key);
  if (!c) {
    const cv = document.createElement("canvas");
    cv.width = im.naturalWidth;
    cv.height = im.naturalHeight;
    const x = cv.getContext("2d");
    if (x) {
      x.drawImage(im, 0, 0);
      x.globalCompositeOperation = "source-atop";
      x.fillStyle = color;
      x.fillRect(0, 0, cv.width, cv.height);
    }
    c = x ? cv : im;
    tintCache.set(key, c);
  }
  return c;
}
