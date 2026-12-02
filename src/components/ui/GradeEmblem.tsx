"use client";

import Image from "next/image";

/**
 * 활동 등급 아이콘 Lv.1 ~ Lv.7 — 피그마 "풍투데이 등급 아이콘" › 등급 아이콘 (Level Badge 7종).
 *
 * 구성 (피그마 그대로):
 * - 방패: 육각 면 + 베벨 장식 SVG (public/images/grades/badge-{레벨}.svg) — 레벨이 오를수록 날개 · 뿔 · 왕관이 붙는다
 *   1 회색 · 2 빨강 · 3 주황 · 4 금(3레벨 색) · 5 초록 · 6 파랑 · 7 보라
 *   모양은 피그마 그대로, 칠은 사이트 아이콘 스타일(꽉 찬 면 + 위아래 그라데이션 하나)로 다듬었다 —
 *   광택 띠 · 안쪽 그림자 · 밝은 테두리 없음, 베벨 면은 앞판과 같은 색 (2026-12-02)
 *   안쪽 면은 헤더 아이콘처럼 맑은 중간 톤 그라데이션 (어두운 유리 느낌 없음), 안쪽 베벨 고리도 같은 색
 *   날개 하나당 깃털: 2레벨 1개 · 3레벨 2개 (피그마의 맨 아래 깃털을 뺌) · 4~7레벨 3개
 *   4레벨 = 피그마 6레벨 모양(깃털 3개 + 위 별)에 3레벨 금색, 5 · 6레벨 = 피그마 4 · 5레벨
 *   7레벨 = 피그마 6레벨 모양(보라) − 별 + 피그마 7레벨 왕관 (4레벨 별처럼 한 면 + 단색 그림자, 0.8배, 아래 리본 없음)
 * - 숫자: 35px, 레벨마다 다른 밝은 색 + 아래 2px 그림자 (피그마 200 × 240 판에서 가운데 (100, 119)).
 *   서체는 피그마의 Bungee 대신 사이트 제목 서체 학교안심 알림장 Bold (--font-score, 2026-12-02 사용자 요청)
 *
 * 피그마 판(200 × 240)에서 일곱 방패가 모두 들어가는 칸(x 36~164 · y 56~182, 128 × 126)만 잘라 쓴다.
 * → 모든 레벨이 같은 비율로 줄어들어, 레벨이 오를수록 방패가 커지는 차이가 그대로 보인다.
 */

const BOX = { x: 36, y: 56, w: 128, h: 126 };

/** 레벨별 방패 자리 (피그마 판 좌표: 위쪽 · 가로 · 세로, 가운데 x = 100) 와 숫자 색 · 그림자 색 */
const BADGES: { top: number; w: number; h: number; num: string; shadow: string }[] = [
  { top: 72.89, w: 89, h: 99.04, num: "#edf0f7", shadow: "10, 6, 26" },
  { top: 72.89, w: 112.6, h: 99.04, num: "#ffd4d6", shadow: "46, 4, 6" },
  { top: 72.89, w: 117.76, h: 99.04, num: "#fff0ce", shadow: "10, 6, 26" },
  { top: 58.68, w: 126.36, h: 113.21, num: "#fff0ce", shadow: "10, 6, 26" },
  { top: 59.31, w: 122.92, h: 112.58, num: "#d4ffe7", shadow: "10, 6, 26" },
  { top: 58.68, w: 122.92, h: 113.21, num: "#deeaff", shadow: "6, 13, 26" },
  { top: 57.93, w: 126.36, h: 113.96, num: "#e8ceff", shadow: "17, 6, 26" },
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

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
  /** 가로 px (세로는 128 : 126 비율) */
  size?: number;
  className?: string;
  /** 화면 읽기 프로그램용 이름. 없으면 장식으로 숨긴다 */
  title?: string;
}) {
  const lv = Math.min(BADGES.length, Math.max(1, Math.round(level)));
  const b = BADGES[lv - 1];
  const k = size / BOX.w;

  return (
    <span
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ position: "relative", display: "inline-block", flex: "none", width: size, height: (size * BOX.h) / BOX.w, verticalAlign: "middle" }}
    >
      <Image
        src={`/images/grades/badge-${lv}.svg`}
        alt=""
        width={Math.round(b.w)}
        height={Math.round(b.h)}
        unoptimized
        style={{
          position: "absolute",
          left: pct(100 - b.w / 2 - BOX.x, BOX.w),
          top: pct(b.top - BOX.y, BOX.h),
          width: pct(b.w, BOX.w),
          height: pct(b.h, BOX.h),
          maxWidth: "none",
        }}
      />
      <span
        style={{
          position: "absolute",
          left: pct(100 - BOX.x, BOX.w),
          top: pct(119 - BOX.y, BOX.h),
          transform: "translate(-50%, -50%)",
          font: `700 ${35 * k}px/1 var(--font-score)`,
          letterSpacing: 0,
          color: b.num,
          textShadow: `0 ${2 * k}px ${2 * k}px rgba(${b.shadow}, 0.3)`,
          whiteSpace: "nowrap",
        }}
      >
        {lv}
      </span>
    </span>
  );
}
