"use client";

import { useId } from "react";
import { GradeSymbol } from "./GradeTagIcons";

/**
 * 활동 등급(칭호) 아이콘 Lv.1 ~ Lv.7 (기획서 등급 7단계) — 방패 안에 레벨 숫자.
 *
 * 크게(128 × 136 판) 자세히 그려 두고 화면 크기에 맞게 줄여 쓴다.
 * - 테두리를 변마다 "깎인 면"으로 나눠, 왼쪽 위에서 오는 빛을 받는 정도에 따라 밝기를 다르게 칠한다
 * - 테두리와 안쪽 면 사이의 어두운 홈, 안쪽 면의 작은 깎인 면, 오른쪽 절반의 그늘(접힌 금속판 느낌)
 * - 숫자는 어두운 테두리 + 아래쪽 눌린 그림자로 새긴 느낌
 *
 * 레벨이 오를수록 테두리가 자란다:
 *   1 윗면 평평 → 2 가운데가 솟음 → 3 지붕처럼 뾰족 → 4 안쪽 테 → 5 금테 → 6 금테 + 위 모서리 뿔 → 7 + 꼭대기 · 옆 뿔
 * 안쪽 면 색: 브론즈 → 실버 → 골드 → 블루 → 퍼플 → 레드 → 청록.
 * 숨겨진 사본(데스크톱 / 모바일)이 있어도 그라데이션이 깨지지 않게 인스턴스마다 useId 로 id 를 만든다.
 */

type RGB = [number, number, number];
type Pt = [number, number];
/** [밝은, 중간, 어두운] */
type Tone = [string, string, string];

/** 안쪽 면 */
const FACE: Tone[] = [
  ["#e4a06a", "#b56a35", "#6e3614"],
  ["#d9e0ea", "#97a4b8", "#4e5a70"],
  ["#ffd772", "#e0a22f", "#93570a"],
  ["#7cc6ff", "#3b8ee6", "#174a9c"],
  ["#b58cff", "#7a46dc", "#3b1a85"],
  ["#ff8a72", "#dd4535", "#821616"],
  ["#5fdccb", "#1fa898", "#0b5a52"],
];

const GOLD: Tone = ["#fff3b0", "#f2c13c", "#9c6406"];
/** 테두리 — 5단계부터 금테 */
const RIM: Tone[] = [
  ["#f6c69a", "#c27c45", "#6b3412"],
  ["#ffffff", "#b5c0cf", "#5a667c"],
  ["#fff0b8", "#e0a83c", "#8c560a"],
  ["#eef7ff", "#a9c6e4", "#4c6c94"],
  GOLD,
  GOLD,
  GOLD,
];

/** 방패 바깥 꼭짓점 (시계 방향). 아래 끝은 한 점 — 짧은 변이 있으면 안쪽으로 줄일 때 꼬여서 X 자국이 생긴다 */
const SHAPES: Record<"flat" | "notch" | "peak", Pt[]> = {
  flat: [
    [20, 14],
    [108, 14],
    [116, 22],
    [116, 78],
    [64, 130],
    [12, 78],
    [12, 22],
  ],
  notch: [
    [20, 20],
    [48, 20],
    [64, 8],
    [80, 20],
    [108, 20],
    [116, 28],
    [116, 78],
    [64, 130],
    [12, 78],
    [12, 28],
  ],
  peak: [
    [12, 30],
    [64, 6],
    [116, 30],
    [116, 78],
    [64, 130],
    [12, 78],
  ],
};
const SHAPE_OF = [
  "flat",
  "notch",
  "peak",
  "peak",
  "peak",
  "peak",
  "peak",
] as const;

/** 뿔 [끝, 밑변1, 밑변2] — 방패 뒤에 깔린다 */
const SPIKES_6: [Pt, Pt, Pt][] = [
  [
    [1, 12],
    [26, 22],
    [12, 44],
  ],
  [
    [127, 12],
    [102, 22],
    [116, 44],
  ],
];
const SPIKES_7: [Pt, Pt, Pt][] = [
  [
    [64, -8],
    [52, 14],
    [76, 14],
  ],
  [
    [-1, 86],
    [14, 62],
    [24, 92],
  ],
  [
    [129, 86],
    [114, 62],
    [104, 92],
  ],
];

