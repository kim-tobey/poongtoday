import type { Metadata } from "next";
import PlatformNav from "@/components/ranking/PlatformNav";
import StatsView from "@/components/stats/StatsView";
import { getStatsData } from "@/data/stats";

export const metadata: Metadata = { title: "치지직 통계" };

export default async function Page() {
  const [today, yesterday] = await Promise.all([getStatsData("today", "chzzk"), getStatsData("yesterday", "chzzk")]);
  return <StatsView data={{ today, yesterday }} platform="chzzk" nav={<PlatformNav platform="chzzk" current="stats" />} />;
}
