"""
API endpoints for thread management.

CONCEPT: Threads for Multi-Turn Conversations
---------------------------------------------
Threads maintain conversation state on the Snowflake server side.

Workflow:
1. Create a thread: POST /api/v2/cortex/threads
   -> Returns: { "thread_id": "abc-123" }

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
import httpx

from app.auth.snowflake import get_account_url, get_auth_headers
from app.models.schemas import CreateThreadRequest, ThreadResponse
from app.config import get_settings


router = APIRouter(prefix="/api/threads", tags=["threads"])


@router.post("", response_model=ThreadResponse)
async def create_thread(request: CreateThreadRequest) -> ThreadResponse:
    """
    Create a new conversation thread.
    
    CONCEPT: Thread Creation
    ------------------------
    Endpoint: POST /api/v2/cortex/threads
    
    Request body:
    {
      "origin_application": "my-app-name"
    }
    
    Response:
    {
      "thread_id": "abc-123-def-456"
    }
    
    The origin_application field helps with debugging and analytics
    by identifying which application created the thread.
    
    Args:
        request: Thread creation request
        
    Returns:
        ThreadResponse: Contains the thread_id
    """
    settings = get_settings()
    account_url = get_account_url()
    headers = get_auth_headers()
    
    url = f"{account_url}/api/v2/cortex/threads"
    
    async with httpx.AsyncClient(timeout=settings.api_timeout_seconds) as client:
        try:
            response = await client.post(
                url,
                headers=headers,
                json={"origin_application": request.origin_application}
            )
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Thread creation failed: {response.text}"
                )
            
            data = response.json()
            return ThreadResponse(thread_id=data["thread_id"])
            
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=500,
                detail=f"Request failed: {str(e)}"
            )


@router.get("/{thread_id}/messages")
async def get_thread_messages(thread_id: str) -> dict:
    """
    Get messages in a thread.
    
    CONCEPT: Thread Message Retrieval
    ---------------------------------
    Endpoint: GET /api/v2/cortex/threads/{thread_id}/messages
    
    Returns the conversation history stored in the thread.
    Useful for:
    - Displaying conversation history
    - Resuming conversations
    - Debugging multi-turn issues
    
    Args:
        thread_id: The thread identifier
        
    Returns:
        dict: Thread messages and metadata
    """
    settings = get_settings()
    account_url = get_account_url()
    headers = get_auth_headers()
    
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
async def delete_thread(thread_id: str) -> dict:
    """
    Delete a conversation thread.
    
    CONCEPT: Thread Cleanup
    -----------------------
    Threads persist until explicitly deleted or they expire.
    Delete threads when:
    - User ends the conversation
    - Implementing conversation history limits
    - Cleaning up test data
    
    Args:
        thread_id: The thread identifier
        
    Returns:
        dict: Confirmation message
    """
    settings = get_settings()
    account_url = get_account_url()
    headers = get_auth_headers()
    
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
