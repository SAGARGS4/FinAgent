import os
import json
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from phi.agent import Agent
from phi.model.groq import Groq
from phi.model.google import Gemini
from phi.tools.duckduckgo import DuckDuckGo
from phi.tools.yfinance import YFinanceTools

load_dotenv()

app = FastAPI(title="FinAgent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Agents ────────────────────────────────────────────────────────────────────

web_search_agent = Agent(
    name="Web Search Agent",
    role="Search the web for financial information and news",
    model=Groq(id="llama-3.3-70b-versatile"),
    tools=[DuckDuckGo()],
    instructions=[
        "Always include sources with URLs",
        "Focus on financial and market news",
        "Keep responses concise and relevant",
    ],
    show_tool_calls=False,
    markdown=True,
)

financial_data_agent = Agent(
    name="Financial Data Agent",
    model=Groq(id="llama-3.3-70b-versatile"),
    tools=[
        YFinanceTools(
            stock_price=True,
            analyst_recommendations=True,
            company_news=True,
            stock_fundamentals=True,
            income_statements=True,
            key_financial_ratios=True,
        )
    ],
    instructions=[
        "Use markdown tables to display financial data",
        "Include key metrics: P/E ratio, market cap, 52-week range",
        "Provide analyst recommendation breakdown (buy/hold/sell counts)",
        "Keep responses concise and data-driven",
    ],
    show_tool_calls=False,
    markdown=True,
)

main_agent = Agent(
    team=[web_search_agent, financial_data_agent],
    model=Groq(id="llama-3.3-70b-versatile"),
    instructions=[
        "Always include sources",
        "Use markdown tables to display financial data",
        "Combine web news and financial data in a coherent response",
        "Highlight key insights and risks",
        "Format numbers with commas and appropriate units (B for billions, M for millions)",
    ],
    show_tool_calls=False,
    markdown=True,
)

# ── Request/Response Models ───────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str

class StockDataRequest(BaseModel):
    ticker: str

# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {"status": "FinAgent API running", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.post("/api/chat")
async def chat(request: ChatRequest):
    """Non-streaming chat endpoint."""
    try:
        run_response = main_agent.run(request.message)
        response_text = ""
        if hasattr(run_response, "content"):
            response_text = run_response.content or ""
        elif isinstance(run_response, str):
            response_text = run_response
        else:
            response_text = str(run_response)
        return ChatResponse(response=response_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/chat/stream")
async def chat_stream(request: ChatRequest):
    """Streaming chat endpoint using SSE."""

    async def generate():
        try:
            buffer = ""
            for chunk in main_agent.run(request.message, stream=True):
                if hasattr(chunk, "content") and chunk.content:
                    text = chunk.content
                    buffer += text
                    data = json.dumps({"chunk": text, "done": False})
                    yield f"data: {data}\n\n"
                    await asyncio.sleep(0)
            # Signal completion
            yield f"data: {json.dumps({'chunk': '', 'done': True, 'full': buffer})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/api/stock/{ticker}")
async def get_stock_data(ticker: str):
    """Fetch stock price history for charting."""
    try:
        import yfinance as yf
        stock = yf.Ticker(ticker.upper())

        # 6-month daily price history
        hist = stock.history(period="6mo")
        price_history = []
        for date, row in hist.iterrows():
            price_history.append({
                "date": date.strftime("%Y-%m-%d"),
                "open": round(float(row["Open"]), 2),
                "high": round(float(row["High"]), 2),
                "low": round(float(row["Low"]), 2),
                "close": round(float(row["Close"]), 2),
                "volume": int(row["Volume"]),
            })

        # Current info
        info = stock.info
        recommendations = stock.recommendations

        analyst_data = {"buy": 0, "hold": 0, "sell": 0, "strongBuy": 0, "strongSell": 0}
        if recommendations is not None and not recommendations.empty:
            latest = recommendations.iloc[-5:] if len(recommendations) >= 5 else recommendations
            for _, row in latest.iterrows():
                for col in ["strongBuy", "buy", "hold", "sell", "strongSell"]:
                    if col in row:
                        analyst_data[col] = analyst_data.get(col, 0) + int(row[col])

        return {
            "ticker": ticker.upper(),
            "name": info.get("longName", ticker.upper()),
            "currentPrice": info.get("currentPrice") or info.get("regularMarketPrice"),
            "previousClose": info.get("previousClose"),
            "marketCap": info.get("marketCap"),
            "peRatio": info.get("trailingPE"),
            "week52High": info.get("fiftyTwoWeekHigh"),
            "week52Low": info.get("fiftyTwoWeekLow"),
            "dividendYield": info.get("dividendYield"),
            "sector": info.get("sector"),
            "industry": info.get("industry"),
            "priceHistory": price_history,
            "analystRecommendations": analyst_data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/watchlist/prices")
async def get_watchlist_prices(tickers: str):
    """Fetch current prices for multiple tickers (comma-separated)."""
    try:
        import yfinance as yf
        ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
        results = {}
        for ticker in ticker_list:
            try:
                stock = yf.Ticker(ticker)
                info = stock.info
                price = info.get("currentPrice") or info.get("regularMarketPrice")
                prev = info.get("previousClose")
                change_pct = ((price - prev) / prev * 100) if price and prev else None
                results[ticker] = {
                    "price": price,
                    "change": round(change_pct, 2) if change_pct is not None else None,
                    "name": info.get("shortName", ticker),
                }
            except Exception:
                results[ticker] = {"price": None, "change": None, "name": ticker}
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
