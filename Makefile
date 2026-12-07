.PHONY: help install dev dev-db dev-db-stop dev-backend dev-frontend docker-up docker-down docker-logs clean

# Defaults; override via environment or `make VAR=value`
SNOWFLAKE_CONNECTION_NAME ?= default
DATABASE_URL ?= postgresql://demo:demo@localhost:5434/cortex_demo

# Default target
help:
	@echo "Cortex Agents API Demo - Available Commands"
	@echo "============================================"
	@echo ""
	@echo "Local Development:"
	@echo "  make install        - Install all dependencies (backend + frontend)"
	@echo "  make dev            - Run database, backend, and frontend locally"
	@echo "  make dev-db         - Start only the PostgreSQL database"
	@echo "  make dev-db-stop    - Stop the PostgreSQL database"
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
	@echo "  DATABASE_URL              - Postgres URL (default: Docker Postgres on localhost:5434)"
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
	cd backend && SNOWFLAKE_CONNECTION_NAME="$(SNOWFLAKE_CONNECTION_NAME)" DATABASE_URL="$(DATABASE_URL)" \
		uv run uvicorn app.main:app --reload --port 8000

dev-frontend:
	@echo "🚀 Starting Next.js frontend on http://localhost:3000"
	cd frontend && npm run dev

dev-db:
	@echo "🐘 Starting PostgreSQL database..."
	docker-compose up -d postgres
	@echo "⏳ Waiting for database to be ready..."
	@until docker-compose exec -T postgres pg_isready -U demo -d cortex_demo > /dev/null 2>&1; do sleep 1; done
	@echo "✅ Database ready!"

dev-db-stop:
	@echo "🛑 Stopping PostgreSQL database..."
	docker-compose stop postgres

dev:
	@echo "🚀 Starting all services for local development..."
	@echo "   Database: PostgreSQL on localhost:5434"
	@echo "   Backend:  http://localhost:8000"
	@echo "   Frontend: http://localhost:3000"
	@echo ""
	@docker-compose up -d postgres
	@echo "⏳ Waiting for database to be ready..."
	@until docker-compose exec -T postgres pg_isready -U demo -d cortex_demo > /dev/null 2>&1; do sleep 1; done
	@echo "✅ Database ready!"
	@echo ""
	@trap 'kill 0' EXIT; \
	(cd backend && DATABASE_URL="$(DATABASE_URL)" SNOWFLAKE_CONNECTION_NAME="$(SNOWFLAKE_CONNECTION_NAME)" uv run uvicorn app.main:app --reload --port 8000) & \
	(cd frontend && npm run dev) & \
	wait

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
