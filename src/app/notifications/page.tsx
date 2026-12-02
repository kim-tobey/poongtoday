import type { Metadata } from "next";
import NotificationsView from "@/components/misc/NotificationsView";
import { Container } from "@/components/ui";
import { getNotifications } from "@/data/notifications";

export const metadata: Metadata = { title: "알림" };

export default async function Page() {
  const list = await getNotifications();
  return (
    <Container>
      <NotificationsView initial={list} />
    </Container>
  );
}
