import type { Metadata } from "next";
import LegalView from "@/components/misc/LegalView";
import { Container } from "@/components/ui";
import { getLegalDoc } from "@/data/legal";

export const metadata: Metadata = { title: "이용약관" };

export default function Page() {
  return (
    <Container>
      <LegalView kind="terms" doc={getLegalDoc("terms")} />
    </Container>
  );
}
