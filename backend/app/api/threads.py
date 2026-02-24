"""
API endpoints for thread management.

CONCEPT: Threads for Multi-Turn Conversations
---------------------------------------------
Threads maintain conversation state on the Snowflake server side.

Workflow:
1. Create a thread: POST /api/v2/cortex/threads
   -> Returns: { "thread_id": 59935229561, ... }  # Integer!

2. Send first message with thread_id and parent_message_id=0
   -> Response includes message_id in metadata event

3. Send follow-up with same thread_id and parent_message_id=<previous_message_id>
   -> Agent has context of the entire conversation

Benefits:
- Server maintains conversation history
- Reduces payload size (don't need to send full history)
- Enables conversation resumption
"""

from fastapi import APIRouter, HTTPException
from typing import Optional
import httpx

from app.auth.snowflake import get_account_url_uncached, get_auth_headers
from app.models.schemas import CreateThreadRequest, ThreadResponse
from app.config import get_settings


router = APIRouter(prefix="/api/threads", tags=["threads"])


@router.post("", response_model=ThreadResponse)
async def create_thread(
    request: CreateThreadRequest = CreateThreadRequest(),
    connection: Optional[str] = None
) -> ThreadResponse:
    """
    Create a new conversation thread.
    
    CONCEPT: Thread Creation
    ------------------------
    Endpoint: POST /api/v2/cortex/threads
    
    Request body: {} (empty works, or optional origin_application)
    
    Response:
    {
      "thread_id": 59935229561,  # Integer!
      "thread_name": "",
      "origin_application": "",
      "created_on": 1771949817845,
      "updated_on": 1771949817845
    }
    
    Args:
        request: Thread creation request (optional)
        connection: Snow CLI connection name to use
        
    Returns:
        ThreadResponse: Contains the thread_id (integer)
    """
    settings = get_settings()
    account_url = get_account_url_uncached(connection)
    headers = get_auth_headers(connection)
    
    url = f"{account_url}/api/v2/cortex/threads"
    
    body = {}
    if request.origin_application:
        body["origin_application"] = request.origin_application
    
    async with httpx.AsyncClient(timeout=settings.api_timeout_seconds) as client:
        try:
            response = await client.post(
                url,
                headers=headers,
                json=body
            )
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Thread creation failed: {response.text}"
                )
            
            data = response.json()
            return ThreadResponse(thread_id=int(data["thread_id"]))
            
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=500,
                detail=f"Request failed: {str(e)}"
            )


@router.get("/{thread_id}/messages")
async def get_thread_messages(
    thread_id: int,
    connection: Optional[str] = None
) -> dict:
    """
    Get messages in a thread.
    
    Args:
        thread_id: The thread identifier
        connection: Snow CLI connection name to use
        
    Returns:
        dict: Thread messages and metadata
    """
    settings = get_settings()
    account_url = get_account_url_uncached(connection)
    headers = get_auth_headers(connection)
    
    url = f"{account_url}/api/v2/cortex/threads/{thread_id}/messages"
    
    async with httpx.AsyncClient(timeout=settings.api_timeout_seconds) as client:
        try:
            response = await client.get(url, headers=headers)
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to get messages: {response.text}"
                )
            
            return response.json()
            
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=500,
                detail=f"Request failed: {str(e)}"
            )


@router.delete("/{thread_id}")
async def delete_thread(
    thread_id: int,
    connection: Optional[str] = None
) -> dict:
    """
    Delete a conversation thread.
    
    Args:
        thread_id: The thread identifier
        connection: Snow CLI connection name to use
        
    Returns:
        dict: Confirmation message
    """
    settings = get_settings()
    account_url = get_account_url_uncached(connection)
    headers = get_auth_headers(connection)
    
    url = f"{account_url}/api/v2/cortex/threads/{thread_id}"
    
    async with httpx.AsyncClient(timeout=settings.api_timeout_seconds) as client:
        try:
            response = await client.delete(url, headers=headers)
            
            if response.status_code not in [200, 204]:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to delete thread: {response.text}"
                )
            
            return {"message": f"Thread {thread_id} deleted"}
            
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=500,
                detail=f"Request failed: {str(e)}"
            )
