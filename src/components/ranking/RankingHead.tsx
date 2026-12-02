"use client";

import type { ReactNode } from "react";
import { Segmented } from "@/components/ui";
import { HISTORY_DEPTH, historyLabel, type HistoryView } from "@/data/rand";
import styles from "./ranking.module.css";

/** 페이지 제목 + 하위 탭 + 오른쪽 기간 선택(children) */
export function RankingHead({
  title,
  tabs,
  tab = 0,
  onTab,
  children,
  intro,
  className,
}: {
  title: ReactNode;
  /** 제목과 탭 사이에 넣는 내용 (펀네이션: 정보 요약 → 탭 순서) */
  intro?: ReactNode;
  tabs?: readonly string[];
  tab?: number;
  onTab?: (i: number) => void;
  /** 오른쪽 컨트롤 (PeriodSelect · HistoryNav) */
  children?: ReactNode;
  className?: string;
}) {
  const label = typeof title === "string" ? title : "랭킹";
  const heading = <h1 className={`ds-h5 ${styles.title}`}>{title}</h1>;
  return (
    <>
    {intro ? (
      <div className={styles.headIntro}>
        {heading}
        {intro}
      </div>
    ) : null}
    <div className={`${styles.head} ${tabs ? "" : styles.headNoTabs} ${intro ? styles.headAfterIntro : ""} ${className ?? ""}`}>
      <div className={styles.headLeft}>
        {intro ? null : heading}
        {tabs ? (
          <div className={styles.tabs} role="tablist" aria-label={`${label} 보기`}>
            {tabs.map((t, i) => (
              <button
                key={t}
                type="button"
                role="tab"
                id={`rank-tab-${i}`}
                aria-selected={i === tab}
                aria-controls="rank-tabpanel"
                className={i === tab ? `${styles.tab} ${styles.tabActive}` : styles.tab}
                onClick={() => onTab?.(i)}
              >
                {t}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {children ? <div className={styles.periodWrap}>{children}</div> : null}
    </div>
    </>
  );
}

/** "기간" + 칩 (오늘 · 어제 · 이번 달 · 지난 달 / 일간 · 주간 · 월간 …) */
export function PeriodSelect<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <>
      <span className={styles.periodLabel} aria-hidden="true">
        기간
      </span>
      <Segmented
        options={options}
        value={value}
        onChange={onChange}
        label="기간"
        className={`${styles.period} ${options.length === 3 ? styles.period3 : ""}`}
      />
    </>
  );
}

const VIEW_LABEL: Record<HistoryView, string> = { day: "일별", month: "월별", year: "연별" };
const DEFAULT_VIEWS: readonly HistoryView[] = ["day", "month"];
const STEP_WORD: Record<HistoryView, string> = { day: "날", month: "달", year: "해" };

/** 히스토리: 일별 · 월별(· 연별) + ‹ 2026년 11월 › */
export function HistoryNav({
  view,
  off,
  onView,
  onOff,
  views = DEFAULT_VIEWS,
}: {
  view: HistoryView;
  off: number;
  onView: (v: HistoryView) => void;
  onOff: (off: number) => void;
  /** 고를 수 있는 단위 (기본 일별 · 월별, 펀네이션은 연별까지) */
  views?: readonly HistoryView[];
}) {
  return (
    <div className={styles.hist}>
      <Segmented options={views.map((v) => ({ value: v, label: VIEW_LABEL[v] }))} value={view} onChange={onView} label="히스토리 단위" />
      <HistoryNavButtons view={view} off={off} onOff={onOff} />
    </div>
  );
}

/** ‹ 2026년 11월 › — 히스토리 · 상세 화면의 월 이동이 함께 쓴다 */
export function HistoryNavButtons({ view, off, onOff }: { view: HistoryView; off: number; onOff: (off: number) => void }) {
  const max = HISTORY_DEPTH[view] - 1;
  return (
    <div className={styles.histNav}>
      <button
        type="button"
        className={styles.histBtn}
        onClick={() => onOff(Math.min(max, off + 1))}
        disabled={off >= max}
        aria-label={`이전 ${STEP_WORD[view]}`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <span className={styles.histLabel} aria-live="polite">
        {historyLabel(view, off)}
      </span>
      <button
        type="button"
        className={styles.histBtn}
        onClick={() => onOff(Math.max(0, off - 1))}
        disabled={off <= 0}
        aria-label={`다음 ${STEP_WORD[view]}`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

/** 히스토리 / 실시간처럼 아직 없는 화면 */
export function ComingSoon({ label }: { label: string }) {
  return (
    <div className={styles.empty}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      <strong>{label} 준비 중</strong>
      <span>곧 제공될 예정입니다.</span>
    </div>
  );
}

/** 결과가 없을 때 (실시간에 방송 중인 곳이 없을 때 등) */
export function EmptyState({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className={styles.empty}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <rect x="3" y="5" width="18" height="12" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
      <strong>{title}</strong>
      {desc ? <span>{desc}</span> : null}
    </div>
  );
}

export function TabPanel({ tab, children }: { tab: number; children: ReactNode }) {
  return (
    <div role="tabpanel" id="rank-tabpanel" aria-labelledby={`rank-tab-${tab}`}>
      {children}
    </div>
  );
}
