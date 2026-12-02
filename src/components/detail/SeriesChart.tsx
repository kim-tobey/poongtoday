"use client";

import { useMemo, useState, type PointerEvent, type ReactNode } from "react";
import type { GraphSeries } from "@/data/detail";
import { linePath } from "@/lib/chart";
import { fmt } from "@/lib/format";
import st from "@/components/stats/stats.module.css";
import styles from "./detail.module.css";

const W = 1000;
const H = 220;
const PAD_TOP = 12;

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
}) {
  const [on, setOn] = useState(() => series.map((s) => s.on));
  const [hover, setHover] = useState<number | null>(null);
  const shown = series.filter((_, i) => on[i]);
  const n = series[0]?.values.length ?? 0;

  const geo = useMemo(() => {
    const max = Math.max(1, ...shown.flatMap((s) => s.values));
    const bars = shown.filter((s) => s.type === "bar");
    const bw = W / Math.max(1, n);
    const each = (bw - 3) / Math.max(1, bars.length);
    return {
      max,
      bars: bars.map((s, bi) => ({
        s,
        rects: s.values.map((v, i) => {
          const h = Math.max(1.5, (v / max) * (H - PAD_TOP));
          return { x: i * bw + 1.5 + bi * each, y: H - h, w: Math.max(1, each - (bars.length > 1 ? 1 : 0)), h };
        }),
      })),
      lines: shown
        .filter((s) => s.type === "line")
        .map((s) => ({ s, d: linePath(s.values, { width: W, height: H, padTop: PAD_TOP, padBottom: 0, min: 0, max }) })),
    };
  }, [shown, n]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = (e.clientX - r.left) / r.width;
    setHover(Math.max(0, Math.min(n - 1, Math.floor(t * n))));
  };

  const hx = hover === null ? 0 : n > 1 ? (hover / (n - 1)) * 100 : 50;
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
            style={{ ["--c" as string]: s.color }}
            onClick={() => setOn((o) => o.map((v, j) => (j === i ? !v : v)))}
          >
            <span className={s.type === "bar" ? styles.seriesBar : styles.seriesLine} aria-hidden="true" />
            {s.name}
          </button>
        ))}
      </div>

      {shown.length ? (
        <div className={st.plot} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={st.svg} role="img" aria-label={summary}>
            {[55, 110, 165].map((y) => (
              <line key={y} x1="0" y1={y} x2={W} y2={y} className={st.grid} />
            ))}
            {geo.bars.map(({ s, rects }) =>
              rects.map((b, i) => (
                <rect
                  key={`${s.name}${i}`}
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx="1.5"
                  fill={s.color}
                  opacity={hover === null || hover === i ? 0.75 : 0.3}
                  className={st.bar}
                />
              )),
            )}
            {geo.lines.map(({ s, d }) => (
              <path key={s.name} d={d} className={st.line} style={{ stroke: s.color, strokeWidth: 2.2 }} />
            ))}
            <line x1="0" y1={H - 0.5} x2={W} y2={H - 0.5} className={st.baseline} />
          </svg>

          {hover !== null && (
            <>
              <div className={st.guide} style={{ left: `${hx}%` }} aria-hidden="true" />
              {geo.lines.map(({ s }) => (
                <span
                  key={s.name}
                  className={st.dot}
                  style={{ left: `${hx}%`, top: `${((PAD_TOP + (1 - s.values[hover] / geo.max) * (H - PAD_TOP)) / H) * 100}%`, ["--c" as string]: s.color }}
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

      <div className={st.xLabels} aria-hidden="true">
        {xLabels.map((t, i) => (
          <span key={t} className={i % 2 ? st.pcInline : undefined}>
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}
