"use client";

import { useCallback, useMemo, useState } from "react";
import { Avatar } from "@/components/ui";
import { EXCEL_TABS, type ExcelFunRow, type ExcelRanking as Data, type ExcelTeamRow } from "@/data/excel";
import { FUN_HISTORY_VIEWS, FUN_PERIODS, rowsFor } from "@/data/funnation";
import { hash, hashKey, historyLabel, type HistoryView } from "@/data/rand";
import { fmt, fmtDuration, fmtWon } from "@/lib/format";
import { FilterBar } from "./CategoryFilter";
import ExcelHero from "./ExcelHero";
import { EmptyState, HistoryNav, RankingHead, TabPanel } from "./RankingHead";
import { LiveMark, RankingTable, type RankColumn } from "./RankingTable";
import { Caption, Kpis, Tag, TopCards, ValueBar } from "./parts";
import { usePeriodTabs, type TabMode } from "./usePeriodTabs";
import { useRanking, type Ranked } from "./useRanking";
import styles from "./ranking.module.css";

/**
 * 일별 · 월별 배율: 데이터는 "이번 달" 기준이라
 * 월별은 지난 달로 갈수록 조금씩 작게, 일별은 한 달의 하루치(약 1/26)로 결정적으로 만든다.
 * f = 후원 배율, j = 팀마다 흔들림
 */
function historyScale(i: number, view: HistoryView, off: number, salt: number) {
  const j = view === "month" && off === 0 ? 1 : 0.8 + hash(i, salt + off + (view === "day" ? 30 : view === "year" ? 60 : 0)) * 0.4;
  const f = view === "month" ? 1 - off * 0.04 : view === "year" ? 11.5 * (1 - off * 0.05) : (1 / 26) * (1 - off * 0.01);
  return { j, f };
}

function periodRows(rows: ExcelTeamRow[], view: HistoryView, off: number, salt: number): ExcelTeamRow[] {
  return rows.map((r, i) => {
    const { j, f } = historyScale(i, view, off, salt);
    return { ...r, gifts: Math.round(r.gifts * f * j) };
  });
}

function funHistoryRows(rows: ExcelFunRow[], view: HistoryView, off: number, salt: number): ExcelFunRow[] {
  return rows.map((r, i) => {
    const { j, f } = historyScale(i, view, off, salt);
    return {
      ...r,
      live: false,
      gifts: Math.round(r.gifts * f * j),
      maxViewers: Math.round(r.maxViewers * (view === "day" ? 1 / 1.5 : view === "year" ? 1.2 : 1) * j),
      minutes: Math.round(r.minutes * (view === "day" ? 1 / 12 : view === "year" ? 11.5 : 1) * j),
    };
  });
}

export default function ExcelRanking({ data }: { data: Data }) {
  const [tabIdx, setTabIdx] = useState(0);
  const [view, setView] = useState<HistoryView>("month");
  const [off, setOff] = useState(0);
  const tab = EXCEL_TABS[tabIdx].value;

  return (
    <div className={styles.page}>
      <ExcelHero slides={data.hero.slides} url={data.hero.url} />
      <RankingHead
        title="엑셀 랭킹"
        tabs={EXCEL_TABS.map((t) => t.label)}
        tab={tabIdx}
        onTab={setTabIdx}
        className={styles.headBroadcast}
      >
        {tab === "funnation" ? null : (
          <HistoryNav
            view={view}
            off={off}
            onView={(v) => {
              setView(v);
              setOff(0);
            }}
            onOff={setOff}
          />
        )}
      </RankingHead>

      <TabPanel tab={tabIdx}>
        {tab === "funnation" ? (
          <FunPanel data={data.fun} />
        ) : (
          <PlatformPanel key={tab} rows={data.teams[tab]} tab={tab} label={EXCEL_TABS[tabIdx].label} salt={230 + tabIdx * 7} view={view} off={off} />
        )}
      </TabPanel>
    </div>
  );
}

/* ───────── SOOP · 유튜브 탭 ───────── */

