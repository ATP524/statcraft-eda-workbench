"""
FastAPI application for the Cortex Agents API demo.

CONCEPT: Application Structure
------------------------------
This is the main entry point that:
1. Creates the FastAPI application
2. Configures CORS for frontend access
3. Registers API routers
4. Provides health check endpoint

The application serves as a proxy between the React frontend
and the Snowflake Cortex Agents API, handling:
- Authentication via Snow CLI connection
- SSE streaming
- Thread management
- Agent discovery
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.api import agents, threads, run, connections, conversations, docs
from app.db import init_db, close_db


# Create FastAPI app with metadata for documentation
app = FastAPI(
    title="Cortex Agents API Demo",
    description="""
    A demo application showcasing how to interact with Snowflake's Cortex Agents API.
    
    ## Key Concepts Demonstrated
    
    - **SSE Streaming**: Real-time response streaming using Server-Sent Events
    - **Thread Management**: Multi-turn conversation support
    - **Agent Discovery**: Programmatically list and select agents
    
    ## Authentication
    
    This API uses your local Snow CLI connection for authentication.
    Configure via `SNOWFLAKE_CONNECTION_NAME` environment variable.
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)


# Configure CORS
# CONCEPT: CORS for Frontend Access
# ---------------------------------
# Cross-Origin Resource Sharing (CORS) must be configured to allow
# the React frontend (running on a different port) to call our API.
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:3000",  # Default Next.js dev server
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    # CONCEPT: SSE and CORS
    # ---------------------
    # For SSE to work cross-origin, we need to expose certain headers
    expose_headers=["*"],
)


# Register routers
app.include_router(connections.router)
app.include_router(agents.router)
app.include_router(threads.router)
app.include_router(run.router)
app.include_router(conversations.router)
app.include_router(docs.router)


@app.get("/")
async def root():
    """
    Root endpoint with API information.
    """
    return {
        "name": "Cortex Agents API Demo",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "agents": "/api/agents",
            "threads": "/api/threads",
            "run": "/api/agent/run"
        }
    }


@app.get("/health")
async def health_check():
    """
    Health check endpoint.
    
    CONCEPT: Health Checks
    ----------------------
    Essential for:
    - Docker health checks
    - Kubernetes liveness probes
    - Load balancer health checks
    """
    return {"status": "healthy"}


# CONCEPT: Application Lifecycle Events
# -------------------------------------
# FastAPI provides startup/shutdown events for initialization and cleanup

@app.on_event("startup")
async def startup_event():
    """
    Runs when the application starts.
    
    Good place for:
    - Initializing connection pools
    - Loading configuration
    - Warming caches
    """
    print("🚀 Cortex Agents API Demo starting...")
    print(f"📦 Using Snow CLI connection: {settings.snowflake_connection_name}")
    print(f"🌐 Allowing CORS from: {settings.frontend_url}")
    await init_db()
    print("🗄️ Database connection pool initialized")


@app.on_event("shutdown")
async def shutdown_event():
    """
    Runs when the application shuts down.
    
    Good place for:
    - Closing connections
    - Flushing buffers
    - Cleanup tasks
    """
    await close_db()
    print("👋 Cortex Agents API Demo shutting down...")
