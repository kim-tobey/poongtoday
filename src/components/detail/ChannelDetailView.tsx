"use client";

import { useState } from "react";
import Link from "@/components/ui/AppLink";
import { LiveBadge, Segmented } from "@/components/ui";
import { Chips, FilterBar, FilterGroup } from "@/components/ranking/CategoryFilter";
import { EmptyState, PeriodSelect } from "@/components/ranking/RankingHead";
import { Kpis, NameLink, Tag } from "@/components/ranking/parts";
import rs from "@/components/ranking/ranking.module.css";
import BroadcastListTab from "./BroadcastListTab";
import SeriesChart from "./SeriesChart";
import { fmtHm, type BroadcastRecord, type ChannelDetail, type StationMissionStatus } from "@/data/detail";
import { fmt } from "@/lib/format";
import {
  BackLink,
  DataTable,
  DetailPage,
  DetailTabs,
  FanTable,
  InfoList,
  MonthNav,
  ProfileHeader,
  Section,
  StatusTag,
  Toolbar,
  ToolbarGroup,
  useDetailTabs,
  type DataColumn,
} from "./parts";
import styles from "./detail.module.css";

type TabKey = "info" | "stat" | "rec" | "blist" | "mission";

const FAN_MODES = [
  { value: "live", label: "실시간" },
  { value: "month", label: "월별" },
] as const;

const MS_KIND = [
  { value: "all", label: "전체" },
  { value: "challenge", label: "도전" },
  { value: "battle", label: "대결" },
] as const;

const MS_RESULT = [
  { value: "all", label: "모든 결과" },
  { value: "ok", label: "성공" },
  { value: "fail", label: "실패" },
  { value: "live", label: "진행 중" },
] as const;

const MS_LABEL: Record<StationMissionStatus, string> = { ok: "성공", fail: "실패", live: "진행 중" };
const MS_STEP = 10;

/** 스트리머(SOOP 방송국) · 유튜브 채널 상세 — 기획서의 같은 화면(channel)을 플랫폼 글자만 바꿔 쓴다 */
export default function ChannelDetailView({ data }: { data: ChannelDetail }) {
  const soop = data.platform === "soop";
  const word = soop ? { gift: "별풍선", unit: "개", place: "방송국", platform: "SOOP" } : { gift: "후원", unit: "원", place: "채널", platform: "YouTube" };
  const tabs = soop
    ? ([
        { key: "info", label: "방송국 정보" },
        { key: "stat", label: "방송국 통계" },
        { key: "rec", label: "방송 기록" },
        { key: "blist", label: "방송 리스트" },
        { key: "mission", label: "미션" },
      ] as const)
    : ([
        { key: "info", label: "채널 정보" },
        { key: "stat", label: "채널 통계" },
        { key: "rec", label: "방송 기록" },
        { key: "blist", label: "방송 리스트" },
      ] as const);
  const t = useDetailTabs<TabKey>(tabs);
  const b = data.broadcast;

  const status = data.live ? (
    <>
      <LiveBadge />
      <span className={styles.statusTitle}>{b.title}</span>
      <Tag>{b.category}</Tag>
      <span className={styles.statusItem}>
        시청자 <b>{fmt(b.viewers)}명</b>
      </span>
      <span className={styles.statusItem}>
        <b>{fmtHm(b.elapsed)}</b> 경과
      </span>
      <span className={styles.statusItem}>
        오늘 {word.gift} <b>{fmt(b.todayGifts)}{word.unit}</b>
      </span>
    </>
  ) : (
    <>
      <span className={styles.offDot}>OFF</span>
      <span>현재 방송 중이 아니에요.</span>
      <span className={styles.statusItem}>
        최근 방송 <b>{data.info[1]?.value}</b>
      </span>
    </>
  );

  return (
    <DetailPage>
      {soop ? <BackLink href="/soop/broadcast" label="SOOP 방송 랭킹" /> : <BackLink href="/youtube/channel" label="유튜브 채널 랭킹" />}
      <ProfileHeader
        avatar={{ src: data.avatar, live: data.live }}
        name={data.name}
        handle={`@${data.handle} · ${word.platform} ${word.place}`}
        badges={data.badges.map((x) => <Tag key={x}>{x}</Tag>)}
        factsTitle={`${word.platform} 내 순위`}
        facts={data.ranks.map((r) => ({ label: r.label, value: fmt(r.rank), unit: "위" }))}
        status={status}
      />

      <DetailTabs tabs={tabs} tab={t.tab} onTab={t.setTab} label={`${data.name} 상세 보기`}>
        {t.tab === "info" ? <InfoTab data={data} word={word} /> : null}
        {t.tab === "stat" ? <StatTab data={data} word={word} /> : null}
        {t.tab === "rec" ? <RecordTab data={data} word={word} /> : null}
        {t.tab === "blist" ? <BroadcastListTab data={data} word={word} /> : null}
        {t.tab === "mission" && data.missions ? <MissionTab data={data} /> : null}
      </DetailTabs>
    </DetailPage>
  );
}

