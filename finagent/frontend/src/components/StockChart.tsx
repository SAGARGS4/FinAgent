"use client";

import { useState, useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { TrendingUp, TrendingDown, X, Star, StarOff, RefreshCw } from "lucide-react";
import { getStockData } from "@/lib/api";
import { addToWatchlist, removeFromWatchlist, isInWatchlist } from "@/lib/storage";
import { StockData } from "@/types";
import AnalystDonut from "./AnalystDonut";

interface StockChartProps {
  ticker: string;
  onClose: () => void;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-xs"
      style={{ background: "#0d1421", border: "1px solid #1e2d45" }}>
      <p className="text-text-muted mb-1">{label}</p>
      <p className="text-accent-green font-mono font-medium">${payload[0]?.value?.toFixed(2)}</p>
    </div>
  );
};

function formatNum(n: number | null | undefined, decimals = 2): string {
  if (n == null) return "—";
  if (Math.abs(n) >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toFixed(decimals)}`;
}

export default function StockChart({ ticker, onClose }: StockChartProps) {
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [range, setRange] = useState<"1m" | "3m" | "6m">("3m");

  useEffect(() => {
    setInWatchlist(isInWatchlist(ticker));
    fetchData();
  }, [ticker]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await getStockData(ticker);
      setData(d);
    } catch (e: any) {
      setError(e.message || "Failed to fetch stock data");
    } finally {
      setLoading(false);
    }
  };

  const toggleWatchlist = () => {
    if (!data) return;
    if (inWatchlist) {
      removeFromWatchlist(ticker);
      setInWatchlist(false);
    } else {
      addToWatchlist(ticker, data.name);
      setInWatchlist(true);
    }
  };

  const getChartData = () => {
    if (!data?.priceHistory) return [];
    const days = range === "1m" ? 30 : range === "3m" ? 90 : 180;
    return data.priceHistory.slice(-days).map((p) => ({
      date: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      price: p.close,
      open: p.open,
      high: p.high,
      low: p.low,
    }));
  };

  const priceChange = data?.currentPrice && data?.previousClose
    ? ((data.currentPrice - data.previousClose) / data.previousClose) * 100
    : null;
  const isPositive = priceChange !== null && priceChange >= 0;

  const chartData = getChartData();
  const minPrice = chartData.length ? Math.min(...chartData.map(d => d.price)) * 0.995 : 0;
  const maxPrice = chartData.length ? Math.max(...chartData.map(d => d.price)) * 1.005 : 0;

  return (
    <div className="rounded-2xl overflow-hidden animate-slide-up"
      style={{ background: "#0d1421", border: "1px solid #1e2d45" }}>

      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-bg-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-text-primary" style={{ fontFamily: "Syne, sans-serif" }}>
              {ticker}
            </span>
            {data && (
              <span className="text-xs text-text-secondary truncate max-w-[200px]">{data.name}</span>
            )}
          </div>
          {data && (
            <div className="flex items-center gap-3 mt-1">
              <span className="text-2xl font-bold font-mono text-text-primary">
                {data.currentPrice ? `$${data.currentPrice.toFixed(2)}` : "—"}
              </span>
              {priceChange !== null && (
                <div className={`flex items-center gap-1 text-sm font-medium ${
                  isPositive ? "text-accent-green" : "text-accent-red"
                }`}>
                  {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {isPositive ? "+" : ""}{priceChange.toFixed(2)}%
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleWatchlist}
            className={`p-2 rounded-lg transition-colors ${inWatchlist ? "text-accent-gold" : "text-text-muted hover:text-accent-gold"}`}
            title={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}>
            {inWatchlist ? <Star size={16} fill="currentColor" /> : <StarOff size={16} />}
          </button>
          <button onClick={fetchData} className="p-2 rounded-lg text-text-muted hover:text-text-primary transition-colors">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
          <button onClick={onClose} className="p-2 rounded-lg text-text-muted hover:text-accent-red transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-accent-green border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-text-secondary">Fetching market data...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-center h-32 px-4">
          <p className="text-sm text-accent-red text-center">{error}</p>
        </div>
      )}

      {data && !loading && (
        <>
          {/* Range Selector */}
          <div className="flex items-center gap-1 px-4 pt-3">
            {(["1m", "3m", "6m"] as const).map((r) => (
              <button key={r} onClick={() => setRange(r)}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  range === r
                    ? "text-accent-green bg-accent-green/10 border border-accent-green/30"
                    : "text-text-muted hover:text-text-secondary"
                }`}>
                {r.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Price Chart */}
          <div className="px-2 pt-2 pb-1">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#00d4aa" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4533" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: "#4a5568", fontSize: 9 }}
                  tickLine={false} axisLine={false}
                  interval={Math.floor(chartData.length / 5)} />
                <YAxis domain={[minPrice, maxPrice]}
                  tick={{ fill: "#4a5568", fontSize: 9 }}
                  tickLine={false} axisLine={false}
                  tickFormatter={(v) => `$${v.toFixed(0)}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="price" stroke="#00d4aa"
                  strokeWidth={1.5} fill="url(#priceGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-px mx-4 mb-4 rounded-xl overflow-hidden"
            style={{ border: "1px solid #1e2d45", background: "#1e2d45" }}>
            {[
              { label: "Market Cap", value: formatNum(data.marketCap) },
              { label: "P/E Ratio", value: data.peRatio ? data.peRatio.toFixed(1) : "—" },
              { label: "Div Yield", value: data.dividendYield ? `${(data.dividendYield * 100).toFixed(2)}%` : "—" },
              { label: "52W High", value: data.week52High ? `$${data.week52High.toFixed(2)}` : "—" },
              { label: "52W Low", value: data.week52Low ? `$${data.week52Low.toFixed(2)}` : "—" },
              { label: "Prev Close", value: data.previousClose ? `$${data.previousClose.toFixed(2)}` : "—" },
            ].map(({ label, value }) => (
              <div key={label} className="px-3 py-2.5" style={{ background: "#0d1421" }}>
                <p className="text-[10px] text-text-muted mb-0.5">{label}</p>
                <p className="text-xs font-mono font-medium text-text-primary">{value}</p>
              </div>
            ))}
          </div>

          {/* Analyst Recommendations */}
          {data.analystRecommendations && (
            <div className="px-4 pb-4">
              <p className="text-xs font-semibold text-text-secondary mb-2" style={{ fontFamily: "Syne, sans-serif" }}>
                Analyst Recommendations
              </p>
              <AnalystDonut data={data.analystRecommendations} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
