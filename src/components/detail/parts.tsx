"use client";

import { Fragment, useEffect, useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import { Avatar } from "@/components/ui";
import { HistoryNavButtons } from "@/components/ranking/RankingHead";
import { RankingTable, type RankColumn } from "@/components/ranking/RankingTable";
import { LockIcon, AvatarLink, NameLink, PrivateName, Tag, ValueBar } from "@/components/ranking/parts";
import { useRanking, type Ranked } from "@/components/ranking/useRanking";
import rs from "@/components/ranking/ranking.module.css";
import type { FanRow } from "@/data/detail";
import { getShopData } from "@/data/shop";
import { useToast } from "@/components/misc/parts";
import { fmt } from "@/lib/format";
import styles from "./detail.module.css";

/* ───────── 페이지 틀 · 돌아가기 ───────── */

/** 상세 화면 바깥 틀 — 랭킹 화면과 같은 폭 · 여백 · 표 색 변수(ranking .page)를 쓴다 */
export function DetailPage({ children }: { children: ReactNode }) {
  return <div className={rs.page}>{children}</div>;
}

/** "← SOOP 방송 랭킹" — 해당 랭킹 화면으로 */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={styles.back}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      {label}
    </Link>
  );
}

/* ───────── 조회 포인트 ───────── */

/** 상세를 5초 넘게 보면 포인트 상점 미션 "스트리머 · 후원자 조회" 적립 알림 (기획서: +10P, 하루 5회). 돌려준 노드를 화면에 둔다 */
export function useViewPoint() {
  const { toast, show } = useToast();
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      getShopData().then((d) => {
        const m = d.missions.find((x) => x.key === "profile");
        if (!alive || !m || m.done >= m.cap) return;
        show(`+${m.pt}P 스트리머 · 후원자 조회 (${m.done + 1}/${m.cap})`);
      });
    }, 5000);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [show]);
  return toast;
}

/* ───────── 프로필 머리 ───────── */

export interface Fact {
  label: string;
  value: string;
  unit?: string;
  /** 이름 앞 아이콘 (16px) */
  icon?: ReactNode;
}

/**
 * 상세 화면 머리: 프사 · 이름 · 아이디 줄 · 배지 + 오른쪽 순위/지표 + 아래 상태 줄.
 * 스트리머 · 채널 · 후원자 · 미션이 함께 쓴다.
 */