/** 빛이 오는 쪽 (왼쪽 위) */
const LIGHT: Pt = (() => {
  const l = Math.hypot(-0.55, -1);
  return [-0.55 / l, -1 / l];
})();

/** 숫자 눈속임 보정 [가로, 세로] — 7 은 윗줄 무게로 떠 보이고, 4 는 오른쪽, 1 은 위로 쏠려 보인다 */
const OPTICAL: Record<number, Pt> = { 1: [0, 1.2], 4: [-0.8, 0], 7: [0, 2.4] };

/* ───────── 색 · 도형 계산 (모듈에서 한 번만) ───────── */

const hex = (h: string): RGB =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const css = (c: RGB) => `rgb(${c.map((v) => Math.round(v)).join(",")})`;
const mix = (a: RGB, b: RGB, t: number): RGB =>
  [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB;

/** 빛을 받는 정도(-1 ~ 1)에 따라 어두운 · 중간 · 밝은 색 사이를 고른다 */
function shade(tone: Tone, b: number) {
  const [l, m, d] = tone.map(hex);
  return css(
    b >= 0
      ? mix(m, l, Math.min(1, b * 1.1))
      : mix(m, d, Math.min(1, -b * 0.95)),
  );
}

const centroid = (p: Pt[]): Pt => [
  p.reduce((s, q) => s + q[0], 0) / p.length,
  p.reduce((s, q) => s + q[1], 0) / p.length,
];

/** 변마다 안쪽을 향하는 단위 법선 */
function inwardNormals(p: Pt[]): Pt[] {
  const c = centroid(p);
  return p.map((a, i) => {
    const b = p[(i + 1) % p.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n: Pt = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
    const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (n[0] * (c[0] - mid[0]) + n[1] * (c[1] - mid[1]) < 0) n = [-n[0], -n[1]];
    return n;
  });
}

/** 다각형을 d 만큼 안쪽으로 줄인다 (변마다 같은 두께) */
function inset(p: Pt[], d: number): Pt[] {
  const n = inwardNormals(p);
  return p.map((v, i) => {
    const n1 = n[(i - 1 + p.length) % p.length];
    const n2 = n[i];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [v[0] + (n1[0] + n2[0]) * k, v[1] + (n1[1] + n2[1]) * k];
  });
}

const poly = (p: Pt[]) =>
  `M${p.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join("L")}Z`;

/** 바깥 · 안쪽 다각형 사이를 변마다 사다리꼴(깎인 면)으로 나눈다 */
function facets(outer: Pt[], inner: Pt[]) {
  const n = inwardNormals(outer);
  return outer.map((a, i) => {
    const j = (i + 1) % outer.length;
    // 바깥을 향하는 법선이 빛 쪽을 볼수록 밝다
    const lit = -(n[i][0] * LIGHT[0] + n[i][1] * LIGHT[1]);
    return { d: poly([a, outer[j], inner[j], inner[i]]), lit };
  });
}

type Geo = {
  outer: string;
  rimFacets: { d: string; lit: number }[];
  groove: string;
  faceFacets: { d: string; lit: number }[];
  face: string;
  ring: string;
  /** 왼쪽 위 변들의 하이라이트 선 */
  highlight: string;
};

const GEO: Record<keyof typeof SHAPES, Geo> = Object.fromEntries(
  (Object.keys(SHAPES) as (keyof typeof SHAPES)[]).map((k) => {
    const o = SHAPES[k];
    const rimIn = inset(o, 10);
    const faceOut = inset(o, 13);
    const faceIn = inset(o, 17.5);
    const ring = inset(o, 23);
    const n = inwardNormals(o);
    const edge = inset(o, 1.5);
    const lit = edge
      .map((a, i) => ({
        a,
        b: edge[(i + 1) % edge.length],
        l: -(n[i][0] * LIGHT[0] + n[i][1] * LIGHT[1]),
      }))
      .filter((e) => e.l > 0.35)
      .map(({ a, b }) => {
        // 변 양 끝을 조금 남기고 (모서리에서 겹치지 않게) 긋는다
        const at = (t: number) => [
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t,
        ];
        const [x1, y1] = at(0.1);
        const [x2, y2] = at(0.9);
        return `M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`;
      })
      .join("");
    return [
      k,
      {
        outer: poly(o),
        rimFacets: facets(o, rimIn),
        groove: poly(rimIn),
        faceFacets: facets(faceOut, faceIn),
        face: poly(faceIn),
        ring: poly(ring),
        highlight: lit,
      },
    ];
  }),
) as Record<keyof typeof SHAPES, Geo>;

/** 뿔 하나를 밝은 면 · 어두운 면 두 쪽으로 */
function spikeHalves([tip, b1, b2]: [Pt, Pt, Pt]) {
  const mid: Pt = [(b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2];
  const half = (b: Pt) => {
    // 두 쪽 중 빛 쪽에 있는 면을 밝게
    const side = (b[0] - mid[0]) * LIGHT[0] + (b[1] - mid[1]) * LIGHT[1];
    return { d: poly([tip, b, mid]), lit: side > 0 ? 0.8 : -0.6 };
  };
  return [half(b1), half(b2)];
}

/* ───────── 이미지(PNG) 아이콘 ───────── */

/**
 * 이미지가 있는 레벨 — public/images/grades/lv{레벨}.png (피그마 "풍투데이 등급 아이콘" 파일에서 내보냄).
 * 이 레벨은 그린 방패 대신 이미지를 쓰고 숫자만 위에 얹는다. 없는 레벨은 아래 그린 방패 그대로.
 * 이미지 규격: 투명 배경 PNG 512 × 544, 숫자 없이 방패만.
 * 이미지 속 방패는 그린 방패 좌표를 0.9 배로 줄여 (6.4, 10) 만큼 옮긴 자리 → 숫자도 같은 비율로 옮긴다.
 */
export const GRADE_IMAGE_LEVELS: ReadonlySet<number> = new Set<number>([1, 2, 3, 4, 5, 6, 7]);
const IMAGE_FIT = { k: 0.9, x: 6.4, y: 10 };
const gradeImage = (lv: number) => `/images/grades/lv${lv}.png`;

/* ───────── 숫자 상자 ───────── */

/** 레벨 숫자 상자 — 테두리 있는 작은 상자 (글자 크기 font px). 그림 옆이나 "Lv" 글자 옆에 붙여 쓴다 */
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
  variant = "tag",
  showNumber = true,
}: {
  level: number;
  /**
   * tag(기본): 상징 그림(새싹 → 별 메달 → 해바라기 → 장미 → 하트 꽃) + 옆에 숫자 상자 (사용자 레퍼런스).
   *   헤더 · 등급표 · 내 정보 등 모든 곳에서 이 모양을 쓴다.
   * flat: 단순한 방패 + 흰 숫자 / detail: 피그마 3D 방패 — 지금은 쓰지 않음
   */
  variant?: "tag" | "detail" | "flat";
  /** tag 에서 옆 숫자 상자를 붙일지 (등급표처럼 숫자를 "Lv" 글자 옆에 따로 둘 때는 false) */
  showNumber?: boolean;
  /** 가로 px (세로는 비율대로) */
  size?: number;
  className?: string;
  /** 화면 읽기 프로그램용 이름. 없으면 장식으로 숨긴다 */
  title?: string;
}) {
  const lv = Math.min(FACE.length, Math.max(1, Math.round(level)));
  const face = FACE[lv - 1];
  const rim = RIM[lv - 1];
  const g = GEO[SHAPE_OF[lv - 1]];
  const [dx, dy] = OPTICAL[lv] ?? [0, 0];
  const spikes = [
    ...(lv >= 6 ? SPIKES_6 : []),
    ...(lv >= 7 ? SPIKES_7 : []),
  ].flatMap(spikeHalves);
  /** 작게 보일 때는 가는 선을 굵게 (화면에서 1px 아래로 떨어지지 않게) */
  const thin = size < 40 ? 2.2 : 1.4;

  const u = useId().replace(/:/g, "");
  const faceGrad = `gf${u}`;
  const clip = `gc${u}`;
  const darkest = css(mix(hex(face[2]), [0, 0, 0], 0.45));
  const useImage = GRADE_IMAGE_LEVELS.has(lv);
  /** 숫자 자리: 그린 방패 기준 (64, 88) · 글자 58 → 이미지면 이미지 속 방패에 맞춰 옮긴다 */
  const fit = useImage ? IMAGE_FIT : { k: 1, x: 0, y: 0 };
  const nx = fit.x + (64 + dx) * fit.k;
  const ny = fit.y + (88 + dy) * fit.k;

  if (variant === "tag") {
    if (!showNumber) {
      return (
        <span className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: "inline-flex", flex: "none" }}>
          <GradeSymbol level={lv} size={size} />
        </span>
      );
    }
    return (
      <span
        className={className}
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        style={{ display: "inline-flex", alignItems: "center", gap: Math.max(2, Math.round(size * 0.1)), flex: "none" }}
      >
        <GradeSymbol level={lv} size={size} />
        <GradeNumber level={lv} font={Math.max(10, Math.round(size * 0.4))} />
      </span>
    );
  }

  if (variant === "flat") {
    return (
      <svg
        viewBox="0 0 128 136"
        width={size}
        height={(size * 136) / 128}
        className={className}
        style={{ flex: "none", display: "block" }}
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        <defs>
          <linearGradient id={faceGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={face[0]} />
            <stop offset="1" stopColor={face[1]} />
          </linearGradient>
        </defs>
        <path d={g.outer} fill={`url(#${faceGrad})`} />
        <text
          x={64 + dx}
          y={90 + dy}
          textAnchor="middle"
          fontSize="62"
          fontWeight="800"
          fill="#fff"
          style={{ fontFamily: "var(--font-sans), sans-serif" }}
        >
          {lv}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 128 136"
      width={size}
      height={(size * 136) / 128}
      className={className}
      style={{ flex: "none", display: "block", overflow: "visible" }}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {useImage ? (
        <image
          href={gradeImage(lv)}
          x="0"
          y="0"
          width="128"
          height="136"
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        <>
          <defs>
            <linearGradient id={faceGrad} x1="0.2" y1="0" x2="0.6" y2="1">
              <stop offset="0" stopColor={face[0]} />
              <stop offset="0.5" stopColor={face[1]} />
              <stop offset="1" stopColor={face[2]} />
            </linearGradient>
            <clipPath id={clip}>
              <path d={g.face} />
            </clipPath>
          </defs>

          {/* 뿔 (방패 뒤) */}
          {spikes.map((s, i) => (
            <path key={i} d={s.d} fill={shade(rim, s.lit)} />
          ))}

          {/* 테두리: 바깥 윤곽 → 깎인 면 */}
          <path d={g.outer} fill={rim[2]} />
          {g.rimFacets.map((f, i) => (
            <path
              key={i}
              d={f.d}
              fill={shade(rim, f.lit)}
              stroke={shade(rim, f.lit)}
              strokeWidth="0.4"
              strokeLinejoin="round"
            />
          ))}
          {/* 테두리 바깥 하이라이트 선 */}
          <path
            d={g.highlight}
            stroke="#fff"
            strokeOpacity="0.75"
            strokeWidth={thin}
            strokeLinecap="round"
            fill="none"
          />

          {/* 홈 */}
          <path d={g.groove} fill={darkest} />

          {/* 안쪽 면: 작은 깎인 면 → 면 → 오른쪽 절반 그늘 */}
          {g.faceFacets.map((f, i) => (
            <path
              key={i}
              d={f.d}
              fill={shade(face, f.lit * 0.85)}
              stroke={shade(face, f.lit * 0.85)}
              strokeWidth="0.4"
              strokeLinejoin="round"
            />
          ))}
          <path d={g.face} fill={`url(#${faceGrad})`} />
          <rect
            x="64"
            y="0"
            width="64"
            height="136"
            fill="#000"
            opacity="0.12"
            clipPath={`url(#${clip})`}
          />

          {/* 4 이상: 안쪽 테 */}
          {lv >= 4 ? (
            <path
              d={g.ring}
              fill="none"
              stroke={rim[0]}
              strokeOpacity="0.6"
              strokeWidth={thin}
            />
          ) : null}
        </>
      )}

      {/* 숫자: 눌린 그림자 → 어두운 테두리 + 흰 숫자 */}
      <g
        style={{ fontFamily: "var(--font-sans), sans-serif" }}
        fontSize={58 * fit.k}
        fontWeight="800"
        textAnchor="middle"
      >
        <text x={nx} y={ny + 3 * fit.k} fill={darkest} opacity="0.55">
          {lv}
        </text>
        <text
          x={nx}
          y={ny}
          fill="#fff"
          stroke={darkest}
          strokeWidth={5 * fit.k}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {lv}
        </text>
      </g>
    </svg>
  );
}
