"""
API endpoint for running agents with SSE streaming.

CONCEPT: Agent Run with SSE Streaming
-------------------------------------
This is the core endpoint that proxies requests to the Cortex Agents API
and streams responses back using Server-Sent Events (SSE).

The flow:
1. Frontend sends message to our backend
2. Backend forwards to Snowflake's agent:run API
3. Snowflake streams SSE events
4. Backend forwards events to frontend in real-time

Why proxy instead of direct frontend calls?
- Credential management stays server-side
- Can add logging, rate limiting, transformation
- CORS handling is simpler
- Can cache auth tokens
"""

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from typing import Optional
import httpx
import json

from app.auth.snowflake import get_account_url, get_auth_headers
from app.models.schemas import AgentRunRequest
from app.services.sse_handler import format_sse_event
from app.config import get_settings


router = APIRouter(prefix="/api/agent", tags=["agent"])


@router.post("/run")
async def run_agent(request: AgentRunRequest):
    """
    Run a Cortex Agent and stream the response.
    
    CONCEPT: SSE Streaming Response
    -------------------------------
    We use StreamingResponse with media_type="text/event-stream"
    to forward SSE events from Snowflake to the client.
    
    The client receives events like:
    
    event: response.status
    data: {"message":"Planning the next steps","status":"planning"}
    
    event: response.text.delta
    data: {"content_index":0,"text":"Hello"}
    
    event: metadata
    data: {"metadata":{"message_id":42}}
    
    event: response
    data: {"role":"assistant","content":[...]}
    
    Args:
        request: Agent run request with message and thread info
        
    Returns:
        StreamingResponse: SSE event stream
    """
    settings = get_settings()
    account_url = get_account_url()
    headers = get_auth_headers()
    
    # Add SSE accept header
    headers["Accept"] = "text/event-stream"
    
    # Build the agent:run URL
    # Format: /api/v2/databases/{db}/schemas/{schema}/agents/{name}:run
    url = (
        f"{account_url}/api/v2/databases/{request.database}"
        f"/schemas/{request.schema_name}/agents/{request.agent_name}:run"
    )
    
    # Build the request body
    # CONCEPT: Request Body Structure
    # --------------------------------
    # Required fields:
    # - messages: Array of {role, content} objects
    #
    # Optional fields for multi-turn:
    # - thread_id: Links to a conversation thread
    # - parent_message_id: Previous message ID (0 for first message)
    #
    # The 'stream' field defaults to true for SSE responses
    body = {
        "messages": [msg.model_dump() for msg in request.messages],
        "stream": request.stream
    }
    
    # Add thread info if provided
    if request.thread_id:
        body["thread_id"] = request.thread_id
        body["parent_message_id"] = request.parent_message_id or 0
    
    async def event_generator():
        """
        Async generator that yields SSE events.
        
        CONCEPT: Async Streaming
        ------------------------
        We use httpx's streaming capability to read the response
        incrementally. This is crucial for SSE because:
        1. We don't wait for the full response
        2. Events are forwarded as they arrive
        3. Memory usage stays low
        """
        async with httpx.AsyncClient(timeout=None) as client:
            try:
                async with client.stream(
                    "POST",
                    url,
                    headers=headers,
                    json=body
                ) as response:
                    # Check for errors
                    if response.status_code != 200:
                        error_body = await response.aread()
                        yield format_sse_event("error", {
                            "code": str(response.status_code),
                            "message": error_body.decode()
                        })
                        return
                    
                    # Forward each line from the upstream SSE
                    async for line in response.aiter_lines():
                        if line.strip():
                            yield f"{line}\n"
                        else:
                            yield "\n"
                            
            except httpx.RequestError as e:
                yield format_sse_event("error", {
                    "code": "CONNECTION_ERROR",
                    "message": str(e)
                })
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            # CONCEPT: SSE Response Headers
            # -----------------------------
            # Cache-Control: no-cache - Prevents caching of stream
            # Connection: keep-alive - Maintains persistent connection
            # X-Accel-Buffering: no - Disables nginx buffering
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@router.post("/run/sync")
async def run_agent_sync(request: AgentRunRequest) -> dict:
    """
    Run a Cortex Agent and return a single JSON response (non-streaming).
    
    CONCEPT: Non-Streaming Mode
    ---------------------------
    Set stream=false to receive a single JSON response instead of SSE.
    
    Useful when:
    - Client doesn't support SSE
    - You need to process the complete response
    - Simpler integration requirements
    
    Tradeoff: User waits longer for any response (no incremental updates)
    
    Args:
        request: Agent run request with stream=false
        
    Returns:
        dict: Complete agent response
    """
    settings = get_settings()
    account_url = get_account_url()
    headers = get_auth_headers()
    headers["Accept"] = "application/json"
    
    url = (
        f"{account_url}/api/v2/databases/{request.database}"
        f"/schemas/{request.schema_name}/agents/{request.agent_name}:run"
    )
    
    body = {
        "messages": [msg.model_dump() for msg in request.messages],
        "stream": False  # Force non-streaming
    }
    
    if request.thread_id:
        body["thread_id"] = request.thread_id
        body["parent_message_id"] = request.parent_message_id or 0
    
    async with httpx.AsyncClient(timeout=settings.api_timeout_seconds) as client:
        try:
            response = await client.post(url, headers=headers, json=body)
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Agent run failed: {response.text}"
                )
            
            return response.json()
            
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=500,
                detail=f"Request failed: {str(e)}"
            )
