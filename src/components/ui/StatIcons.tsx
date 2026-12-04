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
      <path
        d="M12.6 20.5c.5-3.6 2.4-6 5-6s4.4 2.4 4.9 6z"
        fill={`url(#${id})`}
        opacity="0.55"
      />
      <circle cx="9" cy="7.5" r="4" fill={`url(#${id})`} />
      <path
        d="M1.8 21c.6-4.6 3.4-7.6 7.2-7.6s6.6 3 7.2 7.6z"
        fill={`url(#${id})`}
      />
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
      <path
        d="M4 3.5h16a2.5 2.5 0 0 1 2.5 2.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4.2v-4.2H4A2.5 2.5 0 0 1 1.5 15V6A2.5 2.5 0 0 1 4 3.5z"
        fill={`url(#${id})`}
      />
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
      <path
        d="M12 6.5V12l3.6 2.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ───── 게시글 버튼 아이콘 (추천 · 비추천 · 공유 · 신고) — 같은 스타일: 꽉 찬 모양 + 위아래 그라데이션, 흰 디테일 ───── */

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

/** 엄지 (추천 · 비추천이 같은 모양, 비추천은 뒤집음) */
const THUMB =
  "M8.6 10.4 12.4 3.7c.5-.9 1.6-1.2 2.5-.7.9.5 1.2 1.5 1 2.4l-.9 3.8h5a2.2 2.2 0 0 1 2.1 2.8l-1.8 7.4a2.4 2.4 0 0 1-2.3 1.8H8.6z";

/** 추천 — 파랑 */
export function ThumbUpIcon() {
  const id = `hp${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#6ab8ff" to="#1f6ff0" />
      <rect
        x="1.5"
        y="10.4"
        width="5.4"
        height="10.8"
        rx="1.4"
        fill={`url(#${id})`}
        opacity="0.6"
      />
      <path d={THUMB} fill={`url(#${id})`} />
    </svg>
  );
}

/** 비추천 — 회청색 (빨강은 LIVE · 인기글과 겹쳐서 쓰지 않음) */
export function ThumbDownIcon() {
  const id = `hn${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#b4bfd0" to="#5f6b82" />
      <g transform="rotate(180 12 12)">
        <rect
          x="1.5"
          y="10.4"
          width="5.4"
          height="10.8"
          rx="1.4"
          fill={`url(#${id})`}
          opacity="0.6"
        />
        <path d={THUMB} fill={`url(#${id})`} />
      </g>
    </svg>
  );
}

/** 공유 — 초록, 점 세 개를 잇는 선 */
export function ShareIcon() {
  const id = `hs${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#6ee7a8" to="#14a35c" />
      <path
        d="M17.5 5.5 6.5 12l11 6.5"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="5" r="3.6" fill={`url(#${id})`} />
      <circle cx="6" cy="12" r="3.6" fill={`url(#${id})`} />
      <circle cx="18" cy="19" r="3.6" fill={`url(#${id})`} />
    </svg>
  );
}

/** 신고 — 시계 아이콘과 같은 구성: 꽉 찬 원 + 위아래 그라데이션(주황빨강) + 흰 느낌표 */
export function FlagIcon() {
  const id = `hf${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ff9a7a" to="#e2452e" />
      <circle cx="12" cy="12" r="10.5" fill={`url(#${id})`} />
      <path
        d="M12 6.8v6.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17" r="1.45" fill="#fff" />
    </svg>
  );
}

/* ───── 포인트 미션 아이콘 (출석 · 글 조회 · 글 작성 · 스트리머 조회) — 같은 스타일: 꽉 찬 모양 + 위아래 그라데이션, 흰 디테일.
 *       댓글 작성은 ChatIcon 을 그대로 쓴다 ───── */

