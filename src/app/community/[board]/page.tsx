import { notFound } from "next/navigation";
import BoardView from "@/components/community/BoardView";
import { Container } from "@/components/ui";
import { getBoard, getBoardInfo } from "@/data/community";
import { SAMPLE_PARAMS } from "@/lib/sitemap";

type Props = { params: Promise<{ board: string }> };

/** 정적 빌드(파일로 열기)에서 미리 만들 예시 주소 */
export function generateStaticParams() {
  return SAMPLE_PARAMS.board.map((board) => ({ board }));
}

export async function generateMetadata({ params }: Props) {
  const { board } = await params;
  return { title: `${getBoardInfo(board)?.title ?? "게시판"} · 커뮤니티` };
}

export default async function Page({ params }: Props) {
  const { board } = await params;
  const data = await getBoard(board);
  if (!data) notFound();
  return (
    <Container>
      <BoardView key={board} data={data} />
    </Container>
  );
}
