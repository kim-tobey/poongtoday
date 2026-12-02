"use client";

import { useCallback, useMemo } from "react";
import { Avatar } from "@/components/ui";
import { FUN_NOTE, FUN_HISTORY_VIEWS, FUN_PERIODS, rowsFor, FUN_STAMP, type CrewRanking, type CrewRow } from "@/data/funnation";
import { hash, historyFactor, rankChange } from "@/data/rand";
import { fmt, fmtWon } from "@/lib/format";
import { FilterBar } from "./CategoryFilter";
import { EmptyState, RankingHead, TabPanel } from "./RankingHead";
import { LiveMark, RankingTable, type RankColumn } from "./RankingTable";
import { Caption, Kpis, RankChange, Tag, TopCards, ValueBar } from "./parts";
import { usePeriodTabs, type TabMode } from "./usePeriodTabs";
import { useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

type Row = CrewRow;

const TABS = ["실시간", "랭킹", "히스토리"] as const;
const MODES: readonly TabMode[] = ["live", "rank", "history"];

const nameOf = (r: Row) => r.name;

export default function FunCrewRanking({ data }: { data: CrewRanking }) {
  const pt = usePeriodTabs({ modes: MODES, periods: FUN_PERIODS, defaultPeriod: "day", historyViews: FUN_HISTORY_VIEWS, pickPeriod: "pick" });
  const live = pt.mode === "live";
  const changeKey = pt.mode === "history" ? `h${pt.view}${pt.off}` : pt.mode === "live" ? "live" : pt.period === "pick" ? `pick${pt.pickOff}` : pt.period;

  const source = useMemo<Row[]>(() => {
    if (pt.mode === "live") return data.live;
    if (pt.mode === "rank") return rowsFor(data, pt.period, pt.pickOff);
    // 히스토리: 일간 집계를 바탕으로 일별 · 월별 값을 결정적으로 만든다
    const f = historyFactor(pt.view, pt.off);
    return data.byPeriod.day.map((r, i) => {
      const j = 0.85 + hash(i, 120 + pt.off + (pt.view === "day" ? 0 : pt.view === "month" ? 10 : 20)) * 0.3;
      const minutes = Math.round(r.minutes * (pt.view === "day" ? 1 : pt.view === "month" ? 12 : 140) * j);
      return { ...r, live: false, gifts: Math.round((r.gifts * f * j) / 100) * 100, maxViewers: Math.round(r.maxViewers * (pt.view === "day" ? 1 : pt.view === "month" ? 1.5 : 1.8) * j), minutes, broadcasts: Math.max(1, Math.round(minutes / 90)) };
    });
  }, [data, pt.mode, pt.period, pt.pickOff, pt.view, pt.off]);

  const sortValue = useCallback(
    (r: Row, key: string) => (key === "viewers" ? (live ? r.viewers : r.maxViewers) : key === "broadcasts" ? r.broadcasts : r.gifts),
    [live],
  );
  const rk = useRanking<Row>({ source, defaultSort: "gifts", sortValue, nameOf });
  const vmax = Math.max(1, ...source.map((r) => r.gifts));

  const columns = useMemo<RankColumn<Row>[]>(
    () => [
      { key: "broadcasts", label: "방송 수", short: "방송 수", width: 88, display: (r) => fmt(r.broadcasts), font: "mono" },
      { key: "viewers", label: live ? "시청자" : "최고 시청자", short: "시청자", width: 108, display: (r) => fmt(live ? r.viewers : r.maxViewers), font: "mono" },
      {
        key: "gifts",
        label: "후원",
        short: "후원",
        width: 220,
        display: (r) => <ValueBar pct={(r.gifts / vmax) * 100}>{fmtWon(r.gifts)}</ValueBar>,
        font: "main",
      },
      { key: "change", label: "변동", short: "변동", width: 72, sortable: false, display: (r) => <RankChange value={rankChange(`c${r.id}${changeKey}`, r.rank)} /> },
    ],
    [live, vmax, changeKey],
  );

  const tops = rk.ranked.slice(0, 3).map((r) => ({
    title: `${r.rank}위`,
    period: pt.periodText,
    rank: r.rank,
    avatar: { src: r.avatar, live: live && r.live },
    name: r.name,
    sub: live ? r.title : r.platforms,
    value: rk.sortKey === "viewers" ? fmt(live ? r.viewers : r.maxViewers) : rk.sortKey === "broadcasts" ? fmt(r.broadcasts) : fmtWon(r.gifts),
    unit: rk.sortKey === "viewers" ? "명" : rk.sortKey === "broadcasts" ? "회" : "",
  }));

  const kpis = [
    { label: "방송 중인 크루", value: fmt(data.live.length), unit: "곳" },
    { label: "현재 시청자", value: fmt(data.live.reduce((s, r) => s + r.viewers, 0)), unit: "명" },
    { label: `후원 합계 · ${pt.periodText}`, value: fmtWon(source.reduce((s, r) => s + r.gifts, 0)) },
    { label: "최고 시청자", value: fmt(Math.max(0, ...source.map((r) => r.maxViewers))), unit: "명" },
  ];

  const identity = (r: Ranked<Row>, size: number) => (
    <div className={styles.identity}>
      <Avatar src={r.avatar} alt="" size={size} live={live && r.live} rank={r.rank} />
      <div className={styles.identityText}>
        <div className={styles.nameLine}>
          <span className={styles.name}>{r.name}</span>
          <Tag>{r.tag}</Tag>
          {live ? <LiveMark size={size < 46 ? "sm" : "pc"} /> : null}
        </div>
        <div className={styles.sub}>{live ? r.title : r.platforms}</div>
      </div>
    </div>
  );

  const caption = live
    ? "실시간 · 방송 중인 크루만 보여 줘요. 후원은 방송 시작 이후 누적이에요."
    : pt.mode === "history"
      ? "일별 · 월별 · 연별로 기간을 옮겨 가며 비교해요."
      : "후원은 원화를 억 · 만 단위로 표기해요. 후원 막대는 1위 대비 비율이에요.";

  return (
    <div className={styles.page}>
      <RankingHead
        title="크루 랭킹"
        intro={<Kpis items={kpis} label="크루 요약" />}
        tabs={TABS} tab={pt.tab} onTab={pt.setTab} className={styles.headBroadcast}>
        {pt.controls}
      </RankingHead>
      <TabPanel tab={pt.tab}>
        {live && !source.length ? (
          <EmptyState title="지금 방송 중인 크루가 없어요" />
        ) : (
          <>
            <TopCards items={tops} label={`${pt.periodText} 크루 1~3위`} />
            <FilterBar query={rk.query} onQuery={rk.setQuery} searchPlaceholder="크루 검색" />
            <Caption>
              {caption} {FUN_NOTE} ({FUN_STAMP})
            </Caption>
            <RankingTable<Row>
              caption={`펀네이션 크루 랭킹 (${pt.periodText})`}
              rows={rk.rows}
              columns={columns}
              sortKey={rk.sortKey}
              sortDir={rk.sortDir}
              onSort={rk.onSort}
              identityLabel="크루"
              identityWidthMin={240}
              renderIdentity={(r) => identity(r, 46)}
              renderMobileIdentity={(r) => identity(r, 40)}
              renderMobileExtra={(r) => (
                <div className={styles.mobileChange}>
                  <RankChange value={rankChange(`c${r.id}${changeKey}`, r.rank)} />
                </div>
              )}
              remaining={rk.remaining}
              onMore={rk.loadMore}
            />
          </>
        )}
      </TabPanel>
    </div>
  );
}
