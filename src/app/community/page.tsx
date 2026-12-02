import type { Metadata } from "next";
import CommunityHome from "@/components/community/CommunityHome";
import { Container } from "@/components/ui";
import { getCommunityHome } from "@/data/community";

export const metadata: Metadata = { title: "커뮤니티" };

export default async function Page() {
  const data = await getCommunityHome();
  return (
    <Container>
      <CommunityHome data={data} />
    </Container>
  );
}
