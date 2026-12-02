import DonorRanking from "@/components/ranking/DonorRanking";
import PlatformNav from "@/components/ranking/PlatformNav";
import { getDonorRanking } from "@/data/donors";

export const metadata = { title: "유튜브 후원자 랭킹" };

export default async function Page() {
  const data = await getDonorRanking("youtube");
  return <DonorRanking data={data} nav={<PlatformNav platform="youtube" current="donor" />} />;
}
