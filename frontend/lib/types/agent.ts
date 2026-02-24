/**
 * TypeScript types for Cortex Agents API.
 * 
 * CONCEPT: Type Definitions
 * -------------------------
 * These types mirror the API schemas to provide:
 * - Compile-time type checking
 * - IDE autocomplete
 * - Self-documenting code
 */

/**
 * Information about a Snow CLI connection.
 */
export interface ConnectionInfo {
  name: string;
  account: string;
  user: string;
  warehouse?: string;
  authenticator: string;
  is_default: boolean;
}

/**
 * Response from listing connections.
 */
export interface ConnectionListResponse {
  connections: ConnectionInfo[];
  default_connection: string;
}

/**
 * Information about a Cortex Agent.
 */
export interface AgentInfo {
  name: string;
  database: string;
  schema: string;
  comment?: string;
  created_on?: string;
}

/**
 * Response from listing agents.
 */
export interface AgentListResponse {
  agents: AgentInfo[];
}

/**
 * Thread creation response.
 * 
 * CONCEPT: Thread IDs
 * -------------------
 * Thread IDs are UUIDs that identify a conversation.
 * Store this and include in subsequent requests.
 */
export interface ThreadResponse {
  thread_id: number;
}

/**
 * A single message in the conversation.
 * 
 * CONCEPT: Message Structure
 * --------------------------
 * Messages have:
 * - role: "user" or "assistant"
 * - content: Array of content items (text, tool_use, tool_result, etc.)
 */
export interface Message {
  role: 'user' | 'assistant';
  content: MessageContent[];
}

/**
 * Content within a message.
 * 
 * CONCEPT: Content Types
 * ----------------------
 * - text: Plain text response
 * - tool_use: Agent invoking a tool
 * - tool_result: Result from tool execution
 * - chart: Vega-Lite chart specification
 * - table: SQL query results
 * - thinking: Agent reasoning (for transparency)
 */
export type MessageContent =
  | TextContent
  | ToolUseContent
  | ToolResultContent
  | ChartContent
  | TableContent
  | ThinkingContent;

export interface TextContent {
  type: 'text';
  text: string;
  annotations?: Annotation[];
}

export interface ToolUseContent {
  type: 'tool_use';
  tool_use: {
    tool_use_id: string;
    type: string;
    name: string;
    input: Record<string, unknown>;
  };
}

export interface ToolResultContent {
  type: 'tool_result';
  tool_result: {
    tool_use_id: string;
    type: string;
    name: string;
    content: ToolResultItem[];
    status: string;
  };
}

export interface ToolResultItem {
  type: 'json' | 'text';
  json?: Record<string, unknown>;
  text?: string;
}

export interface ChartContent {
  type: 'chart';
  chart: {
    tool_use_id: string;
    chart_spec: string; // Vega-Lite JSON as string
  };
}

export interface TableContent {
  type: 'table';
  table: {
    tool_use_id: string;
    query_id: string;
    result_set: ResultSet;
    title?: string;
  };
}

export interface ThinkingContent {
  type: 'thinking';
  thinking: {
    text: string;
    signature?: string;
  };
}

/**
 * Citation/annotation from Cortex Search.
 * 
 * CONCEPT: Citations
 * ------------------
 * When the agent uses Cortex Search, it includes citations
 * pointing to the source documents.
 */
export interface Annotation {
  type: 'cortex_search_citation';
  index: number;
  search_result_id: string;
  doc_id: string;
  doc_title: string;
  text: string;
}

/**
 * SQL result set structure.
 * 
 * CONCEPT: Result Sets
 * --------------------
 * Matches Snowflake's SQL API ResultSet format.
 * Contains metadata about columns and the actual data rows.
 */
export interface ResultSet {
  statementHandle: string;
  resultSetMetaData: {
    numRows: number;
    format: string;
    rowType: ColumnMetadata[];
  };
  data: unknown[][];
}

export interface ColumnMetadata {
  name: string;
  type: string;
  nullable: boolean;
}

/**
 * SSE event types from agent:run.
 * 
 * CONCEPT: Event Types
 * --------------------
 * The agent streams different event types:
 * - response.text.delta: Incremental text
 * - response.status: Status updates
 * - response.tool_use: Tool invocation
 * - response.tool_result: Tool results
 * - metadata: Contains message_id for multi-turn
 * - response: Final complete response
 * - error: Error information
 */
export type SSEEventType =
  | 'response.text.delta'
  | 'response.text'
  | 'response.text.annotation'
  | 'response.thinking.delta'
  | 'response.thinking'
  | 'response.tool_use'
  | 'response.tool_result'
  | 'response.tool_result.status'
  | 'response.table'
  | 'response.chart'
  | 'response.status'
  | 'response.warning'
  | 'metadata'
  | 'response'
  | 'error';

/**
 * Parsed SSE event.
 */
export interface SSEEvent {
  event: SSEEventType;
  data: Record<string, unknown>;
}

/**
 * Text delta event data.
 */
export interface TextDeltaEvent {
  content_index: number;
  text: string;
  is_elicitation?: boolean;
}

/**
 * Metadata event data.
 * 
 * CONCEPT: Message ID Tracking
 * ----------------------------
 * The metadata event contains message_id.
 * Use this as parent_message_id in the next request.
 */
export interface MetadataEvent {
  metadata: {
    role: string;
    message_id: number;
    run_id: string;
  };
}

/**
 * Status event data.
 */
export interface StatusEvent {
  status: string;
  message: string;
}

/**
 * Error event data.
 */
export interface ErrorEvent {
  code: string;
  message: string;
  request_id?: string;
}

/**
 * Agent run request.
 */
export interface AgentRunRequest {
  database: string;
  schema: string;
  agent_name: string;
  thread_id?: number;
  parent_message_id?: number;
  messages: Message[];
  stream?: boolean;
}

/**
 * Application state for the chat UI.
 */
export interface ChatState {
  messages: Message[];
  threadId: number | null;
  parentMessageId: number;
  isStreaming: boolean;
  currentStatus: string | null;
  error: string | null;
}
