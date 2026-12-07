"use client";

import { useCallback, useId, useMemo, useState } from "react";
import Image from "next/image";
import { Avatar, Segmented } from "@/components/ui";
import { CoinIcon, LiveIcon, UsersIcon } from "@/components/ui/StatIcons";
import { EXCEL_TABS, type ExcelFunRow, type ExcelRanking as Data, type ExcelTeamRow } from "@/data/excel";
import { FUN_HISTORY_VIEWS, FUN_PERIODS, rowsFor } from "@/data/funnation";
import { hash, hashKey, historyLabel, type HistoryView } from "@/data/rand";
import { fmt, fmtDuration, fmtWon } from "@/lib/format";
import { FilterBar } from "./CategoryFilter";
import ExcelHero from "./ExcelHero";
import { EmptyState, HistoryNav, RankingHead, TabPanel } from "./RankingHead";
import { LiveMark, RankingTable, type RankColumn } from "./RankingTable";
import { Kpis, Tag, ValueBar } from "./parts";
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
      />

      <TabPanel tab={tabIdx}>
        {tab === "funnation" ? (
          <FunPanel data={data.fun} />
        ) : (
          <PlatformPanel key={tab} rows={data.teams[tab]} tab={tab} label={EXCEL_TABS[tabIdx].label} salt={230 + tabIdx * 7} view={view}
            off={off}
            onView={(v) => {
              setView(v);
              setOff(0);
            }}
            onOff={setOff}
          />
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
  onView,
  onOff,
}: {
  rows: ExcelTeamRow[];
  tab: "soop" | "youtube";
  label: string;
  salt: number;
  view: HistoryView;
  off: number;
  onView: (v: HistoryView) => void;
  onOff: (off: number) => void;
}) {
  const won = tab !== "soop";
  const periodText = historyLabel(view, off);
  const source = useMemo(() => periodRows(rows, view, off, salt), [rows, view, off, salt]);
  const rk = useRanking<ExcelTeamRow>({ source, defaultSort: "gifts", sortValue: teamSort, nameOf });
  const vmax = Math.max(1, ...source.map((r) => r.gifts));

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


  /* 1 · 2 · 3위 줄은 프사를 한 단계 크게 (미션 랭킹 아이콘처럼) */
  const identity = (r: Ranked<ExcelTeamRow>, size: number, mobile: boolean) => (
    <div className={styles.identity}>
      <Avatar src={r.avatar} alt="" size={r.gifts > 0 && r.rank <= 3 ? size + 10 : size} rank={r.gifts > 0 ? r.rank : undefined} />
      <div className={styles.identityText}>
        <span className={styles.name}>{r.name}</span>
        {mobile ? <div className={styles.sub}>{r.platforms}</div> : null}
      </div>
    </div>
  );

  return (
    <>
      {/* 일별 · 월별 · 달 고르기와 팀 검색을 한 줄에 (탭 줄은 탭만) */}
      <FilterBar query={rk.query} onQuery={rk.setQuery} searchPlaceholder="팀 검색">
        <HistoryNav view={view} off={off} onView={onView} onOff={onOff} />
      </FilterBar>
      <RankingTable<ExcelTeamRow>
        podium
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
const SHARE_ICON = { fn: "/images/platforms/funnation.png", soop: "/images/platforms/soop.png", yt: "/images/platforms/youtube.png" } as const;

/* 원 그래프 조각 색 — 다른 그래프 막대처럼 위(밝음) → 아래(진함) 그라데이션 */
const SHARE_GRAD = {
  fn: ["var(--soop-bar-top)", "var(--soop-bar-bottom)"],
  soop: ["var(--chart-battle-top)", "var(--chart-battle-bottom)"],
  yt: ["var(--rate-live-top)", "var(--rate-live-bottom)"],
} as const;

/** 송출 플랫폼별 후원 비중 — 왼쪽 제목 · 기간 → 한 줄 풀이 → 플랫폼 목록(색 점 · 아이콘 · 이름 / % · 금액, 줄 사이 선) + 오른쪽 큰 원 그래프(가운데 총 후원) */
function ShareBar({ shareKey, total, period }: { shareKey: string; total: number; period: string }) {
  const seg = shareOf(shareKey);
  const uid = useId().replace(/:/g, "");
  const [top, second] = [...seg].sort((a, b) => b.pct - a.pct);
  // 둘레 100 으로 맞춘 원 — 12시부터 시계 방향, 조각 사이 1.2 비움(끝은 곧게)
  const R = 15.915;
  const GAP = 1.2;
  let at = 0;
  const arcs = seg.map((s) => {
    const len = s.pct;
    const draw = Math.max(0.5, len - GAP);
    const arc = { key: s.key, dash: `${draw} ${100 - draw}`, offset: 25 - at };
    at += len;
    return arc;
  });
  return (
    <section className={styles.share} aria-labelledby="fun-share-title">
        <div className={styles.shareMain}>
          <div className={styles.shareHead}>
            <h3 id="fun-share-title" className={styles.shareTitle}>
              송출 플랫폼별 후원 비중
            </h3>
            <span className={styles.sharePeriod}>{period}</span>
          </div>
          <p className={styles.shareDesc}>
            <b>{top.name}</b> 후원이 <b>{top.pct}%</b>로 가장 많아요 · 2위 {second.name}보다 {top.pct - second.pct}%p 높아요
          </p>
          <ul className={styles.shareLegend}>
          {seg.map((s) => (
            <li key={s.key} className={`${styles.shareItem} ${SHARE_TONE[s.key]}`}>
              <span className={styles.shareName}>
                <i className={styles.shareDot} aria-hidden="true" />
                <Image src={SHARE_ICON[s.key]} alt="" width={16} height={16} className={styles.shareIcon} />
                <span className={styles.shareLabel}>{s.name}</span>
              </span>
              <span className={styles.shareNum}>
                <b className={styles.sharePct}>
                  {s.pct}
                  <small>%</small>
                </b>
                <span className={styles.shareWon}>{fmtWon(Math.round((total * s.pct) / 100))}</span>
              </span>
            </li>
          ))}
          </ul>
        </div>
        <div className={styles.shareDonut}>
          <svg viewBox="0 0 40 40" role="img" aria-label={seg.map((s) => `${s.name} ${s.pct}%`).join(", ")}>
            <defs>
              {seg.map((s) => (
                <linearGradient key={s.key} id={`${uid}${s.key}`} x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" style={{ stopColor: SHARE_GRAD[s.key][0] }} />
                  <stop offset="100%" style={{ stopColor: SHARE_GRAD[s.key][1] }} />
                </linearGradient>
              ))}
            </defs>
            <circle cx="20" cy="20" r={R} className={styles.shareTrack} />
            {arcs.map((a) => (
              <circle
                key={a.key}
                cx="20"
                cy="20"
                r={R}
                className={styles.shareArc}
                stroke={`url(#${uid}${a.key})`}
                strokeDasharray={a.dash}
                strokeDashoffset={a.offset}
              />
            ))}
          </svg>
          <span className={styles.shareCenter}>
            <small>총 후원</small>
            <b>{fmtWon(total)}</b>
          </span>
        </div>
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
    { icon: <LiveIcon />, label: "방송 중인 방송국", value: fmt(data.live.length), unit: "곳" },
    { icon: <UsersIcon />, label: "현재 시청자", value: fmt(data.live.reduce((s, r) => s + r.viewers, 0)), unit: "명" },
    { icon: <CoinIcon />, label: `후원 합계 · ${pt.periodText}`, value: fmtWon(total) },
    { icon: <UsersIcon />, label: "최고 시청자", value: fmt(Math.max(0, ...source.map((r) => r.maxViewers))), unit: "명" },
  ];

  const identity = (r: Ranked<ExcelFunRow>, size: number) => (
    <div className={styles.identity}>
      <Avatar src={r.avatar} alt="" size={r.gifts > 0 && r.rank <= 3 ? size + 10 : size} live={live && r.live} rank={r.gifts > 0 ? r.rank : undefined} />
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

  return (
    <>
      {/* 탭 안에 또 탭을 두지 않는다 — 실시간 · 랭킹 · 히스토리는 기간 줄 맨 앞 고르기, 이어서 기간 · 오른쪽 방송국 검색 → 요약 · 비중 → 표 */}
      <div>
        <FilterBar query={rk.query} onQuery={rk.setQuery} searchPlaceholder="방송국 검색">
          <Segmented
            className={styles.funMode}
            options={FUN_TABS.map((t, i) => ({ value: String(i), label: t }))}
            value={String(pt.tab)}
            onChange={(v) => pt.setTab(Number(v))}
            label="펀네이션 보기"
          />
          {pt.controls}
        </FilterBar>
        {live && !source.length ? (
          <>
            <Kpis items={kpis} label="펀네이션 엑셀 요약" />
            <EmptyState title="지금 방송 중인 펀네이션 방송국이 없어요" />
          </>
        ) : (
          <>
            {/* 왼쪽 50% 요약 4칸(2 × 2) · 오른쪽 50% 송출 플랫폼별 후원 비중 */}
            <div className={styles.funSummary}>
              <Kpis items={kpis} label="펀네이션 엑셀 요약" />
              <ShareBar shareKey={`fnshare${stateKey}`} total={total} period={pt.periodText} />
            </div>
            <RankingTable<ExcelFunRow>
              podium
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
