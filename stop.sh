#!/bin/bash
# HealthGuard — Stop all services
echo "🛑 Stopping HealthGuard services..."

pkill -f "spring-boot:run"   2>/dev/null && echo "✓ Backend stopped"   || echo "  Backend not running"
pkill -f "python app.py"     2>/dev/null && echo "✓ ML service stopped" || echo "  ML service not running"
pkill -f "react-scripts"     2>/dev/null && echo "✓ Frontend stopped"   || echo "  Frontend not running"
mongod --dbpath /tmp/healthguard-data --shutdown 2>/dev/null && echo "✓ MongoDB stopped" || echo "  MongoDB not running"

echo "All services stopped."
