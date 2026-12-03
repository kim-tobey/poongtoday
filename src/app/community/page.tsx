import type { Metadata } from "next";
import BoardView from "@/components/community/BoardView";
import { Container } from "@/components/ui";
import { getBoard } from "@/data/community";

export const metadata: Metadata = { title: "실시간 인기글 · 커뮤니티" };

/**
 * 커뮤니티 첫 화면 — 기획서(프로토타입 v3)에는 따로 커뮤니티 홈이 없고 GNB · 홈 링크가 모두 실시간 인기글(#/community/live)로 간다.
 * 그래서 /community 로 들어와도 실시간 인기글 게시판을 그대로 보여 준다 (링크는 모두 /community/live 를 쓴다).
 */
export default async function Page() {
  const data = await getBoard("live");
  return (
    <Container>
      {data ? <BoardView key="live" data={data} /> : null}
    </Container>
  );
}
