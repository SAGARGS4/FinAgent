"use client";

import { useState, useEffect, useCallback } from "react";
import { Star, Plus, Trash2, TrendingUp, TrendingDown, RefreshCw, BarChart2 } from "lucide-react";
import { getWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/storage";
import { getWatchlistPrices } from "@/lib/api";
import { WatchlistItem } from "@/types";

interface WatchlistProps {
  onSelectTicker: (ticker: string) => void;
}

export default function Watchlist({ onSelectTicker }: WatchlistProps) {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [newTicker, setNewTicker] = useState("");
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [showInput, setShowInput] = useState(false);

  const refreshPrices = useCallback(async (list: WatchlistItem[]) => {
    if (list.length === 0) return;
    setLoading(true);
    try {
      const prices = await getWatchlistPrices(list.map((i) => i.ticker));
      setItems(list.map((item) => ({
        ...item,
        price: prices[item.ticker]?.price ?? null,
        change: prices[item.ticker]?.change ?? null,
        name: prices[item.ticker]?.name || item.name,
      })));
    } catch {
      // Prices failed, show cached
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const list = getWatchlist();
    setItems(list);
    refreshPrices(list);
    // Auto-refresh every 60s
    const interval = setInterval(() => {
      const current = getWatchlist();
      refreshPrices(current);
    }, 60000);
    return () => clearInterval(interval);
  }, [refreshPrices]);

  const handleAdd = async () => {
    const ticker = newTicker.trim().toUpperCase();
    if (!ticker) return;
    setAdding(true);
    try {
      // Quick price fetch to get name
      const prices = await getWatchlistPrices([ticker]);
      const name = prices[ticker]?.name || ticker;
      addToWatchlist(ticker, name);
      const list = getWatchlist();
      await refreshPrices(list);
      setNewTicker("");
      setShowInput(false);
    } catch {
      addToWatchlist(ticker, ticker);
      const list = getWatchlist();
      setItems(list);
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = (ticker: string) => {
    removeFromWatchlist(ticker);
    setItems(getWatchlist());
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-bg-border">
        <div className="flex items-center gap-2">
          <Star size={14} className="text-accent-gold" fill="currentColor" />
          <span className="text-sm font-semibold text-text-primary" style={{ fontFamily: "Syne, sans-serif" }}>
            Watchlist
          </span>
          <span className="text-[10px] bg-bg-card px-1.5 py-0.5 rounded text-text-muted">
            {items.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => refreshPrices(getWatchlist())}
            disabled={loading}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary transition-colors"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => setShowInput(!showInput)}
            className="p-1.5 rounded-lg text-text-muted hover:text-accent-green transition-colors"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>

      {/* Add ticker input */}
      {showInput && (
        <div className="p-3 border-b border-bg-border animate-slide-up">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTicker}
              onChange={(e) => setNewTicker(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="AAPL, TSLA..."
              maxLength={10}
              className="flex-1 bg-bg-card border border-bg-border rounded-lg px-3 py-1.5 text-xs text-text-primary placeholder-text-muted outline-none focus:border-accent-green/50 font-mono"
              autoFocus
            />
            <button
              onClick={handleAdd}
              disabled={adding || !newTicker.trim()}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-accent-green border border-accent-green/30 hover:bg-accent-green/10 transition-colors disabled:opacity-50"
            >
              {adding ? "..." : "Add"}
            </button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 text-center px-4">
            <Star size={20} className="text-text-muted mb-2" />
            <p className="text-xs text-text-muted">Add tickers to track prices in real time.</p>
          </div>
        )}
        {items.map((item) => {
          const isPositive = item.change !== null && item.change >= 0;
          return (
            <div
              key={item.ticker}
              className="group flex items-center justify-between px-4 py-3 border-b border-bg-border/50 hover:bg-bg-hover cursor-pointer transition-colors"
              onClick={() => onSelectTicker(item.ticker)}
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: "#1e2d45" }}>
                  <BarChart2 size={12} className="text-text-secondary" />
                </div>
                <div>
                  <p className="text-xs font-bold text-text-primary font-mono">{item.ticker}</p>
                  <p className="text-[10px] text-text-muted truncate max-w-[90px]">{item.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-xs font-mono font-medium text-text-primary">
                    {item.price != null ? `$${item.price.toFixed(2)}` : "—"}
                  </p>
                  {item.change != null && (
                    <div className={`flex items-center justify-end gap-0.5 text-[10px] font-medium ${
                      isPositive ? "text-accent-green" : "text-accent-red"
                    }`}>
                      {isPositive ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                      {isPositive ? "+" : ""}{item.change.toFixed(2)}%
                    </div>
                  )}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleRemove(item.ticker); }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-text-muted hover:text-accent-red transition-all"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
