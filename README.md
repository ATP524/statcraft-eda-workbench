# Understanding the Cortex Agents API

A hands-on demo application that teaches how Snowflake's Cortex Agents API works. Built for teams looking to scale AI agents beyond Snowflake Intelligence to custom client applications serving large audiences.

**Why this exists:** Snowflake Intelligence is great for internal users with Snowflake accounts, and integrations with Teams/Slack extend reach further. But when you need full control over the UX — your branding, your auth, your client — the Cortex Agents API lets you serve thousands of users through a single service account.

This app covers:

- **SSE (Server-Sent Events) streaming** for real-time responses
- **Thread management** for multi-turn conversations
- **Message ID tracking** for conversation continuity
- **Tool orchestration** across Cortex Search, Cortex Analyst, and custom tools
- **Persistence options** including Snowflake Postgres and pg_lake (Iceberg)

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         Next.js Frontend (Docs + Chat)                      │
│  ┌──────────────┐  ┌───────────────────┐  ┌──────────────────────────────┐ │
│  │  Chat UI     │  │ Interactive Docs  │  │ SSE Consumer                 │ │
│  │  /chat       │  │ /(docs)/*         │  │ (fetch-event-stream)         │ │
│  └──────────────┘  └───────────────────┘  └─────────────┬────────────────┘ │
└──────────────────────────────────────────────────────────┼─────────────────┘
                                                           │
                                                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            FastAPI Backend                                   │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────────────────────┐   │
│  │ /api/agents    │  │ /api/threads   │  │ /api/agent/run               │   │
│  │ List agents    │  │ Create/manage  │  │ Proxy SSE stream from        │   │
│  │                │  │ threads        │  │ Cortex Agents API            │   │
│  └────────────────┘  └────────────────┘  └──────────────────────────────┘   │
│  ┌────────────────┐  ┌────────────────┐                                     │
│  │ /api/conns     │  │ /api/convos    │  PostgreSQL (optional persistence)  │
│  │ Snow CLI conns │  │ Conversations  │                                     │
│  └────────────────┘  └────────────────┘                                     │
└──────────────────────────────────────────────────────────┼─────────────────┘
                                                           │
                                                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         Snowflake Cortex                                     │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────────────────────┐   │
│  │ Cortex Search  │  │ Cortex Analyst │  │ Custom Tools (UDFs/SPs)      │   │
│  │ (RAG)          │  │ (Text-to-SQL)  │  │                              │   │
│  └────────────────┘  └────────────────┘  └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Prerequisites

1. **Snow CLI** installed and configured with a connection
   ```bash
   snow connection list
   ```

2. **Python 3.11+** for the backend

3. **Node.js 18+** for the frontend

4. **Docker** (optional, for containerized deployment)

5. **A Cortex Agent** in your Snowflake account (the demo will list available agents)

## Quick Start

Run `make help` to see all available commands.

```bash
# Install all dependencies (backend + frontend)
make install

# Set your Snow CLI connection (optional, defaults to 'default')
export SNOWFLAKE_CONNECTION_NAME=your_connection

# Start everything: database, backend, and frontend
make dev
```

Open http://localhost:3000 for docs, http://localhost:3000/chat for the demo.

### Individual Services

```bash
make dev-db          # Start only PostgreSQL
make dev-backend     # Start only the FastAPI backend (port 8000)
make dev-frontend    # Start only the Next.js frontend (port 3000)
```

### Docker

```bash
make docker-up       # Build and start all services
make docker-down     # Stop everything
make docker-logs     # Tail logs
make docker-rebuild  # Rebuild from scratch
```

### Utilities

```bash
make check-conn      # Verify your Snow CLI connection
make clean           # Remove build artifacts and caches
```

## Interactive Documentation

The frontend includes a built-in documentation site at the root URL with:

- **Core Concepts** — Architecture diagrams, agentic loop visualization, tool orchestration
- **API Reference** — agent:object, agent:run, threads, and feedback endpoints
- **SSE Streaming** — Event types, parsing, and real-time response handling
- **Multi-Turn Conversations** — Thread management, PostgreSQL storage, Snowflake Postgres
- **Live Playground** — Send requests and inspect raw SSE events
- **Best Practices** — Links to the official Cortex Agents production guide

The Chat Demo (`/chat`) is the full working implementation of everything the docs teach.

## Key Concepts

### 1. The `agent:run` API

The core API endpoint for interacting with Cortex Agents:

```
POST /api/v2/databases/{db}/schemas/{schema}/agents/{name}:run
```

Key features:
- **Streams responses as SSE** by default
- **Orchestrates multiple tools** (search, analyst, custom)
- **Maintains context** via threads and message IDs

### 2. SSE Event Types

| Event | Description |
|-------|-------------|
| `response.text.delta` | Streamed text tokens (typewriter effect) |
| `response.thinking.delta` | Agent reasoning tokens |
| `response.tool_use` | Tool invocation notification |
| `response.tool_result` | Tool execution results |
| `response.table` | SQL query result tables |
| `response.chart` | Vega-Lite chart specifications |
| `response.status` | Execution status updates |
| `metadata` | Contains `message_id` for next turn |
| `response` | Final aggregated response |

### 3. Multi-Turn Conversations

```
Turn 1:
  Request:  { thread_id: "abc", parent_message_id: 0, messages: [...] }
  Response: metadata.message_id = 1

Turn 2:
  Request:  { thread_id: "abc", parent_message_id: 1, messages: [...] }
  Response: metadata.message_id = 2

...and so on
```

### 4. Persistence Options

- **Local PostgreSQL** — Standard asyncpg connection for conversation storage
- **Snowflake Postgres** — Fully managed PostgreSQL in Snowflake's AI Data Cloud (same schema, same drivers)
- **pg_lake (Iceberg)** — Query and write to Iceberg tables directly from Postgres for analytics on conversation data

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration from Snow CLI
│   │   ├── api/
│   │   │   ├── agents.py        # List agents endpoint
│   │   │   ├── connections.py   # Snow CLI connection management
│   │   │   ├── conversations.py # Conversation CRUD
│   │   │   ├── threads.py       # Thread management
│   │   │   ├── run.py           # SSE streaming proxy
│   │   │   └── docs.py          # Docs API helpers
│   │   ├── auth/
│   │   │   └── snowflake.py     # Snow CLI connection helper
│   │   ├── db/
│   │   │   └── queries.py       # PostgreSQL queries
│   │   ├── models/
│   │   │   └── schemas.py       # Pydantic models
│   │   └── services/
│   │       └── sse_handler.py   # SSE event parsing
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx           # Root layout
│   │   ├── (docs)/              # Documentation route group
│   │   │   ├── layout.tsx       # Sidebar navigation
│   │   │   ├── page.tsx         # Overview (6-card grid)
│   │   │   ├── concepts/       # Architecture & agentic loop
│   │   │   ├── api-reference/  # agent-object, agent-run, threads, feedback
│   │   │   ├── sse-streaming/  # SSE deep dive
│   │   │   ├── multi-turn/     # Conversations, postgres, threads
│   │   │   └── playground/     # Live API playground
│   │   └── chat/
│   │       └── page.tsx         # Full chat demo
│   ├── components/
│   │   ├── AgentPicker.tsx      # Agent selection dropdown
│   │   ├── ConnectionPicker.tsx # Snow CLI connection picker
│   │   ├── ChatMessage.tsx      # Message rendering
│   │   ├── ChatInput.tsx        # Input with send button
│   │   ├── ConversationList.tsx # Conversation sidebar
│   │   ├── Sidebar.tsx          # Collapsible sidebar
│   │   ├── StatusIndicator.tsx  # Connection status
│   │   └── docs/
│   │       └── CodeBlock.tsx    # Syntax-highlighted code blocks
│   ├── lib/
│   │   ├── hooks/
│   │   │   └── useAgentStream.ts # SSE consumption hook
│   │   └── types/
│   │       ├── agent.ts          # Agent type definitions
│   │       └── conversation.ts   # Conversation types
│   ├── Dockerfile
│   └── package.json
│
├── docs/                         # Supplementary markdown docs
│   ├── 01-concepts.md
│   ├── 02-sse-streaming.md
│   └── 03-multi-turn.md
│
├── docker-compose.yml
├── Makefile
└── .env.example
```

## Learn More

- [Cortex Agents Documentation](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)
- [Cortex Agents Run API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-run)
- [Best Practices for Building Cortex Agents](https://www.snowflake.com/en/developers/guides/best-practices-to-building-cortex-agents)
- [SSE Specification](https://html.spec.whatwg.org/multipage/server-sent-events.html)

## License

Apache 2.0
