.PHONY: help install dev dev-backend dev-frontend docker-up docker-down docker-logs clean

# Default target
help:
	@echo "Cortex Agents API Demo - Available Commands"
	@echo "============================================"
	@echo ""
	@echo "Local Development:"
	@echo "  make install        - Install all dependencies (backend + frontend)"
	@echo "  make dev            - Run both backend and frontend locally"
	@echo "  make dev-backend    - Run only the FastAPI backend"
	@echo "  make dev-frontend   - Run only the Next.js frontend"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up      - Build and start all services with Docker"
	@echo "  make docker-down    - Stop and remove all Docker services"
	@echo "  make docker-logs    - View logs from Docker services"
	@echo "  make docker-rebuild - Rebuild and restart Docker services"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean          - Remove build artifacts and caches"
	@echo "  make check-conn     - Verify Snow CLI connection"
	@echo ""
	@echo "Environment Variables:"
	@echo "  SNOWFLAKE_CONNECTION_NAME - Snow CLI connection to use (default: 'default')"
	@echo ""

# ============================================
# Local Development
# ============================================

install:
	@echo "📦 Installing backend dependencies with uv..."
	cd backend && uv sync
	@echo "📦 Installing frontend dependencies..."
	cd frontend && npm install
	@echo "✅ All dependencies installed!"

dev-backend:
	@echo "🚀 Starting FastAPI backend on http://localhost:8000"
	@echo "📖 API docs at http://localhost:8000/docs"
	cd backend && SNOWFLAKE_CONNECTION_NAME=${SNOWFLAKE_CONNECTION_NAME:-default} \
		uv run uvicorn app.main:app --reload --port 8000

dev-frontend:
	@echo "🚀 Starting Next.js frontend on http://localhost:3000"
	cd frontend && npm run dev

dev:
	@echo "🚀 Starting both services..."
	@echo "   Backend:  http://localhost:8000"
	@echo "   Frontend: http://localhost:3000"
	@echo ""
	@echo "Run in separate terminals:"
	@echo "  Terminal 1: make dev-backend"
	@echo "  Terminal 2: make dev-frontend"

# ============================================
# Docker
# ============================================

docker-up:
	@echo "🐳 Building and starting Docker services..."
	docker-compose up --build -d
	@echo ""
	@echo "✅ Services started!"
	@echo "   Frontend: http://localhost:3000"
	@echo "   Backend:  http://localhost:8000"
	@echo ""
	@echo "View logs with: make docker-logs"

docker-down:
	@echo "🛑 Stopping Docker services..."
	docker-compose down
	@echo "✅ Services stopped!"

docker-logs:
	docker-compose logs -f

docker-rebuild:
	@echo "🔄 Rebuilding Docker services..."
	docker-compose down
	docker-compose up --build -d
	@echo "✅ Services rebuilt and started!"

# ============================================
# Utilities
# ============================================

check-conn:
	@echo "🔍 Checking Snow CLI connections..."
	@snow connection list
	@echo ""
	@echo "Current connection: $${SNOWFLAKE_CONNECTION_NAME:-default}"

clean:
	@echo "🧹 Cleaning up..."
	rm -rf backend/.venv
	rm -rf backend/__pycache__
	rm -rf backend/app/__pycache__
	rm -rf frontend/node_modules
	rm -rf frontend/.next
	@echo "✅ Clean!"
