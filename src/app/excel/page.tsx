import type { Metadata } from "next";
import ExcelRanking from "@/components/ranking/ExcelRanking";
import { getExcelRanking } from "@/data/excel";

export const metadata: Metadata = { title: "엑셀 랭킹" };

export default async function ExcelPage() {
  const data = await getExcelRanking();
  return <ExcelRanking data={data} />;
}
