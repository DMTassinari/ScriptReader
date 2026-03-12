#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "⚡ Pipeline Builder — starting up"
echo ""

# Install backend deps
if [ ! -d "$ROOT/backend/node_modules" ]; then
  echo "📦 Installing backend dependencies..."
  cd "$ROOT/backend" && npm install
fi

# Install frontend deps
if [ ! -d "$ROOT/frontend/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  cd "$ROOT/frontend" && npm install
fi

echo ""
echo "🚀 Starting backend on http://localhost:3001"
cd "$ROOT/backend" && npm run dev &
BACKEND_PID=$!

echo "🚀 Starting frontend on http://localhost:5173"
cd "$ROOT/frontend" && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Both services running."
echo "   Frontend → http://localhost:5173"
echo "   Backend  → http://localhost:3001"
echo ""
echo "   Press Ctrl+C to stop both."
echo ""

# Forward Ctrl+C to both children
trap 'echo ""; echo "Stopping..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0' INT TERM

wait $BACKEND_PID $FRONTEND_PID
