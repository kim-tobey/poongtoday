"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import styles from "./ui.module.css";

export { default as Logo, PlatformLogo } from "./Logo";
export { default as TopicLabel } from "./TopicLabel";

/**
 * 개수 배지 — 제목 옆 숫자 (홈 "펀네이션 라이브 11", 게시글 "댓글 10" 등).
 * 알약 높이 20 · 최소 폭 24 · 바탕 BG Label 100 · 글자 링크 파랑 Bold 12. DESIGN.md "개수 배지" 참고.
 * label 은 화면 읽기용 앞말 · unit 은 뒷말 (예: label="댓글" unit="개")
 */
export function CountBadge({ value, label, unit = "개" }: { value: number; label?: string; unit?: string }) {
  return (
    <span className={styles.countBadge}>
      {label ? <span className="sr-only">{label} </span> : null}
      {value}
      <span className="sr-only">{unit}</span>
    </span>
  );
}

/** 페이지 본문 컨테이너 (콘텐츠 최대 1480px + 좌우 28px) */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.container} ${className ?? ""}`}>{children}</div>;
}

export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <section className={`${styles.card} ${className ?? ""}`} style={style}>
      {children}
    </section>
  );
}

/** 세그먼트 탭. 선택값은 부모가 들고 있는다. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div className={`${styles.segmented} ${className ?? ""}`} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            className={active ? `${styles.segment} ${styles.segmentActive}` : styles.segment}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** LIVE 배지 — 기본은 썸네일 · 배너용(36 × 18), size="sm" 은 이름 · 제목 옆 라벨(메뉴 AI 라벨 크기) */
export function LiveBadge({ className, size = "md" }: { className?: string; size?: "md" | "sm" }) {
  return (
    <span className={`${styles.live} ${size === "sm" ? styles.liveSm : ""} ${className ?? ""}`}>
      <span className={styles.liveDot} aria-hidden="true">
        <span className={styles.liveHalo} />
        <span className={styles.liveCore} />
      </span>
      LIVE
    </span>
  );
}

const MEDALS = ["👑", "🥈", "🥉"];

/**
 * 순위 아이콘 — poonggo.com 과 같은 규격
 * 28 × 28 칸, 1~3위는 토스페이스 👑🥈🥉 20px, 4위부터 회색 원 안 숫자 13px
 */
export function RankMark({ rank }: { rank: number; variant?: "plain" | "circle" }) {
  if (rank <= 3) {
    return (
      <span className={`${styles.rank} ${styles.rankTop}`} aria-label={`${rank}위`}>
        <span className="emoji">{MEDALS[rank - 1]}</span>
      </span>
    );
  }
  return (
    <span className={`${styles.rank} ${styles.rankNum}`} aria-label={`${rank}위`}>
      {rank}
    </span>
  );
}

const RANK_STATE = ["gold", "silver", "bronze"] as const;

/**
 * 프사 — poonggo.com 규격의 테두리 + 디자인 시스템 색
 * - 모양은 모두 같다: 바깥 지름(size) = 링 2 + 어두운 띠 3 + 사진. (46 → 사진 36)
 * - 링 색: 방송 중 #FF4242 → 아니면 1·2·3위 금 · 은 · 동 → 그 외 회색(Border400)
 *   (rankFirst 를 주면 1·2·3위는 방송 중이어도 금 · 은 · 동 — 1시간 풍력 TOP 10)
 * - 사진 없으면 BG400 + 사람 아이콘(Depth300)
 * - 크기는 CSS 변수 --av 로도 바꿀 수 있다 (모바일에서 페이지 CSS로 줄일 때)
 */
export function Avatar({
  src,
  alt,
  size = 46,
  live = false,
  rank,
  badge = false,
  rankFirst = false,
  className,
  style,
}: {
  src?: string;
  alt: string;
  size?: number;
  live?: boolean;
  /** 순위 (1~3위만 금 · 은 · 동 링) */
  rank?: number;
  /** 56 이상 Live 일 때 링 아래 LIVE 배지 */
  badge?: boolean;
  /** 1·2·3위 금 · 은 · 동 링을 방송 중 링보다 앞세운다 */
  rankFirst?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const top3 = rank && rank >= 1 && rank <= 3 ? RANK_STATE[rank - 1] : null;
  const state = rankFirst && top3 ? top3 : live ? "live" : (top3 ?? "default");
  return (
    <span
      className={`${styles.avatar} ${styles[`av_${state}`] ?? ""} ${className ?? ""}`}
      style={{ ["--av" as string]: `${size}px`, ...style } as CSSProperties}
    >
      <span className={styles.avatarPhoto}>
        {src ? (
          <Image src={src} alt={alt} fill sizes={`${size * 2}px`} />
        ) : (
          <svg className={styles.avatarIcon} viewBox="0 0 24 24" role="img" aria-label={alt || "프로필 없음"}>
            <circle cx="12" cy="8.5" r="4" />
            <path d="M4 20c1.2-4 4.4-6 8-6s6.8 2 8 6z" />
          </svg>
        )}
      </span>
      {badge && state === "live" && size >= 56 ? <span className={styles.avatarBadge}>LIVE</span> : null}
    </span>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}) {
  return (
    <label className={`${styles.search} ${className ?? ""}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <line x1="15.4" y1="15.4" x2="20.5" y2="20.5" />
      </svg>
      <span className="sr-only">{label}</span>
      <input type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** ▲ 18.2% / ▼ 23.4% */
export function Delta({ value, className }: { value: number; className?: string }) {
  const up = value >= 0;
  return (
    <span className={`${styles.delta} ${up ? styles.up : styles.down} ${className ?? ""}`}>
      {/* ▲▼ 글자는 웹폰트에 없어 기기마다 크기가 달라지므로 SVG로 그린다 */}
      <svg className={styles.deltaArrow} viewBox="0 0 10 8" aria-hidden="true">
        <path d={up ? "M5 0L10 8H0Z" : "M0 0H10L5 8Z"} fill="currentColor" />
      </svg>
      <span className="sr-only">{up ? "상승" : "하락"}</span>
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

export function ProgressBar({ pct, color, className }: { pct: number; color: string; className?: string }) {
  return (
    <div className={`${styles.bar} ${className ?? ""}`} aria-hidden="true">
      <div className={styles.barFill} style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}
