export interface CryptoCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number | null;
  sparkline_in_7d?: { price: number[] };
}

export interface MarketChartPoint {
  price: number;
  timestamp: number;
}

const BASE_URL = "https://api.coingecko.com/api/v3";

export async function getCoins(currency = "usd", perPage = 20): Promise<CryptoCoin[]> {
  const res = await fetch(
    `${BASE_URL}/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=${perPage}&page=1&sparkline=true&price_change_percentage=24h`,
    { next: { revalidate: 60 } }
  );
  if (!res.ok) throw new Error("Failed to fetch coins");
  return res.json();
}

export async function getMarketChart(coinId: string, days = 7): Promise<MarketChartPoint[]> {
  const res = await fetch(
    `${BASE_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`,
    { next: { revalidate: 60 } }
  );
  if (!res.ok) throw new Error("Failed to fetch chart");
  const data = await res.json();
  return data.prices.map(([timestamp, price]: [number, number]) => ({
    timestamp,
    price,
  }));
}
