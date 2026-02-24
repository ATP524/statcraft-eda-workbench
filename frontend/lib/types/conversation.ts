/**
 * Conversation types for the frontend.
 */

export interface ConversationMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  connection_name: string;
  agent_fqn: string;
  title: string | null;
  thread_id: number | null;
  created_at: string;
  updated_at: string;
  message_count: number;
  messages?: ConversationMessage[];
}
