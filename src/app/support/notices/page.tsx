import type { Metadata } from "next";
import NoticesView from "@/components/support/NoticesView";
import { Container } from "@/components/ui";
import { getNotices } from "@/data/support";

export const metadata: Metadata = { title: "공지사항" };

export default async function Page() {
  const notices = await getNotices();
  return (
    <Container>
      <NoticesView notices={notices} />
    </Container>
  );
}
