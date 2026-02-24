# Understanding the Cortex Agents API

A hands-on demo application that teaches how Snowflake's Cortex Agents API works, with emphasis on:

- **SSE (Server-Sent Events) streaming** for real-time responses
- **Thread management** for multi-turn conversations
- **Message ID tracking** for conversation continuity
- **Tool orchestration** across Cortex Search, Cortex Analyst, and custom tools

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              React Frontend                                  │
│  ┌─────────────┐  ┌──────────────────┐  ┌─────────────────────────────────┐ │
│  │  Chat UI    │  │ SSE Consumer     │  │ Thread State Manager            │ │
│  │             │──│ (fetch-event-    │  │ - thread_id                     │ │
│  │             │  │  stream)         │  │ - parent_message_id             │ │
│  └─────────────┘  └────────┬─────────┘  └─────────────────────────────────┘ │
└────────────────────────────┼────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            FastAPI Backend                                   │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────────────────┐   │
│  │ /api/agents     │  │ /api/threads    │  │ /api/agent/run             │   │
│  │ List agents via │  │ Create/manage   │  │ Proxy SSE stream from      │   │
│  │ Snowpark        │  │ threads         │  │ Cortex Agents API          │   │
│  └────────┬────────┘  └────────┬────────┘  └──────────────┬─────────────┘   │
│           │                    │                          │                  │
│           └────────────────────┴──────────────────────────┘                  │
│                                │                                             │
│                    Snow CLI Connection (local)                               │
└────────────────────────────────┼────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         Snowflake Cortex                                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────────────────┐   │
│  │ Cortex Search   │  │ Cortex Analyst  │  │ Custom Tools (UDFs/SPs)    │   │
│  │ (RAG)           │  │ (Text-to-SQL)   │  │                            │   │
│  └─────────────────┘  └─────────────────┘  └────────────────────────────┘   │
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

### Option 1: Docker Compose (Recommended)

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your Snow CLI connection name
# SNOWFLAKE_CONNECTION_NAME=your_connection

# Start both services
docker-compose up --build
```

Open http://localhost:3000

### Option 2: Local Development

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt

# Set your Snow CLI connection
export SNOWFLAKE_CONNECTION_NAME=your_connection

uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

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

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration from Snow CLI
│   │   ├── api/
│   │   │   ├── agents.py        # List agents endpoint
│   │   │   ├── threads.py       # Thread management
│   │   │   └── run.py           # SSE streaming proxy
│   │   ├── auth/
│   │   │   └── snowflake.py     # Snow CLI connection helper
│   │   └── services/
│   │       └── sse_handler.py   # SSE event parsing
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   │   └── page.tsx             # Main chat interface
│   ├── components/
│   │   ├── AgentPicker.tsx      # Agent selection dropdown
│   │   ├── ChatMessage.tsx      # Message rendering
│   │   └── StreamingResponse.tsx
│   ├── lib/
│   │   ├── hooks/
│   │   │   └── useAgentStream.ts
│   │   └── types/
│   │       └── agent.ts
│   ├── Dockerfile
│   └── package.json
│
├── docs/
│   ├── 01-concepts.md
│   ├── 02-sse-streaming.md
│   └── 03-multi-turn.md
│
├── docker-compose.yml
└── .env.example
```

## Learn More

- [Cortex Agents Documentation](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)
- [Cortex Agents Run API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-run)
- [SSE Specification](https://html.spec.whatwg.org/multipage/server-sent-events.html)

## License

Apache 2.0
