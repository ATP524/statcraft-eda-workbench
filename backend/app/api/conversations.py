"""API endpoints for conversation history management."""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from uuid import UUID

from app.models.schemas import (
    Conversation,
    ConversationCreate,
    ConversationUpdate,
    ConversationMessage,
    ConversationListResponse,
    MessageCreate,
)
from app.db import queries


router = APIRouter(prefix="/api/conversations", tags=["conversations"])


def serialize_conversation(row: dict) -> Conversation:
    """Convert database row to Conversation model."""
    return Conversation(
        id=str(row["id"]),
        connection_name=row["connection_name"],
        agent_fqn=row["agent_fqn"],
        title=row.get("title"),
        thread_id=row.get("thread_id"),
        created_at=row["created_at"].isoformat(),
        updated_at=row["updated_at"].isoformat(),
        message_count=row.get("message_count", 0),
    )


def serialize_message(row: dict) -> ConversationMessage:
    """Convert database row to ConversationMessage model."""
    return ConversationMessage(
        id=str(row["id"]),
        conversation_id=str(row["conversation_id"]),
        role=row["role"],
        content=row["content"],
        created_at=row["created_at"].isoformat(),
    )


@router.get("", response_model=ConversationListResponse)
async def list_conversations(
    connection: Optional[str] = Query(None, description="Filter by connection name"),
    agent: Optional[str] = Query(None, description="Filter by agent FQN"),
    search: Optional[str] = Query(None, description="Search in conversation titles"),
    limit: int = Query(50, ge=1, le=100, description="Maximum number of results"),
) -> ConversationListResponse:
    """List conversations with optional filters."""
    rows = await queries.list_conversations(
        connection_name=connection,
        agent_fqn=agent,
        search=search,
        limit=limit,
    )
    return ConversationListResponse(
        conversations=[serialize_conversation(row) for row in rows]
    )


@router.post("", response_model=Conversation)
async def create_conversation(request: ConversationCreate) -> Conversation:
    """Create a new conversation."""
    row = await queries.create_conversation(
        connection_name=request.connection_name,
        agent_fqn=request.agent_fqn,
        title=request.title,
        thread_id=request.thread_id,
    )
    return serialize_conversation(row)


@router.get("/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: UUID) -> Conversation:
    """Get a conversation by ID with all messages."""
    row = await queries.get_conversation(conversation_id)
    if not row:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    messages = await queries.get_messages(conversation_id)
    conversation = serialize_conversation(row)
    conversation.messages = [serialize_message(m) for m in messages]
    return conversation


@router.patch("/{conversation_id}", response_model=Conversation)
async def update_conversation(
    conversation_id: UUID,
    request: ConversationUpdate,
) -> Conversation:
    """Update a conversation."""
    row = await queries.update_conversation(
        conversation_id,
        title=request.title,
        thread_id=request.thread_id,
    )
    if not row:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return serialize_conversation(row)


@router.delete("/{conversation_id}")
async def delete_conversation(conversation_id: UUID) -> dict:
    """Delete a conversation."""
    deleted = await queries.delete_conversation(conversation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"deleted": True}


@router.post("/{conversation_id}/messages", response_model=ConversationMessage)
async def add_message(
    conversation_id: UUID,
    request: MessageCreate,
) -> ConversationMessage:
    """Add a message to a conversation."""
    conversation = await queries.get_conversation(conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    row = await queries.add_message(
        conversation_id=conversation_id,
        role=request.role,
        content=request.content,
    )
    return serialize_message(row)


@router.get("/{conversation_id}/messages")
async def get_messages(conversation_id: UUID) -> list[ConversationMessage]:
    """Get all messages for a conversation."""
    conversation = await queries.get_conversation(conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    messages = await queries.get_messages(conversation_id)
    return [serialize_message(m) for m in messages]
