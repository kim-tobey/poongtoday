"use client";

import { useId, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "@/components/ui/AppLink";
import { LiveBadge, Segmented, TopicLabel } from "@/components/ui";
import {
  Chips,
  FilterBar,
  FilterGroup,
} from "@/components/ranking/CategoryFilter";
import { EmptyState, PeriodSelect } from "@/components/ranking/RankingHead";
import { Kpis, NameLink, Tag } from "@/components/ranking/parts";
import rs from "@/components/ranking/ranking.module.css";
import BroadcastListTab from "./BroadcastListTab";
import SeriesChart from "./SeriesChart";
import {
  fmtHm,
  type BroadcastRecord,
  type ChannelDetail,
  type GraphSeries,
  type RecordMonth,
  type StationMissionStatus,
} from "@/data/detail";
import { fmt } from "@/lib/format";
import {
  DataTable,
  ExtIcon,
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
  MetaLine,
  MetaValue,
  useDetailTabs,
  useViewPoint,
  type DataColumn,
} from "./parts";
import {
  ClockIcon,
  CrownIcon,
  HeartIcon,
  UsersIcon,
} from "@/components/ui/StatIcons";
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

const MS_LABEL: Record<StationMissionStatus, string> = {
  ok: "성공",
  fail: "실패",
  live: "진행 중",
};
const MS_STEP = 10;

/** 스트리머(SOOP 방송국) · 유튜브 채널 상세 — 기획서의 같은 화면(channel)을 플랫폼 글자만 바꿔 쓴다 */
/** 머리 메타 한 줄 — "@아이디 · 즐겨찾기 195,770명" (유튜브 · 치지직처럼 알약 없이 글자로, 숫자만 진하게) */
function HeadMeta({ handle, badges }: { handle: string; badges: string[] }) {
  const items: ReactNode[] = [`@${handle}`];
  for (const x of badges) {
    const m = /^(즐겨찾기|구독자) (.+)$/.exec(x);
    if (m) items.push(<>{m[1]} <MetaValue>{m[2]}</MetaValue>명</>);
    else if (!x.startsWith("후원") && x !== "파트너") items.push(x);
  }
  return <MetaLine items={items} />;
}

/** 이름 옆 라벨 — 파트너 · 후원 티어("후원 3티어 상위 5%" → 왕관 + "후원 상위 5%") */
function NameLabels({ badges }: { badges: string[] }) {
  return (
    <>
      {badges.map((x) => {
        if (x === "파트너") return <span key={x} className={styles.nameLabel}>파트너</span>;
        const m = /^후원 (\d티어) (.+)$/.exec(x);
        if (!m) return null;
        return (
          <span key={x} className={`${styles.nameLabel} ${styles.nameLabelTier}`} title={x}>
            <span className={styles.tagIcon}>
              <CrownIcon />
            </span>
            후원 {m[2]}
          </span>
        );
      })}
    </>
  );
}

export default function ChannelDetailView({ data }: { data: ChannelDetail }) {
  const soop = data.platform === "soop";
  const word = soop
    ? { gift: "별풍선", unit: "개", place: "방송국", platform: "SOOP" }
    : { gift: "후원", unit: "원", place: "채널", platform: "YouTube" };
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

  const [fav, setFav] = useState(false);
  const pointToast = useViewPoint();
  const favLabel = soop ? "즐겨찾기" : "구독";

  return (
    <DetailPage>
      <ProfileHeader
        avatar={{ src: data.avatar, live: data.live }}
        name={data.name}
        /* 플랫폼 표기 — 홈 HOT 라이브처럼 이름 바로 옆 (이름 → 플랫폼) */
        nameExtra={
          <>
            <TopicLabel label={soop ? "SOOP" : "YouTube"} />
            <NameLabels badges={data.badges} />
          </>
        }
        handle={<HeadMeta handle={data.handle} badges={data.badges} />}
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
              {fav ? `${favLabel} 중` : favLabel}
            </button>
            <a
              className={`${styles.actionBtn} ${styles.actionPrimary}`}
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {word.platform} {word.place}
              <ExtIcon />
            </a>
          </>
        }
      />

      <DetailTabs
        tabs={tabs}
        tab={t.tab}
        onTab={t.setTab}
        label={`${data.name} 상세 보기`}
      >
        {t.tab === "info" ? <InfoTab data={data} word={word} /> : null}
        {t.tab === "stat" ? <StatTab data={data} word={word} /> : null}
        {t.tab === "rec" ? <RecordTab data={data} word={word} /> : null}
        {t.tab === "blist" ? (
          <BroadcastListTab data={data} word={word} />
        ) : null}
        {t.tab === "mission" && data.missions ? (
          <MissionTab data={data} />
        ) : null}
      </DetailTabs>
      {pointToast}
    </DetailPage>
  );
}

