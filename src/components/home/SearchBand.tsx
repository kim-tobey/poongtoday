"use client";

import { useRef, useState, type FormEvent } from "react";
import { FILE_BUILD, toFileHref } from "@/components/ui/AppLink";
import type { HomeData } from "@/data/home";
import styles from "./home.module.css";

/** 히어로: 검색 · 인기 검색어 (페이지 제목 h1 은 화면에 안 보이게) */
export default function SearchBand({ hero }: { hero: HomeData["hero"] }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  // 서버가 없으므로 검색은 /search?q= 로 이동만 한다 (폼 기본 GET 전송)
  const onSubmit = (e: FormEvent) => {
    if (!query.trim()) {
      e.preventDefault();
      input.current?.focus();
    }
  };

  return (
    <div className={styles.hero}>
      <div className={styles.heroInner}>
        {/* 보이는 제목 · 라벨 · 설명은 없앴다(사용자 요청). 화면 읽기 프로그램용 페이지 제목만 남긴다 */}
        <h1 className="sr-only">{hero.title}</h1>

        <form
          className={styles.searchBox}
          role="search"
          action={FILE_BUILD ? toFileHref("/search") : "/search"}
          method="get"
          onSubmit={onSubmit}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <line x1="15.4" y1="15.4" x2="20.5" y2="20.5" />
          </svg>
          <label className="sr-only" htmlFor="home-search">
            스트리머 · 후원자 검색
          </label>
          <input
            ref={input}
            id="home-search"
            name="q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="스트리머 · 후원자 이름으로 검색"
            autoComplete="off"
          />
          <button type="submit" className={styles.searchSubmit} aria-label="검색">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </button>
        </form>

        <div className={styles.hotSearch}>
          <span className={styles.hotLabel}>인기 검색어</span>
          {/* 모바일에서는 이 줄만 옆으로 밀어 보는 한 줄 (두 줄로 넘어가지 않게) */}
          <div className={styles.hotChips}>
            {hero.hotSearch.map((t) => (
              <button key={t} type="button" className={styles.hotChip} onClick={() => setQuery(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
