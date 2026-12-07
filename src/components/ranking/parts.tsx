"use client";

import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "@/components/ui/AppLink";
import { Avatar, RankMark } from "@/components/ui";
import { ClockIcon, UsersIcon } from "@/components/ui/StatIcons";
import styles from "./ranking.module.css";

/* ───────── 부문별 / 1·2·3위 TOP 카드 ───────── */

export interface TopCardItem {
  /** 카드 머리 (별풍선 TOP · 1위 …) */
  title: string;
  /** 기간 (이번 달 · 실시간 · 2026년 11월) */
  period: string;
  /** 머리 앞 표시: 색 점(tone) 또는 순위 아이콘(rank) */
  tone?: "don" | "view" | "hour";
  rank?: number;
  avatar?: { src?: string; live?: boolean } | null;
  name: ReactNode;
  sub?: ReactNode;
  value: string;
  unit?: string;
}

const TONE = {
  don: styles.toneDon,
  view: styles.toneView,
  hour: styles.toneHour,
} as const;

/** 부문 머리 아이콘 — 별풍선(홈 오늘의 후원 별풍선) · 시청자(라이브 랭킹 사람) · 시급(시계). 없는 부문은 색 점 */
function topIcon(title: string): ReactNode {
  if (title.startsWith("별풍선"))
    return (
      <Image src="/images/ic-stat-today.png" alt="" width={16} height={16} />
    );
  if (title.startsWith("시청자")) return <UsersIcon />;
  if (title.startsWith("시급")) return <ClockIcon />;
  return null;
}

export function TopCards({
  items,
  label,
}: {
  items: TopCardItem[];
  label: string;
}) {
  if (!items.length) return null;
  return (
    <section className={styles.tops} aria-label={label}>
      {items.map((t) => (
        <div
          key={t.title}
          className={`${styles.topCard} ${t.tone ? TONE[t.tone] : styles.toneRank}`}
        >
          <div className={styles.topHead}>
            {t.rank ? (
              <RankMark rank={t.rank} />
            ) : topIcon(t.title) ? (
              <span className={styles.topIcon} aria-hidden="true">
                {topIcon(t.title)}
              </span>
            ) : (
              <span className={styles.swatch} aria-hidden="true" />
            )}
            <span className={styles.topTitle}>{t.title}</span>
            <span className={styles.topPeriod}>{t.period}</span>
          </div>
          <div className={styles.topBody}>
            {t.avatar !== null ? (
              <span className={styles.topAvatar}>
                <Avatar
                  src={t.avatar?.src}
                  alt=""
                  size={40}
                  live={t.avatar?.live}
                  rank={t.rank}
                />
              </span>
            ) : null}
            <div className={styles.topInfo}>
              <div className={styles.topTitleM}>{t.title}</div>
              <div className={styles.topNameLine}>
                <span className={styles.topName}>{t.name}</span>
              </div>
              {t.sub ? <div className={styles.topCat}>{t.sub}</div> : null}
            </div>
            <div className={styles.topValue}>
              <span className={styles.topNum}>{t.value}</span>
              {t.unit ? <span className={styles.topUnit}>{t.unit}</span> : null}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

/* ───────── 요약 지표 (KPI) ───────── */

export interface KpiItem {
  label: string;
  value: string;
  unit?: string;
  /** 칸 이름 앞 16px 아이콘 (상세 통계 — 별풍선 · 시계 · 사람) */
  icon?: ReactNode;
  /** 값 아래 작은 줄 (지난달 대비 · 내역 등) */
  sub?: ReactNode;
  tone?: "up" | "down";
}

export function Kpis({ items, label }: { items: KpiItem[]; label: string }) {
  return (
    <dl
      className={styles.kpis}
      aria-label={label}
      style={{ ["--kpi-n" as string]: items.length } as CSSProperties}
    >
      {items.map((k) => (
        <div key={k.label} className={styles.kpi}>
          <dt className={styles.kpiLabel}>
            {k.icon ? <span className={styles.kpiIcon}>{k.icon}</span> : null}
            {k.label}
          </dt>
          <dd className={styles.kpiValue}>
            {k.value}
            {k.unit ? <span className={styles.kpiUnit}>{k.unit}</span> : null}
          </dd>
          {k.sub ? (
            <dd
              className={`${styles.kpiSub} ${k.tone === "up" ? styles.changeUp : k.tone === "down" ? styles.changeDown : ""}`}
            >
              {k.sub}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

/* ───────── 순위 변동 ▲ 3 / ▼ 2 / - / NEW ───────── */

export function RankChange({ value }: { value: number | null }) {
  if (value === null)
    return <span className={`${styles.change} ${styles.changeNew}`}>NEW</span>;
  if (value === 0)
    return (
      <span
        className={`${styles.change} ${styles.changeSame}`}
        aria-label="변동 없음"
      >
        -
      </span>
    );
  const up = value > 0;
  return (
    <span
      className={`${styles.change} ${up ? styles.changeUp : styles.changeDown}`}
    >
      <svg viewBox="0 0 10 8" aria-hidden="true">
        <path d={up ? "M5 0L10 8H0Z" : "M0 0H10L5 8Z"} fill="currentColor" />
      </svg>
      <span className="sr-only">{up ? "상승" : "하락"}</span>
      {Math.abs(value)}
    </span>
  );
}

/** 수 증감: ▲ 1,234 / ▼ 321 (구독자 증감 등) */
export function CountChange({ value }: { value: number }) {
  if (value === 0)
    return <span className={`${styles.change} ${styles.changeSame}`}>0</span>;
  const up = value > 0;
  return (
    <span
      className={`${styles.change} ${up ? styles.changeUp : styles.changeDown}`}
    >
      <svg viewBox="0 0 10 8" aria-hidden="true">
        <path d={up ? "M5 0L10 8H0Z" : "M0 0H10L5 8Z"} fill="currentColor" />
      </svg>
      <span className="sr-only">{up ? "증가" : "감소"}</span>
      {Math.abs(value).toLocaleString("ko-KR")}
    </span>
  );
}

/* ───────── 비공개 후원자 (홈 오늘의 랭킹과 같은 표시: 자물쇠 + "비공개 후원자", 링크 없음) ───────── */

export function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? styles.lock}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function PrivateName() {
  return (
    <span className={`${styles.name} ${styles.private}`}>
      <LockIcon />
      비공개 후원자
    </span>
  );
}

/* ───────── 이름 링크 · 태그 · 막대 ───────── */

export function NameLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`${styles.name} ${styles.nameLink} ${className ?? ""}`}
    >
      {children}
    </Link>
  );
}

/**
 * 프사 링크 — 옆 이름(NameLink)과 같은 곳으로 간다.
 * 이름 링크와 겹치므로 화면 읽기 · Tab 이동에서는 빼고(aria-hidden · tabIndex -1) 마우스 · 손가락 누르기만 받는다.
 */
export function AvatarLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={styles.avatarLink} tabIndex={-1} aria-hidden="true">
      {children}
    </Link>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className={styles.tag}>{children}</span>;
}

/** 1위 대비 막대 + 값 */
export function ValueBar({
  pct,
  children,
}: {
  pct: number;
  children: ReactNode;
}) {
  return (
    <span className={styles.valueBar}>
      <span className={styles.valueBarTrack} aria-hidden="true">
        <span
          className={styles.valueBarFill}
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </span>
      <span className={styles.valueBarText}>{children}</span>
    </span>
  );
}

/** 표 위 작은 안내 문구 */
export function Caption({ children }: { children: ReactNode }) {
  return <p className={styles.caption}>{children}</p>;
}
