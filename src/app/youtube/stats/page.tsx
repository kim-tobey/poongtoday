import type { Metadata } from "next";
import PlatformNav from "@/components/ranking/PlatformNav";
import StatsView from "@/components/stats/StatsView";
import { getStatsData } from "@/data/stats";

export const metadata: Metadata = { title: "유튜브 통계" };

export default async function Page() {
  const [today, yesterday] = await Promise.all([getStatsData("today", "youtube"), getStatsData("yesterday", "youtube")]);
  return <StatsView data={{ today, yesterday }} platform="youtube" nav={<PlatformNav platform="youtube" current="stats" />} />;
}
