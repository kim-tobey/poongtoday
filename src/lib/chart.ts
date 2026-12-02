/**
 * SVG 차트용 경로 계산. 외부 차트 라이브러리 없이 디자인의 스파크라인 · 막대를 그린다.
 */

/** min · max 를 주면 여러 계열이 같은 눈금을 쓴다 (없으면 값 자체의 최소 ~ 최대) */
export type Box = { width: number; height: number; padTop?: number; padBottom?: number; min?: number; max?: number };

function scale(values: number[], box: Box) {
  const { width, height, padTop = 2, padBottom = 2 } = box;
  const min = box.min ?? Math.min(...values);
  const max = box.max ?? Math.max(...values);
  const span = max - min || 1;
  const stepX = values.length > 1 ? width / (values.length - 1) : 0;
  return values.map((v, i) => ({
    x: i * stepX,
    y: padTop + (1 - (v - min) / span) * (height - padTop - padBottom),
  }));
}

/** 부드러운 꺾은선 (Catmull-Rom → 베지어) */
export function linePath(values: number[], box: Box) {
  const pts = scale(values, box);
  if (pts.length === 0) return "";
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    // 곡선이 두 점 사이 범위를 넘지 않게 (0 인 값 근처에서 바닥선 아래로 처지는 것 방지)
    const lo = Math.min(p1.y, p2.y);
    const hi = Math.max(p1.y, p2.y);
    const clampY = (y: number) => Math.min(hi, Math.max(lo, y));
    const c1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = clampY(p2.y - (p3.y - p1.y) / 6);
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

/** 꺾은선 아래를 채우는 영역 */
export function areaPath(values: number[], box: Box) {
  const line = linePath(values, box);
  if (!line) return "";
  return `${line} L${box.width},${box.height} L0,${box.height} Z`;
}

/** 막대 차트용 사각형 좌표 */
export function bars(values: number[], box: Box & { gap?: number }) {
  const { width, height, gap = 2, padTop = 2 } = box;
  const max = Math.max(...values) || 1;
  const w = (width - gap * (values.length - 1)) / values.length;
  return values.map((v, i) => {
    const h = Math.max(1, (v / max) * (height - padTop));
    return { x: i * (w + gap), y: height - h, w, h, value: v };
  });
}

/** 결정적인 가짜 시계열 (목업 데이터용). 같은 seed면 같은 값. */
export function series(length: number, seed: number, shape: "hill" | "rise" | "wave" = "hill", noise = 0.12) {
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length }, (_, i) => {
    const t = i / Math.max(1, length - 1);
    const base =
      shape === "rise" ? 0.2 + t * 0.8 : shape === "wave" ? 0.5 + Math.sin(t * Math.PI * 3) * 0.25 : Math.sin(t * Math.PI) * 0.85 + 0.15;
    return Math.max(0.02, base + (rand() - 0.5) * noise);
  });
}
