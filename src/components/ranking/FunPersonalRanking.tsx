"use client";

import { useMemo } from "react";
import { Avatar } from "@/components/ui";
import { FUN_CATEGORIES, FUN_NOTE, FUN_HISTORY_VIEWS, FUN_PERIODS, FUN_STAMP, rowsFor, type PersonalRanking, type PersonalRow } from "@/data/funnation";
import { hash, historyFactor, rankChange } from "@/data/rand";
import { fmt, fmtWon } from "@/lib/format";
import { CategoryFilter, Chips, FilterGroup } from "./CategoryFilter";
import { EmptyState, RankingHead, TabPanel } from "./RankingHead";
import { LiveMark, RankingTable, type RankColumn } from "./RankingTable";
import { Caption, Kpis, NameLink, RankChange, TopCards } from "./parts";
import { usePeriodTabs, type TabMode } from "./usePeriodTabs";
import { useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

type Row = PersonalRow;

const TABS = ["실시간", "랭킹", "히스토리"] as const;
const MODES: readonly TabMode[] = ["live", "rank", "history"];
const BASES = [
  { value: "gifts", label: "후원" },
  { value: "maxViewers", label: "시청자" },
  { value: "followers", label: "팔로워" },
] as const;

const sortValue = (r: Row, key: string) => (key === "followers" ? r.followers : key === "maxViewers" ? r.maxViewers : r.gifts);
const categoryOf = (r: Row) => r.category;
const nameOf = (r: Row) => r.name;

export default function FunPersonalRanking({ data }: { data: PersonalRanking }) {
  const pt = usePeriodTabs({ modes: MODES, periods: FUN_PERIODS, defaultPeriod: "day", historyViews: FUN_HISTORY_VIEWS, pickPeriod: "pick" });
  const live = pt.mode === "live";
  const history = pt.mode === "history";
  const changeKey = history ? `h${pt.view}${pt.off}` : live ? "live" : pt.period === "pick" ? `pick${pt.pickOff}` : pt.period;

  const source = useMemo<Row[]>(() => {
    if (pt.mode === "live") return data.live;
    if (pt.mode === "rank") return rowsFor(data, pt.period, pt.pickOff);
    const f = historyFactor(pt.view, pt.off);
    return data.byPeriod.day.map((r, i) => {
      const j = 0.85 + hash(i, 140 + pt.off + (pt.view === "day" ? 0 : pt.view === "month" ? 10 : 20)) * 0.3;
      return { ...r, gifts: Math.round((r.gifts * f * j) / 100) * 100, maxViewers: Math.round(r.maxViewers * (pt.view === "day" ? 1 : pt.view === "month" ? 1.5 : 1.8) * j) };
    });
  }, [data, pt.mode, pt.period, pt.pickOff, pt.view, pt.off]);

  const rk = useRanking<Row>({ source, defaultSort: "gifts", sortValue, categoryOf, nameOf });

  const columns = useMemo<RankColumn<Row>[]>(
    () => [
      { key: "category", label: "카테고리", short: "카테고리", width: 112, sortable: false, align: "left", display: (r) => r.category, font: "sans" },
      { key: "followers", label: "팔로워", short: "팔로워", width: 92, display: (r) => fmt(r.followers), font: "mono" },
      {
        key: "maxViewers",
        label: "시청자(현재/최고)",
        short: "시청자",
        width: 140,
        display: (r) => `${r.viewers !== null && !history ? fmt(r.viewers) : "-"} / ${fmt(r.maxViewers)}`,
        font: "mono",
      },
      { key: "gifts", label: "후원", short: "후원", width: 128, display: (r) => fmtWon(r.gifts), font: "main" },
      { key: "change", label: "변동", short: "변동", width: 72, sortable: false, display: (r) => <RankChange value={rankChange(`p${r.id}${changeKey}`, r.rank)} /> },
    ],
    [history, changeKey],
  );

  // 부문별 1위 (카테고리 · 검색과 상관없이 지금 기간 전체에서)
  const best = (f: (r: Row) => number) => source.reduce<Row | undefined>((b, r) => (!b || f(r) > f(b) ? r : b), undefined);
  const tD = best((r) => r.gifts);
  const tV = best((r) => (live ? (r.viewers ?? 0) : r.maxViewers));
  const tF = best((r) => r.followers);
  const tops = [
    { title: "후원 TOP", tone: "don" as const, row: tD, value: tD ? fmtWon(tD.gifts) : "-", unit: "" },
    { title: "시청자 TOP", tone: "view" as const, row: tV, value: tV ? fmt(live ? (tV.viewers ?? 0) : tV.maxViewers) : "-", unit: "명" },
    { title: "팔로워 TOP", tone: "hour" as const, row: tF, value: tF ? fmt(tF.followers) : "-", unit: "명" },
  ].map((t) => ({ title: t.title, tone: t.tone, period: pt.periodText, avatar: { src: t.row?.avatar, live: t.row?.live && !history }, name: t.row?.name ?? "-", sub: t.row?.category, value: t.value, unit: t.unit }));

  const liveRows = data.live;
  const kpis = [
    { label: "개인 크리에이터", value: fmt(data.total), unit: "명" },
    { label: "지금 방송 중", value: fmt(liveRows.length), unit: "명" },
    { label: "현재 시청자", value: fmt(liveRows.reduce((s, r) => s + (r.viewers ?? 0), 0)), unit: "명" },
    { label: `후원 합계 · ${pt.periodText}`, value: fmtWon(source.reduce((s, r) => s + r.gifts, 0)) },
  ];

  const identity = (r: Ranked<Row>, size: number, mobile: boolean) => {
    const onAir = r.live && !history;
    return (
      <div className={styles.identity}>
        <Avatar src={r.avatar} alt="" size={size} live={onAir} rank={r.rank} />
        <div className={styles.identityText}>
          <div className={styles.nameLine}>
            <NameLink href="/ch/y1">{r.name}</NameLink>
            {onAir ? <LiveMark size={mobile ? "sm" : "pc"} /> : null}
          </div>
          <div className={styles.sub}>{mobile ? `${r.category} · ${onAir ? r.title : "개인 크리에이터"}` : onAir ? r.title : "개인 크리에이터"}</div>
        </div>
      </div>
    );
  };

  const caption = live
    ? `실시간 · 방송 중인 개인 크리에이터만 보여 줘요. ${FUN_NOTE}`
    : `${FUN_NOTE} 크루 · 레이블 · 상사 채널은 빼고 개인 크리에이터만 집계해요.`;

  return (
    <div className={styles.page}>
      <RankingHead
        title="개인방송 랭킹"
        intro={<Kpis items={kpis} label="개인방송 요약" />}
        tabs={TABS} tab={pt.tab} onTab={pt.setTab} className={styles.headBroadcast}>
        {pt.controls}
      </RankingHead>
      <TabPanel tab={pt.tab}>
        {live && !source.length ? (
          <EmptyState title="지금 방송 중인 개인 크리에이터가 없어요" />
        ) : (
          <>
            <TopCards items={tops} label={`${pt.periodText} 부문별 1위`} />
            <CategoryFilter
              categories={FUN_CATEGORIES}
              category={rk.category}
              onCategory={rk.setCategory}
              query={rk.query}
              onQuery={rk.setQuery}
              searchPlaceholder="크리에이터 검색"
            >
              <FilterGroup id="personal-base-label" label="정렬 기준">
                <Chips options={BASES} value={BASES.some((b) => b.value === rk.sortKey) ? rk.sortKey : "gifts"} onChange={rk.setSort} />
              </FilterGroup>
            </CategoryFilter>
            <Caption>
              {caption} ({FUN_STAMP})
            </Caption>
            <RankingTable<Row>
              caption={`펀네이션 개인방송 랭킹 (${pt.periodText}, ${rk.category})`}
              rows={rk.rows}
              columns={columns}
              sortKey={rk.sortKey}
              sortDir={rk.sortDir}
              onSort={rk.onSort}
              identityLabel="크리에이터"
              identityWidthMin={220}
              renderIdentity={(r) => identity(r, 46, false)}
              renderMobileIdentity={(r) => identity(r, 40, true)}
              renderMobileExtra={(r) => (
                <div className={styles.mobileChange}>
                  <RankChange value={rankChange(`p${r.id}${changeKey}`, r.rank)} />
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
