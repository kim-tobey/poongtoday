"use client";

import { useId, useMemo, useState, type PointerEvent } from "react";
import type { StatsData } from "@/data/stats";
import { linePath } from "@/lib/chart";
import { fmt } from "@/lib/format";
import { Legend } from "./parts";
import styles from "./stats.module.css";

const W = 1000;
const H = 220;
const VIEW_PAD = 18;
const LIVE_PAD = 26;

/** 값이 차트 높이(0~1)에서 어디에 있는지 — linePath 와 같은 스케일 */
function yRatio(values: number[], i: number, pad: number) {
  const mn = Math.min(...values);
  const sp = Math.max(...values) - mn || 1;
  return (pad + (1 - (values[i] - mn) / sp) * (H - 2 * pad)) / H;
}

function slotTime(i: number) {
  const m = i * 20;
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

/** 차트에 필요한 값만 (플랫폼 통계 · 방송국 통계 · 후원자 상세가 함께 쓴다) */
export type MainChartData = Pick<StatsData, "chart" | "labels" | "kpis">;

/**
 * 막대 1개 + 선 2개 통합 차트.
 * - 기본은 플랫폼 통계의 24시간(20분 단위) 차트
 * - slotLabel · caption 을 주면 일별 · 시간대별 같은 다른 구간에도 쓴다 (상세 화면)
 */
export default function MainChart({
  data,
  slotLabel,
  caption = "24시간 추이 차트. 20분 단위",
  label = "전체 통계 추이",
}: {
  data: MainChartData;
  /** 툴팁 머리 (구간 이름). 없으면 20분 단위 시각 */
  slotLabel?: (i: number) => string;
  /** 스크린 리더용 차트 설명 앞부분 */
  caption?: string;
  label?: string;
}) {
  const gid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const { balloons, viewers, broadcasts, xLabels } = data.chart;
  const { labels } = data;
  const n = balloons.length;

  const geo = useMemo(() => {
    const bmx = Math.max(...balloons) || 1;
    const bw = W / n;
    const bars = balloons.map((v, i) => {
      const h = Math.max(2, (v / bmx) * 150);
      return { x: i * bw + 1.5, y: H - h, w: bw - 3, h, o: 0.35 + 0.55 * (v / bmx) };
    });
    const view = linePath(viewers, { width: W, height: H, padTop: VIEW_PAD, padBottom: VIEW_PAD });
    const live = linePath(broadcasts, { width: W, height: H, padTop: LIVE_PAD, padBottom: LIVE_PAD });
    return { bars, view, area: `${view} L${W},${H} L0,${H} Z`, live };
  }, [balloons, viewers, broadcasts, n]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = (e.clientX - r.left) / r.width;
    setHover(Math.max(0, Math.min(n - 1, Math.floor(t * n))));
  };

  const peakBalloon = Math.max(...balloons);
  const summary = `${caption} ${labels.balloon} 막대(최고 ${fmt(peakBalloon)}${labels.unit}), ${labels.viewer} 선(최고 ${fmt(
    Math.max(...viewers),
  )}명), ${labels.broadcast} 선(최고 ${fmt(Math.max(...broadcasts))}개).`;

  const hx = hover === null ? 0 : (hover / (n - 1)) * 100;

  return (
    <section className={`${styles.card} ${styles.chartCard}`} aria-label={label}>
      <div className={styles.kpis}>
        {data.kpis.map((k) => (
          <div key={k.key} className={`${styles.kpi} ${styles[k.key]}`}>
            <div className={styles.kpiLabel}>
              <span className={styles.swatch} aria-hidden="true" />
              <span className={styles.pcInline}>{k.label}</span>
              <span className={styles.mInline}>{k.short}</span>
            </div>
            <div className={styles.kpiValue}>{fmt(k.value)}</div>
            <div className={styles.kpiSub}>
              <span className={styles.pcInline}>{k.subLabel} </span>
              <span className={styles.mInline}>{k.key === "balloon" ? "누적" : "최고"} </span>
              <span className={styles.kpiSubNum}>{fmt(k.sub)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.plot} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={styles.svg} role="img" aria-label={summary}>
          <defs>
            <linearGradient id={`pb${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className={styles.barStopTop} />
              <stop offset="100%" className={styles.barStopBottom} />
            </linearGradient>
            <linearGradient id={`pv${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className={styles.areaStopTop} />
              <stop offset="100%" className={styles.areaStopBottom} />
            </linearGradient>
          </defs>
          {[55, 110, 165].map((y) => (
            <line key={y} x1="0" y1={y} x2={W} y2={y} className={`${styles.grid} ${styles.gridPc}`} />
          ))}
          {[73, 146].map((y) => (
            <line key={y} x1="0" y1={y} x2={W} y2={y} className={`${styles.grid} ${styles.gridM}`} />
          ))}
          {geo.bars.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx="1.5"
              className={styles.bar}
              fill={`url(#pb${gid})`}
              opacity={hover === null || hover === i ? b.o : b.o * 0.45}
            />
          ))}
          <path d={geo.area} fill={`url(#pv${gid})`} />
          <path d={geo.view} className={`${styles.line} ${styles.viewLine}`} />
          <path d={geo.live} className={`${styles.line} ${styles.liveLine}`} />
          <line x1="0" y1={H - 0.5} x2={W} y2={H - 0.5} className={styles.baseline} />
        </svg>

        {hover !== null && (
          <>
            <div className={styles.guide} style={{ left: `${hx}%` }} aria-hidden="true" />
            <span
              className={`${styles.dot} ${styles.viewer}`}
              style={{ left: `${hx}%`, top: `${yRatio(viewers, hover, VIEW_PAD) * 100}%` }}
              aria-hidden="true"
            />
            <span
              className={`${styles.dot} ${styles.broadcast}`}
              style={{ left: `${hx}%`, top: `${yRatio(broadcasts, hover, LIVE_PAD) * 100}%` }}
              aria-hidden="true"
            />
            <div
              className={styles.tip}
              style={hx > 60 ? { right: `${100 - hx}%`, marginRight: 12 } : { left: `${hx}%`, marginLeft: 12 }}
              aria-hidden="true"
            >
              <div className={styles.tipTime}>
                {slotLabel ? slotLabel(hover) : `${slotTime(hover)} – ${slotTime(hover + 1)}`}
              </div>
              <div className={`${styles.tipRow} ${styles.balloon}`}>
                <span className={styles.swatch} />
                {labels.balloon}<b>{fmt(balloons[hover])}</b>
              </div>
              <div className={`${styles.tipRow} ${styles.viewer}`}>
                <span className={styles.swatch} />
                {labels.viewer}<b>{fmt(viewers[hover])}</b>
              </div>
              <div className={`${styles.tipRow} ${styles.broadcast}`}>
                <span className={styles.swatch} />
                {labels.broadcast}<b>{fmt(broadcasts[hover])}</b>
              </div>
            </div>
          </>
        )}
      </div>

      <div className={styles.xLabels} aria-hidden="true">
        {xLabels.map((t, i) => (
          <span key={t} className={i % 2 ? styles.pcInline : undefined}>
            {t}
          </span>
        ))}
      </div>
      <Legend variant="chart" labels={labels} />
    </section>
  );
}
