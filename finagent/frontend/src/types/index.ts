export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface StockData {
  ticker: string;
  name: string;
  currentPrice: number | null;
  previousClose: number | null;
  marketCap: number | null;
  peRatio: number | null;
  week52High: number | null;
  week52Low: number | null;
  dividendYield: number | null;
  sector: string | null;
  industry: string | null;
  priceHistory: PricePoint[];
  analystRecommendations: AnalystRecs;
}

export interface PricePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface AnalystRecs {
  strongBuy: number;
  buy: number;
  hold: number;
  sell: number;
  strongSell: number;
}

export interface WatchlistItem {
  ticker: string;
  name: string;
  price: number | null;
  change: number | null;
  addedAt: Date;
}

export interface WatchlistPriceData {
  [ticker: string]: {
    price: number | null;
    change: number | null;
    name: string;
  };
}
