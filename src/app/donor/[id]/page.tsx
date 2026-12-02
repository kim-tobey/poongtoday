import DonorDetailView from "@/components/detail/DonorDetailView";
import { getDonorDetail } from "@/data/detail";
import { SAMPLE_PARAMS } from "@/lib/sitemap";

type Props = { params: Promise<{ id: string }> };

/** 정적 빌드(파일로 열기)에서 미리 만들 예시 주소 */
export function generateStaticParams() {
  return SAMPLE_PARAMS.donor.map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const d = await getDonorDetail(id);
  return { title: `${d.privacy === "private" ? "비공개 후원자" : d.name} · 후원자 상세` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const data = await getDonorDetail(id);
  return <DonorDetailView data={data} />;
}
