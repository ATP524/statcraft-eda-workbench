/**
 * Main Chat Page
 * 
 * CONCEPT: Complete Agent Chat Interface
 * --------------------------------------
 * This page demonstrates the full flow of interacting with Cortex Agents:
 * 
 * 1. Select an agent (discovered via SHOW AGENTS)
 * 2. Create a thread for conversation context
 * 3. Send messages and receive streaming responses
 * 4. Track message IDs for multi-turn conversations
 * 
 * Key patterns shown:
 * - SSE consumption with fetch-event-stream
 * - Thread management for conversation continuity
 * - Real-time status updates during agent execution
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { AgentInfo } from '@/lib/types/agent';
import { useAgentStream } from '@/lib/hooks/useAgentStream';
import { AgentPicker } from '@/components/AgentPicker';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { StatusIndicator } from '@/components/StatusIndicator';
import { RefreshCw, Info, MessageSquare } from 'lucide-react';

export default function Home() {
  const [selectedAgent, setSelectedAgent] = useState<AgentInfo | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { state, sendMessage, resetConversation } = useAgentStream({
    agent: selectedAgent,
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages]);

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Cortex Agents API Demo
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  SSE Streaming • Multi-Turn • Thread Management
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <AgentPicker
                selectedAgent={selectedAgent}
                onSelectAgent={setSelectedAgent}
              />
              
              <button
                onClick={resetConversation}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                title="New conversation"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full max-w-4xl mx-auto flex flex-col">
          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            {state.messages.length === 0 ? (
              // Empty state with explanation
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <Info className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">
                  How This Demo Works
                </h2>
                <div className="max-w-md text-sm text-gray-600 dark:text-gray-400 space-y-2">
                  <p>
                    <strong>1. Select an Agent</strong> - Choose from agents discovered via SHOW AGENTS
                  </p>
                  <p>
                    <strong>2. Ask Questions</strong> - Your messages are sent to the Cortex Agents API
                  </p>
                  <p>
                    <strong>3. Watch SSE Streaming</strong> - Responses stream in real-time via Server-Sent Events
                  </p>
                  <p>
                    <strong>4. Multi-Turn Context</strong> - Thread IDs maintain conversation history
                  </p>
                </div>
                
                {/* Thread info */}
                {state.threadId && (
                  <div className="mt-6 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs text-gray-500 dark:text-gray-400">
                    Thread ID: <code className="font-mono">{state.threadId}</code>
                  </div>
                )}
              </div>
            ) : (
              // Message list
              <div className="space-y-4">
                {state.messages.map((message, index) => (
                  <ChatMessage
                    key={index}
                    message={message}
                    isStreaming={
                      state.isStreaming &&
                      index === state.messages.length - 1 &&
                      message.role === 'assistant'
                    }
                  />
                ))}
                
                {/* Status indicator */}
                <StatusIndicator
                  status={state.currentStatus}
                  isStreaming={state.isStreaming}
                />
                
                {/* Error display */}
                {state.error && (
                  <div className="px-4 py-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg text-sm">
                    Error: {state.error}
                  </div>
                )}
                
                {/* Scroll anchor */}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input area */}
          <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700 px-4 py-4 bg-white dark:bg-gray-900">
            {/* Thread info bar */}
            {state.threadId && (
              <div className="flex items-center justify-between mb-3 text-xs text-gray-500 dark:text-gray-400">
                <span>
                  Thread: <code className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">{state.threadId.slice(0, 8)}...</code>
                </span>
                <span>
                  Parent Message ID: <code className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">{state.parentMessageId}</code>
                </span>
              </div>
            )}
            
            <ChatInput
              onSend={sendMessage}
              disabled={state.isStreaming || !selectedAgent}
              placeholder={
                !selectedAgent
                  ? 'Select an agent to start chatting...'
                  : 'Ask a question...'
              }
            />
          </div>
        </div>
      </main>
    </div>
  );
}
