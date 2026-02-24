# Cortex Agents API Concepts

This document explains the core concepts behind Snowflake's Cortex Agents API.

## What is a Cortex Agent?

A Cortex Agent is an AI-powered assistant that can:

1. **Orchestrate multiple tools** - Combine Cortex Search (RAG), Cortex Analyst (Text-to-SQL), and custom tools
2. **Plan and execute tasks** - Decide which tools to use based on the query
3. **Maintain conversation context** - Remember previous messages in multi-turn conversations
4. **Generate responses** - Use LLMs to produce natural language answers

## Agent Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Cortex Agent                             │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Orchestration LLM                     │   │
│  │                  (claude-4-sonnet, etc.)                 │   │
│  └────────────────────────┬─────────────────────────────────┘   │
│                           │                                     │
│           ┌───────────────┼───────────────┐                     │
│           │               │               │                     │
│           ▼               ▼               ▼                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                │
│  │   Cortex    │ │   Cortex    │ │   Custom    │                │
│  │   Search    │ │   Analyst   │ │   Tools     │                │
│  │   (RAG)     │ │ (Text2SQL)  │ │  (UDF/SP)   │                │
│  └─────────────┘ └─────────────┘ └─────────────┘                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Creating an Agent

Agents can be created via SQL:

```sql
CREATE OR REPLACE CORTEX AGENT my_database.my_schema.my_agent
  COMMENT = 'My helpful agent'
  FROM SPECIFICATION $$
{
  "models": {
    "orchestration": "claude-4-sonnet"
  },
  "instructions": {
    "system": "You are a helpful assistant.",
    "orchestration": "Use search for document questions, analyst for data queries."
  },
  "tools": [
    {
      "tool_spec": {
        "type": "cortex_search",
        "name": "doc_search",
        "description": "Search documentation"
      }
    },
    {
      "tool_spec": {
        "type": "cortex_analyst_text_to_sql",
        "name": "data_analyst",
        "description": "Query structured data"
      }
    }
  ],
  "tool_resources": {
    "doc_search": {
      "name": "my_db.my_schema.my_search_service",
      "max_results": 10
    },
    "data_analyst": {
      "semantic_view": "my_db.my_schema.my_semantic_view"
    }
  }
}
$$;
```

## The `agent:run` API

The core API for interacting with agents:

### Endpoint

```
POST /api/v2/databases/{database}/schemas/{schema}/agents/{name}:run
```

### Request Structure

```json
{
  "thread_id": 59935229605,
  "parent_message_id": 0,
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "What were the sales last quarter?"
        }
      ]
    }
  ],
  "stream": true
}
```

### Key Request Fields

| Field | Type | Description |
|-------|------|-------------|
| `thread_id` | `integer` | Conversation thread identifier (for multi-turn) |
| `parent_message_id` | `integer` | ID of the previous message in the thread (0 for first message) |
| `messages` | `array` | Array of messages to send |
| `stream` | `boolean` | Whether to return SSE events (default: true) |

> **Important**: `thread_id` is an **integer**, not a string/UUID. The API returns large integers like `59935229605`.

## Response Modes

### Streaming (SSE) - Default

When `stream: true` (or omitted), the API returns Server-Sent Events:

```
event: response.status
data: {"message":"Planning the next steps","status":"planning"}

event: response.thinking.delta
data: {"content_index":0,"text":"I need to query the sales data..."}

event: response.tool_use
data: {"tool_use_id":"toolu_123","name":"data_analyst","input":{...}}

event: response.tool_result
data: {"tool_use_id":"toolu_123","status":"success","content":[...]}

event: response.text.delta
data: {"content_index":0,"text":"Based on"}

event: response.text.delta
data: {"content_index":0,"text":" the data"}

event: metadata
data: {"metadata":{"role":"assistant","message_id":42}}

event: response
data: {"role":"assistant","content":[...]}
```

### Non-Streaming (JSON)

When `stream: false`, the API returns a single JSON response:

```json
{
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Based on the data, sales last quarter were $1.2M..."
    }
  ]
}
```

## Tool Types

### Cortex Search

Retrieves information from unstructured data using vector search.

```json
{
  "tool_spec": {
    "type": "cortex_search",
    "name": "my_search",
    "description": "Search product documentation"
  }
}
```

### Cortex Analyst

Converts natural language to SQL and executes queries.

```json
{
  "tool_spec": {
    "type": "cortex_analyst_text_to_sql",
    "name": "my_analyst",
    "description": "Query sales data"
  }
}
```

### Custom Tools (Generic)

Calls user-defined functions or stored procedures.

```json
{
  "tool_spec": {
    "type": "generic",
    "name": "web_search",
    "description": "Search the web",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": {"type": "string"}
      },
      "required": ["query"]
    }
  }
}
```

## Next Steps

- [SSE Streaming Deep Dive](./02-sse-streaming.md)
- [Multi-Turn Conversations](./03-multi-turn.md)
