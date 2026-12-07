"use client";

import { useMemo, useState } from "react";
import { Avatar, LiveBadge, TopicLabel } from "@/components/ui";
import { EmptyState } from "@/components/ranking/RankingHead";
import { Kpis, Tag } from "@/components/ranking/parts";
import rs from "@/components/ranking/ranking.module.css";
import { Modal, useToast } from "@/components/member/feedback";
import f from "@/components/member/form.module.css";
import {
  broadcastDetail,
  fmtHm,
  type BroadcastRecord,
  type ChannelDetail,
} from "@/data/detail";
import { fmt } from "@/lib/format";
import SeriesChart from "./SeriesChart";
import { MonthNav, Toolbar } from "./parts";
import styles from "./detail.module.css";

type Word = { gift: string; unit: string; place: string; platform: string };

const PAGE = 10;

/** "19:30 ~ 02:10" + 길이 → "19:30 ~ 02:10(다음 날) · 6시간 40분" */
/** 방송 시간 "19:00 ~ 03:20(다음 날)" — 방송 길이는 따로 칸 */
function timeText(r: BroadcastRecord) {
  if (r.live) return r.time;
  const [s, e] = r.time.split("~").map((x) => x.trim());
  return `${s} ~ ${e}${e < s ? "(다음 날)" : ""}`;
}

/**
 * 방송 리스트 (기획서 18차) — 방송 건별 목록, 최신순, 10건씩 더보기.
 * 행: 날짜 / 제목 · 카테고리 · 시간 / 최고 시청자 / 후원 / (방송 중이면) 방송 보기.
 * 끝난 방송을 누르면 상세 창: 최고 · 평균 시청자, 방송 시간, 후원 합계, 시청자 추이, 후원 내역(닉네임 검색 · 10건씩 더보기).
 */