type Word = { gift: string; unit: string; place: string; platform: string };

/* ───────── 방송국 정보 + 팬 랭킹 ───────── */

function InfoTab({ data, word }: { data: ChannelDetail; word: Word }) {
  const [mode, setMode] = useState<"live" | "month">("live");
  const [off, setOff] = useState(0);
  const fans = mode === "live" ? data.fans.live : data.fans.months[off];
  return (
    <div className={styles.two}>
      <Section title={`${word.place} 정보`} note={data.updatedAt}>
        <InfoList items={data.info} cols={1} />
      </Section>
      <Section
        title="팬 랭킹"
        tag="후원자"
        card={false}
        right={
          <ToolbarGroup>
            {mode === "month" ? <MonthNav off={off} onOff={setOff} /> : null}
            <PeriodSelect options={FAN_MODES} value={mode} onChange={setMode} />
          </ToolbarGroup>
        }
        note={
          mode === "live"
            ? data.live
              ? "지금 방송에서 받은 후원 기준이에요."
              : "마지막 방송에서 받은 후원 기준이에요."
            : "그 달에 가장 많은 후원을 한 사람 순이에요."
        }
      >
        <FanTable rows={fans} gift={word.gift} unit={word.unit} caption={`${data.name} 팬 랭킹 (${mode === "live" ? "실시간" : "월별"})`} />
      </Section>
    </div>
  );
}

/* ───────── 방송국 통계 ───────── */

function StatTab({ data, word }: { data: ChannelDetail; word: Word }) {
  const [key, setKey] = useState(data.stats[2]?.key ?? data.stats[0].key);
  const p = data.stats.find((s) => s.key === key) ?? data.stats[0];
  const g = p.graphs;
  const [metricKey, setMetricKey] = useState(g.metrics[0].key);
  const metric = g.metrics.find((m) => m.key === metricKey) ?? g.metrics[0];
  const metricTitle = `${g.metrics.map((m) => m.label).join(" · ")} 그래프`;
  return (
    <>
      <Toolbar>
        <ToolbarGroup>
          <PeriodSelect options={data.stats.map((s) => ({ value: s.key, label: s.label }))} value={key} onChange={setKey} />
        </ToolbarGroup>
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>
      <SeriesChart
        key={`gift-${p.key}`}
        title="후원 그래프"
        series={g.gift}
        xLabels={g.xLabels}
        slots={g.slots}
        label={`${data.name} ${word.place} 후원 그래프 · ${p.label}`}
      />
      <SeriesChart
        key={`metric-${p.key}-${metric.key}`}
        title={metricTitle}
        series={metric.series}
        xLabels={g.xLabels}
        slots={g.slots}
        label={`${data.name} ${metric.label} 그래프 · ${p.label}`}
        extra={
          <Segmented
            options={g.metrics.map((m) => ({ value: m.key, label: m.label }))}
            value={metric.key}
            onChange={setMetricKey}
            label="그래프 지표"
          />
        }
      />
      <Kpis items={p.summary} label={`${p.label} 요약`} />
      <Section title="후원 랭킹" tag={p.label} card={false} note="이 기간에 가장 많은 후원을 한 사람 순이에요. 10위까지 보여 주고 더보기로 최대 50위까지 볼 수 있어요.">
        <FanTable rows={p.fans} gift={word.gift} unit={word.unit} caption={`${data.name} 후원 랭킹 (${p.label})`} />
      </Section>
    </>
  );
}

/* ───────── 방송 기록 ───────── */

