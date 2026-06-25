"use client";

import { useState } from "react";
import {
  MessageSquare, Plus, Trash2, ChevronLeft, ChevronRight,
  TrendingUp, Clock, Download, Star,
} from "lucide-react";
import { ChatSession } from "@/types";
import { exportChatAsPDF } from "@/lib/exportPDF";

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
}

export default function Sidebar({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = async (e: React.MouseEvent, session: ChatSession) => {
    e.stopPropagation();
    setExporting(session.id);
    await exportChatAsPDF(session);
    setExporting(null);
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const d = new Date(date);
    const diffMs = now.getTime() - d.getTime();
    const diffHrs = diffMs / 1000 / 3600;
    if (diffHrs < 1) return "Just now";
    if (diffHrs < 24) return `${Math.floor(diffHrs)}h ago`;
    if (diffHrs < 168) return `${Math.floor(diffHrs / 24)}d ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <aside
      className={`relative flex flex-col h-full border-r border-bg-border transition-all duration-300 ${
        collapsed ? "w-14" : "w-64"
      }`}
      style={{ background: "#0a0f1e" }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-bg-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center animate-glow"
              style={{ background: "linear-gradient(135deg, #00d4aa22, #00d4aa44)", border: "1px solid #00d4aa55" }}>
              <TrendingUp size={14} className="text-accent-green" />
            </div>
            <span className="font-display font-700 text-sm tracking-wide text-text-primary"
              style={{ fontFamily: "Syne, sans-serif", fontWeight: 700 }}>
              FinAgent
            </span>
          </div>
        )}
        {collapsed && (
          <div className="w-7 h-7 rounded-lg flex items-center justify-center mx-auto"
            style={{ background: "linear-gradient(135deg, #00d4aa22, #00d4aa44)", border: "1px solid #00d4aa55" }}>
            <TrendingUp size={14} className="text-accent-green" />
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`text-text-secondary hover:text-text-primary transition-colors p-1 rounded ${collapsed ? "mx-auto" : ""}`}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* New Chat */}
      <div className="p-3">
        <button
          onClick={onNewSession}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${
            collapsed ? "justify-center" : ""
          }`}
          style={{
            background: "linear-gradient(135deg, #00d4aa15, #00d4aa08)",
            border: "1px solid #00d4aa33",
          }}
          title={collapsed ? "New Chat" : undefined}
        >
          <Plus size={15} className="text-accent-green flex-shrink-0 group-hover:rotate-90 transition-transform duration-200" />
          {!collapsed && <span className="text-accent-green">New Chat</span>}
        </button>
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {!collapsed && sessions.length > 0 && (
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest px-2 mb-2 mt-1">
            History
          </p>
        )}
        {sessions.map((session) => (
          <div
            key={session.id}
            onClick={() => onSelectSession(session.id)}
            onMouseEnter={() => setHoveredId(session.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={`relative flex items-start gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all duration-150 mb-1 group ${
              session.id === currentSessionId
                ? "bg-bg-hover border border-bg-border"
                : "hover:bg-bg-hover"
            } ${collapsed ? "justify-center" : ""}`}
            title={collapsed ? session.title : undefined}
          >
            <MessageSquare size={13} className={`flex-shrink-0 mt-0.5 ${
              session.id === currentSessionId ? "text-accent-green" : "text-text-secondary"
            }`} />

            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className={`text-xs truncate ${
                  session.id === currentSessionId ? "text-text-primary font-medium" : "text-text-secondary"
                }`}>
                  {session.title}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Clock size={9} className="text-text-muted" />
                  <span className="text-[10px] text-text-muted">{formatDate(session.updatedAt)}</span>
                  <span className="text-[10px] text-text-muted">·</span>
                  <Star size={9} className="text-text-muted" />
                  <span className="text-[10px] text-text-muted">{session.messages.length} msg</span>
                </div>
              </div>
            )}

            {!collapsed && hoveredId === session.id && (
              <div className="flex items-center gap-1 animate-fade-in">
                <button
                  onClick={(e) => handleExport(e, session)}
                  disabled={exporting === session.id}
                  className="p-1 rounded hover:bg-bg-border text-text-muted hover:text-accent-green transition-colors"
                  title="Export as PDF"
                >
                  {exporting === session.id ? (
                    <span className="text-[10px]">...</span>
                  ) : (
                    <Download size={11} />
                  )}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                  className="p-1 rounded hover:bg-bg-border text-text-muted hover:text-accent-red transition-colors"
                  title="Delete"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            )}
          </div>
        ))}

        {!collapsed && sessions.length === 0 && (
          <div className="text-center py-8 px-4">
            <MessageSquare size={24} className="text-text-muted mx-auto mb-2" />
            <p className="text-xs text-text-muted">No chats yet.<br />Start a new conversation.</p>
          </div>
        )}
      </div>

      {/* Bottom */}
      {!collapsed && (
        <div className="p-4 border-t border-bg-border">
          <p className="text-[10px] text-text-muted text-center leading-relaxed">
            Powered by Gemini & Groq<br />
            <span className="text-accent-green">Multi-Agent AI</span>
          </p>
        </div>
      )}
    </aside>
  );
}