const teamSort = (r: ExcelTeamRow) => r.gifts;
const nameOf = (r: ExcelTeamRow) => r.name;

function PlatformPanel({
  rows,
  tab,
  label,
  salt,
  view,
  off,
}: {
  rows: ExcelTeamRow[];
  tab: "soop" | "youtube";
  label: string;
  salt: number;
  view: HistoryView;
  off: number;
}) {
  const won = tab !== "soop";
  const periodText = historyLabel(view, off);
  const source = useMemo(() => periodRows(rows, view, off, salt), [rows, view, off, salt]);
  const rk = useRanking<ExcelTeamRow>({ source, defaultSort: "gifts", sortValue: teamSort, nameOf });
  const vmax = Math.max(1, ...source.map((r) => r.gifts));
  const money = (n: number) => (won ? fmtWon(n) : fmt(n));

  const columns = useMemo<RankColumn<ExcelTeamRow>[]>(
    () => [
      { key: "platforms", label: "방송 플랫폼", short: "플랫폼", width: 168, sortable: false, align: "left", display: (r) => r.platforms, font: "sans" },
      {
        key: "gifts",
        label: won ? "후원" : "후원(개)",
        short: "후원",
        width: 260,
        display: (r) => <ValueBar pct={(r.gifts / vmax) * 100}>{won ? fmtWon(r.gifts) : fmt(r.gifts)}</ValueBar>,
        font: "main",
      },
    ],
    [won, vmax],
  );

  const top = rk.ranked[0];
  const total = source.reduce((s, r) => s + r.gifts, 0);
  const kpis = [
    { label: `${periodText} 합계`, value: money(total), unit: won ? "" : "개" },
    { label: top ? `1위 · ${top.name}` : "1위", value: top ? money(top.gifts) : "-", unit: won ? "" : "개" },
    { label: "후원 발생 팀", value: fmt(source.filter((r) => r.gifts > 0).length), unit: "곳" },
  ];

  const tops = rk.ranked.slice(0, 3).map((r) => ({
    title: `${r.rank}위`,
    period: periodText,
    rank: r.rank,
    avatar: { src: r.avatar },
    name: r.name,
    sub: r.platforms,
    value: money(r.gifts),
    unit: won ? "" : "개",
  }));

  const identity = (r: Ranked<ExcelTeamRow>, size: number, mobile: boolean) => (
    <div className={styles.identity}>
      <Avatar src={r.avatar} alt="" size={size} rank={r.gifts > 0 ? r.rank : undefined} />
      <div className={styles.identityText}>
        <span className={styles.name}>{r.name}</span>
        {mobile ? <div className={styles.sub}>{r.platforms}</div> : null}
      </div>
    </div>
  );

  const caption = tab === "soop" ? "SOOP은 후원을 별풍선 개수로 표기해요." : "유튜브는 슈퍼챗 후원을 원화 억 · 만 단위로 표기해요.";

  return (
    <>
      <Kpis items={kpis} label={`${label} 엑셀 요약`} />
      <TopCards items={tops} label={`${periodText} 팀 1~3위`} />
      <FilterBar query={rk.query} onQuery={rk.setQuery} searchPlaceholder="팀 검색" />
      <Caption>{caption} 방송 시간 · 최고 시청자는 펀네이션 탭에서 볼 수 있어요.</Caption>
      <RankingTable<ExcelTeamRow>
        caption={`${label} 엑셀 랭킹 (${periodText})`}
        rows={rk.rows}
        columns={columns}
        sortKey={rk.sortKey}
        sortDir={rk.sortDir}
        onSort={rk.onSort}
        identityLabel="팀"
        identityWidthMin={220}
        renderIdentity={(r) => identity(r, 46, false)}
        renderMobileIdentity={(r) => identity(r, 40, true)}
        remaining={rk.remaining}
        onMore={rk.loadMore}
      />
    </>
  );
}

/* ───────── 펀네이션 탭: 실시간 · 랭킹 · 히스토리 ───────── */

