"use client";

import { useEffect, useState, useCallback } from "react";
import AIChat from "@/components/AIChat";
import CryptoCard from "@/components/CryptoCard";
import PriceChart from "@/components/PriceChart";
import ThemeToggle from "@/components/ThemeToggle";
import type { CryptoCoin, MarketChartPoint } from "@/lib/coingecko";

export default function CryptoDashboard() {
  const [coins, setCoins] = useState<CryptoCoin[]>([]);
  const [chartData, setChartData] = useState<MarketChartPoint[]>([]);
  const [selectedCoin, setSelectedCoin] = useState<string | null>("bitcoin");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);

  const fetchCoins = useCallback(async () => {
    try {
      const res = await fetch("/api/coins");
      const data = await res.json();
      setCoins(data);
      if (!selectedCoin && data[0]) setSelectedCoin(data[0].id);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [selectedCoin]);

  const fetchChart = useCallback(async (coinId: string) => {
    setChartLoading(true);
    try {
      const res = await fetch(`/api/chart/${coinId}`);
      const data = await res.json();
      setChartData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoins();
  }, [fetchCoins]);

  useEffect(() => {
    if (selectedCoin) fetchChart(selectedCoin);
  }, [selectedCoin, fetchChart]);

  const filtered = coins.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const selectedCoinData = coins.find((c) => c.id === selectedCoin);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 sm:text-2xl">
            📊 Crypto Dashboard
          </h1>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:gap-8">
          <section className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
            <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">
              7-Day Price Chart
            </h2>
            <div className="mb-4 flex flex-wrap gap-2">
              {coins.slice(0, 5).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCoin(c.id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    selectedCoin === c.id
                      ? "bg-amber-500 text-white dark:bg-amber-600"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                  }`}
                >
                  {c.symbol.toUpperCase()}
                </button>
              ))}
            </div>
            {chartLoading ? (
              <div className="flex h-[220px] items-center justify-center text-slate-500">
                Loading chart...
              </div>
            ) : chartData.length > 0 ? (
              <PriceChart data={chartData} />
            ) : (
              <div className="flex h-[220px] items-center justify-center text-slate-500">
                Select a coin
              </div>
            )}
            {selectedCoinData && (
              <div className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <span className="font-medium">{selectedCoinData.name}</span>
                <span>
                  $
                  {selectedCoinData.current_price.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </span>
                <span
                  className={
                    (selectedCoinData.price_change_percentage_24h ?? 0) >= 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }
                >
                  {(selectedCoinData.price_change_percentage_24h ?? 0) >= 0
                    ? "+"
                    : ""}
                  {(selectedCoinData.price_change_percentage_24h ?? 0).toFixed(2)}%
                </span>
              </div>
            )}
          </section>

          <section className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50 lg:max-w-sm">
            <h2 className="mb-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
              Top by Market Cap
            </h2>
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
              Click chart buttons above to compare
            </p>
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {loading ? (
                <p className="py-8 text-center text-slate-500">Loading...</p>
              ) : (
                filtered.slice(0, 10).map((coin) => (
                  <button
                    key={coin.id}
                    onClick={() => setSelectedCoin(coin.id)}
                    className={`w-full rounded-xl p-3 text-left transition ${
                      selectedCoin === coin.id
                        ? "bg-amber-500/15 ring-1 ring-amber-500/40 dark:bg-amber-500/10"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {coin.symbol.toUpperCase()}
                      </span>
                      <span className="font-mono text-sm text-slate-600 dark:text-slate-400">
                        $
                        {coin.current_price >= 1
                          ? coin.current_price.toFixed(2)
                          : coin.current_price.toFixed(6)}
                      </span>
                    </div>
                    <div
                      className={`text-xs ${
                        (coin.price_change_percentage_24h ?? 0) >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {(coin.price_change_percentage_24h ?? 0) >= 0 ? "+" : ""}
                      {(coin.price_change_percentage_24h ?? 0).toFixed(2)}%
                    </div>
                  </button>
                ))
              )}
            </div>
          </section>
        </div>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              All Coins
            </h2>
            <input
              type="search"
              placeholder="Search coin..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
                />
              ))
            ) : filtered.length === 0 ? (
              <p className="col-span-full py-12 text-center text-slate-500">
                No coins match &quot;{search}&quot;
              </p>
            ) : (
              filtered.map((coin) => <CryptoCard key={coin.id} coin={coin} />)
            )}
          </div>
        </section>
      </main>
      <AIChat />
    </div>
  );
}
