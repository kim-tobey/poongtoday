import type { Metadata } from "next";
import InquiryForm from "@/components/support/InquiryForm";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "문의하기" };

export default function Page() {
  return (
    <Container>
      <InquiryForm />
    </Container>
  );
}
