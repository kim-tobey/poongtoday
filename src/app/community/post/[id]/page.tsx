import { notFound } from "next/navigation";
import PostView from "@/components/community/PostView";
import { Container } from "@/components/ui";
import { getPost, HOME_POST_IDS } from "@/data/community";
import { SAMPLE_PARAMS } from "@/lib/sitemap";

type Props = { params: Promise<{ id: string }> };

/** 정적 빌드(파일로 열기)에서 미리 만들 주소 — 예시 글 + 홈 최신글 · 인기글. 개발 서버에서는 다른 글 주소도 열린다 */
export function generateStaticParams() {
  return [...new Set([...SAMPLE_PARAMS.post, ...HOME_POST_IDS])].map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const data = await getPost(id);
  return { title: data ? `${data.post.title} · ${data.post.topicLabel} 게시판` : "게시글" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const data = await getPost(id);
  if (!data) notFound();
  return (
    <Container>
      <PostView key={id} data={data} />
    </Container>
  );
}
