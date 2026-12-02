import MissionRanking from "@/components/ranking/MissionRanking";
import { getMissionRanking } from "@/data/mission";

export const metadata = { title: "SOOP 미션 랭킹" };

export default async function SoopMissionPage() {
  const data = await getMissionRanking();
  return <MissionRanking data={data} />;
}
