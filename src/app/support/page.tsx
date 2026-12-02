import type { Metadata } from "next";
import SupportHome from "@/components/support/SupportHome";
import { Container } from "@/components/ui";
import { getMyInquiries } from "@/data/support";

export const metadata: Metadata = { title: "고객센터" };

export default async function Page() {
  const inquiries = await getMyInquiries();
  return (
    <Container>
      <SupportHome inquiries={inquiries} />
    </Container>
  );
}
