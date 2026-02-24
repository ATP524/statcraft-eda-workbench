"""
API endpoints for listing Snow CLI connections.

CONCEPT: Connection Selection
-----------------------------
Users may have multiple Snowflake connections configured in their
~/.snowflake/connections.toml file. This endpoint allows the frontend
to display available connections and let users switch between them.
"""

from fastapi import APIRouter, HTTPException
from pathlib import Path
from typing import List, Optional
import tomllib

from app.models.schemas import ConnectionInfo, ConnectionListResponse


router = APIRouter(prefix="/api/connections", tags=["connections"])


def get_connections_file_path() -> Path:
    """Get the path to Snow CLI connections.toml file."""
    # Check common locations
    paths = [
        Path.home() / ".snowflake" / "connections.toml",
        Path("/home/appuser/.snowflake/connections.toml"),  # Docker path
    ]
    
    for path in paths:
        if path.exists():
            return path
    
    raise FileNotFoundError("connections.toml not found")


@router.get("", response_model=ConnectionListResponse)
async def list_connections() -> ConnectionListResponse:
    """
    List available Snow CLI connections.
    
    CONCEPT: connections.toml Format
    --------------------------------
    The Snow CLI stores connections in TOML format:
    
        default_connection_name = "my_connection"
        
        [my_connection]
        account = "myaccount"
        user = "myuser"
        warehouse = "my_wh"
        authenticator = "externalbrowser"
        
        [another_connection]
        account = "other"
        ...
    
    Returns:
        ConnectionListResponse: List of connection names with metadata
    """
    try:
        config_path = get_connections_file_path()
        
        with open(config_path, "rb") as f:
            config = tomllib.load(f)
        
        # Get default connection name
        default_name = config.get("default_connection_name", "default")
        
        connections = []
        for key, value in config.items():
            # Skip non-connection entries
            if not isinstance(value, dict):
                continue
            
            connections.append(ConnectionInfo(
                name=key,
                account=value.get("account", ""),
                user=value.get("user", ""),
                warehouse=value.get("warehouse"),
                authenticator=value.get("authenticator", "snowflake"),
                is_default=(key == default_name)
            ))
        
        return ConnectionListResponse(
            connections=connections,
            default_connection=default_name
        )
        
    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Snow CLI connections.toml not found. Please configure Snow CLI."
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to read connections: {str(e)}"
        )
