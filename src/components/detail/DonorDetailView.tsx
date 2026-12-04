"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import { Avatar } from "@/components/ui";
import { CrownIcon, HandIcon } from "@/components/ui/StatIcons";
import { Chips } from "@/components/ranking/CategoryFilter";
import { EmptyState } from "@/components/ranking/RankingHead";
import { EmptyState as MiscEmptyState } from "@/components/misc/parts";
import { LiveMark, RankingTable, type RankColumn } from "@/components/ranking/RankingTable";
import { Caption, Kpis, LockIcon, NameLink, Tag, ValueBar } from "@/components/ranking/parts";
import { useRanking } from "@/components/ranking/useRanking";
import rs from "@/components/ranking/ranking.module.css";
import MainChart from "@/components/stats/MainChart";
import type { DonorDetail, DonorMonth, StationRow } from "@/data/detail";
import { historyLabel } from "@/data/rand";
import { fmt } from "@/lib/format";
import {
  DataTable,
  DetailPage,
  DetailTabs,
  MonthNav,
  MetaLine,
  MetaValue,
  ProfileHeader,
  Section,
  Toolbar,
  useDetailTabs,
  useViewPoint,
} from "./parts";
import styles from "./detail.module.css";

type TabKey = "rec" | "hour" | "st" | "sub" | "sent" | "recv" | "ai";

const TABS = [
  { key: "rec", label: "후원 기록" },
  { key: "hour", label: "시간대별 후원" },
  { key: "st", label: "후원한 방송국" },
  { key: "sub", label: "구독" },
  { key: "sent", label: "보낸 선물" },
  { key: "recv", label: "받은 선물" },
  { key: "ai", label: "AI 분석" },
] as const;

/** 기획서: 보낸 · 받은 선물 상품 7종 */
const GIFTS = ["전체", "구독권", "퀵뷰", "퀵뷰 플러스", "이모티콘", "기타 선물권", "미확인 상품"] as const;

export default function DonorDetailView({ data }: { data: DonorDetail }) {
  const t = useDetailTabs<TabKey>(TABS);
  const pointToast = useViewPoint();
  // 기준월은 후원 기록 · 시간대별 · 후원한 방송국 · AI 분석이 함께 쓴다 (기획서와 같음)
  const [off, setOff] = useState(0);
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
      />

      <DetailTabs tabs={TABS} tab={t.tab} onTab={t.setTab} label={`${data.name} 후원 보기`}>
        {t.tab === "rec" ? <RecordTab data={data} m={m} month={month} /> : null}
        {t.tab === "hour" ? (
          <>
            <Toolbar>
              {month}
              <span className={rs.caption}>{data.updatedAt}</span>
            </Toolbar>
            <Section title="후원이 가장 많은 시간대" card>
              <p className={styles.band}>{m.hourly.band}</p>
            </Section>
            <MainChart data={m.hourly} slotLabel={(i) => m.hourly.slots[i]} caption={`${m.label} 시간대별 후원 차트.`} label={`${m.label} 시간대별 후원`} />
          </>
        ) : null}
        {t.tab === "st" ? (
          <>
            <Toolbar>
              {month}
              <span className={rs.caption}>방송국 {m.stations.length}곳</span>
            </Toolbar>
            <StationTable rows={m.stations} caption={`${data.name} ${m.label} 후원한 방송국`} />
          </>
        ) : null}
        {t.tab === "sub" ? <EmptyState title="구독 자료를 아직 제공할 수 없어요" desc="SOOP 에서 구독 자료를 받을 수 있게 되면 보여 드릴게요." /> : null}
        {t.tab === "sent" ? <GiftTab label="보낸 선물" /> : null}
        {t.tab === "recv" ? <GiftTab label="받은 선물" /> : null}
        {t.tab === "ai" ? <AiTab m={m} month={month} /> : null}
      </DetailTabs>
      {pointToast}
    </DetailPage>
  );
}

/* ───────── 후원 기록: 요약 + 일별 그래프 + 월별 요약 ───────── */

