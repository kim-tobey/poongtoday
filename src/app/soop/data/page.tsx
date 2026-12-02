import type { Metadata } from "next";
import StatsView from "@/components/stats/StatsView";
import { getStatsData } from "@/data/stats";

export const metadata: Metadata = { title: "SOOP 통계" };

export default async function StatsPage() {
  const [today, yesterday] = await Promise.all([getStatsData("today"), getStatsData("yesterday")]);
  return <StatsView data={{ today, yesterday }} />;
}