export default function BroadcastListTab({
  data,
  word,
}: {
  data: ChannelDetail;
  word: Word;
}) {
  const [off, setOff] = useState(0);
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<BroadcastRecord | null>(null);
  const { toast, toastNode } = useToast();
  const m = data.records[off];

  const changeMonth = (o: number) => {
    setOff(o);
    setShown(PAGE);
  };

  return (
    <>
      <Toolbar>
        <MonthNav off={off} onOff={changeMonth} />
        <span className={rs.caption}>{data.updatedAt}</span>
      </Toolbar>

      {m.rows.length ? (
        <>
          <ul
            className={styles.bcList}
            aria-label={`${data.name} ${m.label} 방송 리스트`}
          >
            {m.rows.slice(0, shown).map((r) => {
              const inner = (
                <>
                  <span className={styles.bcDate}>
                    <b>{r.date}</b>
                    <small
                      className={
                        r.weekday === "토" || r.weekday === "일"
                          ? styles.weekend
                          : undefined
                      }
                    >
                      {r.weekday}
                    </small>
                  </span>
                  <span className={styles.bcMain}>
                    <b>
                      {r.live ? <LiveBadge size="sm" /> : null}
                      <span>{r.title}</span>
                    </b>
                    {/* 카테고리는 따로(분류 라벨) · 방송 시간은 그 뒤 — 방송 길이는 오른쪽 칸 */}
                    <span className={styles.bcMeta}>
                      <TopicLabel label={r.category} />
                      <small>{timeText(r)}</small>
                    </span>
                  </span>
                  {/* 숫자 칸 묶음 — PC는 줄 안에 그대로(display: contents), 모바일은 제목 아래 3칸 한 줄 */}
                  <span className={styles.bcStats}>
                    <span className={styles.bcStat}>
                      <small>방송 길이</small>
                      <b>{fmtHm(r.minutes)}</b>
                    </span>
                    <span className={styles.bcStat}>
                      <small>최고 시청자</small>
                      <b>{fmt(r.peakViewers)}명</b>
                    </span>
                    <span className={`${styles.bcStat} ${styles.bcStatMain}`}>
                      <small>{word.gift}</small>
                      <b>
                        {fmt(r.gifts)}
                        {word.unit}
                      </b>
                    </span>
                  </span>
                </>
              );
              return (
                <li key={r.id}>
                  {r.live ? (
                    <div className={`${styles.bcItem} ${styles.bcLive}`}>
                      {inner}
                      <button
                        type="button"
                        className={styles.bcWatch}
                        onClick={() =>
                          toast(
                            `${word.platform}에서 라이브 방송이 새 탭으로 열려요 (예시)`,
                          )
                        }
                      >
                        방송 보기
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={styles.bcItem}
                      onClick={() => setOpen(r)}
                      aria-label={`${r.date} ${r.title} 방송 상세 보기`}
                    >
                      {inner}
                      <span className={styles.bcGo} aria-hidden="true">
                        ›
                      </span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {m.rows.length > shown ? (
            /* 더보기 — 랭킹 표 "더보기"와 같은 규격(목록 밖 가운데 파란 44 · 15 Bold + 작은 건수) */
            <div className={rs.moreWrap}>
              <button
                type="button"
                className={rs.more}
                onClick={() => setShown((n) => n + PAGE)}
              >
                더보기
                <span className={rs.moreCount}>
                  +{Math.min(PAGE, m.rows.length - shown)}건
                </span>
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState title="이 달에는 방송 기록이 없어요" />
      )}

      {open ? (
        <BroadcastModal
          data={data}
          word={word}
          rec={open}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {toastNode}
    </>
  );
}

function BroadcastModal({
  data,
  word,
  rec,
  onClose,
}: {
  data: ChannelDetail;
  word: Word;
  rec: BroadcastRecord;
  onClose: () => void;
}) {
  const d = useMemo(
    () =>
      broadcastDetail(data.id, rec, data.platform === "soop" ? 1900 : 40000),
    [data.id, data.platform, rec],
  );
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const query = q.trim().toLowerCase();
  const hits = query
    ? d.gifts.filter((g) => !g.private && g.name.toLowerCase().includes(query))
    : d.gifts;
  const list = query ? hits : hits.slice(0, shown);

  return (
    <Modal
      open
      title={rec.title}
      onClose={onClose}
      actions={
        <button
          type="button"
          className={`${f.btn} ${f.btnPrimary}`}
          onClick={onClose}
        >
          닫기
        </button>
      }
    >
      <p className={styles.bcSub}>
        {rec.category} · {d.span}
      </p>
      {/* 창이 좁아 요약 4칸은 2 × 2 로 */}
      <div className={styles.bcKpis}>
        <Kpis
          items={[
            { label: "최고 시청자", value: fmt(d.peak), unit: "명" },
            { label: "평균 시청자", value: fmt(d.avg), unit: "명" },
            { label: "방송 시간", value: fmtHm(rec.minutes) },
            {
              label: `${word.gift} 합계`,
              value: fmt(rec.gifts),
              unit: word.unit,
            },
          ]}
          label="방송 요약"
        />
      </div>

      <SeriesChart
        title="시청자 추이"
        series={[
          {
            name: "시청자",
            type: "line",
            values: d.viewers,
            on: true,
            color: "var(--ds-success)",
            unit: "명",
          },
        ]}
        xLabels={d.labels.filter(
          (_, i) => i % Math.max(1, Math.ceil(d.labels.length / 6)) === 0,
        )}
        slots={d.labels}
        label={`${rec.title} 시청자 추이`}
      />

      <h3 className={styles.bcH3}>
        후원 내역 <Tag>{d.gifts.length}건</Tag>
      </h3>
      <p className={styles.bcNote}>
        확정된 직접 후원이에요. 반영까지 지연이 있을 수 있어요.
      </p>
      <input
        className={`${f.input} ${styles.bcSearch}`}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="후원자 닉네임 검색"
        aria-label="후원자 닉네임 검색"
      />
      {list.length ? (
        <ul className={styles.bcGifts}>
          {list.map((g) => (
            <li key={g.id} className={styles.bcGift}>
              <span className={styles.bcGiftName}>
                {g.private ? (
                  <>
                    <Avatar alt="" size={32} />
                    <b>비공개 후원자</b>
                  </>
                ) : (
                  <>
                    <Avatar src={g.avatar} alt="" size={32} />
                    <b>{g.name}</b>
                  </>
                )}
              </span>
              <span className={styles.bcGiftAt}>{g.at}</span>
              <b className={styles.bcGiftAmt}>
                {fmt(g.amount)}
                {word.unit}
              </b>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.bcNote}>검색 결과가 없어요.</p>
      )}
      {!query && d.gifts.length > shown ? (
        <div className={rs.moreWrap}>
          <button
            type="button"
            className={rs.more}
            onClick={() => setShown((n) => n + PAGE)}
          >
            더보기
            <span className={rs.moreCount}>
              +{Math.min(PAGE, d.gifts.length - shown)}건
            </span>
          </button>
        </div>
      ) : null}
    </Modal>
  );
}
