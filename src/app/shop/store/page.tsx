import StoreView from "@/components/shop/StoreView";
import { getShopData } from "@/data/shop";

export const metadata = { title: "포인트 사용하기" };

export default async function Page() {
  const data = await getShopData();
  return <StoreView data={data} />;
}
