"use client";

import { useEffect, useState, useRef } from "react";
import { getWatchlistPrices } from "@/lib/api";
import { TrendingUp, TrendingDown } from "lucide-react";

const DEFAULT_TICKERS = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "NFLX", "AMD", "JPM"];

interface TickerItem {
  ticker: string;
  name: string;
  price: number | null;
  change: number | null;
}

export default function MarketTicker() {
  const [items, setItems] = useState<TickerItem[]>(
    DEFAULT_TICKERS.map((t) => ({ ticker: t, name: t, price: null, change: null }))
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const prices = await getWatchlistPrices(DEFAULT_TICKERS);
        setItems(DEFAULT_TICKERS.map((t) => ({
          ticker: t,
          name: prices[t]?.name || t,
          price: prices[t]?.price ?? null,
          change: prices[t]?.change ?? null,
        })));
        setLoaded(true);
      } catch {
        setLoaded(true);
      }
    };
    fetchPrices();
    const interval = setInterval(fetchPrices, 120000);
    return () => clearInterval(interval);
  }, []);

  // Duplicate items for seamless loop
  const displayItems = [...items, ...items];

  return (
    <div className="border-b border-bg-border overflow-hidden"
      style={{ background: "#080c14", height: "30px" }}>
      <div
        className="flex items-center h-full"
        style={{
          display: "flex",
          animation: loaded ? "ticker-scroll 60s linear infinite" : "none",
          whiteSpace: "nowrap",
        }}
      >
        <style>{`
          @keyframes ticker-scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
        {displayItems.map((item, i) => {
          const isPositive = item.change !== null && item.change >= 0;
          return (
            <div key={`${item.ticker}-${i}`}
              className="flex items-center gap-2 px-4 flex-shrink-0">
              <span className="text-[11px] font-mono font-bold text-text-primary">{item.ticker}</span>
              {item.price != null ? (
                <>
                  <span className="text-[11px] font-mono text-text-secondary">${item.price.toFixed(2)}</span>
                  {item.change != null && (
                    <span className={`text-[10px] font-medium ${isPositive ? "text-accent-green" : "text-accent-red"}`}>
                      {isPositive ? "+" : ""}{item.change.toFixed(2)}%
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[11px] text-text-muted">---</span>
              )}
              <span className="text-text-muted text-[10px]">·</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
