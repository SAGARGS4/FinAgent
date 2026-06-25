import { ChatSession, Message, WatchlistItem } from "@/types";

// ── Chat Sessions ─────────────────────────────────────────────────────────────

const SESSIONS_KEY = "finagent_sessions";
const CURRENT_KEY = "finagent_current_session";

export function getSessions(): ChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const sessions = JSON.parse(raw) as ChatSession[];
    return sessions.map((s) => ({
      ...s,
      createdAt: new Date(s.createdAt),
      updatedAt: new Date(s.updatedAt),
      messages: s.messages.map((m) => ({ ...m, timestamp: new Date(m.timestamp) })),
    }));
  } catch {
    return [];
  }
}

export function saveSession(session: ChatSession): void {
  if (typeof window === "undefined") return;
  const sessions = getSessions();
  const idx = sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) sessions[idx] = session;
  else sessions.unshift(session);
  // Keep max 50 sessions
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, 50)));
}

export function deleteSession(id: string): void {
  if (typeof window === "undefined") return;
  const sessions = getSessions().filter((s) => s.id !== id);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function getCurrentSessionId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CURRENT_KEY);
}

export function setCurrentSessionId(id: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CURRENT_KEY, id);
}

export function generateSessionTitle(messages: Message[]): string {
  const firstUser = messages.find((m) => m.role === "user");
  if (!firstUser) return "New Chat";
  const text = firstUser.content;
  return text.length > 45 ? text.slice(0, 45) + "..." : text;
}

export function createNewSession(): ChatSession {
  return {
    id: `session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: "New Chat",
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function createMessage(role: "user" | "assistant", content: string): Message {
  return {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    role,
    content,
    timestamp: new Date(),
  };
}

// ── Watchlist ─────────────────────────────────────────────────────────────────

const WATCHLIST_KEY = "finagent_watchlist";

export function getWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return [];
    return JSON.parse(raw).map((item: WatchlistItem) => ({
      ...item,
      addedAt: new Date(item.addedAt),
    }));
  } catch {
    return [];
  }
}

export function addToWatchlist(ticker: string, name: string): void {
  if (typeof window === "undefined") return;
  const list = getWatchlist();
  if (list.some((i) => i.ticker === ticker.toUpperCase())) return;
  list.unshift({
    ticker: ticker.toUpperCase(),
    name,
    price: null,
    change: null,
    addedAt: new Date(),
  });
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
}

export function removeFromWatchlist(ticker: string): void {
  if (typeof window === "undefined") return;
  const list = getWatchlist().filter((i) => i.ticker !== ticker.toUpperCase());
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
}

export function isInWatchlist(ticker: string): boolean {
  return getWatchlist().some((i) => i.ticker === ticker.toUpperCase());
}
