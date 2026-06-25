# 📈 FinAgent — Multi-Agent AI Financial Research

A full-stack financial chatbot powered by a **Gemini + Groq multi-agent Python backend** (FastAPI/phidata) and a **Next.js 14 dark-theme frontend**.

---

## 🏗️ Architecture

```
finagent/
├── backend/          # FastAPI + phidata multi-agent backend
│   ├── main.py       # FastAPI app + agent definitions
│   ├── requirements.txt
│   ├── .env.example  # Copy to .env and add API keys
│   └── start.sh      # Quick start script
│
└── frontend/         # Next.js 14 frontend
    ├── src/
    │   ├── app/          # App Router (page.tsx, layout.tsx)
    │   ├── components/   # UI components
    │   ├── lib/          # API client, storage, PDF export
    │   └── types/        # TypeScript types
    ├── .env.local        # Frontend env vars
    └── start.sh          # Quick start script
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend

# Copy env and add your keys
cp .env.example .env
# Edit .env and add GOOGLE_API_KEY and GROQ_API_KEY

# Start (auto-creates venv and installs deps)
chmod +x start.sh && ./start.sh
```

Backend runs at **http://localhost:8000**  
API docs at **http://localhost:8000/docs**

### 2. Frontend Setup

```bash
cd frontend

# Install and start
chmod +x start.sh && ./start.sh
```

Frontend runs at **http://localhost:3000**

---

## 🔑 API Keys Required

| Service | Purpose | Get Key |
|---------|---------|---------|
| Google Gemini | Web search agent + coordinator | [aistudio.google.com](https://aistudio.google.com/app/apikey) |
| Groq | Financial data agent (fast inference) | [console.groq.com](https://console.groq.com/keys) |

Add both to `backend/.env`:
```
GOOGLE_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
```

---

## ✨ Features

### Chat
- 💬 **Streaming chat** with markdown rendering (tables, bold, lists, code)
- 📜 **Chat history** stored in localStorage (up to 50 sessions)
- 📋 **Copy messages** with one click
- 💾 **Export to PDF** — full chat as downloadable PDF

### Market Data
- 📊 **Interactive stock charts** — 6-month price history with Recharts
- 🍩 **Analyst recommendation donut chart** — buy/hold/sell breakdown
- ⭐ **Watchlist** — save tickers, auto-refreshes prices every 60s
- 📡 **Market ticker tape** — live scrolling prices for top 10 stocks
- 📈 **Key metrics** — market cap, P/E, 52-week range, dividend yield

### AI Agents
- 🌐 **Web Search Agent** (Gemini) — DuckDuckGo news search with sources
- 💹 **Financial Data Agent** (Groq) — YFinance stock data in tables
- 🤖 **Coordinator Agent** (Gemini) — combines both into coherent analysis

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat` | Send message, get full response |
| `POST` | `/api/chat/stream` | Send message, get SSE stream |
| `GET` | `/api/stock/{ticker}` | Full stock data + price history |
| `GET` | `/api/watchlist/prices?tickers=AAPL,MSFT` | Batch price fetch |
| `GET` | `/health` | Health check |

---

## 🛠️ Tech Stack

**Backend**
- FastAPI + uvicorn
- phidata (multi-agent framework)
- Google Gemini 2.0 Flash
- Groq LLaMA 3.3 70B
- DuckDuckGo search tool
- YFinance

**Frontend**
- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- react-markdown + remark-gfm
- Recharts (charts)
- jsPDF (export)
- Syne + JetBrains Mono fonts

---

## 📝 Example Queries

- `"Summarize analyst recommendations for AAPL"`
- `"What's the latest news about NVIDIA and how might it affect the stock?"`
- `"Compare Tesla vs Ford key financial ratios and valuation multiples"`
- `"Give me Microsoft's latest earnings summary and analyst outlook"`
- `"What are the top performing tech stocks this week?"`

---

## ⚠️ Disclaimer

FinAgent is for **informational and research purposes only**. Not financial advice.
