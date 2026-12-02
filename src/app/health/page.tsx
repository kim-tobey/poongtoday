import type { Metadata } from "next";
import HealthView from "@/components/misc/HealthView";
import SupportNav from "@/components/support/SupportNav";
import { Container } from "@/components/ui";
import { getHealth } from "@/data/support";

export const metadata: Metadata = { title: "서비스 상태" };

export default async function Page() {
  const data = await getHealth();
  return (
    <Container>
      <SupportNav current="/health" />
      <HealthView data={data} />
    </Container>
  );
}
