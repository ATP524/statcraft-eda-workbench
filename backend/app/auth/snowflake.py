"""
Snowflake connection helper using Snow CLI connections.

CONCEPT: Leveraging Snow CLI Connections
----------------------------------------
The Snow CLI stores connection configurations in ~/.snowflake/connections.toml.
By using the snowflake-connector-python with `connection_name` parameter,
we can reuse these configurations without managing credentials in our app.

This module provides:
1. get_connection() - Returns a Snowflake connector connection
2. get_session() - Returns a Snowpark session (for Snowpark operations)
3. get_account_url() - Extracts the account URL for REST API calls
"""

import os
from typing import Optional
import snowflake.connector
from snowflake.snowpark import Session
from functools import lru_cache

from app.config import get_settings


def get_connection():
    """
    Get a Snowflake connection using the configured Snow CLI connection.
    
    CONCEPT: Connection Pooling
    ---------------------------
    In production, you'd want to implement connection pooling.
    For this demo, we create connections as needed.
    
    Returns:
        snowflake.connector.SnowflakeConnection: Active connection
    """
    settings = get_settings()
    
    # The connection_name parameter tells the connector to look up
    # the connection details from ~/.snowflake/connections.toml
    conn = snowflake.connector.connect(
        connection_name=settings.snowflake_connection_name
    )
    
    return conn


def get_session() -> Session:
    """
    Get a Snowpark Session using the configured Snow CLI connection.
    
    CONCEPT: Snowpark Sessions
    --------------------------
    Snowpark sessions provide a DataFrame-style API for working with
    Snowflake data. We use this to list agents programmatically.
    
    Returns:
        Session: Active Snowpark session
    """
    settings = get_settings()
    
    # Snowpark also supports connection_name parameter
    session = Session.builder.config(
        "connection_name", 
        settings.snowflake_connection_name
    ).create()
    
    return session


@lru_cache()
def get_account_url() -> str:
    """
    Extract the Snowflake account URL for REST API calls.
    
    CONCEPT: Account URL for REST APIs
    -----------------------------------
    The Cortex Agents REST API requires the full account URL:
    https://<account_identifier>.snowflakecomputing.com
    
    We extract this from the connection metadata.
    
    Returns:
        str: Full account URL (e.g., https://myaccount.snowflakecomputing.com)
    """
    conn = get_connection()
    try:
        # Get account identifier from connection
        account = conn.account
        
        # Handle different account identifier formats
        # Some include region, some don't
        if ".snowflakecomputing.com" in account:
            return f"https://{account}"
        else:
            # Get the host from connection parameters if available
            host = conn.host
            if host:
                return f"https://{host}"
            # Fallback: construct URL from account
            return f"https://{account}.snowflakecomputing.com"
    finally:
        conn.close()


def get_auth_token() -> str:
    """
    Get an authentication token for REST API calls.
    
    CONCEPT: Authentication for REST APIs
    --------------------------------------
    The Cortex Agents REST API accepts several auth methods:
    1. JWT (from key-pair authentication)
    2. OAuth token
    3. Session token (from an active connection)
    
    We extract a session token from our connection, which is the
    simplest approach when using Snow CLI connections.
    
    Returns:
        str: Bearer token for Authorization header
    """
    conn = get_connection()
    try:
        # Get the session token from the connection
        # This is a temporary token valid for the session duration
        token = conn.rest.token
        return token
    finally:
        conn.close()


def get_auth_headers() -> dict:
    """
    Build authentication headers for Snowflake REST API calls.
    
    CONCEPT: REST API Authentication Headers
    ----------------------------------------
    Snowflake REST APIs require specific headers:
    - Authorization: Bearer <token>
    - X-Snowflake-Authorization-Token-Type: Indicates token type
    
    Returns:
        dict: Headers for authenticated requests
    """
    token = get_auth_token()
    
    return {
        "Authorization": f"Bearer {token}",
        "X-Snowflake-Authorization-Token-Type": "SNOWFLAKE_JWT",
        "Content-Type": "application/json",
    }
