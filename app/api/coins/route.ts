import { getCoins } from "@/lib/coingecko";

export async function GET() {
  const coins = await getCoins();
  return Response.json(coins);
}
