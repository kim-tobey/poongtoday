import ShopView from "@/components/shop/ShopView";
import { getShopData } from "@/data/shop";

export const metadata = { title: "포인트 상점" };

export default async function Page() {
  const data = await getShopData();
  return <ShopView data={data} />;
}
