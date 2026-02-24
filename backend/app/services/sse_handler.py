"""
SSE (Server-Sent Events) handler for processing agent responses.

CONCEPT: Server-Sent Events (SSE)
---------------------------------
SSE is a standard for streaming data from server to client over HTTP.
The Cortex Agents API uses SSE to stream responses in real-time.

Format:
  event: <event_type>
  data: <json_payload>
  
  event: <next_event_type>
  data: <next_payload>

Each event block is separated by a blank line.
The stream ends when the server closes the connection.

This module provides utilities for:
1. Parsing SSE event streams
2. Forwarding events to clients
3. Extracting key information (like message_id)
"""

import json
from typing import AsyncGenerator, Optional, Dict, Any
import httpx

from app.models.schemas import SSEEvent


async def parse_sse_stream(
    response: httpx.Response
) -> AsyncGenerator[SSEEvent, None]:
    """
    Parse an SSE stream from an httpx response.
    
    CONCEPT: Async SSE Parsing
    --------------------------
    We use async iteration to process events as they arrive,
    enabling real-time streaming to the frontend.
    
    Args:
        response: httpx Response object with streaming enabled
        
    Yields:
        SSEEvent: Parsed event objects
    """
    event_type = None
    
    async for line in response.aiter_lines():
        line = line.strip()
        
        # Blank line marks end of an event
        if not line:
            event_type = None
            continue
            
        # Parse event type line
        if line.startswith("event:"):
            event_type = line[6:].strip()
            continue
            
        # Parse data line
        if line.startswith("data:"):
            data_str = line[5:].strip()
            
            # Handle end of stream marker
            if data_str == "[DONE]":
                return
                
            try:
                data = json.loads(data_str)
                yield SSEEvent(
                    event=event_type or "message",
                    data=data
                )
            except json.JSONDecodeError as e:
                # Some events might have non-JSON data
                yield SSEEvent(
                    event=event_type or "message",
                    data={"raw": data_str, "parse_error": str(e)}
                )


async def forward_sse_stream(
    response: httpx.Response
) -> AsyncGenerator[str, None]:
    """
    Forward raw SSE lines from upstream to downstream.
    
    CONCEPT: SSE Proxying
    ---------------------
    When proxying SSE, we forward the raw text lines to maintain
    the original format. This is simpler and faster than parsing
    and re-serializing each event.
    
    Args:
        response: httpx Response object with streaming enabled
        
    Yields:
        str: Raw SSE lines formatted for output
    """
    async for line in response.aiter_lines():
        # Forward each line, adding proper SSE formatting
        if line.strip():
            yield f"{line}\n"
        else:
            # Empty line marks event boundary in SSE
            yield "\n"


def format_sse_event(event_type: str, data: Dict[str, Any]) -> str:
    """
    Format a dictionary as an SSE event string.
    
    CONCEPT: SSE Event Formatting
    -----------------------------
    When generating SSE events (e.g., for error responses),
    we need to format them according to the SSE specification.
    
    Args:
        event_type: The event type (e.g., "error", "response.status")
        data: The data payload to JSON-encode
        
    Returns:
        str: Formatted SSE event string
    """
    return f"event: {event_type}\ndata: {json.dumps(data)}\n\n"


def extract_message_id(event: SSEEvent) -> Optional[int]:
    """
    Extract message_id from a metadata event.
    
    CONCEPT: Message ID for Multi-Turn
    -----------------------------------
    The metadata event contains the message_id that should be
    used as parent_message_id in the next request.
    
    Example metadata event:
    {
      "metadata": {
        "role": "assistant",
        "message_id": 42,
        "run_id": "abc-123"
      }
    }
    
    Args:
        event: Parsed SSE event
        
    Returns:
        Optional[int]: The message_id if present
    """
    if event.event == "metadata":
        metadata = event.data.get("metadata", {})
        return metadata.get("message_id")
    return None


def extract_text_delta(event: SSEEvent) -> Optional[str]:
    """
    Extract text content from a delta event.
    
    CONCEPT: Streaming Text Deltas
    ------------------------------
    The response.text.delta event contains incremental text:
    {
      "content_index": 0,
      "text": "Hello",
      "is_elicitation": false
    }
    
    These deltas can be concatenated to build the full response.
    
    Args:
        event: Parsed SSE event
        
    Returns:
        Optional[str]: The text delta if present
    """
    if event.event == "response.text.delta":
        return event.data.get("text")
    return None


def is_final_response(event: SSEEvent) -> bool:
    """
    Check if an event is the final response.
    
    CONCEPT: Final Response Event
    -----------------------------
    The 'response' event (without any suffix) is always the
    last event sent and contains the complete aggregated response.
    
    For non-streaming clients, you can ignore all prior events
    and just use this final response.
    
    Args:
        event: Parsed SSE event
        
    Returns:
        bool: True if this is the final response event
    """
    return event.event == "response"
