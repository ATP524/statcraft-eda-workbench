'use client';

import { useState } from 'react';
import { CodeBlock, TabbedCodeBlock } from '@/components/docs/CodeBlock';
import { ArrowRight, ArrowLeft, Zap, Brain, Wrench, CheckCircle, Table, BarChart3, AlertCircle, Info, FileText, MessageSquare, AlertTriangle, Activity } from 'lucide-react';
import Link from 'next/link';

const eventTypes = [
  {
    name: 'response',
    icon: MessageSquare,
    color: 'emerald',
    description: 'Final aggregation event. Last event emitted, contains the complete agent response.',
    example: `{
  "role": "assistant",
  "content": [
    {"type": "text", "text": "Based on the data..."}
  ],
  "warnings": [],
  "metadata": {
    "usage": {
      "tokens_consumed": [...]
    },
    "run_id": "123-456"
  }
}`,
  },
  {
    name: 'response.text.delta',
    icon: Zap,
    color: 'blue',
    description: 'Streaming text token. Use to create a "typewriter" effect.',
    example: `{
  "content_index": 0,
  "text": "Hello",
  "is_elicitation": false
}`,
  },
  {
    name: 'response.text',
    icon: FileText,
    color: 'sky',
    description: 'Complete text block with all deltas aggregated. Includes annotations (citations).',
    example: `{
  "content_index": 0,
  "text": "Lorem ipsum dolor...",
  "annotations": [
    {
      "type": "cortex_search_citation",
      "index": 0,
      "search_result_id": "cs_61987ff6-...",
      "doc_id": "4ac085cb-...",
      "doc_title": "Earnings Report",
      "text": "The revenue for 2025 was..."
    }
  ],
  "is_elicitation": false
}`,
  },
  {
    name: 'response.text.annotation',
    icon: FileText,
    color: 'teal',
    description: 'Streamed when an annotation (citation) is added to text content.',
    example: `{
  "content_index": 0,
  "annotation_index": 0,
  "annotation": {
    "type": "cortex_search_citation",
    "index": 0,
    "search_result_id": "cs_61987ff6-...",
    "doc_id": "4ac085cb-...",
    "doc_title": "Earnings Report",
    "text": "The revenue for 2025 was..."
  }
}`,
  },
  {
    name: 'response.thinking.delta',
    icon: Brain,
    color: 'purple',
    description: 'Agent reasoning token. Shows transparency into the thought process.',
    example: `{
  "content_index": 0,
  "text": "I need to check the sales data...",
  "signature": "abc123"
}`,
  },
  {
    name: 'response.thinking',
    icon: Brain,
    color: 'violet',
    description: 'Complete thinking block with all reasoning deltas aggregated.',
    example: `{
  "content_index": 0,
  "text": "To answer your question I must...",
  "signature": "lorem ipsum"
}`,
  },
  {
    name: 'response.status',
    icon: Activity,
    color: 'gray',
    description: 'Status updates during execution. Values: planning, executing_tool, proceeding_to_answer, etc.',
    example: `{
  "status": "executing_tool",
  "message": "Executing tool \`my_analyst_tool\`"
}`,
  },
  {
    name: 'response.tool_use',
    icon: Wrench,
    color: 'amber',
    description: 'Agent is invoking a tool. Shows which tool and its inputs.',
    example: `{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "type": "cortex_analyst_text_to_sql",
  "name": "my_cortex_analyst_semantic_view",
  "input": {
    "query": "What were sales last quarter?"
  },
  "client_side_execute": false
}`,
  },
  {
    name: 'response.tool_result',
    icon: CheckCircle,
    color: 'green',
    description: 'Result from tool execution. Includes status (success/error) and content.',
    example: `{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "type": "cortex_analyst_text_to_sql",
  "name": "my_cortex_analyst_semantic_view",
  "content": [
    {
      "type": "json",
      "json": {"sql": "SELECT...", "result_set": {...}}
    }
  ],
  "status": "success"
}`,
  },
  {
    name: 'response.tool_result.status',
    icon: Activity,
    color: 'lime',
    description: 'Status update for a specific tool execution in progress.',
    example: `{
  "tool_use_id": "toolu_123",
  "tool_type": "cortex_analyst_text_to_sql",
  "status": "Executing SQL",
  "message": "Executing query 'SELECT * FROM my_table'",
  "details": {}
}`,
  },
  {
    name: 'response.tool_result.analyst.delta',
    icon: Wrench,
    color: 'orange',
    description: 'Cortex Analyst specific streaming delta with SQL, results, and suggestions.',
    example: `{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "tool_type": "cortex_analyst_text_to_sql",
  "tool_name": "my_analyst",
  "delta": {
    "text": "The...",
    "sql": "SELECT...",
    "query_id": "707787a0-...",
    "result_set": {...}
  }
}`,
  },
  {
    name: 'response.table',
    icon: Table,
    color: 'cyan',
    description: 'SQL query results formatted as a table with metadata.',
    example: `{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "query_id": "6ac75378-...",
  "result_set": {
    "statementHandle": "707787a0-...",
    "resultSetMetaData": {
      "partition": 0,
      "numRows": 2,
      "format": "jsonv2",
      "rowType": [
        {"name": "REGION", "type": "VARCHAR"},
        {"name": "SALES", "type": "NUMBER"}
      ]
    },
    "data": [["North", 1000000], ["South", 800000]]
  },
  "title": "Sales by Region"
}`,
  },
  {
    name: 'response.chart',
    icon: BarChart3,
    color: 'indigo',
    description: 'Vega-Lite chart specification for data visualizations.',
    example: `{
  "content_index": 0,
  "tool_use_id": "toolu_123",
  "chart_spec": "{\\"$schema\\":\\"https://vega.github.io/schema/vega-lite/v5.json\\",...}"
}`,
  },
  {
    name: 'response.warning',
    icon: AlertTriangle,
    color: 'yellow',
    description: 'Non-fatal warning. Stream continues after this event.',
    example: `{
  "message": "Unable to fetch tools from MCP server 'foo'. Response quality may be degraded."
}`,
  },
  {
    name: 'metadata',
    icon: Info,
    color: 'rose',
    description: 'Request metadata with message_id. Critical for multi-turn conversations!',
    example: `{
  "metadata": {
    "role": "assistant",
    "message_id": 42,
    "run_id": "123-456"
  }
}`,
  },
  {
    name: 'error',
    icon: AlertCircle,
    color: 'red',
    description: 'Fatal error occurred. Display to user and handle gracefully.',
    example: `{
  "code": "399504",
  "message": "Error during execution",
  "request_id": "61987ff6-6d56-4695-83c0-1e7cfed818c7"
}`,
  },
];

