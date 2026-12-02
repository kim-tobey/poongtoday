"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui";
import type { HomeData, RankPlatform } from "@/data/home";
import { MiniTag, SectionHead } from "./parts";
import RankCard from "./RankCard";
import styles from "./home.module.css";

/** 플랫폼 탭 아이콘 — 각 플랫폼 공식 사이트의 앱 아이콘 (public/images/platforms). 펀네이션은 사용자의 펀네이션 프로젝트 앱 아이콘(왕관) */
const PLATFORM_ICON: Record<RankPlatform, string> = {
  soop: "/images/platforms/soop.png",
  chzzk: "/images/platforms/chzzk.png",
  funnation: "/images/platforms/funnation.png",
  panda: "/images/platforms/panda.svg",
  flex: "/images/platforms/flex.png",
  youtube: "/images/platforms/youtube.png",
};

/** 오늘의 랭킹 — 플랫폼 탭 6개 + 카드 3장 (후원 · 시청자수 · 큰손) */
export default function TodayRanking({ ranking }: { ranking: HomeData["ranking"] }) {
  const [platform, setPlatform] = useState<RankPlatform>(ranking.platforms[0]?.platform ?? "soop");
  const current = ranking.platforms.find((p) => p.platform === platform) ?? ranking.platforms[0];

  const options = ranking.platforms.map((p) => ({
    value: p.platform,
    label: (
      <span className={styles.platOption}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 작은 플랫폼 아이콘 (각 플랫폼 공식 사이트 아이콘) */}
        <img src={PLATFORM_ICON[p.platform]} alt="" width={16} height={16} className={styles.platIcon} />
        {p.label}
      </span>
    ),
  }));

  return (
    <section className={styles.section} aria-labelledby="ranking-title">
      <SectionHead
        id="ranking-title"
        title="오늘의 랭킹"
        desc="지금 가장 주목받는 라이브의 주인공"
        tag={<MiniTag>{ranking.updatedAt}</MiniTag>}
      />
      <Segmented options={options} value={platform} onChange={setPlatform} label="플랫폼" className={styles.platformTabs} />
      <div className={styles.rankGrid}>
        {current.boards.map((b) => (
          <RankCard key={`${platform}-${b.id}`} board={b} />
        ))}
      </div>
    </section>
  );
}
