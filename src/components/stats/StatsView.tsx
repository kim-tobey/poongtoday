"use client";

import { useState, type ReactNode } from "react";
import { Container, PlatformLogo, Segmented } from "@/components/ui";
import type { StatsData, StatsPeriod } from "@/data/stats";
import { fmt } from "@/lib/format";
import { PLATFORM_META, type DataPlatform } from "@/lib/platforms";
import MainChart from "./MainChart";
import CategoryRanking from "./CategoryRanking";
import { LiveChip } from "./parts";
import styles from "./stats.module.css";

const PERIODS = [
  { value: "today", label: "오늘" },
  { value: "yesterday", label: "어제" },
] as const;

/** 플랫폼 통계 (SOOP · 유튜브 · 치지직 공통). nav = 유튜브 · 치지직 하위 탭 */
export default function StatsView({
  data,
  platform = "soop",
  nav,
}: {
  data: Record<StatsPeriod, StatsData>;
  platform?: DataPlatform;
  nav?: ReactNode;
}) {
  const [period, setPeriod] = useState<StatsPeriod>("today");
  const d = data[period];
  const meta = PLATFORM_META[platform];

  return (
    <Container className={styles.page}>
      {nav}
      <div className={styles.head}>
        <div>
          <h1 className={`${styles.title} ds-h5`}>{meta.statsTitle}</h1>
          <div className={`${styles.meta} ${styles.pcOnly}`}>
            <PlatformLogo platform={platform} height={platform === "soop" ? 10 : 12} />
            <span>KST {d.updatedAt} · 10초마다 갱신</span>
          </div>
          <div className={`${styles.meta} ${styles.mOnly}`}>{d.updatedAt} · 10초 갱신</div>
        </div>
        <div className={styles.periodWrap}>
          <span className={`${styles.periodLabel} ${styles.pcOnly}`}>기간</span>
          <Segmented options={PERIODS} value={period} onChange={setPeriod} label="기간" className={styles.segmented} />
        </div>
      </div>

      <MainChart data={d} />

      <div className={styles.statGrid}>
        {d.cards.map((c) => (
          <section key={c.key} className={`${styles.card} ${styles.statCard} ${styles[c.key]}`}>
            <div className={styles.statHead}>
              <h2 className={styles.statTitle}>
                <span className={styles.swatch} aria-hidden="true" />
                {c.title}
              </h2>
              <LiveChip />
            </div>
            <div className={styles.statBody}>
              <div>
                <div className={styles.statMainLabel}>{c.mainLabel}</div>
                <div className={styles.statMain}>{fmt(c.main)}</div>
              </div>
              <div className={styles.statSubs}>
                {c.subs.map((s) => (
                  <div key={s.label} className={styles.statSub}>
                    <div className={styles.statSubLabel}>
                      <span className={styles.pcInline}>{s.label}</span>
                      <span className={styles.mInline}>{s.short}</span>
                    </div>
                    <div className={styles.statSubValue}>{fmt(s.value)}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <CategoryRanking data={d} />
    </Container>
  );
}
