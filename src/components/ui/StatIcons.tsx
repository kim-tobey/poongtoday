"use client";

import { useId } from "react";

/** 시청자(사람) · 채팅 아이콘 — 헤더 아이콘(검색 · 알림 · 설정 · 밝기)과 같은 스타일: 꽉 찬 모양 + 위아래 그라데이션 하나.
 *  HOT 라이브 · 라이브 카드에서 같이 쓴다 */
export function UsersIcon() {
  const id = `hu${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6ab8ff" />
          <stop offset="1" stopColor="#1f6ff0" />
        </linearGradient>
      </defs>
      <circle cx="16.5" cy="8.5" r="3.2" fill={`url(#${id})`} opacity="0.55" />
      <path d="M12.6 20.5c.5-3.6 2.4-6 5-6s4.4 2.4 4.9 6z" fill={`url(#${id})`} opacity="0.55" />
      <circle cx="9" cy="7.5" r="4" fill={`url(#${id})`} />
      <path d="M1.8 21c.6-4.6 3.4-7.6 7.2-7.6s6.6 3 7.2 7.6z" fill={`url(#${id})`} />
    </svg>
  );
}

export function ChatIcon() {
  const id = `hc${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c79bff" />
          <stop offset="1" stopColor="#7a46dc" />
        </linearGradient>
      </defs>
      <path d="M4 3.5h16a2.5 2.5 0 0 1 2.5 2.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4.2v-4.2H4A2.5 2.5 0 0 1 1.5 15V6A2.5 2.5 0 0 1 4 3.5z" fill={`url(#${id})`} />
      <circle cx="7.5" cy="10.5" r="1.4" fill="#fff" />
      <circle cx="12" cy="10.5" r="1.4" fill="#fff" />
      <circle cx="16.5" cy="10.5" r="1.4" fill="#fff" />
    </svg>
  );
}

/** 방송 시간(시계) — 같은 스타일: 꽉 찬 원 + 위아래 그라데이션, 흰 바늘 */
export function ClockIcon() {
  const id = `hk${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc56b" />
          <stop offset="1" stopColor="#f0811c" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10.5" fill={`url(#${id})`} />
      <path d="M12 6.5V12l3.6 2.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
