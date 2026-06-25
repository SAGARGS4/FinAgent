"use client";

import { TrendingUp, Search, BarChart2, FileText, Zap } from "lucide-react";

interface WelcomeScreenProps {
  onSuggestion: (text: string) => void;
}

const EXAMPLE_QUERIES = [
  {
    icon: <BarChart2 size={16} className="text-accent-green" />,
    title: "Analyst Recommendations",
    desc: "Summarize analyst ratings for NVDA including buy/hold/sell breakdown",
    bg: "#00d4aa12",
    border: "#00d4aa30",
  },
  {
    icon: <Search size={16} className="text-accent-blue" />,
    title: "Market News",
    desc: "What's the latest news about Apple and how might it affect the stock?",
    bg: "#3b82f612",
    border: "#3b82f630",
  },
  {
    icon: <TrendingUp size={16} className="text-accent-gold" />,
    title: "Financial Metrics",
    desc: "Compare Tesla vs Ford key financial ratios and valuation multiples",
    bg: "#f59e0b12",
    border: "#f59e0b30",
  },
  {
    icon: <FileText size={16} className="text-accent-purple" />,
    title: "Earnings Research",
    desc: "Summarize Microsoft's latest earnings and analyst outlook",
    bg: "#8b5cf612",
    border: "#8b5cf630",
  },
];

export default function WelcomeScreen({ onSuggestion }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-8 animate-fade-in">
      {/* Logo */}
      <div className="mb-6 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-glow"
          style={{
            background: "linear-gradient(135deg, #00d4aa15, #00d4aa35)",
            border: "1px solid #00d4aa44",
          }}>
          <TrendingUp size={28} className="text-accent-green" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-1"
          style={{ fontFamily: "Syne, sans-serif" }}>
          FinAgent
        </h1>
        <p className="text-sm text-text-secondary max-w-sm">
          Multi-agent AI financial research powered by{" "}
          <span className="text-accent-green font-medium">Gemini</span> &{" "}
          <span className="text-accent-blue font-medium">Groq</span>
        </p>
      </div>

      {/* Feature pills */}
      <div className="flex flex-wrap gap-2 justify-center mb-8">
        {[
          { icon: <Zap size={10} />, label: "Live Stock Data" },
          { icon: <BarChart2 size={10} />, label: "Analyst Ratings" },
          { icon: <Search size={10} />, label: "Market News" },
          { icon: <FileText size={10} />, label: "PDF Export" },
        ].map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-text-secondary"
            style={{ background: "#0d1421", border: "1px solid #1e2d45" }}>
            <span className="text-accent-green">{icon}</span>
            {label}
          </div>
        ))}
      </div>

      {/* Example queries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {EXAMPLE_QUERIES.map((q) => (
          <button
            key={q.title}
            onClick={() => onSuggestion(q.desc)}
            className="text-left p-4 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
            style={{ background: q.bg, border: `1px solid ${q.border}` }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              {q.icon}
              <span className="text-xs font-semibold text-text-primary" style={{ fontFamily: "Syne, sans-serif" }}>
                {q.title}
              </span>
            </div>
            <p className="text-[11px] text-text-secondary leading-relaxed">{q.desc}</p>
          </button>
        ))}
      </div>

      <p className="text-[10px] text-text-muted mt-8 text-center max-w-xs">
        FinAgent uses web search for news and YFinance for market data. Not financial advice.
      </p>
    </div>
  );
}
