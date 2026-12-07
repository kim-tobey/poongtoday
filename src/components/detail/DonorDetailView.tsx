"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import { Avatar } from "@/components/ui";
import { CrownIcon, HandIcon, HeartIcon } from "@/components/ui/StatIcons";
import { Chips } from "@/components/ranking/CategoryFilter";
import { EmptyState } from "@/components/ranking/RankingHead";
import { EmptyState as MiscEmptyState } from "@/components/misc/parts";
import { LiveMark, RankingTable, type RankColumn } from "@/components/ranking/RankingTable";
import { Kpis, LockIcon, AvatarLink, NameLink, ValueBar } from "@/components/ranking/parts";
import { useRanking } from "@/components/ranking/useRanking";
import rs from "@/components/ranking/ranking.module.css";
import type { DonorMonth, DonorDetail, StationRow } from "@/data/detail";
import { historyLabel } from "@/data/rand";
import { fmt } from "@/lib/format";
import SeriesChart from "./SeriesChart";
import {
  DetailPage,
  ExtIcon,
  DetailTabs,
  MonthNav,
  MetaLine,
  MetaValue,
  ProfileHeader,
  Toolbar,
  useDetailTabs,
  useViewPoint,
} from "./parts";
import styles from "./detail.module.css";

type TabKey = "rec" | "hour" | "st" | "sub" | "sent" | "recv";

const TABS = [
  { key: "rec", label: "후원 기록" },
  { key: "hour", label: "시간대별 후원" },
  { key: "st", label: "후원한 방송국" },
  { key: "sub", label: "구독" },
  { key: "sent", label: "보낸 선물" },
  { key: "recv", label: "받은 선물" },
] as const;

/** 기획서: 보낸 · 받은 선물 상품 7종 */
const GIFTS = ["전체", "구독권", "퀵뷰", "퀵뷰 플러스", "이모티콘", "기타 선물권", "미확인 상품"] as const;

export default function DonorDetailView({ data }: { data: DonorDetail }) {
  const t = useDetailTabs<TabKey>(TABS);
  const pointToast = useViewPoint();
  // 기준월은 후원 기록 · 시간대별 · 후원한 방송국이 함께 쓴다 (기획서와 같음)
  const [off, setOff] = useState(0);
  const [fav, setFav] = useState(false);
  const m = data.months[off];

  if (data.privacy === "private") {
    return (
      <DetailPage>
        <ProfileHeader
          avatar="lock"
          name="비공개 후원자"
          nameExtra={
            <>
              <span className={`${styles.nameLabel} ${styles.nameLabelIcon}`}>
              <span className={styles.tagIcon}>
                <HandIcon />
              </span>
              후원자
            </span>
              <span className={styles.nameLabel}>비공개 설정</span>
            </>
          }
          handle="SOOP 후원자"
        />
        {/* 랭킹으로 돌아가는 버튼 — 빈 카드 안 설명 아래, 랭킹 "더보기"와 같은 규격(파란 44 · 15 Bold · 최소 폭 112) */}
        <MiscEmptyState
          icon={<LockIcon className="" />}
          title="비공개 후원자예요"
          desc="후원자가 정보 공개 범위를 제한해 닉네임 · 금액 · 후원 기록을 볼 수 없어요."
        >
          <Link href="/soop/donor" className={rs.more}>
            큰손 랭킹으로
          </Link>
        </MiscEmptyState>
      </DetailPage>
    );
  }

  const month = <MonthNav off={off} onOff={setOff} />;

  return (
    <DetailPage>
      {/* 스트리머 상세 머리와 같은 구성: 이름 줄(이름 → 플랫폼 → 큰손 순위 라벨) + 메타 한 줄. "← 랭킹" 링크 · 오른쪽 숫자 칸은 두지 않는다 */}
      <ProfileHeader
        avatar={{ src: data.avatar, rank: data.rank }}
        name={data.name}
        nameExtra={
          <>
            <span className={`${styles.nameLabel} ${styles.nameLabelIcon}`}>
              <span className={styles.tagIcon}>
                <HandIcon />
              </span>
              후원자
            </span>
            <span className={`${styles.nameLabel} ${styles.nameLabelTier}`}>
              <span className={styles.tagIcon}>
                <CrownIcon />
              </span>
              큰손 {fmt(data.rank)}위
            </span>
            {data.privacy === "self" ? <span className={styles.nameLabel}>나만 볼 수 있어요 (비공개 설정 중)</span> : null}
          </>
        }
        handle={
          <MetaLine
            items={[
              `@${data.handle}`,
              <>
                이번 달 별풍선 <MetaValue>{fmt(data.monthGifts)}</MetaValue>개
              </>,
              <>
                6개월 누적 <MetaValue>{fmt(data.totalGifts)}</MetaValue>개
              </>,
            ]}
          />
        }
        actions={
          <>
            <button
              type="button"
              className={`${styles.actionBtn} ${fav ? styles.actionOn : ""}`}
              aria-pressed={fav}
              onClick={() => setFav((v) => !v)}
            >
              <span className={styles.actionIcon}>
                <HeartIcon />
              </span>
              {fav ? "즐겨찾기 중" : "즐겨찾기"}
            </button>
            <a className={`${styles.actionBtn} ${styles.actionPrimary}`} href={data.url} target="_blank" rel="noopener noreferrer">
              SOOP 방송국
              <ExtIcon />
            </a>
          </>
        }
      />

      <DetailTabs tabs={TABS} tab={t.tab} onTab={t.setTab} label={`${data.name} 후원 보기`}>
        {t.tab === "rec" ? <RecordTab data={data} m={m} month={month} /> : null}
        {t.tab === "hour" ? (
          <>
            <Toolbar>
              {month}
              <span className={rs.caption}>{data.updatedAt}</span>
            </Toolbar>
            <SeriesChart
              key={`hour-${off}`}
              title="시간대별 후원"
              series={m.hourly.series}
              xLabels={m.hourly.xLabels}
              slots={m.hourly.slots}
              label={`${data.name} ${m.label} 시간대별 후원`}
            />
          </>
        ) : null}
        {t.tab === "st" ? (
          <>
            {/* 기획서: 달 고르기 없이 "방송국 N곳" — 기준월은 다른 탭에서 고른 달 */}
            <Toolbar>
              <span className={rs.caption}>
                {m.label} · 방송국 {m.stations.length}곳
              </span>
            </Toolbar>
            <StationTable key={`st-${off}`} rows={m.stations} caption={`${data.name} ${m.label} 후원한 방송국`} />
          </>
        ) : null}
        {t.tab === "sub" ? <EmptyState title="구독 자료를 아직 제공할 수 없어요" desc="SOOP 에서 구독 자료를 받을 수 있게 되면 보여 드릴게요." /> : null}
        {t.tab === "sent" ? <GiftTab label="보낸 선물" /> : null}
        {t.tab === "recv" ? <GiftTab label="받은 선물" /> : null}
      </DetailTabs>
      {pointToast}
    </DetailPage>
  );
}

