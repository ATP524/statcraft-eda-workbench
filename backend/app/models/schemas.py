"""
Pydantic models for request/response schemas.

CONCEPT: Type Safety with Pydantic
----------------------------------
These models provide:
1. Request validation
2. Response serialization
3. Auto-generated API documentation
4. Type hints for better IDE support
"""

from typing import Optional, List, Dict, Any, Literal
from pydantic import BaseModel, Field


# =============================================================================
# Connection Models
# =============================================================================

class ConnectionInfo(BaseModel):
    """Information about a Snow CLI connection."""
    name: str
    account: str
    user: str
    warehouse: Optional[str] = None
    authenticator: str = "snowflake"
    is_default: bool = False


class ConnectionListResponse(BaseModel):
    """Response containing list of available connections."""
    connections: List[ConnectionInfo]
    default_connection: str


# =============================================================================
# Agent Models
# =============================================================================

class AgentInfo(BaseModel):
    """Information about a Cortex Agent."""
    name: str
    database: str
    schema_name: str = Field(alias="schema")
    comment: Optional[str] = None
    created_on: Optional[str] = None
    
    class Config:
        populate_by_name = True


class AgentListResponse(BaseModel):
    """Response containing list of available agents."""
    agents: List[AgentInfo]


# =============================================================================
# Thread Models
# =============================================================================

class CreateThreadRequest(BaseModel):
    """
    Request to create a new conversation thread.
    
    CONCEPT: Threads for Multi-Turn Conversations
    ---------------------------------------------
    Threads maintain conversation state on the server side.
    Creating a thread returns a thread_id that should be
    included in all subsequent agent:run requests.
    """
    origin_application: Optional[str] = None


class ThreadResponse(BaseModel):
    """Response from thread creation."""
    thread_id: int


# =============================================================================
# Message Models
# =============================================================================

class MessageContent(BaseModel):
    """
    Content item within a message.
    
    CONCEPT: Message Content Types
    ------------------------------
    Messages can contain multiple content items of different types:
    - text: Plain text content
    - tool_use: Agent requesting to use a tool
    - tool_result: Result from tool execution
    """
    type: Literal["text", "tool_use", "tool_result", "chart", "table", "thinking"]
    text: Optional[str] = None
    # Additional fields for tool_use/tool_result omitted for brevity
    # The full schema is passed through to the API


class Message(BaseModel):
    """
    A message in the conversation.
    
    CONCEPT: Message Structure
    --------------------------
    Messages follow a standard format with:
    - role: "user" or "assistant"
    - content: Array of content items
    """
    role: Literal["user", "assistant"]
    content: List[Dict[str, Any]]  # Flexible to handle all content types


# =============================================================================
# Agent Run Models
# =============================================================================

class AgentRunRequest(BaseModel):
    """
    Request to run an agent.
    
    CONCEPT: Agent Run Request Structure
    ------------------------------------
    Key fields:
    - thread_id: Links to conversation thread (optional for stateless)
    - parent_message_id: ID of previous message for multi-turn
    - messages: The conversation history + current message
    - stream: Whether to receive SSE events (default: true)
    
    When using threads:
    - First message: parent_message_id = 0
    - Subsequent: parent_message_id = previous response's message_id
    """
    # Agent identification
    database: str
    schema_name: str = Field(alias="schema")
    agent_name: str
    
    # Thread management (for multi-turn)
    thread_id: Optional[int] = None
    parent_message_id: Optional[int] = 0
    
    # The message to send
    messages: List[Message]
    
    # Streaming control
    stream: bool = True
    
    class Config:
        populate_by_name = True


class ToolSpec(BaseModel):
    """Tool specification for agent configuration."""
    type: str
    name: str
    description: Optional[str] = None
    input_schema: Optional[Dict[str, Any]] = None


class Tool(BaseModel):
    """Tool definition including its specification."""
    tool_spec: ToolSpec


class AgentRunRequestDirect(BaseModel):
    """
    Request to run agent directly (without agent object).
    
    CONCEPT: Direct vs Object-Based Agent Calls
    -------------------------------------------
    You can call agent:run two ways:
    
    1. With Agent Object (this demo's approach):
       POST /api/v2/databases/{db}/schemas/{schema}/agents/{name}:run
       - Uses pre-configured agent with tools defined
       
    2. Without Agent Object (direct):
       POST /api/v2/cortex/agent:run
       - Pass tools and tool_resources in the request body
       - More flexible but requires more configuration per request
    """
    thread_id: Optional[int] = None
    parent_message_id: Optional[int] = 0
    messages: List[Message]
    stream: bool = True
    
    # Required for direct calls (without agent object)
    models: Optional[Dict[str, str]] = None  # e.g., {"orchestration": "claude-4-sonnet"}
    instructions: Optional[Dict[str, str]] = None
    tools: Optional[List[Tool]] = None
    tool_resources: Optional[Dict[str, Any]] = None


# =============================================================================
# SSE Event Models
# =============================================================================

class SSEEvent(BaseModel):
    """
    Parsed SSE event from agent:run response.
    
    CONCEPT: SSE Event Structure
    ----------------------------
    Events come as:
      event: <event_type>
      data: <json_payload>
    
    Common event types:
    - response.text.delta: Streaming text token
    - response.tool_use: Tool invocation
    - response.tool_result: Tool result
    - response.status: Status update
    - metadata: Contains message_id for next turn
    - response: Final aggregated response
    - error: Error occurred
    """
    event: str
    data: Dict[str, Any]


# =============================================================================
# Conversation Models
# =============================================================================

class ConversationCreate(BaseModel):
    """Request to create a new conversation."""
    connection_name: str
    agent_fqn: str
    title: Optional[str] = None
    thread_id: Optional[int] = None


class ConversationUpdate(BaseModel):
    """Request to update a conversation."""
    title: Optional[str] = None
    thread_id: Optional[int] = None


class MessageCreate(BaseModel):
    """Request to add a message to a conversation."""
    role: Literal["user", "assistant"]
    content: str


class ConversationMessage(BaseModel):
    """A message in a conversation."""
    id: str
    conversation_id: str
    role: str
    content: str
    created_at: str


class Conversation(BaseModel):
    """A conversation with its messages."""
    id: str
    connection_name: str
    agent_fqn: str
    title: Optional[str] = None
    thread_id: Optional[int] = None
    created_at: str
    updated_at: str
    message_count: Optional[int] = 0
    messages: Optional[List[ConversationMessage]] = None


class ConversationListResponse(BaseModel):
    """Response containing list of conversations."""
    conversations: List[Conversation]
