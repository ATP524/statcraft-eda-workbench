# Multi-Turn Conversations

This document explains how to maintain conversation context across multiple exchanges with Cortex Agents.

## The Problem

Without context management, each request to an agent is independent:

```
User: "What were sales last quarter?"
Agent: "Sales were $1.2M..."

User: "Break that down by region"
Agent: "I don't have context. What sales are you referring to?"  ❌
```

## The Solution: Threads

Threads maintain conversation history on the server side:

```
User: "What were sales last quarter?"
Agent: "Sales were $1.2M..."  (message_id: 1)

User: "Break that down by region"  (parent_message_id: 1)
Agent: "Here's the regional breakdown..."  ✅
```

## Thread Lifecycle

### 1. Create a Thread

```http
POST /api/v2/cortex/threads
Content-Type: application/json

{}
```

> **Note**: The request body should be empty `{}`. Do NOT include `origin_application` or other fields.

Response:
```json
{
  "thread_id": 59935229605
}
```

> **Important**: `thread_id` is an **integer**, not a UUID string!

### 2. Send First Message

Include `thread_id` and set `parent_message_id` to `0`:

```http
POST /api/v2/databases/{db}/schemas/{schema}/agents/{name}:run
Content-Type: application/json

{
  "thread_id": 59935229605,
  "parent_message_id": 0,
  "messages": [
    {
      "role": "user",
      "content": [{"type": "text", "text": "What were sales last quarter?"}]
    }
  ]
}
```

The response includes a `metadata` event:
```json
{
  "metadata": {
    "role": "assistant",
    "message_id": 1,
    "run_id": "xyz"
  }
}
```

### 3. Send Follow-Up Messages

Use the previous `message_id` as `parent_message_id`:

```http
POST /api/v2/databases/{db}/schemas/{schema}/agents/{name}:run
Content-Type: application/json

{
  "thread_id": 59935229605,
  "parent_message_id": 1,
  "messages": [
    {
      "role": "user",
      "content": [{"type": "text", "text": "Break that down by region"}]
    }
  ]
}
```

### 4. (Optional) Delete Thread

Clean up when conversation ends:

```http
DELETE /api/v2/cortex/threads/{thread_id}
```

## Message ID Flow

```
Turn 1:
  Request:  { thread_id: 59935229605, parent_message_id: 0 }
  Response: metadata.message_id = 1

Turn 2:
  Request:  { thread_id: 59935229605, parent_message_id: 1 }
  Response: metadata.message_id = 2

Turn 3:
  Request:  { thread_id: 59935229605, parent_message_id: 2 }
  Response: metadata.message_id = 3

...and so on
```

## Implementation Pattern

### TypeScript/React

```typescript
interface ConversationState {
  threadId: number | null;  // Integer, not string!
  parentMessageId: number;
}

const [state, setState] = useState<ConversationState>({
  threadId: null,
  parentMessageId: 0,
});

async function createThread(): Promise<number | null> {
  const response = await fetch('/api/threads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),  // Empty body!
  });
  const data = await response.json();
  return data.thread_id;  // Returns integer
}

async function sendMessage(text: string) {
  // Ensure we have a thread
  let threadId = state.threadId;
  if (!threadId) {
    threadId = await createThread();
    if (!threadId) return;
    setState(prev => ({ ...prev, threadId }));
  }
  
  // Send message with thread context
  const request = {
    thread_id: threadId,
    parent_message_id: state.parentMessageId,
    messages: [{ role: 'user', content: [{ type: 'text', text }] }],
  };
  
  const response = await fetch('/api/agent/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  
  // Process SSE events...
  for await (const event of events(response)) {
    if (event.event === 'metadata') {
      const data = JSON.parse(event.data);
      setState(prev => ({
        ...prev,
        parentMessageId: data.metadata.message_id,
      }));
    }
  }
}
```

### Python/FastAPI

```python
class ConversationManager:
    def __init__(self):
        self.thread_id: int | None = None  # Integer type
        self.parent_message_id: int = 0
    
    async def create_thread(self) -> int:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{SNOWFLAKE_URL}/api/v2/cortex/threads",
                headers=get_auth_headers(),
                json={}  # Empty body!
            )
            self.thread_id = response.json()["thread_id"]
            return self.thread_id
    
    async def send_message(self, text: str):
        if not self.thread_id:
            await self.create_thread()
        
        request = {
            "thread_id": self.thread_id,
            "parent_message_id": self.parent_message_id,
            "messages": [
                {"role": "user", "content": [{"type": "text", "text": text}]}
            ]
        }
        
        async with httpx.AsyncClient() as client:
            async with client.stream(...) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data:"):
                        data = json.loads(line[5:])
                        # Extract message_id from metadata event
                        if "metadata" in data:
                            self.parent_message_id = data["metadata"]["message_id"]
```

## Without Threads (Stateless)

You can also maintain context by sending full conversation history:

```json
{
  "messages": [
    {"role": "user", "content": [{"type": "text", "text": "What were sales?"}]},
    {"role": "assistant", "content": [{"type": "text", "text": "Sales were $1.2M"}]},
    {"role": "user", "content": [{"type": "text", "text": "Break down by region"}]}
  ]
}
```

**Trade-offs**:

| Approach | Pros | Cons |
|----------|------|------|
| Threads | Less payload, server-managed history | Requires thread lifecycle management |
| Stateless | Simpler, no thread management | Larger payloads, client-managed history |

## Best Practices

1. **Create threads at conversation start** - Not per-message
2. **Always track parent_message_id** - Critical for context
3. **Handle thread creation failures** - Retry or fall back to stateless
4. **Clean up threads** - Delete when conversation ends
5. **Consider thread expiration** - Threads may expire after inactivity
6. **Use integer types** - thread_id and message_id are integers, not strings

## Common Issues

### 400 Error on Thread Creation

**Symptom**: Thread creation fails with 400 Bad Request

**Cause**: Sending extra fields like `origin_application` in request body

**Fix**: Send empty JSON body `{}`

### Lost Context

**Symptom**: Agent doesn't remember previous messages

**Cause**: Missing or incorrect `parent_message_id`

**Fix**: Ensure you're extracting `message_id` from metadata events

### Thread Not Found

**Symptom**: 404 error on agent:run

**Cause**: Thread expired or was deleted

**Fix**: Create a new thread and start fresh

### Type Errors with thread_id

**Symptom**: Type errors when passing thread_id

**Cause**: Treating thread_id as string instead of number

**Fix**: Use `number` type in TypeScript, `int` in Python

### Inconsistent State

**Symptom**: Agent sees partial history

**Cause**: Race conditions with parallel requests

**Fix**: Serialize requests within a conversation

## Next Steps

- Review the demo code in `frontend/lib/hooks/useAgentStream.ts`
- Experiment with the running demo
- Try building your own agent-powered application!