/* ───────── AI 요약 카드 — 후원 기록 탭 맨 위 (기획서) ───────── */

function AiSummary({ m }: { m: DonorMonth }) {
  return (
    <section className={styles.aiSummary} aria-label="AI 요약">
      <div className={styles.aiHead}>{m.label} · AI 요약</div>
      <p>{m.ai.summary}</p>
      <small>채팅 · 후원 기록으로 AI 가 만든 요약이며 실제와 다를 수 있습니다.</small>
    </section>
  );
}

/* ───────── 후원 기록: AI 요약 + 요약 칸 + 일별 그래프(후원 · VOD 후원 · 애드벌룬 · 횟수) ───────── */

function RecordTab({ data, m, month }: { data: DonorDetail; m: DonorMonth; month: ReactNode }) {
  return (
    <>
      <AiSummary m={m} />
      <Toolbar>
        {month}
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>
      <Kpis items={m.summary} label={`${m.label} 후원 요약`} />
      <SeriesChart
        key={m.label}
        title="일별 후원"
        series={m.daily.series}
        xLabels={m.daily.xLabels}
        slots={m.daily.slots}
        label={`${data.name} ${m.label} 일별 후원`}
      />
    </>
  );
}

/* ───────── 후원한 방송국 — 랭킹 표 재사용 ───────── */

const stSort = (r: StationRow, key: string) => (key === "count" ? r.count : r.gifts);
const stName = (r: StationRow) => r.name;

function StationTable({ rows, caption }: { rows: StationRow[]; caption: string }) {
  const rk = useRanking<StationRow>({ source: rows, defaultSort: "gifts", sortValue: stSort, nameOf: stName, initialRows: 20 });
  const top = rk.ranked[0]?.gifts || 1;
  const columns = useMemo<RankColumn<StationRow>[]>(
    () => [
      { key: "gifts", label: "후원(개)", short: "후원", width: 130, display: (r) => fmt(r.gifts) },
      { key: "count", label: "횟수", short: "횟수", width: 90, display: (r) => fmt(r.count) },
      {
        key: "share",
        label: "비중(%)",
        short: "비중",
        width: 180,
        sortable: false,
        display: (r) => <ValueBar pct={(r.gifts / top) * 100}>{r.share.toFixed(1)}</ValueBar>,
      },
    ],
    [top],
  );
  const who = (r: StationRow, size: number) => (
    <div className={rs.identity}>
      <AvatarLink href={`/streamer/${r.id}`}>
        <Avatar src={r.avatar} alt="" size={size} live={r.live} />
      </AvatarLink>
      <div className={rs.identityText}>
        <div className={rs.nameLine}>
          <NameLink href={`/streamer/${r.id}`}>{r.name}</NameLink>
          {r.live ? <LiveMark size="sm" /> : null}
        </div>
        <div className={rs.sub}>{r.category}</div>
      </div>
    </div>
  );
  return (
    <RankingTable<StationRow>
      caption={caption}
      rows={rk.rows}
      columns={columns}
      sortKey={rk.sortKey}
      sortDir={rk.sortDir}
      onSort={rk.onSort}
      identityLabel="방송국"
      identityWidthMin={200}
      renderIdentity={(r) => who(r, 40)}
      renderMobileIdentity={(r) => who(r, 40)}
      remaining={rk.remaining}
      onMore={rk.loadMore}
    />
  );
}

/* ───────── 보낸 · 받은 선물: 달 · 상품을 바꾸면 바로 적용 (자료 미제공) ─────────
   "보기" 버튼은 두지 않는다 — 파란 버튼이 선택된 칩과 같아 보여 칩처럼 읽혔다. 사이트의 다른 필터처럼 누르면 바로 바뀐다 */

function GiftTab({ label }: { label: string }) {
  const [off, setOff] = useState(0);
  const [kind, setKind] = useState<(typeof GIFTS)[number]>("전체");
  return (
    <>
      <div className={styles.giftCtl}>
        <MonthNav off={off} onOff={setOff} />
        <div className={`${rs.chips} ${styles.giftChips}`} role="group" aria-label="상품">
          <Chips options={GIFTS} value={kind} onChange={setKind} />
        </div>
      </div>
      <EmptyState title={`${label} 자료를 아직 제공할 수 없어요`} desc={`${historyLabel("month", off)} · ${kind} — SOOP 에서 자료를 받을 수 있게 되면 보여 드릴게요.`} />
    </>
  );
}
