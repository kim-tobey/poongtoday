import ChannelRanking from "@/components/ranking/ChannelRanking";
import PlatformNav from "@/components/ranking/PlatformNav";
import { getChannelRanking } from "@/data/youtubeChannels";

export const metadata = { title: "유튜브 채널 랭킹" };

export default async function Page() {
  const data = await getChannelRanking();
  return <ChannelRanking data={data} nav={<PlatformNav platform="youtube" current="channel" />} />;
}
