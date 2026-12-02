import type { Metadata } from "next";
import LegalView from "@/components/misc/LegalView";
import { Container } from "@/components/ui";
import { getLegalDoc } from "@/data/legal";

export const metadata: Metadata = { title: "개인정보처리방침" };

export default function Page() {
  return (
    <Container>
      <LegalView kind="privacy" doc={getLegalDoc("privacy")} />
    </Container>
  );
}
