import { notFound } from "next/navigation";
import MeView from "@/components/member/MeView";
import { getMemberData, isMeTab, ME_TABS } from "@/data/member";
import { SAMPLE_PARAMS } from "@/lib/sitemap";

type Props = { params: Promise<{ tab: string }> };

/** 정적 빌드(파일로 열기)에서 미리 만들 예시 주소 */
export function generateStaticParams() {
  return SAMPLE_PARAMS.me.map((tab) => ({ tab }));
}

export async function generateMetadata({ params }: Props) {
  const { tab } = await params;
  const label = ME_TABS.find((t) => t.key === tab)?.label ?? "내 정보";
  return { title: label === "내 정보" ? "내 정보" : `${label} · 내 정보` };
}

export default async function Page({ params }: Props) {
  const { tab } = await params;
  if (!isMeTab(tab)) notFound();
  const data = await getMemberData();
  return <MeView tab={tab} data={data} />;
}
