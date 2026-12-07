"use client";

import { useMemo, type ReactNode } from "react";
import type { DonorRanking as Data, DonorRow } from "@/data/donors";
import { hash, historyFactor, type HistoryView } from "@/data/rand";
import { Avatar } from "@/components/ui";
import { fmt } from "@/lib/format";
import { PLATFORM_META } from "@/lib/platforms";
import { CategoryFilter } from "./CategoryFilter";
import { RankingHead, TabPanel } from "./RankingHead";
import { LiveMark, RankingTable, type RankColumn } from "./RankingTable";
import { AvatarLink, NameLink, PrivateName } from "./parts";
import { usePeriodTabs, type TabMode } from "./usePeriodTabs";
import { PERIOD_OPTIONS, useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

type Row = DonorRow;
type NumKey = "gifts" | "count" | "streams";

const TABS = ["랭킹", "히스토리"] as const;
const MODES: readonly TabMode[] = ["rank", "history"];

const sortValue = (r: Row, key: string) => r[key as NumKey];
const categoryOf = (r: Row) => r.category;
/** 비공개 후원자는 이름으로 찾을 수 없다 */
const nameOf = (r: Row) => (r.private ? "" : r.name);

/** 히스토리: 오늘 집계를 바탕으로 일별 · 월별 값을 결정적으로 만든다 */
function historyRows(rows: Row[], view: HistoryView, off: number): Row[] {
  const f = historyFactor(view, off);
  return rows.map((r, i) => {
    const j = 0.7 + hash(i, 80 + off + (view === "month" ? 10 : 0)) * 0.6;
    return {
      ...r,
      gifts: Math.round(r.gifts * f * j),
      count: Math.max(1, Math.round(r.count * Math.sqrt(f) * j)),
      streams: Math.max(1, Math.round(r.streams * (view === "month" ? 3 : 1) * j)),
    };
  });
}

export default function DonorRanking({ data, nav }: { data: Data; nav?: ReactNode }) {
  const meta = PLATFORM_META[data.platform];
  const soop = data.platform === "soop";
  const pt = usePeriodTabs({ modes: MODES, periods: PERIOD_OPTIONS, defaultPeriod: "month" });

  const columns = useMemo<RankColumn<Row>[]>(
    () => [
      { key: "gifts", label: soop ? "총 선물 개수" : `총 ${meta.gift}(${meta.unit})`, short: soop ? "선물 개수" : meta.gift, width: 140, display: (r) => fmt(r.gifts) },
      { key: "count", label: soop ? "선물 횟수" : `${meta.gift} 횟수`, short: "횟수", width: 110, display: (r) => fmt(r.count) },
      { key: "streams", label: soop ? "선물한 방송 수" : `${meta.gift}한 방송 수`, short: "방송 수", width: 120, display: (r) => fmt(r.streams) },
    ],
    [soop, meta],
  );

  const source = useMemo(
    () => (pt.mode === "history" ? historyRows(data.byPeriod.today, pt.view, pt.off) : data.byPeriod[pt.period]),
    [data, pt.mode, pt.period, pt.view, pt.off],
  );
  const rk = useRanking<Row>({ source, defaultSort: "gifts", sortValue, categoryOf, nameOf });

  const who = (r: Ranked<Row>, size: number, mobile: boolean) =>
    r.private ? (
      <div className={styles.identity}>
        <Avatar alt="비공개 후원자" size={r.rank <= 3 ? size + 10 : size} rank={r.rank} />
        <div className={styles.identityText}>
          <PrivateName />
          {mobile ? <div className={styles.sub}>후원자가 공개 범위를 제한했어요</div> : null}
        </div>
      </div>
    ) : (
      <div className={styles.identity}>
        <AvatarLink href={"/donor/d1"}>
        <Avatar src={r.avatar} alt="" size={r.rank <= 3 ? size + 10 : size} rank={r.rank} />
      </AvatarLink>
        <div className={styles.identityText}>
          <NameLink href="/donor/d1">{r.name}</NameLink>
          {mobile ? (
            <div className={styles.bjLineM}>
              <span className={styles.bjLabelM}>최다</span>
              <span className={styles.bjNameM}>{r.topBj.name}</span>
              {r.topBj.live ? <LiveMark size="sm" /> : null}
            </div>
          ) : null}
        </div>
      </div>
    );

  const topLabel = soop ? "최다 선물 BJ" : `최다 ${meta.gift} ${meta.channelLabel}`;

  return (
    <div className={styles.page}>
      {nav}
      <RankingHead title={meta.donorTitle} tabs={TABS} tab={pt.tab} onTab={pt.setTab}>
        {pt.controls}
      </RankingHead>
      <TabPanel tab={pt.tab}>
        <CategoryFilter
          categories={data.categories}
          category={rk.category}
          onCategory={rk.setCategory}
          query={rk.query}
          onQuery={rk.setQuery}
          searchPlaceholder={`${meta.donorLabel} 검색`}
        />
        <RankingTable<Row>
          podium
          caption={`${meta.donorTitle} (${pt.periodText}, ${rk.category})`}
          rows={rk.rows}
          columns={columns}
          sortKey={rk.sortKey}
          sortDir={rk.sortDir}
          onSort={rk.onSort}
          identityLabel={meta.donorLabel}
          identityWidthMin={150}
          renderIdentity={(r) => who(r, 46, false)}
          trailing={{
            label: topLabel,
            width: 220,
            render: (r) => (
              <div className={styles.bj}>
                <AvatarLink href={meta.detailHref}>
        <Avatar src={r.topBj.avatar} alt="" size={28} live={r.topBj.live} />
      </AvatarLink>
                <NameLink href={meta.detailHref} className={styles.bjName}>
                  {r.topBj.name}
                </NameLink>
                {r.topBj.live ? <LiveMark /> : null}
              </div>
            ),
          }}
          renderMobileIdentity={(r) => who(r, 40, true)}
          remaining={rk.remaining}
          onMore={rk.loadMore}
        />
      </TabPanel>
    </div>
  );
}