const colorClasses: Record<string, { bg: string; border: string; icon: string; badge: string }> = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800', icon: 'text-blue-600 dark:text-blue-400', badge: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' },
  sky: { bg: 'bg-sky-50 dark:bg-sky-900/20', border: 'border-sky-200 dark:border-sky-800', icon: 'text-sky-600 dark:text-sky-400', badge: 'bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300' },
  teal: { bg: 'bg-teal-50 dark:bg-teal-900/20', border: 'border-teal-200 dark:border-teal-800', icon: 'text-teal-600 dark:text-teal-400', badge: 'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-200 dark:border-purple-800', icon: 'text-purple-600 dark:text-purple-400', badge: 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300' },
  violet: { bg: 'bg-violet-50 dark:bg-violet-900/20', border: 'border-violet-200 dark:border-violet-800', icon: 'text-violet-600 dark:text-violet-400', badge: 'bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-300' },
  gray: { bg: 'bg-gray-50 dark:bg-gray-800', border: 'border-gray-200 dark:border-gray-700', icon: 'text-gray-600 dark:text-gray-400', badge: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', icon: 'text-amber-600 dark:text-amber-400', badge: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300' },
  orange: { bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-200 dark:border-orange-800', icon: 'text-orange-600 dark:text-orange-400', badge: 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300' },
  green: { bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800', icon: 'text-green-600 dark:text-green-400', badge: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' },
  lime: { bg: 'bg-lime-50 dark:bg-lime-900/20', border: 'border-lime-200 dark:border-lime-800', icon: 'text-lime-600 dark:text-lime-400', badge: 'bg-lime-100 dark:bg-lime-900 text-lime-700 dark:text-lime-300' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', icon: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300' },
  cyan: { bg: 'bg-cyan-50 dark:bg-cyan-900/20', border: 'border-cyan-200 dark:border-cyan-800', icon: 'text-cyan-600 dark:text-cyan-400', badge: 'bg-cyan-100 dark:bg-cyan-900 text-cyan-700 dark:text-cyan-300' },
  indigo: { bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-200 dark:border-indigo-800', icon: 'text-indigo-600 dark:text-indigo-400', badge: 'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300' },
  yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', border: 'border-yellow-200 dark:border-yellow-800', icon: 'text-yellow-600 dark:text-yellow-400', badge: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300' },
  rose: { bg: 'bg-rose-50 dark:bg-rose-900/20', border: 'border-rose-200 dark:border-rose-800', icon: 'text-rose-600 dark:text-rose-400', badge: 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300' },
  red: { bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', icon: 'text-red-600 dark:text-red-400', badge: 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300' },
};

export default function SseStreamingPage() {
  const [expandedEvent, setExpandedEvent] = useState<string | null>('response.text.delta');

  return (
    <div className="space-y-8 pb-16 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          SSE Streaming Deep Dive
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Understanding Server-Sent Events and how to process streaming responses from Cortex Agents.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          What is SSE?
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Server-Sent Events (SSE) is a standard for streaming data from server to client over HTTP.
          The agent:run API streams responses by default, allowing token-by-token display.
        </p>
        
        <div className="grid md:grid-cols-4 gap-3">
          {[
            { label: 'Unidirectional', desc: 'Server to client only' },
            { label: 'HTTP-based', desc: 'Works with standard infra' },
            { label: 'Auto-reconnecting', desc: 'Built-in reconnection' },
            { label: 'Text-based', desc: 'Easy to debug' },
          ].map((item) => (
            <div key={item.label} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">{item.label}</h4>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          SSE Format
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Each event has an <code className="text-blue-600 dark:text-blue-400">event:</code> type and a <code className="text-blue-600 dark:text-blue-400">data:</code> payload:
        </p>
        <CodeBlock
          language="http"
          code={`event: response.text.delta
data: {"content_index":0,"text":"Hello"}

event: response.text.delta
data: {"content_index":0,"text":" World"}

event: metadata
data: {"metadata":{"role":"assistant","message_id":42}}

event: response
data: {"role":"assistant","content":[...],"metadata":{...}}

data: [DONE]`}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Event Categories
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Delta Events</h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Single tokens as they&apos;re generated. Use for typewriter effects.
              Examples: <code>response.text.delta</code>, <code>response.thinking.delta</code>
            </p>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">Content Item Events</h3>
            <p className="text-sm text-green-700 dark:text-green-300">
              Complete content blocks from the response array.
              Examples: <code>response.text</code>, <code>response.table</code>, <code>response.chart</code>
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          All Event Types ({eventTypes.length})
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Click on an event type to see its payload structure:
        </p>
        
        <div className="space-y-3">
          {eventTypes.map((event) => {
            const Icon = event.icon;
            const colors = colorClasses[event.color];
            const isExpanded = expandedEvent === event.name;
            
            return (
              <div
                key={event.name}
                className={`border rounded-lg overflow-hidden transition-all ${colors.border}`}
              >
                <button
                  onClick={() => setExpandedEvent(isExpanded ? null : event.name)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${colors.bg} hover:opacity-90`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${colors.icon}`} />
                  <code className={`px-2 py-0.5 rounded text-sm font-medium ${colors.badge}`}>
                    {event.name}
                  </code>
                  <span className="text-sm text-gray-600 dark:text-gray-400 flex-1 truncate">
                    {event.description}
                  </span>
                  <svg
                    className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {isExpanded && (
                  <div className="px-4 py-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
                    <CodeBlock language="json" code={event.example} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Processing Pattern
        </h2>
        
        <TabbedCodeBlock
          title="SSE Consumer"
          tabs={[
            {
              label: 'TypeScript',
              language: 'typescript',
              code: `import { events } from 'fetch-event-stream';

const response = await fetch('/api/agent/run', {
  method: 'POST',
  headers: {
    'Accept': 'text/event-stream',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(request),
});

let streamingText = '';
let messageId = null;

const stream = events(response);
for await (const event of stream) {
  if (event.data === '[DONE]') break;
  
  const data = JSON.parse(event.data);
  
  switch (event.event) {
    case 'response.text.delta':
      streamingText += data.text;
      updateUI(streamingText);
      break;
      
    case 'response.thinking.delta':
      showThinking(data.text);
      break;
      
    case 'response.status':
      showStatus(data.message);
      break;
      
    case 'response.tool_use':
      showToolActivity(data.name, data.input);
      break;
      
    case 'response.table':
      renderTable(data.result_set);
      break;
      
    case 'response.chart':
      renderVegaChart(data.chart_spec);
      break;
      
    case 'response.warning':
      showWarning(data.message);
      break;
      
    case 'metadata':
      messageId = data.metadata.message_id;
      break;
      
    case 'error':
      showError(data.message);
      break;
      
    case 'response':
      // Final aggregation - can use instead of tracking deltas
      finalResponse = data;
      break;
  }
}

// Use messageId for next request
saveParentMessageId(messageId);`
            },
            {
              label: 'Python',
              language: 'python',
              code: `import httpx
import json

async def process_sse_stream(request_body: dict):
    streaming_text = ""
    message_id = None
    
    async with httpx.AsyncClient() as client:
        async with client.stream(
            "POST",
            f"{SNOWFLAKE_URL}/api/v2/cortex/agent:run",
            json=request_body,
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "text/event-stream",
                "Content-Type": "application/json",
            }
        ) as response:
            event_type = None
            
            async for line in response.aiter_lines():
                if line.startswith("event:"):
                    event_type = line[6:].strip()
                elif line.startswith("data:"):
                    data_str = line[5:].strip()
                    
                    if data_str == "[DONE]":
                        break
                    
                    data = json.loads(data_str)
                    
                    if event_type == "response.text.delta":
                        streaming_text += data["text"]
                        update_ui(streaming_text)
                    
                    elif event_type == "response.thinking.delta":
                        show_thinking(data["text"])
                    
                    elif event_type == "response.status":
                        show_status(data["message"])
                    
                    elif event_type == "response.tool_use":
                        show_tool_activity(data["name"], data["input"])
                    
                    elif event_type == "response.table":
                        render_table(data["result_set"])
                    
                    elif event_type == "response.chart":
                        render_vega_chart(data["chart_spec"])
                    
                    elif event_type == "response.warning":
                        show_warning(data["message"])
                    
                    elif event_type == "metadata":
                        message_id = data["metadata"]["message_id"]
                    
                    elif event_type == "error":
                        show_error(data["message"])
                    
                    elif event_type == "response":
                        # Final aggregation event
                        final_response = data
    
    # Use message_id for next request
    return message_id`
            }
          ]}
        />
      </section>

      <section className="space-y-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Best Practices</h3>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1 list-disc list-inside">
            <li><strong>Handle unknown events</strong> - new event types may be added</li>
            <li><strong>Extract message_id from metadata</strong> - critical for multi-turn conversations</li>
            <li><strong>Buffer deltas</strong> - text deltas need concatenation for display</li>
            <li><strong>Show status updates</strong> - improves perceived responsiveness</li>
            <li><strong>Use response event</strong> - if not streaming, wait for final <code>response</code> event</li>
            <li><strong>Handle warnings gracefully</strong> - <code>response.warning</code> is non-fatal, stream continues</li>
          </ul>
        </div>
      </section>

      <section className="space-y-4">
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
          <h3 className="font-semibold text-amber-800 dark:text-amber-200 mb-2">Non-Streaming Mode</h3>
          <p className="text-sm text-amber-700 dark:text-amber-300 mb-2">
            Set <code className="bg-amber-100 dark:bg-amber-800 px-1 rounded">stream: false</code> in request body and <code className="bg-amber-100 dark:bg-amber-800 px-1 rounded">Accept: application/json</code> header to receive a single JSON response instead of SSE.
          </p>
          <p className="text-sm text-amber-700 dark:text-amber-300">
            The response body matches the <code>response</code> event payload structure.
          </p>
        </div>
      </section>

      <div className="flex justify-between pt-4">
        <Link
          href="/api-reference/feedback"
          className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous: feedback
        </Link>
        <Link
          href="/multi-turn"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Next: Multi-Turn
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
