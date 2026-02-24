/**
 * Custom hook for streaming agent responses with conversation persistence.
 * 
 * CONCEPT: SSE Consumption with Conversation History
 * --------------------------------------------------
 * This hook manages:
 * - Message state and streaming
 * - Thread ID for multi-turn conversations
 * - Conversation persistence to PostgreSQL
 * - Loading existing conversations
 */

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { events } from 'fetch-event-stream';
import {
  Message,
  MessageContent,
  AgentInfo,
  TextDeltaEvent,
  MetadataEvent,
  StatusEvent,
  ChatState,
} from '@/lib/types/agent';
import { Conversation } from '@/lib/types/conversation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface UseAgentStreamOptions {
  agent: AgentInfo | null;
  connection: string | null;
  activeConversation: Conversation | null;
  onConversationCreated?: (conversation: Conversation) => void;
  onMessageSaved?: () => void;
}

interface UseAgentStreamReturn {
  state: ChatState;
  sendMessage: (text: string) => Promise<void>;
  createThread: () => Promise<number | null>;
  resetConversation: () => void;
  loadConversation: (conversation: Conversation) => Promise<void>;
}

export function useAgentStream({
  agent,
  connection,
  activeConversation,
  onConversationCreated,
  onMessageSaved,
}: UseAgentStreamOptions): UseAgentStreamReturn {
  const [state, setState] = useState<ChatState>({
    messages: [],
    threadId: null,
    parentMessageId: 0,
    isStreaming: false,
    currentStatus: null,
    error: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const conversationIdRef = useRef<string | null>(null);

  // Update conversation ID ref when active conversation changes
  useEffect(() => {
    conversationIdRef.current = activeConversation?.id || null;
  }, [activeConversation]);

  /**
   * Create a new conversation in the database.
   */
  const createConversation = useCallback(async (
    threadId: number,
    title: string
  ): Promise<Conversation | null> => {
    if (!agent || !connection) return null;

    try {
      const response = await fetch(`${API_URL}/api/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          connection_name: connection,
          agent_fqn: `${agent.database}.${agent.schema}.${agent.name}`,
          thread_id: threadId,
          title: title.slice(0, 50) + (title.length > 50 ? '...' : ''),
        }),
      });

      if (!response.ok) throw new Error('Failed to create conversation');
      return await response.json();
    } catch (error) {
      console.error('Error creating conversation:', error);
      return null;
    }
  }, [agent, connection]);

  /**
   * Save a message to the database.
   */
  const saveMessage = useCallback(async (
    conversationId: string,
    role: 'user' | 'assistant',
    content: string
  ): Promise<void> => {
    try {
      await fetch(`${API_URL}/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, content }),
      });
      onMessageSaved?.();
    } catch (error) {
      console.error('Error saving message:', error);
    }
  }, [onMessageSaved]);

  /**
   * Load an existing conversation.
   */
  const loadConversation = useCallback(async (conversation: Conversation) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    try {
      const response = await fetch(`${API_URL}/api/conversations/${conversation.id}`);
      if (!response.ok) throw new Error('Failed to load conversation');
      
      const data: Conversation = await response.json();
      conversationIdRef.current = data.id;

      const messages: Message[] = (data.messages || []).map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: [{ type: 'text', text: msg.content }],
      }));

      setState({
        messages,
        threadId: data.thread_id,
        parentMessageId: messages.length > 0 ? messages.length : 0,
        isStreaming: false,
        currentStatus: null,
        error: null,
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load conversation',
      }));
    }
  }, []);

  /**
   * Create a new conversation thread.
   */
  const createThread = useCallback(async (): Promise<number | null> => {
    try {
      const url = new URL(`${API_URL}/api/threads`);
      if (connection) {
        url.searchParams.set('connection', connection);
      }

      const response = await fetch(url.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error('Failed to create thread');
      }

      const data = await response.json();
      
      setState(prev => ({
        ...prev,
        threadId: data.thread_id,
        parentMessageId: 0,
        error: null,
      }));

      return data.thread_id;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unknown error',
      }));
      return null;
    }
  }, [connection]);

  /**
   * Reset the conversation state.
   */
  const resetConversation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    conversationIdRef.current = null;
    setState({
      messages: [],
      threadId: null,
      parentMessageId: 0,
      isStreaming: false,
      currentStatus: null,
      error: null,
    });
  }, []);

  /**
   * Send a message to the agent and stream the response.
   */
  const sendMessage = useCallback(async (text: string) => {
    if (!agent) {
      setState(prev => ({ ...prev, error: 'No agent selected' }));
      return;
    }

    if (!connection) {
      setState(prev => ({ ...prev, error: 'No connection selected' }));
      return;
    }

    // Cancel any ongoing stream
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    // Add user message to state
    const userMessage: Message = {
      role: 'user',
      content: [{ type: 'text', text }],
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isStreaming: true,
      currentStatus: 'Connecting...',
      error: null,
    }));

    // Ensure we have a thread
    let threadId = state.threadId;
    if (!threadId) {
      threadId = await createThread();
      if (!threadId) {
        setState(prev => ({
          ...prev,
          isStreaming: false,
          error: 'Failed to create thread',
        }));
        return;
      }
    }

    // Create conversation if this is the first message
    let currentConversationId = conversationIdRef.current;
    if (!currentConversationId && state.messages.length === 0) {
      const newConversation = await createConversation(threadId, text);
      if (newConversation) {
        currentConversationId = newConversation.id;
        conversationIdRef.current = currentConversationId;
        onConversationCreated?.(newConversation);
      }
    }

    // Save user message
    if (currentConversationId) {
      await saveMessage(currentConversationId, 'user', text);
    }

    try {
      // Build request
      const request = {
        database: agent.database,
        schema: agent.schema,
        agent_name: agent.name,
        thread_id: threadId,
        parent_message_id: state.parentMessageId,
        messages: [userMessage],
        stream: true,
      };

      // Build URL with connection parameter
      const url = new URL(`${API_URL}/api/agent/run`);
      url.searchParams.set('connection', connection);

      // Start streaming request
      const response = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify(request),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`Agent request failed: ${response.status}`);
      }

      // Create assistant message placeholder
      let assistantContent: string = '';
      let thinkingContent: string = '';
      const toolEvents: MessageContent[] = [];
      let newParentMessageId = state.parentMessageId;

      const updateAssistantMessage = (textContent: string, thinking: string, tools: MessageContent[]) => {
        setState(prev => {
          const messages = [...prev.messages];
          const contentItems: MessageContent[] = [];
          
          if (thinking) {
            contentItems.push({
              type: 'thinking',
              thinking: { text: thinking },
            });
          }
          
          contentItems.push(...tools);
          
          if (textContent) {
            contentItems.push({ type: 'text', text: textContent });
          }
          
          if (contentItems.length === 0) {
            contentItems.push({ type: 'text', text: '' });
          }
          
          const lastMsg = messages[messages.length - 1];
          if (lastMsg?.role === 'assistant') {
            messages[messages.length - 1] = {
              role: 'assistant',
              content: contentItems,
            };
          } else {
            messages.push({
              role: 'assistant',
              content: contentItems,
            });
          }
          
          return { ...prev, messages };
        });
      };

      const stream = events(response);
      
      for await (const event of stream) {
        if (!event.data || event.data === '[DONE]') {
          continue;
        }

        try {
          const data = JSON.parse(event.data);
          const eventType = event.event || 'message';

          switch (eventType) {
            case 'response.text.delta': {
              const delta = data as TextDeltaEvent;
              assistantContent += delta.text;
              updateAssistantMessage(assistantContent, thinkingContent, toolEvents);
              break;
            }

            case 'response.thinking.delta': {
              thinkingContent += data.text || '';
              updateAssistantMessage(assistantContent, thinkingContent, toolEvents);
              setState(prev => ({
                ...prev,
                currentStatus: 'Thinking...',
              }));
              break;
            }

            case 'response.status': {
              const status = data as StatusEvent;
              setState(prev => ({
                ...prev,
                currentStatus: status.message,
              }));
              break;
            }

            case 'metadata': {
              const metadata = data as MetadataEvent;
              if (metadata.metadata?.message_id !== undefined) {
                newParentMessageId = metadata.metadata.message_id;
              }
              break;
            }

            case 'response': {
              break;
            }

            case 'error': {
              throw new Error(data.message || 'Unknown error');
            }

            case 'response.tool_use': {
              const toolUseContent: MessageContent = {
                type: 'tool_use',
                tool_use: {
                  tool_use_id: data.tool_use_id || data.id || '',
                  type: data.type || 'function',
                  name: data.name || 'unknown',
                  input: data.input || {},
                },
              };
              toolEvents.push(toolUseContent);
              updateAssistantMessage(assistantContent, thinkingContent, toolEvents);
              setState(prev => ({
                ...prev,
                currentStatus: `Using tool: ${data.name || 'processing'}`,
              }));
              break;
            }

            case 'response.tool_result': {
              const toolResultContent: MessageContent = {
                type: 'tool_result',
                tool_result: {
                  tool_use_id: data.tool_use_id || data.id || '',
                  type: data.type || 'function',
                  name: data.name || 'unknown',
                  content: data.content || [],
                  status: data.status || 'success',
                },
              };
              toolEvents.push(toolResultContent);
              updateAssistantMessage(assistantContent, thinkingContent, toolEvents);
              setState(prev => ({
                ...prev,
                currentStatus: `Tool result: ${data.name || 'complete'}`,
              }));
              break;
            }

            case 'response.table': {
              const tableContent: MessageContent = {
                type: 'table',
                table: {
                  tool_use_id: data.tool_use_id || '',
                  query_id: data.query_id || '',
                  result_set: data.result_set || { data: [], resultSetMetaData: { numRows: 0, format: '', rowType: [] }, statementHandle: '' },
                  title: data.title,
                },
              };
              toolEvents.push(tableContent);
              updateAssistantMessage(assistantContent, thinkingContent, toolEvents);
              setState(prev => ({
                ...prev,
                currentStatus: 'Received table data',
              }));
              break;
            }

            case 'response.chart': {
              const chartContent: MessageContent = {
                type: 'chart',
                chart: {
                  tool_use_id: data.tool_use_id || '',
                  chart_spec: typeof data.chart_spec === 'string' ? data.chart_spec : JSON.stringify(data.chart_spec),
                },
              };
              toolEvents.push(chartContent);
              updateAssistantMessage(assistantContent, thinkingContent, toolEvents);
              setState(prev => ({
                ...prev,
                currentStatus: 'Received chart',
              }));
              break;
            }
          }
        } catch (parseError) {
          console.warn('Failed to parse event data:', parseError);
        }
      }

      // Save assistant message after stream completes
      if (currentConversationId && assistantContent) {
        await saveMessage(currentConversationId, 'assistant', assistantContent);
      }

      // Stream complete
      setState(prev => ({
        ...prev,
        parentMessageId: newParentMessageId,
        isStreaming: false,
        currentStatus: null,
      }));

    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        return;
      }

      setState(prev => ({
        ...prev,
        isStreaming: false,
        currentStatus: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      }));
    }
  }, [agent, connection, state.threadId, state.parentMessageId, state.messages.length, createThread, createConversation, saveMessage, onConversationCreated]);

  return {
    state,
    sendMessage,
    createThread,
    resetConversation,
    loadConversation,
  };
}
