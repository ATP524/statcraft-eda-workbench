"""
Snowflake connection helper using Snow CLI connections.

CONCEPT: Leveraging Snow CLI Connections
----------------------------------------
The Snow CLI stores connection configurations in ~/.snowflake/connections.toml.
We parse these configs and use explicit username/password (PAT) authentication
to ensure compatibility across all environments (local, Docker, etc.).
"""

import tomllib
from pathlib import Path
from typing import Optional, Dict, Any
import snowflake.connector
from snowflake.snowpark import Session
from functools import lru_cache

from app.config import get_settings


def get_connections_file_path() -> Path:
    """Get the path to Snow CLI connections.toml file."""
    paths = [
        Path.home() / ".snowflake" / "connections.toml",
        Path("/home/appuser/.snowflake/connections.toml"),
    ]
    
    for path in paths:
        if path.exists():
            return path
    
    raise FileNotFoundError("connections.toml not found")


def parse_connection_config(connection_name: Optional[str] = None) -> Dict[str, Any]:
    """
    Parse connection config from connections.toml.
    
    Args:
        connection_name: Name of connection. If None, uses default.
    
    Returns:
        Dict with connection parameters
    """
    settings = get_settings()
    conn_name = connection_name or settings.snowflake_connection_name
    
    config_path = get_connections_file_path()
    with open(config_path, "rb") as f:
        config = tomllib.load(f)
    
    if conn_name == "default":
        conn_name = config.get("default_connection_name", "default")
    
    if conn_name not in config:
        raise ValueError(f"Connection '{conn_name}' not found in connections.toml")
    
    return config[conn_name]


def get_connection(connection_name: Optional[str] = None):
    """
    Get a Snowflake connection using username/password (PAT) auth.
    
    Parses the connection from connections.toml and connects with
    explicit credentials, ensuring compatibility everywhere.
    
    Args:
        connection_name: Name of connection from connections.toml.
    
    Returns:
        snowflake.connector.SnowflakeConnection: Active connection
    """
    conn_config = parse_connection_config(connection_name)
    
    # Support both "password" and "token" fields (PAT auth uses "token")
    password = conn_config.get("password") or conn_config.get("token")
    
    conn = snowflake.connector.connect(
        account=conn_config.get("account"),
        user=conn_config.get("user"),
        password=password,
        warehouse=conn_config.get("warehouse"),
        database=conn_config.get("database"),
        schema=conn_config.get("schema"),
        role=conn_config.get("role"),
    )
    
    return conn


def get_session(connection_name: Optional[str] = None) -> Session:
    """
    Get a Snowpark Session using username/password (PAT) auth.
    
    Args:
        connection_name: Name of connection from connections.toml.
    
    Returns:
        Session: Active Snowpark session
    """
    conn_config = parse_connection_config(connection_name)
    
    # Support both "password" and "token" fields (PAT auth uses "token")
    password = conn_config.get("password") or conn_config.get("token")
    
    session = Session.builder.configs({
        "account": conn_config.get("account"),
        "user": conn_config.get("user"),
        "password": password,
        "warehouse": conn_config.get("warehouse"),
        "database": conn_config.get("database"),
        "schema": conn_config.get("schema"),
        "role": conn_config.get("role"),
    }).create()
    
    return session


@lru_cache()
def get_account_url(connection_name: Optional[str] = None) -> str:
    """
    Extract the Snowflake account URL for REST API calls.
    
    Args:
        connection_name: Name of connection from connections.toml.
    
    Returns:
        str: Full account URL (e.g., https://myaccount.snowflakecomputing.com)
    """
    conn = get_connection(connection_name)
    try:
        account = conn.account
        
        if ".snowflakecomputing.com" in account:
            # Replace underscores with dashes for valid SSL hostname
            hostname = account.lower().replace("_", "-")
            return f"https://{hostname}"
        else:
            host = conn.host
            if host:
                # Replace underscores with dashes for valid SSL hostname
                hostname = host.lower().replace("_", "-")
                return f"https://{hostname}"
            # Replace underscores with dashes for valid SSL hostname
            hostname = account.lower().replace("_", "-")
            return f"https://{hostname}.snowflakecomputing.com"
    finally:
        conn.close()


def get_account_url_uncached(connection_name: Optional[str] = None) -> str:
    """
    Extract the Snowflake account URL (uncached for dynamic connections).
    
    Args:
        connection_name: Name of connection from connections.toml.
    
    Returns:
        str: Full account URL
    """
    conn = get_connection(connection_name)
    try:
        account = conn.account
        
        if ".snowflakecomputing.com" in account:
            # Replace underscores with dashes for valid SSL hostname
            hostname = account.lower().replace("_", "-")
            return f"https://{hostname}"
        else:
            host = conn.host
            if host:
                # Replace underscores with dashes for valid SSL hostname
                hostname = host.lower().replace("_", "-")
                return f"https://{hostname}"
            # Replace underscores with dashes for valid SSL hostname
            hostname = account.lower().replace("_", "-")
            return f"https://{hostname}.snowflakecomputing.com"
    finally:
        conn.close()


def get_auth_token(connection_name: Optional[str] = None) -> str:
    """
    Get an authentication token for REST API calls.
    
    Args:
        connection_name: Name of connection from connections.toml.
    
    Returns:
        str: Bearer token for Authorization header
    """
    conn = get_connection(connection_name)
    try:
        token = conn.rest.token
        return token
    finally:
        conn.close()


def get_auth_headers(connection_name: Optional[str] = None) -> dict:
    """
    Build authentication headers for Snowflake REST API calls.
    
    Uses the PAT (Programmatic Access Token) directly from the connection config
    as Bearer token authentication.
    
    Args:
        connection_name: Name of connection from connections.toml.
    
    Returns:
        dict: Headers for authenticated requests
    """
    conn_config = parse_connection_config(connection_name)
    # PAT can be in "password" or "token" field
    pat = conn_config.get("password") or conn_config.get("token")
    
    if not pat:
        raise ValueError(f"No PAT/password found for connection '{connection_name}'")
    
    return {
        "Authorization": f"Bearer {pat}",
        "Content-Type": "application/json",
    }
