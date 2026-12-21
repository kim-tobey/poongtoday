/**
 * 헤더 기능 아이콘 — 라인 아이콘 (2026-12-21).
 * 24 × 24 그리드 · 선 굵기 2 · 끝과 꺾임 모두 둥글게 · 면 없이 선만 · 색은 currentColor(글자색을 따라감).
 * 등급 아이콘(`GradeEmblem`)은 이 규칙에서 빠진다.
 */

const LINE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** 검색 — 돋보기 */
export function SearchIcon() {
  return (
    <svg {...LINE}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4L20 20" />
    </svg>
  );
}

/** 알림 — 종 (위 꼭지 · 아래 추) */
export function BellIcon() {
  return (
    <svg {...LINE}>
      <path d="M12 3v1.4" />
      <path d="M5 17.5h14l-1.6-2.4v-4.6a5.4 5.4 0 0 0-10.8 0v4.6z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

/** 톱니바퀴 바깥선 — 이 8개, 끝이 둥근 꺾임으로 부드럽게 */
const GEAR_PATH = (() => {
  const pt = (deg: number, r: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`;
  };
  const parts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const c = i * 45;
    parts.push(pt(c - 15, 7.2), pt(c - 8.5, 9.6), pt(c + 8.5, 9.6), pt(c + 15, 7.2));
  }
  return `M${parts.join("L")}Z`;
})();

/** 후원 알림 설정 — 톱니바퀴 */
export function GearIcon() {
  return (
    <svg {...LINE}>
      <path d={GEAR_PATH} />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  );
}

/** 라이트 모드일 때(누르면 다크) — 초승달 (눈에 보이는 가운데를 칸 가운데로 맞춤) */
export function MoonIcon() {
  return (
    <svg {...LINE}>
      <path d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z" />
    </svg>
  );
}

/** 다크 모드일 때(누르면 라이트) — 해 */
export function SunIcon() {
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg {...LINE}>
      <circle cx="12" cy="12" r="4" />
      {rays.map((a) => (
        <path key={a} d="M12 2.6v1.8" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  );
}
