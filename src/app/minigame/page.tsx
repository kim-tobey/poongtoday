import MinigameView from "@/components/minigame/MinigameView";
import { getMinigameData } from "@/data/minigame";

export const metadata = { title: "미니게임" };

export default async function Page() {
  const data = await getMinigameData();
  return <MinigameView data={data} />;
}
