"use client";

import { useState, type ReactNode } from "react";
import { SearchInput } from "@/components/ui";
import styles from "./ranking.module.css";

/** 필터 카드: 왼쪽 그룹들(라벨 + 칩) + 오른쪽 검색 */
export function FilterBar({
  children,
  query,
  onQuery,
  searchPlaceholder,
}: {
  children?: ReactNode;
  query?: string;
  onQuery?: (q: string) => void;
  searchPlaceholder?: string;
}) {
  return (
    <div className={styles.filter}>
      {children ? <div className={styles.filterGroups}>{children}</div> : null}
      {onQuery ? (
        <SearchInput
          value={query ?? ""}
          onChange={onQuery}
          placeholder={searchPlaceholder ?? "검색"}
          label={searchPlaceholder ?? "검색"}
          className={styles.search}
        />
      ) : null}
    </div>
  );
}

/** 필터 카드 안 한 줄: 라벨 + 칩 묶음 */
export function FilterGroup({
  id,
  label,
  children,
  hideLabelOnMobile = false,
  wrap = false,
}: {
  id: string;
  label: string;
  children: ReactNode;
  hideLabelOnMobile?: boolean;
  /** 칩이 넘치면 다음 줄로 (기본은 가로로 밀기) */
  wrap?: boolean;
}) {
  return (
    <div className={styles.filterGroup}>
      <span className={`${styles.filterLabel} ${hideLabelOnMobile ? styles.filterLabelPcOnly : ""}`} id={id}>
        {label}
      </span>
      <div className={wrap ? `${styles.chips} ${styles.chipsWrap}` : styles.chips} role="group" aria-labelledby={id}>
        {children}
      </div>
    </div>
  );
}

/** FilterChip/S 묶음 (하나만 고름) */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  counts,
}: {
  options: readonly (T | { value: T; label: string })[];
  value: T;
  onChange: (v: T) => void;
  /** 칩 이름 뒤에 붙는 건수 (있는 칩만) */
  counts?: Partial<Record<T, number>>;
}) {
  return (
    <>
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const label = typeof o === "string" ? o : o.label;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={v === value}
            className={v === value ? `${styles.chip} ${styles.chipActive}` : styles.chip}
            onClick={() => onChange(v)}
          >
            {label}
            {counts && counts[v] != null ? <span className={styles.chipCount}>{counts[v]}</span> : null}
          </button>
        );
      })}
    </>
  );
}

/** 카테고리 칩 + 이름 검색.
 *  `visible` 을 주면 앞의 그 개수만 칩으로 보이고 나머지는 "더보기 +N" 으로 접는다.
 *  접혀 있을 때 고른 카테고리가 뒤쪽이면 그 칩 하나는 보이는 칩 뒤에 붙여 둔다 (지금 무엇을 골랐는지 늘 보이게).
 *  펼치면 칩이 다음 줄로 내려가며 모두 보이고 끝에 "접기" */
export function CategoryFilter({
  categories,
  category,
  onCategory,
  query,
  onQuery,
  searchPlaceholder,
  visible,
  children,
}: {
  categories: readonly string[];
  category: string;
  onCategory: (c: string) => void;
  query: string;
  onQuery: (q: string) => void;
  searchPlaceholder: string;
  /** 접었을 때 보이는 칩 수 (없으면 모두) */
  visible?: number;
  /** 카테고리 앞에 놓을 다른 그룹 (정렬 기준 등) */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const foldable = visible != null && categories.length > visible + 1;
  const hidden = foldable ? categories.length - visible : 0;
  const shown = !foldable || open ? categories : [...categories.slice(0, visible), ...(categories.indexOf(category) >= visible ? [category] : [])];
  return (
    <FilterBar query={query} onQuery={onQuery} searchPlaceholder={searchPlaceholder}>
      {children}
      <FilterGroup id="rank-cat-label" label="카테고리" hideLabelOnMobile wrap={foldable && open}>
        <Chips options={shown} value={category} onChange={onCategory} />
        {foldable ? (
          <button type="button" className={styles.chipMore} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? "접기" : `더보기 +${hidden}`}
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={open ? styles.chipMoreUp : undefined}>
              <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : null}
      </FilterGroup>
    </FilterBar>
  );
}
