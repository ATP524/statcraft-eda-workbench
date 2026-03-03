'use client';

import { useState } from 'react';
import { CodeBlock, TabbedCodeBlock } from '@/components/docs/CodeBlock';
import { ArrowRight, ArrowLeft, Globe, Key, FileJson, Timer, Zap, ChevronDown, ChevronRight, Info, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function AgentRunPage() {
  const [threadId, setThreadId] = useState('59935229605');
  const [parentMessageId, setParentMessageId] = useState('0');
  const [messageText, setMessageText] = useState('What were the sales last quarter?');
  const [streamEnabled, setStreamEnabled] = useState(true);
  const [toolChoiceType, setToolChoiceType] = useState<'auto' | 'required' | 'tool'>('auto');
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [budgetSeconds, setBudgetSeconds] = useState('');
  const [budgetTokens, setBudgetTokens] = useState('');
  const [endpointType, setEndpointType] = useState<'with-agent' | 'without-agent'>('with-agent');

  const buildRequestBody = () => {
    const body: Record<string, unknown> = {
      thread_id: parseInt(threadId) || 0,
      parent_message_id: parseInt(parentMessageId) || 0,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: messageText,
            },
          ],
        },
      ],
    };

    if (!streamEnabled) {
      body.stream = false;
    }

    if (toolChoiceType !== 'auto' || selectedTools.length > 0) {
      body.tool_choice = {
        type: toolChoiceType,
        ...(selectedTools.length > 0 && { name: selectedTools }),
      };
    }

    if (budgetSeconds || budgetTokens) {
      const budget: Record<string, number> = {};
      if (budgetSeconds) budget.seconds = parseInt(budgetSeconds);
      if (budgetTokens) budget.tokens = parseInt(budgetTokens);
      body.orchestration = { budget };
    }

    return body;
  };

  const requestJson = JSON.stringify(buildRequestBody(), null, 2);

  return (
    <div className="space-y-10 pb-16 md:pb-0">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
          <Link href="/api-reference" className="hover:text-gray-700 dark:hover:text-gray-200">API Reference</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 dark:text-white">agent:run</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Agent Run API
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Send messages to an agent and receive streaming or non-streaming responses.
        </p>
      </div>

      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
        <Timer className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
            Request Timeout: 15 minutes
          </p>
          <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
            Requests to the Cortex Agent REST API time out after 15 minutes.
          </p>
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Two Methods to Call agent:run
        </h2>
        
        <div className="grid lg:grid-cols-2 gap-4">
          <button
            onClick={() => setEndpointType('with-agent')}
            className={`p-5 rounded-xl border-2 text-left transition-all ${
              endpointType === 'with-agent'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                endpointType === 'with-agent' ? 'border-blue-500' : 'border-gray-400'
              }`}>
                {endpointType === 'with-agent' && (
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                )}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">With Agent Object</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Reference a pre-built agent object stored in Snowflake.
            </p>
            <code className="text-xs bg-gray-900 text-gray-100 px-2 py-1 rounded block overflow-x-auto">
              POST /api/v2/databases/{'{db}'}/schemas/{'{schema}'}/agents/{'{name}'}:run
            </code>
          </button>

          <button
            onClick={() => setEndpointType('without-agent')}
            className={`p-5 rounded-xl border-2 text-left transition-all ${
              endpointType === 'without-agent'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                endpointType === 'without-agent' ? 'border-blue-500' : 'border-gray-400'
              }`}>
                {endpointType === 'without-agent' && (
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                )}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Without Agent Object</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Provide the full configuration inline in the request body.
            </p>
            <code className="text-xs bg-gray-900 text-gray-100 px-2 py-1 rounded block overflow-x-auto">
              POST /api/v2/cortex/agent:run
            </code>
          </button>
        </div>

        {endpointType === 'with-agent' && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>Note:</strong> When using an agent object, you cannot set, update, or overwrite the <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">models</code>, <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">instructions</code>, and <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">orchestration</code> fields. Use the Update Cortex Agent API to modify these.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Request Configuration
        </h2>
        
        <div className="grid lg:grid-cols-4 gap-4">
          <div className="flex gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg min-w-0">
            <Globe className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <div className="min-w-0">
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">Base URL</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1 truncate" title="https://{account}.snowflakecomputing.com">
                {'{account}'}.snowflakecomputing.com
              </p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <Key className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">Authorization</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Bearer token (PAT, JWT, OAuth)
              </p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <FileJson className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">Content-Type</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">
                application/json
              </p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <Zap className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">Accept</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">
                text/event-stream
              </p>
            </div>
          </div>
        </div>

        <CodeBlock
          language="http"
          code={endpointType === 'with-agent'
            ? `POST /api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents/MY_AGENT:run HTTP/1.1
Host: myaccount.snowflakecomputing.com
Authorization: Bearer <your-token>
Content-Type: application/json
Accept: text/event-stream`
            : `POST /api/v2/cortex/agent:run HTTP/1.1
Host: myaccount.snowflakecomputing.com
Authorization: Bearer <your-token>
Content-Type: application/json
Accept: text/event-stream`}
        />
      </section>

      {endpointType === 'with-agent' && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Path Parameters
          </h2>
          
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Parameter</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Required</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">database</td>
                  <td className="py-3 px-4"><span className="text-green-600 dark:text-green-400 font-medium">required</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">The database containing the agent</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">schema</td>
                  <td className="py-3 px-4"><span className="text-green-600 dark:text-green-400 font-medium">required</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">The schema containing the agent</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">name</td>
                  <td className="py-3 px-4"><span className="text-green-600 dark:text-green-400 font-medium">required</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">The name of the agent</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Request Body Builder
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">Interactive</span>
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          Adjust the values below to see how the request body changes:
        </p>
        
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  thread_id <span className="text-gray-500">(integer)</span>
                </label>
                <input
                  type="text"
                  value={threadId}
                  onChange={(e) => setThreadId(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter thread ID"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Conversation thread identifier
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  parent_message_id <span className="text-gray-500">(integer)</span>
                </label>
                <input
                  type="text"
                  value={parentMessageId}
                  onChange={(e) => setParentMessageId(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0 for first message"
                />
                <p className="mt-1 text-xs text-gray-500">
                  0 for first message
                </p>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Message Text
              </label>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Enter your message..."
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Streaming Response
                </label>
                <p className="text-xs text-gray-500 mt-0.5">
                  {streamEnabled ? 'SSE events (default)' : 'Single JSON response'}
                </p>
              </div>
              <button
                onClick={() => setStreamEnabled(!streamEnabled)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  streamEnabled ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    streamEnabled ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              Advanced Options
            </button>

            {showAdvanced && (
              <div className="space-y-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Tool Choice
                  </label>
                  <select
                    value={toolChoiceType}
                    onChange={(e) => setToolChoiceType(e.target.value as 'auto' | 'required' | 'tool')}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="auto">auto - Automatic tool selection (default)</option>
                    <option value="required">required - Must use at least one tool</option>
                    <option value="tool">tool - Use specific named tools</option>
                  </select>
                </div>

                {toolChoiceType === 'tool' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Tool Names <span className="text-gray-500">(comma-separated)</span>
                    </label>
                    <input
                      type="text"
                      value={selectedTools.join(', ')}
                      onChange={(e) => setSelectedTools(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                      placeholder="analyst_tool, search_tool"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Budget: Seconds
                    </label>
                    <input
                      type="text"
                      value={budgetSeconds}
                      onChange={(e) => setBudgetSeconds(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                      placeholder="30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Budget: Tokens
                    </label>
                    <input
                      type="text"
                      value={budgetTokens}
                      onChange={(e) => setBudgetTokens(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                      placeholder="16000"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Generated Request Body
              </span>
              <span className="px-2 py-0.5 text-xs font-medium rounded bg-green-500 text-white">
                JSON
              </span>
            </div>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-96 overflow-y-auto">
              <pre className="text-sm text-gray-100 font-mono whitespace-pre">
                {requestJson}
              </pre>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Request Body Fields
        </h2>

        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 dark:text-red-200">
              <strong>Important:</strong> <code className="bg-red-100 dark:bg-red-800 px-1 rounded">thread_id</code> and <code className="bg-red-100 dark:bg-red-800 px-1 rounded">parent_message_id</code> are <strong>integers</strong>, not UUID strings! The API returns large integers like <code className="bg-red-100 dark:bg-red-800 px-1 rounded">59935229605</code>.
            </p>
          </div>
        </div>
        
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Field</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Type</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Required</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              <tr className="bg-white dark:bg-gray-900">
                <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">thread_id</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">integer</td>
                <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional*</span></td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Conversation thread ID. If used, <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">parent_message_id</code> must also be passed.</td>
              </tr>
              <tr className="bg-white dark:bg-gray-900">
                <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">parent_message_id</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">integer</td>
                <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional*</span></td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">ID of the parent message in thread. Should be <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">0</code> for first message.</td>
              </tr>
              <tr className="bg-white dark:bg-gray-900">
                <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">messages</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">array&lt;Message&gt;</td>
                <td className="py-3 px-4"><span className="text-green-600 dark:text-green-400 font-medium">required</span></td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Array of messages. With thread context, includes only the current message; otherwise, includes full conversation history.</td>
              </tr>
              <tr className="bg-white dark:bg-gray-900">
                <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">stream</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">boolean</td>
                <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Whether to stream response as SSE. Default: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">true</code>. Set to <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">false</code> for single JSON response.</td>
              </tr>
              <tr className="bg-white dark:bg-gray-900">
                <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">tool_choice</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">ToolChoice</td>
                <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Configures how the agent selects and uses tools: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">auto</code>, <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">required</code>, or <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">tool</code>.</td>
              </tr>
              {endpointType === 'without-agent' && (
                <>
                  <tr className="bg-blue-50 dark:bg-blue-900/10">
                    <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">models</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">ModelConfig</td>
                    <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Model configuration (e.g., orchestration model). Only for inline agent.</td>
                  </tr>
                  <tr className="bg-blue-50 dark:bg-blue-900/10">
                    <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">instructions</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">AgentInstructions</td>
                    <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Agent instructions (response, orchestration, system). Only for inline agent.</td>
                  </tr>
                  <tr className="bg-blue-50 dark:bg-blue-900/10">
                    <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">orchestration</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">OrchestrationConfig</td>
                    <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Orchestration config including budget constraints (seconds, tokens).</td>
                  </tr>
                  <tr className="bg-blue-50 dark:bg-blue-900/10">
                    <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">tools</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">array&lt;Tool&gt;</td>
                    <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">List of tools available to the agent. Only for inline agent.</td>
                  </tr>
                  <tr className="bg-blue-50 dark:bg-blue-900/10">
                    <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">tool_resources</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">map&lt;ToolResource&gt;</td>
                    <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Configuration for each tool. Keys must match tool names.</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Schemas Reference
        </h2>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">ToolChoice</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">type</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string</span>
                <ul className="mt-1 text-sm text-gray-600 dark:text-gray-400 list-disc list-inside ml-2">
                  <li><code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">auto</code> - Automatic selection (default)</li>
                  <li><code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">required</code> - Must use at least one tool</li>
                  <li><code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">tool</code> - Use specific named tools</li>
                </ul>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">name</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">array&lt;string&gt;</span>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 ml-2">
                  List of specific tool names when type is &apos;tool&apos;
                </p>
              </div>
            </div>

            <h3 className="text-lg font-medium text-gray-900 dark:text-white mt-6">OrchestrationConfig</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <code className="text-sm text-blue-600 dark:text-blue-400">budget</code>
              <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">BudgetConfig</span>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 ml-2">
                Budget constraints. First constraint hit ends the request.
              </p>
            </div>

            <h3 className="text-lg font-medium text-gray-900 dark:text-white mt-6">BudgetConfig</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2">
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">seconds</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer - Time budget in seconds</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">tokens</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">integer - Token budget</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Message</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2">
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">role</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string - &apos;user&apos; or &apos;assistant&apos;</span>
              </div>
              <div>
                <code className="text-sm text-blue-600 dark:text-blue-400">content</code>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">array&lt;MessageContentItem&gt;</span>
              </div>
            </div>

            <h3 className="text-lg font-medium text-gray-900 dark:text-white mt-6">MessageContentItem Types</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded text-xs font-medium">text</span>
                <span className="text-gray-600 dark:text-gray-400">Text content with optional annotations</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">thinking</span>
                <span className="text-gray-600 dark:text-gray-400">Agent reasoning tokens</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded text-xs font-medium">tool_use</span>
                <span className="text-gray-600 dark:text-gray-400">Tool invocation request</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 rounded text-xs font-medium">tool_result</span>
                <span className="text-gray-600 dark:text-gray-400">Tool execution result</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-cyan-100 dark:bg-cyan-900 text-cyan-700 dark:text-cyan-300 rounded text-xs font-medium">table</span>
                <span className="text-gray-600 dark:text-gray-400">SQL result set table</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300 rounded text-xs font-medium">chart</span>
                <span className="text-gray-600 dark:text-gray-400">Vega-lite chart specification</span>
              </div>
            </div>

            <h3 className="text-lg font-medium text-gray-900 dark:text-white mt-6">ModelConfig</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <code className="text-sm text-blue-600 dark:text-blue-400">orchestration</code>
              <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">string</span>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 ml-2">
                Model for orchestration: <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">claude-4-sonnet</code>, <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">llama3.3-70B</code>, or <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">auto</code>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Code Examples
        </h2>
        
        <TabbedCodeBlock
          title="Making a Request"
          tabs={[
            {
              label: 'Python',
              language: 'python',
              code: `import httpx

async def run_agent(
    message: str, 
    thread_id: int, 
    parent_id: int = 0,
    stream: bool = True
):
    url = f"{SNOWFLAKE_URL}/api/v2/databases/{db}/schemas/{schema}/agents/{name}:run"
    
    body = {
        "thread_id": thread_id,
        "parent_message_id": parent_id,
        "messages": [
            {"role": "user", "content": [{"type": "text", "text": message}]}
        ],
    }
    
    if not stream:
        body["stream"] = False
    
    # Optional: Add tool_choice configuration
    # body["tool_choice"] = {"type": "required"}
    
    async with httpx.AsyncClient(timeout=900) as client:  # 15 min timeout
        if stream:
            async with client.stream(
                "POST", url,
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "text/event-stream",
                    "Content-Type": "application/json",
                },
                json=body
            ) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data:"):
                        yield line[5:]
        else:
            response = await client.post(
                url,
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                },
                json=body
            )
            return response.json()`,
            },
            {
              label: 'TypeScript',
              language: 'typescript',
              code: `import { events } from 'fetch-event-stream';

interface RunAgentOptions {
  message: string;
  threadId: number;
  parentId?: number;
  stream?: boolean;
  toolChoice?: { type: 'auto' | 'required' | 'tool'; name?: string[] };
}

async function runAgent(options: RunAgentOptions) {
  const { message, threadId, parentId = 0, stream = true, toolChoice } = options;
  const url = \`\${SNOWFLAKE_URL}/api/v2/databases/\${db}/schemas/\${schema}/agents/\${name}:run\`;
  
  const body: Record<string, unknown> = {
    thread_id: threadId,
    parent_message_id: parentId,
    messages: [{ role: 'user', content: [{ type: 'text', text: message }] }],
  };
  
  if (!stream) body.stream = false;
  if (toolChoice) body.tool_choice = toolChoice;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${token}\`,
      'Accept': stream ? 'text/event-stream' : 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (stream) {
    const eventStream = events(response);
    for await (const event of eventStream) {
      console.log(event.event, event.data);
    }
  } else {
    return await response.json();
  }
}`,
            },
            {
              label: 'cURL',
              language: 'bash',
              code: `# Streaming request (default)
curl -X POST \\
  "https://myaccount.snowflakecomputing.com/api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents/MY_AGENT:run" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Accept: text/event-stream" \\
  -H "Content-Type: application/json" \\
  -d '{
    "thread_id": 59935229605,
    "parent_message_id": 0,
    "messages": [
      {"role": "user", "content": [{"type": "text", "text": "What were sales last quarter?"}]}
    ]
  }'

# Non-streaming request
curl -X POST \\
  "https://myaccount.snowflakecomputing.com/api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents/MY_AGENT:run" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Accept: application/json" \\
  -H "Content-Type: application/json" \\
  -d '{
    "thread_id": 59935229605,
    "parent_message_id": 0,
    "messages": [
      {"role": "user", "content": [{"type": "text", "text": "What were sales last quarter?"}]}
    ],
    "stream": false
  }'`,
            },
          ]}
        />
      </section>

      {endpointType === 'without-agent' && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Inline Agent Example
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            When calling <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">/api/v2/cortex/agent:run</code> without a pre-built agent, you provide the full configuration:
          </p>
          
          <CodeBlock
            language="json"
            code={`{
  "thread_id": 0,
  "parent_message_id": 0,
  "messages": [
    {
      "role": "user",
      "content": [{"type": "text", "text": "What is the total revenue for 2023?"}]
    }
  ],
  "models": {
    "orchestration": "claude-4-sonnet"
  },
  "instructions": {
    "response": "You will respond in a friendly but concise manner",
    "orchestration": "For revenue queries use Analyst; For policy questions use Search",
    "system": "You are a helpful data assistant..."
  },
  "orchestration": {
    "budget": {
      "seconds": 30,
      "tokens": 16000
    }
  },
  "tools": [
    {
      "tool_spec": {
        "type": "cortex_analyst_text_to_sql",
        "name": "revenue_analyst",
        "description": "Query revenue and sales data"
      }
    },
    {
      "tool_spec": {
        "type": "cortex_search",
        "name": "policy_search",
        "description": "Search company policies"
      }
    }
  ],
  "tool_resources": {
    "revenue_analyst": {
      "semantic_view": "db.schema.sales_semantic_view",
      "execution_environment": {
        "type": "warehouse",
        "warehouse": "COMPUTE_WH"
      }
    },
    "policy_search": {
      "search_service": "db.schema.policy_search_service",
      "max_results": 10
    }
  }
}`}
          />
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Response Format
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          By default, responses stream as Server-Sent Events (SSE). The final <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">response</code> event contains the complete output:
        </p>

        <CodeBlock
          language="json"
          code={`{
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Based on the data, total sales last quarter were $1.2M...",
      "annotations": [
        {
          "type": "cortex_search_citation",
          "index": 0,
          "doc_title": "Q4 Sales Report",
          "text": "Total Q4 revenue reached..."
        }
      ]
    },
    {
      "type": "table",
      "table": {
        "tool_use_id": "toolu_123",
        "query_id": "abc-123",
        "result_set": { ... },
        "title": "Sales by Region"
      }
    }
  ],
  "metadata": {
    "usage": {
      "tokens_consumed": [
        {
          "model_name": "claude-4-sonnet",
          "input_tokens": { "total": 1500, "cache_read": 200 },
          "output_tokens": { "total": 350 },
          "context_window": 200000
        }
      ]
    },
    "run_id": "run-456"
  }
}`}
        />

        <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <p className="text-sm text-blue-800 dark:text-blue-200">
            See <Link href="/sse-streaming" className="underline font-medium">SSE Streaming</Link> for the complete list of event types and how to handle them.
          </p>
        </div>
      </section>

      <div className="flex justify-between pt-6">
        <Link
          href="/api-reference/agent-object"
          className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous: agent:object
        </Link>
        <Link
          href="/api-reference/threads"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Next: threads
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
