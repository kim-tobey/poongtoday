import Community from "@/components/home/Community";
import Dashboard from "@/components/home/Dashboard";
import GiftToasts from "@/components/home/GiftToasts";
import HotLive from "@/components/home/HotLive";
import RecommendLive from "@/components/home/RecommendLive";
import SearchBand from "@/components/home/SearchBand";
import TodayRanking from "@/components/home/TodayRanking";
import styles from "@/components/home/home.module.css";
import { Container } from "@/components/ui";
import { getHomeData } from "@/data/home";

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <div className={styles.home}>
      <SearchBand hero={data.hero} />
      <Container className={styles.body}>
        <Dashboard stats={data.stats} wind={data.wind} aside={<HotLive hot={data.hot} />} />
        <TodayRanking ranking={data.ranking} />
        <RecommendLive funnation={data.funnation} soop={data.soop} />
        <Community latest={data.latestPosts} popular={data.popularPosts} />
      </Container>
      <GiftToasts gifts={data.gifts} />
    </div>
  );
}
