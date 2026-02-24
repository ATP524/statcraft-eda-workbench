"""Database queries for conversations and messages."""

from typing import List, Optional
from uuid import UUID
from . import get_connection


async def create_conversation(
    connection_name: str,
    agent_fqn: str,
    title: Optional[str] = None,
    thread_id: Optional[int] = None
) -> dict:
    """Create a new conversation."""
    async with get_connection() as conn:
        row = await conn.fetchrow(
            """
            INSERT INTO conversations (connection_name, agent_fqn, title, thread_id)
            VALUES ($1, $2, $3, $4)
            RETURNING id, connection_name, agent_fqn, title, thread_id, created_at, updated_at
            """,
            connection_name, agent_fqn, title, str(thread_id) if thread_id else None
        )
        return dict(row)


async def get_conversation(conversation_id: UUID) -> Optional[dict]:
    """Get a conversation by ID."""
    async with get_connection() as conn:
        row = await conn.fetchrow(
            """
            SELECT id, connection_name, agent_fqn, title, thread_id, created_at, updated_at
            FROM conversations WHERE id = $1
            """,
            conversation_id
        )
        return dict(row) if row else None


async def list_conversations(
    connection_name: Optional[str] = None,
    agent_fqn: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 50
) -> List[dict]:
    """List conversations with optional filters."""
    async with get_connection() as conn:
        query = """
            SELECT c.id, c.connection_name, c.agent_fqn, c.title, c.thread_id, 
                   c.created_at, c.updated_at,
                   (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) as message_count
            FROM conversations c
            WHERE 1=1
        """
        params = []
        param_idx = 1
        
        if connection_name:
            query += f" AND c.connection_name = ${param_idx}"
            params.append(connection_name)
            param_idx += 1
        
        if agent_fqn:
            query += f" AND c.agent_fqn = ${param_idx}"
            params.append(agent_fqn)
            param_idx += 1
        
        if search:
            query += f" AND c.title ILIKE ${param_idx}"
            params.append(f"%{search}%")
            param_idx += 1
        
        query += f" ORDER BY c.updated_at DESC LIMIT ${param_idx}"
        params.append(limit)
        
        rows = await conn.fetch(query, *params)
        return [dict(row) for row in rows]


async def update_conversation(
    conversation_id: UUID,
    title: Optional[str] = None,
    thread_id: Optional[int] = None
) -> Optional[dict]:
    """Update a conversation."""
    async with get_connection() as conn:
        updates = []
        params = []
        param_idx = 1
        
        if title is not None:
            updates.append(f"title = ${param_idx}")
            params.append(title)
            param_idx += 1
        
        if thread_id is not None:
            updates.append(f"thread_id = ${param_idx}")
            params.append(str(thread_id))
            param_idx += 1
        
        if not updates:
            return await get_conversation(conversation_id)
        
        params.append(conversation_id)
        query = f"""
            UPDATE conversations SET {', '.join(updates)}
            WHERE id = ${param_idx}
            RETURNING id, connection_name, agent_fqn, title, thread_id, created_at, updated_at
        """
        
        row = await conn.fetchrow(query, *params)
        return dict(row) if row else None


async def delete_conversation(conversation_id: UUID) -> bool:
    """Delete a conversation and its messages."""
    async with get_connection() as conn:
        result = await conn.execute(
            "DELETE FROM conversations WHERE id = $1",
            conversation_id
        )
        return result == "DELETE 1"


async def add_message(
    conversation_id: UUID,
    role: str,
    content: str
) -> dict:
    """Add a message to a conversation."""
    async with get_connection() as conn:
        row = await conn.fetchrow(
            """
            INSERT INTO messages (conversation_id, role, content)
            VALUES ($1, $2, $3)
            RETURNING id, conversation_id, role, content, created_at
            """,
            conversation_id, role, content
        )
        await conn.execute(
            "UPDATE conversations SET updated_at = NOW() WHERE id = $1",
            conversation_id
        )
        return dict(row)


async def get_messages(conversation_id: UUID) -> List[dict]:
    """Get all messages for a conversation."""
    async with get_connection() as conn:
        rows = await conn.fetch(
            """
            SELECT id, conversation_id, role, content, created_at
            FROM messages WHERE conversation_id = $1
            ORDER BY created_at ASC
            """,
            conversation_id
        )
        return [dict(row) for row in rows]
