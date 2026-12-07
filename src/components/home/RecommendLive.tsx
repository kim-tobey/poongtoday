import LiveCarousel from "@/components/live/LiveCarousel";
import type { LiveItem } from "@/data/home";
import { SectionHead } from "./parts";
import styles from "./home.module.css";

/** 펀네이션 라이브 · SOOP 추천 라이브 캐러셀 두 묶음 */
export default function RecommendLive({ funnation, soop }: { funnation: LiveItem[]; soop: LiveItem[] }) {
  return (
    <>
      <section className={styles.section} aria-labelledby="funnation-title">
        <LiveCarousel
          items={funnation}
          label="펀네이션 라이브"
          more={{ href: "/live", label: "전체 보기" }}
          head={
            <SectionHead
              id="funnation-title"
              title="펀네이션 라이브"
              count={funnation.length}
              desc="지금 방송 중인 펀네이션 방송국 · 후원과 시청자를 한눈에"
              className={`${styles.sectionHeadFlush} ${styles.descPcOnly}`}
            />
          }
        />
      </section>

      <section className={styles.section} aria-labelledby="soop-live-title">
        <LiveCarousel
          items={soop}
          label="SOOP 추천 라이브"
          more={{ href: "/live", label: "전체 보기" }}
          head={
            <SectionHead
              id="soop-live-title"
              title="SOOP 추천 라이브"
              count={soop.length}
              className={styles.sectionHeadFlush}
            />
          }
        />
      </section>
    </>
  );
}
