import ChannelDetailView from "@/components/detail/ChannelDetailView";
import { getChannelDetail } from "@/data/detail";
import { SAMPLE_PARAMS } from "@/lib/sitemap";

type Props = { params: Promise<{ id: string }> };

/** 정적 빌드(파일로 열기)에서 미리 만들 예시 주소 */
export function generateStaticParams() {
  return SAMPLE_PARAMS.ch.map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const d = await getChannelDetail(id, "youtube");
  return { title: `${d.name} · 유튜브 채널 상세` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const data = await getChannelDetail(id, "youtube");
  return <ChannelDetailView data={data} />;
}