const FUN_TABS = ["실시간", "랭킹", "히스토리"] as const;
const FUN_MODES: readonly TabMode[] = ["live", "rank", "history"];

/** 송출 플랫폼별 후원 비중 (기간마다 결정적 예시값: 펀네이션 라이브 약 46% · SOOP 약 33% · 나머지 YouTube) */
function shareOf(key: string) {
  const fn = Math.round((0.46 + (hashKey(key, 1) - 0.5) * 0.08) * 100);
  const so = Math.round((0.33 + (hashKey(key, 2) - 0.5) * 0.06) * 100);
  return [
    { key: "fn", name: "펀네이션 라이브", pct: fn },
    { key: "soop", name: "SOOP", pct: so },
    { key: "yt", name: "YouTube", pct: 100 - fn - so },
  ] as const;
}

const SHARE_TONE = { fn: styles.shareFn, soop: styles.shareSoop, yt: styles.shareYt } as const;

function ShareBar({ shareKey, total, period }: { shareKey: string; total: number; period: string }) {
  const seg = shareOf(shareKey);
  return (
    <section className={styles.share} aria-labelledby="fun-share-title">
      <div className={styles.shareHead}>
        <h3 id="fun-share-title" className={styles.shareTitle}>
          송출 플랫폼별 후원 비중
        </h3>
        <span className={styles.sharePeriod}>{period}</span>
      </div>
      <div className={styles.shareBar} role="img" aria-label={seg.map((s) => `${s.name} ${s.pct}%`).join(", ")}>
        {seg.map((s) => (
          <span key={s.key} className={`${styles.shareSeg} ${SHARE_TONE[s.key]}`} style={{ width: `${s.pct}%` }} />
        ))}
      </div>
      <ul className={styles.shareLegend}>
        {seg.map((s) => (
          <li key={s.key} className={styles.shareItem}>
            <span className={`${styles.shareDot} ${SHARE_TONE[s.key]}`} aria-hidden="true" />
            <span className={styles.shareName}>{s.name}</span>
            <b className={styles.sharePct}>{s.pct}%</b>
            <span className={styles.shareWon}>{fmtWon(Math.round((total * s.pct) / 100))}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const funName = (r: ExcelFunRow) => r.name;

function FunPanel({ data }: { data: Data["fun"] }) {
  const pt = usePeriodTabs({ modes: FUN_MODES, periods: FUN_PERIODS, defaultPeriod: "day", historyViews: FUN_HISTORY_VIEWS, pickPeriod: "pick" });
  const live = pt.mode === "live";
  const stateKey = pt.mode === "history" ? `h${pt.view}${pt.off}` : live ? "live" : pt.period === "pick" ? `pick${pt.pickOff}` : pt.period;

  const source = useMemo<ExcelFunRow[]>(() => {
    if (pt.mode === "live") return data.live;
    if (pt.mode === "rank") return rowsFor(data, pt.period, pt.pickOff);
    return funHistoryRows(data.byPeriod.month, pt.view, pt.off, 237);
  }, [data, pt.mode, pt.period, pt.pickOff, pt.view, pt.off]);

  const sortValue = useCallback(
    (r: ExcelFunRow, key: string) => (key === "viewers" ? (live ? r.viewers : r.maxViewers) : key === "minutes" ? r.minutes : r.gifts),
    [live],
  );
  const rk = useRanking<ExcelFunRow>({ source, defaultSort: "gifts", sortValue, nameOf: funName });
  const vmax = Math.max(1, ...source.map((r) => r.gifts));

  const columns = useMemo<RankColumn<ExcelFunRow>[]>(
    () => [
      {
        key: "gifts",
        label: "후원",
        short: "후원",
        width: 240,
        display: (r) => <ValueBar pct={(r.gifts / vmax) * 100}>{fmtWon(r.gifts)}</ValueBar>,
        font: "main",
      },
      { key: "viewers", label: live ? "시청자" : "최고 시청자", short: "시청자", width: 108, display: (r) => fmt(live ? r.viewers : r.maxViewers), font: "mono" },
      { key: "minutes", label: "방송 시간", short: "시간", width: 112, display: (r) => fmtDuration(r.minutes), font: "sans" },
    ],
    [live, vmax],
  );

  const total = source.reduce((s, r) => s + r.gifts, 0);
  const kpis = [
    { label: "방송 중인 방송국", value: fmt(data.live.length), unit: "곳" },
    { label: "현재 시청자", value: fmt(data.live.reduce((s, r) => s + r.viewers, 0)), unit: "명" },
    { label: `후원 합계 · ${pt.periodText}`, value: fmtWon(total) },
    { label: "최고 시청자", value: fmt(Math.max(0, ...source.map((r) => r.maxViewers))), unit: "명" },
  ];

  const tops = rk.ranked.slice(0, 3).map((r) => ({
    title: `${r.rank}위`,
    period: pt.periodText,
    rank: r.rank,
    avatar: { src: r.avatar, live: live && r.live },
    name: r.name,
    sub: live ? r.title : r.platforms,
    value: rk.sortKey === "viewers" ? fmt(live ? r.viewers : r.maxViewers) : rk.sortKey === "minutes" ? fmtDuration(r.minutes) : fmtWon(r.gifts),
    unit: rk.sortKey === "viewers" ? "명" : "",
  }));

  const identity = (r: Ranked<ExcelFunRow>, size: number) => (
    <div className={styles.identity}>
      <Avatar src={r.avatar} alt="" size={size} live={live && r.live} rank={r.gifts > 0 ? r.rank : undefined} />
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
    ? "방송 중인 방송국만 표시해요. 후원은 방송 시작 이후 누적이에요."
    : "후원은 원화를 억·만 단위로 표기해요. 후원 막대는 1위 대비 비율이에요.";

  return (
    <>
      <div className={styles.funIntro}>
        <h2 className={`ds-h6 ${styles.funTitle}`}>펀네이션 랭킹</h2>
        <p className={styles.funDesc}>펀네이션 방송국의 후원·시청자·방송 시간을 한눈에.</p>
      </div>
      <Kpis items={kpis} label="펀네이션 엑셀 요약" />
      <div className={`${styles.head} ${styles.funHead}`}>
        <div className={styles.headLeft}>
          <div className={styles.tabs} role="tablist" aria-label="펀네이션 하위 탭">
            {FUN_TABS.map((t, i) => (
              <button
                key={t}
                type="button"
                role="tab"
                id={`fun-tab-${i}`}
                aria-selected={i === pt.tab}
                aria-controls="fun-tabpanel"
                className={i === pt.tab ? `${styles.tab} ${styles.tabActive}` : styles.tab}
                onClick={() => pt.setTab(i)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {pt.controls ? <div className={styles.periodWrap}>{pt.controls}</div> : null}
      </div>

      <div role="tabpanel" id="fun-tabpanel" aria-labelledby={`fun-tab-${pt.tab}`}>
        {live && !source.length ? (
          <EmptyState title="지금 방송 중인 펀네이션 방송국이 없어요" />
        ) : (
          <>
            <ShareBar shareKey={`fnshare${stateKey}`} total={total} period={pt.periodText} />
            <TopCards items={tops} label={`${pt.periodText} 방송국 1~3위`} />
            <FilterBar query={rk.query} onQuery={rk.setQuery} searchPlaceholder="방송국 검색" />
            <Caption>{caption}</Caption>
            <RankingTable<ExcelFunRow>
              caption={`펀네이션 엑셀 랭킹 (${pt.periodText})`}
              rows={rk.rows}
              columns={columns}
              sortKey={rk.sortKey}
              sortDir={rk.sortDir}
              onSort={rk.onSort}
              identityLabel="방송국"
              identityWidthMin={240}
              renderIdentity={(r) => identity(r, 46)}
              renderMobileIdentity={(r) => identity(r, 40)}
              remaining={rk.remaining}
              onMore={rk.loadMore}
            />
          </>
        )}
      </div>
    </>
  );
}
