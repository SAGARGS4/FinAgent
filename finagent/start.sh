#!/bin/bash
# Start both FinAgent backend and frontend

echo ""
echo "╔══════════════════════════════════╗"
echo "║     📈  FinAgent  🤖             ║"
echo "║  Multi-Agent Finance Research    ║"
echo "╚══════════════════════════════════╝"
echo ""

# Check prerequisites
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found"
    exit 1
fi

# Check .env
if [ ! -f "backend/.env" ]; then
    echo "⚠️  backend/.env not found"
    echo "Run: cp backend/.env.example backend/.env"
    echo "Then add your GOOGLE_API_KEY and GROQ_API_KEY"
    exit 1
fi

echo "🚀 Starting backend (port 8000)..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt -q
uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
deactivate
cd ..

echo "🎨 Starting frontend (port 3000)..."
cd frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ FinAgent is running!"
echo "   Frontend → http://localhost:3000"
echo "   Backend  → http://localhost:8000"
echo "   API Docs → http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for Ctrl+C
trap "echo ''; echo 'Stopping...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM
wait
