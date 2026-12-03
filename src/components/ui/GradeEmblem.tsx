"use client";

import { useId } from "react";

/**
 * 활동 등급 아이콘 Lv.1 ~ Lv.7.
 *
 * 모양은 프로토타입(포인트 상점 "쌓이는 활동, 높아지는 등급")의 방패를 가져왔고,
 * 그림체는 사이트 아이콘 스타일(꽉 찬 면 + 위아래 그라데이션 하나, 광택 · 테두리 없음)로 다시 그렸다 (2026-12-02).
 * - 바깥 방패 + 안쪽 방패(진한 색) 두 겹, 가운데 숫자(학교안심 알림장 Bold, --font-score)
 * - 색: 기획서 그대로 1 회색 · 2 초록 · 3 청록 · 4 파랑 · 5 보라 · 6 주황 · 7 금
 * - 장식: 5 · 6레벨 황금별 하나 · 7레벨 왕관 (위 → 아래 그라데이션 한 면 + 그라데이션 테두리 선 + 아래 그림자)
 */

/** 레벨별 색 — 기획서(프로토타입 v3) 등급 방패 색을 그대로 가져와 우리 스타일(위 → 아래 그라데이션 하나)로 칠함.
 *  [바깥 위(기획서 밝은 색과 테두리 색의 중간), 바깥 아래(기획서 테두리 색), 안쪽 위(테두리 → 안쪽 색 중간), 안쪽 아래(기획서 안쪽 색), 숫자 · 별 · 왕관(기획서 글자 색)]
 *  1 회색 · 2 초록 · 3 청록 · 4 파랑 · 5 보라 · 6 주황 · 7 금 */
const COLORS: [string, string, string, string, string][] = [
  ["#cfd4db", "#a5adba", "#6a717d", "#3a404b", "#e4e8ee"],
  ["#a9d8bd", "#5fb383", "#3b7957", "#1d4a33", "#d3f0df"],
  ["#9ed2d1", "#4aa7a6", "#2e7373", "#17484a", "#cdeeed"],
  ["#91b1f6", "#2763ec", "#1e49a7", "#16336f", "#d5e3ff"],
  ["#bba9ed", "#7b5bd6", "#513c96", "#2f2362", "#e1d7ff"],
  ["#f1c689", "#e0912b", "#965e18", "#5a3508", "#ffe2ae"],
  ["#e1be70", "#bc7b19", "#754f16", "#3b2b13", "#ffe6a0"],
];

const OUTER = "M32 3 57 14v23c0 13-15 24-25 30C22 61 7 50 7 37V14Z";
const INNER = "m32 9 19 8.5V37c0 10-12 19-19 23-7-4-19-13-19-23V17.5Z";

