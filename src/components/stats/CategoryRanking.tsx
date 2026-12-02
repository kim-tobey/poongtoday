"use client";

import { useState } from "react";
import type { CategoryStat, StatsData } from "@/data/stats";
import { fmt } from "@/lib/format";
import { Legend, METRIC_KEYS, Meter } from "./parts";
import styles from "./stats.module.css";

const MEDALS = ["👑", "🥈", "🥉"];
/** 모바일에서 처음 보여 줄 6위 이하 카테고리 수 */
const MOBILE_REST = 8;

export default function CategoryRanking({ data }: { data: StatsData }) {
  const [expanded, setExpanded] = useState(false);
  const { categories, totals, maxes, labels } = data;
  const top = categories.slice(0, 5);
  const rest = categories.slice(5);

  const pctOf = (c: CategoryStat, k: (typeof METRIC_KEYS)[number]) => (totals[k] ? (c[k] / totals[k]) * 100 : 0);
  const barOf = (c: CategoryStat, k: (typeof METRIC_KEYS)[number]) =>
    Math.max(c[k] > 0 ? 3 : 0, Math.round((c[k] / (maxes[k] || 1)) * 100));

  return (
    <section aria-labelledby="cat-rank-title">
      <div className={styles.catHead}>
        <div className={styles.catHeadLeft}>
          <h2 id="cat-rank-title" className={`${styles.catTitle} ds-h6`}>
            카테고리 랭킹
          </h2>
          <span className={styles.catCount}>
            <span className={styles.pcInline}>{categories.length}개 카테고리 · </span>{labels.balloon} 순
          </span>
        </div>
        <div className={styles.pcOnly}>
          <Legend variant="compact" labels={labels} />
        </div>
      </div>

      <ol className={styles.topList}>
        {top.map((c) => (
          <li key={c.name} className={styles.topItem}>
            <div className={styles.topHead}>
              {c.rank <= 3 ? (
                <span className={styles.medal} aria-label={`${c.rank}위`}>
                  <span className="emoji">{MEDALS[c.rank - 1]}</span>
                </span>
              ) : (
                <span className={styles.rankCircle} aria-label={`${c.rank}위`}>
                  {c.rank}
                </span>
              )}
              <h3 className={styles.topName}>{c.name}</h3>
            </div>
            <div className={styles.topMetrics}>
              {METRIC_KEYS.map((k) => (
                <div key={k} className={`${styles.topMetric} ${styles[k]}`}>
                  <div className={styles.topMetricRow}>
                    <span>{labels[k]}</span>
                    <span className={styles.pct}>{pctOf(c, k).toFixed(2)}%</span>
                  </div>
                  <div className={styles.topMetricValue}>{fmt(c[k])}</div>
                  <Meter pct={barOf(c, k)} />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <ol className={`${styles.restGrid} ${expanded ? styles.restExpanded : ""}`} start={6} id="cat-rest">
        {rest.map((c, i) => (
          <li key={c.name} className={`${styles.restCard} ${i >= MOBILE_REST ? styles.restExtra : ""}`}>
            <div className={styles.restHead}>
              <h3 className={styles.restName} title={c.name}>
                {c.name}
              </h3>
              <span className={styles.restRank} aria-label={`${c.rank}위`}>
                {c.rank}
              </span>
            </div>
            {METRIC_KEYS.map((k) => (
              <div key={k} className={`${styles.restMetric} ${styles[k]}`}>
                <div className={styles.restMetricRow}>
                  <span>{labels[k]}</span>
                  <span className={styles.restValue}>{fmt(c[k])}</span>
                </div>
                <div className={styles.pcOnly}>
                  <Meter pct={barOf(c, k)} thin />
                </div>
              </div>
            ))}
          </li>
        ))}
      </ol>

      <button
        type="button"
        className={styles.moreBtn}
        aria-expanded={expanded}
        aria-controls="cat-rest"
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? "접기" : "전체 카테고리 보기"}
        <span className={styles.moreCount}>{categories.length}</span>
      </button>
    </section>
  );
}
