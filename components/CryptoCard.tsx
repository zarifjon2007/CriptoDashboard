"use client";

import Image from "next/image";
import type { CryptoCoin } from "@/lib/coingecko";

export default function CryptoCard({ coin }: { coin: CryptoCoin }) {
  const change = coin.price_change_percentage_24h ?? 0;
  const isPositive = change >= 0;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-amber-400/40 hover:shadow-md dark:border-slate-700/80 dark:bg-slate-800/50 dark:hover:border-amber-500/30">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image
            src={coin.image}
            alt={coin.name}
            width={40}
            height={40}
            className="rounded-full"
          />
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {coin.name}
            </p>
            <p className="text-sm uppercase text-slate-500 dark:text-slate-400">
              {coin.symbol}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono font-semibold text-slate-900 dark:text-slate-50">
            ${coin.current_price.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: coin.current_price < 1 ? 6 : 2,
            })}
          </p>
          <p
            className={`text-sm font-medium ${
              isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {isPositive ? "+" : ""}
            {change.toFixed(2)}%
          </p>
        </div>
      </div>
      {coin.sparkline_in_7d?.price && (
        <div className="mt-4 h-12 w-full">
          <Sparkline data={coin.sparkline_in_7d.price} positive={isPositive} />
        </div>
      )}
    </div>
  );
}

function Sparkline({
  data,
  positive,
}: {
  data: number[];
  positive: boolean;
}) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 100 / (data.length - 1);

  const path = data
    .map((p, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 100 - ((p - min) / range) * 100;
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
      <path
        d={path}
        fill="none"
        stroke={positive ? "#10b981" : "#ef4444"}
        strokeWidth="0.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
