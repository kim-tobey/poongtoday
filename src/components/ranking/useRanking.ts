"use client";

import { useMemo, useState } from "react";
import type { Period } from "@/data/types";

export const PERIOD_OPTIONS: readonly { value: Period; label: string }[] = [
  { value: "today", label: "오늘" },
  { value: "yesterday", label: "어제" },
  { value: "month", label: "이번 달" },
  { value: "lastMonth", label: "지난 달" },
];

export const periodLabel = (p: Period) => PERIOD_OPTIONS.find((o) => o.value === p)?.label ?? "";

export type SortDir = "desc" | "asc";

export type Ranked<R> = R & { rank: number };

const INITIAL_ROWS = 30;
export const MORE_STEP = 50;

interface Options<R> {
  /** 지금 기간(탭)의 행들 — 기간 선택은 화면이 들고 있는다 */
  source: R[];
  defaultSort: string;
  sortValue: (row: R, key: string) => number;
  /** 없으면 카테고리 필터를 쓰지 않는다 */
  categoryOf?: (row: R) => string;
  /** 검색 대상 이름 (빈 문자열이면 검색에서 빠진다 — 비공개 후원자 등) */
  nameOf: (row: R) => string;
  initialRows?: number;
}

/** 카테고리 · 검색 · 정렬 · 더보기 상태를 한곳에서 관리한다. */
export function useRanking<R>({ source, defaultSort, sortValue, categoryOf, nameOf, initialRows = INITIAL_ROWS }: Options<R>) {
  const [category, setCategory] = useState("전체");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState(defaultSort);
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [visible, setVisible] = useState(initialRows);

  // 카테고리까지 적용한 순위표 (순위는 정렬 기준의 내림차순으로 매긴다)
  const ranked = useMemo<Ranked<R>[]>(() => {
    const base = categoryOf ? source.filter((r) => category === "전체" || categoryOf(r) === category) : source;
    return base
      .map((r) => ({ r, v: sortValue(r, sortKey) }))
      .sort((a, b) => b.v - a.v)
      .map(({ r }, i) => ({ ...r, rank: i + 1 }));
  }, [source, category, sortKey, sortValue, categoryOf]);

  const matched = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? ranked.filter((r) => nameOf(r).toLowerCase().includes(q)) : ranked;
    return sortDir === "asc" ? [...list].reverse() : list;
  }, [ranked, query, sortDir, nameOf]);

  const onSort = (key: string) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  /** 정렬 기준 칩처럼 방향 없이 기준만 바꿀 때 */
  const setSort = (key: string) => {
    setSortKey(key);
    setSortDir("desc");
  };

  const changeCategory = (c: string) => {
    setCategory(c);
    setVisible(initialRows);
  };

  const changeQuery = (q: string) => {
    setQuery(q);
    setVisible(initialRows);
  };

  const rows = matched.slice(0, visible);
  const remaining = matched.length - rows.length;

  return {
    category,
    setCategory: changeCategory,
    query,
    setQuery: changeQuery,
    sortKey,
    sortDir,
    onSort,
    setSort,
    ranked,
    rows,
    remaining,
    loadMore: () => setVisible((v) => v + MORE_STEP),
  };
}