function RecordTab({ data, m, month }: { data: DonorDetail; m: DonorMonth; month: ReactNode }) {
  return (
    <>
      <Toolbar>
        {month}
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>
      <Kpis items={m.summary} label={`${m.label} 후원 요약`} />
      <MainChart data={m.daily} slotLabel={(i) => m.daily.slots[i]} caption={`${m.label} 일별 후원 차트.`} label={`${m.label} 일별 후원`} />
      <Section title="월별 후원 요약" tag="최근 6개월" card={false}>
        <DataTable
          caption="월별 후원 요약"
          rowKey={(r) => r.label}
          rows={data.history}
          columns={[
            { key: "m", label: "월", width: 130, align: "left", render: (r) => r.label },
            {
              key: "g",
              label: "별풍선(개)",
              width: 220,
              render: (r) => <ValueBar pct={(r.gifts / Math.max(...data.history.map((h) => h.gifts))) * 100}>{fmt(r.gifts)}</ValueBar>,
            },
            { key: "c", label: "횟수", width: 90, render: (r) => fmt(r.count) },
            { key: "d", label: "후원한 날", width: 100, render: (r) => `${r.days}일` },
            { key: "s", label: "방송국", width: 90, render: (r) => `${r.stations}곳` },
          ]}
        />
      </Section>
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
      { key: "gifts", label: "별풍선(개)", short: "별풍선", width: 130, display: (r) => fmt(r.gifts) },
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
      <Avatar src={r.avatar} alt="" size={size} live={r.live} />
      <div className={rs.identityText}>
        <div className={rs.nameLine}>
          <NameLink href="/streamer/s16">{r.name}</NameLink>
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

/* ───────── 보낸 · 받은 선물: 월 + 상품 고르고 보기 (자료 미제공) ───────── */

function GiftTab({ label }: { label: string }) {
  const [off, setOff] = useState(0);
  const [kind, setKind] = useState<(typeof GIFTS)[number]>("전체");
  const [asked, setAsked] = useState(false);
  return (
    <>
      <div className={styles.giftCtl}>
        <MonthNav
          off={off}
          onOff={(o) => {
            setOff(o);
            setAsked(false);
          }}
        />
        <div className={`${rs.chips} ${styles.giftChips}`} role="group" aria-label="상품">
          <Chips
            options={GIFTS}
            value={kind}
            onChange={(v) => {
              setKind(v);
              setAsked(false);
            }}
          />
        </div>
        <button type="button" className={styles.button} onClick={() => setAsked(true)}>
          보기
        </button>
      </div>
      {asked ? (
        <EmptyState title={`${label} 자료를 아직 제공할 수 없어요`} desc={`고른 조건: ${historyLabel("month", off)} · ${kind}`} />
      ) : (
        <Caption>월과 상품을 고른 뒤 보기를 눌러 주세요. {label} 자료는 아직 제공되지 않아요.</Caption>
      )}
    </>
  );
}

/* ───────── AI 분석 (마크업만 · 예시 문장) ───────── */

function AiTab({ m, month }: { m: DonorMonth; month: ReactNode }) {
  const ai = m.ai;
  const topPct = ai.topics[0]?.pct || 1;
  return (
    <>
      <Toolbar>{month}</Toolbar>
      <section className={styles.aiSummary} aria-label="AI 요약">
        <div className={styles.aiHead}>
          {m.label} · AI 요약 <Tag>예시</Tag>
        </div>
        <p>{ai.summary}</p>
        <small>채팅 · 후원 기록으로 AI 가 만든 요약이며 실제와 다를 수 있습니다.</small>
      </section>
      <Kpis items={ai.kpis} label="활동 수치" />
      <div className={`${styles.two} ${styles.twoEven}`}>
        <Section title="주요 활동 시간" tag="후원">
          <p className={styles.band}>{ai.donationBand}</p>
        </Section>
        <Section title="주요 채팅 시간" tag="채팅">
          <p className={styles.band}>{ai.chatBand}</p>
        </Section>
      </div>
      <Section title="주요 채팅 내용" tag="AI 주제 5개">
        <ol className={styles.topics}>
          {ai.topics.map((x) => (
            <li key={x.title} className={styles.topic}>
              <div>
                <b>{x.title}</b>
                <p>{x.desc}</p>
              </div>
              <ValueBar pct={(x.pct / topPct) * 100}>{x.pct}%</ValueBar>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="주요 시청 방송" card={false}>
        <DataTable
          caption="주요 시청 방송"
          rowKey={(r) => r.name}
          rows={ai.watch}
          columns={[
            { key: "n", label: "스트리머", width: 200, align: "left", render: (r) => <NameLink href="/streamer/s16">{r.name}</NameLink> },
            { key: "g", label: "별풍선(개)", width: 120, render: (r) => fmt(r.gifts) },
            { key: "c", label: "채팅", width: 100, render: (r) => fmt(r.chats) },
          ]}
        />
      </Section>
      <Caption>예시 데이터입니다. 채팅 · 후원 기록으로 AI 가 만든 요약이며 실제와 다를 수 있습니다.</Caption>
    </>
  );
}
