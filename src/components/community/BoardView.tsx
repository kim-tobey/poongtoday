"use client";

import { useState } from "react";
import Link from "@/components/ui/AppLink";
import { Segmented } from "@/components/ui";
import { EmptyState, Icon } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import { COMMUNITY_RULES, type BoardData } from "@/data/community";
import { BoardNav, Pager, PostLine, TableHead, TableRow, NoticeRow } from "./parts";
import styles from "./community.module.css";

type Tab = "all" | "hot";

/** 게시판 — 전체 · 인기글 탭(화면 안 상태), 글 목록, 페이지 번호, 글쓰기 */
export default function BoardView({ data }: { data: BoardData }) {
  const { board } = data;
  const isLive = board.key === "live";
  const [tab, setTab] = useState<Tab>(isLive ? "hot" : "all");
  const [page, setPage] = useState(1);

  const list = tab === "hot" ? data.hot : data.all;
  const size = COMMUNITY_RULES.pageSize;
  const pages = Math.max(1, Math.ceil(list.length / size));
  const view = list.slice((page - 1) * size, page * size);
  const writeHref = isLive ? "/community/write" : `/community/write?board=${board.key}`;

  const goPage = (p: number) => {
    setPage(Math.min(pages, Math.max(1, p)));
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <BoardNav current={board.key} />
      <div className={styles.boardHead}>
        <div>
          <h1 className="ds-h5">{board.title}</h1>
          <p>{board.desc}</p>
        </div>
      </div>

      <div className={styles.toolbar}>
        {isLive ? (
          <p className={ms.note}>추천 · 댓글 · 조회 · 이미지/영상 첨부로 매긴 인기 점수 순 상위 {COMMUNITY_RULES.hotTop}개</p>
        ) : (
          <Segmented<Tab>
            label="게시글 보기"
            value={tab}
            onChange={(t) => {
              setTab(t);
              setPage(1);
            }}
            options={[
              { value: "all", label: `전체 ${data.all.length}` },
              { value: "hot", label: "인기글" },
            ]}
          />
        )}
        <Link href={writeHref} className={`${ms.btn} ${ms.btnPrimary}`}>
          <Icon name="pen" />
          글쓰기
        </Link>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<Icon name="doc" />} title={tab === "hot" ? "아직 인기글이 없어요" : "첫 글을 남겨 보세요"} desc="첫 글의 주인공이 되어 보세요.">
          <Link href={writeHref} className={`${ms.btn} ${ms.btnPrimary}`}>
            글쓰기
          </Link>
        </EmptyState>
      ) : isLive ? (
        <ol className={`${ms.card} ${styles.rows}`} style={{ paddingTop: 6, paddingBottom: 6 }}>
          {view.map((p, i) => (
            <li key={p.id}>
              <PostLine post={p} rank={(page - 1) * size + i + 1} />
            </li>
          ))}
        </ol>
      ) : (
        <ul className={styles.table} aria-label={`${board.title} ${tab === "hot" ? "인기글" : "전체 글"} 목록`}>
          <TableHead />
          {tab === "all" && page === 1 ? data.notices.map((n) => <NoticeRow key={n.id} notice={n} />) : null}
          {view.map((p) => (
            <TableRow key={p.id} post={p} />
          ))}
        </ul>
      )}

      <Pager page={page} pages={pages} onPage={goPage} />
    </>
  );
}
