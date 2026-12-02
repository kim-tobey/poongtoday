"use client";

import { useId } from "react";

/**
 * 1 · 2 · 3위 프사 왼쪽 위에 씌우는 금 · 은 · 동 왕관.
 * SOOP 방송국 열혈팬 목록처럼 프사 크기의 약 2/3 크기로 프사 왼쪽 위에 얹는다.
 * 왕관 아래 띠의 가운데가 프사 둘레(왼쪽 위, 가운데에서 235° 방향) 바로 안쪽에 닿고,
 * 그 자리의 둘레 기울기에 맞춰 돌려서 머리에 "씌운" 것처럼 보이게 한다.
 * 쓰는 쪽에서 프사를 position: relative 로 감싸고 이 컴포넌트를 함께 넣는다.
 */

const TONES: Record<1 | 2 | 3, { light: string; mid: string; dark: string; gem?: string }> = {
  1: { light: "#fff3a6", mid: "#f6c23a", dark: "#b37708", gem: "#ff4d6d" },
  2: { light: "#ffffff", mid: "#c9d2df", dark: "#7b8799", gem: "#4da3ff" },
  // 동 왕관은 보석 없이
  3: { light: "#ffd2a8", mid: "#d68a4f", dark: "#8a4a1d" },
};

/** 왕관이 앉는 자리: 프사 가운데에서 235° 방향, 반지름의 85% 지점 / 기울기 -35° */
const SEAT_ANGLE = (235 * Math.PI) / 180;
const SEAT_R = 0.88;
const TILT = -35;
/** viewBox 안에서 아래 띠 가운데 (16, 24.5) */
const BASE = { x: 16 / 32, y: 24.5 / 26 };

export default function RankCrown({ rank, avatarSize }: { rank: number; avatarSize: number }) {
  const id = `rc${useId().replace(/:/g, "")}`;
  if (rank < 1 || rank > 3) return null;
  const t = TONES[rank as 1 | 2 | 3];
  const w = Math.round(avatarSize * 0.54);
  const h = Math.round((w * 26) / 32);
  const r = avatarSize / 2;
  const seatX = r + Math.cos(SEAT_ANGLE) * r * SEAT_R;
  const seatY = r + Math.sin(SEAT_ANGLE) * r * SEAT_R;
  return (
    <svg
      viewBox="0 0 32 26"
      width={w}
      height={h}
      aria-hidden="true"
      style={{
        position: "absolute",
        left: seatX - w * BASE.x,
        top: seatY - h * BASE.y,
        transform: `rotate(${TILT}deg)`,
        transformOrigin: `${BASE.x * 100}% ${BASE.y * 100}%`,
        zIndex: 2,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.light} />
          <stop offset="0.55" stopColor={t.mid} />
          <stop offset="1" stopColor={t.dark} />
        </linearGradient>
      </defs>
      {/* 왕관 몸통: 봉우리 셋 + 아래 띠 */}
      <path
        d="M3 22.5 1.5 7.5l8 6.5L16 3l6.5 11 8-6.5-1.5 15z"
        fill={`url(#${id})`}
        stroke={t.dark}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="3" y="20" width="26" height="4.5" rx="1.6" fill={t.mid} stroke={t.dark} strokeWidth="1.2" />
      {/* 봉우리 끝 구슬 */}
      <circle cx="1.8" cy="6.6" r="1.9" fill={t.light} stroke={t.dark} strokeWidth="1" />
      <circle cx="16" cy="2.4" r="2.1" fill={t.light} stroke={t.dark} strokeWidth="1" />
      <circle cx="30.2" cy="6.6" r="1.9" fill={t.light} stroke={t.dark} strokeWidth="1" />
      {/* 가운데 보석 */}
      {t.gem ? <path d="M16 12.2l2.4 3-2.4 3-2.4-3z" fill={t.gem} stroke={t.dark} strokeWidth="0.8" /> : null}
    </svg>
  );
}
