import axios from "axios";
import { StockData, WatchlistPriceData } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
});

export async function sendMessage(message: string): Promise<string> {
  const { data } = await api.post("/api/chat", { message });
  return data.response;
}

export async function* streamMessage(message: string): AsyncGenerator<string> {
  const response = await fetch(`${API_BASE}/api/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!response.body) throw new Error("No response body");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const json = JSON.parse(line.slice(6));
          if (json.chunk) yield json.chunk;
          if (json.done) return;
        } catch {
          // skip parse errors
        }
      }
    }
  }
}

export async function getStockData(ticker: string): Promise<StockData> {
  const { data } = await api.get(`/api/stock/${ticker.toUpperCase()}`);
  return data;
}

export async function getWatchlistPrices(tickers: string[]): Promise<WatchlistPriceData> {
  if (tickers.length === 0) return {};
  const { data } = await api.get(`/api/watchlist/prices?tickers=${tickers.join(",")}`);
  return data;
}
