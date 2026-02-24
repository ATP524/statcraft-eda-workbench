# SSE Streaming Deep Dive

This document explains how Server-Sent Events (SSE) streaming works with the Cortex Agents API.

## What is SSE?

Server-Sent Events (SSE) is a standard for streaming data from server to client over HTTP. Unlike WebSockets, SSE is:

- **Unidirectional** - Server to client only
- **HTTP-based** - Works with standard HTTP infrastructure
- **Auto-reconnecting** - Built-in reconnection support
- **Text-based** - Easy to debug

## SSE Format

Each event has this structure:

```
event: <event_type>
data: <json_payload>

event: <next_event_type>
data: <next_payload>

```

Events are separated by blank lines. The data field contains JSON.

## Event Types

### `response.text.delta`

**Purpose**: Streaming text content, token by token.

**Use case**: Create a "typewriter" effect showing text as it's generated.

```json
{
  "content_index": 0,
  "text": "Hello",
  "is_elicitation": false
}
```

**Code example**:
```typescript
case 'response.text.delta':
  const delta = data as TextDeltaEvent;
  streamingText += delta.text;
  updateUI(streamingText);
  break;
```

### `response.thinking.delta`

**Purpose**: Streaming agent reasoning tokens.

**Use case**: Show transparency into agent's thought process.

```json
{
  "content_index": 0,
  "text": "I need to check the sales data...",
  "signature": "abc123"
}
```

**UI Display**: This demo shows thinking in a collapsible purple block with a 🧠 brain icon.

### `response.status`

**Purpose**: Status updates during execution.

**Use case**: Show progress indicators.

```json
{
  "status": "planning",
  "message": "Planning the next steps"
}
```

Common statuses:
- `planning` - Agent is deciding what to do
- `executing_tool` - Running a tool
- `reasoning_agent_stop` - Finished reasoning
- `proceeding_to_answer` - Generating final answer

### `response.tool_use`

**Purpose**: Agent is invoking a tool.

**Use case**: Show which tool is being used and its inputs.

```json
{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "type": "cortex_analyst_text_to_sql",
  "name": "sales_analyst",
  "input": {
    "query": "What were sales last quarter?"
  },
  "client_side_execute": false
}
```

**UI Display**: This demo shows tool usage in a collapsible blue block with a 🔧 wrench icon.

### `response.tool_result`

**Purpose**: Result from tool execution.

**Use case**: Display tool outputs and status.

```json
{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "type": "cortex_analyst_text_to_sql",
  "name": "sales_analyst",
  "content": [
    {
      "type": "json",
      "json": {
        "sql": "SELECT SUM(amount) FROM sales WHERE...",
        "result_set": {...}
      }
    }
  ],
  "status": "success"
}
```

**UI Display**: This demo shows results in a collapsible green (success) or red (error) block with ✅/❌ icons.

### `response.table`

**Purpose**: SQL query results formatted as a table.

**Use case**: Render data tables in UI.

```json
{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "query_id": "abc-123",
  "result_set": {
    "resultSetMetaData": {
      "numRows": 10,
      "rowType": [
        {"name": "REGION", "type": "VARCHAR"},
        {"name": "SALES", "type": "NUMBER"}
      ]
    },
    "data": [
      ["North", 1000000],
      ["South", 800000]
    ]
  },
  "title": "Sales by Region"
}
```

**UI Display**: This demo shows tables in a collapsible amber block with column headers and data rows.

### `response.chart`

**Purpose**: Vega-Lite chart specification.

**Use case**: Render data visualizations.

```json
{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "chart_spec": "{\"$schema\":\"https://vega.github.io/schema/vega-lite/v5.json\",...}"
}
```

**UI Display**: This demo shows charts in a collapsible indigo block (spec preview).

### `metadata`

**Purpose**: Request metadata including message ID.

**Use case**: Track message IDs for multi-turn conversations.

```json
{
  "metadata": {
    "role": "assistant",
    "message_id": 42,
    "run_id": "abc-123"
  }
}
```

**Critical**: Extract `message_id` and use as `parent_message_id` in next request.

### `response`

**Purpose**: Final aggregated response (last event).

**Use case**: Get complete response without processing deltas.

```json
{
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Based on the data, sales last quarter were $1.2M..."
    }
  ],
  "metadata": {
    "usage": {...}
  }
}
```

### `error`

**Purpose**: Fatal error occurred.

**Use case**: Display error to user.

```json
{
  "code": "399504",
  "message": "Error during execution",
  "request_id": "abc-123"
}
```

## Processing Pattern

```typescript
import { events } from 'fetch-event-stream';

const response = await fetch('/api/agent/run', {
  method: 'POST',
  headers: {
    'Accept': 'text/event-stream',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(request),
});

let streamingText = '';
let thinkingText = '';
let messageId = null;
const toolEvents = [];

const stream = events(response);
for await (const event of stream) {
  if (event.data === '[DONE]') break;
  
  const data = JSON.parse(event.data);
  
  switch (event.event) {
    case 'response.text.delta':
      streamingText += data.text;
      updateTextUI(streamingText);
      break;

    case 'response.thinking.delta':
      thinkingText += data.text;
      updateThinkingUI(thinkingText);
      break;
      
    case 'response.status':
      showStatus(data.message);
      break;

    case 'response.tool_use':
      toolEvents.push({ type: 'tool_use', data });
      showToolUse(data.name, data.input);
      break;

    case 'response.tool_result':
      toolEvents.push({ type: 'tool_result', data });
      showToolResult(data.name, data.status, data.content);
      break;

    case 'response.table':
      showTable(data.result_set, data.title);
      break;
      
    case 'metadata':
      messageId = data.metadata.message_id;
      break;
      
    case 'error':
      showError(data.message);
      break;
  }
}

// Use messageId for next request
saveParentMessageId(messageId);
```

## Python Backend Example

```python
import httpx
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

@app.post("/api/agent/run")
async def run_agent(request: dict):
    async def event_generator():
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream(
                "POST",
                f"{SNOWFLAKE_URL}/api/v2/databases/{db}/schemas/{schema}/agents/{name}:run",
                headers={"Accept": "text/event-stream", ...},
                json=request
            ) as response:
                async for line in response.aiter_lines():
                    yield f"{line}\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream"
    )
```

## Best Practices

1. **Always handle unknown events** - New event types may be added
2. **Extract message_id from metadata** - Critical for multi-turn
3. **Buffer partial responses** - Text deltas need concatenation
4. **Show status updates** - Improves user experience
5. **Handle errors gracefully** - Display user-friendly messages
6. **Display tool activity** - Show thinking, tool use, and results for transparency

## Next Steps

- [Multi-Turn Conversations](./03-multi-turn.md)
