import Link from "@/components/ui/AppLink";
import { Icon, PageHead } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import type { CommunityHome as HomeData } from "@/data/community";
import { BoardNav, CardHead, PostLine } from "./parts";
import styles from "./community.module.css";

/** 커뮤니티 홈 — 실시간 인기글 · 최신글 · 게시판 11개 바로가기 */
export default function CommunityHome({ data }: { data: HomeData }) {
  return (
    <>
      <PageHead
        eyebrow="COMMUNITY"
        title="커뮤니티"
        desc="모든 토픽에서 지금 많이 읽히는 글."
        actions={
          <Link href="/community/write" className={`${ms.btn} ${ms.btnPrimary}`}>
            <Icon name="pen" />
            글쓰기
          </Link>
        }
      />
      <BoardNav />

      <div className={styles.homeGrid}>
        <section className={ms.card} aria-labelledby="cm-hot">
          <CardHead id="cm-hot" title="실시간 인기글" more={{ href: "/community/live", label: "더 보기" }} />
          <ol className={styles.rows}>
            {data.hot.map((p, i) => (
              <li key={p.id}>
                <PostLine post={p} rank={i + 1} />
              </li>
            ))}
          </ol>
        </section>

        <section className={ms.card} aria-labelledby="cm-latest">
          <CardHead id="cm-latest" title="최신글" />
          <ul className={styles.rows}>
            {data.latest.map((p) => (
              <li key={p.id}>
                <PostLine post={p} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="cm-boards">
        <h2 id="cm-boards" className={`ds-h6 ${ms.sectionTitle}`} style={{ marginTop: 16 }}>
          게시판 <small>{data.boards.length}개</small>
        </h2>
        <ul className={styles.boards}>
          {data.boards.map(({ board, count, latest }) => (
            <li key={board.key}>
              <Link href={`/community/${board.key}`} className={styles.boardCard}>
                <span className={styles.boardCardTop}>
                  <b>{board.title}</b>
                  <small>글 {count}개</small>
                </span>
                <span className={styles.boardCardLatest}>{latest ? latest.title : board.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
