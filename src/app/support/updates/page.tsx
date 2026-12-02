import type { Metadata } from "next";
import UpdatesView from "@/components/support/UpdatesView";
import { Container } from "@/components/ui";
import { getUpdates } from "@/data/support";

export const metadata: Metadata = { title: "업데이트" };

export default async function Page() {
  const updates = await getUpdates();
  return (
    <Container>
      <UpdatesView updates={updates} />
    </Container>
  );
}
