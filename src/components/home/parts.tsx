import type { ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import styles from "./home.module.css";

/** 오른쪽 위 화살표 (전체 보기 링크) */
export function MoreArrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 5 16 12 9 19" />
    </svg>
  );
}

/** 섹션 제목 줄: h2(ds-h6) + 개수 배지 + 설명 · 보조 문구 + 전체 보기 링크 */
export function SectionHead({
  id,
  title,
  count,
  desc,
  meta,
  tag,
  more,
  className,
}: {
  id: string;
  title: ReactNode;
  count?: number;
  /** 제목 바로 오른쪽 라벨 (기준 시각 · 단위 · 갱신 정보) */
  tag?: ReactNode;
  desc?: ReactNode;
  meta?: ReactNode;
  more?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={`${styles.sectionHead} ${className ?? ""}`}>
      <div className={styles.sectionHeadMain}>
        <div className={styles.sectionTitleRow}>
          <h2 id={id} className={`${styles.sectionTitle} ds-h6`}>
            {title}
          </h2>
          {count != null ? (
            <span className={styles.countBadge}>
              <span className="sr-only">방송 </span>
              {count}
              <span className="sr-only">개</span>
            </span>
          ) : null}
          {tag}
          {more ? (
            <Link href={more.href} className={styles.more}>
              {more.label}
              <MoreArrow />
            </Link>
          ) : null}
        </div>
        {desc ? <p className={styles.sectionDesc}>{desc}</p> : null}
        {meta ? <div className={styles.sectionMeta}>{meta}</div> : null}
      </div>
    </div>
  );
}

/** 회색 작은 라벨 (기준 시각 · 단위 등). wrap: 좁은 칸에서 긴 라벨이 줄바꿈되게 */
export function MiniTag({ children, tone = "neutral", wrap = false }: { children: ReactNode; tone?: "neutral" | "accent" | "live"; wrap?: boolean }) {
  return <span className={`${styles.miniTag} ${styles[`miniTag_${tone}`]} ${wrap ? styles.miniTagWrap : ""}`}>{children}</span>;
}