type Word = { gift: string; unit: string; place: string; platform: string };

/* ───────── 지금 방송 카드 — 방송국 정보 탭 맨 위 (기획서) ─────────
   지표마다 칸 하나(시청자 · 오늘 후원 · 즐겨찾기 · 방송 시간), 순위는 값 아래 줄에
   "[플랫폼 아이콘 + 이름 알약] N위" 로. 방송 안 할 때는 최근 방송 값으로 */

/** 플랫폼별 순위 라벨 · 랭킹 주소 */
const PLAT: Record<
  ChannelDetail["platform"],
  { name: string; board: string }
> = {
  soop: {
    name: "SOOP",
    board: "SOOP 방송 랭킹",
  },
  youtube: {
    name: "YouTube",
    board: "유튜브 채널 랭킹",
  },
};

function NowCard({ data, word }: { data: ChannelDetail; word: Word }) {
  const b = data.broadcast;
  const plat = PLAT[data.platform];
  const [giftRank, viewerRank, favRank] = data.ranks;
  const favLabel = favRank?.label ?? "즐겨찾기";
  const favCount = data.info.find((x) => x.label === favLabel)?.value ?? "-";
  const lastDate = data.info[1]?.value ?? "-";
  const last = data.records.flatMap((m) => m.rows).find((r) => !r.live);

  const rankSub = (
    r: { label: string; rank: number } | undefined,
    basis: string,
  ) =>
    r ? (
      <span
        className={styles.rankLine}
        title={`${plat.board} — ${basis} 기준 ${fmt(r.rank)}위`}
      >
        {/* 커뮤니티 분류 라벨과 같은 알약(높이 18) 안에 앱 아이콘 12 + 플랫폼 이름 */}
        <TopicLabel label={plat.name} />
        <span>
          <b>{fmt(r.rank)}</b>위
        </span>
      </span>
    ) : (
      "-"
    );

  const cells: Cell[] = [
    data.live
      ? {
          label: "시청자",
          value: fmt(b.viewers),
          unit: "명",
          icon: <UsersIcon />,
          sub: rankSub(viewerRank, "지금 시청자"),
        }
      : {
          label: "최근 최고 시청자",
          value: last ? fmt(last.peakViewers) : "-",
          unit: last ? "명" : "",
          icon: <UsersIcon />,
          sub: rankSub(viewerRank, "시청자"),
        },
    {
      label: `오늘 ${word.gift}`,
      value: fmt(b.todayGifts),
      unit: word.unit,
      icon:
        word.gift === "별풍선" ? (
          <Image
            src="/images/ic-stat-today.png"
            alt=""
            width={16}
            height={16}
          />
        ) : null,
      sub: rankSub(giftRank, `오늘 ${word.gift}`),
    },
    {
      label: favLabel,
      value: favCount,
      unit: "",
      icon: <HeartIcon />,
      sub: rankSub(favRank, `누적 ${favLabel}`),
    },
    data.live
      ? {
          label: "방송 시간",
          value: fmtHm(b.elapsed),
          unit: "",
          icon: <ClockIcon />,
          sub: `${b.start} 시작`,
        }
      : {
          label: "최근 방송",
          value: lastDate,
          unit: "",
          icon: <ClockIcon />,
          sub: last ? last.time : "-",
        },
  ];

  return (
    <section
      className={`${styles.liveCard} ${data.live ? "" : styles.liveCardOff}`}
      aria-label={data.live ? "지금 방송" : "최근 방송"}
    >
      {data.live ? (
        <a
          className={styles.liveThumb}
          href={data.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${b.title} — ${word.platform}에서 보기 (새 창)`}
        >
          <Image
            src={b.thumb}
            alt=""
            fill
            sizes="(max-width: 767px) 100vw, 320px"
          />
          <span className={styles.livePlay} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
            </svg>
          </span>
          <LiveBadge className={styles.liveThumbBadge} />
          <span className={styles.liveThumbViewers}>
            <span className={styles.liveThumbIcon}>
              <UsersIcon />
            </span>
            {fmt(b.viewers)}명
          </span>
        </a>
      ) : null}
      <div className={styles.liveInfo}>
        {data.live ? (
          <>
            <div className={styles.liveHead}>
              <LiveBadge />
              <Tag>{b.category}</Tag>
            </div>
            <h2 className={styles.liveTitle} title={b.title}>
              {b.title}
            </h2>
          </>
        ) : (
          <p className={styles.offLine}>
            <span className={styles.offDot}>OFF</span>
            <span>현재 방송 중이 아니에요.</span>
          </p>
        )}
        <dl
          className={styles.liveStats}
          aria-label={
            data.live ? "지금 방송 지표와 순위" : "최근 방송 지표와 순위"
          }
        >
          {cells.map((x) => (
            <div key={x.label} className={styles.fact}>
              <dt>
                {x.icon ? (
                  <span className={styles.factIcon}>{x.icon}</span>
                ) : null}
                {x.label}
              </dt>
              <dd>
                {x.value}
                {x.unit ? <small>{x.unit}</small> : null}
              </dd>
              <dd className={styles.factSub}>{x.sub}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

type Cell = {
  label: string;
  value: string;
  unit: string;
  icon?: ReactNode;
  sub: ReactNode;
};

/** 방송국 통계 요약 칸 아이콘 — 지금 방송 칸과 같은 규칙 */
const STAT_ICON: Record<string, ReactNode> = {
  별풍선: <Image src="/images/ic-stat-cum.png" alt="" width={16} height={15} />,
  시급: <ClockIcon />,
  "방송 시간": <ClockIcon />,
  "최고 시청자": <UsersIcon />,
};

/* ───────── 방송국 정보 + 팬 랭킹 ───────── */

function InfoTab({ data, word }: { data: ChannelDetail; word: Word }) {
  const [mode, setMode] = useState<"live" | "month">("live");
  const [off, setOff] = useState(0);
  const fans = mode === "live" ? data.fans.live : data.fans.months[off];
  return (
    <>
      <NowCard data={data} word={word} />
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
              <PeriodSelect
                options={FAN_MODES}
                value={mode}
                onChange={setMode}
              />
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
          <FanTable
            rows={fans}
            gift={word.gift}
            unit={word.unit}
            caption={`${data.name} 팬 랭킹 (${mode === "live" ? "실시간" : "월별"})`}
          />
        </Section>
      </div>
    </>
  );
}

/* ───────── 방송국 통계 ───────── */

const STAT_MODES = [
  { value: "month", label: "월별" },
  { value: "range", label: "기간별" },
] as const;

function StatTab({ data, word }: { data: ChannelDetail; word: Word }) {
  const [mode, setMode] =
    useState<(typeof STAT_MODES)[number]["value"]>("month");
  const [off, setOff] = useState(0);
  const [key, setKey] = useState(data.stats[2]?.key ?? data.stats[0].key);
  const p =
    mode === "month"
      ? (data.statMonths[off] ?? data.statMonths[0])
      : (data.stats.find((s) => s.key === key) ?? data.stats[0]);
  const g = p.graphs;
  const [metricKey, setMetricKey] = useState(g.metrics[0].key);
  const metric = g.metrics.find((m) => m.key === metricKey) ?? g.metrics[0];
  const metricTitle = `${g.metrics.map((m) => m.label).join(" · ")} 그래프`;
  return (
    <>
      <Toolbar>
        <ToolbarGroup>
          <PeriodSelect options={STAT_MODES} value={mode} onChange={setMode} />
          {mode === "month" ? (
            <MonthNav off={off} onOff={setOff} />
          ) : (
            <PeriodSelect
              options={data.stats.map((s) => ({
                value: s.key,
                label: s.label,
              }))}
              value={key}
              onChange={setKey}
            />
          )}
        </ToolbarGroup>
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>
      <Kpis
        items={p.summary.map((k) => ({ ...k, icon: STAT_ICON[k.label] }))}
        label={`${p.label} 요약`}
      />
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
      <Section
        title="후원 랭킹"
        tag={p.label}
        card={false}
        note="이 기간에 가장 많은 후원을 한 사람 순이에요. 10위까지 보여 주고 더보기로 최대 50위까지 볼 수 있어요."
      >
        <FanTable
          rows={p.fans}
          gift={word.gift}
          unit={word.unit}
          caption={`${data.name} 후원 랭킹 (${p.label})`}
        />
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
      // 날짜는 글자 칸 규격(500 13) — 이름 · 제목 굵기(600 14)를 쓰면 다른 표 날짜 칸과 달랐다
      render: (r) => (
        <>
          {r.date}
          <span
            className={`${styles.cellWd} ${r.weekday === "토" || r.weekday === "일" ? styles.weekend : ""}`}
          >
            {r.weekday}
          </span>
        </>
      ),
    },
    {
      key: "title",
      label: "방송 제목",
      width: 300,
      align: "left",
      render: (r) => (
        <span className={styles.cellMain}>
          {r.live ? <LiveBadge size="sm" /> : null}
          <span>{r.title}</span>
        </span>
      ),
    },
    {
      key: "cat",
      label: "카테고리",
      width: 140,
      align: "left",
      render: (r) => r.category,
    },
    {
      // 방송 시간 · 방송 길이는 칸을 나눈다(TwitchTracker · SullyGnome 방송 기록 표) — 한 칸에 "· 길이"로 이으면 구분이 안 됐다
      key: "time",
      label: "방송 시간",
      width: 140,
      align: "left",
      font: "mono",
      render: (r) =>
        r.live ? (
          <>
            {r.time.split("~")[0].trim()} ~ <span className={styles.cellLive}>방송 중</span>
          </>
        ) : (
          r.time
        ),
    },
    {
      key: "len",
      label: "방송 길이",
      width: 110,
      render: (r) => fmtHm(r.minutes),
    },
    {
      key: "peak",
      label: "최고 시청자",
      width: 110,
      render: (r) => fmt(r.peakViewers),
    },
    {
      key: "gift",
      label: `${word.gift}(${word.unit})`,
      width: 130,
      font: "main",
      render: (r) => fmt(r.gifts),
    },
  ];
  return (
    <>
      <Toolbar>
        <MonthNav off={off} onOff={setOff} />
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>
      <Kpis items={m.summary} label={`${m.label} 방송 요약`} />
      <Heatmap month={m} name={data.name} />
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

/** 한 달 방송 시간표 — 세로 날짜 · 가로 2시 ~ 다음 날 1시. 칸 색: 방송(45분 이상) · 일부 · 방송 안 함 */
const HEAT_HOURS = Array.from({ length: 24 }, (_, i) => (i + 2) % 24);

/** 시간 칸 → 이어진 막대 조각. 같은 색이 이어지면 한 조각, 방송이 이어지는 동안은 틈 없이 붙고 앞 · 끝만 둥글게 */
function heatRuns(cells: number[]) {
  const out: { from: number; to: number; on: boolean; s: boolean; e: boolean }[] = [];
  cells.forEach((v, i) => {
    if (v <= 0) return;
    const on = v >= 0.75;
    const last = out[out.length - 1];
    if (last && last.to === i && last.on === on) last.to = i + 1;
    else out.push({ from: i, to: i + 1, on, s: !(last && last.to === i), e: true });
  });
  out.forEach((g, k) => {
    const next = out[k + 1];
    g.e = !(next && next.from === g.to);
  });
  return out;
}

/** 이어진 방송 한 덩어리의 시각 글자 — 첫 "방송" 칸부터 끝까지. 4시간 이상이면 "19:00 ~ 23:00", 2시간 이상이면 "19:00", 더 짧으면 글자 없음. 전날에서 이어진 새벽 줄은 "~ 04:00" */
function heatLabels(runs: ReturnType<typeof heatRuns>) {
  const out: { from: number; to: number; text: string }[] = [];
  let i = 0;
  while (i < runs.length) {
    let j = i;
    while (!runs[j].e) j++;
    const block = runs.slice(i, j + 1);
    const first = block.find((g) => g.on);
    if (first) {
      const to = runs[j].to;
      const hm = (k: number) => `${String(HEAT_HOURS[k % 24]).padStart(2, "0")}:00`;
      const len = to - first.from;
      // 맨 앞(2시)에서 시작하는 줄은 전날 밤 방송이 이어진 것 — 시작 시각 대신 끝 시각 "~ 04:00"
      const text =
        first.from === 0
          ? len >= 2
            ? `~ ${hm(to)}`
            : ""
          : len >= 4
            ? `${hm(first.from)} ~ ${hm(to)}`
            : len >= 2
              ? hm(first.from)
              : "";
      if (text) out.push({ from: first.from, to, text });
    }
    i = j + 1;
  }
  return out;
}

function Heatmap({ month, name }: { month: RecordMonth; name: string }) {
  return (
    <Section
      title="방송 시간표"
      tag={month.label}
      note="세로 1일 ~ 말일 · 가로 2시 ~ 다음 날 1시 (새벽 방송은 다음 날 줄에 이어져요)"
      right={
        <ul className={styles.heatLegend} aria-label="칸 색 안내">
          <li>
            <i className={styles.heatOn} />
            방송
          </li>
          <li>
            <i className={styles.heatPart} />
            일부
          </li>
          <li>
            <i />
            방송 안 함
          </li>
        </ul>
      }
    >
      <div className={styles.heatScroll}>
        <div
          className={styles.heat}
          role="img"
          aria-label={`${name} ${month.label} 방송 시간표`}
        >
          {/* 시간 눈금 — 3시간마다, 트랙과 같은 폭 위에 놓는다 */}
          <div className={styles.heatAxis}>
            <span />
            <div className={styles.heatAxisTrack}>
              {HEAT_HOURS.map((h, i) =>
                i % 3 === 0 ? (
                  <span
                    key={i}
                    className={styles.heatHour}
                    style={{ left: `${(i / 24) * 100}%` }}
                  >
                    {h}시
                  </span>
                ) : null,
              )}
            </div>
          </div>
          {month.heat.map((row) => (
            <div key={row.day} className={styles.heatRow}>
              <span
                className={`${styles.heatDay} ${row.wd === "토" || row.wd === "일" ? styles.weekend : ""}`}
              >
                {row.day}일 <small>{row.wd}</small>
              </span>
              <div className={styles.heatTrack}>
                {heatRuns(row.cells).map((g) => (
                  <span
                    key={g.from}
                    className={`${styles.heatBar} ${g.on ? styles.heatOn : styles.heatPart} ${g.s ? styles.heatS : ""} ${g.e ? styles.heatE : ""}`}
                    style={{
                      left: `${(g.from / 24) * 100}%`,
                      width: `${((g.to - g.from) / 24) * 100}%`,
                    }}
                    title={`${row.day}일 ${HEAT_HOURS[g.from]}시 ~ ${HEAT_HOURS[g.to % 24]}시 · ${g.on ? "방송" : "일부"}`}
                  />
                ))}
                {heatLabels(heatRuns(row.cells)).map((l) => (
                  <span
                    key={`t${l.from}`}
                    className={styles.heatTime}
                    style={{
                      left: `${(l.from / 24) * 100}%`,
                      width: `${((l.to - l.from) / 24) * 100}%`,
                    }}
                    aria-hidden="true"
                  >
                    {l.text}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ───────── 미션 (도전 + 대결) ───────── */

/** 최근 6개월 미션 추이 — 도전 · 대결 수(막대) + 성공 수(선) */
/** 성공률 칸 — 성공 · 실패 · 진행 중 원 그래프(도넛) + 색 점 범례 */
function RateBar({ rows }: { rows: { status: StationMissionStatus }[] }) {
  const n = (st: StationMissionStatus) => rows.filter((x) => x.status === st).length;
  const uid = useId().replace(/:/g, "");
  // 미션 추이 막대처럼 위(밝음) → 아래(진함) 그라데이션
  const parts = [
    { key: "ok", label: "성공", v: n("ok"), cls: styles.rateOk, top: "var(--soop-bar-top)", bottom: "var(--soop-bar-bottom)" },
    { key: "fail", label: "실패", v: n("fail"), cls: styles.rateFail, top: "var(--rate-fail-top)", bottom: "var(--rate-fail-bottom)" },
    { key: "live", label: "진행 중", v: n("live"), cls: styles.rateLive, top: "var(--rate-live-top)", bottom: "var(--rate-live-bottom)" },
  ];
  const total = parts.reduce((a, p) => a + p.v, 0);
  // 둘레 100 으로 맞춘 원 — 조각 사이 2 를 비우고(끝은 곧게) 12시부터 시계 방향
  const R = 15.915;
  const shown = parts.filter((p) => p.v > 0);
  const gap = shown.length > 1 ? 2 : 0;
  let at = 0;
  const arcs = shown.map((p) => {
    const len = (p.v / Math.max(1, total)) * 100;
    const arc = { ...p, dash: `${Math.max(0.5, len - gap)} ${100 - Math.max(0.5, len - gap)}`, offset: 25 - at };
    at += len;
    return arc;
  });
  return (
    <span className={styles.rate}>
      <svg className={styles.donut} viewBox="0 0 40 40" role="img" aria-label={parts.map((p) => `${p.label} ${p.v}`).join(" ")}>
        <defs>
          {parts.map((p) => (
            <linearGradient key={p.key} id={`${uid}${p.key}`} x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: p.top }} />
              <stop offset="100%" style={{ stopColor: p.bottom }} />
            </linearGradient>
          ))}
        </defs>
        <circle cx="20" cy="20" r={R} className={styles.donutTrack} />
        {arcs.map((a) => (
          <circle
            key={a.key}
            cx="20"
            cy="20"
            r={R}
            className={styles.donutArc}
            stroke={`url(#${uid}${a.key})`}
            strokeDasharray={a.dash}
            strokeDashoffset={a.offset}
          />
        ))}
      </svg>
      <span className={styles.rateLegend}>
        {parts.map((p) => (
          <span key={p.key} className={styles.rateItem}>
            <i className={p.cls} aria-hidden="true" />
            {p.label}
            <b>{p.v}</b>
          </span>
        ))}
      </span>
    </span>
  );
}

function MissionTrend({
  months,
  name,
}: {
  months: NonNullable<ChannelDetail["missions"]>;
  name: string;
}) {
  const list = [...months].reverse();
  const count = (f: (x: (typeof list)[number]["rows"][number]) => boolean) =>
    list.map((mo) => mo.rows.filter(f).length);
  const series: GraphSeries[] = [
    {
      name: "도전",
      type: "bar",
      values: count((x) => x.kind === "challenge"),
      on: true,
      color: "var(--soop-bar-top)",
      color2: "var(--soop-bar-bottom)",
      unit: "개",
    },
    {
      name: "대결",
      type: "bar",
      values: count((x) => x.kind === "battle"),
      on: true,
      color: "var(--chart-battle-top)",
      color2: "var(--chart-battle-bottom)",
      unit: "개",
    },
    {
      name: "성공",
      type: "line",
      values: count((x) => x.status === "ok"),
      on: true,
      color: "var(--ds-success)",
      unit: "개",
    },
  ];
  return (
    <SeriesChart
      title={`최근 ${list.length}개월 미션 추이`}
      series={series}
      xLabels={list.map((mo) => mo.short)}
      slots={list.map((mo) => mo.label)}
      label={`${name} 최근 ${list.length}개월 미션 추이`}
    />
  );
}

function MissionTab({ data }: { data: ChannelDetail }) {
  const [off, setOff] = useState(0);
  const [kind, setKind] = useState<(typeof MS_KIND)[number]["value"]>("all");
  const [result, setResult] =
    useState<(typeof MS_RESULT)[number]["value"]>("all");
  const [shown, setShown] = useState(MS_STEP);
  const months = data.missions ?? [];
  const m = months[off];
  if (!m) return null;
  const list = m.rows.filter(
    (x) =>
      (kind === "all" || x.kind === kind) &&
      (result === "all" || x.status === result),
  );
  // 결과 칩마다 건수 — 지금 미션 종류 안에서 센다
  const byKind = m.rows.filter((x) => kind === "all" || x.kind === kind);
  const resultCounts = {
    all: byKind.length,
    ok: byKind.filter((x) => x.status === "ok").length,
    fail: byKind.filter((x) => x.status === "fail").length,
    live: byKind.filter((x) => x.status === "live").length,
  };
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
      <Kpis
        items={m.summary.map((k) =>
          k.label === "성공률" ? { ...k, sub: <RateBar rows={m.rows} /> } : k,
        )}
        label={`${m.label} 미션 요약`}
      />
      <MissionTrend months={months} name={data.name} />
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
            counts={resultCounts}
            value={result}
            onChange={(v) => {
              setResult(v);
              reset();
            }}
          />
        </FilterGroup>
      </FilterBar>
      {list.length ? (
        <div>
          <ul
            className={styles.missionList}
            aria-label={`${m.label} 미션 목록`}
          >
            {rows.map((x) => (
              <li key={x.id} className={styles.missionItem}>
                <StatusTag status={x.status}>{MS_LABEL[x.status]}</StatusTag>
                <div className={styles.missionMain}>
                  <NameLink href="/mission/m1">{x.name}</NameLink>
                  <div className={styles.missionMeta}>
                    <span>
                      {x.kind === "battle" ? "대결 미션" : "도전 미션"}
                    </span>
                    {x.opponent ? (
                      <span>
                        · vs <Link href="/streamer/s16">{x.opponent}</Link>
                      </span>
                    ) : null}
                    <span>· 참여 {fmt(x.participants)}명</span>
                    <span>· {x.date}</span>
                  </div>
                </div>
                {/* 한 줄: 정산/모금 라벨 · 별풍선 아이콘 · 개수 */}
                <div className={`${styles.amount} ${styles.amountRow}`}>
                  <small>{x.status === "ok" ? "정산" : "모금"}</small>
                  <Image className={styles.amountIcon} src="/images/ic-star-balloon.png" alt="" width={16} height={16} />
                  <b>{fmt(x.gifts)}개</b>
                </div>
              </li>
            ))}
          </ul>
          {list.length > shown ? (
            <div className={rs.moreWrap}>
              <button
                type="button"
                className={rs.more}
                onClick={() => setShown((n) => n + MS_STEP)}
              >
                더보기
                <span className={rs.moreCount}>
                  +{Math.min(MS_STEP, list.length - shown)}개
                </span>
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
