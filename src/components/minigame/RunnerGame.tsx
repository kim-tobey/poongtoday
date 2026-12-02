"use client";

/**
 * 풍투 러너 — 풍투데이 전용 단순 캔버스 러너 (독자 디자인)
 * - 주인공: 끈 달린 동그란 "풍선" 하나. 바닥 위를 굴러가며 점프만 한다.
 * - 장애물: 랭킹 차트 막대 모양 기둥 1~3개 묶음. 공중의 별을 먹으면 보너스 +20점.
 * - 점수 = 이동 거리(m) + 별 보너스. 속도는 조금씩 빨라진다.
 * - 조작: Space · ↑ · 화면 탭 = 점프/시작/다시 하기, P = 일시정지. 창을 벗어나면 자동 일시정지.
 * - "동작 줄이기"를 켜면 배경 · 바닥 눈금 흐름, 찌그러짐, 별 반짝임을 끄고 최고 속도를 낮춘다.
 * - 최고 점수는 이 브라우저(localStorage)에만 저장 (막혀 있으면 이번 방문 동안만 기억).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { fmt } from "@/lib/format";
import f from "@/components/member/form.module.css";
import s from "./minigame.module.css";

const BEST_KEY = "poongtoday.runner.best";
const H = 240;
const GROUND = H - 44;
const PX = 72; // 풍선 x
const R = 15; // 풍선 반지름
const GRAVITY = 2300;
const JUMP_V = -780;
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

interface World {
  y: number; // 풍선 바닥 기준 높이 (0 = 바닥, 음수 = 위)
  vy: number;
  speed: number;
  dist: number;
  bonus: number;
  bars: Bar[];
  stars: Star[];
  nextGap: number;
  scroll: number;
  t: number;
  pops: { x: number; y: number; t: number }[];
}

interface Palette {
  accent: string;
  accentText: string;
  bar: string;
  star: string;
  line: string;
  grid: string;
  text: string;
  text3: string;
  bg: string;
}

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
  return {
    accent: v("--accent", "#2c78fd"),
    accentText: v("--accent-text", "#6ca6ff"),
    bar: v("--chart-don", "#ffa940"),
    star: v("--gold", "#f7df4e"),
    line: v("--line-strong", "#31354f"),
    grid: v("--line", "#262838"),
    text: v("--text-strong", "#ffffff"),
    text3: v("--text-3", "#7c8594"),
    bg: v("--card", "#191b24"),
  };
}

function freshWorld(): World {
  return { y: 0, vy: 0, speed: START_SPEED, dist: 0, bonus: 0, bars: [], stars: [], nextGap: 420, scroll: 0, t: 0, pops: [] };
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
  const sizeRef = useRef({ w: 640, dpr: 1 });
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
    const { w: W, dpr } = sizeRef.current;
    const wd = world.current;
    const rm = reduceRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 차트처럼 가로 눈금선
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    for (let gy = GROUND - 50; gy > 20; gy -= 50) {
      ctx.beginPath();
      ctx.moveTo(0, gy + 0.5);
      ctx.lineTo(W, gy + 0.5);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 바닥 + 눈금 (동작 줄이기면 눈금 고정)
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND + 1);
    ctx.lineTo(W, GROUND + 1);
    ctx.stroke();
    const off = rm ? 0 : wd.scroll % 40;
    ctx.lineWidth = 1;
    for (let x = -off; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, GROUND + 2);
      ctx.lineTo(x + 0.5, GROUND + 8);
      ctx.stroke();
    }

    // 막대 장애물 (윗모서리만 둥글게)
    ctx.fillStyle = pal.bar;
    for (const b of wd.bars) {
      const top = GROUND - b.h;
      const r = Math.min(5, b.w / 2);
      ctx.beginPath();
      ctx.moveTo(b.x, GROUND);
      ctx.lineTo(b.x, top + r);
      ctx.quadraticCurveTo(b.x, top, b.x + r, top);
      ctx.lineTo(b.x + b.w - r, top);
      ctx.quadraticCurveTo(b.x + b.w, top, b.x + b.w, top + r);
      ctx.lineTo(b.x + b.w, GROUND);
      ctx.closePath();
      ctx.fill();
    }

    // 별
    for (const st of wd.stars) {
      if (st.got) continue;
      const tw = rm ? 1 : 0.85 + Math.sin(wd.t * 8 + st.x * 0.05) * 0.15;
      drawStar(ctx, st.x, st.y, 9 * tw, pal.star);
    }

    // 별 먹은 자리 +20
    ctx.font = "700 13px 'Spoqa Han Sans Neo', sans-serif";
    ctx.textAlign = "center";
    for (const p of wd.pops) {
      const a = Math.max(0, 1 - p.t / 0.7);
      ctx.globalAlpha = a;
      ctx.fillStyle = pal.star;
      ctx.fillText("+20", p.x, p.y - (rm ? 0 : p.t * 30));
    }
    ctx.globalAlpha = 1;

    // 풍선 (끈 + 몸 + 하이라이트)
    const cy = GROUND - R + wd.y;
    const air = wd.y < -1;
    const sx = !rm && air ? 0.94 : 1;
    const sy = !rm && air ? 1.06 : 1;
    ctx.strokeStyle = pal.text3;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PX - 2, cy + R);
    const sway = rm ? 0 : Math.sin(wd.t * 10) * 3;
    ctx.quadraticCurveTo(PX - 10, cy + R + 8 + sway, PX - 18, cy + R + 4);
    ctx.stroke();
    ctx.save();
    ctx.translate(PX, cy);
    ctx.scale(sx, sy);
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(-5, -6, 4, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // 매듭
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(-3, R - 1);
    ctx.lineTo(3, R - 1);
    ctx.lineTo(0, R + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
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

      // 점프 물리
      wd.vy += GRAVITY * dt;
      wd.y += wd.vy * dt;
      if (wd.y > 0) {
        wd.y = 0;
        wd.vy = 0;
      }

      // 이동
      for (const b of wd.bars) b.x -= dx;
      for (const st of wd.stars) st.x -= dx;
      wd.bars = wd.bars.filter((b) => b.x + b.w > -20);
      wd.stars = wd.stars.filter((st) => st.x > -20);
      wd.pops = wd.pops.map((p) => ({ ...p, t: p.t + dt })).filter((p) => p.t < 0.7);

      // 새 장애물
      wd.nextGap -= dx;
      if (wd.nextGap <= 0) {
        const n = 1 + Math.floor(Math.random() * (wd.speed > 450 ? 3 : 2));
        let x = W + 10;
        for (let i = 0; i < n; i++) {
          const bw = 14 + Math.floor(Math.random() * 6);
          const bh = 22 + Math.floor(Math.random() * (wd.speed > 420 ? 38 : 26));
          wd.bars.push({ x, w: bw, h: bh });
          x += bw + 4;
        }
        // 막대 위나 사이 공중에 별
        if (Math.random() < 0.45) {
          wd.stars.push({ x: W + 10 + (x - W) / 2, y: GROUND - 100 - Math.random() * 20, got: false });
        }
        wd.nextGap = wd.speed * (0.85 + Math.random() * 0.8) + 120;
      }

      // 충돌 (원 vs 막대, 판정은 조금 너그럽게)
      const cy = GROUND - R + wd.y;
      for (const b of wd.bars) {
        const nx = Math.max(b.x + 2, Math.min(PX, b.x + b.w - 2));
        const ny = Math.max(GROUND - b.h + 2, Math.min(cy, GROUND));
        if ((PX - nx) ** 2 + (cy - ny) ** 2 < (R - 2) ** 2) return true;
      }
      for (const st of wd.stars) {
        if (!st.got && (PX - st.x) ** 2 + (cy - st.y) ** 2 < (R + 10) ** 2) {
          st.got = true;
          wd.bonus += 20;
          wd.pops.push({ x: st.x, y: st.y - 12, t: 0 });
        }
      }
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
    if (wd.y >= -0.5) wd.vy = JUMP_V;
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
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { w, dpr };
      c.width = w * dpr;
      c.height = H * dpr;
      c.style.width = `${w}px`;
      c.style.height = `${H}px`;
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
                <p className={s.ovTitle}>풍투 러너</p>
                <p className={s.ovText}>풍선이 굴러가요! 막대는 점프로 넘고, 별을 모으면 +20점이에요.</p>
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

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