/** 별 — 정오각형 비율로 계산한 반듯한 별 (안쪽 반지름 = 바깥 × 0.47) */
function starPath(cx: number, cy: number, R: number) {
  const pt = (rad: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`;
  };
  return "M" + Array.from({ length: 10 }, (_, k) => pt(k % 2 ? R * 0.47 : R, k * 36)).join(" ") + "Z";
}

/** 레벨별 위 장식 — 5 · 6 별 하나 · 7 왕관 (방패 윗선에 걸치게) */
const ORNAMENT: Record<number, string> = {
  5: starPath(32, 10.7, 8.2),
  6: starPath(32, 10.7, 8.2),
  7: "M20.5 9 25 13l7-8.5 7 8.5 4.5-4-2.2 10H22.7Z",
};

/** 별 · 왕관 색 — 모든 레벨 같은 황금색 (면 위 → 아래, 테두리 선 위 → 아래) */
const ORN_FILL = ["#ffe6a6", "#f6c26e"] as const;
const ORN_LINE = ["#e3aa52", "#c98d36"] as const;

/** 방패 높이 — 예전 피그마 등급 아이콘(4~7레벨)과 같은 크기, 일곱 레벨 모두 같다 (128 × 126 칸 기준 세로 px, 아래 끝 115.9) */
const HEIGHT = 113.2;
const BOTTOM = 115.9;

/** 보이는 칸 (viewBox) — 방패 가로 7~57 · 세로 3~67 에 여유 1 */
const VB = { x: 6, y: 2, w: 52, h: 66 };

/* ───────── 숫자 상자 ───────── */

/** 레벨 숫자 상자 — 테두리 있는 작은 상자 (글자 크기 font px). "Lv" 글자 옆에 붙여 쓴다 */
export function GradeNumber({ level, font = 12 }: { level: number; font?: number }) {
  return (
    <span
      style={{
        minWidth: Math.round(font * 1.35),
        height: Math.round(font * 1.45),
        padding: `0 ${Math.max(3, Math.round(font * 0.3))}px`,
        display: "inline-grid",
        placeItems: "center",
        verticalAlign: "middle",
        borderRadius: Math.max(3, Math.round(font * 0.25)),
        border: "1px solid var(--line-strong)",
        background: "var(--card)",
        color: "var(--text-strong)",
        font: `800 ${font}px/1 var(--font-sans), sans-serif`,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {level}
    </span>
  );
}

/* ───────── 컴포넌트 ───────── */

export default function GradeEmblem({
  level,
  size = 32,
  className,
  title,
}: {
  level: number;
  /** 크기 기준 px — 칸 높이 = size × 126/128, 가로는 방패 폭에 맞춘다(여백 없음) */
  size?: number;
  className?: string;
  /** 화면 읽기 프로그램용 이름. 없으면 장식으로 숨긴다 */
  title?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const lv = Math.min(COLORS.length, Math.max(1, Math.round(level)));
  const [oTop, oBot, iTop, iBot, ink] = COLORS[lv - 1];
  const o = `ge-o${uid}`;
  const i = `ge-i${uid}`;
  const d = `ge-d${uid}`;
  // 칸 높이는 예전과 같고(128 : 126 칸 기준), 가로는 방패 폭에 딱 맞춘다 — 닉네임과 사이에 빈 여백이 생기지 않게 (2026-12-03)
  const boxH = (size * 126) / 128;
  const boxW = Math.round(((boxH * HEIGHT) / 126) * (VB.w / VB.h) * 10) / 10;

  return (
    <span
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ position: "relative", display: "inline-block", flex: "none", width: boxW, height: boxH, verticalAlign: "middle" }}
    >
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} style={{
          position: "absolute",
          left: "50%",
          top: `${((BOTTOM - HEIGHT) / 126) * 100}%`,
          height: `${(HEIGHT / 126) * 100}%`,
          width: "auto",
          transform: "translateX(-50%)",
          overflow: "visible",
        }}>
        <defs>
          <linearGradient id={o} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={oTop} />
            <stop offset="1" stopColor={oBot} />
          </linearGradient>
          <linearGradient id={i} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={iTop} />
            <stop offset="1" stopColor={iBot} />
          </linearGradient>
          {/* 별 · 왕관 면 — 위(밝음) → 아래 그라데이션 하나 (ORN_FILL) */}
          <linearGradient id={d} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ORN_FILL[0]} />
            <stop offset="1" stopColor={ORN_FILL[1]} />
          </linearGradient>
          {/* 별 · 왕관 테두리 선 (ORN_LINE) */}
          <linearGradient id={`${d}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ORN_LINE[0]} />
            <stop offset="1" stopColor={ORN_LINE[1]} />
          </linearGradient>
          {/* 별 · 왕관 아래 그림자 */}
          <filter id={`${d}f`} x="-30%" y="-30%" width="160%" height="180%">
            <feDropShadow dx="0" dy="1.3" stdDeviation="0.9" floodColor={iBot} floodOpacity="0.7" />
          </filter>
        </defs>
        <path d={OUTER} fill={`url(#${o})`} />
        <path d={INNER} fill={`url(#${i})`} />
        {/* 별 · 왕관 = 위아래 그라데이션 한 면 + 그라데이션 테두리 선 + 아래 그림자 */}
        {ORNAMENT[lv] && (
          <path
            d={ORNAMENT[lv]}
            fill={`url(#${d})`}
            stroke={`url(#${d}s)`}
            strokeWidth="1.2"
            strokeLinejoin="round"
            filter={`url(#${d}f)`}
          />
        )}
        <text
          x="32"
          y="34.2"
          textAnchor="middle"
          dominantBaseline="central"
          fill={ink}
          style={{ font: "700 23px/1 var(--font-score)", letterSpacing: 0 }}
        >
          {lv}
        </text>
      </svg>
    </span>
  );
}
