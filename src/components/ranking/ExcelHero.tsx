"use client";

import { useEffect, useState, type FocusEvent } from "react";
import Link from "@/components/ui/AppLink";
import { LiveBadge } from "@/components/ui";
import type { ExcelHeroSlide } from "@/data/excel";
import { useReducedMotion } from "@/lib/useReducedMotion";
import styles from "./ranking.module.css";

/** 자동 전환 간격 */
const ROTATE_MS = 8000;

const thumbOf = (vid: string) => `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
const embedOf = (vid: string) =>
  `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&mute=1&playsinline=1&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&iv_load_policy=3&cc_load_policy=0`;

/**
 * 엑셀 랭킹 맨 위 영상 배너 — 엑셀 방송 영상 슬라이드 (8초마다 다음 영상)
 * - 썸네일을 깔고, 지금 보이는 슬라이드에만 음소거 자동 재생 iframe 을 올린다.
 * - 파일로 연 화면(file://)은 유튜브가 임베드를 거부하므로 썸네일만 (마운트 뒤 판단 → SSR 과 같은 첫 화면)
 * - 마우스를 올리거나 포커스가 안에 있거나, 탭이 안 보이거나, "동작 줄이기"면 멈춘다.
 * - 배너 전체는 펀네이션 라이브 링크, 화살표 · 점은 링크 밖이라 눌러도 이동하지 않는다.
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

  // 다음 슬라이드 썸네일 미리 받기
  useEffect(() => {
    if (n < 2) return;
    const img = new Image();
    img.src = thumbOf(slides[(cur + 1) % n].vid);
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
              className={`${styles.heroVideo} ${ready === s.vid ? styles.heroVideoReady : ""}`}
              src={embedOf(s.vid)}
              title={`${s.title} 영상 미리보기`}
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              aria-hidden="true"
              onLoad={() => setReady(s.vid)}
            />
          ) : null}
        </div>
      </div>

      <Link href={url} target="_blank" rel="noopener noreferrer" className={styles.heroHit}>
        {/* 왼쪽 위는 LIVE 배지만 ("엑셀 방송" 글자는 아래 채널명과 겹쳐 뺌) */}
        <span className={styles.heroChip}>
          <LiveBadge />
        </span>
        <span key={s.vid} className={styles.heroText} aria-live={paused ? "polite" : "off"}>
          <strong className={styles.heroTitle}>{s.title}</strong>
          <span className={styles.heroChannel}>{s.channel}</span>
        </span>
        {/* 이동 표시 — 마우스를 올렸을 때만 오른쪽 위에 ↗ (글자는 화면 읽기용 · 툴팁) */}
        <span className={styles.heroGo} title="펀네이션 라이브에서 보기">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 16 16 8M9.5 8H16v6.5" />
          </svg>
          <span className="sr-only">펀네이션 라이브에서 보기 (새 탭)</span>
        </span>
      </Link>

      {n > 1 ? (
        <div className={styles.heroCtl} role="group" aria-label="영상 슬라이드 이동">
          <button type="button" className={styles.heroArrow} onClick={() => go(cur - 1)} aria-label="이전 영상">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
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
          <button type="button" className={styles.heroArrow} onClick={() => go(cur + 1)} aria-label="다음 영상">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      ) : null}
    </section>
  );
}
