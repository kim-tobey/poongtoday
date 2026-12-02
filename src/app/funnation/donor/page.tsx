import FunDonorRanking from "@/components/ranking/FunDonorRanking";
import { getFunDonorRanking } from "@/data/funnation";

export const metadata = { title: "큰손 랭킹" };

export default async function Page() {
  const data = await getFunDonorRanking();
  return <FunDonorRanking data={data} />;
}
