"use client";

import type { CSSProperties, ReactNode } from "react";
import { LiveBadge, RankMark } from "@/components/ui";
import { MORE_STEP, type Ranked, type SortDir } from "./useRanking";
import styles from "./ranking.module.css";

export interface RankColumn<R> {
  key: string;
  /** PC 표 머리글 */
  label: string;
  /** 모바일 정렬 버튼 */
  short: string;
  /** px */
  width: number;
  display: (row: Ranked<R>) => ReactNode;
  /** 첫 열(주 지표)은 굵은 모노, 방송 시간은 산세리프 */
  font?: "main" | "mono" | "sans";
  /** false 면 머리글이 정렬 버튼이 아니다 (상태 · 시작 · 변동 같은 열) */
  sortable?: boolean;
  /** 기본 오른쪽 정렬 (숫자). 글자 열은 "left" */
  align?: "left" | "right" | "center";
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function LiveMark({ size = "pc" }: { size?: "pc" | "sm" }) {
  return <LiveBadge size="sm" />;
}

function Rank({ rank }: { rank: number }) {
  return (
    <span className={rank <= 3 ? `${styles.rankCell} ${styles.rankTop}` : styles.rankCell}>
      <RankMark rank={rank} />
    </span>
  );
}

const alignClass = (c: { align?: string }) => (c.align === "left" ? styles.left : c.align === "center" ? styles.center : styles.num);

/**
 * PC(≥768px)는 정렬 가능한 표, 모바일은 간단한 목록으로 그린다.
 * 행 · 정렬 상태는 useRanking에서 받는다.
 */
export function RankingTable<R extends { id: string }>({
  caption,
  rows,
  columns,
  sortKey,
  sortDir,
  onSort,
  identityLabel,
  identityWidthMin,
  renderIdentity,
  trailing,
  renderMobileIdentity,
  remaining,
  onMore,
  renderMobileExtra,
  podium = false,
}: {
  caption: string;
  rows: Ranked<R>[];
  columns: RankColumn<R>[];
  sortKey: string;
  sortDir: SortDir;
  onSort: (key: string) => void;
  identityLabel: string;
  identityWidthMin?: number;
  renderIdentity: (row: Ranked<R>) => ReactNode;
  trailing?: { label: string; width: number; render: (row: Ranked<R>) => ReactNode };
  renderMobileIdentity: (row: Ranked<R>) => ReactNode;
  remaining: number;
  onMore: () => void;
  /** 모바일 목록 오른쪽 값 아래 덧붙임 (변동 등) */
  renderMobileExtra?: (row: Ranked<R>) => ReactNode;
  /** 1 · 2 · 3위 줄을 크게 (금 · 은 · 동 띠 + 왼쪽 선 + 큰 글자) — 미션 랭킹 */
  podium?: boolean;
}) {
  const top = (rank: number) => (podium && rank <= 3 ? `${styles.podium} ${styles[`podium${rank}`]}` : undefined);
  const sortable = columns.filter((c) => c.sortable !== false);
  const active = sortable.find((c) => c.key === sortKey) ?? sortable[0] ?? columns[0];
  const minWidth = 64 + (identityWidthMin ?? 180) + columns.reduce((s, c) => s + c.width, 0) + (trailing?.width ?? 0) + 36;
  const more =
    remaining > 0 ? (
      <button type="button" className={styles.more} onClick={onMore}>
        더보기<span className={styles.moreCount}>+{Math.min(MORE_STEP, remaining)}위</span>
      </button>
    ) : null;
  const empty = rows.length === 0 ? <p className={styles.noResult}>조건에 맞는 결과가 없습니다.</p> : null;

  return (
    <>
      {/* PC 표 */}
      <div className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table} style={{ minWidth } as CSSProperties}>
            <caption className="sr-only">{caption}</caption>
            <colgroup>
              <col style={{ width: 82 }} />
              <col />
              {columns.map((c, i) => (
                <col key={c.key} style={{ width: c.width + (!trailing && i === columns.length - 1 ? 18 : 0) }} />
              ))}
              {trailing ? <col style={{ width: trailing.width + 18 }} /> : null}
            </colgroup>
            <thead>
              <tr>
                <th scope="col">순위</th>
                <th scope="col">{identityLabel}</th>
                {columns.map((c) => {
                  const on = c.key === sortKey;
                  if (c.sortable === false) {
                    return (
                      <th key={c.key} scope="col" className={alignClass(c)}>
                        {c.label}
                      </th>
                    );
                  }
                  return (
                    <th
                      key={c.key}
                      scope="col"
                      className={alignClass(c)}
                      aria-sort={on ? (sortDir === "desc" ? "descending" : "ascending") : "none"}
                    >
                      <button
                        type="button"
                        className={on ? `${styles.sortBtn} ${styles.sortOn}` : styles.sortBtn}
                        onClick={() => onSort(c.key)}
                      >
                        {c.label}
                        <span className={styles.arrow} aria-hidden="true">
                          {on && sortDir === "asc" ? "▲" : "▼"}
                        </span>
                      </button>
                    </th>
                  );
                })}
                {trailing ? (
                  <th scope="col" className={styles.trailHead}>
                    {trailing.label}
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={top(r.rank)}>
                  <td>
                    <Rank rank={r.rank} />
                  </td>
                  <td>{renderIdentity(r)}</td>
                  {columns.map((c, i) => (
                    <td
                      key={c.key}
                      className={`${alignClass(c)} ${styles[`f_${c.font ?? (i === 0 ? "main" : "mono")}`]} ${
                        c.key === sortKey ? styles.cellOn : ""
                      }`}
                    >
                      {c.display(r)}
                    </td>
                  ))}
                  {trailing ? <td className={styles.trailCell}>{trailing.render(r)}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {empty}
      </div>

      {/* 모바일 목록 */}
      <div className={styles.mobileOnly}>
        <div className={styles.sortBar}>
          <span className={styles.sortBarLabel} id="rank-sort-label">
            정렬
          </span>
          <div className={styles.sortBarBtns} role="group" aria-labelledby="rank-sort-label">
            {sortable.map((c) => {
              const on = c.key === sortKey;
              return (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={on}
                  className={on ? `${styles.sortChip} ${styles.sortOn}` : styles.sortChip}
                  onClick={() => onSort(c.key)}
                >
                  {c.short}
                  {on && sortDir === "asc" ? " ▲" : ""}
                </button>
              );
            })}
          </div>
        </div>
        <div className={styles.listCard}>
          <ol className={styles.list} aria-label={caption}>
            {rows.map((r) => (
              <li key={r.id} className={top(r.rank) ? `${styles.listRow} ${top(r.rank)}` : styles.listRow}>
                <span className={styles.listRank}>
                  <Rank rank={r.rank} />
                </span>
                <div className={styles.listIdentity}>{renderMobileIdentity(r)}</div>
                <div className={styles.listMain}>
                  <div className={styles.listMainValue}>{active.display(r)}</div>
                  <div className={styles.listMainLabel}>{active.label}</div>
                  {renderMobileExtra ? renderMobileExtra(r) : null}
                </div>
              </li>
            ))}
          </ol>
          {empty}
        </div>
      </div>

      {/* 더보기 — 표 · 목록 밖 가운데 파란 버튼 (PC · 모바일 공통) */}
      {more ? <div className={styles.moreWrap}>{more}</div> : null}
    </>
  );
}

