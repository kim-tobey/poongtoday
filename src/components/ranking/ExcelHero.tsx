"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import Link from "@/components/ui/AppLink";
import NextImage from "next/image";
import { fmt } from "@/lib/format";
import type { ExcelHeroSlide } from "@/data/excel";
import { useReducedMotion } from "@/lib/useReducedMotion";
import styles from "./ranking.module.css";

/** 자동 전환 간격 */
const ROTATE_MS = 8000;

const thumbOf = (vid: string) => `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
/* enablejsapi — 소리 켜기/끄기를 플레이어에 postMessage 로 보낸다 (처음엔 늘 음소거로 자동 재생) */
const embedOf = (vid: string) =>
  `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&mute=1&playsinline=1&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&iv_load_policy=3&cc_load_policy=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`;

/**
 * 엑셀 랭킹 맨 위 영상 배너 — 엑셀 방송 영상 슬라이드 (8초마다 다음 영상)
 * - 썸네일을 깔고, 지금 보이는 슬라이드에만 음소거 자동 재생 iframe 을 올린다.
 * - 파일로 연 화면(file://)은 유튜브가 임베드를 거부하므로 썸네일만 (마운트 뒤 판단 → SSR 과 같은 첫 화면)
 * - 마우스를 올리거나 포커스가 안에 있거나, 탭이 안 보이거나, "동작 줄이기"면 멈춘다.
 * - 배너 전체는 펀네이션 라이브 링크, 소리 · 화살표 · 점은 링크 밖이라 눌러도 이동하지 않는다.
 * - 구성: 시청자 수(왼쪽 위) · 소리 버튼(오른쪽 위) · 점 · 화살표(아래)는 Kick 메인 추천 방송,
 *   프사 · 이름 · 제목은 SOOP 메인 배너처럼 받침 없이 왼쪽 짙은 칸 위에 (보러 가기 버튼 없음 — 배너 전체가 링크).
 * - 소리를 켜 두면 다음 영상이 열릴 때도 켠다 (새 플레이어는 음소거로 시작하므로 로드 뒤 다시 보냄).
 */
export default function ExcelHero({ slides, url }: { slides: ExcelHeroSlide[]; url: string }) {
  const n = slides.length;
  const reduced = useReducedMotion();
  const [cur, setCur] = useState(0);
  const [embed, setEmbed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [ready, setReady] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const frame = useRef<HTMLIFrameElement>(null);
  const timers = useRef<number[]>([]);

  const send = (func: "mute" | "unMute") =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    send(next ? "mute" : "unMute");
  };
  // 새 영상이 열렸을 때 소리를 켜 둔 상태면 다시 켠다 (플레이어 준비 시간을 몰라 몇 번 보냄)
  const onFrameLoad = (vid: string) => {
    setReady(vid);
    timers.current.forEach(clearTimeout);
    timers.current = muted ? [] : [300, 900, 1800].map((t) => window.setTimeout(() => send("unMute"), t));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    setEmbed(window.location.protocol !== "file:");
    const vis = () => setHidden(document.hidden);
    vis();
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  const paused = hovered || focused || hidden || reduced || n < 2;
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setCur((c) => (c + 1) % n), ROTATE_MS);
    return () => clearTimeout(t);
  }, [paused, cur, n]);

  // 다음 슬라이드 썸네일 · 프사 미리 받기
  useEffect(() => {
    if (n < 2) return;
    const next = slides[(cur + 1) % n];
    new Image().src = thumbOf(next.vid);
    new Image().src = next.avatar;
  }, [cur, n, slides]);

  if (!n) return null;
  const s = slides[cur];
  const go = (i: number) => setCur(((i % n) + n) % n);

  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };

  return (
    <section
      className={styles.hero}
      aria-label={`엑셀 방송 영상 배너 (영상 ${n}개 슬라이드)`}
      aria-roledescription="carousel"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      <div className={styles.heroMedia} aria-hidden="true">
        <div key={s.vid} className={styles.heroSlide}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 외부(유튜브) 썸네일이라 next/image 를 쓰지 않는다 */}
          <img className={styles.heroThumb} src={thumbOf(s.vid)} alt="" />
          {embed ? (
            <iframe
              ref={frame}
              className={`${styles.heroVideo} ${ready === s.vid ? styles.heroVideoReady : ""}`}
              src={embedOf(s.vid)}
              title={`${s.title} 영상 미리보기`}
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              aria-hidden="true"
              onLoad={() => onFrameLoad(s.vid)}
            />
          ) : null}
        </div>
      </div>

      <Link href={url} target="_blank" rel="noopener noreferrer" className={styles.heroHit}>
        {/* 왼쪽 위: 시청자 수 (Kick 처럼 점 + 숫자 알약) */}
        <span className={styles.heroViewers}>
          <span className={styles.heroViewersDot} aria-hidden="true" />
          <span className="sr-only">지금 시청자</span>
          {fmt(s.viewers)}
          <span className="sr-only">명</span>
        </span>
        {/* 왼쪽: 프사(그라데이션 고리) + 위 방송인 이름 · 제목 · 라벨 — SOOP 메인 배너처럼 받침 없이 배너 칸 위에 바로 */}
        <span className={styles.heroCard}>
          <span key={s.vid} className={styles.heroText} aria-live={paused ? "polite" : "off"}>
            <span className={styles.heroAvatar}>
              {/* eslint-disable-next-line @next/next/no-img-element -- 외부(SOOP) 프사라 next/image 를 쓰지 않는다 */}
              <img src={s.avatar} alt="" referrerPolicy="no-referrer" />
            </span>
            <span className={styles.heroWords}>
              <span className={styles.heroChannel}>
                <NextImage src="/images/platforms/soop.png" alt="SOOP" width={16} height={16} className={styles.heroPlat} />
                <span className={styles.heroNick}>{s.channel}</span>
              </span>
              <strong className={styles.heroTitle}>{s.title}</strong>
              {s.tags?.length ? (
                <span className={styles.heroTags}>
                  {s.tags.map((t) => (
                    <span key={t} className={styles.heroTag}>
                      {t}
                    </span>
                  ))}
                </span>
              ) : null}
            </span>
          </span>
        </span>
      </Link>

      {/* 오른쪽 위: 소리 켜기 / 끄기 (파일로 연 화면은 영상이 없어 두지 않음) */}
      {embed ? (
        <button type="button" className={styles.heroSound} onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? "소리 켜기" : "소리 끄기"} title={muted ? "소리 켜기" : "소리 끄기"}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" className={styles.heroSoundBody} />
            {muted ? <path d="M16 9.5l5 5m0-5l-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
          </svg>
        </button>
      ) : null}

      {n > 1 ? (
        <div className={styles.heroCtl} role="group" aria-label="영상 슬라이드 이동">
          <span className={styles.heroDots}>
            {slides.map((x, i) => (
              <button
                key={x.vid}
                type="button"
                className={i === cur ? `${styles.heroDot} ${styles.heroDotOn}` : styles.heroDot}
                onClick={() => go(i)}
                aria-label={`${i + 1}번째 영상`}
                aria-current={i === cur ? "true" : undefined}
              >
              </button>
            ))}
          </span>
          <span className={styles.heroArrows}>
            <button type="button" className={styles.heroArrow} onClick={() => go(cur - 1)} aria-label="이전 영상">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" className={styles.heroArrow} onClick={() => go(cur + 1)} aria-label="다음 영상">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </span>
        </div>
      ) : null}
    </section>
  );
}
