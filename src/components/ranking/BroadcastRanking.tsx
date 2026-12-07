"use client";

import { useMemo, type ReactNode } from "react";
import type { BroadcastRanking as Data, BroadcastRow } from "@/data/broadcast";
import { hash, historyFactor, type HistoryView } from "@/data/rand";
import { Avatar } from "@/components/ui";
import { fmt, fmtDuration } from "@/lib/format";
import { PLATFORM_META, type DataPlatform } from "@/lib/platforms";
import { CategoryFilter } from "./CategoryFilter";
import { RankingHead, TabPanel } from "./RankingHead";
import { LiveMark, RankingTable, type RankColumn } from "./RankingTable";
import { AvatarLink, NameLink, TopCards } from "./parts";
import { usePeriodTabs, type TabMode } from "./usePeriodTabs";
import { PERIOD_OPTIONS, useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

type Row = BroadcastRow;
type NumKey = "gifts" | "perHour" | "viewers" | "cumViewers" | "hours" | "followers";

const TABS = ["실시간", "랭킹", "히스토리"] as const;
const MODES: readonly TabMode[] = ["live", "rank", "history"];

const hoursText = (h: number) => fmtDuration(h * 60);

/** 플랫폼별 표 열 · 부문별 1위 카드 (기획서 liveRank() 의 열 구성) */
function configOf(platform: DataPlatform) {
  const m = PLATFORM_META[platform];
  const gift: RankColumn<Row> = {
    key: "gifts",
    label: platform === "soop" ? "별풍선 총합" : platform === "youtube" ? "후원 총합(원)" : "치즈 총합",
    short: m.gift,
    width: 136,
    display: (r) => fmt(r.gifts),
  };
  const perHour: RankColumn<Row> = { key: "perHour", label: `시급(${m.unit})`, short: "시급", width: 104, display: (r) => fmt(r.perHour) };
  const viewers: RankColumn<Row> = { key: "viewers", label: "시청자", short: "시청자", width: 92, display: (r) => fmt(r.viewers) };
  const cum: RankColumn<Row> = { key: "cumViewers", label: "누적 시청자", short: "누적", width: 116, display: (r) => fmt(r.cumViewers) };
  const hours: RankColumn<Row> = { key: "hours", label: "방송 시간", short: "시간", width: 104, display: (r) => hoursText(r.hours), font: "sans" };
  const followers: RankColumn<Row> = { key: "followers", label: "팔로워", short: "팔로워", width: 104, display: (r) => fmt(r.followers) };

  if (platform === "chzzk") {
    return {
      columns: [gift, viewers, cum, hours, followers],
      tops: [
        { title: "치즈 TOP", key: "gifts", unit: "치즈", tone: "don" },
        { title: "시청자 TOP", key: "cumViewers", unit: "명", tone: "view" },
        { title: "팔로워 TOP", key: "followers", unit: "명", tone: "hour" },
      ] as const,
    };
  }
  return {
    columns: [gift, perHour, viewers, cum, hours],
    tops: [
      { title: `${m.gift} TOP`, key: "gifts", unit: m.unit, tone: "don" },
      { title: "시청자 TOP", key: "cumViewers", unit: "명", tone: "view" },
      { title: "시급 TOP", key: "perHour", unit: m.unit, tone: "hour" },
    ] as const,
  };
}

const sortValue = (r: Row, key: string) => r[key as NumKey];
const categoryOf = (r: Row) => r.category;
const nameOf = (r: Row) => r.name;

/** 히스토리: 오늘 집계를 바탕으로 일별 · 월별 값을 결정적으로 만든다 */
function historyRows(rows: Row[], view: HistoryView, off: number): Row[] {
  const f = historyFactor(view, off);
  return rows.map((r, i) => {
    const j = 0.75 + hash(i, 40 + off + (view === "month" ? 10 : 0)) * 0.5;
    const hours = view === "day" ? r.hours : Math.round(r.hours * 22 * j);
    const gifts = Math.round(r.gifts * f * j);
    return {
      ...r,
      live: false,
      gifts,
      hours,
      perHour: Math.round(gifts / Math.max(1, hours)),
      viewers: Math.round(r.viewers * (0.8 + hash(i, 60 + off) * 0.4)),
      cumViewers: Math.round(r.cumViewers * f * j),
    };
  });
}

export default function BroadcastRanking({ data, nav }: { data: Data; nav?: ReactNode }) {
  const { platform } = data;
  const meta = PLATFORM_META[platform];
  const cfg = useMemo(() => configOf(platform), [platform]);
  const pt = usePeriodTabs({ modes: MODES, periods: PERIOD_OPTIONS, defaultPeriod: "month" });

  const source = useMemo(() => {
    if (pt.mode === "live") return data.byPeriod.today.filter((r) => r.live);
    if (pt.mode === "history") return historyRows(data.byPeriod.today, pt.view, pt.off);
    return data.byPeriod[pt.period];
  }, [data, pt.mode, pt.period, pt.view, pt.off]);

  const rk = useRanking<Row>({ source, defaultSort: "gifts", sortValue, categoryOf, nameOf });

  const tops = useMemo(
    () =>
      cfg.tops.map((t) => {
        const best = rk.ranked.reduce<Row | undefined>((b, r) => (!b || r[t.key] > b[t.key] ? r : b), undefined);
        return {
          title: t.title,
          period: pt.periodText,
          tone: t.tone,
          avatar: { src: best?.avatar },
          name: best?.name ?? "-",
          sub: best?.category,
          value: best ? fmt(best[t.key]) : "-",
          unit: t.unit,
        };
      }),
    [cfg, rk.ranked, pt.periodText],
  );

  const identity = (r: Ranked<Row>, size: number, mobile: boolean) => (
    <div className={styles.identity}>
      <AvatarLink href={meta.detailHref}>
        <Avatar src={r.avatar} alt="" size={r.rank <= 3 ? size + 10 : size} live={r.live} rank={r.rank} />
      </AvatarLink>
      <div className={styles.identityText}>
        <div className={styles.nameLine}>
          <NameLink href={meta.detailHref}>{r.name}</NameLink>
          {r.live ? <LiveMark size={mobile ? "sm" : "pc"} /> : null}
        </div>
        <div className={styles.sub}>
          {mobile
            ? `${r.category} · ${rk.sortKey === "gifts" ? `시청자 ${fmt(r.viewers)}` : `${meta.gift} ${fmt(r.gifts)}`}`
            : r.category}
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.page}>
      {nav}
      <RankingHead title={meta.liveTitle} tabs={TABS} tab={pt.tab} onTab={pt.setTab} className={styles.headBroadcast}>
        {pt.controls}
      </RankingHead>
      <TabPanel tab={pt.tab}>
        <CategoryFilter
          categories={data.categories}
          category={rk.category}
          onCategory={rk.setCategory}
          query={rk.query}
          onQuery={rk.setQuery}
          searchPlaceholder={`${meta.channelLabel} 검색`}
        />
        <TopCards items={tops} label={`${pt.periodText} 부문별 1위`} />

        <RankingTable<Row>
          podium
          caption={`${meta.liveTitle} (${pt.periodText}, ${rk.category})`}
          rows={rk.rows}
          columns={cfg.columns}
          sortKey={rk.sortKey}
          sortDir={rk.sortDir}
          onSort={rk.onSort}
          identityLabel={meta.channelLabel}
          renderIdentity={(r) => identity(r, 46, false)}
          renderMobileIdentity={(r) => identity(r, 40, true)}
          remaining={rk.remaining}
          onMore={rk.loadMore}
        />
      </TabPanel>
    </div>
  );
}
