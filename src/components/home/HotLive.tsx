"use client";

import Link from "@/components/ui/AppLink";
import { useEffect, useMemo, useState, type AnimationEvent } from "react";
import { ChatIcon, UsersIcon } from "@/components/ui/StatIcons";
import { Avatar, TopicLabel } from "@/components/ui";
import type { HomeData, HotLive as HotItem } from "@/data/home";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { MiniTag, SectionHead } from "./parts";
import styles from "./home.module.css";

/** 1위 → 2위 → 3위 강조가 넘어가는 간격 */
const ROLL_MS = 2800;

const pad = (n: number) => String(n).padStart(2, "0");
const mmss = (s: number) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;

/** 기획서와 같은 식의 0~1 결정적 값 */
function hotRnd(a: number, b: number) {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** 10분 칸(slot)마다 후보 9개의 급증률을 다시 매겨 상위 3개 */
function topThree(items: HotItem[], slot: number) {
  return items
    .map((it, i) => ({ ...it, pct: Math.max(21, Math.round(it.base * (0.72 + 0.66 * hotRnd(slot % 100003, i + 1)))) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);
}

/**
 * HOT 라이브 랭킹 3 (기획서 내용 그대로) — 시청자나 채팅이 평소보다 급격히 늘어난 채널.
 * 후보 9개 중 10분마다 급증률 상위 3개를 다시 뽑고, 강조 칸 테두리를 파란 선이 2.8초에 한 바퀴 돌아 꽉 차면
 * 다음 칸(1위 → 2위 → 3위)으로 넘어간다. 선은 머리가 진하고 꼬리가 옅은 혜성 모양, 속도는 천천히 → 빠르게 → 천천히.
 * 마우스를 올리거나 포커스 · 일시정지 · 동작 줄이기면 강조 순환이 멈춘다.
 */
export default function HotLive({ hot }: { hot: HomeData["hot"] }) {
  const reduced = useReducedMotion();
  const [left, setLeft] = useState(hot.secondsLeft);
  /** 처음 화면 이후 지난 10분 칸 수 */
  const [slot, setSlot] = useState(0);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);

  const rows = useMemo(() => topThree(hot.items, slot), [hot.items, slot]);

  // 다음 갱신까지 카운트다운 — 0 이 되면 다음 10분 칸으로 넘어가 순위를 다시 뽑는다
  useEffect(() => {
    const t = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setSlot((s) => s + 1);
          setActive(0);
          return hot.cycleSeconds;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [hot.cycleSeconds]);

  // 강조 칸 테두리를 파란 선이 한 바퀴 돌아 꽉 채우면(animationend) 다음 칸으로 — 멈추면 선도 그 자리에서 멈춘다
  const paused = hovered || focused || stopped || reduced;
  // 선이 꽉 차면 다음 칸으로
  const onRingEnd = (e: AnimationEvent<SVGSVGElement>) => {
    if (e.animationName.includes("hotRingFill")) setActive((a) => (a + 1) % 3);
  };

  return (
    <section className={`${styles.card} ${styles.hotBox}`} aria-labelledby="hot-title">
      <SectionHead
        id="hot-title"
        title={
          <>
            라이브 랭킹 3
          </>
        }
        desc="지금 시청자나 채팅이 평소보다 급격히 늘어난 채널"
        tag={
          <MiniTag>
            다음 갱신까지
            {/* 라벨이 inline-flex 라 글자 사이 공백이 사라진다 → 앞 여백으로 띄운다 */}
            <span className={styles.hotTimer} role="timer">
              {mmss(left)}
            </span>
          </MiniTag>
        }
      />

      <ol
        className={styles.hotRows}
        aria-label="라이브 랭킹 3"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        {rows.map((r, i) => {
          const what = r.kind === "v" ? "시청자가" : "채팅이";
          return (
            <li key={r.name} className={styles.hotRow} data-active={i === active}>
              {i === active ? (
                <svg
                  key={`${slot}-${active}`}
                  className={styles.hotRing}
                  data-paused={paused}
                  style={{ ["--roll" as string]: `${ROLL_MS}ms` }}
                  aria-hidden="true"
                  onAnimationEnd={onRingEnd}
                >
                  {/* 지나온 선 (옅게) */}
                  <rect className={styles.hotRingLine} pathLength={100} rx="12" ry="12" />
                  {/* 혜성 꼬리 — 머리 쪽일수록 짧고 진한 조각을 겹친다 */}
                  {[28, 14, 5].map((len) => (
                    <rect
                      key={len}
                      className={styles.hotRingTail}
                      pathLength={100}
                      rx="12"
                      ry="12"
                      style={{ ["--len" as string]: len }}
                    />
                  ))}
                </svg>
              ) : null}
              <Link
                href="/streamer/s16"
                className={styles.hotRowLink}
                aria-label={`${r.name}, ${r.platform}, 평균보다 ${what} ${r.pct}% 늘었어요. 상세 보기`}
              >
                <Avatar src={r.avatar} alt="" size={40} live />
                <span className={styles.hotWho}>
                  <b>{r.name}</b>
                  <TopicLabel label={r.platform} />
                </span>
                <span className={styles.hotWhy}>
                  {r.kind === "v" ? <UsersIcon /> : <ChatIcon />}
                  <span>
                    평균보다 {what} <strong className={styles.hotPct}>{r.pct}%</strong> 늘었어요
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className={styles.hotFoot}>
        <button
          type="button"
          className={styles.hotPause}
          aria-pressed={stopped}
          aria-label={stopped ? "순위 자동 순환 다시 시작" : "순위 자동 순환 일시정지"}
          title={stopped ? "자동 순환 다시 시작" : "자동 순환 일시정지"}
          onClick={() => setStopped((v) => !v)}
        >
          {stopped ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5l11 7-11 7z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
              <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
            </svg>
          )}
        </button>
      </div>
    </section>
  );
}
