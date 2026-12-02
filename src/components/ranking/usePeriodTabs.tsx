"use client";

import { useState } from "react";
import { historyLabel, type HistoryView } from "@/data/rand";
import { HistoryNav, HistoryNavButtons, PeriodSelect } from "./RankingHead";
import styles from "./ranking.module.css";

export type TabMode = "live" | "rank" | "history";

/**
 * 탭(실시간 · 랭킹 · 히스토리) + 기간 상태를 한곳에서 관리한다.
 * - 랭킹 탭: 기간 칩 (오늘 · 어제 · 이번 달 · 지난 달 / 일간 · 주간 · 월간)
 * - 히스토리 탭: 일별 · 월별(· 연별) + ‹ 날짜 ›
 * - 실시간 탭: 기간 없음
 * - pickPeriod: 그 기간 칩(월별 보기)을 고르면 ‹ 2026년 9월 › 로 달을 고른다 (기본 2달 전)
 */
export function usePeriodTabs<P extends string>({
  modes,
  defaultMode = "rank",
  periods,
  defaultPeriod,
  historyViews,
  pickPeriod,
}: {
  /** 탭 순서대로의 종류 */
  modes: readonly TabMode[];
  defaultMode?: TabMode;
  periods: readonly { value: P; label: string }[];
  defaultPeriod: P;
  historyViews?: readonly HistoryView[];
  pickPeriod?: P;
}) {
  const [tab, setTab] = useState(Math.max(0, modes.indexOf(defaultMode)));
  const [period, setPeriod] = useState<P>(defaultPeriod);
  const [view, setView] = useState<HistoryView>("month");
  const [off, setOff] = useState(0);
  const [pickOff, setPickOff] = useState(2);
  const mode = modes[tab] ?? "rank";
  const picking = pickPeriod !== undefined && period === pickPeriod;

  const periodText =
    mode === "live"
      ? "실시간"
      : mode === "history"
        ? historyLabel(view, off)
        : picking
          ? historyLabel("month", pickOff)
          : (periods.find((p) => p.value === period)?.label ?? "");

  const controls =
    mode === "live" ? null : mode === "history" ? (
      <HistoryNav
        view={view}
        off={off}
        onView={(v) => {
          setView(v);
          setOff(0);
        }}
        onOff={setOff}
        views={historyViews}
      />
    ) : picking ? (
      <div className={styles.periodPick}>
        <PeriodSelect options={periods} value={period} onChange={setPeriod} />
        <HistoryNavButtons view="month" off={pickOff} onOff={setPickOff} />
      </div>
    ) : (
      <PeriodSelect options={periods} value={period} onChange={setPeriod} />
    );

  return { tab, setTab, mode, period, setPeriod, view, off, pickOff, periodText, controls };
}
