'use client';

import { CodeBlock, TabbedCodeBlock } from '@/components/docs/CodeBlock';
import { ArrowRight, ArrowLeft, Database, Layers, Server, Table, Code, Workflow, Snowflake, Cloud, Zap, Shield } from 'lucide-react';
import Link from 'next/link';

export default function PostgresStoragePage() {
  return (
    <div className="space-y-8 pb-16 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          PostgreSQL Storage
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Client-side persistence for conversation history using PostgreSQL.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Layers className="w-6 h-6 text-blue-500" />
          Two-Layer Architecture
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400">
          This demo uses PostgreSQL as a client-side persistence layer alongside Snowflake's server-side thread management.
          While Snowflake handles the agent's memory, your application needs to track:
        </p>
        
        <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
          <li>Which conversations belong to which users</li>
          <li>The mapping between your app's conversation IDs and Snowflake thread_ids</li>
          <li>Display-friendly message content for the chat UI</li>
          <li>Conversation titles and metadata</li>
        </ul>

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
              <Server className="w-4 h-4" />
              Snowflake (Server-Side)
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1 list-disc list-inside">
              <li>Manages thread state</li>
              <li>Message history for the LLM</li>
              <li>Handles context window</li>
              <li>Thread API operations</li>
            </ul>
          </div>
          
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2 flex items-center gap-2">
              <Database className="w-4 h-4" />
              PostgreSQL (Client-Side)
            </h4>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-1 list-disc list-inside">
              <li>User-conversation associations</li>
              <li>UI-friendly message content</li>
              <li>thread_id mappings</li>
              <li>Custom metadata & search</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Snowflake className="w-6 h-6 text-cyan-500" />
          Snowflake Postgres Alternative
        </h2>
        
        <div className="p-4 bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800 rounded-lg">
          <p className="text-cyan-800 dark:text-cyan-200">
            <strong>New:</strong> <a href="https://docs.snowflake.com/LIMITEDACCESS/postgres" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">Snowflake Postgres</a> is 
            a fully managed PostgreSQL service running natively in Snowflake's AI Data Cloud. 
            It offers 100% PostgreSQL compatibility—use the same drivers, ORMs, and tools you already know.
          </p>
        </div>

        <p className="text-gray-600 dark:text-gray-400">
          Instead of running a separate PostgreSQL instance, you can use Snowflake Postgres for conversation storage.
          Your existing code works unchanged—just point your connection string to Snowflake Postgres.
        </p>

        <TabbedCodeBlock
          title="Snowflake Postgres Connection"
          tabs={[
            {
              label: 'Connection',
              language: 'python',
              code: `# Same asyncpg code—just different connection string
import asyncpg
import os

# Snowflake Postgres connection string format:
# postgresql://<user>:<password>@<account>-<instance>.postgres.snowflakecomputing.com:5432/<database>

async def init_db():
    """Connect to Snowflake Postgres."""
    database_url = os.getenv(
        "DATABASE_URL",
        "postgresql://admin:pass@myaccount-myinstance.postgres.snowflakecomputing.com:5432/cortex_demo"
    )
    
    # Works exactly like local PostgreSQL
    pool = await asyncpg.create_pool(
        database_url,
        min_size=2,
        max_size=10,
        ssl="require"  # SSL required for Snowflake Postgres
    )
    return pool`,
            },
            {
              label: 'Same Schema',
              language: 'bash',
              code: `-- Your existing schema works unchanged in Snowflake Postgres
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    connection_name VARCHAR(255) NOT NULL,
    agent_fqn VARCHAR(500) NOT NULL,
    thread_id VARCHAR(255),
    title VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL 
        REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- All your indexes, triggers, and queries work identically`,
            },
            {
              label: 'pg_lake (Iceberg)',
              language: 'bash',
              code: `-- pg_lake: Query Iceberg tables from Snowflake Postgres
-- No ETL needed—direct access to your data lakehouse

-- Enable the pg_lake extension
CREATE EXTENSION pg_lake;

-- Create a foreign table pointing to Iceberg
CREATE FOREIGN TABLE analytics.conversation_metrics (
    conversation_id UUID,
    message_count INT,
    avg_response_time FLOAT,
    last_activity TIMESTAMP
) SERVER iceberg_server
OPTIONS (
    table_path 's3://my-bucket/iceberg/conversation_metrics'
);

-- Query transactional + analytical data together
SELECT 
    c.id,
    c.title,
    m.message_count,
    m.avg_response_time
FROM conversations c
JOIN analytics.conversation_metrics m 
    ON c.id = m.conversation_id
WHERE m.avg_response_time > 2.0;`,
            },
          ]}
        />

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Cloud className="w-4 h-4 text-blue-500" />
              Unified Platform
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Run Postgres alongside Cortex Agents on the same platform. One bill, one security perimeter.
            </p>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              Zero ETL
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Use pg_lake to query Iceberg tables directly. No data movement between transactional and analytical systems.
            </p>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-500" />
              Enterprise Ready
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              High availability, automated backups (10 days free), Private Link, and Customer Managed Keys.
            </p>
          </div>
        </div>

        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
          <p className="text-amber-800 dark:text-amber-200 text-sm">
            <strong>Availability:</strong> Snowflake Postgres is available on AWS and Azure (versions 16-18). 
            Check <a href="https://docs.snowflake.com/LIMITEDACCESS/postgres" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">documentation</a> for 
            regional availability and current status.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Table className="w-6 h-6 text-purple-500" />
          Database Schema (Local PostgreSQL)
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400">
          Two tables with a foreign key relationship:
        </p>

        <CodeBlock
          title="init.sql"
          language="bash"
          showLineNumbers
          code={`-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- conversations: Links app sessions to Snowflake threads
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    connection_name VARCHAR(255) NOT NULL,  -- Snowflake connection
    agent_fqn VARCHAR(500) NOT NULL,        -- database.schema.agent_name
    thread_id VARCHAR(255),                  -- Snowflake thread_id
    title VARCHAR(255),                      -- User-friendly name
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- messages: Stores message content for the UI
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL 
        REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL 
        CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for fast lookups
CREATE INDEX idx_conversations_connection_agent 
    ON conversations(connection_name, agent_fqn);
CREATE INDEX idx_conversations_updated_at 
    ON conversations(updated_at DESC);
CREATE INDEX idx_messages_conversation_id 
    ON messages(conversation_id);
CREATE INDEX idx_messages_created_at 
    ON messages(created_at);

-- Auto-update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER conversations_updated_at
    BEFORE UPDATE ON conversations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();`}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Workflow className="w-6 h-6 text-orange-500" />
          Data Flow
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400">
          How data flows through the system when a user sends a message:
        </p>
        
        <div className="bg-gray-900 rounded-lg p-6 overflow-x-auto">
          <pre className="text-sm text-gray-100 font-mono whitespace-pre">
{`┌─────────────────────────────────────────────────────────────────────────┐
│                           User Sends Message                             │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          Frontend (React)                                │
│  1. POST /api/conversations/{id}/messages  (save user message to PG)    │
│  2. POST /api/run (stream to Cortex Agent with thread_id)               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
┌────────────────────────────┐    ┌────────────────────────────────────────┐
│      PostgreSQL (Local)    │    │         Snowflake Cortex                │
│  • Save user message       │    │  • Receive thread_id + message          │
│  • role: "user"            │    │  • Process with full thread context     │
│  • content: "Hello!"       │    │  • Return SSE stream                    │
└────────────────────────────┘    └────────────────────────────────────────┘
                                               │
                                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        SSE Stream Processing                             │
│  • response.text.delta → Stream to UI                                    │
│  • metadata → Extract message_id for next turn                           │
│  • response → Save complete assistant message to PostgreSQL              │
└─────────────────────────────────────────────────────────────────────────┘`}
          </pre>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Code className="w-6 h-6 text-cyan-500" />
          Python Implementation
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400">
          The backend uses <code className="text-blue-600 dark:text-blue-400 bg-gray-100 dark:bg-gray-800 px-1 rounded">asyncpg</code> for 
          async PostgreSQL operations with connection pooling.
        </p>

        <TabbedCodeBlock
          title="Database Layer"
          tabs={[
            {
              label: 'Connection Pool',
              language: 'python',
              code: `# app/db/__init__.py
import asyncpg
from contextlib import asynccontextmanager
import os

_pool: Optional[asyncpg.Pool] = None

async def init_db():
    """Initialize connection pool at startup."""
    global _pool
    database_url = os.getenv(
        "DATABASE_URL", 
        "postgresql://demo:demo@localhost:5432/cortex_demo"
    )
    _pool = await asyncpg.create_pool(
        database_url, 
        min_size=2, 
        max_size=10
    )

async def close_db():
    """Close connection pool on shutdown."""
    global _pool
    if _pool:
        await _pool.close()
        _pool = None

@asynccontextmanager
async def get_connection():
    """Get a connection from the pool."""
    pool = get_pool()
    async with pool.acquire() as conn:
        yield conn`,
            },
            {
              label: 'Queries',
              language: 'python',
              code: `# app/db/queries.py
from typing import List, Optional
from uuid import UUID
from . import get_connection

async def create_conversation(
    connection_name: str,
    agent_fqn: str,
    title: Optional[str] = None,
    thread_id: Optional[int] = None
) -> dict:
    """Create conversation and link to Snowflake thread."""
    async with get_connection() as conn:
        row = await conn.fetchrow("""
            INSERT INTO conversations 
                (connection_name, agent_fqn, title, thread_id)
            VALUES ($1, $2, $3, $4)
            RETURNING id, connection_name, agent_fqn, 
                      title, thread_id, created_at, updated_at
        """, connection_name, agent_fqn, title, 
            str(thread_id) if thread_id else None)
        return dict(row)

async def add_message(
    conversation_id: UUID,
    role: str,
    content: str
) -> dict:
    """Add a message (user or assistant) to conversation."""
    async with get_connection() as conn:
        row = await conn.fetchrow("""
            INSERT INTO messages (conversation_id, role, content)
            VALUES ($1, $2, $3)
            RETURNING id, conversation_id, role, content, created_at
        """, conversation_id, role, content)
        
        # Update conversation timestamp
        await conn.execute("""
            UPDATE conversations SET updated_at = NOW() 
            WHERE id = $1
        """, conversation_id)
        
        return dict(row)

async def get_messages(conversation_id: UUID) -> List[dict]:
    """Get all messages for a conversation."""
    async with get_connection() as conn:
        rows = await conn.fetch("""
            SELECT id, conversation_id, role, content, created_at
            FROM messages WHERE conversation_id = $1
            ORDER BY created_at ASC
        """, conversation_id)
        return [dict(row) for row in rows]`,
            },
            {
              label: 'API Endpoints',
              language: 'python',
              code: `# app/api/conversations.py
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from uuid import UUID
from app.db import queries

router = APIRouter(prefix="/api/conversations", tags=["conversations"])

@router.post("", response_model=Conversation)
async def create_conversation(request: ConversationCreate):
    """Create a new conversation linked to a Snowflake thread."""
    row = await queries.create_conversation(
        connection_name=request.connection_name,
        agent_fqn=request.agent_fqn,
        title=request.title,
        thread_id=request.thread_id,
    )
    return serialize_conversation(row)

@router.get("/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: UUID):
    """Get a conversation by ID with all messages."""
    row = await queries.get_conversation(conversation_id)
    if not row:
        raise HTTPException(status_code=404, detail="Not found")
    
    messages = await queries.get_messages(conversation_id)
    conversation = serialize_conversation(row)
    conversation.messages = [serialize_message(m) for m in messages]
    return conversation

@router.post("/{conversation_id}/messages", response_model=Message)
async def add_message(conversation_id: UUID, request: MessageCreate):
    """Add a message to the conversation history."""
    conversation = await queries.get_conversation(conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Not found")
    
    row = await queries.add_message(
        conversation_id=conversation_id,
        role=request.role,
        content=request.content,
    )
    return serialize_message(row)

@router.delete("/{conversation_id}")
async def delete_conversation(conversation_id: UUID):
    """Delete a conversation and all its messages."""
    deleted = await queries.delete_conversation(conversation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True}`,
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Pydantic Models
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400">
          Type-safe request/response schemas:
        </p>

        <CodeBlock
          title="app/models/schemas.py"
          language="python"
          showLineNumbers
          code={`from pydantic import BaseModel
from typing import Optional, List, Literal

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
    messages: Optional[List[ConversationMessage]] = None`}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          When to Use Each Approach
        </h2>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg border border-cyan-200 dark:border-cyan-800">
            <h4 className="font-semibold text-cyan-800 dark:text-cyan-200 mb-2 flex items-center gap-2">
              <Snowflake className="w-4 h-4" />
              Snowflake Postgres
            </h4>
            <ul className="text-sm text-cyan-700 dark:text-cyan-300 space-y-1 list-disc list-inside">
              <li>All-in-one Snowflake platform</li>
              <li>Need to join transactional + analytical</li>
              <li>Prefer managed infrastructure</li>
              <li>Already using Cortex Agents</li>
            </ul>
          </div>
          
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2 flex items-center gap-2">
              <Database className="w-4 h-4" />
              Local PostgreSQL
            </h4>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-1 list-disc list-inside">
              <li>Multi-user applications with history</li>
              <li>Conversation search/filtering needed</li>
              <li>Custom metadata per conversation</li>
              <li>Offline-capable PWAs</li>
            </ul>
          </div>
          
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-2">Consider Simpler Options</h4>
            <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1 list-disc list-inside">
              <li>Single-user, ephemeral chats → Session storage</li>
              <li>No history needed → Track thread_id in memory</li>
              <li>Serverless functions → Snowflake threads only</li>
              <li>Simple demos → localStorage is sufficient</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="flex justify-between pt-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          href="/multi-turn"
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Multi-Turn</span>
        </Link>
        <Link
          href="/multi-turn/threads"
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <span>Next: Thread Management</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
