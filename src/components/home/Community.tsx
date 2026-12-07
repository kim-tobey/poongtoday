import Image from "next/image";
import Link from "@/components/ui/AppLink";
import { fmt } from "@/lib/format";
import type { LatestPost, PopularPost } from "@/data/home";
import { postPathByTitle } from "@/data/community";
import { ChatIcon, ClockIcon } from "@/components/ui/StatIcons";
import { TopicLabel } from "@/components/ui";
import { SectionHead } from "./parts";
import styles from "./home.module.css";


/** 커뮤니티 최신글 · 인기글 (PC 2열) */
export default function Community({ latest, popular }: { latest: LatestPost[]; popular: PopularPost[] }) {
  return (
    <div className={styles.communityGrid}>
      <section className={`${styles.card} ${styles.postCard}`} aria-labelledby="latest-title">
        <SectionHead
          id="latest-title"
          title="커뮤니티 최신글"
          desc="방금 올라온 따끈한 이야기"
          more={{ href: "/community/live", label: "커뮤니티 가기" }}
          className={styles.postHead}
        />
        <ul className={styles.postList}>
          {latest.map((p) => (
            <li key={p.id}>
              <Link href={postPathByTitle(p.title)} className={styles.postRow}>
                <TopicLabel label={p.topic} />
                {/* 제목 바로 옆에 댓글 수 — 제목이 길면 제목만 말줄임 */}
                <span className={styles.postTitleWrap}>
                  <span className={styles.postTitle}>{p.title}</span>
                  <span className={`${styles.metaIcon} ${styles.postComments}`}>
                    <ChatIcon />
                    <span className="sr-only">댓글</span>
                    {p.comments}
                  </span>
                </span>
                <span className={styles.postMeta}>
                  <span className={styles.metaIcon}>
                    <ClockIcon />
                    {p.ago}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${styles.card} ${styles.postCard}`} aria-labelledby="popular-title">
        <SectionHead
          id="popular-title"
          title="커뮤니티 인기글"
          desc="오늘 함께 나누고 싶은 이야기"
          more={{ href: "/community/live", label: "전체 보기" }}
          className={styles.postHead}
        />
        <ol className={styles.postList}>
          {popular.map((p, i) => (
            <li key={p.id}>
              <Link href={postPathByTitle(p.title)} className={`${styles.postRow} ${styles.popularRow}`}>
                <span className={styles.popularRank} aria-label={`${i + 1}위`}>
                  {i + 1}
                </span>
                <span className={styles.popularMain}>
                  <span className={styles.popularTitleRow}>
                    <span className={styles.hotTag}>
                      <span aria-hidden="true">🔥</span>인기글
                    </span>
                    <span className={styles.postTitle}>{p.title}</span>
                  </span>
                  <span className={styles.postMeta}>
                    {/* 토픽은 최신글과 같은 라벨 모양 */}
                    <TopicLabel label={p.topic} />
                    <span className={styles.metaIcon}>
                      <ClockIcon />
                      {p.ago}
                    </span>
                    {/* 조회 수는 PC만 — 모바일은 정보 줄이 넘쳐 세 줄이 되므로 뺀다 */}
                    <span className={styles.viewsPcOnly}>조회 {fmt(p.views)}</span>
                    <span className={styles.metaIcon}>
                      <ChatIcon />
                      <span className="sr-only">댓글</span>
                      {p.comments}
                    </span>
                  </span>
                </span>
                {/* 오른쪽 1:1 썸네일 */}
                <Image src={p.thumb} alt="" width={52} height={52} className={styles.popularThumb} />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