/** 출석체크 — 초록 달력 + 흰 체크 */
export function AttendIcon() {
  const id = `ma${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#6ee7a8" to="#14a35c" />
      <rect x="7" y="1.8" width="2.4" height="5" rx="1.2" fill="#14a35c" />
      <rect x="14.6" y="1.8" width="2.4" height="5" rx="1.2" fill="#14a35c" />
      <rect x="2" y="4" width="20" height="18" rx="3.2" fill={`url(#${id})`} />
      <path
        d="M7.6 13.6l3 3 5.8-6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 게시글 조회 — 파란 문서 + 흰 줄 */
export function PostViewIcon() {
  const id = `mv${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#6ab8ff" to="#1f6ff0" />
      <rect
        x="3.5"
        y="1.5"
        width="17"
        height="21"
        rx="3"
        fill={`url(#${id})`}
      />
      <path
        d="M7.5 7.5h9M7.5 12h9M7.5 16.5h5.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 게시글 작성 — 노란 연필 (알림 종과 같은 색) */
export function PencilIcon() {
  const id = `mw${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ffd84a" to="#f29a0c" />
      <path
        d="M15.6 2.9a2.6 2.6 0 0 1 3.7 0l1.8 1.8a2.6 2.6 0 0 1 0 3.7L9.4 20.1 3 21.5a.5.5 0 0 1-.6-.6l1.4-6.4z"
        fill={`url(#${id})`}
      />
      <path
        d="M13.4 5.1l5.5 5.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 스트리머 · 후원자 조회 — 분홍 사람 (머리 + 몸) */
export function ProfileViewIcon() {
  const id = `mp${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ff9ec4" to="#e8457f" />
      <circle cx="12" cy="7" r="5" fill={`url(#${id})`} />
      <path
        d="M2.8 22c.7-5.4 4.3-9 9.2-9s8.5 3.6 9.2 9z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}

/** 미니게임 — 보라 게임패드 + 흰 십자 · 버튼 (상점 미니게임 배너) */
export function GameIcon() {
  const id = `mg${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#c79bff" to="#7a46dc" />
      <path
        d="M7 5.5h10a5.5 5.5 0 0 1 5.4 6.5l-1 5.3a2.9 2.9 0 0 1-5 1.4l-2-2.2h-4.8l-2 2.2a2.9 2.9 0 0 1-5-1.4l-1-5.3A5.5 5.5 0 0 1 7 5.5z"
        fill={`url(#${id})`}
      />
      <path
        d="M7.6 9.4v4M5.6 11.4h4"
        fill="none"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="16.4" cy="10.2" r="1.25" fill="#fff" />
      <circle cx="18.2" cy="12.6" r="1.25" fill="#fff" />
    </svg>
  );
}

/** 즐겨찾기 — 분홍빨강 하트 (같은 스타일: 꽉 찬 모양 + 위아래 그라데이션) */
export function HeartIcon() {
  const id = `mh${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ff8fab" to="#ec3d6b" />
      <path
        d="M12 21.2c-.4 0-.8-.1-1.1-.4C6.6 17.4 2 13.6 2 8.9 2 5.9 4.3 3.5 7.2 3.5c1.9 0 3.6 1 4.8 2.6 1.2-1.6 2.9-2.6 4.8-2.6 2.9 0 5.2 2.4 5.2 5.4 0 4.7-4.6 8.5-8.9 11.9-.3.3-.7.4-1.1.4z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}

/** 후원 티어 — 금색 왕관 (같은 스타일: 꽉 찬 모양 + 위아래 그라데이션). 뾰족한 끝 셋에 구슬, 가운데 보석 하이라이트 — 24 칸을 꽉 채운다 */
export function CrownIcon() {
  const id = `cr${useId().replace(/:/g, "")}`;
  const fill = `url(#${id})`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ffd75e" to="#f59e0b" />
      <path
        d="M2.6 9.6 7.4 13.4 12 6.2l4.6 7.2 4.8-3.8-1.7 10.3a1.6 1.6 0 0 1-1.6 1.3H5.9a1.6 1.6 0 0 1-1.6-1.3z"
        fill={fill}
        stroke={fill}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="2.4" cy="9.2" r="1.9" fill={fill} />
      <circle cx="12" cy="5" r="2.1" fill={fill} />
      <circle cx="21.6" cy="9.2" r="1.9" fill={fill} />
      <circle cx="12" cy="16" r="1.9" fill="#fff6d5" />
    </svg>
  );
}

/** 후원자 — 펼친 손바닥 (같은 스타일: 꽉 찬 모양 + 위아래 그라데이션). 손가락 넷(가운데가 가장 김) + 손바닥 왼쪽 아래에서
    왼쪽 위로 뻗은 엄지(둥근 끝 굵은 선) + 아래가 둥근 손바닥. 그라데이션은 그림 전체 기준(userSpaceOnUse) 하나 */
export function HandIcon() {
  const id = `hd${useId().replace(/:/g, "")}`;
  const fill = `url(#${id})`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="2" x2="0" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffb27a" />
          <stop offset="1" stopColor="#f2711c" />
        </linearGradient>
      </defs>
      <rect x="6.8" y="4.6" width="3" height="10" rx="1.5" fill={fill} />
      <rect x="10.1" y="2.2" width="3" height="11" rx="1.5" fill={fill} />
      <rect x="13.4" y="3" width="3" height="10.5" rx="1.5" fill={fill} />
      <rect x="16.7" y="5.6" width="3" height="8.5" rx="1.5" fill={fill} />
      <path d="M8.2 17.4 4 12.6" stroke={fill} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M6.8 11.2h12.9v4.8a6.6 6.6 0 0 1-6.6 6.6h-.1a6.3 6.3 0 0 1-5.1-2.6L6.8 18z" fill={fill} />
    </svg>
  );
}

/* ───── SOOP 미션 종류 아이콘 — 같은 스타일: 꽉 찬 모양 + 위아래 그라데이션 하나 ───── */

/** 도전 미션 — 보라 깃발 (깃대 + 휘날리는 깃발) */
export function ChallengeIcon() {
  const id = `hf${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#c79bff" to="#7a46dc" />
      <rect x="3.6" y="2" width="2.6" height="20" rx="1.3" fill={`url(#${id})`} />
      <path
        d="M7.6 3.6c2.9-1.5 5.5 1.3 8.5.3 1.7-.6 3.3-.5 4.9.4v9.8c-1.6-.9-3.2-1-4.9-.4-3 1-5.6-1.8-8.5-.3z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}

/** 대결 미션 — 빨간 권투 장갑(옆모습). 깃발처럼 꽉 찬 모양 + 위아래 그라데이션 하나.
 *  엄지는 주먹 앞 아래로 이어진 한 덩어리 실루엣, 짧은 주름 선(한 단계 진한 빨강)만 그어 나눈다. 아래 손목 띠 */
export function BattleIcon() {
  const id = `hg${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ff8f7e" to="#e23d3d" />
      <path
        d="M11.2 2.2h4.2c3.1 0 5.6 2.5 5.6 5.6v3.8c0 2.6-2.1 4.6-4.6 4.6H9.9C6.1 16.2 3 13.5 3 10.4c0-1.8 1.4-3.2 3.2-3.2h1.2V6c0-2.1 1.7-3.8 3.8-3.8z"
        fill={`url(#${id})`}
      />
      <path d="M7.5 7.4c-.1 2.5 1.5 4.3 4 4.6" fill="none" stroke="#b92b2e" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="8.4" y="17.6" width="11" height="4.4" rx="1.4" fill={`url(#${id})`} />
    </svg>
  );
}

/** 지금 방송 중 — 빨간 송출 아이콘 (가운데 점 + 양옆 전파 두 겹, 같은 스타일: 위아래 그라데이션) */
export function LiveIcon() {
  const id = `lv${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ff8a7a" to="#e5383b" />
      <circle cx="12" cy="12" r="3.4" fill={`url(#${id})`} />
      <path
        d="M7.6 7.6a6.2 6.2 0 0 0 0 8.8M16.4 7.6a6.2 6.2 0 0 1 0 8.8M4.4 4.4a10.7 10.7 0 0 0 0 15.2M19.6 4.4a10.7 10.7 0 0 1 0 15.2"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 원화 후원 합계 — 금색 동전 + 흰 ₩ (펀네이션처럼 원으로 세는 후원) */
export function CoinIcon() {
  const id = `cn${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <Grad id={id} from="#ffd36b" to="#f09a1a" />
      <circle cx="12" cy="12" r="10.5" fill={`url(#${id})`} />
      <circle cx="12" cy="12" r="7.8" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
      <path
        d="M7.4 8.2 9.2 16l2.8-6.4 2.8 6.4 1.8-7.8M6.8 11.4h10.4"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
