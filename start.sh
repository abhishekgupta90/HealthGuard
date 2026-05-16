#!/bin/bash
# ============================================================
# HealthGuard — Local Startup Script
# Usage: chmod +x start.sh && ./start.sh
# ============================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
RESET='\033[0m'

echo -e "${BOLD}"
echo "  ╔══════════════════════════════════════════════════╗"
echo "  ║          🏥 HealthGuard v1.0.0                   ║"
echo "  ║  Protecting Communities, One Report at a Time   ║"
echo "  ╚══════════════════════════════════════════════════╝"
echo -e "${RESET}"

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# ── Check prerequisites ───────────────────────────────────────
echo -e "${BLUE}Checking prerequisites...${RESET}"

check_cmd() {
  if ! command -v "$1" &>/dev/null; then
    echo -e "${RED}✗ $1 not found. Please install it first.${RESET}"
    exit 1
  fi
  echo -e "${GREEN}✓ $1${RESET}"
}

check_cmd java
check_cmd mvn
check_cmd node
check_cmd npm
check_cmd python3
check_cmd mongod

echo ""

# ── Start MongoDB ─────────────────────────────────────────────
echo -e "${YELLOW}[1/4] Starting MongoDB...${RESET}"
mkdir -p /tmp/healthguard-data
mongod --dbpath /tmp/healthguard-data --fork --logpath /tmp/healthguard-mongo.log \
  2>/dev/null || echo -e "${YELLOW}  MongoDB may already be running${RESET}"
sleep 2
echo -e "${GREEN}  ✓ MongoDB started${RESET}"

# ── Start Flask ML service ────────────────────────────────────
echo -e "${YELLOW}[2/4] Starting Flask ML service (port 5000)...${RESET}"
cd healthguard-ml

if [ ! -d "venv" ]; then
  echo "  Creating Python virtual environment..."
  python3 -m venv venv
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -q -r requirements.txt
nohup python app.py > /tmp/healthguard-ml.log 2>&1 &
ML_PID=$!
echo -e "${GREEN}  ✓ Flask ML started (PID $ML_PID)${RESET}"
cd "$SCRIPT_DIR"
sleep 3

# ── Start Spring Boot backend ─────────────────────────────────
echo -e "${YELLOW}[3/4] Starting Spring Boot backend (port 8080)...${RESET}"
echo -e "  This takes ~30 seconds..."
cd healthguard-backend
nohup mvn spring-boot:run -q > /tmp/healthguard-backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}  ✓ Spring Boot starting (PID $BACKEND_PID)${RESET}"
echo -e "  Waiting for backend to be ready..."
sleep 25

# ── Start React frontend ──────────────────────────────────────
echo -e "${YELLOW}[4/4] Starting React frontend (port 3000)...${RESET}"
cd "$SCRIPT_DIR/healthguard-frontend"

if [ ! -d "node_modules" ]; then
  echo "  Installing npm dependencies (first run only)..."
  npm install --silent
fi

npm start &
FRONTEND_PID=$!
echo -e "${GREEN}  ✓ React frontend starting (PID $FRONTEND_PID)${RESET}"
cd "$SCRIPT_DIR"

# ── Done ──────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}${GREEN}╔══════════════════════════════════════════════╗${RESET}"
echo -e "${BOLD}${GREEN}║  HealthGuard is starting up!                 ║${RESET}"
echo -e "${BOLD}${GREEN}╠══════════════════════════════════════════════╣${RESET}"
echo -e "${BOLD}${GREEN}║  Frontend  → http://localhost:3000           ║${RESET}"
echo -e "${BOLD}${GREEN}║  Backend   → http://localhost:8080           ║${RESET}"
echo -e "${BOLD}${GREEN}║  Swagger   → http://localhost:8080/swagger-ui.html ║${RESET}"
echo -e "${BOLD}${GREEN}║  ML Service→ http://localhost:5000/health    ║${RESET}"
echo -e "${BOLD}${GREEN}╠══════════════════════════════════════════════╣${RESET}"
echo -e "${BOLD}${GREEN}║  Demo: admin@healthguard.in / admin123       ║${RESET}"
echo -e "${BOLD}${GREEN}╚══════════════════════════════════════════════╝${RESET}"
echo ""
echo -e "Logs: /tmp/healthguard-*.log"
echo -e "Press ${RED}Ctrl+C${RESET} to stop all services."

# Wait for Ctrl+C
trap "echo -e '\n${RED}Stopping HealthGuard...${RESET}'; kill $ML_PID $BACKEND_PID $FRONTEND_PID 2>/dev/null; mongod --dbpath /tmp/healthguard-data --shutdown 2>/dev/null; echo 'Goodbye!'; exit 0" SIGINT
wait
