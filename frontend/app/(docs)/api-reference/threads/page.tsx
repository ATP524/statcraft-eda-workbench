'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Plus, Search, RefreshCw, List, Trash2, ExternalLink, Copy, Check } from 'lucide-react';
import { TabbedCodeBlock } from '@/components/docs/CodeBlock';

type Operation = 'create' | 'describe' | 'update' | 'list' | 'delete';

const operations: { id: Operation; label: string; method: string; icon: React.ElementType; color: string }[] = [
  { id: 'create', label: 'Create', method: 'POST', icon: Plus, color: 'green' },
  { id: 'describe', label: 'Describe', method: 'GET', icon: Search, color: 'blue' },
  { id: 'update', label: 'Update', method: 'POST', icon: RefreshCw, color: 'amber' },
  { id: 'list', label: 'List', method: 'GET', icon: List, color: 'purple' },
  { id: 'delete', label: 'Delete', method: 'DELETE', icon: Trash2, color: 'red' },
];

const getMethodColor = (method: string) => {
  switch (method) {
    case 'POST': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
    case 'GET': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
    case 'DELETE': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
    default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
  }
};

export default function ThreadsPage() {
  const [selectedOperation, setSelectedOperation] = useState<Operation>('create');
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);

  const currentOp = operations.find(op => op.id === selectedOperation)!;

  const getEndpoint = () => {
    switch (selectedOperation) {
      case 'create':
      case 'list':
        return '/api/v2/cortex/threads';
      case 'describe':
      case 'update':
      case 'delete':
        return '/api/v2/cortex/threads/{id}';
    }
  };

  const copyEndpoint = async () => {
    await navigator.clipboard.writeText(getEndpoint());
    setCopiedEndpoint(true);
    setTimeout(() => setCopiedEndpoint(false), 2000);
  };

  return (
    <div className="space-y-8">
      <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/" className="hover:text-gray-900 dark:hover:text-white">Docs</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/api-reference/agent-object" className="hover:text-gray-900 dark:hover:text-white">API Reference</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-900 dark:text-white font-medium">threads</span>
      </nav>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Threads API
          </h1>
          <a
            href="https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-threads-rest-api"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            Snowflake Docs
          </a>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Create and manage conversation threads for multi-turn interactions with Cortex Agents.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Operations</h2>
        <div className="flex flex-wrap gap-2">
          {operations.map((op) => {
            const Icon = op.icon;
            const isSelected = selectedOperation === op.id;
            return (
              <button
                key={op.id}
                onClick={() => setSelectedOperation(op.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  isSelected
                    ? `bg-${op.color}-100 dark:bg-${op.color}-900/30 text-${op.color}-700 dark:text-${op.color}-400 ring-2 ring-${op.color}-500`
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {op.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {currentOp.label} Thread
        </h2>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Endpoint</h3>
            <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
              <span className={`px-3 py-1 rounded-md text-sm font-bold ${getMethodColor(currentOp.method)}`}>
                {currentOp.method}
              </span>
              <code className="text-sm text-gray-800 dark:text-gray-200 font-mono flex-1 min-w-0 truncate">
                {getEndpoint()}
              </code>
              <button
                onClick={copyEndpoint}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                {copiedEndpoint ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {(selectedOperation === 'describe' || selectedOperation === 'update' || selectedOperation === 'delete') && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Path Parameters</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Parameter</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Type</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Required</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-2 px-3 font-mono text-blue-600 dark:text-blue-400">id</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">integer</td>
                      <td className="py-2 px-3"><span className="text-green-600 dark:text-green-400">required</span></td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">UUID for the thread</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedOperation === 'describe' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Query Parameters</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Parameter</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Type</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Default</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100 dark:border-gray-800">
                      <td className="py-2 px-3 font-mono text-blue-600 dark:text-blue-400">page_size</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">integer</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">20</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">Number of messages to return (max: 100)</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-mono text-blue-600 dark:text-blue-400">last_message_id</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">integer</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">-</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">ID of last message received. Used for pagination offset.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedOperation === 'list' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Query Parameters</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Parameter</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Type</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-2 px-3 font-mono text-blue-600 dark:text-blue-400">origin_application</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">string</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">Filter threads by origin application name</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedOperation === 'create' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Request Body</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Field</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Type</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Required</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-2 px-3 font-mono text-blue-600 dark:text-blue-400">origin_application</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">string</td>
                      <td className="py-2 px-3"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">Name of application creating the thread (max 16 bytes)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedOperation === 'update' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Request Body</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Field</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Type</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Required</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-900 dark:text-white">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-2 px-3 font-mono text-blue-600 dark:text-blue-400">thread_name</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">string</td>
                      <td className="py-2 px-3"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">New name for the thread</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Response</h2>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {selectedOperation === 'create' && (
            <div className="p-6">
              <p className="text-gray-600 dark:text-gray-400 mb-4">Returns the thread UUID as a string.</p>
              <pre className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                <code className="text-sm text-gray-800 dark:text-gray-200">{`"1234567890"`}</code>
              </pre>
            </div>
          )}

          {selectedOperation === 'describe' && (
            <div className="p-6 space-y-4">
              <p className="text-gray-600 dark:text-gray-400">Returns thread metadata and an array of messages.</p>
              <pre className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                <code className="text-sm text-gray-800 dark:text-gray-200">{`{
  "metadata": {
    "thread_id": 1234567890,
    "thread_name": "Support Chat",
    "origin_application": "my_app",
    "created_on": 1717000000000,
    "updated_on": 1717000100000
  },
  "messages": [
    {
      "message_id": 1,
      "parent_id": null,
      "created_on": 1717000000000,
      "role": "user",
      "message_payload": "Hello, I need help.",
      "request_id": "req_001"
    },
    {
      "message_id": 2,
      "parent_id": 1,
      "created_on": 1717000001000,
      "role": "assistant",
      "message_payload": "How can I assist you?",
      "request_id": "req_002"
    }
  ]
}`}</code>
              </pre>
            </div>
          )}

          {selectedOperation === 'update' && (
            <div className="p-6">
              <p className="text-gray-600 dark:text-gray-400 mb-4">Returns the status of the update.</p>
              <pre className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                <code className="text-sm text-gray-800 dark:text-gray-200">{`{"status": "Thread 1234567890 successfully updated."}`}</code>
              </pre>
            </div>
          )}

          {selectedOperation === 'list' && (
            <div className="p-6 space-y-4">
              <p className="text-gray-600 dark:text-gray-400">Returns an array of thread metadata objects.</p>
              <pre className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                <code className="text-sm text-gray-800 dark:text-gray-200">{`[
  {
    "thread_id": 1234567890,
    "thread_name": "Support Chat",
    "origin_application": "my_app",
    "created_on": 1717000000000,
    "updated_on": 1717000100000
  }
]`}</code>
              </pre>
            </div>
          )}

          {selectedOperation === 'delete' && (
            <div className="p-6">
              <p className="text-gray-600 dark:text-gray-400 mb-4">Returns success status when thread is deleted.</p>
              <pre className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                <code className="text-sm text-gray-800 dark:text-gray-200">{`{"success": true}`}</code>
              </pre>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Schemas Reference</h2>
        
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Thread Metadata</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2">
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">thread_id</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer - UUID for the thread</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">thread_name</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string - Name of the thread</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">origin_application</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string - App that created the thread</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">created_on</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer - Creation timestamp (ms since epoch)</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">updated_on</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer - Last update timestamp (ms since epoch)</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Message</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2">
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">message_id</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer - UUID for the message</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">parent_id</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer | null - Parent message UUID</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">created_on</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer - Creation timestamp (ms since epoch)</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">role</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string - &apos;user&apos; or &apos;assistant&apos;</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">message_payload</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string - Message content</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">request_id</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string - Original request ID</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Code Examples</h2>
        
        <TabbedCodeBlock
          title="Thread Operations"
          tabs={[
            {
              label: 'Create Thread',
              language: 'python',
              code: `import httpx

async def create_thread(origin_app: str = None):
    url = f"{SNOWFLAKE_URL}/api/v2/cortex/threads"
    
    body = {}
    if origin_app:
        body["origin_application"] = origin_app
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            url,
            json=body,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        return response.json()  # Returns thread UUID`
            },
            {
              label: 'Describe Thread',
              language: 'python',
              code: `async def describe_thread(
    thread_id: int, 
    page_size: int = 20,
    last_message_id: int = None
):
    url = f"{SNOWFLAKE_URL}/api/v2/cortex/threads/{thread_id}"
    
    params = {"page_size": page_size}
    if last_message_id:
        params["last_message_id"] = last_message_id
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            url,
            params=params,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        return response.json()  # Returns metadata + messages`
            },
            {
              label: 'List Threads',
              language: 'python',
              code: `async def list_threads(origin_app: str = None):
    url = f"{SNOWFLAKE_URL}/api/v2/cortex/threads"
    
    params = {}
    if origin_app:
        params["origin_application"] = origin_app
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            url,
            params=params,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        return response.json()  # Returns array of thread metadata`
            },
            {
              label: 'Delete Thread',
              language: 'python',
              code: `async def delete_thread(thread_id: int):
    url = f"{SNOWFLAKE_URL}/api/v2/cortex/threads/{thread_id}"
    
    async with httpx.AsyncClient() as client:
        response = await client.delete(
            url,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        return response.json()  # Returns {"success": true}`
            },
          ]}
        />
      </section>

      <div className="flex items-center justify-between pt-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          href="/api-reference/agent-run"
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Previous: agent:run</span>
        </Link>
        <Link
          href="/api-reference/feedback"
          className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors font-medium"
        >
          <span>Next: feedback</span>
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
