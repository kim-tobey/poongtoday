"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { LiveItem } from "@/data/home";
import { useReducedMotion } from "@/lib/useReducedMotion";
import Link from "@/components/ui/AppLink";
import LiveCard from "./LiveCard";
import styles from "./live.module.css";

/** PC 한 화면 카드 수 — 첫 렌더의 페이지 표시용 (실제 값은 화면 폭으로 다시 계산) */
const PER_PAGE = 5;

function measure(el: HTMLElement) {
  const width = el.clientWidth;
  const first = el.firstElementChild;
  if (!width || !first) return null;
  const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
  const slide = first.getBoundingClientRect().width + gap;
  // 한 화면에 들어가는 카드 수 (PC 5 · 좁은 PC 4 · 태블릿 3 · 모바일 1)
  const per = Math.max(1, Math.round((width + gap) / slide));
  const step = per * slide;
  const total = Math.max(1, Math.ceil(el.children.length / per));
  const atEnd = el.scrollLeft >= el.scrollWidth - width - 2;
  const current = atEnd ? total - 1 : Math.min(total - 1, Math.round(el.scrollLeft / step));
  return { step, total, current };
}

/**
 * 가로로 넘기는 라이브 카드 묶음.
 * 이전 · 다음 버튼은 한 화면씩 넘기고, 모바일은 손가락으로 밀면 카드 단위로 멈춘다(scroll-snap).
 */
export default function LiveCarousel({
  items,
  label,
  head,
  note,
  more,
}: {
  items: LiveItem[];
  /** 캐러셀 이름 (버튼 · 영역 읽기용) */
  label: string;
  /** 제목 줄 — 오른쪽에 넘김 버튼이 붙는다 */
  head: ReactNode;
  note?: string;
  /** 넘김 버튼 오른쪽 파란 "전체 보기" 버튼 */
  more?: { href: string; label: string };
}) {
  const track = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const [pos, setPos] = useState({ current: 0, total: Math.max(1, Math.ceil(items.length / PER_PAGE)) });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const m = measure(el);
    if (!m) return;
    setPos((p) => (p.current === m.current && p.total === m.total ? p : { current: m.current, total: m.total }));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const go = (dir: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    const m = measure(el);
    if (!m) return;
    const target = Math.max(0, Math.min(m.total - 1, m.current + dir));
    el.scrollTo({ left: target * m.step, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className={styles.carousel} role="region" aria-roledescription="캐러셀" aria-label={label}>
      <div className={styles.carouselHead}>
        <div className={styles.carouselHeadMain}>{head}</div>
        <div className={styles.controls}>
          <span className={styles.pager} aria-live="polite">
            <span className="sr-only">페이지 </span>
            {pos.current + 1} / {pos.total}
          </span>
          <button
            type="button"
            className={styles.navButton}
            aria-label={`${label} 이전`}
            onClick={() => go(-1)}
            disabled={pos.current === 0}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 5 8 12 15 19" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.navButton}
            aria-label={`${label} 다음`}
            onClick={() => go(1)}
            disabled={pos.current >= pos.total - 1}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 5 16 12 9 19" />
            </svg>
          </button>
          {more ? (
            <Link href={more.href} className={styles.moreButton}>
              {more.label}
              {/* 모바일에서만 보이는 › (작은 글자 링크 모양일 때) */}
              <svg className={styles.moreArrow} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 5 16 12 9 19" />
              </svg>
            </Link>
          ) : null}
        </div>
      </div>
      {/* 영역에 초점이 가면 ← → 키로도 넘길 수 있다 (브라우저 기본 스크롤) */}
      <ul ref={track} className={styles.track} tabIndex={0} aria-label={`${label} 방송 목록`}>
        {items.map((item) => (
          <li key={item.id} className={styles.slide}>
            <LiveCard item={item} showPlatform={false} />
          </li>
        ))}
      </ul>
      {note ? <p className={styles.note}>{note}</p> : null}
    </div>
  );
}
