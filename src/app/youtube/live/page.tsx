import BroadcastRanking from "@/components/ranking/BroadcastRanking";
import PlatformNav from "@/components/ranking/PlatformNav";
import { getBroadcastRanking } from "@/data/broadcast";

export const metadata = { title: "유튜브 라이브 랭킹" };

export default async function Page() {
  const data = await getBroadcastRanking("youtube");
  return <BroadcastRanking data={data} nav={<PlatformNav platform="youtube" current="live" />} />;
}
