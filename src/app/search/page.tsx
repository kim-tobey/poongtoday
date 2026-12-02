import type { Metadata } from "next";
import SearchView from "@/components/misc/SearchView";
import { Container } from "@/components/ui";
import { getSearchIndex } from "@/data/search";

export const metadata: Metadata = { title: "검색" };

export default async function Page() {
  const items = await getSearchIndex();
  return (
    <Container>
      <SearchView items={items} />
    </Container>
  );
}
