'use client';

import { CodeBlock, TabbedCodeBlock } from '@/components/docs/CodeBlock';
import { ArrowRight, ArrowLeft, ArrowDown, Hash, RefreshCw, Lightbulb, GitBranch, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function ThreadManagementPage() {
  return (
    <div className="space-y-8 pb-16 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Thread Management
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Managing conversation state with threads and message IDs.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-blue-500" />
          Why Threads?
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Threads enable the agent to remember previous messages without you sending the entire chat history. Snowflake stores the conversation server-side.
        </p>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2 flex items-center gap-2">
              <span className="text-lg">❌</span> Without Threads
            </h4>
            <ul className="text-sm text-red-700 dark:text-red-300 space-y-1 list-disc list-inside">
              <li>Send full history each request</li>
              <li>Payload size grows linearly</li>
              <li>Cost increases per message</li>
              <li>Context limit hit faster</li>
            </ul>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2 flex items-center gap-2">
              <span className="text-lg">✅</span> With Threads
            </h4>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-1 list-disc list-inside">
              <li>Send only new message</li>
              <li>Fixed payload size</li>
              <li>Optimized cost</li>
              <li>Server manages history</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          The Thread Flow
        </h2>
        
        <div className="space-y-2">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Step 1: Create Thread</h3>
            <CodeBlock
              language="json"
              code={`POST /api/v2/cortex/threads

Response: { "thread_id": 59935229605 }`}
            />
          </div>

          <div className="flex justify-center py-1">
            <ArrowDown className="w-5 h-5 text-blue-500" />
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Step 2: First Message</h3>
            <CodeBlock
              language="json"
              code={`POST /agent:run
{
  "thread_id": 59935229605,
  "parent_message_id": 0,  // First message = 0
  "messages": [...]
}

Response SSE: {"metadata":{"message_id": 42}}  ← Save this!`}
            />
          </div>

          <div className="flex justify-center py-1">
            <ArrowDown className="w-5 h-5 text-blue-500" />
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Step 3: Follow-up Message</h3>
            <CodeBlock
              language="json"
              code={`POST /agent:run
{
  "thread_id": 59935229605,
  "parent_message_id": 42,  // ← Use the saved ID
  "messages": [...]
}

Response SSE: {"metadata":{"message_id": 87}}`}
            />
          </div>

          <div className="flex justify-center py-1">
            <ArrowDown className="w-5 h-5 text-blue-500" />
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Step 4: Continue the Chain...</h3>
            <CodeBlock
              language="json"
              code={`POST /agent:run
{
  "thread_id": 59935229605,
  "parent_message_id": 87,  // ← Use previous message_id
  "messages": [...]
}

Response SSE: {"metadata":{"message_id": 120}}`}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Hash className="w-6 h-6 text-blue-500" />
          Key Identifiers
        </h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Field</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Type</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Description</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              <tr>
                <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">thread_id</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">integer</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Unique conversation identifier</td>
                <td className="py-3 px-4 font-mono text-gray-600">59935229605</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-purple-600 dark:text-purple-400">parent_message_id</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">integer</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Previous message ID (0 for first)</td>
                <td className="py-3 px-4 font-mono text-gray-600">0, 42, 87</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-green-600 dark:text-green-400">message_id</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">integer</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Response message ID (from metadata)</td>
                <td className="py-3 px-4 font-mono text-gray-600">42</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
          <div className="flex gap-2">
            <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <p className="text-sm text-amber-800 dark:text-amber-200">
              <strong>Pro tip:</strong> These are <strong>integers</strong>, not UUIDs! Don't parse them as strings in typed languages. 
              They can be very large numbers like <code className="bg-amber-100 dark:bg-amber-800 px-1 rounded">59935229605</code>.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Step 1: Create a Thread
        </h2>
        
        <TabbedCodeBlock
          title="Create Thread"
          tabs={[
            {
              label: 'Python',
              language: 'python',
              code: `import httpx

async def create_thread(token: str) -> int:
    """Create a new conversation thread."""
    url = f"{SNOWFLAKE_URL}/api/v2/cortex/threads"
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            url,
            headers={"Authorization": f"Bearer {token}"},
            json={}  # Empty body
        )
        response.raise_for_status()
        
        data = response.json()
        return data["thread_id"]  # Returns integer like 59935229605
        
thread_id = await create_thread(token)
print(f"Created thread: {thread_id}")`,
            },
            {
              label: 'TypeScript',
              language: 'typescript',
              code: `interface ThreadResponse {
  thread_id: number;  // Note: number, not string!
}

async function createThread(token: string): Promise<number> {
  const response = await fetch(
    \`\${SNOWFLAKE_URL}/api/v2/cortex/threads\`,
    {
      method: 'POST',
      headers: {
        'Authorization': \`Bearer \${token}\`,
        'Content-Type': 'application/json',
      },
      body: '{}',  // Empty body
    }
  );
  
  const data: ThreadResponse = await response.json();
  return data.thread_id;
}

const threadId = await createThread(token);
console.log(\`Created thread: \${threadId}\`);`,
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Step 2: Track Message IDs
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Extract <code className="text-blue-600 dark:text-blue-400">message_id</code> from the <code className="text-blue-600 dark:text-blue-400">metadata</code> SSE event and use it as the next request's <code className="text-blue-600 dark:text-blue-400">parent_message_id</code>:
        </p>
        
        <TabbedCodeBlock
          title="Track Message IDs"
          tabs={[
            {
              label: 'TypeScript',
              language: 'typescript',
              code: `class ConversationState {
  threadId: number;
  parentMessageId: number = 0;
  
  constructor(threadId: number) {
    this.threadId = threadId;
  }
  
  async sendMessage(text: string): Promise<string> {
    const response = await runAgent({
      thread_id: this.threadId,
      parent_message_id: this.parentMessageId,
      messages: [{ role: 'user', content: [{ type: 'text', text }] }],
    });
    
    let fullText = '';
    
    for await (const event of response.events()) {
      if (event.event === 'response.text.delta') {
        fullText += event.data.text;
      }
      
      // Extract and save the new message ID
      if (event.event === 'metadata') {
        this.parentMessageId = event.data.metadata.message_id;
      }
    }
    
    return fullText;
  }
}

// Usage
const convo = new ConversationState(59935229605);
await convo.sendMessage("What's the weather?");     // parent_message_id: 0
await convo.sendMessage("How about tomorrow?");     // parent_message_id: 42
await convo.sendMessage("Thanks!");                  // parent_message_id: 87`,
            },
            {
              label: 'Python',
              language: 'python',
              code: `class ConversationState:
    def __init__(self, thread_id: int):
        self.thread_id = thread_id
        self.parent_message_id = 0
    
    async def send_message(self, text: str) -> str:
        full_text = ""
        
        async with httpx.AsyncClient() as client:
            async with client.stream(
                "POST",
                f"{SNOWFLAKE_URL}/api/v2/cortex/agent:run",
                headers={"Authorization": f"Bearer {token}"},
                json={
                    "thread_id": self.thread_id,
                    "parent_message_id": self.parent_message_id,
                    "messages": [{
                        "role": "user",
                        "content": [{"type": "text", "text": text}]
                    }],
                },
            ) as response:
                async for line in response.aiter_lines():
                    if line.startswith("event:"):
                        event_type = line[6:].strip()
                    elif line.startswith("data:"):
                        data = json.loads(line[5:].strip())
                        
                        if event_type == "response.text.delta":
                            full_text += data.get("text", "")
                        
                        if event_type == "metadata":
                            self.parent_message_id = (
                                data["metadata"]["message_id"]
                            )
        
        return full_text

# Usage
convo = ConversationState(59935229605)
await convo.send_message("What's the weather?")   # parent_message_id: 0
await convo.send_message("How about tomorrow?")   # parent_message_id: 42`,
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-green-500" />
          Conversation Reset
        </h2>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">New Thread</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Create a fresh thread to start over completely.
            </p>
            <CodeBlock
              language="typescript"
              code={`const newThreadId = await createThread();
state.threadId = newThreadId;
state.parentMessageId = 0;`}
            />
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <GitBranch className="w-4 h-4" />
              Branch Point
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Set parent_message_id to an earlier message to branch.
            </p>
            <CodeBlock
              language="typescript"
              code={`// Go back to message 42 and try different direction
state.parentMessageId = 42;
await state.sendMessage("Different question");`}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Persistence Patterns
        </h2>
        
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Database Persistence</h4>
            <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
              Store thread/message IDs in your database to resume conversations across sessions. 
              See how this app does it on the <Link href="/multi-turn/postgres" className="underline font-semibold">PostgreSQL Storage</Link> page.
            </p>
            <CodeBlock
              language="python"
              code={`await db.execute("""
    INSERT INTO conversations (user_id, thread_id, last_message_id)
    VALUES ($1, $2, $3)
    ON CONFLICT (user_id, thread_id) 
    DO UPDATE SET last_message_id = $3
""", user_id, thread_id, message_id)`}
            />
          </div>
          
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">Session-Based</h4>
            <p className="text-sm text-purple-700 dark:text-purple-300 mb-3">
              For simple apps, store in session/cookies. Reset on logout.
            </p>
            <CodeBlock
              language="typescript"
              code={`const [threadId, setThreadId] = useState<number | null>(null);
const [parentMessageId, setParentMessageId] = useState(0);

// Create thread on first message if none exists
if (!threadId) {
  const newThreadId = await createThread();
  setThreadId(newThreadId);
}`}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-between pt-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          href="/multi-turn/postgres"
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: PostgreSQL Storage</span>
        </Link>
        <Link
          href="/playground"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <span>Next: Playground</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
