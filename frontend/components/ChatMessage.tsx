/**
 * Chat Message Component
 * 
 * CONCEPT: Message Rendering
 * --------------------------
 * Renders individual messages in the chat, handling:
 * - User messages (right-aligned, blue)
 * - Assistant messages (left-aligned, gray)
 * - Markdown formatting
 * - Tool usage and results
 * - Thinking/reasoning display
 * - Tables and charts
 */

'use client';

import { useState } from 'react';
import { Message, MessageContent } from '@/lib/types/agent';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User, Bot, ChevronDown, ChevronRight, Wrench, Brain, Table, BarChart3, CheckCircle, XCircle } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

function ThinkingBlock({ text }: { text: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  return (
    <div className="mb-3 border border-purple-200 dark:border-purple-800 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors text-left"
      >
        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
        <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Thinking</span>
      </button>
      {isExpanded && (
        <div className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 bg-purple-50/50 dark:bg-purple-900/20 whitespace-pre-wrap">
          {text}
        </div>
      )}
    </div>
  );
}

function ToolUseBlock({ toolUse }: { toolUse: { name: string; input: Record<string, unknown> } }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  return (
    <div className="mb-3 border border-blue-200 dark:border-blue-800 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors text-left"
      >
        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        <Wrench className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Tool: {toolUse.name}</span>
      </button>
      {isExpanded && (
        <div className="px-3 py-2 bg-blue-50/50 dark:bg-blue-900/20">
          <pre className="text-xs text-gray-600 dark:text-gray-400 overflow-x-auto">
            {JSON.stringify(toolUse.input, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

function ToolResultBlock({ toolResult }: { toolResult: { name: string; status: string; content: unknown[] } }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isSuccess = toolResult.status === 'success';
  
  return (
    <div className={`mb-3 border rounded-lg overflow-hidden ${isSuccess ? 'border-green-200 dark:border-green-800' : 'border-red-200 dark:border-red-800'}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full flex items-center gap-2 px-3 py-2 transition-colors text-left ${
          isSuccess 
            ? 'bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50' 
            : 'bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50'
        }`}
      >
        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        {isSuccess 
          ? <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
          : <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
        }
        <span className={`text-sm font-medium ${isSuccess ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
          Result: {toolResult.name}
        </span>
      </button>
      {isExpanded && (
        <div className={`px-3 py-2 ${isSuccess ? 'bg-green-50/50 dark:bg-green-900/20' : 'bg-red-50/50 dark:bg-red-900/20'}`}>
          <pre className="text-xs text-gray-600 dark:text-gray-400 overflow-x-auto max-h-48">
            {JSON.stringify(toolResult.content, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

function TableBlock({ table }: { table: { title?: string; result_set: { data: unknown[][]; resultSetMetaData: { rowType: { name: string }[] } } } }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const columns = table.result_set?.resultSetMetaData?.rowType || [];
  const rows = table.result_set?.data || [];
  
  return (
    <div className="mb-3 border border-amber-200 dark:border-amber-800 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors text-left"
      >
        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        <Table className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
          {table.title || 'Query Results'} ({rows.length} rows)
        </span>
      </button>
      {isExpanded && rows.length > 0 && (
        <div className="max-h-80 overflow-auto">
          <table className="w-full min-w-full text-xs">
            <thead className="sticky top-0 bg-amber-100 dark:bg-amber-900 z-10">
              <tr>
                {columns.map((col, i) => (
                  <th key={i} className="px-2 py-1 text-left font-medium text-amber-800 dark:text-amber-200 bg-amber-100 dark:bg-amber-900">
                    {col.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900">
              {rows.slice(0, 50).map((row, i) => (
                <tr key={i} className="border-t border-amber-100 dark:border-amber-800">
                  {(row as unknown[]).map((cell, j) => (
                    <td key={j} className="px-2 py-1 text-gray-700 dark:text-gray-300 whitespace-nowrap">
                      {String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > 50 && (
            <div className="px-2 py-1 text-xs text-gray-500 bg-amber-50 dark:bg-amber-900/20 sticky bottom-0">
              ... and {rows.length - 50} more rows
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ChartBlock({ chart }: { chart: { chart_spec: string } }) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  return (
    <div className="mb-3 border border-indigo-200 dark:border-indigo-800 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors text-left"
      >
        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">Chart</span>
      </button>
      {isExpanded && (
        <div className="p-3 bg-indigo-50/50 dark:bg-indigo-900/20">
          <pre className="text-xs text-gray-600 dark:text-gray-400 overflow-x-auto max-h-48">
            {chart.chart_spec}
          </pre>
        </div>
      )}
    </div>
  );
}

function renderContentItem(item: MessageContent, index: number) {
  switch (item.type) {
    case 'thinking':
      return <ThinkingBlock key={`thinking-${index}`} text={item.thinking.text} />;
    case 'tool_use':
      return <ToolUseBlock key={`tool-use-${index}`} toolUse={item.tool_use} />;
    case 'tool_result':
      return <ToolResultBlock key={`tool-result-${index}`} toolResult={item.tool_result} />;
    case 'table':
      return <TableBlock key={`table-${index}`} table={item.table} />;
    case 'chart':
      return <ChartBlock key={`chart-${index}`} chart={item.chart} />;
    default:
      return null;
  }
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === 'user';
  
  const textContent = message.content
    .filter((c): c is { type: 'text'; text: string } => c.type === 'text')
    .map((c) => c.text)
    .join('\n');

  const nonTextContent = message.content.filter(c => c.type !== 'text');

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser 
            ? 'bg-blue-500 text-white' 
            : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
        }`}
      >
        {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </div>

      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-blue-500 text-white'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{textContent}</p>
        ) : (
          <>
            {nonTextContent.map((item, index) => renderContentItem(item, index))}
            
            {textContent && (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }) {
                      const isInline = !className;
                      return isInline ? (
                        <code
                          className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded text-sm"
                          {...props}
                        >
                          {children}
                        </code>
                      ) : (
                        <code
                          className="block bg-gray-900 text-gray-100 p-3 rounded-lg overflow-x-auto text-sm"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                    a({ children, href, ...props }) {
                      return (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline"
                          {...props}
                        >
                          {children}
                        </a>
                      );
                    },
                  }}
                >
                  {textContent}
                </ReactMarkdown>
              </div>
            )}
            
            {isStreaming && (
              <span className="inline-block w-2 h-4 bg-gray-400 dark:bg-gray-500 animate-pulse ml-1" />
            )}
          </>
        )}
      </div>
    </div>
  );
}
