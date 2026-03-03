'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AgentInfo } from '@/lib/types/agent';
import { Conversation } from '@/lib/types/conversation';
import { useAgentStream } from '@/lib/hooks/useAgentStream';
import { Sidebar } from '@/components/Sidebar';
import { ConversationList } from '@/components/ConversationList';
import { ConnectionPicker } from '@/components/ConnectionPicker';
import { AgentPicker } from '@/components/AgentPicker';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { StatusIndicator } from '@/components/StatusIndicator';
import { RefreshCw, MessageSquare, BookOpen, Home } from 'lucide-react';

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<AgentInfo | null>(null);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const agentFqn = selectedAgent
    ? `${selectedAgent.database}.${selectedAgent.schema}.${selectedAgent.name}`
    : null;

  useEffect(() => {
    setSelectedAgent(null);
    setActiveConversation(null);
  }, [selectedConnection]);

  useEffect(() => {
    setActiveConversation(null);
  }, [selectedAgent]);

  const handleConversationCreated = useCallback((conversation: Conversation) => {
    setActiveConversation(conversation);
    setRefreshTrigger(prev => prev + 1);
  }, []);

  const handleMessageSaved = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  const { state, sendMessage, resetConversation, loadConversation } = useAgentStream({
    agent: selectedAgent,
    connection: selectedConnection,
    activeConversation,
    onConversationCreated: handleConversationCreated,
    onMessageSaved: handleMessageSaved,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages]);

  const handleSelectConversation = useCallback(async (conversation: Conversation | null) => {
    if (conversation) {
      setActiveConversation(conversation);
      await loadConversation(conversation);
    } else {
      setActiveConversation(null);
      resetConversation();
    }
  }, [loadConversation, resetConversation]);

  const handleNewChat = useCallback(() => {
    setActiveConversation(null);
    resetConversation();
  }, [resetConversation]);

  return (
    <div className="flex h-screen bg-white dark:bg-gray-900">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)}>
        <ConversationList
          connection={selectedConnection}
          agentFqn={agentFqn}
          selectedId={activeConversation?.id || null}
          onSelect={handleSelectConversation}
          onNewChat={handleNewChat}
          refreshTrigger={refreshTrigger}
        />
      </Sidebar>

      <div
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'ml-72' : 'ml-0'
        }`}
      >
        <header className="flex-shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-3 transition-all duration-300 ${sidebarOpen ? '' : 'pl-12'}`}>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Cortex Agents Chat
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    SSE Streaming • Multi-Turn • Thread Management
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ConnectionPicker
                  selectedConnection={selectedConnection}
                  onSelectConnection={setSelectedConnection}
                />
                
                <AgentPicker
                  selectedAgent={selectedAgent}
                  onSelectAgent={setSelectedAgent}
                  connection={selectedConnection}
                />
                
                <button
                  onClick={handleNewChat}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                  title="New conversation"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
                
                <Link
                  href="/"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm font-medium"
                  title="Back to Documentation"
                >
                  <Home className="w-4 h-4" />
                  <span>Docs</span>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <div className="h-full max-w-4xl mx-auto flex flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-6">
              {state.messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="max-w-lg w-full text-center space-y-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl shadow-lg shadow-blue-500/20">
                      <MessageSquare className="w-8 h-8 text-white" />
                    </div>
                    
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        Start a Conversation
                      </h2>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">
                        {!selectedConnection
                          ? 'Select a Snow CLI connection to get started'
                          : !selectedAgent
                          ? 'Choose an agent from the dropdown above'
                          : 'Type a message below to chat with the agent'}
                      </p>
                    </div>

                    {state.threadId && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs text-gray-500 dark:text-gray-400">
                        <span>Thread:</span>
                        <code className="font-mono">{state.threadId}</code>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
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
                  
                  <StatusIndicator
                    status={state.currentStatus}
                    isStreaming={state.isStreaming}
                  />
                  
                  {state.error && (
                    <div className="px-4 py-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg text-sm">
                      Error: {state.error}
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700 px-4 py-4 bg-white dark:bg-gray-900">
              {state.threadId && (
                <div className="flex items-center justify-between mb-3 text-xs text-gray-500 dark:text-gray-400">
                  <span>
                    Thread: <code className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">{String(state.threadId).slice(0, 8)}...</code>
                  </span>
                  <span>
                    Parent Message ID: <code className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">{state.parentMessageId}</code>
                  </span>
                </div>
              )}
              
              <ChatInput
                onSend={sendMessage}
                disabled={state.isStreaming || !selectedAgent || !selectedConnection}
                placeholder={
                  !selectedConnection
                    ? 'Select a connection first...'
                    : !selectedAgent
                    ? 'Select an agent to start chatting...'
                    : 'Ask a question...'
                }
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
