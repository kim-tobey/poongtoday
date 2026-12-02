"use client";

import Link from "@/components/ui/AppLink";
import { Avatar, RankMark } from "@/components/ui";
import { fmt } from "@/lib/format";
import type { RankBoard, RankItem } from "@/data/home";
import { MoreArrow } from "./parts";
import styles from "./home.module.css";

function LockIcon() {
  return (
    <svg className={styles.lock} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function Name({ board, item }: { board: RankBoard; item: RankItem }) {
  if (item.private) {
    return (
      <span className={`${styles.rankName} ${styles.rankPrivate}`}>
        <LockIcon />
        비공개 후원자
      </span>
    );
  }
  const href = board.kind === "donor" ? "/donor/d1" : "/streamer/s16";
  return (
    <Link href={href} className={`${styles.rankName} ${styles.nameLink}`}>
      {item.name}
    </Link>
  );
}

function Row({ board, item, rank }: { board: RankBoard; item: RankItem; rank: number }) {
  return (
    <li className={styles.rankRow}>
      <RankMark rank={rank} />
      <Avatar src={item.avatar} alt="" size={40} live={item.live} rank={rank} />
      <div className={styles.rowMain}>
        <span className={styles.rankLabel}>{item.label}</span>
        <Name board={board} item={item} />
      </div>
      <span className={styles.rankValueWrap}>
        <span className={styles.rankValue}>
          {fmt(item.value)}
          <span className={styles.rankUnit}>{item.unit}</span>
        </span>
      </span>
    </li>
  );
}

/** 오늘의 랭킹 카드 한 장 (TOP 5 + 전체 랭킹 보기) */
export default function RankCard({ board }: { board: RankBoard }) {
  const titleId = `rank-${board.id}`;

  return (
    <section className={`${styles.card} ${styles.rankCard}`} aria-labelledby={titleId}>
      <div className={styles.rankHead}>
        <h3 id={titleId} className={styles.rankTitle}>
          {board.title}
        </h3>
      </div>
      <ol className={styles.rankList}>
        {board.items.map((item, i) => (
          <Row key={`${i}-${item.name}`} board={board} item={item} rank={i + 1} />
        ))}
      </ol>
      <Link href={board.href} className={styles.rankMore}>
        전체 랭킹 보기
        <MoreArrow />
      </Link>
    </section>
  );
}
