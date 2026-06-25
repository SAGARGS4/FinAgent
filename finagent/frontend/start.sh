#!/bin/bash
# Start the FinAgent Next.js frontend

echo "🎨 Starting FinAgent Frontend..."
echo ""

# Check node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Install from https://nodejs.org"
    exit 1
fi

# Install dependencies
echo "📥 Installing dependencies..."
npm install --silent

echo ""
echo "✅ Starting Next.js dev server on http://localhost:3000"
echo ""

npm run dev
