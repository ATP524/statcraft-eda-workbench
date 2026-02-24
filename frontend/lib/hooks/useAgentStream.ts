/**
 * Custom hook for streaming agent responses.
 * 
 * CONCEPT: SSE Consumption with fetch-event-stream
 * ------------------------------------------------
 * This hook uses the fetch-event-stream library (same as Snowflake's
 * official React examples) to consume Server-Sent Events.
 * 
 * Key features:
 * - Async iteration over events
 * - Automatic parsing of SSE format
 * - Type-safe event handling
 * 
 * The hook manages:
 * - Message state
 * - Thread ID for multi-turn
 * - Parent message ID tracking
 * - Streaming status
 */

'use client';

import { useState, useCallback, useRef } from 'react';
import { events } from 'fetch-event-stream';
import {
  Message,
  AgentInfo,
  TextDeltaEvent,
  MetadataEvent,
  StatusEvent,
  ChatState,
} from '@/lib/types/agent';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface UseAgentStreamOptions {
  agent: AgentInfo | null;
}

interface UseAgentStreamReturn {
  state: ChatState;
  sendMessage: (text: string) => Promise<void>;
  createThread: () => Promise<string | null>;
  resetConversation: () => void;
}

export function useAgentStream({ agent }: UseAgentStreamOptions): UseAgentStreamReturn {
  const [state, setState] = useState<ChatState>({
    messages: [],
    threadId: null,
    parentMessageId: 0,
    isStreaming: false,
    currentStatus: null,
    error: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Create a new conversation thread.
   * 
   * CONCEPT: Thread Creation
   * ------------------------
   * Before starting a conversation, create a thread to maintain context.
   * The thread_id returned should be stored and passed to all agent:run calls.
   */
  const createThread = useCallback(async (): Promise<string | null> => {
    try {
      const response = await fetch(`${API_URL}/api/threads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin_application: 'cortex-agents-demo' }),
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
  }, []);

  /**
   * Reset the conversation state.
   */
  const resetConversation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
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
   * 
   * CONCEPT: SSE Streaming Flow
   * ---------------------------
   * 1. Add user message to state
   * 2. Send request to backend
   * 3. Iterate over SSE events
   * 4. Update state as events arrive
   * 5. Extract message_id from metadata for next turn
   */
  const sendMessage = useCallback(async (text: string) => {
    if (!agent) {
      setState(prev => ({ ...prev, error: 'No agent selected' }));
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

    try {
      // Build request
      // CONCEPT: Agent Run Request
      // --------------------------
      // Key fields:
      // - thread_id: Links messages in a conversation
      // - parent_message_id: ID of previous assistant message (0 for first)
      // - messages: Current message to send
      const request = {
        database: agent.database,
        schema: agent.schema,
        agent_name: agent.name,
        thread_id: threadId,
        parent_message_id: state.parentMessageId,
        messages: [userMessage],
        stream: true,
      };

      // Start streaming request
      const response = await fetch(`${API_URL}/api/agent/run`, {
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
      let newParentMessageId = state.parentMessageId;

      /**
       * CONCEPT: Event Stream Processing
       * ---------------------------------
       * The fetch-event-stream library provides an async iterator
       * over SSE events. We process each event type differently:
       * 
       * - response.text.delta: Append to streaming text
       * - response.status: Update status display
       * - metadata: Extract message_id for next turn
       * - response: Final complete response
       * - error: Handle errors
       */
      const stream = events(response);
      
      for await (const event of stream) {
        if (!event.data || event.data === '[DONE]') {
          continue;
        }

        try {
          const data = JSON.parse(event.data);

          // Handle different event types
          const eventType = event.event || 'message';

          switch (eventType) {
            case 'response.text.delta': {
              // CONCEPT: Streaming Text Deltas
              // ------------------------------
              // Each delta contains a small piece of text.
              // Concatenate them for the full response.
              const delta = data as TextDeltaEvent;
              assistantContent += delta.text;
              
              // Update UI with current streaming content
              setState(prev => {
                const messages = [...prev.messages];
                const lastMsg = messages[messages.length - 1];
                
                if (lastMsg?.role === 'assistant') {
                  // Update existing assistant message
                  messages[messages.length - 1] = {
                    role: 'assistant',
                    content: [{ type: 'text', text: assistantContent }],
                  };
                } else {
                  // Add new assistant message
                  messages.push({
                    role: 'assistant',
                    content: [{ type: 'text', text: assistantContent }],
                  });
                }
                
                return { ...prev, messages };
              });
              break;
            }

            case 'response.status': {
              // CONCEPT: Status Updates
              // -----------------------
              // Shows what the agent is doing (planning, executing tool, etc.)
              const status = data as StatusEvent;
              setState(prev => ({
                ...prev,
                currentStatus: status.message,
              }));
              break;
            }

            case 'metadata': {
              // CONCEPT: Message ID for Multi-Turn
              // ----------------------------------
              // The metadata event contains the message_id that should
              // be used as parent_message_id in the next request.
              // This is how the server knows which message we're replying to.
              const metadata = data as MetadataEvent;
              if (metadata.metadata?.message_id !== undefined) {
                newParentMessageId = metadata.metadata.message_id;
              }
              break;
            }

            case 'response': {
              // CONCEPT: Final Response
              // -----------------------
              // This is the complete aggregated response.
              // For non-streaming clients, this is the only event needed.
              // We already built our response from deltas, so we just
              // update the parent_message_id.
              break;
            }

            case 'error': {
              // Handle error events
              throw new Error(data.message || 'Unknown error');
            }

            case 'response.tool_use':
            case 'response.tool_result':
            case 'response.table':
            case 'response.chart':
              // These events contain tool usage info
              // For this demo, we show them in the status
              setState(prev => ({
                ...prev,
                currentStatus: `Using tool: ${data.name || data.tool_type || 'processing'}`,
              }));
              break;
          }
        } catch (parseError) {
          // Non-JSON data, skip
          console.warn('Failed to parse event data:', parseError);
        }
      }

      // Stream complete - update final state
      setState(prev => ({
        ...prev,
        parentMessageId: newParentMessageId,
        isStreaming: false,
        currentStatus: null,
      }));

    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        // Request was cancelled
        return;
      }

      setState(prev => ({
        ...prev,
        isStreaming: false,
        currentStatus: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      }));
    }
  }, [agent, state.threadId, state.parentMessageId, createThread]);

  return {
    state,
    sendMessage,
    createThread,
    resetConversation,
  };
}
