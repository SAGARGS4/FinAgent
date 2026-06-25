"use client";

import { useRef, useEffect } from "react";
import { Send, Loader2, Zap } from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  loading: boolean;
  disabled?: boolean;
}

const SUGGESTIONS = [
  "Summarize analyst recommendations for TCS",
  "What's the latest news on NVDA?",
  "Compare MSFT vs GOOGL financial metrics",
  "Give me TCS key financial ratios",
  "What are the top tech stocks this week?",
];

export default function ChatInput({ value, onChange, onSend, loading, disabled }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading && value.trim()) onSend();
    }
  };

  const handleSuggestion = (s: string) => {
    onChange(s);
    textareaRef.current?.focus();
  };

  return (
    <div className="p-4 border-t border-bg-border" style={{ background: "#080c14" }}>
      {/* Quick suggestions — show only when empty */}
      {!value && !loading && (
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-text-secondary hover:text-accent-green transition-all duration-150"
              style={{ background: "#0d1421", border: "1px solid #1e2d45" }}
            >
              <Zap size={9} className="text-accent-green flex-shrink-0" />
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="relative flex items-end gap-2 rounded-2xl px-4 py-3"
        style={{ background: "#111827", border: "1px solid #1e2d45" }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || loading}
          placeholder="Ask about stocks, earnings, analyst recommendations..."
          className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-muted resize-none outline-none leading-relaxed max-h-32"
          rows={1}
          style={{ fontFamily: "Inter, sans-serif" }}
        />
        <button
          onClick={onSend}
          disabled={loading || !value.trim() || disabled}
          className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: value.trim() && !loading
              ? "linear-gradient(135deg, #00d4aa, #00b894)"
              : "#1e2d45",
          }}
        >
          {loading
            ? <Loader2 size={16} className="text-text-secondary animate-spin" />
            : <Send size={15} className={value.trim() ? "text-bg-primary" : "text-text-muted"} />
          }
        </button>
      </div>

      <p className="text-center text-[10px] text-text-muted mt-2">
        Powered by Gemini & Groq · Multi-agent AI · Press <kbd className="px-1 py-0.5 rounded text-[9px]"
          style={{ background: "#1e2d45", color: "#8899bb" }}>Enter</kbd> to send
      </p>
    </div>
  );
}
