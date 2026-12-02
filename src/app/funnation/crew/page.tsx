import FunCrewRanking from "@/components/ranking/FunCrewRanking";
import { getCrewRanking } from "@/data/funnation";

export const metadata = { title: "크루 랭킹" };

export default async function Page() {
  const data = await getCrewRanking();
  return <FunCrewRanking data={data} />;
}
