import type { Metadata } from "next";
import LiveBrowser from "@/components/live/LiveBrowser";
import styles from "@/components/live/live.module.css";
import { Container } from "@/components/ui";
import { getLiveData } from "@/data/home";

export const metadata: Metadata = { title: "추천 라이브" };

export default function LivePage() {
  const { soop, funnation } = getLiveData();

  return (
    <Container>
      <header className={styles.pageHead}>
        <p className={styles.eyebrow}>DISCOVER LIVE</p>
        <h1 className={`${styles.pageTitle} ds-h5`}>추천 라이브</h1>
        <p className={styles.pageDesc}>좋아하는 방송을 발견하는 가장 쉬운 방법.</p>
        <p className={styles.pageMeta}>공개 방송 스냅샷 · 2026.10.20 · 17:26 기준</p>
      </header>
      <LiveBrowser soop={soop} funnation={funnation} />
    </Container>
  );
}
