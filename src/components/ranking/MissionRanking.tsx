"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "@/components/ui/AppLink";
import type { MissionKind, MissionRanking as Data, MissionRow } from "@/data/mission";
import { hashKey, historyFactor } from "@/data/rand";
import type { Period } from "@/data/types";
import { fmt } from "@/lib/format";
import { Chips, FilterBar, FilterGroup } from "./CategoryFilter";
import { RankingHead, TabPanel } from "./RankingHead";
import { RankingTable, type RankColumn } from "./RankingTable";
import { Caption, NameLink, Tag, TopCards } from "./parts";
import { usePeriodTabs, type TabMode } from "./usePeriodTabs";
import { PERIOD_OPTIONS, useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

type Row = MissionRow & { value: number };

const TABS = ["실시간", "랭킹", "히스토리"] as const;
const MODES: readonly TabMode[] = ["live", "rank", "history"];
const KINDS = [
  { value: "challenge", label: "도전 미션" },
  { value: "battle", label: "대결 미션" },
] as const;

/** 기획서 기간 배율 (오늘 1 · 어제 0.92 · 이번 달 14 · 지난 달 15.6), 미션은 제곱근으로 완만하게 */
const PERIOD_FACTOR: Record<Period, number> = { today: 1, yesterday: 0.92, month: 14, lastMonth: 15.6 };

const sortValue = (r: Row) => r.value;
const nameOf = (r: Row) => `${r.name} ${r.streamers.join(" ")}`;

/** 진행 방송인 링크 (대결은 A vs B) — 스트리머 상세로 */
function Streamers({ row }: { row: MissionRow }) {
  return (
    <span className={styles.subLinks}>
      {row.streamers.map((s, i) => (
        <Fragment key={s + i}>
          {i > 0 ? <span aria-hidden="true">vs</span> : null}
          <Link href="/streamer/s16">{s}</Link>
          {row.split ? <span>{fmt(row.split[i])}</span> : null}
        </Fragment>
      ))}
    </span>
  );
}

export default function MissionRanking({ data }: { data: Data }) {
  const [kind, setKind] = useState<MissionKind>("challenge");
  const pt = usePeriodTabs({ modes: MODES, periods: PERIOD_OPTIONS, defaultPeriod: "today" });

  const source = useMemo<Row[]>(() => {
    const list = data.rows.filter((m) => m.kind === kind && (pt.mode !== "live" || m.status === "live"));
    if (pt.mode === "live") return list.map((m) => ({ ...m, value: m.gifts }));
    const f = pt.mode === "history" ? historyFactor(pt.view, pt.off) : PERIOD_FACTOR[pt.period];
    const key = pt.mode === "history" ? `${pt.view}${pt.off}` : pt.period;
    return list.map((m) => ({ ...m, value: Math.round(m.gifts * Math.sqrt(f) * (0.85 + hashKey(m.id + key) * 0.3)) }));
  }, [data, kind, pt.mode, pt.period, pt.view, pt.off]);

  const rk = useRanking<Row>({ source, defaultSort: "value", sortValue, nameOf });
  const live = pt.mode === "live";

  const columns = useMemo<RankColumn<Row>[]>(() => {
    const gift: RankColumn<Row> = { key: "value", label: "후원(개)", short: "후원", width: 128, display: (r) => fmt(r.value) };
    const status: RankColumn<Row> = {
      key: "status",
      label: "상태",
      short: "상태",
      width: 84,
      sortable: false,
      align: "center",
      display: (r) => (r.status === "live" ? "진행 중" : "완료"),
      font: "sans",
    };
    const start: RankColumn<Row> = { key: "start", label: "시작", short: "시작", width: 104, sortable: false, align: "center", display: (r) => r.start, font: "sans" };
    const end: RankColumn<Row> = { key: "end", label: "종료", short: "종료", width: 104, sortable: false, align: "center", display: (r) => r.end, font: "sans" };
    return live ? [gift, start] : [gift, status, start, end];
  }, [live]);

  const tops = rk.ranked.slice(0, 3).map((m) => ({
    title: `${m.rank}위`,
    period: pt.periodText,
    rank: m.rank,
    avatar: null,
    name: m.name,
    sub: m.streamers.join(" vs "),
    value: fmt(m.value),
    unit: "개",
  }));

  const identity = (r: Ranked<Row>) => (
    <div className={styles.identityText}>
      <div className={styles.nameLine}>
        <NameLink href="/mission/m1">{r.name}</NameLink>
        <Tag>{r.status === "live" ? "진행 중" : "완료"}</Tag>
      </div>
      <Streamers row={r} />
    </div>
  );

  const kindLabel = KINDS.find((k) => k.value === kind)?.label ?? "";

  return (
    <div className={styles.page}>
      <RankingHead title="SOOP 미션 랭킹" tabs={TABS} tab={pt.tab} onTab={pt.setTab} className={styles.headBroadcast}>
        {pt.controls}
      </RankingHead>
      <TabPanel tab={pt.tab}>
        <FilterBar query={rk.query} onQuery={rk.setQuery} searchPlaceholder="이름 또는 미션 검색">
          <FilterGroup id="mission-kind-label" label="미션 종류">
            <Chips options={KINDS} value={kind} onChange={setKind} />
          </FilterGroup>
        </FilterBar>

        <TopCards items={tops} label={`${pt.periodText} ${kindLabel} 1~3위`} />

        {live ? <Caption>실시간 · {data.updatedAt} · 진행 중인 미션만 보여 줘요.</Caption> : null}

        <RankingTable<Row>
          caption={`SOOP ${kindLabel} 랭킹 (${pt.periodText})`}
          rows={rk.rows}
          columns={columns}
          sortKey={rk.sortKey}
          sortDir={rk.sortDir}
          onSort={rk.onSort}
          identityLabel="미션"
          identityWidthMin={260}
          renderIdentity={identity}
          renderMobileIdentity={identity}
          remaining={rk.remaining}
          onMore={rk.loadMore}
        />
      </TabPanel>
    </div>
  );
}
