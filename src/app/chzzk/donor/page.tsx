import DonorRanking from "@/components/ranking/DonorRanking";
import PlatformNav from "@/components/ranking/PlatformNav";
import { getDonorRanking } from "@/data/donors";

export const metadata = { title: "치지직 후원자 랭킹" };

export default async function Page() {
  const data = await getDonorRanking("chzzk");
  return <DonorRanking data={data} nav={<PlatformNav platform="chzzk" current="donor" />} />;
}
