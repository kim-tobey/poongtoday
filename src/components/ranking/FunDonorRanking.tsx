"use client";

import { useMemo } from "react";
import { Avatar } from "@/components/ui";
import { FUN_NOTE, FUN_HISTORY_VIEWS, FUN_PERIODS, FUN_STAMP, rowsFor, type FunDonorRanking as Data, type FunDonorRow } from "@/data/funnation";
import { hash, historyFactor, rankChange } from "@/data/rand";
import { fmt, fmtWon } from "@/lib/format";
import { FilterBar } from "./CategoryFilter";
import { RankingHead, TabPanel } from "./RankingHead";
import { RankingTable, type RankColumn } from "./RankingTable";
import { Caption, Kpis, NameLink, PrivateName, RankChange, Tag, TopCards } from "./parts";
import { usePeriodTabs, type TabMode } from "./usePeriodTabs";
import { useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

type Row = FunDonorRow;

const TABS = ["랭킹", "히스토리"] as const;
const MODES: readonly TabMode[] = ["rank", "history"];

const sortValue = (r: Row, key: string) => (key === "count" ? r.count : r.gifts);
/** 비공개 후원자는 이름으로 찾을 수 없다 */
const nameOf = (r: Row) => (r.private ? "" : r.name);

/** 최다 후원 대상: 크루는 크루 랭킹, 개인은 채널 상세(예시)로 */
function Target({ row }: { row: Row }) {
  return (
    <div className={styles.bj}>
      <NameLink href={row.target.kind === "크루" ? "/funnation/crew" : "/ch/y1"} className={styles.bjName}>
        {row.target.name}
      </NameLink>
      <Tag>{row.target.kind}</Tag>
    </div>
  );
}

export default function FunDonorRanking({ data }: { data: Data }) {
  const pt = usePeriodTabs({ modes: MODES, periods: FUN_PERIODS, defaultPeriod: "month", historyViews: FUN_HISTORY_VIEWS, pickPeriod: "pick" });
  const changeKey = pt.mode === "history" ? `h${pt.view}${pt.off}` : pt.period === "pick" ? `pick${pt.pickOff}` : pt.period;

  const source = useMemo<Row[]>(() => {
    if (pt.mode === "rank") return rowsFor(data, pt.period, pt.pickOff);
    const f = historyFactor(pt.view, pt.off);
    return data.byPeriod.day.map((r, i) => {
      const j = 0.85 + hash(i, 160 + pt.off + (pt.view === "day" ? 0 : pt.view === "month" ? 10 : 20)) * 0.3;
      return { ...r, gifts: Math.round((r.gifts * f * j) / 100) * 100, count: Math.max(1, Math.round(r.count * Math.sqrt(f) * j)), max: Math.round(r.max * Math.sqrt(f)) };
    });
  }, [data, pt.mode, pt.period, pt.pickOff, pt.view, pt.off]);

  const rk = useRanking<Row>({ source, defaultSort: "gifts", sortValue, nameOf });

  const columns = useMemo<RankColumn<Row>[]>(
    () => [
      {
        key: "gifts",
        label: "후원 금액",
        short: "금액",
        width: 132,
        display: (r) => (r.hideAmount ? <span className={styles.changeSame}>비공개</span> : fmtWon(r.gifts)),
      },
      { key: "count", label: "후원 횟수", short: "횟수", width: 96, display: (r) => fmt(r.count) },
      { key: "target", label: "최다 후원 대상", short: "대상", width: 220, sortable: false, align: "left", display: (r) => <Target row={r} /> },
      { key: "change", label: "변동", short: "변동", width: 72, sortable: false, display: (r) => <RankChange value={rankChange(`d${r.id}${changeKey}`, r.rank)} /> },
    ],
    [changeKey],
  );

  const tops = rk.ranked.slice(0, 3).map((r) => ({
    title: `${r.rank}위`,
    period: pt.periodText,
    rank: r.rank,
    avatar: { src: r.private ? undefined : r.avatar },
    name: r.private ? "비공개 후원자" : r.name,
    sub: r.private ? undefined : `최다 · ${r.target.name}`,
    value: r.hideAmount ? "금액 비공개" : rk.sortKey === "count" ? fmt(r.count) : fmtWon(r.gifts),
    unit: !r.hideAmount && rk.sortKey === "count" ? "회" : "",
  }));

  const kpis = [
    { label: "후원자", value: fmt(source.length), unit: "명" },
    { label: `후원 합계 · ${pt.periodText}`, value: fmtWon(source.reduce((s, r) => s + r.gifts, 0)) },
    { label: "후원 횟수", value: fmt(source.reduce((s, r) => s + r.count, 0)), unit: "회" },
    { label: "1회 최대 후원", value: fmtWon(Math.max(0, ...source.map((r) => r.max))) },
  ];

  const who = (r: Ranked<Row>, size: number, mobile: boolean) =>
    r.private ? (
      <div className={styles.identity}>
        <Avatar alt="비공개 후원자" size={size} rank={r.rank} />
        <div className={styles.identityText}>
          <PrivateName />
          <div className={styles.sub}>후원자가 공개 범위를 제한했어요</div>
        </div>
      </div>
    ) : (
      <div className={styles.identity}>
        <Avatar src={r.avatar} alt="" size={size} rank={r.rank} />
        <div className={styles.identityText}>
          <NameLink href="/donor/d1">{r.name}</NameLink>
          <div className={styles.sub}>{mobile ? `최다 · ${r.target.name}` : "펀네이션 후원자"}</div>
        </div>
      </div>
    );

  return (
    <div className={styles.page}>
      <RankingHead
        title="큰손 랭킹"
        intro={<Kpis items={kpis} label="큰손 요약" />}
        tabs={TABS} tab={pt.tab} onTab={pt.setTab}>
        {pt.controls}
      </RankingHead>
      <TabPanel tab={pt.tab}>
        <TopCards items={tops} label={`${pt.periodText} 큰손 1~3위`} />
        <FilterBar query={rk.query} onQuery={rk.setQuery} searchPlaceholder="후원자 검색" />
        <Caption>
          후원자가 닉네임을 비공개로 바꾸면 이름과 상세 링크가 숨겨지고, 금액을 비공개로 바꾸면 금액이 보이지 않아요. {FUN_NOTE} ({FUN_STAMP})
        </Caption>
        <RankingTable<Row>
          caption={`펀네이션 큰손 랭킹 (${pt.periodText})`}
          rows={rk.rows}
          columns={columns}
          sortKey={rk.sortKey}
          sortDir={rk.sortDir}
          onSort={rk.onSort}
          identityLabel="후원자"
          identityWidthMin={200}
          renderIdentity={(r) => who(r, 46, false)}
          renderMobileIdentity={(r) => who(r, 40, true)}
          renderMobileExtra={(r) => (
            <div className={styles.mobileChange}>
              <RankChange value={rankChange(`d${r.id}${changeKey}`, r.rank)} />
            </div>
          )}
          remaining={rk.remaining}
          onMore={rk.loadMore}
        />
      </TabPanel>
    </div>
  );
}
