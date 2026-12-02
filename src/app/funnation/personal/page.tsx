import FunPersonalRanking from "@/components/ranking/FunPersonalRanking";
import { getPersonalRanking } from "@/data/funnation";

export const metadata = { title: "개인방송 랭킹" };

export default async function Page() {
  const data = await getPersonalRanking();
  return <FunPersonalRanking data={data} />;
}
