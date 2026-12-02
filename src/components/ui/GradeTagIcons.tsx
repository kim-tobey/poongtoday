"use client";

import { useId, type ReactNode } from "react";

/**
 * 등급 상징 아이콘 7종 (viewBox 32 × 32) — 사용자가 보내 준 "그림 + 옆 숫자 상자" 형태의 레퍼런스를 바탕으로 새로 그렸다.
 * 레벨이 오를수록 새싹 → 동 · 은 · 금 별 메달 → 해바라기 → 장미 → 하트 꽃으로 자란다.
 * 헤더 아이콘(검색 · 알림 · 설정 · 밝기)과 같은 무드: 단순한 모양 + 위아래 그라데이션, 광택 · 그림자 없음.
 */

function Grad({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}

/** 별 다각형 (가운데, 바깥 반지름, 안쪽 반지름) */
function starPath(cx: number, cy: number, r: number, ri: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? ri : r;
    return `${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`;
  });
  return `M${pts.join("L")}Z`;
}

/** 리본 달린 별 메달 */
function Medal({ id, ribbon, star }: { id: string; ribbon: [string, string]; star: [string, string] }) {
  return (
    <>
      <defs>
        <Grad id={`${id}r`} from={ribbon[0]} to={ribbon[1]} />
        <Grad id={`${id}s`} from={star[0]} to={star[1]} />
      </defs>
      <path d="M8 2h6l4.5 11h-6z" fill={`url(#${id}r)`} />
      <path d="M24 2h-6l-4.5 11h6z" fill={`url(#${id}r)`} opacity="0.85" />
      <path d={starPath(16, 20.5, 10.5, 4.6)} fill={`url(#${id}s)`} strokeLinejoin="round" stroke={star[1]} strokeWidth="1.2" />
    </>
  );
}

const ICONS: ((id: string) => ReactNode)[] = [
  // 1 새싹
  (id) => (
    <>
      <defs>
        <Grad id={`${id}l`} from="#9be36a" to="#3f9e2c" />
      </defs>
      <ellipse cx="16" cy="27.5" rx="9" ry="2.8" fill="#b9824c" />
      <path d="M16 27V15" stroke="#4a9a32" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M16 17C9.5 17 6 13 6 8.5c6 0 10 3.5 10 8.5z" fill={`url(#${id}l)`} />
      <path d="M16 14.5c0-5.5 4-9.5 10-9.5 0 5.5-4 9.5-10 9.5z" fill={`url(#${id}l)`} />
    </>
  ),
  // 2 동 메달
  (id) => <Medal id={id} ribbon={["#7fb0ff", "#3f6fd8"]} star={["#f2b07a", "#b86a30"]} />,
  // 3 은 메달
  (id) => <Medal id={id} ribbon={["#8fe08a", "#3d9e45"]} star={["#eef2f8", "#9aa6b8"]} />,
  // 4 금 메달
  (id) => <Medal id={id} ribbon={["#c79bff", "#7a46dc"]} star={["#ffe27a", "#e39a12"]} />,
  // 5 해바라기 — 꽃머리 + 줄기 · 잎 (6 · 7 과 같은 구성)
  (id) => (
    <>
      <defs>
        <Grad id={`${id}p`} from="#ffe066" to="#f5a40c" />
        <Grad id={`${id}c`} from="#a9652c" to="#5e3313" />
        <Grad id={`${id}g`} from="#86dc62" to="#2f8a2a" />
      </defs>
      <path d="M16 31.2V19" stroke="#3a9a30" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 27.6c-1.2-3-4.2-4.6-8-4.2.9 3.3 4.2 5 8 4.2z" fill={`url(#${id}g)`} />
      <path d="M16 25.4c1.2-3 4.2-4.6 8-4.2-.9 3.3-4.2 5-8 4.2z" fill={`url(#${id}g)`} />
      <g transform="translate(16 12.2) scale(0.74) translate(-16 -16)">
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx="16" cy="7.2" rx="3.2" ry="5.6" fill={`url(#${id}p)`} transform={`rotate(${i * 30} 16 16)`} />
        ))}
        <circle cx="16" cy="16" r="6.2" fill={`url(#${id}c)`} />
        <circle cx="14.2" cy="14.6" r="0.9" fill="#3d200b" opacity="0.6" />
        <circle cx="17.6" cy="15.4" r="0.9" fill="#3d200b" opacity="0.6" />
        <circle cx="15.6" cy="17.8" r="0.9" fill="#3d200b" opacity="0.6" />
      </g>
    </>
  ),
  // 6 장미
  (id) => (
    <>
      <defs>
        <Grad id={`${id}r`} from="#ff6a6a" to="#c4162a" />
        <Grad id={`${id}g`} from="#7fd35a" to="#2f8a2a" />
      </defs>
      <path d="M16 31V20" stroke="#2f8a2a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 26c-4.5 0-7.5-2.4-8.5-5.5 4 0 7 1.6 8.5 5.5z" fill={`url(#${id}g)`} />
      <path d="M16 24.5c4.5 0 7.5-2.4 8.5-5.5-4 0-7 1.6-8.5 5.5z" fill={`url(#${id}g)`} />
      <path d="M16 3c-6.5 0-10 4.4-10 8.8 0 5.2 4.4 9.2 10 9.2s10-4 10-9.2C26 7.4 22.5 3 16 3z" fill={`url(#${id}r)`} />
      <path d="M11.5 10.5c1.4-2.6 6-3.4 8.4-.8M10.8 14.2c2.2 2.8 8.2 3 10.6-.6M13.6 12.6c.8-1.4 3.6-1.6 4.6.2" fill="none" stroke="#8e0f1f" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
    </>
  ),
  // 7 하트 꽃 — 하트 모양 꽃잎 5장 + 금빛 꽃술 + 줄기 · 잎
  (id) => (
    <>
      <defs>
        <Grad id={`${id}h`} from="#ffb3dc" to="#f0408f" />
        <Grad id={`${id}g`} from="#86dc62" to="#2f8a2a" />
        <radialGradient id={`${id}c`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff3a6" />
          <stop offset="1" stopColor="#f2a91a" />
        </radialGradient>
      </defs>
      <path d="M16 31.2V19" stroke="#3a9a30" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 27.6c-1.2-3-4.2-4.6-8-4.2.9 3.3 4.2 5 8 4.2z" fill={`url(#${id}g)`} />
      <path d="M16 25.4c1.2-3 4.2-4.6 8-4.2-.9 3.3-4.2 5-8 4.2z" fill={`url(#${id}g)`} />
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={a}
          transform={`translate(16 12.5) rotate(${a}) translate(0 -1.2)`}
          d="M0 0C-4.8-2.8-6.4-6.6-4-9.2-2.2-11 0-10.2 0-8.2 0-10.2 2.2-11 4-9.2 6.4-6.6 4.8-2.8 0 0z"
          fill={`url(#${id}h)`}
          stroke="#e0357f"
          strokeWidth="0.5"
          strokeLinejoin="round"
        />
      ))}
      <circle cx="16" cy="12.5" r="3.4" fill={`url(#${id}c)`} />
      <circle cx="15" cy="11.6" r="0.8" fill="#fff" opacity="0.75" />
    </>
  ),
];

/** 레벨 1~7 상징 그림 (정사각형) */
export function GradeSymbol({ level, size }: { level: number; size: number }) {
  const lv = Math.min(ICONS.length, Math.max(1, Math.round(level)));
  const id = `gt${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" style={{ flex: "none", display: "block" }}>
      {ICONS[lv - 1](id)}
    </svg>
  );
}

export const GRADE_TAG_LEVELS = ICONS.length;
