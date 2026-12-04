"use client";

import { useEffect, useId, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { GraphSeries } from "@/data/detail";
import { linePath } from "@/lib/chart";
import { fmt } from "@/lib/format";
import st from "@/components/stats/stats.module.css";
import styles from "./detail.module.css";

const W = 1000;
const H = 220;
const PAD_TOP = 12;

/** 위 두 모서리만 둥근 막대 (rx 가로 · ry 세로 — 그림판이 가로로만 늘어나서 따로 준다) */
function barPath(x: number, y: number, w: number, h: number, rx: number, ry: number) {
  const r = Math.min(ry, h);
  const k = Math.min(rx, w / 2) * (r / Math.max(ry, 0.001));
  if (r <= 0 || k <= 0) return `M${x},${y + h}V${y}H${x + w}V${y + h}Z`;
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + k},${y}H${x + w - k}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/**
 * 계열을 켜고 끄는 막대 + 선 그래프 (방송국 통계, 기획서 17차).
 * 켜진 계열이 같은 눈금(0 ~ 최댓값)을 쓴다. 기간 · 지표가 바뀌면 부모가 key 로 새로 그린다.
 */
export default function SeriesChart({
  title,
  series,
  xLabels,
  slots,
  label,
  extra,
  stack = false,
}: {
  title: string;
  series: GraphSeries[];
  xLabels: string[];
  /** 구간마다 툴팁 머리 */
  slots: string[];
  /** 화면 읽기 프로그램용 이름 */
  label: string;
  /** 제목 옆 (지표 고르기 칩) */
  extra?: ReactNode;
  /** 막대 계열을 한 막대에 쌓는다 (꼭대기 = 합계) — 합계와 비교하는 선(예: 성공 수)이 막대 높이와 맞는다 */
  stack?: boolean;
}) {
  const [on, setOn] = useState(() => series.map((s) => s.on));
  const [hover, setHover] = useState<number | null>(null);
  // 화면 폭(px) — 그림판(viewBox 1000)이 늘어나도 막대 폭을 실제 px 로 맞추려고 잰다
  const plotRef = useRef<HTMLDivElement>(null);
  const [plotW, setPlotW] = useState(W);
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPlotW(el.clientWidth || W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const shown = series.filter((_, i) => on[i]);
  const n = series[0]?.values.length ?? 0;

  const geo = useMemo(() => {
    const bars = shown.filter((s) => s.type === "bar");
    const sums = Array.from({ length: n }, (_, i) => bars.reduce((a, s) => a + s.values[i], 0));
    // own 계열(횟수 등)은 공통 눈금에서 빼고 자기 최댓값으로 그린다
    const common = shown.filter((s) => !s.own);
    const max = Math.max(
      1,
      ...(stack ? [...sums, ...common.filter((s) => s.type === "line").flatMap((s) => s.values)] : common.flatMap((s) => s.values)),
    );
    const bw = W / Math.max(1, n);
    // 홈 풍력 막대처럼 막대 하나 폭 = min(44px, 칸의 70%) — px 를 그림판 단위로 바꿔 계산
    const px = W / Math.max(1, plotW);
    const k = stack ? 1 : Math.max(1, bars.length);
    const gap = k > 1 ? Math.min(6 * px, bw * 0.04) : 0;
    const each = Math.max(1, Math.min(44 * px, (bw * 0.7 - gap * (k - 1)) / k));
    const group = each * k + gap * (k - 1);
    const unit = (H - PAD_TOP) / max;
    // 쌓을 때 칸마다 맨 위 조각(값이 있는 마지막 계열)만 위 모서리를 둥글게
    const topOf = Array.from({ length: n }, (_, i) => {
      let t = -1;
      bars.forEach((s, bi) => {
        if (s.values[i] > 0) t = bi;
      });
      return t;
    });
    return {
      max,
      bw,
      px,
      bars: bars.map((s, bi) => ({
        s,
        rects: s.values.map((v, i) => {
          if (stack) {
            const below = bars.slice(0, bi).reduce((a, x) => a + x.values[i], 0);
            const h = v * unit;
            return { x: i * bw + (bw - group) / 2, y: H - (below + v) * unit, w: Math.max(1, each), h, round: topOf[i] === bi };
          }
          const h = Math.max(1.5, v * unit);
          return { x: i * bw + (bw - group) / 2 + bi * (each + gap), y: H - h, w: Math.max(1, each), h, round: true };
        }),
      })),
      // 선은 막대 칸 가운데를 지나게 (양 끝 반 칸 안쪽)
      lines: shown
        .filter((s) => s.type === "line")
        .map((s) => {
          const lmax = s.own ? Math.max(1, ...s.values) : max;
          return { s, lmax, d: linePath(s.values, { width: W - bw, height: H, padTop: PAD_TOP, padBottom: 0, min: 0, max: lmax }) };
        }),
    };
  }, [shown, n, plotW, stack]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = (e.clientX - r.left) / r.width;
    setHover(Math.max(0, Math.min(n - 1, Math.floor(t * n))));
  };

  const uid = useId().replace(/:/g, "");
  const hx = hover === null ? 0 : ((hover + 0.5) / Math.max(1, n)) * 100;
  const summary = `${label}. ${shown.map((s) => `${s.name} 최고 ${fmt(Math.max(...s.values))}${s.unit}`).join(", ") || "켜진 계열 없음"}.`;

  return (
    <section className={`${st.card} ${st.chartCard} ${styles.graph}`} aria-label={label}>
      <div className={styles.graphHead}>
        <h3 className={styles.graphTitle}>{title}</h3>
        {extra}
      </div>
      <div className={styles.seriesChips} role="group" aria-label={`${title} 계열 켜고 끄기`}>
        {series.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-pressed={on[i]}
            className={on[i] ? `${styles.seriesChip} ${styles.seriesChipOn}` : styles.seriesChip}
            style={{ ["--c" as string]: s.color, ["--c2" as string]: s.color2 ?? s.color }}
            onClick={() => setOn((o) => o.map((v, j) => (j === i ? !v : v)))}
          >
            <span className={s.type === "bar" ? styles.seriesBar : styles.seriesLine} aria-hidden="true" />
            {s.name}
          </button>
        ))}
      </div>

      {shown.length ? (
        <div ref={plotRef} className={st.plot} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={st.svg} role="img" aria-label={summary}>
            {[55, 110, 165].map((y) => (
              <line key={y} x1="0" y1={y} x2={W} y2={y} className={st.grid} />
            ))}
            <defs>
              {/* 막대 그라데이션 — 홈 풍력 막대처럼 위(밝음) → 아래(진함) */}
              {geo.bars.map(({ s }, bi) => (
                <linearGradient key={s.name} id={`${uid}g${bi}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" style={{ stopColor: s.color }} />
                  <stop offset="100%" style={{ stopColor: s.color2 ?? s.color }} />
                </linearGradient>
              ))}
              <clipPath id={`${uid}clip`}>
                <rect x="0" y="0" width={W} height={H} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${uid}clip)`}>
              {geo.bars.map(({ s, rects }, bi) =>
                rects.map((b, i) =>
                  b.h <= 0 ? null : (
                    // 위 모서리만 둥글게 (쌓을 때는 맨 위 조각만)
                    <path
                      key={`${s.name}${i}`}
                      d={barPath(b.x, b.y, b.w, b.h, b.round ? 6 * geo.px : 0, b.round ? 6 : 0)}
                      fill={`url(#${uid}g${bi})`}
                      opacity={hover === null || hover === i ? 1 : 0.35}
                      className={st.bar}
                    />
                  ),
                ),
              )}
            </g>
            <g transform={`translate(${geo.bw / 2} 0)`}>
              {geo.lines.map(({ s, d }) => (
                <path key={s.name} d={d} className={st.line} style={{ stroke: s.color, strokeWidth: 2.4 }} />
              ))}
            </g>
            <line x1="0" y1={H - 0.5} x2={W} y2={H - 0.5} className={st.baseline} />
          </svg>

          {/* 선의 값 자리마다 점 — 막대 사이를 지나는 선의 높이를 읽을 수 있게 */}
          {/* 칸이 많으면(일별 등) 점이 빽빽해져 12칸 이하일 때만 */}
          {(n <= 12 ? geo.lines : []).map(({ s, lmax }) =>
            s.values.map((v, i) => (
              <span
                key={`${s.name}${i}`}
                className={styles.linePoint}
                style={{
                  left: `${((i + 0.5) / Math.max(1, n)) * 100}%`,
                  top: `${((PAD_TOP + (1 - v / lmax) * (H - PAD_TOP)) / H) * 100}%`,
                  ["--c" as string]: s.color,
                }}
                aria-hidden="true"
              />
            )),
          )}
          {hover !== null && (
            <>
              <div className={st.guide} style={{ left: `${hx}%` }} aria-hidden="true" />
              {geo.lines.map(({ s, lmax }) => (
                <span
                  key={s.name}
                  className={st.dot}
                  style={{ left: `${hx}%`, top: `${((PAD_TOP + (1 - s.values[hover] / lmax) * (H - PAD_TOP)) / H) * 100}%`, ["--c" as string]: s.color }}
                  aria-hidden="true"
                />
              ))}
              <div
                className={st.tip}
                style={hx > 60 ? { right: `${100 - hx}%`, marginRight: 12 } : { left: `${hx}%`, marginLeft: 12 }}
                aria-hidden="true"
              >
                <div className={st.tipTime}>{slots[hover]}</div>
                {shown.map((s) => (
                  <div key={s.name} className={st.tipRow} style={{ ["--c" as string]: s.color }}>
                    <span className={st.swatch} />
                    {s.name}
                    <b>
                      {fmt(s.values[hover])}
                      {s.unit}
                    </b>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <p className={styles.graphEmpty}>보고 싶은 항목을 하나 이상 켜 주세요.</p>
      )}

      {/* 칸마다 라벨이 하나면 막대 · 선 점과 같은 칸 가운데에 둔다 */}
      <div
        className={xLabels.length === n ? `${st.xLabels} ${styles.xLabelsSlots}` : st.xLabels}
        style={xLabels.length === n ? { ["--n" as string]: n } : undefined}
        aria-hidden="true"
      >
        {xLabels.map((t, i) => (
          <span key={t} className={i % 2 ? st.pcInline : undefined}>
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}
