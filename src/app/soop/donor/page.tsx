import DonorRanking from "@/components/ranking/DonorRanking";
import { getDonorRanking } from "@/data/donors";

export const metadata = { title: "SOOP 큰손 랭킹" };

export default async function SoopDonorsPage() {
  const data = await getDonorRanking("soop");
  return <DonorRanking data={data} />;
}
