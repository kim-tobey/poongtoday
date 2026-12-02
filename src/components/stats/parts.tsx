import type { MetricKey, StatsLabels } from "@/data/stats";
import styles from "./stats.module.css";

export const METRIC_KEYS: MetricKey[] = ["balloon", "viewer", "broadcast"];

/** "실시간" 칩 (맥박 점 포함) */
export function LiveChip() {
  return (
    <span className={styles.liveChip}>
      <span className={styles.liveDot} aria-hidden="true">
        <span className={styles.liveHalo} />
        <span className={styles.liveCore} />
      </span>
      실시간
    </span>
  );
}

/** 3범례: 후원(막대) · 시청자(선) · 방송 수(선) — 이름은 플랫폼별 labels */
export function Legend({ variant, labels }: { variant: "chart" | "compact"; labels: StatsLabels }) {
  return (
    <ul className={variant === "chart" ? styles.legend : styles.legendCompact}>
      {METRIC_KEYS.map((k) => (
        <li key={k} className={styles[k]}>
          <span className={k === "balloon" && variant === "chart" ? styles.legendBar : styles.legendLine} aria-hidden="true" />
          {labels[k]}
        </li>
      ))}
    </ul>
  );
}

/** 카테고리 카드의 얇은 진행 막대 */
export function Meter({ pct, thin }: { pct: number; thin?: boolean }) {
  return (
    <div className={thin ? `${styles.meter} ${styles.meterThin}` : styles.meter} aria-hidden="true">
      <div className={styles.meterFill} style={{ width: `${pct}%` }} />
    </div>
  );
}
