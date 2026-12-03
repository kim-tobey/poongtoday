"use client";

import type { ReactNode } from "react";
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
}: {
  id: string;
  label: string;
  children: ReactNode;
  hideLabelOnMobile?: boolean;
}) {
  return (
    <div className={styles.filterGroup}>
      <span className={`${styles.filterLabel} ${hideLabelOnMobile ? styles.filterLabelPcOnly : ""}`} id={id}>
        {label}
      </span>
      <div className={styles.chips} role="group" aria-labelledby={id}>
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

/** 카테고리 칩 + 이름 검색 */
export function CategoryFilter({
  categories,
  category,
  onCategory,
  query,
  onQuery,
  searchPlaceholder,
  children,
}: {
  categories: readonly string[];
  category: string;
  onCategory: (c: string) => void;
  query: string;
  onQuery: (q: string) => void;
  searchPlaceholder: string;
  /** 카테고리 앞에 놓을 다른 그룹 (정렬 기준 등) */
  children?: ReactNode;
}) {
  return (
    <FilterBar query={query} onQuery={onQuery} searchPlaceholder={searchPlaceholder}>
      {children}
      <FilterGroup id="rank-cat-label" label="카테고리" hideLabelOnMobile>
        <Chips options={categories} value={category} onChange={onCategory} />
      </FilterGroup>
    </FilterBar>
  );
}
