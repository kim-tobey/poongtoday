"use client";

import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui";
import { CHANNEL_PERIODS, type ChannelPeriod, type ChannelRanking as Data, type ChannelRow } from "@/data/youtubeChannels";
import { fmt, fmtWon } from "@/lib/format";
import { CategoryFilter, Chips, FilterGroup } from "./CategoryFilter";
import { PeriodSelect, RankingHead } from "./RankingHead";
import { RankingTable, type RankColumn } from "./RankingTable";
import { Caption, CountChange, AvatarLink, NameLink } from "./parts";
import { useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

type Row = ChannelRow;
type NumKey = "subscribers" | "growth" | "views" | "gifts";

const BASES = [
  { value: "subscribers", label: "구독자" },
  { value: "views", label: "조회수" },
  { value: "gifts", label: "후원" },
  { value: "growth", label: "구독자 증가" },
] as const;

const COLUMNS: RankColumn<Row>[] = [
  { key: "subscribers", label: "구독자", short: "구독자", width: 120, display: (r) => fmt(r.subscribers) },
  { key: "growth", label: "구독자 증감(주)", short: "증감", width: 132, display: (r) => <CountChange value={r.growth} /> },
  { key: "views", label: "조회수", short: "조회수", width: 132, display: (r) => fmt(r.views) },
  { key: "gifts", label: "후원", short: "후원", width: 120, display: (r) => fmtWon(r.gifts) },
];

const sortValue = (r: Row, key: string) => r[key as NumKey];
const categoryOf = (r: Row) => r.category;
const nameOf = (r: Row) => r.name;

/** 유튜브 채널 랭킹 — 어제 · 이번 달 · 지난 달, 정렬 기준 4가지, 카테고리 */
export default function ChannelRanking({ data, nav }: { data: Data; nav?: ReactNode }) {
  const [period, setPeriod] = useState<ChannelPeriod>("month");
  const rk = useRanking<Row>({ source: data.byPeriod[period], defaultSort: "subscribers", sortValue, categoryOf, nameOf });
  const label = CHANNEL_PERIODS.find((p) => p.value === period)?.label ?? "";

  const identity = (r: Ranked<Row>, size: number) => (
    <div className={styles.identity}>
      <AvatarLink href={"/ch/y1"}>
        <Avatar src={r.avatar} alt="" size={size} rank={r.rank} />
      </AvatarLink>
      <div className={styles.identityText}>
        <NameLink href="/ch/y1">{r.name}</NameLink>
        <div className={styles.sub}>{r.category}</div>
      </div>
    </div>
  );

  return (
    <div className={styles.page}>
      {nav}
      <RankingHead title="유튜브 채널 랭킹">
        <PeriodSelect options={CHANNEL_PERIODS} value={period} onChange={setPeriod} />
      </RankingHead>
      <CategoryFilter
        categories={data.categories}
        category={rk.category}
        onCategory={rk.setCategory}
        query={rk.query}
        onQuery={rk.setQuery}
        searchPlaceholder="채널 검색"
      >
        <FilterGroup id="channel-base-label" label="정렬 기준">
          <Chips options={BASES} value={BASES.some((b) => b.value === rk.sortKey) ? rk.sortKey : "subscribers"} onChange={rk.setSort} />
        </FilterGroup>
      </CategoryFilter>
      <Caption>구독자 · 조회수 · 후원 기준으로 채널을 비교해요. 데이터는 어제까지 수집돼요.</Caption>
      <RankingTable<Row>
        caption={`유튜브 채널 랭킹 (${label}, ${rk.category})`}
        rows={rk.rows}
        columns={COLUMNS}
        sortKey={rk.sortKey}
        sortDir={rk.sortDir}
        onSort={rk.onSort}
        identityLabel="채널"
        renderIdentity={(r) => identity(r, 46)}
        renderMobileIdentity={(r) => identity(r, 40)}
        remaining={rk.remaining}
        onMore={rk.loadMore}
      />
    </div>
  );
}
