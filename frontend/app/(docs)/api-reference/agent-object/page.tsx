'use client';

import { useState } from 'react';
import { CodeBlock, TabbedCodeBlock } from '@/components/docs/CodeBlock';
import { ArrowRight, ArrowLeft, Globe, Key, FileJson, Timer, Plus, Eye, RefreshCw, List, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import Link from 'next/link';

type Operation = 'create' | 'describe' | 'update' | 'list' | 'delete';

const operations: { id: Operation; label: string; method: string; icon: React.ElementType; color: string }[] = [
  { id: 'create', label: 'Create Agent', method: 'POST', icon: Plus, color: 'bg-green-500' },
  { id: 'describe', label: 'Describe Agent', method: 'GET', icon: Eye, color: 'bg-blue-500' },
  { id: 'update', label: 'Update Agent', method: 'PUT', icon: RefreshCw, color: 'bg-amber-500' },
  { id: 'list', label: 'List Agents', method: 'GET', icon: List, color: 'bg-purple-500' },
  { id: 'delete', label: 'Delete Agent', method: 'DELETE', icon: Trash2, color: 'bg-red-500' },
];

export default function AgentObjectPage() {
  const [selectedOp, setSelectedOp] = useState<Operation>('create');
  const [agentName, setAgentName] = useState('MY_AGENT');
  const [database, setDatabase] = useState('MY_DB');
  const [schema, setSchema] = useState('MY_SCHEMA');
  const [displayName, setDisplayName] = useState('My Agent');
  const [orchestrationModel, setOrchestrationModel] = useState('claude-4-sonnet');
  const [showToolsSection, setShowToolsSection] = useState(false);

  const getEndpoint = () => {
    const base = `/api/v2/databases/${database}/schemas/${schema}/agents`;
    if (selectedOp === 'create' || selectedOp === 'list') {
      return base;
    }
    return `${base}/${agentName}`;
  };

  const getMethod = () => {
    return operations.find(op => op.id === selectedOp)?.method || 'GET';
  };

  const buildCreateBody = () => {
    return {
      name: agentName,
      comment: "An agent to answer questions about data",
      profile: {
        display_name: displayName
      },
      models: {
        orchestration: orchestrationModel
      },
      instructions: {
        response: "You will respond in a friendly but concise manner",
        orchestration: "For revenue queries use Analyst; For policy questions use Search",
        system: "You are a helpful data assistant"
      },
      orchestration: {
        budget: {
          seconds: 30,
          tokens: 16000
        }
      },
      tools: [],
      tool_resources: {}
    };
  };

  const buildUpdateBody = () => {
    const body = buildCreateBody();
    delete (body as Record<string, unknown>).name;
    return body;
  };

  return (
    <div className="space-y-10 pb-16 md:pb-0">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
          <Link href="/api-reference" className="hover:text-gray-700 dark:hover:text-gray-200">API Reference</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 dark:text-white">agent:object</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Agent Object API
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Create, manage, and configure Cortex Agent objects in your Snowflake account.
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

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Operations
        </h2>
        
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {operations.map((op) => {
            const Icon = op.icon;
            const isSelected = selectedOp === op.id;
            return (
              <button
                key={op.id}
                onClick={() => setSelectedOp(op.id)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-1.5 py-0.5 text-xs font-bold text-white rounded ${op.color}`}>
                    {op.method}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'}`} />
                  <span className={`text-sm font-medium ${isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'}`}>
                    {op.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Endpoint
        </h2>
        
        <div className="bg-gray-900 rounded-lg p-4 flex items-center gap-3 overflow-x-auto">
          <span className={`px-2 py-1 text-white text-xs font-bold rounded flex-shrink-0 ${
            operations.find(op => op.id === selectedOp)?.color
          }`}>
            {getMethod()}
          </span>
          <code className="text-gray-100 text-sm">
            {getEndpoint()}
          </code>
        </div>

        <div className="grid lg:grid-cols-4 gap-4">
          <div className="flex gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg min-w-0">
            <Globe className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <div className="min-w-0">
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">Base URL</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1 truncate">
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
            <FileJson className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">Accept</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-1">
                application/json
              </p>
            </div>
          </div>
        </div>
      </section>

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
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Identifier for the database containing the agent</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">schema</td>
                <td className="py-3 px-4"><span className="text-green-600 dark:text-green-400 font-medium">required</span></td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Identifier for the schema containing the agent</td>
              </tr>
              {(selectedOp === 'describe' || selectedOp === 'update' || selectedOp === 'delete') && (
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">name</td>
                  <td className="py-3 px-4"><span className="text-green-600 dark:text-green-400 font-medium">required</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Identifier for the agent</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {(selectedOp === 'create' || selectedOp === 'update') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Request Body Builder
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">Interactive</span>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Database
                  </label>
                  <input
                    type="text"
                    value={database}
                    onChange={(e) => setDatabase(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Schema
                  </label>
                  <input
                    type="text"
                    value={schema}
                    onChange={(e) => setSchema(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Agent Name
                  </label>
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Orchestration Model
                  </label>
                  <select
                    value={orchestrationModel}
                    onChange={(e) => setOrchestrationModel(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="claude-4-sonnet">claude-4-sonnet</option>
                    <option value="llama3.3-70B">llama3.3-70B</option>
                    <option value="auto">auto</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => setShowToolsSection(!showToolsSection)}
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                {showToolsSection ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Tools Configuration
              </button>

              {showToolsSection && (
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Tools define the capabilities available to your agent. Common tool types:
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">cortex_analyst_text_to_sql</span>
                      <span className="text-gray-600 dark:text-gray-400">Query data with natural language</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded text-xs font-medium">cortex_search</span>
                      <span className="text-gray-600 dark:text-gray-400">Vector search over documents</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded text-xs font-medium">generic</span>
                      <span className="text-gray-600 dark:text-gray-400">Custom UDFs and stored procedures</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 rounded text-xs font-medium">web_search</span>
                      <span className="text-gray-600 dark:text-gray-400">Search the web</span>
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
                  {JSON.stringify(selectedOp === 'create' ? buildCreateBody() : buildUpdateBody(), null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {selectedOp === 'create' && 'Request Body Fields'}
          {selectedOp === 'update' && 'Request Body Fields'}
          {selectedOp === 'describe' && 'Response Fields'}
          {selectedOp === 'list' && 'Query Parameters'}
          {selectedOp === 'delete' && 'Query Parameters'}
        </h2>
        
        {(selectedOp === 'create' || selectedOp === 'update') && (
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Field</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {selectedOp === 'create' && (
                  <tr>
                    <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">name</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">string</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Name of the agent</td>
                  </tr>
                )}
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">comment</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">string</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Optional description of the agent</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">profile</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">AgentProfile</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Display name, avatar, color</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">models</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">ModelConfig</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Model configuration (orchestration model)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">instructions</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">AgentInstructions</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Response, orchestration, and system instructions</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">orchestration</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">OrchestrationConfig</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Budget constraints (seconds, tokens)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">tools</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">array&lt;Tool&gt;</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">List of tools available to the agent</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">tool_resources</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">map&lt;ToolResource&gt;</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Configuration for each tool (keys match tool names)</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {selectedOp === 'list' && (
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
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">like</td>
                  <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Filter by name pattern (SQL wildcards supported)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">fromName</td>
                  <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Fetch rows after this name (pagination)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">showLimit</td>
                  <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Max rows to return (1-10000)</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {selectedOp === 'delete' && (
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
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">ifExists</td>
                  <td className="py-3 px-4"><span className="text-amber-600 dark:text-amber-400">optional</span></td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">If true, returns success even if agent doesn&apos;t exist</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {selectedOp === 'describe' && (
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Field</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">name</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">string</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Agent name</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">database_name</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">string</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Database containing the agent</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">schema_name</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">string</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Schema containing the agent</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">owner</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">string</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Role that owns the agent</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">created_on</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">timestamp</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Creation timestamp</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">agent_spec</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">string (JSON)</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Full agent specification as JSON string</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Code Examples
        </h2>
        
        <TabbedCodeBlock
          title={`${operations.find(op => op.id === selectedOp)?.label} Example`}
          tabs={[
            {
              label: 'Python',
              language: 'python',
              code: selectedOp === 'create' ? `import httpx

async def create_agent(name: str, display_name: str):
    url = f"{SNOWFLAKE_URL}/api/v2/databases/{db}/schemas/{schema}/agents"
    
    body = {
        "name": name,
        "comment": "An agent to answer data questions",
        "profile": {"display_name": display_name},
        "models": {"orchestration": "claude-4-sonnet"},
        "instructions": {
            "response": "Be friendly and concise",
            "orchestration": "Use Analyst for data queries",
            "system": "You are a helpful assistant"
        },
        "orchestration": {"budget": {"seconds": 30, "tokens": 16000}},
        "tools": [
            {
                "tool_spec": {
                    "type": "cortex_analyst_text_to_sql",
                    "name": "data_analyst",
                    "description": "Query sales data"
                }
            }
        ],
        "tool_resources": {
            "data_analyst": {
                "semantic_view": "db.schema.sales_view",
                "execution_environment": {
                    "type": "warehouse",
                    "warehouse": "COMPUTE_WH"
                }
            }
        }
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            url,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            },
            json=body
        )
        return response.json()` 
              : selectedOp === 'describe' ? `import httpx

async def describe_agent(name: str):
    url = f"{SNOWFLAKE_URL}/api/v2/databases/{db}/schemas/{schema}/agents/{name}"
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            url,
            headers={"Authorization": f"Bearer {token}"}
        )
        return response.json()`
              : selectedOp === 'update' ? `import httpx

async def update_agent(name: str, new_instructions: dict):
    url = f"{SNOWFLAKE_URL}/api/v2/databases/{db}/schemas/{schema}/agents/{name}"
    
    body = {
        "instructions": new_instructions,
        "models": {"orchestration": "claude-4-sonnet"}
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.put(
            url,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            },
            json=body
        )
        return response.json()`
              : selectedOp === 'list' ? `import httpx

async def list_agents(like: str = None, limit: int = 100):
    url = f"{SNOWFLAKE_URL}/api/v2/databases/{db}/schemas/{schema}/agents"
    params = {"showLimit": limit}
    if like:
        params["like"] = like
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            url,
            headers={"Authorization": f"Bearer {token}"},
            params=params
        )
        return response.json()`
              : `import httpx

async def delete_agent(name: str, if_exists: bool = True):
    url = f"{SNOWFLAKE_URL}/api/v2/databases/{db}/schemas/{schema}/agents/{name}"
    params = {"ifExists": str(if_exists).lower()}
    
    async with httpx.AsyncClient() as client:
        response = await client.delete(
            url,
            headers={"Authorization": f"Bearer {token}"},
            params=params
        )
        return response.json()`,
            },
            {
              label: 'cURL',
              language: 'bash',
              code: selectedOp === 'create' ? `curl -X POST \\
  "https://myaccount.snowflakecomputing.com/api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "MY_AGENT",
    "comment": "An agent for data queries",
    "profile": {"display_name": "My Agent"},
    "models": {"orchestration": "claude-4-sonnet"},
    "instructions": {
      "response": "Be friendly and concise",
      "orchestration": "Use Analyst for data queries"
    },
    "tools": [],
    "tool_resources": {}
  }'`
              : selectedOp === 'describe' ? `curl -X GET \\
  "https://myaccount.snowflakecomputing.com/api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents/MY_AGENT" \\
  -H "Authorization: Bearer $TOKEN"`
              : selectedOp === 'update' ? `curl -X PUT \\
  "https://myaccount.snowflakecomputing.com/api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents/MY_AGENT" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "instructions": {
      "response": "Updated instructions here"
    }
  }'`
              : selectedOp === 'list' ? `curl -X GET \\
  "https://myaccount.snowflakecomputing.com/api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents?showLimit=100" \\
  -H "Authorization: Bearer $TOKEN"`
              : `curl -X DELETE \\
  "https://myaccount.snowflakecomputing.com/api/v2/databases/MY_DB/schemas/MY_SCHEMA/agents/MY_AGENT?ifExists=true" \\
  -H "Authorization: Bearer $TOKEN"`,
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Response Examples
        </h2>
        
        <CodeBlock
          language="json"
          code={selectedOp === 'create' ? `{
  "status": "Agent MY_AGENT successfully created."
}`
          : selectedOp === 'describe' ? `{
  "name": "MY_AGENT",
  "database_name": "MY_DB",
  "schema_name": "MY_SCHEMA",
  "owner": "ACCOUNTADMIN",
  "created_on": "2024-06-01T12:00:00Z",
  "agent_spec": "{\\"models\\":{\\"orchestration\\":\\"claude-4-sonnet\\"},\\"instructions\\":...}"
}`
          : selectedOp === 'update' ? `{
  "status": "Agent MY_AGENT successfully updated."
}`
          : selectedOp === 'list' ? `[
  {
    "name": "my_agent",
    "database": "MY_DB",
    "schema": "MY_SCHEMA",
    "created_on": "2024-06-01T12:00:00Z",
    "owner": "ACCOUNTADMIN",
    "comment": "Sample agent"
  },
  {
    "name": "another_agent",
    "database": "MY_DB",
    "schema": "MY_SCHEMA",
    "created_on": "2024-06-02T08:30:00Z",
    "owner": "SYSADMIN",
    "comment": ""
  }
]`
          : `{
  "status": "Request successfully completed"
}`}
        />
      </section>

      <div className="flex justify-between pt-6">
        <Link
          href="/concepts"
          className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous: Concepts
        </Link>
        <Link
          href="/api-reference/agent-run"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Next: agent:run
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