export function ProfileHeader({
  avatar,
  name,
  nameExtra,
  handle,
  badges,
  facts,
  factsTitle,
  actions,
  status,
}: {
  /** 프사 (null 이면 없음 · "lock" 이면 비공개 자물쇠) */
  avatar: { src?: string; live?: boolean; rank?: number } | "lock" | null;
  name: string;
  /** 이름 옆 (LIVE 배지 · 상태 태그) */
  nameExtra?: ReactNode;
  handle?: ReactNode;
  badges?: ReactNode[];
  facts?: Fact[];
  factsTitle?: string;
  /** 오른쪽 위 버튼 (즐겨찾기 · 방송국 바로가기) */
  actions?: ReactNode;
  /** 아래 줄 (현재 방송 상태 등) */
  status?: ReactNode;
}) {
  return (
    <section className={styles.profile} aria-label={`${name} 정보`}>
      <div className={styles.profileMain}>
        {avatar === "lock" ? (
          <span className={styles.lockAvatar} aria-hidden="true">
            <LockIcon className="" />
          </span>
        ) : avatar ? (
          <Avatar src={avatar.src} alt="" size={80} live={avatar.live} rank={avatar.rank} badge />
        ) : null}
        <div className={styles.profileText}>
          <div className={styles.nameRow}>
            <h1 className={`ds-h5 ${styles.name}`}>{name}</h1>
            {nameExtra}
          </div>
          {handle ? <div className={styles.handle}>{handle}</div> : null}
          {badges && badges.length ? (
            <div className={styles.badges}>
              {badges.map((b, i) => (
                <span key={i}>{b}</span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {actions || (facts && facts.length) ? (
        <div className={styles.side}>
          {actions ? <div className={styles.actions}>{actions}</div> : null}
          {facts && facts.length ? (
            <div className={styles.facts}>
              {factsTitle ? <p className={styles.factsTitle}>{factsTitle}</p> : null}
              <dl className={styles.factsList} style={{ ["--facts-n" as string]: facts.length } as CSSProperties} aria-label={factsTitle}>
                {facts.map((f) => (
                  <div key={f.label} className={styles.fact}>
                    <dt>
                      {f.icon ? <span className={styles.factIcon}>{f.icon}</span> : null}
                      {f.label}
                    </dt>
                    <dd>
                      {f.value}
                      {f.unit ? <small>{f.unit}</small> : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      ) : null}
      {status ? <div className={styles.status}>{status}</div> : null}
    </section>
  );
}

/** 강조 배지 (비공개 설정 중 등) */
/** 상세 머리 메타 한 줄 — "@아이디 · 즐겨찾기 195,770명" 처럼 가운뎃점으로 잇는다 (알약 없이 글자로) */
export function MetaLine({ items }: { items: ReactNode[] }) {
  return (
    <>
      {items.map((x, i) => (
        <Fragment key={i}>
          {i ? (
            <span className={styles.metaDot} aria-hidden="true">
              ·
            </span>
          ) : null}
          <span>{x}</span>
        </Fragment>
      ))}
    </>
  );
}

/** 메타 줄 안 숫자 — 숫자만 진하게 */
export function MetaValue({ children }: { children: ReactNode }) {
  return <b className={styles.metaValue}>{children}</b>;
}

export function NoticeBadge({ children }: { children: ReactNode }) {
  return <span className={`${rs.tag} ${styles.badgeNotice}`}>{children}</span>;
}

/** 상태 라벨: 성공(파랑 체크) · 실패(빨강 X) · 진행 중(초록 점) · 완료(회색 체크) — 미션 랭킹 상태 칸과 같은 모양 */
export function StatusTag({ status, children }: { status: "ok" | "fail" | "live" | "end"; children: ReactNode }) {
  return (
    <span className={`${styles.statusTag} ${styles[`status_${status}`]}`}>
      {status === "live" ? (
        <span className={styles.statusDot} aria-hidden="true" />
      ) : status === "fail" ? (
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3.4 3.4l5.2 5.2M8.6 3.4 3.4 8.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.6 6.3 5 8.6l4.4-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {children}
    </span>
  );
}

/* ───────── 탭 (주소는 그대로, 화면 안 상태) ───────── */

export function useDetailTabs<T extends string>(tabs: readonly { key: T; label: string }[]) {
  const [tab, setTab] = useState<T>(tabs[0].key);
  return { tab, setTab, tabs };
}

export function DetailTabs<T extends string>({
  tabs,
  tab,
  onTab,
  label,
  children,
}: {
  tabs: readonly { key: T; label: string }[];
  tab: T;
  onTab: (t: T) => void;
  label: string;
  children: ReactNode;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <div className={styles.tabBar} role="tablist" aria-label={label}>
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`${id}-tab-${t.key}`}
            aria-selected={t.key === tab}
            aria-controls={`${id}-panel`}
            className={t.key === tab ? `${styles.tab} ${styles.tabOn}` : styles.tab}
            onClick={() => onTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${tab}`} className={styles.stack}>
        {children}
      </div>
    </>
  );
}

/* ───────── 섹션 · 정보 목록 · 월 이동 ───────── */

export function Section({
  title,
  tag,
  right,
  note,
  card = true,
  children,
}: {
  title: string;
  tag?: string;
  right?: ReactNode;
  note?: ReactNode;
  /** false 면 카드 테두리 없이 제목만 (안에 표 카드가 따로 있을 때) */
  card?: boolean;
  children: ReactNode;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <section className={card ? styles.sectionCard : styles.section} aria-labelledby={`${id}-h`}>
      <div className={styles.sectionHead}>
        <h2 id={`${id}-h`} className={`ds-h6 ${styles.sectionTitle}`}>
          {title}
          {tag ? <Tag>{tag}</Tag> : null}
        </h2>
        {right}
      </div>
      {note ? <p className={styles.note}>{note}</p> : null}
      {children}
    </section>
  );
}

export function InfoList({ items, cols = 3 }: { items: { label: string; value: ReactNode }[]; cols?: number }) {
  return (
    <dl className={styles.info} style={{ ["--info-cols" as string]: cols } as CSSProperties}>
      {items.map((it) => (
        <div key={it.label} className={styles.infoItem}>
          <dt>{it.label}</dt>
          <dd>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** ‹ 2026년 11월 › — 이번 달부터 6개월 (off 0 = 이번 달) */
export function MonthNav({ off, onOff }: { off: number; onOff: (off: number) => void }) {
  return <HistoryNavButtons view="month" off={off} onOff={onOff} />;
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className={styles.toolbar}>{children}</div>;
}

export function ToolbarGroup({ children }: { children: ReactNode }) {
  return <div className={styles.toolbarGroup}>{children}</div>;
}

/* ───────── 팬(후원자) 순위 표 — 랭킹 화면의 RankingTable 그대로 ───────── */

const fanSort = (r: FanRow, key: string) => (key === "count" ? r.count : r.gifts);
const fanName = (r: FanRow) => (r.private ? "" : r.name);

export function FanTable({
  rows,
  gift,
  unit,
  caption,
  identityLabel = "후원자",
  initialRows = 10,
}: {
  rows: FanRow[];
  /** 별풍선 · 후원 */
  gift: string;
  unit: string;
  caption: string;
  identityLabel?: string;
  initialRows?: number;
}) {
  const rk = useRanking<FanRow>({ source: rows, defaultSort: "gifts", sortValue: fanSort, nameOf: fanName, initialRows });
  const top = rk.ranked[0]?.gifts || 1;
  const columns = useMemo<RankColumn<FanRow>[]>(
    () => [
      { key: "gifts", label: `${gift}(${unit})`, short: gift, width: 130, display: (r) => fmt(r.gifts) },
      { key: "count", label: `${gift} 횟수`, short: "횟수", width: 100, display: (r) => fmt(r.count) },
      {
        key: "share",
        label: "비중(%)",
        short: "비중",
        width: 180,
        sortable: false,
        display: (r) => <ValueBar pct={(r.gifts / top) * 100}>{r.share.toFixed(1)}</ValueBar>,
      },
    ],
    [gift, unit, top],
  );
  const who = (r: Ranked<FanRow>, size: number) =>
    r.private ? (
      <div className={rs.identity}>
        <Avatar alt="비공개 후원자" size={size} rank={r.rank} />
        <div className={rs.identityText}>
          <PrivateName />
        </div>
      </div>
    ) : (
      <div className={rs.identity}>
        <AvatarLink href={"/donor/d1"}>
        <Avatar src={r.avatar} alt="" size={size} rank={r.rank} />
      </AvatarLink>
        <div className={rs.identityText}>
          <NameLink href="/donor/d1">{r.name}</NameLink>
        </div>
      </div>
    );
  return (
    <RankingTable<FanRow>
      caption={caption}
      rows={rk.rows}
      columns={columns}
      sortKey={rk.sortKey}
      sortDir={rk.sortDir}
      onSort={rk.onSort}
      identityLabel={identityLabel}
      identityWidthMin={160}
      renderIdentity={(r) => who(r, 40)}
      renderMobileIdentity={(r) => who(r, 40)}
      remaining={rk.remaining}
      onMore={rk.loadMore}
    />
  );
}

/* ───────── 순위 없는 표 (방송 기록 · 월별 요약) ───────── */

export interface DataColumn<R> {
  key: string;
  label: string;
  width: number;
  align?: "left" | "right" | "center";
  /** 글자 — 랭킹 표와 같은 규격: main = 기준 숫자 700 14 · mono = 숫자 600 13 · sans = 글자 500 13.
      주지 않으면 오른쪽 정렬(숫자)은 mono, 나머지는 sans */
  font?: "main" | "mono" | "sans";
  render: (row: R) => ReactNode;
}

/** 넓으면 표 영역만 가로로 스크롤한다 (모바일 포함) */
export function DataTable<R>({
  caption,
  columns,
  rows,
  rowKey,
  empty,
}: {
  caption: string;
  columns: DataColumn<R>[];
  rows: R[];
  rowKey: (row: R) => string;
  empty?: ReactNode;
}) {
  const minWidth = columns.reduce((s, c) => s + c.width, 0) + 36;
  const cls = (c: DataColumn<R>) => (c.align === "left" ? rs.left : c.align === "center" ? rs.center : rs.num);
  // 칸 글자를 랭킹 표와 같은 규격으로 — 없으면 브라우저 기본 16px 로 커졌다.
  // 기준 숫자(main)는 랭킹 표의 정렬 기준 칸처럼 밝은 글자(cellOn)
  const font = (c: DataColumn<R>) => rs[`f_${c.font ?? (c.align === "left" || c.align === "center" ? "sans" : "mono")}`];
  return (
    <div className={styles.tableWrap}>
      <div className={rs.tableScroll}>
        <table className={rs.table} style={{ minWidth }}>
          <caption className="sr-only">{caption}</caption>
          <colgroup>
            {columns.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cls(c)}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={rowKey(r)}>
                {columns.map((c) => (
                  <td key={c.key} className={`${cls(c)} ${font(c)} ${c.font === "main" ? rs.cellOn : ""}`}>
                    {c.render(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? empty ?? <p className={rs.noResult}>자료가 없어요.</p> : null}
    </div>
  );
}

/** 새 창 화살표 ↗ (머리 "SOOP 방송국" 버튼) */
export function ExtIcon() {
  return (
    <svg className={styles.extIcon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 16 16 8M9.5 8H16v6.5" />
    </svg>
  );
}

export { styles as detailStyles };
