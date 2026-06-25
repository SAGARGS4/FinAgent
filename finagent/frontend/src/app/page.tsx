"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { BarChart2, Star, X, Download, ChevronDown } from "lucide-react";

import Sidebar from "@/components/Sidebar";
import MessageBubble from "@/components/MessageBubble";
import ChatInput from "@/components/ChatInput";
import WelcomeScreen from "@/components/WelcomeScreen";
import StockChart from "@/components/StockChart";
import Watchlist from "@/components/Watchlist";
import MarketTicker from "@/components/MarketTicker";

import {
  getSessions, saveSession, deleteSession,
  getCurrentSessionId, setCurrentSessionId,
  createNewSession, createMessage, generateSessionTitle,
} from "@/lib/storage";
import { exportChatAsPDF } from "@/lib/exportPDF";
import { sendMessage } from "@/lib/api";
import { ChatSession, Message } from "@/types";

type RightPanel = "watchlist" | "chart" | null;

export default function Home() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [rightPanel, setRightPanel] = useState<RightPanel>(null);
  const [chartTicker, setChartTicker] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [exporting, setExporting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Load sessions on mount
  useEffect(() => {
    const s = getSessions();
    setSessions(s);
    const currentId = getCurrentSessionId();
    if (currentId) {
      const session = s.find((x) => x.id === currentId);
      if (session) { setCurrentSession(session); return; }
    }
    // Start fresh
    const fresh = createNewSession();
    setCurrentSession(fresh);
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => {
    if (currentSession?.messages.length) {
      scrollToBottom();
    }
  }, [currentSession?.messages, scrollToBottom]);

  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    setShowScrollBtn(!atBottom);
  };

  // ── Session management ────────────────────────────────────────────────────

  const updateCurrentSession = (updater: (s: ChatSession) => ChatSession) => {
    setCurrentSession((prev) => {
      if (!prev) return prev;
      const updated = updater(prev);
      saveSession(updated);
      setSessions(getSessions());
      return updated;
    });
  };

  const handleNewSession = () => {
    const session = createNewSession();
    setCurrentSession(session);
    setCurrentSessionId(session.id);
    setInput("");
  };

  const handleSelectSession = (id: string) => {
    const s = getSessions().find((x) => x.id === id);
    if (s) {
      setCurrentSession(s);
      setCurrentSessionId(id);
    }
  };

  const handleDeleteSession = (id: string) => {
    deleteSession(id);
    setSessions(getSessions());
    if (currentSession?.id === id) {
      const remaining = getSessions();
      if (remaining.length > 0) {
        setCurrentSession(remaining[0]);
      } else {
        handleNewSession();
      }
    }
  };

  // ── Send message ──────────────────────────────────────────────────────────

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading || !currentSession) return;

    setInput("");
    setLoading(true);

    // Add user message
    const userMsg = createMessage("user", text);
    const assistantMsg: Message = {
      ...createMessage("assistant", ""),
      isStreaming: true,
    };

    let session = currentSession;

    // If session has no messages yet, set title from this message
    const isFirstMessage = session.messages.length === 0;

    updateCurrentSession((s) => {
      session = {
        ...s,
        messages: [...s.messages, userMsg, assistantMsg],
        updatedAt: new Date(),
        title: isFirstMessage ? generateSessionTitle([userMsg]) : s.title,
      };
      return session;
    });

    // Save the session ID now so we have it
    setCurrentSessionId(session.id);
    scrollToBottom();

    try {
      const response = await sendMessage(text);

      // Replace streaming message with full response
      updateCurrentSession((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: response, isStreaming: false }
            : m
        ),
        updatedAt: new Date(),
      }));
    } catch (err: any) {
      const errMsg = err?.response?.data?.detail || err.message || "Failed to get response";
      updateCurrentSession((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: `⚠️ Error: ${errMsg}`, isStreaming: false }
            : m
        ),
        updatedAt: new Date(),
      }));
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
  };

  const handleChartTicker = (ticker: string) => {
    setChartTicker(ticker.toUpperCase());
    setRightPanel("chart");
  };

  const handleExport = async () => {
    if (!currentSession || currentSession.messages.length === 0) return;
    setExporting(true);
    await exportChatAsPDF(currentSession);
    setExporting(false);
  };

  const hasMessages = (currentSession?.messages.length ?? 0) > 0;

  return (
    <div className="flex h-screen w-screen overflow-hidden grid-bg">
      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSession?.id ?? null}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
      />

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 h-full">
        {/* Market Ticker Tape */}
        <MarketTicker />

        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-bg-border flex-shrink-0"
          style={{ background: "#08101e" }}>
          <div className="flex-1 min-w-0">
            {currentSession && (
              <h2 className="text-sm font-semibold text-text-primary truncate max-w-md"
                style={{ fontFamily: "Syne, sans-serif" }}>
                {currentSession.title}
              </h2>
            )}
            {hasMessages && (
              <p className="text-[10px] text-text-muted">
                {currentSession?.messages.length} messages
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRightPanel(rightPanel === "watchlist" ? null : "watchlist")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
                rightPanel === "watchlist"
                  ? "text-accent-gold border-accent-gold/40 bg-accent-gold/10"
                  : "text-text-secondary hover:text-text-primary border-bg-border hover:border-bg-hover"
              }`}
              style={{ border: "1px solid" }}
            >
              <Star size={12} fill={rightPanel === "watchlist" ? "currentColor" : "none"} />
              Watchlist
            </button>
            <button
              onClick={() => setRightPanel(rightPanel === "chart" ? null : "chart")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
                rightPanel === "chart"
                  ? "text-accent-green border-accent-green/40 bg-accent-green/10"
                  : "text-text-secondary hover:text-text-primary border-bg-border hover:border-bg-hover"
              }`}
              style={{ border: "1px solid" }}
            >
              <BarChart2 size={12} />
              Charts
            </button>
            {hasMessages && (
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text-primary border border-bg-border hover:border-bg-hover transition-all disabled:opacity-50"
              >
                <Download size={12} />
                {exporting ? "Exporting..." : "Export PDF"}
              </button>
            )}
          </div>
        </div>

        {/* Content area */}
        <div className="flex flex-1 min-h-0">
          {/* Chat Area */}
          <div className="flex flex-col flex-1 min-w-0">
            {/* Messages */}
            <div
              ref={messagesContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto"
            >
              {!hasMessages ? (
                <WelcomeScreen onSuggestion={handleSuggestion} />
              ) : (
                <div className="p-4 space-y-5 max-w-3xl mx-auto w-full">
                  {currentSession?.messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Scroll to bottom button */}
            {showScrollBtn && (
              <button
                onClick={() => scrollToBottom()}
                className="absolute bottom-32 right-8 p-2 rounded-full shadow-lg animate-fade-in"
                style={{ background: "#1e2d45", border: "1px solid #1e2d45" }}
              >
                <ChevronDown size={16} className="text-text-secondary" />
              </button>
            )}

            {/* Input */}
            <ChatInput
              value={input}
              onChange={setInput}
              onSend={handleSend}
              loading={loading}
              disabled={!currentSession}
            />
          </div>

          {/* Right Panel */}
          {rightPanel && (
            <div
              className="w-96 flex-shrink-0 border-l border-bg-border flex flex-col overflow-hidden animate-slide-up"
              style={{ background: "#0a0f1e" }}
            >
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-bg-border flex-shrink-0">
                <div className="flex gap-2">
                  {(["watchlist", "chart"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setRightPanel(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                        rightPanel === p
                          ? "text-text-primary bg-bg-card"
                          : "text-text-muted hover:text-text-secondary"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setRightPanel(null)}
                  className="p-1 rounded text-text-muted hover:text-text-primary transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                {rightPanel === "watchlist" && (
                  <Watchlist onSelectTicker={handleChartTicker} />
                )}
                {rightPanel === "chart" && (
                  <div className="p-4">
                    {chartTicker ? (
                      <StockChart
                        ticker={chartTicker}
                        onClose={() => setChartTicker(null)}
                      />
                    ) : (
                      <ChartPickerPanel onSelect={handleChartTicker} />
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Chart Picker ──────────────────────────────────────────────────────────────

function ChartPickerPanel({ onSelect }: { onSelect: (t: string) => void }) {
  const [input, setInput] = useState("");
  const popular = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "JPM"];

  return (
    <div className="animate-fade-in">
      <p className="text-sm font-semibold text-text-primary mb-3" style={{ fontFamily: "Syne, sans-serif" }}>
        View Stock Chart
      </p>
      <div className="flex gap-2 mb-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && input.trim() && onSelect(input.trim())}
          placeholder="Enter ticker (e.g. AAPL)"
          className="flex-1 bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder-text-muted outline-none focus:border-accent-green/50 font-mono"
        />
        <button
          onClick={() => input.trim() && onSelect(input.trim())}
          className="px-3 py-2 rounded-lg text-sm font-medium text-accent-green border border-accent-green/30 hover:bg-accent-green/10 transition-colors"
        >
          Go
        </button>
      </div>
      <p className="text-[11px] text-text-muted mb-2">Popular</p>
      <div className="grid grid-cols-4 gap-2">
        {popular.map((t) => (
          <button
            key={t}
            onClick={() => onSelect(t)}
            className="py-1.5 rounded-lg text-xs font-mono font-medium text-text-secondary hover:text-accent-green transition-colors"
            style={{ background: "#111827", border: "1px solid #1e2d45" }}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
