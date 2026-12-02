import BroadcastRanking from "@/components/ranking/BroadcastRanking";
import { getBroadcastRanking } from "@/data/broadcast";

export const metadata = { title: "SOOP 방송 랭킹" };

export default async function SoopBroadcastPage() {
  const data = await getBroadcastRanking("soop");
  return <BroadcastRanking data={data} />;
}
