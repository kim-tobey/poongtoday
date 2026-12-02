"use client";

import { useId } from "react";

/**
 * 헤더용 아이콘 (SVG). 단순한 모양 + 그라데이션 하나. 그림자 · 광택 없음.
 * 한 화면에 같은 아이콘이 여러 번 나와도 그라데이션 id 가 겹치지 않게 useId 를 쓴다.
 */

function useGrad() {
  return `g${useId().replace(/:/g, "")}`;
}

/** 위 → 아래 그라데이션 */
function Grad({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
    </defs>
  );
}

/** 검색 — 파란 돋보기 */
export function Search3D() {
  const id = useGrad();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#6ab8ff" to="#1f6ff0" />
      <path d="M15.2 15.2l5 5" stroke={`url(#${id})`} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="10.5" cy="10.5" r="6.4" fill="none" stroke={`url(#${id})`} strokeWidth="3.2" />
    </svg>
  );
}

/** 알림 — 노란 종 */
export function Bell3D() {
  const id = useGrad();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ffd84a" to="#f29a0c" />
      <circle cx="12" cy="19.2" r="2.2" fill="#f29a0c" />
      <path d="M12 3c-3.9 0-6.4 2.9-6.4 6.7v3.6L4 15.6c-.5.7 0 1.6.8 1.6h14.4c.8 0 1.3-.9.8-1.6l-1.6-2.3V9.7C18.4 5.9 15.9 3 12 3z" fill={`url(#${id})`} />
    </svg>
  );
}

/** 설정 — 회색 톱니바퀴 */
export function Gear3D() {
  const id = useGrad();
  const teeth = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#c9d2df" to="#7d899b" />
      {teeth.map((a) => (
        <rect key={a} x="10.2" y="1.8" width="3.6" height="4.4" rx="1.2" fill={`url(#${id})`} transform={`rotate(${a} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="7.2" fill={`url(#${id})`} />
      <circle cx="12" cy="12" r="3" fill="#4d8dff" />
    </svg>
  );
}

/** 다크 모드일 때 — 노란 초승달 */
export function Moon3D() {
  const id = useGrad();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ffe06a" to="#f2a10c" />
      {/* 초승달 모양은 중심이 (12.6, 11.5) 라 다른 아이콘보다 위 · 오른쪽에 떠 보인다 → 중심을 (12, 12.1) 로 옮긴다 */}
      <path d="M15.4 3A8.8 8.8 0 1 0 21 15.2 7 7 0 0 1 15.4 3z" transform="translate(-0.6 0.65)" fill={`url(#${id})`} />
    </svg>
  );
}

/** 라이트 모드일 때 — 주황 해 */
export function Sun3D() {
  const id = useGrad();
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ffd24a" to="#f5860c" />
      {rays.map((a) => (
        <rect key={a} x="11" y="1" width="2" height="3.4" rx="1" fill="#f7a21c" transform={`rotate(${a} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="5.6" fill={`url(#${id})`} />
    </svg>
  );
}
