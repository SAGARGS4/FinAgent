"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User, Copy, Check } from "lucide-react";
import { Message } from "@/types";
import { useState } from "react";

interface MessageBubbleProps {
  message: Message;
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 items-center py-1 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-accent-green"
          style={{
            animation: "pulse-dot 1.4s ease-in-out infinite",
            animationDelay: `${i * 0.16}s`,
            display: "inline-block",
          }}
        />
      ))}
    </div>
  );
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className={`flex gap-3 group animate-slide-up ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser
          ? "bg-accent-blue"
          : "border border-accent-green/30"
      }`}
        style={!isUser ? { background: "linear-gradient(135deg, #00d4aa15, #00d4aa30)" } : {}}>
        {isUser
          ? <User size={14} className="text-white" />
          : <Bot size={14} className="text-accent-green" />
        }
      </div>

      {/* Content */}
      <div className={`flex flex-col max-w-[78%] ${isUser ? "items-end" : "items-start"}`}>
        {/* Role label + time */}
        <div className={`flex items-center gap-2 mb-1 ${isUser ? "flex-row-reverse" : ""}`}>
          <span className="text-[11px] font-semibold"
            style={{ fontFamily: "Syne, sans-serif", color: isUser ? "#3b82f6" : "#00d4aa" }}>
            {isUser ? "You" : "FinAgent"}
          </span>
          <span className="text-[10px] text-text-muted">{formatTime(message.timestamp)}</span>
        </div>

        {/* Bubble */}
        <div
          className={`relative rounded-2xl px-4 py-3 ${
            isUser
              ? "rounded-tr-sm"
              : "rounded-tl-sm"
          }`}
          style={{
            background: isUser
              ? "linear-gradient(135deg, #1e40af22, #3b82f622)"
              : "#111827",
            border: isUser
              ? "1px solid #3b82f633"
              : "1px solid #1e2d45",
          }}
        >
          {message.isStreaming && message.content === "" ? (
            <TypingIndicator />
          ) : isUser ? (
            <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          ) : (
            <div className="prose-finagent">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content || " "}
              </ReactMarkdown>
              {message.isStreaming && (
                <span className="inline-block w-2 h-4 bg-accent-green ml-0.5 animate-pulse rounded-sm" />
              )}
            </div>
          )}
        </div>

        {/* Copy button — visible on hover */}
        {!isUser && !message.isStreaming && message.content && (
          <button
            onClick={copyToClipboard}
            className="mt-1 flex items-center gap-1 text-[10px] text-text-muted hover:text-text-secondary transition-colors opacity-0 group-hover:opacity-100"
          >
            {copied ? <Check size={10} className="text-accent-green" /> : <Copy size={10} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}
