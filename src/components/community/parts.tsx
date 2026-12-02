"use client";

import type { ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import { Icon } from "@/components/misc/parts";
import { postPath } from "@/data/community";
import { ALL_BOARDS, HEAD_LABEL, relTime, type BoardKey, type PinnedNotice, type Post } from "@/data/community";
import { fmt } from "@/lib/format";
import styles from "./community.module.css";

/**
 * 게시글 주소.
 * 개발 서버에서는 글마다 제 주소(/community/post/q2_5)로 간다.
 * 파일로 여는 빌드에는 예시 글(p1 · p2 · p3) 화면만 있으므로 그중 하나로 보낸다.
 */
export function postHref(id: string) {
  return postPath(id);
}

/** 게시판 바로가기 줄 (실시간 인기글 + 토픽 11개) — 주소 이동 */
export function BoardNav({ current }: { current?: BoardKey }) {
  return (
    <nav className={styles.boardNav} aria-label="게시판">
      {ALL_BOARDS.map((b) => {
        const on = b.key === current;
        return (
          <Link key={b.key} href={`/community/${b.key}`} className={on ? `${styles.boardChip} ${styles.boardChipOn}` : styles.boardChip} aria-current={on ? "page" : undefined}>
            {b.key === "live" ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 17l6-6 4 4 8-8" />
                <path d="M15 7h6v6" />
              </svg>
            ) : null}
            {b.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Level({ level }: { level: number }) {
  return <span className={styles.lv}>Lv.{level}</span>;
}

export function Author({ name, level }: { name: string; level: number }) {
  return (
    <span className={styles.author}>
      <Level level={level} />
      <span>{name}</span>
    </span>
  );
}

export function HotTag() {
  return <span className={styles.hotTag}>인기글</span>;
}

export function MediaMark({ media }: { media: Post["media"] }) {
  if (!media) return null;
  return (
    <span className={styles.mediaTag} aria-label={media === "video" ? "영상 첨부" : "이미지 첨부"}>
      {media === "video" ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M8 5.5v13l10-6.5z" />
        </svg>
      ) : (
        <Icon name="image" />
      )}
    </span>
  );
}

/** 짧은 글 한 줄 — 커뮤니티 홈 · 실시간 인기글 */
export function PostLine({ post, rank, showTopic = true }: { post: Post; rank?: number; showTopic?: boolean }) {
  return (
    <Link href={postHref(post.id)} className={styles.row} style={rank ? undefined : { gridTemplateColumns: "minmax(0, 1fr)" }}>
      {rank ? (
        <span className={rank <= 3 ? `${styles.rank} ${styles.rankTop}` : styles.rank} aria-label={`${rank}위`}>
          {rank}
        </span>
      ) : null}
      <span className={styles.rowMain}>
        <span className={styles.titleLine}>
          {showTopic ? <span className={styles.topicTag}>{post.topicLabel}</span> : null}
          {post.hot && !rank ? <HotTag /> : null}
          <span className={styles.postTitle}>{post.title}</span>
          <MediaMark media={post.media} />
          {post.comments ? <span className={styles.cmtCount}>[{post.comments}]</span> : null}
        </span>
        <span className={styles.metaLine}>
          <Author name={post.author} level={post.level} />
          <span aria-hidden="true">·</span>
          <span>{relTime(post.minutes)}</span>
          <span aria-hidden="true">·</span>
          <span>조회 {fmt(post.views)}</span>
          <span aria-hidden="true">·</span>
          <span>추천 {post.up}</span>
        </span>
      </span>
    </Link>
  );
}

/** 게시판 목록 머리줄 */
export function TableHead() {
  return (
    <li aria-hidden="true">
      <div className={`${styles.tr} ${styles.th}`}>
        <span className={styles.center}>말머리</span>
        <span>제목</span>
        <span className={styles.cMeta}>
          <span>작성자</span>
          <span className={styles.num}>시간</span>
          <span className={styles.num}>조회</span>
          <span className={styles.num}>추천</span>
        </span>
      </div>
    </li>
  );
}

/** 게시판 목록 한 줄: 말머리 · 제목[댓글] · 작성자 Lv · 시간 · 조회 · 추천 */
export function TableRow({ post, showTopic = false }: { post: Post; showTopic?: boolean }) {
  return (
    <li>
      <Link href={postHref(post.id)} className={styles.tr}>
        <span className={`${styles.center} ${styles.cHead}`}>
          <span className={styles.headTag}>{HEAD_LABEL[post.head]}</span>
        </span>
        <span className={styles.titleLine}>
          <span className={`${styles.headTag} ${styles.mOnly}`}>{HEAD_LABEL[post.head]}</span>
          {showTopic ? <span className={styles.topicTag}>{post.topicLabel}</span> : null}
          {post.hot ? <HotTag /> : null}
          <span className={styles.postTitle}>{post.title}</span>
          <MediaMark media={post.media} />
          {post.comments ? (
            <span className={styles.cmtCount}>
              [{post.comments}]<span className="sr-only">개 댓글</span>
            </span>
          ) : null}
        </span>
        <span className={styles.cMeta}>
          <Author name={post.author} level={post.level} />
          <span className={styles.num}>{relTime(post.minutes)}</span>
          <span className={styles.num}>
            <span className={styles.mLabel}>조회</span>
            {fmt(post.views)}
          </span>
          <span className={styles.num}>
            <span className={styles.mLabel}>추천</span>
            {post.up}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** 게시판 위 고정 공지 → 고객센터 공지사항 */
export function NoticeRow({ notice }: { notice: PinnedNotice }) {
  return (
    <li>
      <Link href="/support/notices" className={`${styles.tr} ${styles.pinRow}`}>
        <span className={`${styles.center} ${styles.cHead}`}>
          <span className={styles.pinTag}>공지</span>
        </span>
        <span className={styles.titleLine}>
          <span className={`${styles.pinTag} ${styles.mOnly}`}>공지</span>
          <span className={styles.postTitle}>{notice.title}</span>
        </span>
        <span className={styles.cMeta}>
          <Author name="운영팀" level={7} />
          <span className={styles.num}>{notice.date}</span>
          <span className={styles.num}>
            <span className={styles.mLabel}>조회</span>
            {fmt(notice.views)}
          </span>
          <span className={styles.num}>
            <span className={styles.mLabel}>추천</span>-
          </span>
        </span>
      </Link>
    </li>
  );
}

/** 페이지 번호 (화면 안 상태) */
export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className={styles.pager} aria-label="페이지">
      <button type="button" className={styles.page} onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="이전 페이지">
        ‹
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button key={p} type="button" className={p === page ? `${styles.page} ${styles.pageOn}` : styles.page} aria-current={p === page ? "page" : undefined} onClick={() => onPage(p)}>
          {p}
        </button>
      ))}
      <button type="button" className={styles.page} onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label="다음 페이지">
        ›
      </button>
    </nav>
  );
}

/** 카드 머리 (제목 + 더 보기) */
export function CardHead({ id, title, more }: { id: string; title: string; more?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <div className={styles.cardHead}>
      <h2 id={id} className="ds-h6">
        {title}
      </h2>
      {more ? (
        <Link href={more.href} className={styles.moreLink}>
          {more.label}
          <Icon name="chevron" />
        </Link>
      ) : null}
    </div>
  );
}