function RecordTab({ data, word }: { data: ChannelDetail; word: Word }) {
  const [off, setOff] = useState(0);
  const m = data.records[off];
  const columns: DataColumn<BroadcastRecord>[] = [
    {
      key: "date",
      label: "날짜",
      width: 96,
      align: "left",
      render: (r) => (
        <span className={styles.cellMain}>
          <span>{r.date}</span>
          <span className={r.weekday === "토" || r.weekday === "일" ? styles.weekend : styles.cellSub}>{r.weekday}</span>
        </span>
      ),
    },
    {
      key: "title",
      label: "방송 제목",
      width: 300,
      align: "left",
      render: (r) => (
        <span className={styles.cellMain}>
          {r.live ? <LiveBadge /> : null}
          <span>{r.title}</span>
        </span>
      ),
    },
    { key: "cat", label: "카테고리", width: 140, align: "left", render: (r) => r.category },
    {
      key: "time",
      label: "방송 시간",
      width: 160,
      align: "left",
      render: (r) => (
        <>
          {r.time}
          <span className={styles.cellSub}>{fmtHm(r.minutes)}</span>
        </>
      ),
    },
    { key: "peak", label: "최고 시청자", width: 110, render: (r) => fmt(r.peakViewers) },
    { key: "gift", label: `${word.gift}(${word.unit})`, width: 130, render: (r) => <b className={rs.f_main}>{fmt(r.gifts)}</b> },
  ];
  return (
    <>
      <Toolbar>
        <MonthNav off={off} onOff={setOff} />
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>
      <Kpis items={m.summary} label={`${m.label} 방송 요약`} />
      <DataTable
        caption={`${data.name} ${m.label} 방송 기록`}
        columns={columns}
        rows={m.rows}
        rowKey={(r) => r.id}
        empty={<EmptyState title="이 달에는 방송 기록이 없어요" />}
      />
    </>
  );
}

/* ───────── 미션 (도전 + 대결) ───────── */

function MissionTab({ data }: { data: ChannelDetail }) {
  const [off, setOff] = useState(0);
  const [kind, setKind] = useState<(typeof MS_KIND)[number]["value"]>("all");
  const [result, setResult] = useState<(typeof MS_RESULT)[number]["value"]>("all");
  const [shown, setShown] = useState(MS_STEP);
  const months = data.missions ?? [];
  const m = months[off];
  if (!m) return null;
  const list = m.rows.filter((x) => (kind === "all" || x.kind === kind) && (result === "all" || x.status === result));
  const rows = list.slice(0, shown);
  const reset = () => setShown(MS_STEP);

  return (
    <>
      <Toolbar>
        <MonthNav
          off={off}
          onOff={(o) => {
            setOff(o);
            reset();
          }}
        />
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>
      <Kpis items={m.summary} label={`${m.label} 미션 요약`} />
      <FilterBar>
        <FilterGroup id="ms-kind-label" label="미션 종류">
          <Chips
            options={MS_KIND}
            value={kind}
            onChange={(v) => {
              setKind(v);
              reset();
            }}
          />
        </FilterGroup>
        <FilterGroup id="ms-result-label" label="결과">
          <Chips
            options={MS_RESULT}
            value={result}
            onChange={(v) => {
              setResult(v);
              reset();
            }}
          />
        </FilterGroup>
        <span className={styles.count}>{list.length}건</span>
      </FilterBar>
      {list.length ? (
        <div>
          <ul className={styles.missionList} aria-label={`${m.label} 미션 목록`}>
            {rows.map((x) => (
              <li key={x.id} className={styles.missionItem}>
                <StatusTag status={x.status}>{MS_LABEL[x.status]}</StatusTag>
                <div className={styles.missionMain}>
                  <NameLink href="/mission/m1">{x.name}</NameLink>
                  <div className={styles.missionMeta}>
                    <span>{x.kind === "battle" ? "대결 미션" : "도전 미션"}</span>
                    {x.opponent ? (
                      <span>
                        · vs <Link href="/streamer/s16">{x.opponent}</Link>
                      </span>
                    ) : null}
                    <span>· 참여 {fmt(x.participants)}명</span>
                    <span>· {x.date}</span>
                  </div>
                </div>
                <div className={styles.amount}>
                  <small>{x.status === "ok" ? "정산" : "모금"}</small>
                  <b>{fmt(x.gifts)}개</b>
                </div>
              </li>
            ))}
          </ul>
          {list.length > shown ? (
            <div className={rs.moreWrap}>
              <button type="button" className={rs.more} onClick={() => setShown((n) => n + MS_STEP)}>
                더보기<span className={rs.moreCount}>+{Math.min(MS_STEP, list.length - shown)}개</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <EmptyState title="조건에 맞는 미션이 없어요" />
      )}
    </>
  );
}
