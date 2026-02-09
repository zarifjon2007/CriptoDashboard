import { getMarketChart } from "@/lib/coingecko";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ coinId: string }> }
) {
  const { coinId } = await params;
  const data = await getMarketChart(coinId);
  return Response.json(data);
}
