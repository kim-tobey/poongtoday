import type { Metadata } from "next";
import WriteForm from "@/components/community/WriteForm";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "글쓰기 · 커뮤니티" };

export default function Page() {
  return (
    <Container>
      <WriteForm />
    </Container>
  );
}
